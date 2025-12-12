const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const PoE = await hre.ethers.getContractFactory("ProofOfExistence");
  const poe = await PoE.deploy();
  await poe.waitForDeployment();

  const address = await poe.getAddress();
  console.log("ProofOfExistence deployed to:", address);

  // Write address + ABI for frontend
  const artifact = await hre.artifacts.readArtifact("ProofOfExistence");
  const info = { address, abi: artifact.abi };

  const frontDir = path.join(__dirname, "..", "frontend", "src");
  fs.mkdirSync(frontDir, { recursive: true });
  fs.writeFileSync(path.join(frontDir, "contractInfo.json"), JSON.stringify(info, null, 2));
  console.log("Wrote frontend/src/contractInfo.json");

  // Also save a copy in deployed/
  const deployedDir = path.join(__dirname, "..", "deployed");
  fs.mkdirSync(deployedDir, { recursive: true });
  fs.writeFileSync(path.join(deployedDir, "localhost.json"), JSON.stringify(info, null, 2));
  console.log("Saved deployed/localhost.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});