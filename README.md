# 🗳️ TTU Blockchain Voting System
**Taita Taveta University — Student Guild Elections**

A full-stack blockchain voting DApp built with Solidity, Hardhat, React, and ethers.js.

---

## 📁 Project Structure

```
ttu-blockchain-voting/
├── contracts/
│   └── Voting.sol          ← Smart contract (Solidity)
├── scripts/
│   └── deploy.js           ← Hardhat deployment script
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js           ← Root component + wallet connection
│       ├── App.css          ← Global styles & CSS variables
│       ├── contractABI.js   ← Contract ABI for ethers.js
│       ├── contractAddress.js ← Auto-generated after deploy
│       ├── index.js         ← React entry point
│       ├── components/
│       │   ├── Navbar.js / .css
│       │   └── CandidateCard.js / .css
│       └── pages/
│           ├── LoginPage.js / .css
│           └── VotingPage.js / .css
├── hardhat.config.js
├── package.json
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) v18 or higher
- [MetaMask](https://metamask.io/) browser extension
- npm (comes with Node.js)

---

## 🚀 Step-by-Step Setup

### Step 1 — Install root (Hardhat) dependencies

```bash
cd ttu-blockchain-voting
npm install
```

### Step 2 — Compile the smart contract

```bash
npx hardhat compile
```

You should see: `Compiled 1 Solidity file successfully`

### Step 3 — Start the local Hardhat blockchain node

Open a **new terminal** and run:

```bash
npx hardhat node
```

This starts a local Ethereum node at `http://127.0.0.1:8545`.
It will print 20 test accounts with private keys — copy one for MetaMask.

### Step 4 — Deploy the contract

In your **original terminal** (keep the node running in the other):

```bash
npx hardhat run scripts/deploy.js --network localhost
```

This will:
- Deploy the `Voting` contract to localhost
- Add 6 sample TTU candidates (3 positions, 2 each)
- Open voting automatically
- Save the contract address to `frontend/src/contractAddress.js`

### Step 5 — Configure MetaMask

1. Open MetaMask → click the network dropdown → **Add network manually**
2. Fill in:
   - **Network name:** Hardhat Localhost
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency symbol:** ETH
3. Import a test account using one of the private keys printed by `npx hardhat node`

### Step 6 — Start the frontend

```bash
cd frontend
npm install
npm start
```

The app opens at **http://localhost:3000**

---

## 🗳️ How to Vote

1. Open `http://localhost:3000`
2. Click **Connect with MetaMask** — approve the connection
3. Browse candidates by position using the filter tabs
4. Click **Cast Vote** on your chosen candidate
5. Confirm the transaction in MetaMask
6. Your vote is recorded on-chain — the vote count updates live

---

## 📋 Sample Candidates (added by deploy.js)

| Name             | Position          |
|------------------|-------------------|
| Amina Wanjiku    | Guild President   |
| Brian Omondi     | Guild President   |
| Christine Mutua  | Secretary General |
| David Kipchoge   | Secretary General |
| Esther Achieng   | Finance Secretary |
| Felix Njoroge    | Finance Secretary |

To add real candidates with actual photos, edit `scripts/deploy.js` and update the `candidates` array with real names, image URLs, mottos, and positions.

---

## 🔧 Common Issues

| Problem | Fix |
|---|---|
| "MetaMask not found" | Install MetaMask extension |
| "Failed to load candidates" | Make sure `npx hardhat node` is running and the contract is deployed |
| Transaction fails | Check you're on the correct network (Chain ID 31337) |
| Wrong contract address | Re-run `deploy.js` — it auto-updates `contractAddress.js` |
| Already voted error | Each wallet address can only vote once per deployment |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Solidity 0.8.19 |
| Blockchain Tooling | Hardhat |
| Frontend | React 18 |
| Blockchain Integration | ethers.js v6 |
| Wallet | MetaMask |
| Styling | Plain CSS with CSS variables |

---

*Taita Taveta University — School of Mathematics and Informatics*
