import { ethers } from "hardhat";

async function main() {
  const RelationshipRecord = await ethers.getContractFactory("RelationshipRecord");
  console.log("Deploying RelationshipRecord...");
  
  const relationshipRecord = await RelationshipRecord.deploy();
  await relationshipRecord.waitForDeployment();
  
  const address = await relationshipRecord.getAddress();
  console.log("RelationshipRecord deployed to:", address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 