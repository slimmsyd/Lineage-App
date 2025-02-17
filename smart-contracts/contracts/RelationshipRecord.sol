// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/// @title RelationshipRecord
/// @author Lineage Protocol
/// @notice This contract manages relationship records between family members
/// @dev Implements ERC1155 for managing multiple relationship typesx
contract RelationshipRecord is ERC1155, Ownable {
    using Strings for uint256;

    // Counter for relationship records
    uint256 private _recordIds;

    // Relationship status
    enum Status {
        Pending,    // Initial state when relationship is proposed
        Active,     // Both parties have confirmed
        Revoked    // Relationship has been revoked
    }

    // Add relationship strength/trust level
    enum TrustLevel {
        Basic,      // Initial trust level
        Verified,   // Verified through documents/proof
        Trusted,    // Long-standing relationship
        Guardian    // Highest trust level, can act as guardian
    }

    // Add relationship metadata
    struct RelationshipMetadata {
        string notes;           // Private notes about relationship
        string[] documents;     // Array of document URIs (birth certificates, etc.)
        string[] sharedMemories; // Array of shared LineageNFT IDs
        TrustLevel trustLevel;
        uint256 lastInteraction; // Timestamp of last interaction
        bool isEmergencyContact;
        string[] permissions;    // Array of granted permissions
        string relationshipPhoto;  // Add this line - stores IPFS/Arweave URI of the photo
        string inviterEmail;     // Add inviter email
        string inviteeEmail;     // Add invitee email
    }
    /// @notice Struct representing a relationship between two addresses
    /// @dev Stores all relevant information about a relationship between family members
    struct Relationship {
        address inviter;        // Address of the user who initiated the relationship
        address invitee;        // Address of the user who was invited to the relationship
        string relationType;    // Type of relationship (e.g. "parent", "sibling", "spouse") - Changed from enum to string for flexibility
        Status status;          // Current status of the relationship (Pending, Active, or Revoked)
        uint256 createdAt;      // Timestamp when the relationship was proposed
        uint256 confirmedAt;    // Timestamp when the relationship was confirmed by invitee
        string metadata;        // IPFS/Arweave URI containing additional relationship metadata (e.g. photos, documents)
    }

    // Mapping that associates each record ID (uint256) with its corresponding Relationship struct
    // This allows looking up relationship details using the record ID as the key
    mapping(uint256 => Relationship) public relationships;
    
    // Mapping to track signatures
    mapping(uint256 => mapping(address => bool)) private _hasSigned;

    // Mapping for additional metadata
    mapping(uint256 => RelationshipMetadata) public relationshipMetadata;

    // Events
    event RelationshipProposed(
        uint256 indexed recordId,
        address indexed inviter,
        address indexed invitee,
        string relationType
    );

    event RelationshipConfirmed(
        uint256 indexed recordId,
        address indexed inviter,
        address indexed invitee
    );

    event RelationshipRevoked(
        uint256 indexed recordId,
        address indexed revokedBy
    );

    event RelationshipSigned(
        uint256 indexed recordId,
        address indexed signer,
        uint256 timestamp
    );

    constructor() ERC1155("") Ownable(msg.sender) {}

    /// @notice Proposes a new relationship between two addresses
    /// @param invitee The address being invited to the relationship
    /// @param relationType The type of relationship being proposed
    /// @param metadata URI containing additional relationship metadata
    function proposeRelationship(
        address invitee,
        string memory relationType,    // Changed parameter type
        string memory metadata
    ) external returns (uint256) {
        require(invitee != address(0), "Invalid invitee address");
        require(invitee != msg.sender, "Cannot propose relationship to self");
        require(bytes(relationType).length > 0, "Relationship type required");

        _recordIds++;
        uint256 newRecordId = _recordIds;

        relationships[newRecordId] = Relationship({
            inviter: msg.sender,
            invitee: invitee,
            relationType: relationType,
            status: Status.Pending,
            createdAt: block.timestamp,
            confirmedAt: 0,
            metadata: metadata
        });

        // Mint token to inviter
        _mint(msg.sender, newRecordId, 1, "");

        emit RelationshipProposed(newRecordId, msg.sender, invitee, relationType);
        return newRecordId;
    }

    /// @notice Confirms a proposed relationship
    /// @param recordId The ID of the relationship record
    function confirmRelationship(uint256 recordId) external {
        Relationship storage rel = relationships[recordId];
        
        require(rel.invitee == msg.sender, "Only invitee can confirm");
        require(rel.status == Status.Pending, "Invalid relationship status");

        rel.status = Status.Active;
        rel.confirmedAt = block.timestamp;

        // Mint token to invitee
        _mint(msg.sender, recordId, 1, "");

        emit RelationshipConfirmed(recordId, rel.inviter, rel.invitee);
    }

    /// @notice Revokes an active relationship
    /// @param recordId The ID of the relationship record
    function revokeRelationship(uint256 recordId) external {
        Relationship storage rel = relationships[recordId];
        
        require(
            msg.sender == rel.inviter || msg.sender == rel.invitee,
            "Only relationship participants can revoke"
        );
        require(rel.status == Status.Active, "Relationship not active");

        rel.status = Status.Revoked;

        // Burn tokens from both parties
        _burn(rel.inviter, recordId, 1);
        _burn(rel.invitee, recordId, 1);

        emit RelationshipRevoked(recordId, msg.sender);
    }

    /// @notice Gets the relationship details
    /// @param recordId The ID of the relationship record
    function getRelationship(uint256 recordId) external view returns (
        address inviter,
        address invitee,
        string memory relationType,
        Status status,
        uint256 createdAt,
        uint256 confirmedAt,
        string memory metadata
    ) {
        Relationship storage rel = relationships[recordId];
        return (
            rel.inviter,
            rel.invitee,
            rel.relationType,
            rel.status,
            rel.createdAt,
            rel.confirmedAt,
            rel.metadata
        );
    }

    /// @notice Checks if a relationship exists between two addresses
    /// @param address1 First address
    /// @param address2 Second address
    /// @return bool Whether an active relationship exists
    function hasActiveRelationship(address address1, address address2) external view returns (bool) {
        for (uint256 i = 1; i <= _recordIds; i++) {
            Relationship storage rel = relationships[i];
            if (rel.status == Status.Active) {
                if ((rel.inviter == address1 && rel.invitee == address2) ||
                    (rel.inviter == address2 && rel.invitee == address1)) {
                    return true;
                }
            }
        }
        return false;
    }

    /// @notice Signs the relationship record
    /// @param recordId The ID of the relationship record
    function signRelationship(uint256 recordId) external {
        Relationship storage rel = relationships[recordId];
        require(
            msg.sender == rel.inviter || msg.sender == rel.invitee,
            "Not authorized to sign"
        );
        require(!_hasSigned[recordId][msg.sender], "Already signed");
        
        _hasSigned[recordId][msg.sender] = true;
        
        emit RelationshipSigned(recordId, msg.sender, block.timestamp);

        // If both parties have signed, automatically confirm the relationship
        if (_hasSigned[recordId][rel.inviter] && _hasSigned[recordId][rel.invitee]) {
            _confirmRelationship(recordId);
        }
    }

    /// @notice Checks if an address has signed a relationship record
    /// @param recordId The ID of the relationship record
    /// @param signer The address to check
    function hasSigned(uint256 recordId, address signer) public view returns (bool) {
        return _hasSigned[recordId][signer];
    }

    /// @notice Gets the signing status for both parties
    /// @param recordId The ID of the relationship record
    function getSigningStatus(uint256 recordId) external view returns (
        bool inviterSigned,
        bool inviteeSigned
    ) {
        Relationship storage rel = relationships[recordId];
        return (
            _hasSigned[recordId][rel.inviter],
            _hasSigned[recordId][rel.invitee]
        );
    }

    // Internal function to handle confirmation
    function _confirmRelationship(uint256 recordId) internal {
        Relationship storage rel = relationships[recordId];
        require(rel.status == Status.Pending, "Invalid relationship status");

        rel.status = Status.Active;
        rel.confirmedAt = block.timestamp;

        // Mint tokens to both parties
        _mint(rel.inviter, recordId, 1, "");
        _mint(rel.invitee, recordId, 1, "");

        emit RelationshipConfirmed(recordId, rel.inviter, rel.invitee);
    }

    /// @notice Updates the trust level of a relationship
    function updateTrustLevel(uint256 recordId, TrustLevel newLevel) external {
        require(msg.sender == owner(), "Only owner can update trust level");
        require(relationships[recordId].status == Status.Active, "Relationship not active");
        relationshipMetadata[recordId].trustLevel = newLevel;
    }

    /// @notice Adds a shared memory to the relationship
    function addSharedMemory(uint256 recordId, string memory memoryId) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].sharedMemories.push(memoryId);
    }

    /// @notice Sets emergency contact status
    function setEmergencyContact(uint256 recordId, bool status) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].isEmergencyContact = status;
    }

    /// @notice Adds a permission to the relationship
    function addPermission(uint256 recordId, string memory permission) external {
        require(msg.sender == owner(), "Only owner can add permissions");
        relationshipMetadata[recordId].permissions.push(permission);
    }

    /// @notice Records an interaction between parties
    function recordInteraction(uint256 recordId) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].lastInteraction = block.timestamp;
    }

    /// @notice Adds a document to the relationship
    function addDocument(uint256 recordId, string memory documentUri) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].documents.push(documentUri);
    }

    /// @notice Gets all relationship metadata
    function getRelationshipMetadata(uint256 recordId) external view returns (
        string[] memory documents,
        string[] memory sharedMemories,
        TrustLevel trustLevel,
        uint256 lastInteraction,
        bool isEmergencyContact,
        string[] memory permissions,
        string memory relationshipPhoto,
        string memory inviterEmail,
        string memory inviteeEmail
    ) {
        RelationshipMetadata storage metadata = relationshipMetadata[recordId];
        return (
            metadata.documents,
            metadata.sharedMemories,
            metadata.trustLevel,
            metadata.lastInteraction,
            metadata.isEmergencyContact,
            metadata.permissions,
            metadata.relationshipPhoto,
            metadata.inviterEmail,
            metadata.inviteeEmail
        );
    }

    /// @notice Gets all relationships for an address
    function getRelationshipsByAddress(address user) external view returns (uint256[] memory) {
        uint256[] memory userRelationships = new uint256[](_recordIds);
        uint256 count = 0;
        
        for (uint256 i = 1; i <= _recordIds; i++) {
            if (relationships[i].inviter == user || relationships[i].invitee == user) {
                userRelationships[count] = i;
                count++;
            }
        }
        
        // Resize array to actual count
        assembly {
            mstore(userRelationships, count)
        }
        
        return userRelationships;
    }

    /// @notice Sets the relationship photo
    function setRelationshipPhoto(uint256 recordId, string memory photoUri) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].relationshipPhoto = photoUri;
    }

    /// @notice Sets the relationship emails
    function setRelationshipEmails(
        uint256 recordId, 
        string memory _inviterEmail, 
        string memory _inviteeEmail
    ) external {
        require(
            msg.sender == relationships[recordId].inviter || 
            msg.sender == relationships[recordId].invitee,
            "Not authorized"
        );
        relationshipMetadata[recordId].inviterEmail = _inviterEmail;
        relationshipMetadata[recordId].inviteeEmail = _inviteeEmail;
    }
} 