const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

function keccak256File(filePath) {
  const data = fs.readFileSync(filePath);
  const bytes = new Uint8Array(data);
  return hre.ethers.keccak256(bytes);
}

async function main() {
  const [signer] = await hre.ethers.getSigners();

  const [contractAddress, filePath] = process.argv.slice(2);
  if (!contractAddress || !filePath) {
    console.error("Usage: npm run register -- <contractAddress> <pathToFile>");
    process.exit(1);
  }

  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    console.error("File not found:", absPath);
    process.exit(1);
  }

  const fileHash = keccak256File(absPath);
  const poe = await hre.ethers.getContractAt("ProofOfExistence", contractAddress, signer);

  console.log("Registering hash:", fileHash, "for file:", absPath);
  const tx = await poe.register(fileHash);
  await tx.wait();
  console.log("Registered. Tx hash:", tx.hash);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});