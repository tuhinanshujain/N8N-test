# Hyperledger Fabric Setup for Travnet Audit System

This directory contains everything needed to run a Hyperledger Fabric blockchain network for immutable audit logging.

## Prerequisites

- Docker and Docker Compose installed
- At least 4GB RAM available for Docker
- Ports 7050, 7051, 7054, 8054, 9051, 9444, 9445 available

## Quick Start

### 1. Setup the Fabric Network

```bash
cd infra/fabric
chmod +x *.sh
./setup-fabric.sh
```

This will:
- Download Hyperledger Fabric binaries (if not present)
- Generate certificates for all organizations
- Create genesis block
- Start all Docker containers (orderer, peers, CAs)

### 2. Create the Channel

```bash
./create-channel.sh
```

This creates the `audit-channel` and joins all peers.

### 3. Deploy the Audit Chaincode

```bash
./deploy-chaincode.sh
```

This installs and activates the audit smart contract.

## Network Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Hyperledger Fabric Network             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐                                       │
│  │   Orderer    │  (Consensus/Ordering Service)         │
│  │ Port: 7050   │                                       │
│  └──────────────┘                                       │
│         │                                                │
│         ├────────────────┬─────────────────┐           │
│         │                │                 │            │
│  ┌──────▼──────┐  ┌─────▼──────┐  ┌──────▼──────┐    │
│  │   Peer0     │  │   Peer0    │  │     CLI     │     │
│  │    Org1     │  │    Org2    │  │   (Admin)   │     │
│  │ Port: 7051  │  │ Port: 9051 │  │             │     │
│  └─────────────┘  └────────────┘  └─────────────┘     │
│         │                │                              │
│  ┌──────▼──────┐  ┌─────▼──────┐                      │
│  │   CA Org1   │  │   CA Org2  │                       │
│  │ Port: 7054  │  │ Port: 8054 │                       │
│  └─────────────┘  └────────────┘                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Chaincode Functions

The audit chaincode provides these functions:

### WriteAudit
Writes an immutable audit record to the blockchain.

**Parameters:**
- `recordID`: Database record ID
- `tableName`: Table name (e.g., "Agency", "Enquiry")
- `databaseName`: Database name
- `dataHash`: SHA-256 hash of the data
- `previousHash`: Hash of previous audit record (for chain verification)
- `minioKey`: MinIO object key where snapshot is stored
- `action`: CREATE, UPDATE, or DELETE
- `userID`: User who performed the action
- `agencyID`: Agency ID
- `timestamp`: ISO 8601 timestamp

**Returns:** Transaction ID

### QueryAudit
Retrieves a specific audit record.

**Parameters:**
- `tableName`: Table name
- `recordID`: Record ID
- `timestamp`: Timestamp of the audit

**Returns:** Audit record JSON

### QueryAuditHistory
Retrieves all audit records for a specific table and record.

**Parameters:**
- `tableName`: Table name
- `recordID`: Record ID

**Returns:** Array of audit records

### VerifyHash
Verifies if a data hash matches the blockchain record.

**Parameters:**
- `tableName`: Table name
- `recordID`: Record ID
- `timestamp`: Timestamp
- `dataHash`: Hash to verify

**Returns:** Boolean (true if match)

## Testing the Network

### Check Network Status

```bash
docker ps
```

You should see 6 containers running:
- orderer.travnet.com
- peer0.org1.travnet.com
- peer0.org2.travnet.com
- ca_org1
- ca_org2
- cli

### Test Chaincode

```bash
# Invoke WriteAudit
docker exec cli peer chaincode invoke \
  -o orderer.travnet.com:7050 \
  --tls \
  --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/msp/tlscacerts/tlsca.travnet.com-cert.pem \
  -C audit-channel \
  -n audit \
  -c '{"function":"WriteAudit","Args":["test123","Agency","travnet","abc123hash","","snapshots/test.json","CREATE","user1","agency1","2026-02-03T12:00:00Z"]}'

# Query audit record
docker exec cli peer chaincode query \
  -C audit-channel \
  -n audit \
  -c '{"function":"QueryAudit","Args":["Agency","test123","2026-02-03T12:00:00Z"]}'
```

## Stopping the Network

```bash
docker-compose -f docker-compose-fabric.yml down
```

To completely remove all data:

```bash
docker-compose -f docker-compose-fabric.yml down --volumes
rm -rf organizations channel-artifacts
```

## Troubleshooting

### Containers not starting
```bash
docker-compose -f docker-compose-fabric.yml logs
```

### Port conflicts
Check if ports are already in use:
```bash
netstat -an | findstr "7050 7051 9051"
```

### Reset everything
```bash
./setup-fabric.sh  # This cleans up and starts fresh
```

## Production Considerations

For production deployment:

1. **Use real certificates** - Replace cryptogen with Fabric CA enrollment
2. **Enable TLS everywhere** - All communication should use TLS
3. **Multi-orderer setup** - Use Raft consensus with 3+ orderers
4. **Backup strategy** - Regular backups of ledger data
5. **Monitoring** - Use Prometheus metrics (exposed on ports 9443-9445)
6. **Resource limits** - Set appropriate CPU/memory limits in docker-compose
7. **Network security** - Use firewall rules, VPN, or private networks

## Next Steps

After the network is running, update your `fabric-adapter` service to connect to this network instead of using the mock endpoint.

See `apps/fabric-adapter/README.md` for integration instructions.
