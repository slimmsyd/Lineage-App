import { ethers, run, network } from "hardhat";
import { sleep } from "./utils";

async function main() {
  try {
    console.log("🚀 Starting MultiSigLineage deployment...");

    // Deploy the contract
    const MultiSigLineage = await ethers.getContractFactory("MultiSigLineage");
    console.log("📄 Deploying MultiSigLineage...");
    const multiSigLineage = await MultiSigLineage.deploy();
    await multiSigLineage.waitForDeployment();
    
    const address = await multiSigLineage.getAddress();
    console.log(`✅ MultiSigLineage deployed to: ${address}`);

    // Wait for a few block confirmations before verification
    console.log("⏳ Waiting for block confirmations...");
    await sleep(30000); // Wait 30 seconds

    // Verify the contract
    console.log("🔍 Starting contract verification...");
    try {
      await run("verify:verify", {
        address: address,
        constructorArguments: [],
      });
      console.log("✅ Contract verified successfully");
    } catch (error: any) {
      if (error.message.includes("Already Verified")) {
        console.log("Contract is already verified!");
      } else {
        console.error("Error verifying contract:", error);
      }
    }

    // Log deployment info
    console.log("\n📝 Deployment Summary:");
    console.log("----------------------");
    console.log("Contract Address:", address);
    console.log("Network:", network.name);
    console.log("Deployer:", (await ethers.getSigners())[0].address);
    console.log("----------------------\n");

    // Additional deployment info for frontend
    console.log("Add this to your frontend environment:");
    console.log(`NEXT_PUBLIC_MULTISIG_LINEAGE_ADDRESS="${address}"`);

  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 