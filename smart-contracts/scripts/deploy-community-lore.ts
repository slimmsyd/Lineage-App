import { ethers, run } from "hardhat";

async function main() {
  console.log("Deploying CommunityLore contract...");

  // Deploy the contract
  const CommunityLore = await ethers.getContractFactory("CommunityLore");
  const communityLore = await CommunityLore.deploy();

  await communityLore.waitForDeployment();
  const address = await communityLore.getAddress();

  console.log(`CommunityLore deployed to: ${address}`);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await communityLore.deploymentTransaction()?.wait(5);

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
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });