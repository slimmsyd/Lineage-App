// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/// @title MultiSigLineage
/// @author Lineage Protocol
/// @notice This contract manages the creation of family memory NFTs with multi-signature validation
/// @dev Implements ERC721 with multi-sig validation before minting
contract MultiSigLineage is ERC721URIStorage, AccessControl {
    bytes32 public constant VALIDATOR_ROLE = keccak256("VALIDATOR_ROLE");
    uint256 public constant REQUIRED_VALIDATIONS = 3;

    uint256 private _tokenIds;
    uint256 private _requestIds;

    struct NFTRequest {
        address creator;
        string tokenURI;
        string title;
        string description;
        string mediaUrl;
        string mediaType;
        string format;
        string language;
        string creator_name;
        string creatorRole;
        uint256 artifactDate;
        string[] subjects;
        string originalSource;
        string accessRights;
        bytes32 contentHash;
        uint256 validationCount;
        bool isMinted;
        mapping(address => bool) hasValidated;
    }

    // Mapping from requestId to NFTRequest
    mapping(uint256 => NFTRequest) public nftRequests;
    
    // Events
    event NFTRequestCreated(
        uint256 indexed requestId,
        address indexed creator,
        string title,
        string mediaUrl
    );
    
    event NFTValidated(
        uint256 indexed requestId,
        address indexed validator,
        uint256 currentValidations
    );
    
    event NFTMinted(
        uint256 indexed requestId,
        uint256 indexed tokenId,
        address indexed creator,
        string tokenURI
    );

    constructor() ERC721("MultiSigLineage", "MSL") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(VALIDATOR_ROLE, msg.sender);
    }

    /// @notice Creates a new NFT minting request that requires validation
    function createNFTRequest(
        string memory tokenURI,
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        string memory format,
        string memory language,
        string memory creator_name,
        string memory creatorRole,
        uint256 artifactDate,
        string[] memory subjects,
        string memory originalSource,
        string memory accessRights,
        bytes32 contentHash
    ) public returns (uint256) {
        _requestIds++;
        uint256 newRequestId = _requestIds;

        NFTRequest storage request = nftRequests[newRequestId];
        request.creator = msg.sender;
        request.tokenURI = tokenURI;
        request.title = title;
        request.description = description;
        request.mediaUrl = mediaUrl;
        request.mediaType = mediaType;
        request.format = format;
        request.language = language;
        request.creator_name = creator_name;
        request.creatorRole = creatorRole;
        request.artifactDate = artifactDate;
        request.subjects = subjects;
        request.originalSource = originalSource;
        request.accessRights = accessRights;
        request.contentHash = contentHash;
        request.validationCount = 0;
        request.isMinted = false;

        // Auto-validate for the creator if they are a validator
        if (hasRole(VALIDATOR_ROLE, msg.sender)) {
            request.hasValidated[msg.sender] = true;
            request.validationCount = 1;
            emit NFTValidated(newRequestId, msg.sender, request.validationCount);
        }

        emit NFTRequestCreated(newRequestId, msg.sender, title, mediaUrl);
        return newRequestId;
    }

    /// @notice Allows validators to approve an NFT request
    function validateNFTRequest(uint256 requestId) public {
        require(hasRole(VALIDATOR_ROLE, msg.sender), "Must be a validator");
        require(!nftRequests[requestId].isMinted, "NFT already minted");
        require(!nftRequests[requestId].hasValidated[msg.sender], "Already validated");

        NFTRequest storage request = nftRequests[requestId];
        request.hasValidated[msg.sender] = true;
        request.validationCount++;

        emit NFTValidated(requestId, msg.sender, request.validationCount);

        // Auto-mint if enough validations are collected
        if (request.validationCount >= REQUIRED_VALIDATIONS) {
            _mintValidatedNFT(requestId);
        }
    }

    /// @notice Internal function to mint NFT after validation
    function _mintValidatedNFT(uint256 requestId) internal {
        NFTRequest storage request = nftRequests[requestId];
        require(!request.isMinted, "NFT already minted");
        require(request.validationCount >= REQUIRED_VALIDATIONS, "Not enough validations");

        _tokenIds++;
        uint256 newTokenId = _tokenIds;

        _mint(request.creator, newTokenId);
        _setTokenURI(newTokenId, request.tokenURI);

        request.isMinted = true;

        emit NFTMinted(requestId, newTokenId, request.creator, request.tokenURI);
    }

    /// @notice Adds a new validator
    function addValidator(address validator) public {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "Must be admin");
        grantRole(VALIDATOR_ROLE, validator);
    }

    /// @notice Removes a validator
    function removeValidator(address validator) public {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "Must be admin");
        revokeRole(VALIDATOR_ROLE, validator);
    }

    /// @notice Gets the validation status of a request
    function getRequestValidationStatus(uint256 requestId) public view returns (
        uint256 validationCount,
        bool isMinted,
        bool hasUserValidated
    ) {
        NFTRequest storage request = nftRequests[requestId];
        return (
            request.validationCount,
            request.isMinted,
            request.hasValidated[msg.sender]
        );
    }

    /// @notice Gets the details of an NFT request
    function getRequestDetails(uint256 requestId) public view returns (
        address creator,
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        uint256 validationCount,
        bool isMinted
    ) {
        NFTRequest storage request = nftRequests[requestId];
        return (
            request.creator,
            request.title,
            request.description,
            request.mediaUrl,
            request.mediaType,
            request.validationCount,
            request.isMinted
        );
    }

    // Override required functions
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
} 