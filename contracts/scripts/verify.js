const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const network = hre.network.name;
  console.log(`Verifying contracts on ${network}...`);
  
  // Load deployment info
  const deploymentFile = path.join(__dirname, `../deployments/${network}-deployment.json`);
  if (!fs.existsSync(deploymentFile)) {
    console.error(`No deployment found for ${network}`);
    process.exit(1);
  }
  
  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  const [deployer] = await hre.ethers.getSigners();
  
  // Verify USDT
  console.log("\nVerifying USDT...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.USDT.address,
      constructorArguments: [deployer.address],
    });
    console.log("✅ USDT verified");
  } catch (error) {
    console.log("❌ USDT verification failed:", error.message);
  }
  
  // Verify CircleContract
  console.log("\nVerifying CircleContract...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.CircleContract.address,
      constructorArguments: [deployer.address],
    });
    console.log("✅ CircleContract verified");
  } catch (error) {
    console.log("❌ CircleContract verification failed:", error.message);
  }
  
  // Verify StakingContract
  console.log("\nVerifying StakingContract...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.StakingContract.address,
      constructorArguments: [deployment.contracts.USDT.address, deployer.address],
    });
    console.log("✅ StakingContract verified");
  } catch (error) {
    console.log("❌ StakingContract verification failed:", error.message);
  }
  
  console.log("\n✨ Verification process completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });