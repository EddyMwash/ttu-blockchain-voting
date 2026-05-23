require("@nomicfoundation/hardhat-toolbox");
require("hardhat-ethernal");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.19",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    hardhat: {},
  },
  ethernal: {
    apiToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmaXJlYmFzZVVzZXJJZCI6Ijk5NzAwOWJlLTcwMGMtNGRkNi1iN2VkLTk3NjdkNzQyNDUwYiIsImFwaUtleSI6IkhYTVFDU0ItUjRNTU5KMC1QRkFKQzNCLUszMFg1WkoiLCJpYXQiOjE3NzY5MzA0MDV9.xdGpM1hpkGh9v1pDYo1UihhskMOdAOoff6lrpm-Wuy8",
    workspace: "TTU Blockchain Voting",
    resetOnStart: "TTU Blockchain Voting",
  },
  paths: {
    sources: "./contracts",
    scripts: "./scripts",
    artifacts: "./artifacts",
  },
};