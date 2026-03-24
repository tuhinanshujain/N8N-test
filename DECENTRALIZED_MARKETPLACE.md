# Decentralized Marketplace with Blockchain

## Overview

A B2B marketplace where travel suppliers (hotels, transport, tours) can exchange services with transparent escrow, privacy controls, and immutable transaction records powered by Hyperledger Fabric blockchain.


## Blockchain Escrow vs Traditional Escrow

### Traditional Escrow (Database + Payment Processor)

**How it works:**
```
1. Buyer pays → Platform holds money in Stripe/bank account
2. Platform controls release logic in application code
3. Seller delivers service
4. Platform releases payment to seller
```

**Benefits:**
- ✅ Simple to implement (standard CRUD operations)
- ✅ Fast (milliseconds response time)
- ✅ Flexible (easy to change business rules)
- ✅ Low cost (no blockchain infrastructure)
- ✅ Easy to debug and troubleshoot
- ✅ Can handle refunds/chargebacks easily
- ✅ Familiar technology stack
- ✅ No gas fees or transaction costs
- ✅ Can modify transactions if needed (customer support)
- ✅ Works offline (no network dependency)

**Drawbacks:**
- ❌ Requires trust in platform (single point of control)
- ❌ Platform can manipulate escrow rules
- ❌ No independent verification of transactions
- ❌ Audit trail can be modified by admins
- ❌ Suppliers must trust platform won't freeze funds
- ❌ No transparency into escrow logic
- ❌ Platform downtime = no access to funds
- ❌ Regulatory compliance burden on platform
- ❌ Potential for insider fraud

**Best for:**
- Single organization controlling marketplace
- Trusted relationships between parties
- Need for flexibility and quick changes
- High transaction volume (cost-sensitive)
- Domestic transactions with clear regulations

---

### Blockchain Escrow (Smart Contracts)

**How it works:**
```
1. Buyer pays → Smart contract locks funds on blockchain
2. Code enforces release logic (immutable rules)
3. Seller delivers service
4. Smart contract automatically releases payment
```

