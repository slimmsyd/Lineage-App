import { ethers, run } from "hardhat";
import { MultiSigLineage } from "../typechain-types";

async function main() {
  console.log("Deploying MultiSigLineage contract...");

  // Get the deployer's signer
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Deploy the contract
  const MultiSigLineageFactory = await ethers.getContractFactory("MultiSigLineage");
  const multiSigLineage = await MultiSigLineageFactory.deploy();
  await multiSigLineage.waitForDeployment();

  const address = await multiSigLineage.getAddress();
  console.log("MultiSigLineage deployed to:", address);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await ethers.provider.waitForTransaction(multiSigLineage.deploymentTransaction()!.hash, 5);

  // Verify the contract on Polygonscan
  console.log("Verifying contract on Polygonscan...");
  try {
    await run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("Contract verified successfully");
  } catch (error) {
    console.log("Error verifying contract:", error);
  }

  return { multiSigLineage, address };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 