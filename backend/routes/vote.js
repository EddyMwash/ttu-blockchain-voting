// backend/routes/vote.js
const express = require("express");
const router = express.Router();
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../.env") });

const USERS_FILE = path.join(__dirname, "../data/users.json");
const OVERRIDES_FILE = path.join(__dirname, "../data/image-overrides.json");

function readOverrides() {
  try {
    return JSON.parse(fs.readFileSync(OVERRIDES_FILE, "utf8") || "{}");
  } catch (e) {
    return {};
  }
}

// Contract ABI — only what we need for voting
const ABI = [
  "function vote(string _email, uint _candidateId, string _position) public",
  "function checkVoted(string _email, string _position) public view returns (bool)",
  // getCandidate now returns (id, name, image, motto, position, department, voteCount, active)
  "function getCandidate(uint _id) public view returns (uint, string, string, string, string, string, uint, bool)",
  "function candidateCount() public view returns (uint)",
  "function votingOpen() public view returns (bool)",
];

// Connect to blockchain using admin wallet
function getContract() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  return new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);
}

// Helper to read/write users
function getUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}
function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// ── Middleware: verify student token ─────────────────
function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token provided" });

  try {
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}

// ── Get all candidates ────────────────────────────────
router.get("/candidates", verifyToken, async (req, res) => {
  try {
    const contract = getContract();
    const count = await contract.candidateCount();
    const candidates = [];

    for (let i = 1; i <= Number(count); i++) {
      const c = await contract.getCandidate(i);
      const active = Boolean(c[7]);
      if (!active) continue; // skip removed candidates
      // Normalize image: allow backend overrides (admin-set), then if contract stores just a filename, serve it from frontend public '/candidates'
      const overrides = readOverrides();
      const cid = Number(c[0]);
      let image = overrides[cid] || c[2];
      try {
        const imgStr = String(image || "");
        if (!imgStr.startsWith("http") && !imgStr.startsWith("/") && !imgStr.startsWith("data:")) {
          // treat as filename
          const fname = imgStr.split(/[\\/]/).pop();
          image = `/candidates/${fname}`;
        }
      } catch (e) {
        // fallback to raw value
      }

      candidates.push({
        id: Number(c[0]),
        name: c[1],
        image: image,
        motto: c[3],
        position: c[4],
        department: c[5],
        voteCount: Number(c[6])
      });
    }

    res.json({ candidates });
  } catch (err) {
    res.status(500).json({ message: "Failed to load candidates", error: err.message });
  }
});

// ── Get voting status ─────────────────────────────────
router.get("/status", verifyToken, async (req, res) => {
  try {
    const contract = getContract();
    const isOpen = await contract.votingOpen();
    res.json({ votingOpen: isOpen });
  } catch (err) {
    res.status(500).json({ message: "Failed to get status" });
  }
});

// ── Cast a vote ───────────────────────────────────────
router.post("/cast", verifyToken, async (req, res) => {
  const { candidateId, position } = req.body;
  const email = req.user.email;

  if (!candidateId || !position) {
    return res.status(400).json({ message: "Candidate and position required" });
  }

  try {
    const contract = getContract();

    // Check if voting is open
    const isOpen = await contract.votingOpen();
    if (!isOpen) {
      return res.status(400).json({ message: "Voting is currently closed" });
    }

    // Check if already voted for this position
    const alreadyVoted = await contract.checkVoted(email, position);
    if (alreadyVoted) {
      return res.status(400).json({
        message: `You have already voted for ${position}`
      });
    }

    // Send vote transaction to blockchain
    const tx = await contract.vote(email, candidateId, position);
    console.log("Vote transaction sent:", tx.hash);
    await tx.wait();
    console.log("Vote transaction confirmed:", tx.hash);

    // Update user's hasVoted record
    const users = getUsers();
    const userIndex = users.findIndex((u) => u.email === email);
    if (userIndex !== -1) {
      if (!users[userIndex].hasVoted) users[userIndex].hasVoted = {};
      users[userIndex].hasVoted[position] = candidateId;
      saveUsers(users);
    }

    res.json({
      message: `Vote cast successfully for ${position}!`,
      txHash: tx.hash,
    });
  } catch (err) {
    console.error("Vote failed:", err);
    res.status(500).json({ message: "Vote failed", error: err.message });
  }
});

// ── Check vote status for a student ──────────────────
router.get("/my-votes", verifyToken, async (req, res) => {
  try {
    const users = getUsers();
    const user = users.find((u) => u.email === req.user.email);
    res.json({ hasVoted: user ? user.hasVoted : {} });
  } catch (err) {
    res.status(500).json({ message: "Failed to get vote status" });
  }
});

module.exports = router;