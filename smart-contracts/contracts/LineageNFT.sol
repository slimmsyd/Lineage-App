// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/// @title LineageNFT
/// @author Lineage Protocol
/// @notice This contract manages the creation and verification of family memory NFTs
/// @dev Implements ERC721 with additional metadata storage and verification features
contract LineageNFT is ERC721URIStorage, Ownable {
    using Strings for uint256;
    
    uint256 private _tokenIds;
    
    /// @notice Struct to hold NFT metadata
    struct NFTMetadata {
        // Basic Information
        string title;
        string description;
        string mediaUrl;
        string mediaType; // "image", "video", "audio", "document"
        string format;   // Specific format (JPEG, MP4, PDF, etc.)
        string language; // Content language
        
        // Temporal Information
        uint256 creationTimestamp;    // Blockchain timestamp
        uint256 artifactDate;         // Original date of the memory/artifact
        
        // Creator Information
        string creator;               // Creator's name
        string creatorRole;           // Role in family/organization
        
        // Historical Context
        string[] subjects;            // Array of subject tags
        string originalSource;        // Source of the content
        
        // Provenance & Authentication
        string[] chainOfCustody;      // Array of previous custodians
        address[] verifiers;          // Array of addresses that verified this NFT
        string accessRights;          // Access/inheritance rights
        bytes32 contentHash;          // Hash of the original content
    }
    
    // Mapping from token ID to metadata
    mapping(uint256 => NFTMetadata) public nftMetadata;
    
    // Events
    event NFTMinted(
        address indexed to,
        uint256 indexed tokenId,
        string tokenURI,
        string title,
        string creator,
        string mediaType,
        uint256 timestamp,
        uint256 artifactDate,
        bytes32 contentHash
    );

    constructor() ERC721("LineageNFT", "LNFT") Ownable(msg.sender) {}

    /// @notice Struct to hold minting parameters
    struct MintParams {
        address recipient;
        string uri;
        string title;
        string description;
        string mediaUrl;
        string mediaType;
        string format;
        string language;
        string creator;
        string creatorRole;
        uint256 artifactDate;
        string[] subjects;
        string originalSource;
        string accessRights;
        bytes32 contentHash;
    }

    function mintNFT(MintParams memory params) public returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        // Mint the NFT
        _mint(params.recipient, newTokenId);
        _setTokenURI(newTokenId, params.uri);
        
        // Initialize empty arrays for chain of custody and verifiers
        string[] memory initialCustody = new string[](1);
        initialCustody[0] = params.creator;
        address[] memory initialVerifiers = new address[](0);
        
        // Store metadata
        nftMetadata[newTokenId] = NFTMetadata({
            title: params.title,
            description: params.description,
            mediaUrl: params.mediaUrl,
            mediaType: params.mediaType,
            format: params.format,
            language: params.language,
            creationTimestamp: block.timestamp,
            artifactDate: params.artifactDate,
            creator: params.creator,
            creatorRole: params.creatorRole,
            subjects: params.subjects,
            originalSource: params.originalSource,
            chainOfCustody: initialCustody,
            verifiers: initialVerifiers,
            accessRights: params.accessRights,
            contentHash: params.contentHash
        });
        
        emit NFTMinted(
            params.recipient,
            newTokenId,
            params.uri,
            params.title,
            params.creator,
            params.mediaType,
            block.timestamp,
            params.artifactDate,
            params.contentHash
        );
        
        return newTokenId;
    }

    function getNFTMetadataBasic(uint256 tokenId) public view returns (
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        string memory format
    ) {
        require(exists(tokenId), "LineageNFT: Query for nonexistent token");
        NFTMetadata storage metadata = nftMetadata[tokenId];
        return (
            metadata.title,
            metadata.description,
            metadata.mediaUrl,
            metadata.mediaType,
            metadata.format
        );
    }

    function getNFTMetadataCreator(uint256 tokenId) public view returns (
        string memory language,
        string memory creator,
        string memory creatorRole,
        uint256 creationTimestamp,
        uint256 artifactDate
    ) {
        require(exists(tokenId), "LineageNFT: Query for nonexistent token");
        NFTMetadata storage metadata = nftMetadata[tokenId];
        return (
            metadata.language,
            metadata.creator,
            metadata.creatorRole,
            metadata.creationTimestamp,
            metadata.artifactDate
        );
    }

    function getNFTMetadataProvenance(uint256 tokenId) public view returns (
        string memory originalSource,
        string memory accessRights,
        bytes32 contentHash
    ) {
        require(exists(tokenId), "LineageNFT: Query for nonexistent token");
        NFTMetadata storage metadata = nftMetadata[tokenId];
        return (
            metadata.originalSource,
            metadata.accessRights,
            metadata.contentHash
        );
    }

    function exists(uint256 tokenId) public view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }

    function updateNFTMetadata(
        uint256 tokenId,
        string memory title,
        string memory description,
        uint256 artifactDate
    ) public {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "LineageNFT: Not token owner");
        
        NFTMetadata storage metadata = nftMetadata[tokenId];
        metadata.title = title;
        metadata.description = description;
        metadata.artifactDate = artifactDate;
    }

    function tokenURI(uint256 tokenId) public view virtual override(ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    // Add verifier to the NFT
    function addVerifier(uint256 tokenId, address verifier) public {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        require(msg.sender == ownerOf(tokenId), "LineageNFT: Not token owner");
        require(verifier != address(0), "LineageNFT: Invalid verifier address");
        
        NFTMetadata storage metadata = nftMetadata[tokenId];
        metadata.verifiers.push(verifier);
    }

    // Add custodian to chain of custody
    function addCustodian(uint256 tokenId, string memory custodian) public {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        require(msg.sender == ownerOf(tokenId), "LineageNFT: Not token owner");
        require(bytes(custodian).length > 0, "LineageNFT: Invalid custodian");
        
        NFTMetadata storage metadata = nftMetadata[tokenId];
        metadata.chainOfCustody.push(custodian);
    }

    // Get subjects for a token
    function getSubjects(uint256 tokenId) public view returns (string[] memory) {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        return nftMetadata[tokenId].subjects;
    }

    // Get chain of custody for a token
    function getChainOfCustody(uint256 tokenId) public view returns (string[] memory) {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        return nftMetadata[tokenId].chainOfCustody;
    }

    // Get verifiers for a token
    function getVerifiers(uint256 tokenId) public view returns (address[] memory) {
        require(exists(tokenId), "LineageNFT: Token does not exist");
        return nftMetadata[tokenId].verifiers;
    }
}