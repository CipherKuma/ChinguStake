import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("USDT Token", function () {
  let usdt;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  beforeEach(async function () {
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();
    
    const USDT = await ethers.getContractFactory("USDT");
    usdt = await USDT.deploy(owner.address);
    await usdt.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await usdt.owner()).to.equal(owner.address);
    });

    it("Should have correct name and symbol", async function () {
      expect(await usdt.name()).to.equal("Tether USD");
      expect(await usdt.symbol()).to.equal("USDT");
    });

    it("Should have 6 decimals", async function () {
      expect(await usdt.decimals()).to.equal(6);
    });

    it("Should mint initial supply to owner", async function () {
      const expectedSupply = ethers.parseUnits("100000000", 6); // 100 million
      expect(await usdt.totalSupply()).to.equal(expectedSupply);
      expect(await usdt.balanceOf(owner.address)).to.equal(expectedSupply);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint", async function () {
      const mintAmount = ethers.parseUnits("1000", 6);
      await usdt.mint(addr1.address, mintAmount);
      expect(await usdt.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("Should allow added minter to mint", async function () {
      await usdt.addMinter(addr1.address);
      const mintAmount = ethers.parseUnits("1000", 6);
      await usdt.connect(addr1).mint(addr2.address, mintAmount);
      expect(await usdt.balanceOf(addr2.address)).to.equal(mintAmount);
    });

    it("Should not allow non-minter to mint", async function () {
      const mintAmount = ethers.parseUnits("1000", 6);
      await expect(
        usdt.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.revertedWith("Not authorized to mint");
    });

    it("Should not exceed max supply", async function () {
      const maxSupply = ethers.parseUnits("1000000000", 6); // 1 billion
      const currentSupply = await usdt.totalSupply();
      const mintAmount = maxSupply - currentSupply + 1n;
      
      await expect(
        usdt.mint(addr1.address, mintAmount)
      ).to.be.revertedWith("Exceeds max supply");
    });
  });

  describe("Minter Management", function () {
    it("Should add minter correctly", async function () {
      await usdt.addMinter(addr1.address);
      expect(await usdt.isMinter(addr1.address)).to.be.true;
    });

    it("Should remove minter correctly", async function () {
      await usdt.addMinter(addr1.address);
      await usdt.removeMinter(addr1.address);
      expect(await usdt.isMinter(addr1.address)).to.be.false;
    });

    it("Should emit MinterAdded event", async function () {
      await expect(usdt.addMinter(addr1.address))
        .to.emit(usdt, "MinterAdded")
        .withArgs(addr1.address);
    });

    it("Should emit MinterRemoved event", async function () {
      await usdt.addMinter(addr1.address);
      await expect(usdt.removeMinter(addr1.address))
        .to.emit(usdt, "MinterRemoved")
        .withArgs(addr1.address);
    });

    it("Should not allow non-owner to add minter", async function () {
      await expect(
        usdt.connect(addr1).addMinter(addr2.address)
      ).to.be.reverted;
    });
  });

  describe("Transfers", function () {
    beforeEach(async function () {
      const amount = ethers.parseUnits("1000", 6);
      await usdt.transfer(addr1.address, amount);
    });

    it("Should transfer tokens between accounts", async function () {
      const transferAmount = ethers.parseUnits("100", 6);
      await usdt.connect(addr1).transfer(addr2.address, transferAmount);
      expect(await usdt.balanceOf(addr2.address)).to.equal(transferAmount);
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialBalance = await usdt.balanceOf(addr1.address);
      await expect(
        usdt.connect(addr1).transfer(addr2.address, initialBalance + 1n)
      ).to.be.reverted;
    });
  });

  describe("Burning", function () {
    beforeEach(async function () {
      const amount = ethers.parseUnits("1000", 6);
      await usdt.transfer(addr1.address, amount);
    });

    it("Should allow users to burn their tokens", async function () {
      const burnAmount = ethers.parseUnits("100", 6);
      const initialBalance = await usdt.balanceOf(addr1.address);
      
      await usdt.connect(addr1).burn(burnAmount);
      
      expect(await usdt.balanceOf(addr1.address)).to.equal(initialBalance - burnAmount);
      expect(await usdt.totalSupply()).to.be.lessThan(ethers.parseUnits("100000000", 6));
    });
  });
});