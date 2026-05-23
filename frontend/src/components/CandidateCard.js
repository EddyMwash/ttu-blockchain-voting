// src/components/CandidateCard.js
import React, { useState } from "react";
import "./CandidateCard.css";

function CandidateCard({ candidate, onVote, alreadyVoted, votingOpen, isMyVote, voting }) {
  const [imgError, setImgError] = useState(false);

  function getButtonLabel() {
    if (isMyVote) return "✔ You Voted Here";
    if (alreadyVoted) return "Voted for this Position";
    if (!votingOpen) return "Voting Closed";
    if (voting) return "Processing…";
    return "Cast Vote";
  }

  function isButtonDisabled() {
    return alreadyVoted || !votingOpen || voting;
  }

  return (
    <div className={`candidate-card ${isMyVote ? "my-vote" : ""}`}>

      {/* Position ribbon */}
      <div className="candidate-position">{candidate.position}</div>

      {/* Photo */}
      <div className="candidate-img-wrap">
        {!imgError ? (
          <img
            src={candidate.image}
            alt={candidate.name}
            className="candidate-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="candidate-img-fallback">
            {candidate.name.charAt(0)}
          </div>
        )}
        {isMyVote && <div className="voted-checkmark">✓</div>}
      </div>

      {/* Info */}
      <div className="candidate-info">
        <h3 className="candidate-name">{candidate.name}</h3>
        <p className="candidate-dept">{candidate.department}</p>
        <p className="candidate-motto">"{candidate.motto}"</p>
      </div>

      {/* Vote button — passes both id and position */}
      <button
        className={`vote-btn ${isMyVote ? "voted" : ""}`}
        onClick={() => onVote(candidate.id, candidate.position)}
        disabled={isButtonDisabled()}
      >
        {voting && !isButtonDisabled() && (
          <span className="small-spinner"></span>
        )}
        {getButtonLabel()}
      </button>

    </div>
  );
}

export default CandidateCard;