import "@nomicfoundation/hardhat-toolbox";
import dotenv from "dotenv";
dotenv.config();

/** @type import('hardhat/config').HardhatUserConfig */
export default {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  paths: {
    sources: "./src",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  },
  networks: {
    hardhat: {
      chainId: 31337
    },
    kaiaTestnet: {
      url: process.env.KAIA_TESTNET_RPC || "https://public-en-kairos.node.kaia.io",
      chainId: 1001,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 250000000000, // 250 Gwei
    },
    kaiaMainnet: {
      url: process.env.KAIA_MAINNET_RPC || "https://public-en.node.kaia.io",
      chainId: 8217,
      accounts: process.env.MAINNET_PRIVATE_KEY ? [process.env.MAINNET_PRIVATE_KEY] : [],
      gasPrice: 250000000000, // 250 Gwei
    }
  },
  etherscan: {
    apiKey: {
      kaiaTestnet: "unnecessary",
      kaiaMainnet: "unnecessary"
    },
    customChains: [
      {
        network: "kaiaTestnet",
        chainId: 1001,
        urls: {
          apiURL: "https://api-baobab.klaytnscope.com/api",
          browserURL: "https://baobab.klaytnscope.com"
        }
      },
      {
        network: "kaiaMainnet",
        chainId: 8217,
        urls: {
          apiURL: "https://api.klaytnscope.com/api",
          browserURL: "https://klaytnscope.com"
        }
      }
    ]
  }
};