**Benefits:**
- ✅ Trustless (no need to trust platform)
- ✅ Transparent (anyone can verify escrow rules)
- ✅ Immutable (rules can't be changed after deployment)
- ✅ Decentralized (no single point of failure)
- ✅ Automated execution (no manual intervention)
- ✅ Independent verification (suppliers can audit)
- ✅ Tamper-proof audit trail
- ✅ Cryptographic proof of transactions
- ✅ Multi-party consensus possible
- ✅ Cross-border without intermediaries
- ✅ Reduced regulatory burden (code is law)
- ✅ Platform can't freeze/manipulate funds arbitrarily

**Drawbacks:**
- ❌ Complex to implement (smart contract development)
- ❌ Slower than database (1-3 seconds per transaction vs milliseconds)
- ❌ Infrastructure costs (servers, storage, maintenance)
  - **Note**: Hyperledger Fabric has NO gas fees (unlike Ethereum)
  - Only cost is running your own nodes (servers)
- ❌ Inflexible (hard to change chaincode once deployed)
- ❌ Difficult to debug (blockchain transactions are final)
- ❌ Can't easily handle refunds/disputes
- ❌ Requires blockchain expertise
- ❌ Network dependency (blockchain must be online)
- ❌ Smart contract bugs can be catastrophic
- ❌ Regulatory uncertainty in many jurisdictions
- ❌ Scalability limitations (though better than public blockchains)

**Best for:**
- Multi-party marketplaces with untrusted participants
- Need for transparency and auditability
- Cross-border transactions
- High-value transactions (where trust is critical)
- Decentralized platforms (no central authority)
- Regulatory environments requiring immutable records

---

### Hybrid Approach (Recommended)

**Best of both worlds:**

```
Traditional Escrow (PostgreSQL + Stripe)
    ↓
    + Blockchain Audit Layer
    ↓
= Transparent + Fast + Flexible
```

**How it works:**
1. Use traditional escrow for actual money handling (fast, flexible)
2. Record escrow state changes on blockchain (transparent, immutable)
3. Suppliers can verify transactions independently
4. Platform maintains control but with accountability

**Benefits:**
- ✅ Fast transactions (traditional system)
- ✅ Low cost (no gas fees for every operation)
- ✅ Transparent audit trail (blockchain)
- ✅ Flexible business logic (can update rules)
- ✅ Independent verification (blockchain proof)
- ✅ Easy refunds/disputes (traditional system)
- ✅ Best user experience (familiar payment flow)

**Implementation:**
```typescript
// 1. Process payment traditionally
await stripe.paymentIntents.create({ amount: 1000 });

// 2. Record proof on blockchain (async)
await blockchain.recordEscrowState({
  dealId,
  status: 'PAYMENT_HELD',
  amount: 1000,
  hash: sha256(paymentData)
});

// 3. Release payment traditionally
await stripe.transfers.create({ destination: seller });

// 4. Record release on blockchain
await blockchain.recordEscrowState({
  dealId,
  status: 'PAYMENT_RELEASED',
  hash: sha256(transferData)
});
```

---

### Decision Matrix

**Use Traditional Escrow if:**
- You control the marketplace
- Suppliers trust your platform
- Need high transaction volume
- Cost per transaction matters
- Require flexibility to handle edge cases
- Operating in well-regulated domestic market

**Use Blockchain Escrow if:**
- Multiple untrusted parties
- Need for radical transparency
- Decentralized marketplace model
- High-value, low-volume transactions
- Cross-border with regulatory complexity
- Marketing/competitive differentiation important

**Use Hybrid Approach if:**
- Want transparency without sacrificing performance
- Need audit trail for compliance
- Want to build trust while maintaining control
- Future-proofing for potential decentralization
- Balancing innovation with practicality

---

### Why Hyperledger Fabric is Cost-Effective

1. **No Gas Fees**: Transactions are free (only server resources)
2. **Permissioned Network**: You control who participates (no mining)
3. **Efficient Consensus**: Faster than proof-of-work (no energy waste)
4. **Predictable Costs**: Fixed infrastructure costs, not per-transaction
5. **Scalable**: Can handle 1000+ TPS on modest hardware

---

### The Real Advantage

With Hyperledger Fabric, your **only cost is running servers** - which you'd need anyway for your application. The blockchain layer adds:

- ✅ Minimal additional infrastructure cost
- ✅ Zero transaction fees
- ✅ All the benefits of blockchain (transparency, immutability)
- ✅ None of the drawbacks of public blockchains (gas fees, slow, expensive)

**This makes blockchain escrow actually viable for high-volume marketplaces**



## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Supplier     │  │ Admin        │  │ Blockchain   │     │
│  │ Portal       │  │ Dashboard    │  │ Explorer     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Service Layer                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Marketplace Service  │  Escrow Service              │  │
│  │  Payment Service      │  Notification Service        │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────┬────────────────────────┬───────────────────────┘
             │                        │
             ▼                        ▼
┌─────────────────────┐    ┌──────────────────────┐
│   PostgreSQL        │    │  Hyperledger Fabric  │
│   - Listings        │    │  - Escrow Contracts  │
│   - Profiles        │    │  - Payment State     │
│   - Messages        │    │  - Access Control    │
│   - Encrypted Data  │    │  - Audit Trail       │
└─────────────────────┘    └──────────────────────┘
```

## Core Components

### 1. Blockchain Layer (Hyperledger Fabric)

**Purpose**: Trustless escrow, transparent transactions, immutable audit trail

**What's Stored**:
- Deal state and status
- Payment milestones
- Access control rules
- Transaction timestamps
- Pseudonymous participant IDs
- Cryptographic hashes

**What's NOT Stored**:
- Personal information (names, emails, phones)
- Sensitive business data
- Payment credentials
- Service details

### 2. Database Layer (PostgreSQL)

**Purpose**: Fast queries, searchable data, encrypted private information

**What's Stored**:
- Service listings and descriptions
- Supplier profiles (public + encrypted private)
- Search indexes
- Reviews and ratings
- Messages and communications
- Payment processor IDs

### 3. Application Layer

**Purpose**: User interface, business logic, integration

**Components**:
- Supplier portal (browse, buy, sell)
- Admin dashboard (monitoring, disputes)
- Blockchain explorer (transparency)
- Payment integration (Stripe/PayPal)

## How It Works

### Phase 1: Service Discovery

```
1. Supplier A lists service on marketplace
   ├─ PostgreSQL: Store listing details
   └─ Blockchain: Register service hash (optional)

2. Supplier B browses marketplace
   ├─ PostgreSQL: Fast search and filtering
   └─ Public info visible (no contact details)
```

### Phase 2: Deal Creation

```
1. Supplier B clicks "Purchase Service"
   │
2. System creates deal
   ├─ Blockchain: Create escrow smart contract
   │   └─ Deal ID, Buyer ID, Seller ID, Amount, Status: PENDING
   │
   └─ PostgreSQL: Store deal metadata
       └─ Service details, timestamps, references

3. Supplier B redirected to payment
```

### Phase 3: Payment & Escrow

```
1. Supplier B pays via Stripe
   ├─ Stripe: Hold funds in platform account
   └─ Amount: $1,000

2. Payment confirmed
   ├─ Blockchain: Update deal status
   │   └─ milestones.paymentReceived = true
   │
   └─ PostgreSQL: Store payment reference
       └─ paymentIntentId, paidAt timestamp

3. Smart contract triggers contact release
   └─ Blockchain emits event: ContactInfoReleased
```

### Phase 4: Contact Information Release

```
1. API service listens for blockchain event
   └─ Event: ContactInfoReleased(dealId, buyerId, sellerId)

2. System verifies payment on blockchain
   ├─ Query: getDeal(dealId)
   └─ Check: milestones.paymentReceived === true

3. Decrypt seller contact info
   ├─ PostgreSQL: Fetch encrypted contact
   └─ Decrypt: AES-256 decryption

4. Share with buyer
   ├─ Email notification to Supplier B
   ├─ In-app notification
   └─ Contact visible in deal dashboard
       └─ Email: hotel@example.com
       └─ Phone: +1-555-0123
```

### Phase 5: Service Delivery

```
1. Suppliers communicate directly
   ├─ Email, phone, or in-app messaging
   └─ Coordinate service delivery

2. Service delivered
   └─ Supplier A provides transport/hotel/tour

3. Supplier B confirms receipt
   ├─ Clicks "Confirm Service Delivered"
   └─ Blockchain: Update milestones.buyerConfirmed = true

4. Supplier A confirms completion
   ├─ Clicks "Mark as Complete"
   └─ Blockchain: Update milestones.serviceDelivered = true
```

### Phase 6: Payment Release

```
1. Both parties confirmed
   ├─ Blockchain checks:
   │   └─ milestones.buyerConfirmed === true
   │   └─ milestones.serviceDelivered === true
   │
   └─ Smart contract updates:
       └─ status = "COMPLETED"
       └─ paymentHeld = false

2. Blockchain emits event
   └─ Event: PaymentReleased(dealId, sellerId, amount)

3. API service processes payout
   ├─ Stripe: Transfer funds to Supplier A
   │   └─ Amount: $1,000 (minus platform fee)
   │
   └─ PostgreSQL: Update deal status
       └─ status = "COMPLETED", paidAt = now()

4. Both parties notified
   └─ Email + in-app notifications
```


---

## Escrow with Admin Controls

### The Challenge

Pure blockchain escrow is **fully automated** - once deployed, the code executes without human intervention. But real-world marketplaces need:

- ✅ Dispute resolution by admins
- ✅ Manual refunds for edge cases
- ✅ Fraud prevention and intervention
- ✅ Customer support overrides
- ✅ Regulatory compliance actions

### Solution: Multi-Signature Escrow with Admin Role

**Architecture:**
```
Smart Contract Escrow
├─ Automatic Release (when both parties confirm)
├─ Dispute Mode (requires admin intervention)
└─ Admin Override (for exceptional cases)
```

### Implementation

#### 1. Smart Contract with Admin Controls

```javascript
// chaincode/marketplace-escrow/contract.js

class MarketplaceEscrow extends Contract {
  
  async createDeal(ctx, dealId, buyerId, sellerId, amount, serviceDetails) {
    const deal = {
      dealId,
      buyerId,
      sellerId,
      amount,
      serviceDetails,
      status: 'PENDING',
      paymentHeld: true,
      
      // Admin controls
      adminRole: 'platform_admin',
      requiresAdminApproval: false,
      disputeRaised: false,
      
      milestones: {
        paymentReceived: false,
        contactInfoReleased: false,
        serviceDelivered: false,
        buyerConfirmed: false,
        sellerConfirmed: false
      },
      
      // Audit trail
      history: [],
      
      createdAt: Date.now()
    };
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    return deal;
  }

  // Automatic release (both parties confirm)
  async releasePayment(ctx, dealId, confirmedBy) {
    const deal = await this.getDeal(ctx, dealId);
    
    // Check if in dispute mode
    if (deal.disputeRaised) {
      throw new Error('Deal is in dispute. Admin intervention required.');
    }
    
    // Record confirmation
    if (confirmedBy === deal.buyerId) {
      deal.milestones.buyerConfirmed = true;
      deal.history.push({
        action: 'BUYER_CONFIRMED',
        by: confirmedBy,
        at: Date.now()
      });
    }
    
    if (confirmedBy === deal.sellerId) {
      deal.milestones.sellerConfirmed = true;
      deal.history.push({
        action: 'SELLER_CONFIRMED',
        by: confirmedBy,
        at: Date.now()
      });
    }
    
    // Auto-release if both confirmed
    if (deal.milestones.buyerConfirmed && deal.milestones.sellerConfirmed) {
      deal.status = 'COMPLETED';
      deal.paymentHeld = false;
      deal.history.push({
        action: 'PAYMENT_AUTO_RELEASED',
        at: Date.now()
      });
      
      ctx.stub.setEvent('PaymentReleased', Buffer.from(JSON.stringify({
        dealId,
        sellerId: deal.sellerId,
        amount: deal.amount,
        releaseType: 'AUTOMATIC'
      })));
    }
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    return deal;
  }

  // Raise dispute (triggers admin intervention)
  async raiseDispute(ctx, dealId, raisedBy, reason) {
    const deal = await this.getDeal(ctx, dealId);
    
    // Verify party is involved in deal
    if (raisedBy !== deal.buyerId && raisedBy !== deal.sellerId) {
      throw new Error('Only deal parties can raise disputes');
    }
    
    deal.status = 'DISPUTED';
    deal.disputeRaised = true;
    deal.requiresAdminApproval = true;
    deal.dispute = {
      raisedBy,
      reason,
      raisedAt: Date.now(),
      status: 'PENDING_ADMIN_REVIEW'
    };
    
    deal.history.push({
      action: 'DISPUTE_RAISED',
      by: raisedBy,
      reason,
      at: Date.now()
    });
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    
    // Notify admins
    ctx.stub.setEvent('DisputeRaised', Buffer.from(JSON.stringify({
      dealId,
      raisedBy,
      reason
    })));
    
    return deal;
  }

  // Admin resolves dispute
  async adminResolveDispute(ctx, dealId, adminId, resolution, refundPercentage) {
    // Verify admin role
    if (!await this.isAdmin(ctx, adminId)) {
      throw new Error('Unauthorized: Admin role required');
    }
    
    const deal = await this.getDeal(ctx, dealId);
    
    if (!deal.disputeRaised) {
      throw new Error('No active dispute');
    }
    
    deal.dispute.resolvedBy = adminId;
    deal.dispute.resolution = resolution;
    deal.dispute.refundPercentage = refundPercentage;
    deal.dispute.resolvedAt = Date.now();
    deal.dispute.status = 'RESOLVED';
    
    deal.history.push({
      action: 'DISPUTE_RESOLVED',
      by: adminId,
      resolution,
      refundPercentage,
      at: Date.now()
    });
    
    // Update deal status based on resolution
    if (resolution === 'REFUND_BUYER') {
      deal.status = 'REFUNDED';
      deal.paymentHeld = false;
      
      ctx.stub.setEvent('RefundApproved', Buffer.from(JSON.stringify({
        dealId,
        buyerId: deal.buyerId,
        amount: deal.amount * (refundPercentage / 100),
        reason: 'Admin dispute resolution'
      })));
      
    } else if (resolution === 'RELEASE_SELLER') {
      deal.status = 'COMPLETED';
      deal.paymentHeld = false;
      
      ctx.stub.setEvent('PaymentReleased', Buffer.from(JSON.stringify({
        dealId,
        sellerId: deal.sellerId,
        amount: deal.amount,
        releaseType: 'ADMIN_OVERRIDE'
      })));
      
    } else if (resolution === 'PARTIAL_REFUND') {
      deal.status = 'PARTIALLY_REFUNDED';
      deal.paymentHeld = false;
      
      const refundAmount = deal.amount * (refundPercentage / 100);
      const sellerAmount = deal.amount - refundAmount;
      
      ctx.stub.setEvent('PartialRefund', Buffer.from(JSON.stringify({
        dealId,
        buyerId: deal.buyerId,
        sellerId: deal.sellerId,
        refundAmount,
        sellerAmount
      })));
    }
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    return deal;
  }

  // Admin force release (emergency override)
  async adminForceRelease(ctx, dealId, adminId, reason) {
    // Verify admin role
    if (!await this.isAdmin(ctx, adminId)) {
      throw new Error('Unauthorized: Admin role required');
    }
    
    const deal = await this.getDeal(ctx, dealId);
    
    deal.status = 'ADMIN_RELEASED';
    deal.paymentHeld = false;
    
    deal.history.push({
      action: 'ADMIN_FORCE_RELEASE',
      by: adminId,
      reason,
      at: Date.now()
    });
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    
    ctx.stub.setEvent('PaymentReleased', Buffer.from(JSON.stringify({
      dealId,
      sellerId: deal.sellerId,
      amount: deal.amount,
      releaseType: 'ADMIN_FORCE'
    })));
    
    return deal;
  }

  // Admin force refund
  async adminForceRefund(ctx, dealId, adminId, reason, refundPercentage) {
    // Verify admin role
    if (!await this.isAdmin(ctx, adminId)) {
      throw new Error('Unauthorized: Admin role required');
    }
    
    const deal = await this.getDeal(ctx, dealId);
    
    deal.status = 'ADMIN_REFUNDED';
    deal.paymentHeld = false;
    
    deal.history.push({
      action: 'ADMIN_FORCE_REFUND',
      by: adminId,
      reason,
      refundPercentage,
      at: Date.now()
    });
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    
    ctx.stub.setEvent('RefundApproved', Buffer.from(JSON.stringify({
      dealId,
      buyerId: deal.buyerId,
      amount: deal.amount * (refundPercentage / 100),
      reason: 'Admin force refund'
    })));
    
    return deal;
  }

  // Admin can pause/freeze deal
  async adminFreezeDeal(ctx, dealId, adminId, reason) {
    if (!await this.isAdmin(ctx, adminId)) {
      throw new Error('Unauthorized: Admin role required');
    }
    
    const deal = await this.getDeal(ctx, dealId);
    
    deal.status = 'FROZEN';
    deal.frozenBy = adminId;
    deal.frozenReason = reason;
    deal.frozenAt = Date.now();
    
    deal.history.push({
      action: 'DEAL_FROZEN',
      by: adminId,
      reason,
      at: Date.now()
    });
    
    await ctx.stub.putState(dealId, Buffer.from(JSON.stringify(deal)));
    return deal;
  }

  // Check if user is admin
  async isAdmin(ctx, userId) {
    const clientId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();
    
    // Check if user has admin attribute
    const adminAttr = ctx.clientIdentity.getAttributeValue('admin');
    
    return adminAttr === 'true' || mspId === 'PlatformAdminMSP';
  }

  async getDeal(ctx, dealId) {
    const dealBytes = await ctx.stub.getState(dealId);
    if (!dealBytes || dealBytes.length === 0) {
      throw new Error(`Deal ${dealId} not found`);
    }
    return JSON.parse(dealBytes.toString());
  }
}
```

### 2. Admin Dashboard API

```typescript
// apps/api-service/src/services/admin-escrow.service.ts

export class AdminEscrowService {
  
  // View all disputed deals
  async getDisputedDeals() {
    const deals = await prisma.deal.findMany({
      where: { status: 'DISPUTED' },
      include: {
        buyer: true,
        seller: true,
        service: true
      }
    });
    
    // Verify each on blockchain
    const verifiedDeals = await Promise.all(
      deals.map(async (deal) => {
        const blockchainDeal = await fabricAdapter.query({
          chaincode: 'marketplace-escrow',
          function: 'getDeal',
          args: [deal.id]
        });
        
        return {
          ...deal,
          blockchain: blockchainDeal,
          history: blockchainDeal.history
        };
      })
    );
    
    return verifiedDeals;
  }

  // Resolve dispute
  async resolveDispute(params: {
    dealId: string;
    adminId: string;
    resolution: 'REFUND_BUYER' | 'RELEASE_SELLER' | 'PARTIAL_REFUND';
    refundPercentage: number;
    notes: string;
  }) {
    // 1. Update blockchain
    await fabricAdapter.invoke({
      chaincode: 'marketplace-escrow',
      function: 'adminResolveDispute',
      args: [
        params.dealId,
        params.adminId,
        params.resolution,
        params.refundPercentage.toString()
      ]
    });
    
    // 2. Process actual payment
    if (params.resolution === 'REFUND_BUYER') {
      await this.processRefund(params.dealId, params.refundPercentage);
    } else if (params.resolution === 'RELEASE_SELLER') {
      await this.processPayoutToSeller(params.dealId);
    } else if (params.resolution === 'PARTIAL_REFUND') {
      await this.processPartialRefund(params.dealId, params.refundPercentage);
    }
    
    // 3. Update database
    await prisma.deal.update({
      where: { id: params.dealId },
      data: {
        status: params.resolution,
        resolvedBy: params.adminId,
        resolvedAt: new Date(),
        adminNotes: params.notes
      }
    });
    
    // 4. Notify parties
    await this.notifyParties(params.dealId, params.resolution);
    
    return { success: true };
  }

  // Force release payment (emergency)
  async forceReleasePayment(dealId: string, adminId: string, reason: string) {
    // 1. Update blockchain
    await fabricAdapter.invoke({
      chaincode: 'marketplace-escrow',
      function: 'adminForceRelease',
      args: [dealId, adminId, reason]
    });
    
    // 2. Process payout
    await this.processPayoutToSeller(dealId);
    
    // 3. Log action
    await prisma.adminAction.create({
      data: {
        type: 'FORCE_RELEASE',
        dealId,
        adminId,
        reason,
        timestamp: new Date()
      }
    });
    
    return { success: true };
  }

  // Force refund (emergency)
  async forceRefund(dealId: string, adminId: string, reason: string, refundPercentage: number) {
    // 1. Update blockchain
    await fabricAdapter.invoke({
      chaincode: 'marketplace-escrow',
      function: 'adminForceRefund',
      args: [dealId, adminId, reason, refundPercentage.toString()]
    });
    
    // 2. Process refund
    await this.processRefund(dealId, refundPercentage);
    
    // 3. Log action
    await prisma.adminAction.create({
      data: {
        type: 'FORCE_REFUND',
        dealId,
        adminId,
        reason,
        refundPercentage,
        timestamp: new Date()
      }
    });
    
    return { success: true };
  }

  // Freeze deal (investigation)
  async freezeDeal(dealId: string, adminId: string, reason: string) {
    await fabricAdapter.invoke({
      chaincode: 'marketplace-escrow',
      function: 'adminFreezeDeal',
      args: [dealId, adminId, reason]
    });
    
    await prisma.deal.update({
      where: { id: dealId },
      data: { status: 'FROZEN', frozenBy: adminId, frozenReason: reason }
    });
    
    return { success: true };
  }

  private async processRefund(dealId: string, percentage: number) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    const refundAmount = (deal.amount * percentage) / 100;
    
    await stripe.refunds.create({
      payment_intent: deal.paymentIntentId,
      amount: Math.round(refundAmount * 100),
      reason: 'requested_by_customer'
    });
  }

  private async processPartialRefund(dealId: string, refundPercentage: number) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    const refundAmount = (deal.amount * refundPercentage) / 100;
    const sellerAmount = deal.amount - refundAmount;
    
    // Refund to buyer
    await stripe.refunds.create({
      payment_intent: deal.paymentIntentId,
      amount: Math.round(refundAmount * 100)
    });
    
    // Pay seller
    await stripe.transfers.create({
      amount: Math.round(sellerAmount * 100),
      currency: 'usd',
      destination: deal.sellerStripeAccountId
    });
  }

  private async processPayoutToSeller(dealId: string) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    
    await stripe.transfers.create({
      amount: Math.round(deal.amount * 100),
      currency: 'usd',
      destination: deal.sellerStripeAccountId
    });
  }

  private async notifyParties(dealId: string, resolution: string) {
    // Send emails/notifications to buyer and seller
  }
}
```

### 3. Admin Dashboard UI

```typescript
// Admin Dispute Resolution Page

