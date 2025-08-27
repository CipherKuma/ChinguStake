import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("CircleContract", function () {
  let circleContract;
  let owner;
  let creator;
  let user1;
  let user2;
  let addrs;

  beforeEach(async function () {
    [owner, creator, user1, user2, ...addrs] = await ethers.getSigners();
    
    const CircleContract = await ethers.getContractFactory("CircleContract");
    circleContract = await CircleContract.deploy(owner.address);
    await circleContract.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await circleContract.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero circles", async function () {
      expect(await circleContract.totalCircles()).to.equal(0);
      expect(await circleContract.activeCircles()).to.equal(0);
    });
  });

  describe("Circle Creation", function () {
    it("Should create a circle successfully", async function () {
      const circleName = "Test Circle";
      const minStake = ethers.parseUnits("10", 6); // 10 USDT
      const maxMembers = 100;

      await expect(
        circleContract.connect(creator).createCircle(circleName, minStake, maxMembers)
      ).to.emit(circleContract, "CircleCreated");

      const circle = await circleContract.circles(1);
      expect(circle.name).to.equal(circleName);
      expect(circle.creator).to.equal(creator.address);
      expect(circle.minStake).to.equal(minStake);
      expect(circle.maxMembers).to.equal(maxMembers);
      expect(circle.memberCount).to.equal(1); // Creator auto-joins
      expect(circle.isActive).to.be.true;
    });

    it("Should auto-join creator to the circle", async function () {
      await circleContract.connect(creator).createCircle(
        "Test Circle",
        ethers.parseUnits("10", 6),
        100
      );

      expect(await circleContract.isMember(1, creator.address)).to.be.true;
      const userCircles = await circleContract.getUserCircles(creator.address);
      expect(userCircles).to.include(1n);
    });

    it("Should reject empty circle name", async function () {
      await expect(
        circleContract.connect(creator).createCircle(
          "",
          ethers.parseUnits("10", 6),
          100
        )
      ).to.be.revertedWith("Name cannot be empty");
    });

    it("Should reject name too long", async function () {
      const longName = "a".repeat(101);
      await expect(
        circleContract.connect(creator).createCircle(
          longName,
          ethers.parseUnits("10", 6),
          100
        )
      ).to.be.revertedWith("Name too long");
    });

    it("Should reject min stake less than 1 USDT", async function () {
      await expect(
        circleContract.connect(creator).createCircle(
          "Test Circle",
          ethers.parseUnits("0.5", 6),
          100
        )
      ).to.be.revertedWith("Min stake must be at least 1 USDT");
    });
  });

  describe("Circle Membership", function () {
    let circleId;

    beforeEach(async function () {
      const tx = await circleContract.connect(creator).createCircle(
        "Test Circle",
        ethers.parseUnits("10", 6),
        3 // Max 3 members for testing
      );
      const receipt = await tx.wait();
      circleId = 1;
    });

    it("Should allow users to join circle", async function () {
      await expect(
        circleContract.connect(user1).joinCircle(circleId)
      ).to.emit(circleContract, "UserJoinedCircle")
        .withArgs(circleId, user1.address);

      expect(await circleContract.isMember(circleId, user1.address)).to.be.true;
      const circle = await circleContract.circles(circleId);
      expect(circle.memberCount).to.equal(2);
    });

    it("Should not allow joining when circle is full", async function () {
      await circleContract.connect(user1).joinCircle(circleId);
      await circleContract.connect(user2).joinCircle(circleId);
      
      // Circle now has 3 members (creator + 2 users)
      await expect(
        circleContract.connect(addrs[0]).joinCircle(circleId)
      ).to.be.revertedWith("Circle is full");
    });

    it("Should not allow joining twice", async function () {
      await circleContract.connect(user1).joinCircle(circleId);
      
      await expect(
        circleContract.connect(user1).joinCircle(circleId)
      ).to.be.revertedWith("Already a member");
    });

    it("Should allow leaving circle", async function () {
      await circleContract.connect(user1).joinCircle(circleId);
      
      await expect(
        circleContract.connect(user1).leaveCircle(circleId)
      ).to.emit(circleContract, "UserLeftCircle")
        .withArgs(circleId, user1.address);

      expect(await circleContract.isMember(circleId, user1.address)).to.be.false;
      const circle = await circleContract.circles(circleId);
      expect(circle.memberCount).to.equal(1);
    });

    it("Should not allow creator to leave circle", async function () {
      await expect(
        circleContract.connect(creator).leaveCircle(circleId)
      ).to.be.revertedWith("Creator cannot leave");
    });

    it("Should track user circles correctly", async function () {
      // Create another circle
      await circleContract.connect(user1).createCircle(
        "Circle 2",
        ethers.parseUnits("5", 6),
        10
      );
      
      // User1 joins first circle
      await circleContract.connect(user1).joinCircle(1);
      
      const userCircles = await circleContract.getUserCircles(user1.address);
      expect(userCircles).to.have.lengthOf(2);
      expect(userCircles).to.include(1n);
      expect(userCircles).to.include(2n);
    });
  });

  describe("Circle Management", function () {
    let circleId;

    beforeEach(async function () {
      await circleContract.connect(creator).createCircle(
        "Original Circle",
        ethers.parseUnits("10", 6),
        50
      );
      circleId = 1;
    });

    it("Should allow creator to update circle", async function () {
      const newName = "Updated Circle";
      const newMinStake = ethers.parseUnits("20", 6);
      const newMaxMembers = 100;

      await expect(
        circleContract.connect(creator).updateCircle(
          circleId,
          newName,
          newMinStake,
          newMaxMembers
        )
      ).to.emit(circleContract, "CircleUpdated")
        .withArgs(circleId, newName, newMinStake, newMaxMembers);

      const circle = await circleContract.circles(circleId);
      expect(circle.name).to.equal(newName);
      expect(circle.minStake).to.equal(newMinStake);
      expect(circle.maxMembers).to.equal(newMaxMembers);
    });

    it("Should not allow non-creator to update circle", async function () {
      await expect(
        circleContract.connect(user1).updateCircle(
          circleId,
          "Hacked",
          ethers.parseUnits("1", 6),
          1000
        )
      ).to.be.revertedWith("Only creator can update");
    });

    it("Should allow creator to deactivate circle", async function () {
      await expect(
        circleContract.connect(creator).deactivateCircle(circleId)
      ).to.emit(circleContract, "CircleDeactivated")
        .withArgs(circleId);

      const circle = await circleContract.circles(circleId);
      expect(circle.isActive).to.be.false;
      expect(await circleContract.activeCircles()).to.equal(0);
    });

    it("Should allow owner to deactivate any circle", async function () {
      await circleContract.connect(owner).deactivateCircle(circleId);
      const circle = await circleContract.circles(circleId);
      expect(circle.isActive).to.be.false;
    });
  });

  describe("Circle Information", function () {
    beforeEach(async function () {
      await circleContract.connect(creator).createCircle(
        "Info Circle",
        ethers.parseUnits("15", 6),
        25
      );
    });

    it("Should get circle info correctly", async function () {
      const [name, totalStaked, memberCount, minStake] = 
        await circleContract.getCircleInfo(1);
      
      expect(name).to.equal("Info Circle");
      expect(totalStaked).to.equal(0);
      expect(memberCount).to.equal(1);
      expect(minStake).to.equal(ethers.parseUnits("15", 6));
    });

    it("Should get active circles with pagination", async function () {
      // Create more circles
      for (let i = 0; i < 5; i++) {
        await circleContract.connect(addrs[i]).createCircle(
          `Circle ${i}`,
          ethers.parseUnits("10", 6),
          10
        );
      }

      const [circles, total] = await circleContract.getActiveCircles(0, 3);
      expect(circles).to.have.lengthOf(3);
      expect(total).to.equal(6); // 1 from beforeEach + 5 new ones
    });
  });

  describe("Pausable", function () {
    it("Should pause and unpause", async function () {
      await circleContract.connect(owner).pause();
      
      await expect(
        circleContract.connect(creator).createCircle(
          "Test",
          ethers.parseUnits("10", 6),
          10
        )
      ).to.be.revertedWithCustomError(circleContract, "EnforcedPause");

      await circleContract.connect(owner).unpause();
      
      await expect(
        circleContract.connect(creator).createCircle(
          "Test",
          ethers.parseUnits("10", 6),
          10
        )
      ).to.not.be.reverted;
    });

    it("Should only allow owner to pause", async function () {
      await expect(
        circleContract.connect(user1).pause()
      ).to.be.reverted;
    });
  });
});