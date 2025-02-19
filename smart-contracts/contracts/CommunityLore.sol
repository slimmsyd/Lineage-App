// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/// @title CommunityLore
/// @author Lineage Protocol
/// @notice This contract manages the creation and archival of community stories as NFTs
/// @dev Implements ERC721 with additional metadata storage for community stories
contract CommunityLore is ERC721URIStorage, Ownable {
    using Strings for uint256;
    
    uint256 private _tokenIds;
    
    /// @notice Struct to hold story metadata
    struct StoryMetadata {
        string title;
        string content;
        string author;
        uint256 timestamp;
        string mediaUrl;
        string mediaType; // "image", "video", "audio"
        bool isArchived;
        address archivedBy;
        uint256 archivalTimestamp;
    }
    
    // Mapping from token ID to story metadata
    mapping(uint256 => StoryMetadata) public storyMetadata;
    
    // Events
    event StoryCreated(
        uint256 indexed tokenId,
        address indexed creator,
        string title,
        uint256 timestamp
    );
    
    event StoryArchived(
        uint256 indexed tokenId,
        address indexed archivedBy,
        uint256 timestamp
    );

    constructor() ERC721("CommunityLore", "LORE") Ownable(msg.sender) {}

    /// @notice Struct to hold story creation parameters
    struct CreateStoryParams {
        string title;
        string content;
        string author;
        string mediaUrl;
        string mediaType;
        string tokenUri;
    }

    /// @notice Creates a new story and mints it as an NFT
    /// @param params The parameters for creating the story
    /// @return The ID of the newly created story token
    function createStory(CreateStoryParams memory params) public returns (uint256) {
        require(bytes(params.title).length > 0, "Title cannot be empty");
        require(bytes(params.content).length > 0, "Content cannot be empty");
        require(bytes(params.author).length > 0, "Author cannot be empty");
        
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        // Mint the NFT
        _mint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, params.tokenUri);
        
        // Store story metadata
        storyMetadata[newTokenId] = StoryMetadata({
            title: params.title,
            content: params.content,
            author: params.author,
            timestamp: block.timestamp,
            mediaUrl: params.mediaUrl,
            mediaType: params.mediaType,
            isArchived: false,
            archivedBy: address(0),
            archivalTimestamp: 0
        });
        
        emit StoryCreated(
            newTokenId,
            msg.sender,
            params.title,
            block.timestamp
        );
        
        return newTokenId;
    }

    /// @notice Archives a story, making it permanent
    /// @param tokenId The ID of the story to archive
    function archiveStory(uint256 tokenId) public {
        require(_exists(tokenId), "Story does not exist");
        require(!storyMetadata[tokenId].isArchived, "Story is already archived");
        
        StoryMetadata storage story = storyMetadata[tokenId];
        story.isArchived = true;
        story.archivedBy = msg.sender;
        story.archivalTimestamp = block.timestamp;
        
        emit StoryArchived(
            tokenId,
            msg.sender,
            block.timestamp
        );
    }

    /// @notice Gets the basic metadata for a story
    /// @param tokenId The ID of the story
    function getStoryMetadata(uint256 tokenId) public view returns (
        string memory title,
        string memory content,
        string memory author,
        uint256 timestamp,
        string memory mediaUrl,
        string memory mediaType,
        bool isArchived
    ) {
        require(_exists(tokenId), "Story does not exist");
        StoryMetadata storage story = storyMetadata[tokenId];
        return (
            story.title,
            story.content,
            story.author,
            story.timestamp,
            story.mediaUrl,
            story.mediaType,
            story.isArchived
        );
    }

    /// @notice Gets the archival information for a story
    /// @param tokenId The ID of the story
    function getArchivalInfo(uint256 tokenId) public view returns (
        bool isArchived,
        address archivedBy,
        uint256 archivalTimestamp
    ) {
        require(_exists(tokenId), "Story does not exist");
        StoryMetadata storage story = storyMetadata[tokenId];
        return (
            story.isArchived,
            story.archivedBy,
            story.archivalTimestamp
        );
    }

    /// @notice Checks if a token exists
    /// @param tokenId The ID of the token to check
    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }

    /// @notice Override for token URI to maintain compatibility with ERC721URIStorage
    function tokenURI(uint256 tokenId) public view virtual override(ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }
} 