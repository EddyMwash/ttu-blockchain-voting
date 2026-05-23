// src/components/Navbar.js
import React from "react";
import "./Navbar.css";
const ttuLogo = process.env.PUBLIC_URL + "/ttu-logo.jpeg";

function Navbar({ account, onDisconnect, onAdminClick }) {
  return (
    <nav className="ttu-navbar">
      <div className="ttu-navbar-inner">

        {/* Left: Logo + name */}
        <div className="ttu-navbar-brand">
          <img
            src={ttuLogo}
            alt="TTU Logo"
            style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }}
          />
          <div className="ttu-brand-text">
            <span className="ttu-brand-name">TTU Voting Portal</span>
            <span className="ttu-brand-sub">Student Guild Elections</span>
          </div>
        </div>

        {/* Right: email + admin button + logout */}
        <div className="ttu-navbar-right">
          <span className="ttu-welcome">
            <span className="wallet-dot"></span>
            {account}
          </span>

          {/* Admin button */}
          <button className="ttu-admin-btn" onClick={onAdminClick}>
            ADMIN
          </button>

          <button className="btn btn-outline ttu-disconnect" onClick={onDisconnect}>
            Logout
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;