function DisputeResolutionPage() {
  const [disputes, setDisputes] = useState([]);
  
  return (
    <div>
      <h1>Disputed Deals</h1>
      
      {disputes.map(deal => (
        <div key={deal.id} className="dispute-card">
          <h3>Deal #{deal.id}</h3>
          
          <div className="parties">
            <div>Buyer: {deal.buyer.name}</div>
            <div>Seller: {deal.seller.name}</div>
            <div>Amount: ${deal.amount}</div>
          </div>
          
          <div className="dispute-details">
            <p><strong>Raised by:</strong> {deal.dispute.raisedBy}</p>
            <p><strong>Reason:</strong> {deal.dispute.reason}</p>
            <p><strong>Date:</strong> {new Date(deal.dispute.raisedAt).toLocaleString()}</p>
          </div>
          
          <div className="blockchain-history">
            <h4>Blockchain History</h4>
            {deal.blockchain.history.map((event, i) => (
              <div key={i}>
                {event.action} - {new Date(event.at).toLocaleString()}
              </div>
            ))}
          </div>
          
          <div className="admin-actions">
            <button onClick={() => resolveDispute(deal.id, 'REFUND_BUYER', 100)}>
              Full Refund to Buyer
            </button>
            
            <button onClick={() => resolveDispute(deal.id, 'RELEASE_SELLER', 0)}>
              Release to Seller
            </button>
            
            <button onClick={() => openPartialRefundModal(deal.id)}>
              Partial Refund (Custom %)
            </button>
            
            <button onClick={() => freezeDeal(deal.id)}>
              Freeze Deal (Investigation)
            </button>
          </div>
          
          <div className="verification">
            <a href={`/blockchain/tx/${deal.blockchain.txId}`} target="_blank">
              🔗 Verify on Blockchain
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
```

### Flow Diagram with Admin Controls

```
Normal Flow (Automatic):
1. Payment received → Contact shared
2. Service delivered → Both confirm
3. Smart contract auto-releases payment ✅

Dispute Flow (Manual):
1. Payment received → Contact shared
2. Service delivered → Buyer raises dispute ⚠️
3. Deal frozen → Admin reviews
4. Admin decides:
   ├─ Full refund to buyer
   ├─ Release to seller
   └─ Partial refund (e.g., 50/50 split)
5. Blockchain records admin decision
6. Payment processed accordingly ✅

Emergency Override:
1. Admin force release/refund
2. Blockchain records override with reason
3. Payment processed immediately
4. Audit trail preserved ✅
```

### Benefits of This Approach

✅ **Automated when possible** - Most deals complete without admin intervention  
✅ **Manual when needed** - Admins can resolve disputes  
✅ **Transparent** - All admin actions recorded on blockchain  
✅ **Accountable** - Can't hide admin overrides  
✅ **Flexible** - Handle edge cases and fraud  
✅ **Auditable** - Complete history of all decisions  
✅ **Trustworthy** - Suppliers see admin actions are logged immutably  

### Key Points

1. **Default is automatic** - Smart contract handles 90% of cases
2. **Admin can intervene** - For disputes, fraud, edge cases
3. **All actions logged** - Blockchain records every admin decision
4. **Transparent to parties** - Suppliers can verify admin actions
5. **Best of both worlds** - Automation + human judgment
