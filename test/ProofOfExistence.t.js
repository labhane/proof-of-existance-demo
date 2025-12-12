const { expect } = require("chai");
const { ethers } = require("hardhat");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");

describe("ProofOfExistence", function () {
  async function deploy() {
    const [owner, other] = await ethers.getSigners();
    const PoE = await ethers.getContractFactory("ProofOfExistence");
    const poe = await PoE.deploy();
    await poe.waitForDeployment();
    return { poe, owner, other };
  }

  it("registers a hash and returns correct info", async () => {
    const { poe, owner } = await deploy();
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("hello"));
    await expect(poe.register(fileHash))
      .to.emit(poe, "DocumentRegistered")
      .withArgs(fileHash, owner.address, anyValue);

    const [registered, regOwner, timestamp] = await poe.isRegistered(fileHash);
    expect(registered).to.equal(true);
    expect(regOwner).to.equal(owner.address);
    expect(Number(timestamp)).to.be.greaterThan(0);
  });

  it("rejects empty hash", async () => {
    const { poe } = await deploy();
    const empty = "0x" + "00".repeat(32);
    await expect(poe.register(empty)).to.be.revertedWith("Empty hash");
  });

  it("rejects duplicate registration", async () => {
    const { poe } = await deploy();
    const h = ethers.keccak256(ethers.toUtf8Bytes("same"));
    await poe.register(h);
    await expect(poe.register(h)).to.be.revertedWith("Already registered");
  });

  it("tracks different owners for different hashes", async () => {
    const { poe, other } = await deploy();
    const h1 = ethers.keccak256(ethers.toUtf8Bytes("A"));
    const h2 = ethers.keccak256(ethers.toUtf8Bytes("B"));

    await poe.register(h1);
    await poe.connect(other).register(h2);

    const [r1, o1] = await poe.isRegistered(h1);
    const [r2, o2] = await poe.isRegistered(h2);
    expect(r1).to.equal(true);
    expect(r2).to.equal(true);
    expect(o1).to.not.equal(o2);
  });
});