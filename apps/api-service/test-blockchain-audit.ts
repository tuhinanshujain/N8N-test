/**
 * Blockchain Audit System Test Script
 * 
 * Tests the complete end-to-end flow by calling the actual API
 */

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testBlockchainAudit() {
  console.log('\n🧪 Starting Blockchain Audit System Test\n');
  console.log('='.repeat(60));

  const API_URL = 'http://localhost:4501';
  let agencyId: string | null = null;

  try {
    // Step 1: Create a test Agency via API
    console.log('\n📝 Step 1: Creating test Agency via API...');
    
    const registerResponse = await fetch(`${API_URL}/v1/admin/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test-${Date.now()}@example.com`,
        password: 'Test123!@#',
        agencyName: `Test Agency ${Date.now()}`,
        domain: `test-${Date.now()}`,
      }),
    });

    if (!registerResponse.ok) {
      const error = await registerResponse.text();
      console.log(`❌ Failed to create agency: ${registerResponse.status}`);
      console.log(`   Error: ${error}`);
      return;
    }

    const registerData = await registerResponse.json();
    agencyId = registerData.agency?.id || registerData.agencyId;
    
    console.log(`✅ Created Agency via API`);
    console.log(`   Agency ID: ${agencyId}`);
    console.log(`   Response:`, JSON.stringify(registerData, null, 2));

    // Wait for async processing
    console.log('\n⏳ Waiting 5 seconds for audit middleware to process...');
    await sleep(5000);

    // Step 2: Check Snapshot Ledger Database
    console.log('\n📊 Step 2: Checking Snapshot Ledger Database...');
    console.log('   Run this SQL query to check:');
    console.log(`   SELECT * FROM "RecordSnapshot" WHERE "tableName" = 'Agency' ORDER BY timestamp DESC LIMIT 5;`);

    // Step 3: Check MinIO
    console.log('\n☁️  Step 3: Check MinIO:');
    console.log('   Go to: https://minio.questdigiflex.com/minio/');
    console.log('   Login: minioadmin / Travnet@321!@#');
    console.log('   Bucket: travnet-blockchain');
    console.log('   Look for: snapshots/2026/02/*.json');

    // Step 4: Check BullMQ Queue
    console.log('\n🔄 Step 4: Check BullMQ Queue:');
    console.log(`   Go to: ${API_URL}/admin/queues`);
    console.log('   You should see jobs in the blockchain-audit queue');

    // Step 5: Check API logs
    console.log('\n📋 Step 5: Check API Server Logs:');
    console.log('   Look for these log messages:');
    console.log('   - [BlockchainAudit] Capturing snapshot: Agency.create');
    console.log('   - [BlockchainQueue] Job completed');
    console.log('   - [Fabric Mock] Writing to blockchain');

    console.log('\n' + '='.repeat(60));
    console.log('\n✅ Test completed! Check the outputs above.\n');
    console.log('💡 If no snapshots were created, the middleware may not be working.');
    console.log('   Check the API server logs for errors.\n');

  } catch (error) {
    console.error('\n❌ Test failed with error:');
    console.error(error);
  }
}

// Run the test
testBlockchainAudit();
