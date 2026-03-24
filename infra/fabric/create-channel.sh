#!/bin/bash

# Create and join channel

set -e

CHANNEL_NAME="audit-channel"
ORDERER_CA=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/msp/tlscacerts/tlsca.travnet.com-cert.pem

echo "📺 Creating channel: $CHANNEL_NAME"

# Join orderer to channel
docker exec cli osnadmin channel join \
  --channelID $CHANNEL_NAME \
  --config-block /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/audit-channel.block \
  -o orderer.travnet.com:7053 \
  --ca-file "$ORDERER_CA" \
  --client-cert /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/tls/server.crt \
  --client-key /opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/travnet.com/orderers/orderer.travnet.com/tls/server.key

echo "✅ Orderer joined channel"

# Join Org1 peer to channel
docker exec \
  -e CORE_PEER_LOCALMSPID=Org1MSP \
  -e CORE_PEER_ADDRESS=peer0.org1.travnet.com:7051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/peers/peer0.org1.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.travnet.com/users/Admin@org1.travnet.com/msp \
  cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/audit-channel.block

echo "✅ Org1 peer joined channel"

# Join Org2 peer to channel
docker exec \
  -e CORE_PEER_LOCALMSPID=Org2MSP \
  -e CORE_PEER_ADDRESS=peer0.org2.travnet.com:9051 \
  -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/peers/peer0.org2.travnet.com/tls/ca.crt \
  -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org2.travnet.com/users/Admin@org2.travnet.com/msp \
  cli peer channel join -b /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/audit-channel.block

echo "✅ Org2 peer joined channel"
echo ""
echo "🎉 Channel created and all peers joined!"
echo "   Next: Deploy chaincode with ./deploy-chaincode.sh"
