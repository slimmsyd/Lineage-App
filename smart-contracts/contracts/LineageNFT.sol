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
        string title;
        string description;
        string mediaUrl;
        string mediaType; // "image", "video", "audio", "document"
        uint256 creationTimestamp;
        uint256 artifactDate; // Original date of the memory/artifact
    }
    
    // Mapping from token ID to metadata
    mapping(uint256 => NFTMetadata) public nftMetadata;
    
    // Events
    event NFTMinted(
        address indexed to,
        uint256 indexed tokenId,
        string tokenURI,
        string title,
        string mediaType,
        uint256 timestamp,
        uint256 artifactDate
    );

    constructor() ERC721("LineageNFT", "LNFT") Ownable(msg.sender) {}

    function mintNFT(
        address recipient,
        string memory uri,
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        uint256 artifactDate
    ) public returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        // Mint the NFT
        _mint(recipient, newTokenId);
        _setTokenURI(newTokenId, uri);
        
        // Store metadata
        nftMetadata[newTokenId] = NFTMetadata({
            title: title,
            description: description,
            mediaUrl: mediaUrl,
            mediaType: mediaType,
            creationTimestamp: block.timestamp,
            artifactDate: artifactDate
        });
        
        emit NFTMinted(
            recipient,
            newTokenId,
            uri,
            title,
            mediaType,
            block.timestamp,
            artifactDate
        );
        
        return newTokenId;
    }

    function getNFTMetadata(uint256 tokenId) public view returns (
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        uint256 creationTimestamp,
        uint256 artifactDate
    ) {
        require(exists(tokenId), "LineageNFT: Query for nonexistent token");
        NFTMetadata memory metadata = nftMetadata[tokenId];
        return (
            metadata.title,
            metadata.description,
            metadata.mediaUrl,
            metadata.mediaType,
            metadata.creationTimestamp,
            metadata.artifactDate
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
}