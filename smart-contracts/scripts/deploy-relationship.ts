import { ethers } from "hardhat";
import { verify } from "../utils/verify";
import { RelationshipRecord } from "../typechain-types";

async function main() {
    console.log("Deploying RelationshipRecord contract...");
    
    // Get the deployer's account
    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);

    // Deploy RelationshipRecord
    const RelationshipRecord = await ethers.getContractFactory("RelationshipRecord");
    const relationshipRecord = await RelationshipRecord.deploy();
    await relationshipRecord.waitForDeployment();

    const relationshipRecordAddress = await relationshipRecord.getAddress();
    console.log("RelationshipRecord deployed to:", relationshipRecordAddress);

    // Wait for a few block confirmations
    console.log("Waiting for block confirmations...");
    await relationshipRecord.deploymentTransaction()?.wait(6);

    // Verify the contract on AMOY Explorer
    console.log("Verifying contract on AMOY Explorer...");
    try {
        await verify(relationshipRecordAddress, []);
        console.log("Contract verified successfully");
    } catch (error) {
        console.log("Error verifying contract:", error);
    }

    // Log deployment info
    console.log("\nDeployment Summary:");
    console.log("===================");
    console.log("Network: AMOY");
    console.log("Contract Address:", relationshipRecordAddress);
    console.log("Deployer Address:", deployer.address);
    console.log("Transaction Hash:", relationshipRecord.deploymentTransaction()?.hash);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 