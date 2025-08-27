import hre from "hardhat";
import dotenv from "dotenv";
dotenv.config();

async function checkBalance(network) {
  console.log(`\n📊 Checking balance on ${network}...`);
  
  try {
    const provider = new hre.ethers.JsonRpcProvider(
      network === "kaiaTestnet" 
        ? (process.env.KAIA_TESTNET_RPC || "https://public-en-kairos.node.kaia.io")
        : (process.env.KAIA_MAINNET_RPC || "https://public-en.node.kaia.io")
    );
    
    const privateKey = network === "kaiaTestnet" 
      ? process.env.PRIVATE_KEY 
      : process.env.MAINNET_PRIVATE_KEY;
    
    if (!privateKey) {
      console.log(`❌ No private key found for ${network}`);
      return null;
    }
    
    const wallet = new hre.ethers.Wallet(privateKey, provider);
    const balance = await provider.getBalance(wallet.address);
    
    console.log(`📍 Address: ${wallet.address}`);
    console.log(`💰 Balance: ${hre.ethers.formatEther(balance)} KAIA`);
    
    return {
      network,
      address: wallet.address,
      balance: hre.ethers.formatEther(balance)
    };
  } catch (error) {
    console.error(`❌ Error checking ${network}:`, error.message);
    return null;
  }
}

async function main() {
  console.log("🔍 Checking account balances...\n");
  
  const testnetBalance = await checkBalance("kaiaTestnet");
  const mainnetBalance = await checkBalance("kaiaMainnet");
  
  console.log("\n📋 Summary:");
  if (testnetBalance) {
    console.log(`✅ Testnet ready: ${testnetBalance.balance} KAIA`);
    if (parseFloat(testnetBalance.balance) < 0.5) {
      console.log(`⚠️  Testnet balance might be insufficient for deployment (recommended: >0.5 KAIA)`);
    }
  }
  
  if (mainnetBalance) {
    console.log(`✅ Mainnet ready: ${mainnetBalance.balance} KAIA`);
    if (parseFloat(mainnetBalance.balance) < 1) {
      console.log(`⚠️  Mainnet balance might be insufficient for deployment (recommended: >1 KAIA)`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });