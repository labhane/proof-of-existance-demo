const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

function keccak256File(filePath) {
  const data = fs.readFileSync(filePath);
  const bytes = new Uint8Array(data);
  return hre.ethers.keccak256(bytes);
}

async function main() {
  const [contractAddress, filePath] = process.argv.slice(2);
  if (!contractAddress || !filePath) {
    console.error("Usage: npm run verify -- <contractAddress> <pathToFile>");
    process.exit(1);
  }

  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    console.error("File not found:", absPath);
    process.exit(1);
  }

  const fileHash = keccak256File(absPath);
  const poe = await hre.ethers.getContractAt("ProofOfExistence", contractAddress);

  const [registered, owner, timestamp] = await poe.isRegistered(fileHash);

  if (!registered) {
    console.log("Not registered on-chain.");
  } else {
    const when = new Date(Number(timestamp) * 1000).toISOString();
    console.log("Registered!");
    console.log("Owner:", owner);
    console.log("Timestamp (UTC):", when);
    console.log("Hash:", fileHash);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});