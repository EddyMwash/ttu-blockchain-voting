// src/pages/AdminLogin.js
import React, { useState } from "react";
const ttuLogo = process.env.PUBLIC_URL + "/ttu-logo.jpeg";
import axios from "axios";
import "./AdminLogin.css";

function AdminLogin({ onLogin, onBack }) {
  const [regNumber, setRegNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/admin-login", {
        regNumber,
        password,
      });
      localStorage.setItem("ttu_admin_token", res.data.token);
      onLogin();
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
    setLoading(false);
  }

  return (
    <div className="al-root">
      <div className="al-card">

        {/* Blue header — admin theme */}
        <div className="al-header">
          <img src={ttuLogo} alt="TTU Logo" className="al-crest" />
          <h2 className="al-title">Admin Login</h2>
          <p className="al-subtitle">TTU Voting System Administration</p>
        </div>

        {/* Login form */}
        <form className="al-form" onSubmit={handleLogin}>
          <div className="al-field">
            <label>Admin Registration Number</label>
            <input
              type="text"
              placeholder="e.g. ADMIN001"
              value={regNumber}
              onChange={(e) => setRegNumber(e.target.value)}
              required
            />
          </div>

          <div className="al-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="al-error">{error}</div>}

          <button className="al-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

      </div>

      {/* Back to student login */}
      <p className="al-back-link">
        <span onClick={onBack} style={{ cursor: "pointer" }}>← Back to Student Login</span>
      </p>
    </div>
  );
}

export default AdminLogin;