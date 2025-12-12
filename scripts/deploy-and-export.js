// scripts/deploy-and-export.js
const fs = require('fs');
const path = require('path');
const hre = require('hardhat');

const FRONTEND_PATH = path.join(__dirname, '..', 'frontend', 'src', 'contractInfo.json');
const CONTRACT_NAME = 'ProofOfExistence'; // <-- change if your name differs

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with:', deployer.address);

  const Factory = await hre.ethers.getContractFactory(CONTRACT_NAME);
  const contract = await Factory.deploy();
  await contract.deployed?.(); // ethers v5
  if (contract.waitForDeployment) await contract.waitForDeployment(); // ethers v6
  const address = contract.address || (await contract.getAddress());

  const artifact = await hre.artifacts.readArtifact(CONTRACT_NAME);
  const chainId = hre.network.config.chainId ?? 31337;

  const payload = {
    name: CONTRACT_NAME,
    address,
    chainId,
    abi: artifact.abi,
  };

  const outDir = path.dirname(FRONTEND_PATH);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(FRONTEND_PATH, JSON.stringify(payload, null, 2));
  console.log('Deployed', CONTRACT_NAME, 'to:', address);
  console.log('Wrote frontend config to:', FRONTEND_PATH);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

