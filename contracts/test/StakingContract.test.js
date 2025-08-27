import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("StakingContract", function () {
  let stakingContract;
  let usdtToken;
  let circleContract;
  let owner;
  let staker1;
  let staker2;
  let addrs;
  let circleId;

  beforeEach(async function () {
    [owner, staker1, staker2, ...addrs] = await ethers.getSigners();
    
    // Deploy USDT token
    const USDT = await ethers.getContractFactory("USDT");
    usdtToken = await USDT.deploy(owner.address);
    await usdtToken.waitForDeployment();
    
    // Deploy Circle contract
    const CircleContract = await ethers.getContractFactory("CircleContract");
    circleContract = await CircleContract.deploy(owner.address);
    await circleContract.waitForDeployment();
    
    // Deploy Staking contract
    const StakingContract = await ethers.getContractFactory("StakingContract");
    stakingContract = await StakingContract.deploy(
      await usdtToken.getAddress(),
      owner.address
    );
    await stakingContract.waitForDeployment();
    
    // Create a circle
    await circleContract.connect(staker1).createCircle(
      "Test Staking Circle",
      ethers.parseUnits("10", 6),
      100
    );
    circleId = 1;
    
    // Fund stakers with USDT
    const fundAmount = ethers.parseUnits("10000", 6); // 10,000 USDT
    await usdtToken.transfer(staker1.address, fundAmount);
    await usdtToken.transfer(staker2.address, fundAmount);
    
    // Approve staking contract
    await usdtToken.connect(staker1).approve(
      await stakingContract.getAddress(),
      ethers.MaxUint256
    );
    await usdtToken.connect(staker2).approve(
      await stakingContract.getAddress(),
      ethers.MaxUint256
    );
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await stakingContract.owner()).to.equal(owner.address);
    });

    it("Should set the correct USDT token", async function () {
      expect(await stakingContract.usdtToken()).to.equal(
        await usdtToken.getAddress()
      );
    });

    it("Should have correct reward rate", async function () {
      expect(await stakingContract.REWARD_RATE()).to.equal(500); // 5% APY
    });
  });

  describe("Staking", function () {
    it("Should stake USDT successfully", async function () {
      const stakeAmount = ethers.parseUnits("100", 6);
      
      await expect(
        stakingContract.connect(staker1).stake(circleId, stakeAmount)
      ).to.emit(stakingContract, "Staked")
        .withArgs(staker1.address, circleId, stakeAmount);
      
      expect(await stakingContract.getUserStakeInCircle(staker1.address, circleId))
        .to.equal(stakeAmount);
      expect(await stakingContract.getStakedAmount(staker1.address))
        .to.equal(stakeAmount);
      expect(await stakingContract.totalStaked()).to.equal(stakeAmount);
    });

    it("Should update circle total staked", async function () {
      const stakeAmount = ethers.parseUnits("100", 6);
      await stakingContract.connect(staker1).stake(circleId, stakeAmount);
      
      expect(await stakingContract.circleTotalStaked(circleId))
        .to.equal(stakeAmount);
    });

    it("Should handle multiple stakers in same circle", async function () {
      const stake1 = ethers.parseUnits("100", 6);
      const stake2 = ethers.parseUnits("200", 6);
      
      await circleContract.connect(staker2).joinCircle(circleId);
      
      await stakingContract.connect(staker1).stake(circleId, stake1);
      await stakingContract.connect(staker2).stake(circleId, stake2);
      
      expect(await stakingContract.circleTotalStaked(circleId))
        .to.equal(stake1 + stake2);
      expect(await stakingContract.totalStaked())
        .to.equal(stake1 + stake2);
    });

    it("Should reject staking zero amount", async function () {
      await expect(
        stakingContract.connect(staker1).stake(circleId, 0)
      ).to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should reject staking with insufficient balance", async function () {
      const balance = await usdtToken.balanceOf(staker1.address);
      await expect(
        stakingContract.connect(staker1).stake(circleId, balance + 1n)
      ).to.be.revertedWith("Insufficient USDT balance");
    });
  });

  describe("Unstaking", function () {
    const stakeAmount = ethers.parseUnits("500", 6);
    
    beforeEach(async function () {
      await stakingContract.connect(staker1).stake(circleId, stakeAmount);
    });

    it("Should unstake USDT successfully", async function () {
      const unstakeAmount = ethers.parseUnits("200", 6);
      
      await expect(
        stakingContract.connect(staker1).unstake(circleId, unstakeAmount)
      ).to.emit(stakingContract, "Unstaked")
        .withArgs(staker1.address, circleId, unstakeAmount);
      
      expect(await stakingContract.getUserStakeInCircle(staker1.address, circleId))
        .to.equal(stakeAmount - unstakeAmount);
      expect(await usdtToken.balanceOf(staker1.address))
        .to.equal(ethers.parseUnits("9700", 6)); // 10000 - 500 + 200
    });

    it("Should unstake full amount", async function () {
      await stakingContract.connect(staker1).unstake(circleId, stakeAmount);
      
      expect(await stakingContract.getUserStakeInCircle(staker1.address, circleId))
        .to.equal(0);
      expect(await stakingContract.totalStaked()).to.equal(0);
    });

    it("Should reject unstaking more than staked", async function () {
      await expect(
        stakingContract.connect(staker1).unstake(circleId, stakeAmount + 1n)
      ).to.be.revertedWith("Insufficient staked amount");
    });

    it("Should reject unstaking zero amount", async function () {
      await expect(
        stakingContract.connect(staker1).unstake(circleId, 0)
      ).to.be.revertedWith("Amount must be greater than 0");
    });
  });

  describe("Rewards", function () {
    const stakeAmount = ethers.parseUnits("1000", 6);
    
    beforeEach(async function () {
      // Fund reward pool
      const rewardAmount = ethers.parseUnits("10000", 6);
      await usdtToken.approve(
        await stakingContract.getAddress(),
        rewardAmount
      );
      await stakingContract.fundRewardPool(rewardAmount);
      
      // Stake tokens
      await stakingContract.connect(staker1).stake(circleId, stakeAmount);
    });

    it("Should calculate rewards correctly", async function () {
      // Simulate time passing (1 year)
      await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine");
      
      const pendingRewards = await stakingContract.getPendingRewards(staker1.address);
      const expectedRewards = (stakeAmount * 500n) / 10000n; // 5% of 1000 = 50 USDT
      
      // Allow for small rounding differences
      expect(pendingRewards).to.be.closeTo(expectedRewards, ethers.parseUnits("1", 6));
    });

    it("Should claim rewards successfully", async function () {
      // Simulate time passing
      await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]); // 30 days
      await ethers.provider.send("evm_mine");
      
      const initialBalance = await usdtToken.balanceOf(staker1.address);
      
      await expect(
        stakingContract.connect(staker1).claimRewards()
      ).to.emit(stakingContract, "RewardsClaimed");
      
      const finalBalance = await usdtToken.balanceOf(staker1.address);
      expect(finalBalance).to.be.greaterThan(initialBalance);
      expect(await stakingContract.userRewards(staker1.address)).to.equal(0);
    });

    it("Should reject claiming with no rewards", async function () {
      // Claim immediately (no time passed)
      await expect(
        stakingContract.connect(staker2).claimRewards()
      ).to.be.revertedWith("No rewards to claim");
    });

    it("Should fund reward pool correctly", async function () {
      const fundAmount = ethers.parseUnits("5000", 6);
      const initialPool = await stakingContract.rewardPool();
      
      await usdtToken.approve(await stakingContract.getAddress(), fundAmount);
      
      await expect(
        stakingContract.fundRewardPool(fundAmount)
      ).to.emit(stakingContract, "RewardPoolFunded")
        .withArgs(fundAmount);
      
      expect(await stakingContract.rewardPool()).to.equal(initialPool + fundAmount);
    });
  });

  describe("Multiple Circles", function () {
    let circle2Id;
    
    beforeEach(async function () {
      // Create second circle
      await circleContract.connect(staker2).createCircle(
        "Second Circle",
        ethers.parseUnits("20", 6),
        50
      );
      circle2Id = 2;
      
      // Join circles
      await circleContract.connect(staker1).joinCircle(circle2Id);
    });

    it("Should handle staking in multiple circles", async function () {
      const stake1 = ethers.parseUnits("100", 6);
      const stake2 = ethers.parseUnits("200", 6);
      
      await stakingContract.connect(staker1).stake(circleId, stake1);
      await stakingContract.connect(staker1).stake(circle2Id, stake2);
      
      expect(await stakingContract.getUserStakeInCircle(staker1.address, circleId))
        .to.equal(stake1);
      expect(await stakingContract.getUserStakeInCircle(staker1.address, circle2Id))
        .to.equal(stake2);
      expect(await stakingContract.getStakedAmount(staker1.address))
        .to.equal(stake1 + stake2);
    });

    it("Should track circle totals independently", async function () {
      const stake1 = ethers.parseUnits("150", 6);
      const stake2 = ethers.parseUnits("250", 6);
      
      await stakingContract.connect(staker1).stake(circleId, stake1);
      await stakingContract.connect(staker2).stake(circle2Id, stake2);
      
      expect(await stakingContract.circleTotalStaked(circleId)).to.equal(stake1);
      expect(await stakingContract.circleTotalStaked(circle2Id)).to.equal(stake2);
    });
  });

  describe("Pausable", function () {
    it("Should pause and unpause", async function () {
      await stakingContract.connect(owner).pause();
      
      await expect(
        stakingContract.connect(staker1).stake(circleId, ethers.parseUnits("100", 6))
      ).to.be.revertedWithCustomError(stakingContract, "EnforcedPause");
      
      await stakingContract.connect(owner).unpause();
      
      await expect(
        stakingContract.connect(staker1).stake(circleId, ethers.parseUnits("100", 6))
      ).to.not.be.reverted;
    });

    it("Should allow emergency withdraw when paused", async function () {
      const amount = ethers.parseUnits("100", 6);
      await usdtToken.transfer(await stakingContract.getAddress(), amount);
      
      await stakingContract.connect(owner).pause();
      
      const ownerBalance = await usdtToken.balanceOf(owner.address);
      await stakingContract.connect(owner).emergencyWithdraw(
        await usdtToken.getAddress(),
        amount
      );
      
      expect(await usdtToken.balanceOf(owner.address))
        .to.equal(ownerBalance + amount);
    });

    it("Should only allow owner to emergency withdraw", async function () {
      await stakingContract.connect(owner).pause();
      
      await expect(
        stakingContract.connect(staker1).emergencyWithdraw(
          await usdtToken.getAddress(),
          100
        )
      ).to.be.reverted;
    });
  });
});