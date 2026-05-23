// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Voting {

    struct Candidate {
        uint id;
        string name;
        string image;
        string motto;
        string position;
        string department;
        uint voteCount;
        bool active;
    }

    address public admin;
    uint public candidateCount;
    bool public votingOpen;

    mapping(uint => Candidate) public candidates;

    // tracks votes: email => position => candidateId
    mapping(string => mapping(string => uint)) public votedFor;
    // tracks if voted: email => position => bool
    mapping(string => mapping(string => bool)) public hasVoted;

    event CandidateAdded(uint id, string name, string position);
    event Voted(string email, uint candidateId, string position);
    event VotingStatusChanged(bool isOpen);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier votingIsOpen() {
        require(votingOpen, "Voting is closed");
        _;
    }

    constructor() {
        admin = msg.sender;
        votingOpen = false;
        candidateCount = 0;
    }

    function addCandidate(
        string memory _name,
        string memory _image,
        string memory _motto,
        string memory _position,
        string memory _department
    ) public onlyAdmin {
        candidateCount++;
        candidates[candidateCount] = Candidate({
            id: candidateCount,
            name: _name,
            image: _image,
            motto: _motto,
            position: _position,
            department: _department,
            voteCount: 0,
            active: true
        });
        emit CandidateAdded(candidateCount, _name, _position);
    }

    function removeCandidate(uint _id) public onlyAdmin {
        require(_id > 0 && _id <= candidateCount, "Invalid candidate");
        Candidate storage c = candidates[_id];
        require(c.active, "Candidate already removed");
        c.active = false;
    }

    function vote(
        string memory _email,
        uint _candidateId,
        string memory _position
    ) public votingIsOpen {
        require(!hasVoted[_email][_position], "Already voted for this position");
        require(_candidateId > 0 && _candidateId <= candidateCount, "Invalid candidate");

        hasVoted[_email][_position] = true;
        votedFor[_email][_position] = _candidateId;
        candidates[_candidateId].voteCount++;

        emit Voted(_email, _candidateId, _position);
    }

    function setVotingStatus(bool _status) public onlyAdmin {
        votingOpen = _status;
        emit VotingStatusChanged(_status);
    }

    function getCandidate(uint _id) public view returns (
        uint, string memory, string memory,
        string memory, string memory, string memory, uint
        , bool
    ) {
        Candidate memory c = candidates[_id];
        return (c.id, c.name, c.image, c.motto, c.position, c.department, c.voteCount, c.active);
    }

    function checkVoted(string memory _email, string memory _position)
        public view returns (bool) {
        return hasVoted[_email][_position];
    }

    function getTotalVotes() public view returns (uint total) {
        for (uint i = 1; i <= candidateCount; i++) {
            total += candidates[i].voteCount;
        }
    }
}
