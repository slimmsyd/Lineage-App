# Sample Hardhat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.ts
```

## Usage Flow

1. **Creating a Relationship**
   ```typescript
   // Propose a relationship
   const tx = await relationshipRecord.proposeRelationship(
     recipientAddress,
     "parent",
     metadataURI
   );
   ```

2. **Signing Process**
   ```typescript
   // Both parties must sign
   await relationshipRecord.signRelationship(recordId);
   ```

3. **Adding Documentation**
   ```typescript
   // Add supporting documents
   await relationshipRecord.addDocument(recordId, documentURI);
   ```

4. **Managing Trust Levels**
   ```typescript
   // Update trust level (owner only)
   await relationshipRecord.updateTrustLevel(recordId, TrustLevel.Verified);
   ```

## Events
The contract emits events for all major actions:
- `RelationshipProposed`
- `RelationshipSigned`
- `RelationshipConfirmed`
- `RelationshipRevoked`

## Deployment

1. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

2. Deploy to AMOY network:
   ```bash
   npx hardhat run scripts/deploy-relationship.ts --network amoy
   ```

3. Verify contract:
   ```bash
   # Verification is automatic in deployment script
   # For manual verification:
   npx hardhat verify --network amoy <CONTRACT_ADDRESS>
   ```

## Security Considerations

1. **Access Control**
   - Only relationship participants can modify their records
   - Only contract owner can update trust levels
   - Only participants can add documents and memories

2. **Data Privacy**
   - Sensitive documents should be stored off-chain (IPFS/Arweave)
   - Only URIs are stored on-chain
   - Consider encryption for private data

3. **Relationship Verification**
   - Both parties must sign to confirm relationships
   - Trust levels provide additional verification layer
   - Document verification supports relationship claims

## Integration with Frontend

The contract integrates with the Lineage Protocol frontend through:
1. Web3Modal for wallet connections
2. Event listeners for relationship updates
3. IPFS/Arweave for document storage
4. Supabase Postgres for account and family metadata

## Testing

Run the test suite:
