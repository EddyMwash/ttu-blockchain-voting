// backend/routes/admin.js
const express = require("express");
const router = express.Router();
const { ethers } = require("ethers");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../.env") });

const OVERRIDES_FILE = path.join(__dirname, "../data/image-overrides.json");

function readOverrides() {
  try {
    return JSON.parse(fs.readFileSync(OVERRIDES_FILE, "utf8") || "{}");
  } catch (e) {
    return {};
  }
}

function writeOverrides(obj) {
  fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(obj, null, 2));
}

// Contract ABI
const ABI = [
  "function addCandidate(string _name, string _image, string _motto, string _position, string _department) public",
  "function removeCandidate(uint _id) public",
  "function setVotingStatus(bool _status) public",
  "function getCandidate(uint _id) public view returns (uint, string, string, string, string, string, uint, bool)",
  "function candidateCount() public view returns (uint)",
  "function votingOpen() public view returns (bool)",
  "function getTotalVotes() public view returns (uint)",
];

function getContract() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  return new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);
}

// ── Middleware: verify admin token ────────────────────
function verifyAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });

  try {
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}

// ── Add a candidate ───────────────────────────────────
router.post("/add-candidate", verifyAdmin, async (req, res) => {
  const { name, image, motto, position, department } = req.body;

  if (!name || !motto || !position || !department) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const contract = getContract();
    if (!image) {
      return res.status(400).json({ message: "Candidate photo URL is required" });
    }
    const imageUrl = image;
    const tx = await contract.addCandidate(name, imageUrl, motto, position, department);
    await tx.wait();

    res.json({ message: `Candidate ${name} added successfully!`, txHash: tx.hash });
  } catch (err) {
    res.status(500).json({ message: "Failed to add candidate", error: err.message });
  }
});

// ── Open or close voting ──────────────────────────────
router.post("/voting-status", verifyAdmin, async (req, res) => {
  const { status } = req.body;

  try {
    const contract = getContract();
    const tx = await contract.setVotingStatus(status);
    await tx.wait();

    res.json({
      message: `Voting is now ${status ? "OPEN" : "CLOSED"}`,
      txHash: tx.hash
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update voting status", error: err.message });
  }
});

// ── Get all candidates with vote counts (admin only) ──
router.get("/results", verifyAdmin, async (req, res) => {
  try {
    const contract = getContract();
    const count = await contract.candidateCount();
    const candidates = [];

    for (let i = 1; i <= Number(count); i++) {
      const c = await contract.getCandidate(i);
      const active = Boolean(c[7]);
      if (!active) continue;
      let image = c[2];
      try {
        const imgStr = String(image || "");
        if (!imgStr.startsWith("http") && !imgStr.startsWith("/") && !imgStr.startsWith("data:")) {
          const fname = imgStr.split(/[\\/]/).pop();
          image = `/candidates/${fname}`;
        }
      } catch (e) {}

      candidates.push({
        id: Number(c[0]),
        name: c[1],
        image: image,
        motto: c[3],
        position: c[4],
        department: c[5],
        voteCount: Number(c[6]),
      });
    }

    const totalVotes = await contract.getTotalVotes();
    const votingOpen = await contract.votingOpen();

    res.json({ candidates, totalVotes: Number(totalVotes), votingOpen });
  } catch (err) {
    res.status(500).json({ message: "Failed to get results", error: err.message });
  }
});

// ── Get voting status ─────────────────────────────────
router.get("/status", verifyAdmin, async (req, res) => {
  try {
    const contract = getContract();
    const isOpen = await contract.votingOpen();
    res.json({ votingOpen: isOpen });
  } catch (err) {
    res.status(500).json({ message: "Failed to get status" });
  }
});

// ── Remove a candidate (admin only) ───────────────────
router.delete("/remove-candidate/:id", verifyAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id || id <= 0) return res.status(400).json({ message: "Invalid candidate id" });

  try {
    const contract = getContract();
    const tx = await contract.removeCandidate(id);
    await tx.wait();
    res.json({ message: `Candidate ${id} removed`, txHash: tx.hash });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove candidate", error: err.message });
  }
});

// ── Override candidate image (admin only) ──────────────
router.post("/override-image", verifyAdmin, async (req, res) => {
  const { id, image } = req.body;
  const cid = Number(id);
  if (!cid || cid <= 0 || !image) return res.status(400).json({ message: "Invalid id or image" });

  try {
    const overrides = readOverrides();
    overrides[cid] = String(image);
    writeOverrides(overrides);
    res.json({ message: `Override saved for candidate ${cid}` });
  } catch (err) {
    res.status(500).json({ message: "Failed to save override", error: err.message });
  }
});

// ── Upload candidate image (admin only) ───────────────
const uploadDir = path.resolve(__dirname, '..', '..', 'frontend', 'public', 'candidates');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) {
    const safe = file.originalname.replace(/[^a-z0-9_.-]/gi, '_');
    const name = `${Date.now()}-${safe}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

router.post('/upload-image', verifyAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const filename = req.file.filename;
  res.json({ message: 'Uploaded', filename, url: `/candidates/${filename}` });
});

// ── Get all voters ────────────────────────────────────
router.get("/voters", verifyAdmin, (req, res) => {
  try {
    const users = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../data/users.json"), "utf8")
    );
    res.json({ voters: users });
  } catch (err) {
    res.status(500).json({ message: "Failed to get voters" });
  }
});

// ── Remove a voter ────────────────────────────────────
router.delete("/voters/:id", verifyAdmin, (req, res) => {
  try {
    const usersFile = path.join(__dirname, "../data/users.json");
    let users = JSON.parse(fs.readFileSync(usersFile, "utf8"));
    const id = parseInt(req.params.id);
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Voter not found" });
    }

    const removed = users[index];
    users.splice(index, 1);
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

    res.json({ message: `Voter ${removed.email} removed successfully` });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove voter" });
  }
});

module.exports = router;