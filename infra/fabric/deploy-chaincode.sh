#!/bin/bash

# Deploy audit chaincode to the Fabric network

set -e

CHANNEL_NAME="audit-channel"
CHAINCODE_NAME="audit"
CHAINCODE_VERSION="1.0"
CHAINCODE_SEQUENCE="1"
CC_SRC_PATH="./chaincode/audit"

echo "📦 Deploying chaincode: $CHAINCODE_NAME"

# Package chaincode
echo "📦 Packaging chaincode..."
docker exec cli peer lifecycle chaincode package audit.tar.gz \
  --path /opt/gopath/src/github.com/hyperledger/fabric/peer/chaincode/audit \
  --lang golang \
  --label audit_1.0

echo "✅ Chaincode packaged"

# Install on Org1 peer
echo "📥 Installing chaincode on Org1 peer..."
docker exec \
  -e CORE_PEER_LOCALMSPID=Org1MSP \
  -e CORE_PEER_ADDRESS=peer0.org1.travnet.com:7051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/peers/peer0.org1.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/users/Admin@org1.travnet.com/msp \
  cli peer lifecycle chaincode install audit.tar.gz

echo "✅ Installed on Org1"

# Install on Org2 peer
echo "📥 Installing chaincode on Org2 peer..."
docker exec \
  -e CORE_PEER_LOCALMSPID=Org2MSP \
  -e CORE_PEER_ADDRESS=peer0.org2.travnet.com:9051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/peers/peer0.org2.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/users/Admin@org2.travnet.com/msp \
  cli peer lifecycle chaincode install audit.tar.gz

echo "✅ Installed on Org2"

# Get package ID
echo "🔍 Getting package ID..."
PACKAGE_ID=$(docker exec cli peer lifecycle chaincode queryinstalled | grep audit_1.0 | awk '{print $3}' | sed 's/,$//')
echo "Package ID: $PACKAGE_ID"

# Approve for Org1
echo "✅ Approving chaincode for Org1..."
docker exec \
  -e CORE_PEER_LOCALMSPID=Org1MSP \
  -e CORE_PEER_ADDRESS=peer0.org1.travnet.com:7051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/peers/peer0.org1.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/users/Admin@org1.travnet.com/msp \
  cli peer lifecycle chaincode approveformyorg \
  -o orderer.travnet.com:7050 \
  --ordererTLSHostnameOverride orderer.travnet.com \
  --tls \
  --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/msp/tlscacerts/tlsca.travnet.com-cert.pem \
  --channelID $CHANNEL_NAME \
  --name $CHAINCODE_NAME \
  --version $CHAINCODE_VERSION \
  --package-id $PACKAGE_ID \
  --sequence $CHAINCODE_SEQUENCE

echo "✅ Approved for Org1"

# Approve for Org2
echo "✅ Approving chaincode for Org2..."
docker exec \
  -e CORE_PEER_LOCALMSPID=Org2MSP \
  -e CORE_PEER_ADDRESS=peer0.org2.travnet.com:9051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/peers/peer0.org2.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/users/Admin@org2.travnet.com/msp \
  cli peer lifecycle chaincode approveformyorg \
  -o orderer.travnet.com:7050 \
  --ordererTLSHostnameOverride orderer.travnet.com \
  --tls \
  --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/msp/tlscacerts/tlsca.travnet.com-cert.pem \
  --channelID $CHANNEL_NAME \
  --name $CHAINCODE_NAME \
  --version $CHAINCODE_VERSION \
  --package-id $PACKAGE_ID \
  --sequence $CHAINCODE_SEQUENCE

echo "✅ Approved for Org2"

# Commit chaincode
echo "🚀 Committing chaincode..."
docker exec cli peer lifecycle chaincode commit \
  -o orderer.travnet.com:7050 \
  --ordererTLSHostnameOverride orderer.travnet.com \
  --tls \
  --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/msp/tlscacerts/tlsca.travnet.com-cert.pem \
  --channelID $CHANNEL_NAME \
  --name $CHAINCODE_NAME \
  --version $CHAINCODE_VERSION \
  --sequence $CHAINCODE_SEQUENCE \
  --peerAddresses peer0.org1.travnet.com:7051 \
  --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/peers/peer0.org1.travnet.com/tls/ca.crt \
  --peerAddresses peer0.org2.travnet.com:9051 \
  --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/peers/peer0.org2.travnet.com/tls/ca.crt

echo ""
echo "🎉 Chaincode deployed successfully!"
echo "   Name: $CHAINCODE_NAME"
echo "   Version: $CHAINCODE_VERSION"
echo "   Channel: $CHANNEL_NAME"
echo ""
echo "✅ Hyperledger Fabric is ready for audit logging!"
