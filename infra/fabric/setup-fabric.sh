#!/bin/bash

# Hyperledger Fabric Network Setup Script
# This script sets up a complete Fabric network with certificates, channel, and chaincode

set -e

echo "🔗 Setting up Hyperledger Fabric Network for Travnet"
echo "=================================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Install Fabric binaries if not present
if [ ! -d "bin" ]; then
    echo "📦 Downloading Hyperledger Fabric binaries..."
    curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.4 1.5.7 -d -s
fi

export PATH=${PWD}/bin:$PATH
export FABRIC_CFG_PATH=${PWD}/config

# Clean up any existing network
echo "🧹 Cleaning up existing network..."
docker-compose -f docker-compose-fabric.yml down --volumes --remove-orphans
rm -rf organizations channel-artifacts

# Generate crypto material
echo "🔐 Generating certificates and keys..."
mkdir -p organizations

# Create crypto-config.yaml
cat > crypto-config.yaml << EOF
OrdererOrgs:
  - Name: Orderer
    Domain: travnet.com
    EnableNodeOUs: true
    Specs:
      - Hostname: orderer

PeerOrgs:
  - Name: Org1
    Domain: org1.travnet.com
    EnableNodeOUs: true
    Template:
      Count: 1
    Users:
      Count: 1

  - Name: Org2
    Domain: org2.travnet.com
    EnableNodeOUs: true
    Template:
      Count: 1
    Users:
      Count: 1
EOF

# Generate certificates using cryptogen
cryptogen generate --config=./crypto-config.yaml --output="organizations"

# Rename to match docker-compose expectations
mv organizations/ordererOrganizations organizations/ordererOrganizations.bak 2>/dev/null || true
mv organizations/peerOrganizations organizations/peerOrganizations.bak 2>/dev/null || true

# Create proper structure
mkdir -p organizations/ordererOrganizations/travnet.com
mkdir -p organizations/peerOrganizations/org1.travnet.com
mkdir -p organizations/peerOrganizations/org2.travnet.com

