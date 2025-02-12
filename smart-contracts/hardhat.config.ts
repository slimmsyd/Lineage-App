import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-verify";
import * as dotenv from "dotenv";

dotenv.config();

const config = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
        details: {
          yul: true,
          yulDetails: {
            stackAllocation: true,
            optimizerSteps: "dhfoDgvulfnTUtnIf"
          }
        }
      },
      viaIR: true
    }
  },
  networks: {
    polygonZkEvmTestnet: {
      url: process.env.ZKEVM_TESTNET_URL || "https://rpc.cardona.zkevm-rpc.com",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 1422,
    },
    amoy: {
      url: "https://polygon-amoy.g.alchemy.com/v2/TPLQZo3BHcgjq5BFVuJDtRU91WkQ7Gk8",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 80002
    }
  },
  verify: {
    apiKey: {
      polygonZkEvmTestnet: process.env.ZKEVM_POLYGONSCAN_API_KEY || "",
      polygonAmoy: process.env.POLYGON_API_KEY || ""
    }
  },
  sourcify: {
    enabled: true
  }
} as HardhatUserConfig;

export default config;
