// backend/routes/auth.js
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "../data/users.json");

function getUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Validate format: IC211-0258/2021
function validateRegNumber(reg) {
  const pattern = /^[A-Z]{2}\d{3}-\d{4}\/\d{4}$/;
  return pattern.test(reg.toUpperCase());
}

// Detect school from prefix
function detectSchool(reg) {
  const prefix = reg.substring(0, 2).toUpperCase();
  if (prefix === "IC") return "School of Science and Informatics";
  return "";
}

// ── Student Login ─────────────────────────────────────
router.post("/student-login", (req, res) => {
  const { email, regNumber } = req.body;

  if (!email || !email.endsWith("@students.ttu.ac.ke")) {
    return res.status(400).json({
      message: "Please use your TTU student email (e.g. name.surname@students.ttu.ac.ke)"
    });
  }

  if (!regNumber || !validateRegNumber(regNumber)) {
    return res.status(400).json({
      message: "Invalid registration number. Format: IC211-0258/2021"
    });
  }

  const users = getUsers();
  let user = users.find((u) => u.email === email);

  if (!user) {
    // New student — auto register
    user = {
      id: users.length + 1,
      name: email.split("@")[0].replace(".", " "),
      email: email,
      regNumber: regNumber.toUpperCase(),
      school: detectSchool(regNumber),
      hasVoted: {}
    };
    users.push(user);
    saveUsers(users);
  } else {
    // Existing student — check reg number matches
    if (user.regNumber && user.regNumber !== regNumber.toUpperCase()) {
      return res.status(401).json({
        message: "Registration number does not match this email"
      });
    }
    if (!user.regNumber) {
      user.regNumber = regNumber.toUpperCase();
      user.school = detectSchool(regNumber);
      saveUsers(users);
    }
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: "student" },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({
    message: "Login successful",
    token,
    user: {
      name: user.name,
      email: user.email,
      school: user.school,
      hasVoted: user.hasVoted
    }
  });
});

// ── Admin Login ───────────────────────────────────────
router.post("/admin-login", (req, res) => {
  const { regNumber, password } = req.body;

  if (regNumber !== process.env.ADMIN_REG || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  const token = jwt.sign(
    { role: "admin", regNumber },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({ message: "Admin login successful", token });
});

module.exports = router;