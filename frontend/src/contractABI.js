// src/contractABI.js
export const CONTRACT_ABI = [
  "constructor()",
  "function addCandidate(string _name, string _image, string _motto, string _position) public",
  "function admin() public view returns (address)",
  "function candidateCount() public view returns (uint256)",
  "function checkVoted(address _voter) public view returns (bool)",
  "function getCandidate(uint256 _id) public view returns (uint256, string, string, string, string, uint256)",
  "function getTotalVotes() public view returns (uint256)",
  "function hasVoted(address) public view returns (bool)",
  "function setVotingStatus(bool _status) public",
  "function vote(uint256 _candidateId) public",
  "function votedFor(address) public view returns (uint256)",
  "function votingOpen() public view returns (bool)",
  "event CandidateAdded(uint256 id, string name, string position)",
  "event Voted(address indexed voter, uint256 candidateId)",
  "event VotingStatusChanged(bool isOpen)"
];