import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("🚀 Starting deployment...");
  
  const network = hre.network.name;
  console.log(`Deploying to network: ${network}`);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deploying with account: ${deployer.address}`);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Account balance: ${hre.ethers.formatEther(balance)} KAIA`);
  
  // 1. Deploy USDT Token
  console.log("\n📝 Deploying USDT Token...");
  const USDT = await hre.ethers.getContractFactory("USDT");
  const usdt = await USDT.deploy(deployer.address);
  await usdt.waitForDeployment();
  const usdtAddress = await usdt.getAddress();
  console.log(`✅ USDT deployed to: ${usdtAddress}`);
  
  // 2. Deploy CircleContract
  console.log("\n📝 Deploying CircleContract...");
  const CircleContract = await hre.ethers.getContractFactory("CircleContract");
  const circleContract = await CircleContract.deploy(deployer.address);
  await circleContract.waitForDeployment();
  const circleAddress = await circleContract.getAddress();
  console.log(`✅ CircleContract deployed to: ${circleAddress}`);
  
  // 3. Deploy StakingContract
  console.log("\n📝 Deploying StakingContract...");
  const StakingContract = await hre.ethers.getContractFactory("StakingContract");
  const stakingContract = await StakingContract.deploy(usdtAddress, deployer.address);
  await stakingContract.waitForDeployment();
  const stakingAddress = await stakingContract.getAddress();
  console.log(`✅ StakingContract deployed to: ${stakingAddress}`);
  
  // 4. Fund reward pool with initial USDT
  console.log("\n💰 Setting up initial reward pool...");
  const rewardAmount = hre.ethers.parseUnits("10000", 6); // 10,000 USDT for rewards
  
  // Approve staking contract to spend USDT
  const approveTx = await usdt.approve(stakingAddress, rewardAmount);
  await approveTx.wait();
  console.log("✅ Approved USDT spending");
  
  // Fund the reward pool
  const fundTx = await stakingContract.fundRewardPool(rewardAmount);
  await fundTx.wait();
  console.log(`✅ Funded reward pool with 10,000 USDT`);
  
  // 5. Create deployment record
  const deployment = {
    network: network,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      USDT: {
        address: usdtAddress,
        name: "Tether USD",
        symbol: "USDT",
        decimals: 6
      },
      StakingContract: {
        address: stakingAddress,
        name: "ChinguStake Staking Contract"
      },
      CircleContract: {
        address: circleAddress,
        name: "ChinguStake Circle Contract"
      }
    },
    initialSetup: {
      rewardPoolAmount: "10000 USDT",
      initialSupply: "100000000 USDT"
    }
  };
  
  // Save deployment info
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  const deploymentFile = path.join(deploymentsDir, `${network}-deployment.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deployment, null, 2));
  console.log(`\n📁 Deployment info saved to: ${deploymentFile}`);
  
  // Also save combined deployments file
  const allDeploymentsFile = path.join(deploymentsDir, "deployments.json");
  let allDeployments = {};
  if (fs.existsSync(allDeploymentsFile)) {
    allDeployments = JSON.parse(fs.readFileSync(allDeploymentsFile, "utf8"));
  }
  allDeployments[network] = deployment;
  fs.writeFileSync(allDeploymentsFile, JSON.stringify(allDeployments, null, 2));
  
  console.log("\n✨ Deployment completed successfully!");
  console.log("\n📋 Contract Addresses:");
  console.log(`   USDT Token: ${usdtAddress}`);
  console.log(`   Staking Contract: ${stakingAddress}`);
  console.log(`   Circle Contract: ${circleAddress}`);
  
  return deployment;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });