// src/pages/StudentLogin.js
import React, { useState } from "react";
import axios from "axios";
import ttuLogo from "../assets/ttu-logo.jpeg";
import "./StudentLogin.css";

function StudentLogin({ onLogin, onAdminClick }) {
  const [email, setEmail] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/student-login", {
        email,
        regNumber,
      });
      localStorage.setItem("ttu_token", res.data.token);
      localStorage.setItem("ttu_user", JSON.stringify(res.data.user));
      onLogin(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Try again.");
    }
    setLoading(false);
  }

  return (
    <div className="sl-root">
      <div className="sl-card">

        {/* Green header with TTU logo */}
        <div className="sl-header">
          <img src={ttuLogo} alt="TTU Logo" className="sl-crest" />
          <h2 className="sl-title">TTU Student Login</h2>
        </div>

        {/* Login form */}
        <form className="sl-form" onSubmit={handleLogin}>
          <div className="sl-field">
            <label>Student Email</label>
            <input
              type="email"
              placeholder="e.g. mwangi.edwin@students.ttu.ac.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="sl-field">
            <label>Registration Number</label>
            <input
              type="text"
              placeholder="e.g. IC211-0258/2021"
              value={regNumber}
              onChange={(e) => setRegNumber(e.target.value)}
              required
            />
          </div>

          {error && <div className="sl-error">{error}</div>}

          <button className="sl-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="sl-note">
            Use your official TTU email and registration number
          </p>
        </form>

      </div>

      {/* Admin link */}
      <p className="sl-admin-link">
        Are you an admin?{" "}
        <span className="sl-admin-btn" onClick={onAdminClick}>
          Admin Login →
        </span>
      </p>
    </div>
  );
}

export default StudentLogin;