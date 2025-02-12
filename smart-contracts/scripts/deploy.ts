import { ethers, network, run } from "hardhat";

async function main() {
  try {
    console.log("\n---------------------");
    console.log("Deploying LineageNFT contract...");
    console.log("Network:", network.name);
    console.log("---------------------\n");

    // Get the deployer's address
    const [deployer] = await ethers.getSigners();
    console.log("Deploying with address:", deployer.address);
    
    // Check balance
    const balance = await deployer.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

    // Deploy the contract
    const LineageNFT = await ethers.getContractFactory("LineageNFT");
    const lineageNFT = await LineageNFT.deploy();
    
    console.log("Deployment transaction hash:", lineageNFT.deploymentTransaction()?.hash);
    console.log("Waiting for deployment...");
    
    await lineageNFT.waitForDeployment();
    const address = await lineageNFT.getAddress();

    console.log("\n---------------------");
    console.log("Contract deployed successfully!");
    console.log("Contract address:", address);
    console.log("---------------------\n");

    // Wait for a few block confirmations before verification
    console.log("Waiting for block confirmations...");
    await sleep(60000); // Wait 60 seconds for block confirmations

    // Verify the contract
    console.log("\nVerifying contract...");
    try {
      await run("verify:verify", {
        address: address,
        constructorArguments: [],
        contract: "contracts/LineageNFT.sol:LineageNFT"
      });
      console.log("Contract verified successfully!");
    } catch (error: any) {
      if (error.message.includes("Already Verified")) {
        console.log("Contract is already verified!");
      } else {
        console.error("Error verifying contract:", error);
      }
    }

    // Save deployment info
    const deploymentInfo = {
      network: network.name,
      chainId: network.config.chainId,
      address,
      deployer: deployer.address,
      deploymentHash: lineageNFT.deploymentTransaction()?.hash,
      timestamp: new Date().toISOString(),
      verified: true
    };

    console.log("Deployment Info:", deploymentInfo);
    
    // Write deployment info to files
    const fs = require("fs");
    const path = require("path");
    
    // Save to smart-contracts directory
    fs.writeFileSync(
      path.join(__dirname, "../deployment-info.json"),
      JSON.stringify(deploymentInfo, null, 2)
    );
    
    // Update frontend files
    const frontendPath = path.join(__dirname, "../../frontend");
    if (fs.existsSync(frontendPath)) {
      // Update frontend .env.local
      const envPath = path.join(frontendPath, ".env.local");
      let envContent = fs.existsSync(envPath) 
        ? fs.readFileSync(envPath, "utf8") 
        : "";
      
      // Update or add contract address
      if (envContent.includes("NEXT_PUBLIC_LINEAGE_NFT_ADDRESS=")) {
        envContent = envContent.replace(
          /NEXT_PUBLIC_LINEAGE_NFT_ADDRESS=.*/,
          `NEXT_PUBLIC_LINEAGE_NFT_ADDRESS=${address}`
        );
      } else {
        envContent += `\nNEXT_PUBLIC_LINEAGE_NFT_ADDRESS=${address}`;
      }
      
      // Add verification status
      if (envContent.includes("NEXT_PUBLIC_CONTRACT_VERIFIED=")) {
        envContent = envContent.replace(
          /NEXT_PUBLIC_CONTRACT_VERIFIED=.*/,
          `NEXT_PUBLIC_CONTRACT_VERIFIED=true`
        );
      } else {
        envContent += `\nNEXT_PUBLIC_CONTRACT_VERIFIED=true`;
      }
      
      fs.writeFileSync(envPath, envContent);
      
      // Copy ABI to frontend
      const artifactPath = path.join(__dirname, "../artifacts/contracts/LineageNFT.sol/LineageNFT.json");
      const frontendAbiPath = path.join(frontendPath, "contracts");
      
      if (!fs.existsSync(frontendAbiPath)) {
        fs.mkdirSync(frontendAbiPath, { recursive: true });
      }
      
      fs.copyFileSync(artifactPath, path.join(frontendAbiPath, "LineageNFT.json"));
      
      console.log("\nFrontend files updated:");
      console.log("- Contract address added to .env.local");
      console.log("- Verification status added to .env.local");
      console.log("- ABI copied to frontend/contracts/LineageNFT.json");
    }

  } catch (error) {
    console.error("\nDeployment failed!");
    console.error(error);
    process.exitCode = 1;
  }
}

// Add sleep utility function
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

main(); 