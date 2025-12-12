# Proof of Existence - Full Local Demo (React UI + Tests)

## Requirements
- Node.js v18+
- MetaMask (browser extension)

## Install
1) Root deps:
   npm install
2) Frontend deps:
   npm --prefix frontend install

## Start local chain
- Terminal A:
  npm run node
  (Keep this running; you'll see 20 funded test accounts.)

## Compile and deploy
- Terminal B:
  npm run compile
  npm run deploy-local
- This writes frontend/src/contractInfo.json with address + ABI.

## Run UI
- Terminal C:
  npm run ui
- Open http://localhost:5173

## Connect MetaMask to Localhost
- Network:
  - Name: Localhost 8545
  - RPC URL: http://127.0.0.1:8545
  - Chain ID: 31337
  - Currency: ETH
- Import an account:
  - From Terminal A (Hardhat node), copy a private key.
  - MetaMask -> Import Account -> paste private key.

## Demo flow
1) Open the UI and click "Connect MetaMask".
2) Select a file; the UI shows its keccak256 hash.
3) Click "Register on-chain" -> signs a tx with your local account.
4) Click "Verify" -> shows owner and timestamp.
5) Modify the file and verify again -> should show "Not registered".

## CLI scripts (optional)
- Register:
  npm run register -- <address> <path>
- Verify:
  npm run verify -- <address> <path>

## All-in-one demo (auto start node, deploy, then UI)
- Single terminal:
  npm run demo
- Then open http://localhost:5173
- Note: Keep it running; it starts three processes.

## Run tests
- Terminal B:
  npm test

## Create a ZIP (to share)
- From project root:
  npm run make-zip
- Output:
  ../proof-of-existence-demo.zip

## Troubleshooting
- UI says missing contract:
  - Re-run `npm run deploy-local` (regenerates frontend/src/contractInfo.json).
- MetaMask wrong network:
  - Switch to Localhost 8545 (chainId 31337).
- Duplicate registration:
  - Same hash can’t be registered twice; change file content.