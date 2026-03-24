import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { Gateway, Wallets, X509Identity } from 'fabric-network';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 7000;

app.use(express.json());

// Fabric connection configuration
const CHANNEL_NAME = process.env.CHANNEL_NAME || 'audit-channel';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'audit';
const ORG_NAME = process.env.ORG_NAME || 'Org1';
const MSP_ID = process.env.MSP_ID || 'Org1MSP';

let gateway: Gateway | null = null;

// Initialize Fabric connection
async function initFabric() {
  const walletPath = path.join(__dirname, '..', 'wallet');
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  // Check if admin identity exists
  const identity = await wallet.get('admin');
  if (!identity) {
    throw new Error('Admin identity not found in wallet');
  }

  // Load connection profile
  const ccpPath = path.join(__dirname, '..', 'connection-profile.json');
  if (!fs.existsSync(ccpPath)) {
    throw new Error('Connection profile not found at ' + ccpPath);
  }

  const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

  // Create gateway instance
  const gw = new Gateway();
  await gw.connect(ccp, {
    wallet,
    identity: 'admin',
    discovery: { enabled: false, asLocalhost: false },
    clientTlsIdentity: undefined
  });
  console.log('✅ Connected to Fabric network');
  return gw;
}

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    service: 'fabric-adapter',
    uptime: process.uptime(),
    fabricConnected: gateway !== null
  });
});

// Blockchain audit endpoint
app.post('/api/audit/write', async (req: Request, res: Response) => {
  try {
    const { dataHash, dataSnapshot, tableName, recordId, timestamp } = req.body;
    
    if (!gateway) {
      return res.status(503).json({
        success: false,
        error: 'Fabric network not connected'
      });
    }

    const network = await gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);

    const result = await contract.submitTransaction(
      'RecordAudit',
      tableName,
      recordId,
      dataHash,
      dataSnapshot,
      timestamp
    );

    const response = JSON.parse(result.toString());
    
    console.log(`[Fabric] Audit recorded:`, {
      tableName,
      recordId,
      txId: response.txId
    });

    res.json({
      success: true,
      txId: response.txId,
      blockNumber: response.blockNumber,
      timestamp: response.timestamp
    });
  } catch (error) {
    console.error('Fabric write error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Query audit records
app.get('/api/audit/query', async (req: Request, res: Response) => {
  try {
    const { tableName, recordId } = req.query;

    if (!gateway) {
      return res.status(503).json({
        success: false,
        error: 'Fabric network not connected'
      });
    }

    const network = await gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);

    const result = await contract.evaluateTransaction(
      'QueryAudit',
      tableName as string,
      recordId as string
    );

    const records = JSON.parse(result.toString());

    res.json({
      success: true,
      records
    });
  } catch (error) {
    console.error('Fabric query error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Legacy endpoints (keep for backward compatibility)
app.post('/invoke', async (req: Request, res: Response) => {
  try {
    const { chaincode, function: fn, args } = req.body;
    
    res.json({
      success: true,
      message: 'Transaction submitted',
      txId: `tx_${Date.now()}`,
      chaincode,
      function: fn,
      args
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.get('/query', async (req: Request, res: Response) => {
  try {
    const { chaincode, function: fn, args } = req.query;
    
    res.json({
      success: true,
      result: {},
      chaincode,
      function: fn,
      args
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down...');
  if (gateway) {
    gateway.disconnect();
  }
  process.exit(0);
});

// Start server and initialize Fabric
app.listen(PORT, async () => {
  console.log(`🔗 Fabric Adapter running on port ${PORT}`);
  try {
    gateway = await initFabric();
    console.log('✅ Fabric SDK initialized and connected');
  } catch (error) {
    console.error('❌ Failed to initialize Fabric connection:', error);
    console.error('Service will respond with 503 until Fabric is available');
  }
});
