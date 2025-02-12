// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LineageNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIds;
    
    // Mapping from token ID to creation timestamp
    mapping(uint256 => uint256) public creationTimestamps;
    
    // Events
    event NFTMinted(address indexed to, uint256 indexed tokenId, string tokenURI, uint256 timestamp);

    constructor() ERC721("LineageNFT", "LNFT") Ownable(msg.sender) {}

    function mintNFT(address recipient, string memory tokenURI)
        public
        returns (uint256)
    {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        _mint(recipient, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        // Store creation timestamp
        creationTimestamps[newTokenId] = block.timestamp;
        
        emit NFTMinted(recipient, newTokenId, tokenURI, block.timestamp);
        
        return newTokenId;
    }

    function getCreationTimestamp(uint256 tokenId) public view returns (uint256) {
        require(_exists(tokenId), "LineageNFT: Query for nonexistent token");
        return creationTimestamps[tokenId];
    }
} 