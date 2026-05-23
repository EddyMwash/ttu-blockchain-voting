// scripts/readContract.js
// Run with: npx hardhat run scripts/readContract.js --network localhost

const hre = require("hardhat");

async function main() {
  const address = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = Voting.attach(address);

  const count = await voting.candidateCount();
  const open = await voting.votingOpen();
  const totalVotes = await voting.getTotalVotes();

  const signers = await hre.ethers.getSigners();
  const first = signers[0].address;
  let votedFor = 0;
  try {
    votedFor = await voting.votedFor(first);
  } catch (err) {
    console.error('votedFor call failed:', err.message || err);
  }

  console.log("Contract:", address);
  console.log("candidateCount:", count.toString());
  console.log("votingOpen:", open);
  console.log("getTotalVotes:", totalVotes.toString());
  console.log("first signer:", first);
  console.log("votedFor(first):", votedFor.toString());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});