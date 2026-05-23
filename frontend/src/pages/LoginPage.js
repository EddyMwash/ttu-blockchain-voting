// src/pages/LoginPage.js
// Styled to match the TTU student portal — green sidebar, blue accents
import React from "react";
import "./LoginPage.css";

// Inline TTU crest SVG — styled after the real TTU logo
function TTUCrest() {
  return (
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      {/* Background circle */}
      <circle cx="60" cy="60" r="56" fill="#ffffff" />
      {/* Gold outer ring */}
      <circle cx="60" cy="60" r="56" fill="none" stroke="#f9a825" strokeWidth="3.5" />
      {/* Inner dashed ring */}
      <circle cx="60" cy="60" r="46" fill="none" stroke="#f9a825" strokeWidth="1.2" strokeDasharray="4 3" />
      {/* Green arc band at top */}
      <path d="M 12 48 A 50 50 0 0 1 108 48 Z" fill="#2e7d32" />
      {/* Gold star at top */}
      <polygon
        points="60,18 63.5,29 75,29 66,36 69.5,47 60,40 50.5,47 54,36 45,29 56.5,29"
        fill="#f9a825"
      />
      {/* Blue horizontal stripe in middle */}
      <rect x="12" y="60" width="96" height="8" rx="2" fill="#1565c0" opacity="0.15" />
      {/* University initials */}
      <text x="60" y="72" textAnchor="middle" fill="#1565c0"
        fontSize="16" fontFamily="'Open Sans', sans-serif" fontWeight="800"
        letterSpacing="2">TTU</text>
      {/* Bottom label */}
      <text x="60" y="88" textAnchor="middle" fill="#2e7d32"
        fontSize="7.5" fontFamily="'Open Sans', sans-serif" fontWeight="600">TAITA TAVETA UNIVERSITY</text>
      {/* Motto strip */}
      <text x="60" y="100" textAnchor="middle" fill="#f9a825"
        fontSize="6.5" fontFamily="'Open Sans', sans-serif" fontStyle="italic">Home of Ideas</text>
    </svg>
  );
}

function LoginPage({ onConnect, loading, error }) {
  return (
    <div className="login-root">

      {/* ── Left panel: TTU green, matches portal sidebar ── */}
      <div className="login-left">
        <div className="login-left-content fade-in">

          <div className="ttu-crest">
            <TTUCrest />
          </div>

          <h1 className="login-univ-name">Taita Taveta University</h1>
          <p className="login-univ-tagline">
            Student Guild Elections {new Date().getFullYear()}
          </p>
          <p className="login-univ-motto">"Home of Ideas"</p>

          <div className="login-divider"></div>

          <ul className="login-features">
            <li>🔒 Secure & tamper-proof blockchain voting</li>
            <li>🗳️ One wallet address = one vote</li>
            <li>📊 Transparent live results</li>
            <li>⚡ Powered by Ethereum smart contracts</li>
            <li>🎓 School of Mathematics & Informatics</li>
          </ul>
        </div>
      </div>

      {/* ── Right panel: white card, blue stripe at top ── */}
      <div className="login-right">
        <div className="login-card fade-in">
          <h2 className="login-card-title">Student Login</h2>
          <p className="login-card-sub">
            Connect your MetaMask wallet to access the ballot.
            Your wallet address acts as your student identity — each address can only vote once.
          </p>

          <div className="metamask-icon-wrap">
            <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" width="64" height="64">
              <circle cx="30" cy="30" r="29" fill="#fff7ed" stroke="#f9a825" strokeWidth="1.5"/>
              <text x="30" y="40" textAnchor="middle" fontSize="28">🦊</text>
            </svg>
          </div>

          <button
            className="btn connect-btn"
            onClick={onConnect}
            disabled={loading}
          >
            {loading
              ? <span className="spinner"></span>
              : "🦊 Connect with MetaMask"
            }
          </button>

          {error && <div className="error-msg">{error}</div>}

          <div className="login-note">
            <p>
              Don't have MetaMask?{" "}
              <a href="https://metamask.io" target="_blank" rel="noreferrer">
                Download here
              </a>
            </p>
            <p>Set network to <strong>localhost:8545</strong> · Chain ID: <strong>31337</strong></p>
          </div>
        </div>
      </div>

    </div>
  );
}

export default LoginPage;
