import { ethers } from "hardhat";

async function main() {
  const LineageNFT = await ethers.getContractFactory("LineageNFT");
  const lineageNFT = await LineageNFT.deploy();
  await lineageNFT.waitForDeployment();

  const address = await lineageNFT.getAddress();
  console.log("LineageNFT deployed to:", address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 