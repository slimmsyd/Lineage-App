import { expect } from "chai";
import { ethers } from "hardhat";
import { MultiSigLineage__factory } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("MultiSigLineage", function () {
  let multiSigLineage: Awaited<ReturnType<typeof MultiSigLineage__factory.prototype.deploy>>;
  let owner: SignerWithAddress;
  let validator1: SignerWithAddress;
  let validator2: SignerWithAddress;
  let validator3: SignerWithAddress;
  let user: SignerWithAddress;

  beforeEach(async function () {
    // Get signers
    [owner, validator1, validator2, validator3, user] = await ethers.getSigners();

    // Deploy contract
    const MultiSigLineage = await ethers.getContractFactory("MultiSigLineage");
    multiSigLineage = await MultiSigLineage.deploy();
    await multiSigLineage.waitForDeployment();

    // Add validators
    await multiSigLineage.addValidator(validator1.address);
    await multiSigLineage.addValidator(validator2.address);
    await multiSigLineage.addValidator(validator3.address);
  });

  describe("Validator Management", function () {
    it("Should add validators correctly", async function () {
      expect(await multiSigLineage.hasRole(await multiSigLineage.VALIDATOR_ROLE(), validator1.address)).to.be.true;
      expect(await multiSigLineage.hasRole(await multiSigLineage.VALIDATOR_ROLE(), validator2.address)).to.be.true;
      expect(await multiSigLineage.hasRole(await multiSigLineage.VALIDATOR_ROLE(), validator3.address)).to.be.true;
    });

    it("Should remove validators correctly", async function () {
      await multiSigLineage.removeValidator(validator1.address);
      expect(await multiSigLineage.hasRole(await multiSigLineage.VALIDATOR_ROLE(), validator1.address)).to.be.false;
    });
  });

  describe("NFT Request Creation", function () {
    it("Should create NFT request correctly", async function () {
      const requestId = await multiSigLineage.connect(user).createNFTRequest(
        "tokenURI",
        "Test NFT",
        "Test Description",
        "https://example.com/media",
        "image",
        "JPEG",
        "English",
        "John Doe",
        "Family Member",
        Math.floor(Date.now() / 1000),
        ["Family", "History"],
        "Family Album",
        "Family Members",
        ethers.keccak256(ethers.toUtf8Bytes("content"))
      );

      const details = await multiSigLineage.getRequestDetails(1);
      expect(details.creator).to.equal(user.address);
      expect(details.title).to.equal("Test NFT");
    });
  });

  describe("Validation Process", function () {
    let requestId: number;

    beforeEach(async function () {
      await multiSigLineage.connect(user).createNFTRequest(
        "tokenURI",
        "Test NFT",
        "Test Description",
        "https://example.com/media",
        "image",
        "JPEG",
        "English",
        "John Doe",
        "Family Member",
        Math.floor(Date.now() / 1000),
        ["Family", "History"],
        "Family Album",
        "Family Members",
        ethers.keccak256(ethers.toUtf8Bytes("content"))
      );
      requestId = 1;
    });

    it("Should validate NFT request correctly", async function () {
      await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
      await multiSigLineage.connect(validator2).validateNFTRequest(requestId);
      
      const status = await multiSigLineage.getRequestValidationStatus(requestId);
      expect(status.validationCount).to.equal(2);
      expect(status.isMinted).to.be.false;
    });

    it("Should mint NFT after required validations", async function () {
      await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
      await multiSigLineage.connect(validator2).validateNFTRequest(requestId);
      await multiSigLineage.connect(validator3).validateNFTRequest(requestId);

      const status = await multiSigLineage.getRequestValidationStatus(requestId);
      expect(status.validationCount).to.equal(3);
      expect(status.isMinted).to.be.true;
    });

    it("Should prevent duplicate validations", async function () {
      await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
      await expect(
        multiSigLineage.connect(validator1).validateNFTRequest(requestId)
      ).to.be.revertedWith("Already validated");
    });
  });
}); 