# Copy orderer certs
cp -r organizations/ordererOrganizations.bak/travnet.com/* organizations/ordererOrganizations/travnet.com/

# Copy peer certs
cp -r organizations/peerOrganizations.bak/org1.travnet.com/* organizations/peerOrganizations/org1.travnet.com/
cp -r organizations/peerOrganizations.bak/org2.travnet.com/* organizations/peerOrganizations/org2.travnet.com/

# Clean up backup
rm -rf organizations/ordererOrganizations.bak organizations/peerOrganizations.bak

echo "✅ Certificates generated"

# Create configtx.yaml for channel configuration
echo "📝 Creating channel configuration..."
mkdir -p config
cat > config/configtx.yaml << EOF
Organizations:
  - &OrdererOrg
      Name: OrdererOrg
      ID: OrdererMSP
      MSPDir: ../organizations/ordererOrganizations/travnet.com/msp
      Policies:
        Readers:
          Type: Signature
          Rule: "OR('OrdererMSP.member')"
        Writers:
          Type: Signature
          Rule: "OR('OrdererMSP.member')"
        Admins:
          Type: Signature
          Rule: "OR('OrdererMSP.admin')"
      OrdererEndpoints:
        - orderer.travnet.com:7050

  - &Org1
      Name: Org1MSP
      ID: Org1MSP
      MSPDir: ../organizations/peerOrganizations/org1.travnet.com/msp
      Policies:
        Readers:
          Type: Signature
          Rule: "OR('Org1MSP.admin', 'Org1MSP.peer', 'Org1MSP.client')"
        Writers:
          Type: Signature
          Rule: "OR('Org1MSP.admin', 'Org1MSP.client')"
        Admins:
          Type: Signature
          Rule: "OR('Org1MSP.admin')"
        Endorsement:
          Type: Signature
          Rule: "OR('Org1MSP.peer')"
      AnchorPeers:
        - Host: peer0.org1.travnet.com
          Port: 7051

  - &Org2
      Name: Org2MSP
      ID: Org2MSP
      MSPDir: ../organizations/peerOrganizations/org2.travnet.com/msp
      Policies:
        Readers:
          Type: Signature
          Rule: "OR('Org2MSP.admin', 'Org2MSP.peer', 'Org2MSP.client')"
        Writers:
          Type: Signature
          Rule: "OR('Org2MSP.admin', 'Org2MSP.client')"
        Admins:
          Type: Signature
          Rule: "OR('Org2MSP.admin')"
        Endorsement:
          Type: Signature
          Rule: "OR('Org2MSP.peer')"
      AnchorPeers:
        - Host: peer0.org2.travnet.com
          Port: 9051

Capabilities:
  Channel: &ChannelCapabilities
    V2_0: true
  Orderer: &OrdererCapabilities
    V2_0: true
  Application: &ApplicationCapabilities
    V2_0: true

Application: &ApplicationDefaults
  Organizations:
  Policies:
    Readers:
      Type: ImplicitMeta
      Rule: "ANY Readers"
    Writers:
      Type: ImplicitMeta
      Rule: "ANY Writers"
    Admins:
      Type: ImplicitMeta
      Rule: "MAJORITY Admins"
    LifecycleEndorsement:
      Type: ImplicitMeta
      Rule: "MAJORITY Endorsement"
    Endorsement:
      Type: ImplicitMeta
      Rule: "MAJORITY Endorsement"
  Capabilities:
    <<: *ApplicationCapabilities

Orderer: &OrdererDefaults
  OrdererType: etcdraft
  Addresses:
    - orderer.travnet.com:7050
  EtcdRaft:
    Consenters:
      - Host: orderer.travnet.com
        Port: 7050
        ClientTLSCert: ../organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/tls/server.crt
        ServerTLSCert: ../organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/tls/server.crt
  BatchTimeout: 2s
  BatchSize:
    MaxMessageCount: 10
    AbsoluteMaxBytes: 99 MB
    PreferredMaxBytes: 512 KB
  Organizations:
  Policies:
    Readers:
      Type: ImplicitMeta
      Rule: "ANY Readers"
    Writers:
      Type: ImplicitMeta
      Rule: "ANY Writers"
    Admins:
      Type: ImplicitMeta
      Rule: "MAJORITY Admins"
    BlockValidation:
      Type: ImplicitMeta
      Rule: "ANY Writers"

Channel: &ChannelDefaults
  Policies:
    Readers:
      Type: ImplicitMeta
      Rule: "ANY Readers"
    Writers:
      Type: ImplicitMeta
      Rule: "ANY Writers"
    Admins:
      Type: ImplicitMeta
      Rule: "MAJORITY Admins"
  Capabilities:
    <<: *ChannelCapabilities

Profiles:
  TwoOrgsApplicationGenesis:
    <<: *ChannelDefaults
    Orderer:
      <<: *OrdererDefaults
      Organizations:
        - *OrdererOrg
      Capabilities: *OrdererCapabilities
    Application:
      <<: *ApplicationDefaults
      Organizations:
        - *Org1
        - *Org2
      Capabilities: *ApplicationCapabilities
EOF

# Generate genesis block
echo "🔨 Generating genesis block..."
mkdir -p channel-artifacts
configtxgen -profile TwoOrgsApplicationGenesis -outputBlock ./channel-artifacts/audit-channel.block -channelID audit-channel

echo "✅ Genesis block created"

# Start the network
echo "🚀 Starting Fabric network..."
docker-compose -f docker-compose-fabric.yml up -d

# Wait for containers to start
echo "⏳ Waiting for containers to start..."
sleep 10

echo ""
echo "✅ Hyperledger Fabric network is running!"
echo ""
echo "📊 Network Status:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""
echo "🎯 Next steps:"
echo "   1. Create channel: ./create-channel.sh"
echo "   2. Deploy chaincode: ./deploy-chaincode.sh"
echo ""
