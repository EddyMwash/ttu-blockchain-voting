// src/pages/VotingPage.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import CandidateCard from "../components/CandidateCard";
import Navbar from "../components/Navbar";
import "./VotingPage.css";
const ttuLogo = process.env.PUBLIC_URL + "/ttu-logo.jpeg";

const SCHOOLS = [
  "All",
  "School of Mines and Engineering",
  "School of Business, Economics and Social Sciences",
  "School of Science and Informatics",
  "School of Agriculture, Earth and Environmental Sciences",
];

function VotingPage({ student, onLogout, onAdminClick }) {
  const [candidates, setCandidates]       = useState([]);
  const [votingOpen, setVotingOpen]       = useState(false);
  const [hasVoted, setHasVoted]           = useState({});
  const [loading, setLoading]             = useState(true);
  const [voting, setVoting]               = useState(false);
  const [message, setMessage]             = useState(null);
  const [activePosition, setActivePosition] = useState("All");
  const [selectedSchool, setSelectedSchool] = useState("All");

  const token = localStorage.getItem("ttu_token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [candidatesRes, statusRes, votesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/vote/candidates", { headers }),
        axios.get("http://localhost:5000/api/vote/status", { headers }),
        axios.get("http://localhost:5000/api/vote/my-votes", { headers }),
      ]);
      setCandidates(candidatesRes.data.candidates);
      setVotingOpen(statusRes.data.votingOpen);
      setHasVoted(votesRes.data.hasVoted || {});
    } catch (err) {
      setMessage({ type: "error", text: "Failed to load candidates. Is the backend running?" });
    }
    setLoading(false);
  }

  async function handleVote(candidateId, position) {
    setMessage(null);
    setVoting(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/vote/cast",
        { candidateId, position },
        { headers }
      );
      setMessage({ type: "success", text: res.data.message });
      // Update local voted state
      setHasVoted((prev) => ({ ...prev, [position]: candidateId }));
      await loadData();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Vote failed. Try again."
      });
    }
    setVoting(false);
  }

  // Get unique positions for filter tabs
  const positions = ["All", ...new Set(candidates.map((c) => c.position))];

  // Filter candidates by position and school
  const filtered = candidates.filter((c) => {
    const matchPosition = activePosition === "All" || c.position === activePosition;
    const matchSchool = selectedSchool === "All" ||
      c.department === "All" || c.department === selectedSchool;
    return matchPosition && matchSchool;
  });

  const totalVotedPositions = Object.keys(hasVoted).length;
  const shortEmail = student?.email?.split("@")[0] || "";

  return (
    <div className="voting-root">
      <Navbar
        account={shortEmail}
        onDisconnect={onLogout}
        onAdminClick={onAdminClick}
      />

      {/* Blue breadcrumb */}
      <div className="voting-subheader">
        <span className="voting-breadcrumb">
          Dashboard › <span>Student Guild Elections</span>
        </span>
        <span className="voting-breadcrumb">
          {new Date().toLocaleDateString("en-KE", { dateStyle: "long" })}
        </span>
      </div>

      <main className="voting-main">
        <h2 className="voting-page-title">
          <img src={ttuLogo} alt="TTU" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", marginRight: 10, verticalAlign: "middle" }} />
          Taita Taveta University — Guild Elections {new Date().getFullYear()}
        </h2>

        {/* Summary cards */}
        <div className="voting-summary-cards fade-in">
          <div className="summary-card green">
            <span className="summary-card-label">Voting Status</span>
            <span className="summary-card-value">{votingOpen ? "OPEN" : "CLOSED"}</span>
            <span className="summary-card-sub">
              {votingOpen ? "Polls are active" : "Polls have closed"}
            </span>
          </div>
          <div className="summary-card blue">
            <span className="summary-card-label">Positions Voted</span>
            <span className="summary-card-value">{totalVotedPositions}</span>
            <span className="summary-card-sub">of {positions.length - 1} positions</span>
          </div>
          <div className="summary-card teal">
            <span className="summary-card-label">Your School</span>
            <span className="summary-card-value" style={{ fontSize: "0.9rem" }}>
              {student?.school || "Not set"}
            </span>
          </div>
        </div>

        {/* School filter */}
        <div className="school-filter fade-in">
          <label className="school-filter-label">Filter by School:</label>
          <select
            className="school-select"
            value={selectedSchool}
            onChange={(e) => setSelectedSchool(e.target.value)}
          >
            {SCHOOLS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`${message.type === "success" ? "success-msg" : "error-msg"} fade-in`}
            style={{ marginBottom: 16 }}
          >
            {message.text}
          </div>
        )}

        {/* Position filter tabs */}
        {!loading && positions.length > 1 && (
          <div className="position-tabs fade-in">
            {positions.map((pos) => (
              <button
                key={pos}
                className={`tab-btn ${activePosition === pos ? "active" : ""}`}
                onClick={() => setActivePosition(pos)}
              >
                {pos}
                {pos !== "All" && hasVoted[pos] && (
                  <span className="tab-voted-dot">✓</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading-state">
            <div className="big-spinner"></div>
            <p>Loading candidates from blockchain…</p>
          </div>
        )}

        {/* Candidates grid */}
        <div className="candidates-grid">
          {!loading && filtered.length === 0 && (
            <div className="empty-state">
              <p>No candidates found for this selection.</p>
            </div>
          )}
          {filtered.map((c, i) => (
            <div key={c.id} className="fade-in" style={{ animationDelay: `${i * 0.07}s` }}>
              <CandidateCard
                candidate={c}
                onVote={handleVote}
                alreadyVoted={!!hasVoted[c.position]}
                votingOpen={votingOpen}
                isMyVote={hasVoted[c.position] === c.id}
                voting={voting}
              />
            </div>
          ))}
        </div>
      </main>

      <footer className="voting-footer">
        © {new Date().getFullYear()} Taita Taveta University ·
        School of Mathematics & Informatics · Blockchain Student Elections System
      </footer>
    </div>
  );
}

export default VotingPage;