// src/pages/AdminDashboard.js
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./AdminDashboard.css";

const POSITIONS = [
  "Guild President",
  "Deputy Guild President",
  "Secretary General",
  "Finance Secretary",
  "Academic Affairs Secretary",
];

const SCHOOLS = [
  "All",
  "School of Mines and Engineering",
  "School of Business, Economics and Social Sciences",
  "School of Science and Informatics",
  "School of Agriculture, Earth and Environmental Sciences",
];

function AdminDashboard({ onLogout }) {
  const [candidates, setCandidates] = useState([]);
  const [votingOpen, setVotingOpen] = useState(false);
  const [totalVotes, setTotalVotes] = useState(0);
  const [activeTab, setActiveTab] = useState("results");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [voters, setVoters] = useState([]);
  const [votersLoading, setVotersLoading] = useState(false);
  const [voterMessage, setVoterMessage] = useState(null);

  const [form, setForm] = useState({
    name: "", image: "", motto: "", position: POSITIONS[0], department: SCHOOLS[0],
  });

  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [dropActive, setDropActive] = useState(false);
  const fileInputRef = useRef(null);

  const token = localStorage.getItem("ttu_admin_token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    loadResults();
    loadVoters();
  }, []);

  async function loadResults() {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/admin/results", { headers });
      setCandidates(res.data.candidates);
      setTotalVotes(res.data.totalVotes);
      setVotingOpen(res.data.votingOpen);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to load results" });
    }
    setLoading(false);
  }

  async function loadVoters() {
    setVotersLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/admin/voters", { headers });
      setVoters(res.data.voters);
    } catch (err) {
      setVoterMessage({ type: "error", text: "Failed to load voters" });
    }
    setVotersLoading(false);
  }

  async function handleRemoveVoter(id, email) {
    if (!window.confirm(`Remove voter ${email}?`)) return;
    try {
      const res = await axios.delete(`http://localhost:5000/api/admin/voters/${id}`, { headers });
      setVoterMessage({ type: "success", text: res.data.message });
      loadVoters();
    } catch (err) {
      setVoterMessage({ type: "error", text: "Failed to remove voter" });
    }
  }

  async function handleAddCandidate(e) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/admin/add-candidate", form, { headers }
      );
      setMessage({ type: "success", text: res.data.message });
      setForm({ name: "", image: "", motto: "", position: POSITIONS[0], department: SCHOOLS[0] });
      loadResults();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to add candidate" });
    }
    setLoading(false);
  }

  async function handleUploadFile(file) {
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await axios.post('http://localhost:5000/api/admin/upload-image', fd, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' }
      });
      setUploadedFile(res.data.filename);
      setForm((f) => ({ ...f, image: res.data.filename }));
      setMessage({ type: 'success', text: 'Image uploaded and set as photo' });
      loadResults();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Upload failed' });
    }
    setUploading(false);
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    setDropActive(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setDropActive(false);
  }

  async function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDropActive(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      await handleUploadFile(files[0]);
    }
  }

  function openFileDialog() {
    if (fileInputRef.current) fileInputRef.current.click();
  }

  async function handleVotingStatus(status) {
    setMessage(null);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/admin/voting-status", { status }, { headers }
      );
      setMessage({ type: "success", text: res.data.message });
      setVotingOpen(status);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to update voting status" });
    }
  }

  async function handleRemoveCandidate(id) {
    if (!window.confirm(`Remove candidate ${id}? This cannot be undone.`)) return;
    setMessage(null);
    try {
      await axios.delete(`http://localhost:5000/api/admin/remove-candidate/${id}`, { headers });
      setMessage({ type: "success", text: `Candidate ${id} removed` });
      loadResults();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to remove candidate" });
    }
  }

  async function handleReplaceImage(id) {
    const input = window.prompt('Enter local filename or path for candidate image:');
    if (!input) return;
    setMessage(null);
    try {
      await axios.post("http://localhost:5000/api/admin/override-image", { id, image: input }, { headers });
      setMessage({ type: "success", text: `Image override saved for ${id}` });
      loadResults();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to set override" });
    }
  }

  const groupedByPosition = candidates.reduce((acc, c) => {
    if (!acc[c.position]) acc[c.position] = [];
    acc[c.position].push(c);
    return acc;
  }, {});

  return (
    <div className="ad-root">

      {/* Blue navbar */}
      <nav className="ad-navbar">
        <div className="ad-navbar-inner">
          <div className="ad-brand">
            <div className="ad-seal">TTU</div>
            <div>
              <span className="ad-brand-name">TTU Voting Portal</span>
              <span className="ad-brand-sub">Admin Dashboard</span>
            </div>
          </div>
          <div className="ad-navbar-right">
            <span className={`ad-status-dot ${votingOpen ? "open" : "closed"}`}>
              {votingOpen ? "🟢 Voting Open" : "🔴 Voting Closed"}
            </span>
            <button className="ad-logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="ad-breadcrumb">
        <span>Dashboard › <strong>Admin Panel</strong></span>
        <span>{new Date().toLocaleDateString("en-KE", { dateStyle: "long" })}</span>
      </div>

      <main className="ad-main">

        {/* Summary cards */}
        <div className="ad-cards">
          <div className="ad-card green">
            <span className="ad-card-label">Total Candidates</span>
            <span className="ad-card-value">{candidates.length}</span>
          </div>
          <div className="ad-card blue">
            <span className="ad-card-label">Total Votes Cast</span>
            <span className="ad-card-value">{totalVotes}</span>
          </div>
          <div className="ad-card teal">
            <span className="ad-card-label">Voting Status</span>
            <span className="ad-card-value">{votingOpen ? "OPEN" : "CLOSED"}</span>
          </div>
        </div>

        {/* Voting control */}
        <div className="ad-voting-control">
          <span className="ad-control-label">Voting Control:</span>
          <button className="ad-btn-open" onClick={() => handleVotingStatus(true)} disabled={votingOpen}>
            Open Voting
          </button>
          <button className="ad-btn-close" onClick={() => handleVotingStatus(false)} disabled={!votingOpen}>
            Close Voting
          </button>
          <button className="ad-btn-refresh" onClick={loadResults}>Refresh</button>
        </div>

        {/* Message */}
        {message && (
          <div className={message.type === "success" ? "ad-success" : "ad-error"}>
            {message.text}
          </div>
        )}

        {/* Tabs */}
        <div className="ad-tabs">
          <button className={`ad-tab ${activeTab === "results" ? "active" : ""}`} onClick={() => setActiveTab("results")}>
            📊 Results
          </button>
          <button className={`ad-tab ${activeTab === "add" ? "active" : ""}`} onClick={() => setActiveTab("add")}>
            ➕ Add Candidate
          </button>
          <button className={`ad-tab ${activeTab === "voters" ? "active" : ""}`} onClick={() => setActiveTab("voters")}>
            👥 Voters ({voters.length})
          </button>
        </div>

        {/* Results Tab */}
        {activeTab === "results" && (
          <div className="ad-results">
            {loading && <p className="ad-loading">Loading...</p>}
            {Object.keys(groupedByPosition).map((position) => (
              <div key={position} className="ad-position-group">
                <h3 className="ad-position-title">{position}</h3>
                <div className="ad-results-list">
                  {groupedByPosition[position]
                    .sort((a, b) => b.voteCount - a.voteCount)
                    .map((c, i) => {
                      const total = groupedByPosition[position].reduce((sum, x) => sum + x.voteCount, 0);
                      const percent = total > 0 ? Math.round((c.voteCount / total) * 100) : 0;
                      return (
                        <div key={c.id} className={`ad-result-row ${i === 0 && c.voteCount > 0 ? "leading" : ""}`}>
                          <div className="ad-result-avatar">
                            {c.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                          </div>
                          <div className="ad-result-info">
                            <div className="ad-result-name">
                              {c.name}
                              {i === 0 && c.voteCount > 0 && <span className="ad-leading-badge">LEADING</span>}
                            </div>
                            <div className="ad-result-dept">{c.department}</div>
                            <div className="ad-progress-bar">
                              <div className="ad-progress-fill" style={{ width: `${percent}%` }}></div>
                            </div>
                          </div>
                          <div className="ad-result-stats">
                            <span className="ad-vote-count">{c.voteCount} votes</span>
                            <span className="ad-vote-percent">{percent}%</span>
                            <button className="ad-remove-btn" onClick={() => handleRemoveCandidate(c.id)}>Remove</button>
                            <button className="ad-replace-btn" onClick={() => handleReplaceImage(c.id)}>Replace Image</button>
                            <label style={{ marginLeft: 8 }}>
                              <input type="file" accept="image/*" style={{ display: 'none' }}
                                onChange={async (e) => {
                                  const f = e.target.files[0];
                                  if (!f) return;
                                  setUploading(true);
                                  try {
                                    const fd = new FormData();
                                    fd.append('file', f);
                                    const r = await axios.post('http://localhost:5000/api/admin/upload-image', fd, { headers: { ...headers, 'Content-Type': 'multipart/form-data' } });
                                    await axios.post('http://localhost:5000/api/admin/override-image', { id: c.id, image: r.data.filename }, { headers });
                                    setMessage({ type: 'success', text: 'Image applied' });
                                    loadResults();
                                  } catch (err) {
                                    setMessage({ type: 'error', text: 'Upload failed' });
                                  }
                                  setUploading(false);
                                }}
                              />
                              <span className="ad-upload-inline">Upload & Apply</span>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
            {candidates.length === 0 && !loading && (
              <p className="ad-empty">No candidates yet. Add some using the Add Candidate tab.</p>
            )}
          </div>
        )}

        {/* Add Candidate Tab */}
        {activeTab === "add" && (
          <div className="ad-add-form-wrap">
            <div
              className={`ad-dropzone ${dropActive ? 'active' : ''}`}
              onDragOver={handleDragOver}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={openFileDialog}
              role="button"
              tabIndex={0}
            >
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={(e) => handleUploadFile(e.target.files[0])} />
              <div style={{ pointerEvents: 'none' }}>
                <strong>Drag & drop an image here</strong>
                <div style={{ fontSize: 12, marginTop: 6 }}>or click to choose a file</div>
              </div>
            </div>
            <form className="ad-add-form" onSubmit={handleAddCandidate}>
              <h3 className="ad-form-title">Add New Candidate</h3>
              <div className="ad-form-row">
                <div className="ad-form-field">
                  <label>Full Name *</label>
                  <input type="text" placeholder="e.g. John Kamau" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="ad-form-field">
                  <label>Photo URL *</label>
                  <input type="text" placeholder="https://... or filename.jpg" value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })} required />
                  <div style={{ marginTop: 8 }}>
                    <input type="file" accept="image/*"
                      onChange={(e) => handleUploadFile(e.target.files[0])} disabled={uploading} />
                    {uploading && <span style={{ marginLeft: 8 }}>Uploading…</span>}
                    {uploadedFile && <span style={{ marginLeft: 8 }}>Uploaded: {uploadedFile}</span>}
                  </div>
                </div>
              </div>
              <div className="ad-form-field">
                <label>Campaign Motto *</label>
                <input type="text" placeholder="e.g. Unity, Progress and Excellence" value={form.motto}
                  onChange={(e) => setForm({ ...form, motto: e.target.value })} required />
              </div>
              <div className="ad-form-row">
                <div className="ad-form-field">
                  <label>Position *</label>
                  <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
                    {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="ad-form-field">
                  <label>School/Department *</label>
                  <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                    {SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <button className="ad-submit-btn" type="submit" disabled={loading}>
                {loading ? "Adding..." : "➕ Add Candidate to Blockchain"}
              </button>
            </form>
          </div>
        )}

        {/* Voters Tab */}
        {activeTab === "voters" && (
          <div className="ad-voters">
            {voterMessage && (
              <div className={voterMessage.type === "success" ? "ad-success" : "ad-error"}>
                {voterMessage.text}
              </div>
            )}
            {votersLoading && <p className="ad-loading">Loading voters...</p>}
            <table className="ad-voters-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Email</th>
                  <th>Reg Number</th>
                  <th>School</th>
                  <th>Positions Voted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {voters.map((v, i) => (
                  <tr key={v.id}>
                    <td>{i + 1}</td>
                    <td>{v.email}</td>
                    <td>{v.regNumber || "—"}</td>
                    <td>{v.school || "Not set"}</td>
                    <td>{Object.keys(v.hasVoted || {}).length} position(s)</td>
                    <td>
                      <button className="ad-remove-btn" onClick={() => handleRemoveVoter(v.id, v.email)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {voters.length === 0 && !votersLoading && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "#999", padding: 20 }}>
                      No voters registered yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </main>

      <footer className="ad-footer">
        © {new Date().getFullYear()} Taita Taveta University · Admin Panel · Blockchain Voting System
      </footer>
    </div>
  );
}

export default AdminDashboard;