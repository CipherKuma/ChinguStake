import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("ChinguStake Integration Tests", function () {
  let usdt;
  let circleContract;
  let stakingContract;
  let owner;
  let user1;
  let user2;
  let user3;
  let addrs;

  beforeEach(async function () {
    [owner, user1, user2, user3, ...addrs] = await ethers.getSigners();
    
    // Deploy USDT
    const USDT = await ethers.getContractFactory("USDT");
    usdt = await USDT.deploy(owner.address);
    await usdt.waitForDeployment();
    console.log("USDT deployed to:", await usdt.getAddress());
    
    // Deploy CircleContract
    const CircleContract = await ethers.getContractFactory("CircleContract");
    circleContract = await CircleContract.deploy(owner.address);
    await circleContract.waitForDeployment();
    console.log("CircleContract deployed to:", await circleContract.getAddress());
    
    // Deploy StakingContract
    const StakingContract = await ethers.getContractFactory("StakingContract");
    stakingContract = await StakingContract.deploy(
      await usdt.getAddress(),
      owner.address
    );
    await stakingContract.waitForDeployment();
    console.log("StakingContract deployed to:", await stakingContract.getAddress());
    
    // Setup: Distribute USDT to users
    const userFundAmount = ethers.parseUnits("50000", 6); // 50,000 USDT each
    await usdt.transfer(user1.address, userFundAmount);
    await usdt.transfer(user2.address, userFundAmount);
    await usdt.transfer(user3.address, userFundAmount);
    
    // Setup: Fund reward pool
    const rewardPoolAmount = ethers.parseUnits("100000", 6); // 100,000 USDT
    await usdt.approve(await stakingContract.getAddress(), rewardPoolAmount);
    await stakingContract.fundRewardPool(rewardPoolAmount);
    
    // Setup: Approve staking contract for all users
    await usdt.connect(user1).approve(await stakingContract.getAddress(), ethers.MaxUint256);
    await usdt.connect(user2).approve(await stakingContract.getAddress(), ethers.MaxUint256);
    await usdt.connect(user3).approve(await stakingContract.getAddress(), ethers.MaxUint256);
  });

  describe("Complete User Flow", function () {
    it("Should complete full staking lifecycle", async function () {
      console.log("\n=== Starting Complete User Flow Test ===\n");
      
      // Step 1: Create circles
      console.log("Step 1: Creating circles...");
      await circleContract.connect(user1).createCircle(
        "Premium Circle",
        ethers.parseUnits("1000", 6), // 1000 USDT minimum
        10 // Max 10 members
      );
      
      await circleContract.connect(user2).createCircle(
        "Standard Circle",
        ethers.parseUnits("100", 6), // 100 USDT minimum
        50 // Max 50 members
      );
      
      expect(await circleContract.totalCircles()).to.equal(2);
      console.log("✓ Circles created successfully");
      
      // Step 2: Users join circles
      console.log("\nStep 2: Users joining circles...");
      await circleContract.connect(user2).joinCircle(1); // User2 joins Premium
      await circleContract.connect(user3).joinCircle(1); // User3 joins Premium
      await circleContract.connect(user1).joinCircle(2); // User1 joins Standard
      await circleContract.connect(user3).joinCircle(2); // User3 joins Standard
      
      expect(await circleContract.isMember(1, user2.address)).to.be.true;
      expect(await circleContract.isMember(2, user3.address)).to.be.true;
      console.log("✓ Users joined circles successfully");
      
      // Step 3: Stake in circles
      console.log("\nStep 3: Users staking in circles...");
      await stakingContract.connect(user1).stake(1, ethers.parseUnits("5000", 6));
      await stakingContract.connect(user2).stake(1, ethers.parseUnits("3000", 6));
      await stakingContract.connect(user3).stake(1, ethers.parseUnits("2000", 6));
      
      await stakingContract.connect(user1).stake(2, ethers.parseUnits("500", 6));
      await stakingContract.connect(user2).stake(2, ethers.parseUnits("1000", 6));
      await stakingContract.connect(user3).stake(2, ethers.parseUnits("1500", 6));
      
      expect(await stakingContract.circleTotalStaked(1)).to.equal(ethers.parseUnits("10000", 6));
      expect(await stakingContract.circleTotalStaked(2)).to.equal(ethers.parseUnits("3000", 6));
      console.log("✓ Staking completed successfully");
      
      // Step 4: Simulate time passing for rewards
      console.log("\nStep 4: Simulating time for reward accrual...");
      await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]); // 30 days
      await ethers.provider.send("evm_mine");
      
      const user1Rewards = await stakingContract.getPendingRewards(user1.address);
      const user2Rewards = await stakingContract.getPendingRewards(user2.address);
      const user3Rewards = await stakingContract.getPendingRewards(user3.address);
      
      console.log(`User1 pending rewards: ${ethers.formatUnits(user1Rewards, 6)} USDT`);
      console.log(`User2 pending rewards: ${ethers.formatUnits(user2Rewards, 6)} USDT`);
      console.log(`User3 pending rewards: ${ethers.formatUnits(user3Rewards, 6)} USDT`);
      
      expect(user1Rewards).to.be.greaterThan(0);
      expect(user2Rewards).to.be.greaterThan(0);
      expect(user3Rewards).to.be.greaterThan(0);
      console.log("✓ Rewards accrued successfully");
      
      // Step 5: Claim rewards
      console.log("\nStep 5: Users claiming rewards...");
      const user1BalanceBefore = await usdt.balanceOf(user1.address);
      await stakingContract.connect(user1).claimRewards();
      const user1BalanceAfter = await usdt.balanceOf(user1.address);
      
      expect(user1BalanceAfter).to.be.greaterThan(user1BalanceBefore);
      console.log(`✓ User1 claimed ${ethers.formatUnits(user1BalanceAfter - user1BalanceBefore, 6)} USDT`);
      
      // Step 6: Partial unstaking
      console.log("\nStep 6: Partial unstaking...");
      await stakingContract.connect(user2).unstake(1, ethers.parseUnits("1000", 6));
      
      expect(await stakingContract.getUserStakeInCircle(user2.address, 1))
        .to.equal(ethers.parseUnits("2000", 6));
      console.log("✓ Partial unstaking successful");
      
      // Step 7: Leave circle and full unstake
      console.log("\nStep 7: Leave circle and full unstake...");
      await stakingContract.connect(user3).unstake(2, ethers.parseUnits("1500", 6));
      await circleContract.connect(user3).leaveCircle(2);
      
      expect(await circleContract.isMember(2, user3.address)).to.be.false;
      console.log("✓ User left circle successfully");
      
      console.log("\n=== Complete User Flow Test Passed ===\n");
    });
  });

  describe("Edge Cases and Security", function () {
    it("Should handle maximum members correctly", async function () {
      // Create a circle with max 3 members
      await circleContract.connect(user1).createCircle(
        "Limited Circle",
        ethers.parseUnits("10", 6),
        3
      );
      
      // Fill the circle
      await circleContract.connect(user2).joinCircle(1);
      await circleContract.connect(user3).joinCircle(1);
      
      // Try to join when full
      await expect(
        circleContract.connect(addrs[0]).joinCircle(1)
      ).to.be.revertedWith("Circle is full");
    });

    it("Should prevent staking without sufficient balance", async function () {
      await circleContract.connect(user1).createCircle(
        "Test Circle",
        ethers.parseUnits("10", 6),
        10
      );
      
      const balance = await usdt.balanceOf(user1.address);
      
      await expect(
        stakingContract.connect(user1).stake(1, balance + 1n)
      ).to.be.revertedWith("Insufficient USDT balance");
    });

    it("Should handle reward pool depletion gracefully", async function () {
      // Create circle and stake
      await circleContract.connect(user1).createCircle(
        "Test Circle",
        ethers.parseUnits("10", 6),
        10
      );
      
      const hugeStake = ethers.parseUnits("50000", 6);
      await stakingContract.connect(user1).stake(1, hugeStake);
      
      // Fast forward 10 years
      await ethers.provider.send("evm_increaseTime", [10 * 365 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine");
      
      // Try to claim more rewards than available in pool
      const rewards = await stakingContract.getPendingRewards(user1.address);
      const rewardPool = await stakingContract.rewardPool();
      
      if (rewards > rewardPool) {
        await expect(
          stakingContract.connect(user1).claimRewards()
        ).to.be.revertedWith("Insufficient reward pool");
      }
    });

    it("Should handle concurrent operations correctly", async function () {
      // Create circles
      await Promise.all([
        circleContract.connect(user1).createCircle("Circle A", ethers.parseUnits("10", 6), 100),
        circleContract.connect(user2).createCircle("Circle B", ethers.parseUnits("20", 6), 100),
        circleContract.connect(user3).createCircle("Circle C", ethers.parseUnits("30", 6), 100)
      ]);
      
      expect(await circleContract.totalCircles()).to.equal(3);
      
      // Multiple users staking simultaneously
      await Promise.all([
        stakingContract.connect(user1).stake(1, ethers.parseUnits("100", 6)),
        stakingContract.connect(user2).stake(2, ethers.parseUnits("200", 6)),
        stakingContract.connect(user3).stake(3, ethers.parseUnits("300", 6))
      ]);
      
      expect(await stakingContract.totalStaked()).to.equal(ethers.parseUnits("600", 6));
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to pause and unpause contracts", async function () {
      // Pause circle contract
      await circleContract.connect(owner).pause();
      
      await expect(
        circleContract.connect(user1).createCircle("Test", ethers.parseUnits("10", 6), 10)
      ).to.be.revertedWithCustomError(circleContract, "EnforcedPause");
      
      // Unpause
      await circleContract.connect(owner).unpause();
      
      await expect(
        circleContract.connect(user1).createCircle("Test", ethers.parseUnits("10", 6), 10)
      ).to.not.be.reverted;
      
      // Pause staking contract
      await stakingContract.connect(owner).pause();
      
      await expect(
        stakingContract.connect(user1).stake(1, ethers.parseUnits("100", 6))
      ).to.be.revertedWithCustomError(stakingContract, "EnforcedPause");
      
      await stakingContract.connect(owner).unpause();
    });

    it("Should allow owner to add/remove minters", async function () {
      await usdt.connect(owner).addMinter(user1.address);
      expect(await usdt.isMinter(user1.address)).to.be.true;
      
      await usdt.connect(user1).mint(user2.address, ethers.parseUnits("1000", 6));
      expect(await usdt.balanceOf(user2.address)).to.equal(ethers.parseUnits("51000", 6));
      
      await usdt.connect(owner).removeMinter(user1.address);
      expect(await usdt.isMinter(user1.address)).to.be.false;
      
      await expect(
        usdt.connect(user1).mint(user2.address, ethers.parseUnits("1000", 6))
      ).to.be.revertedWith("Not authorized to mint");
    });

    it("Should handle emergency withdrawal", async function () {
      // Send some USDT to staking contract
      await usdt.transfer(await stakingContract.getAddress(), ethers.parseUnits("1000", 6));
      
      // Pause the contract
      await stakingContract.connect(owner).pause();
      
      // Emergency withdraw
      const ownerBalance = await usdt.balanceOf(owner.address);
      await stakingContract.connect(owner).emergencyWithdraw(
        await usdt.getAddress(),
        ethers.parseUnits("1000", 6)
      );
      
      expect(await usdt.balanceOf(owner.address))
        .to.equal(ownerBalance + ethers.parseUnits("1000", 6));
    });
  });

  describe("Gas Usage Analysis", function () {
    it("Should log gas usage for main operations", async function () {
      console.log("\n=== Gas Usage Analysis ===\n");
      
      // Create circle
      const createTx = await circleContract.connect(user1).createCircle(
        "Gas Test Circle",
        ethers.parseUnits("100", 6),
        10
      );
      const createReceipt = await createTx.wait();
      console.log(`Create Circle Gas: ${createReceipt.gasUsed.toString()}`);
      
      // Join circle
      const joinTx = await circleContract.connect(user2).joinCircle(1);
      const joinReceipt = await joinTx.wait();
      console.log(`Join Circle Gas: ${joinReceipt.gasUsed.toString()}`);
      
      // Stake
      const stakeTx = await stakingContract.connect(user1).stake(1, ethers.parseUnits("1000", 6));
      const stakeReceipt = await stakeTx.wait();
      console.log(`Stake Gas: ${stakeReceipt.gasUsed.toString()}`);
      
      // Simulate time for rewards
      await ethers.provider.send("evm_increaseTime", [7 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine");
      
      // Claim rewards
      const claimTx = await stakingContract.connect(user1).claimRewards();
      const claimReceipt = await claimTx.wait();
      console.log(`Claim Rewards Gas: ${claimReceipt.gasUsed.toString()}`);
      
      // Unstake
      const unstakeTx = await stakingContract.connect(user1).unstake(1, ethers.parseUnits("500", 6));
      const unstakeReceipt = await unstakeTx.wait();
      console.log(`Unstake Gas: ${unstakeReceipt.gasUsed.toString()}`);
      
      console.log("\n=== Gas Analysis Complete ===\n");
    });
  });
});