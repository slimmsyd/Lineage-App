// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/// @title MultiSigLineage - Multi-Signature Family NFT Contract
/// @author Lineage Protocol
/// @notice This contract enables the creation and validation of family memory NFTs through a multi-signature process
/// @dev Implements ERC721 with multi-sig validation before minting. The workflow is:
/// 1. A user creates an NFT request
/// 2. Multiple validators must approve the request
/// 3. Once enough validations are received, the NFT is automatically minted
contract MultiSigLineage is ERC721URIStorage, AccessControl {
    /// @notice Role identifier for validators
    /// @dev Used with AccessControl for role-based permissions
    bytes32 public constant VALIDATOR_ROLE = keccak256("VALIDATOR_ROLE");

    /// @notice Number of validations required before an NFT can be minted
    /// @dev This is immutable and set to 3 validations
    uint256 public constant REQUIRED_VALIDATIONS = 3;

    // Internal counters for token and request IDs
    uint256 private _tokenIds;
    uint256 private _requestIds;

    /// @notice Structure containing all information about an NFT request
    /// @dev Uses a mapping for validator approvals to track who has validated
    struct NFTRequest {
        address creator;          // Address that created the request
        string tokenURI;         // URI containing NFT metadata
        string title;            // Title of the memory
        string description;      // Description of the memory
        string mediaUrl;         // URL to the media content
        string mediaType;        // Type of media (image, video, etc.)
        string format;           // File format
        string language;         // Content language
        string creator_name;     // Human-readable name of creator
        string creatorRole;      // Creator's role in family
        uint256 artifactDate;    // Original date of the memory/artifact
        string[] subjects;       // Related subjects/tags
        string originalSource;   // Original source of the content
        string accessRights;     // Access control information
        bytes32 contentHash;     // Hash of the content for verification
        uint256 validationCount; // Number of validations received
        bool isMinted;           // Whether NFT has been minted
        mapping(address => bool) hasValidated; // Track which validators have approved
        uint256 timestamp;       // When request was created
    }

    // State Variables
    /// @notice Mapping of request ID to NFT request details
    mapping(uint256 => NFTRequest) public nftRequests;
    
    /// @notice Mapping of validator address to their pending request IDs
    /// @dev Used to track which requests each validator needs to review
    mapping(address => uint256[]) private validatorPendingRequests;
    
    /// @notice Public mapping to check if an address is a validator
    /// @dev Quick lookup for validator status
    mapping(address => bool) public isValidator;
    
    /// @notice Total count of active validators
    uint256 private validatorCount;

    /// @notice Array to store all validator addresses
    address[] private validatorAddresses;

    // Events
    /// @notice Emitted when a new NFT request is created
    event NFTRequestCreated(
        uint256 indexed requestId,
        address indexed creator,
        string title,
        string mediaUrl
    );
    
    /// @notice Emitted when a validator approves an NFT request
    event NFTValidated(
        uint256 indexed requestId,
        address indexed validator,
        uint256 currentValidations
    );
    
    /// @notice Emitted when an NFT is minted after receiving enough validations
    event NFTMinted(
        uint256 indexed requestId,
        uint256 indexed tokenId,
        address indexed creator,
        string tokenURI
    );

    /// @notice Emitted when a new validator is added
    event ValidatorAdded(address validator);

    /// @notice Emitted when a validator is removed
    event ValidatorRemoved(address validator);

    /// @notice Contract constructor
    /// @dev Sets up initial validator (contract deployer) with admin and validator roles
    constructor() ERC721("MultiSigLineage", "MSL") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(VALIDATOR_ROLE, msg.sender);
        isValidator[msg.sender] = true;
        validatorAddresses.push(msg.sender);
        validatorCount = 1;
        emit ValidatorAdded(msg.sender);
    }

    /// @notice Creates a new NFT minting request that requires validation
    /// @dev Workflow:
    /// 1. Creates new request with provided metadata
    /// 2. Adds request to all validators' pending lists
    /// 3. Auto-validates if creator is a validator
    /// @param tokenURI URI containing NFT metadata
    /// @param title Title of the memory
    /// @param description Description of the memory
    /// @param mediaUrl URL to the media content
    /// @param mediaType Type of media (image, video, etc.)
    /// @param format File format
    /// @param language Content language
    /// @param creator_name Human-readable name of creator
    /// @param creatorRole Creator's role in family
    /// @param artifactDate Original date of the memory/artifact
    /// @param subjects Related subjects/tags
    /// @param originalSource Original source of the content
    /// @param accessRights Access control information
    /// @param contentHash Hash of the content for verification
    /// @return requestId The ID of the created request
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
        request.timestamp = block.timestamp;

        // Add this request to all validators' pending lists
        address[] memory validatorList = getValidators();
        for (uint i = 0; i < validatorList.length; i++) {
            if (validatorList[i] != msg.sender) { // Don't add to creator's list if they're a validator
                validatorPendingRequests[validatorList[i]].push(newRequestId);
            }
        }

        // Auto-validate for the creator if they are a validator
        if (hasRole(VALIDATOR_ROLE, msg.sender)) {
            request.hasValidated[msg.sender] = true;
            request.validationCount = 1;
            emit NFTValidated(newRequestId, msg.sender, request.validationCount);
        }

        emit NFTRequestCreated(newRequestId, msg.sender, title, mediaUrl);
        return newRequestId;
    }

    /// @notice Gets all current validators
    /// @dev Returns array of validator addresses that are currently active
    /// @return Array of validator addresses
    function getValidators() public view returns (address[] memory) {
        address[] memory activeValidators = new address[](validatorCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < validatorAddresses.length; i++) {
            address validator = validatorAddresses[i];
            if (isValidator[validator]) {
                activeValidators[index] = validator;
                index++;
            }
        }
        
        return activeValidators;
    }

    /// @notice Gets all pending validation requests for a validator
    /// @dev Returns array of request IDs that need validation
    /// @param validator Address of the validator
    /// @return Array of pending request IDs
    function getPendingValidationsForValidator(address validator) public view returns (uint256[] memory) {
        require(hasRole(VALIDATOR_ROLE, validator), "Must be a validator");
        return validatorPendingRequests[validator];
    }

    /// @notice Allows validators to approve an NFT request
    /// @dev Workflow:
    /// 1. Checks if validator can validate
    /// 2. Records validation
    /// 3. If enough validations received, mints NFT
    /// @param requestId ID of the request to validate
    function validateNFTRequest(uint256 requestId) public {
        require(hasRole(VALIDATOR_ROLE, msg.sender), "Must be a validator");
        require(!nftRequests[requestId].isMinted, "NFT already minted");
        require(!nftRequests[requestId].hasValidated[msg.sender], "Already validated");

        NFTRequest storage request = nftRequests[requestId];
        request.hasValidated[msg.sender] = true;
        request.validationCount++;

        // Remove from validator's pending list
        removePendingRequest(msg.sender, requestId);

        emit NFTValidated(requestId, msg.sender, request.validationCount);

        // Auto-mint if enough validations are collected
        if (request.validationCount >= REQUIRED_VALIDATIONS) {
            _mintValidatedNFT(requestId);
        }
    }

    /// @notice Internal function to mint NFT after validation
    /// @dev Called automatically when enough validations are received
    /// @param requestId ID of the validated request
    function _mintValidatedNFT(uint256 requestId) internal {
        NFTRequest storage request = nftRequests[requestId];
        require(!request.isMinted, "NFT already minted");
        require(request.validationCount >= REQUIRED_VALIDATIONS, "Not enough validations");

        _tokenIds++;
        uint256 newTokenId = _tokenIds;

        _mint(request.creator, newTokenId);
        _setTokenURI(newTokenId, request.tokenURI);

        request.isMinted = true;

        // Remove from all validators' pending lists
        address[] memory validatorList = getValidators();
        for (uint i = 0; i < validatorList.length; i++) {
            removePendingRequest(validatorList[i], requestId);
        }

        emit NFTMinted(requestId, newTokenId, request.creator, request.tokenURI);
    }

    /// @notice Gets the validation status of a request
    /// @param requestId ID of the request to check
    /// @return validationCount Number of validations received
    /// @return isMinted Whether NFT has been minted
    /// @return hasUserValidated Whether the caller has validated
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
    /// @param requestId ID of the request to get details for
    /// @return creator Address that created the request
    /// @return title Title of the memory
    /// @return description Description of the memory
    /// @return mediaUrl URL to the media content
    /// @return mediaType Type of media
    /// @return creator_name Human-readable name of creator
    /// @return timestamp When request was created
    /// @return validationCount Number of validations received
    /// @return isMinted Whether NFT has been minted
    function getRequestDetails(uint256 requestId) public view returns (
        address creator,
        string memory title,
        string memory description,
        string memory mediaUrl,
        string memory mediaType,
        string memory creator_name,
        uint256 timestamp,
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
            request.creator_name,
            request.timestamp,
            request.validationCount,
            request.isMinted
        );
    }

    /// @notice Adds a new validator
    /// @dev Only callable by admin
    /// @param validator Address to add as validator
    function addValidator(address validator) public {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "Must be admin");
        require(!isValidator[validator], "Already a validator");
        grantRole(VALIDATOR_ROLE, validator);
        isValidator[validator] = true;
        validatorAddresses.push(validator);
        validatorCount++;
        emit ValidatorAdded(validator);
    }

    /// @notice Removes a validator
    /// @dev Only callable by admin
    /// @param validator Address to remove as validator
    function removeValidator(address validator) public {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "Must be admin");
        require(isValidator[validator], "Not a validator");
        revokeRole(VALIDATOR_ROLE, validator);
        isValidator[validator] = false;
        validatorCount--;
        emit ValidatorRemoved(validator);
    }

    /// @notice Gets the total count of active validators
    /// @return Number of active validators
    function getValidatorCount() public view returns (uint256) {
        return validatorCount;
    }

    /// @notice Checks if an address is a validator
    /// @param account Address to check
    /// @return Whether the address is an active validator
    function checkValidatorStatus(address account) public view returns (bool) {
        return isValidator[account];
    }

    /// @notice Gets all validators with their active status
    /// @dev Returns parallel arrays of addresses and their status
    /// @return Array of validator addresses
    /// @return Array of validator statuses
    function getAllValidatorsWithStatus() public view returns (address[] memory, bool[] memory) {
        address[] memory addresses = new address[](validatorCount);
        bool[] memory statuses = new bool[](validatorCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < validatorAddresses.length; i++) {
            address validator = validatorAddresses[i];
            if (isValidator[validator]) {
                addresses[currentIndex] = validator;
                statuses[currentIndex] = true;
                currentIndex++;
            }
        }

        return (addresses, statuses);
    }

    /// @notice Removes a request from a validator's pending list
    /// @dev Internal function called after validation or minting
    /// @param validator Address of the validator
    /// @param requestId ID of the request to remove
    function removePendingRequest(address validator, uint256 requestId) internal {
        uint256[] storage pending = validatorPendingRequests[validator];
        for (uint256 i = 0; i < pending.length; i++) {
            if (pending[i] == requestId) {
                // Move the last element to this position and pop the last element
                pending[i] = pending[pending.length - 1];
                pending.pop();
                break;
            }
        }
    }

    /// @notice Required override for ERC721 and AccessControl compatibility
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
} 