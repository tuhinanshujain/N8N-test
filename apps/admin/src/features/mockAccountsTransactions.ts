export type TransactionType =
  | "client-receipt"
  | "vendor-payment"
  | "expense"
  | "adjustment";

export type TransactionMode = "bank-transfer" | "cash" | "card" | "upi" | "other";

export interface AccountsTransaction {
  id: string;
  date: string;
  type: TransactionType;
  clientId?: string;
  clientName?: string;
  supplierId?: string;
  supplierName?: string;
  bookingId?: string;
  label: string;
  currency: string;
  amount: number;
  mode: TransactionMode;
  reference?: string;
  note?: string;
}

export function useMockAccountsTransactions(): AccountsTransaction[] {
  return [
    {
      id: "TX-2025-0001",
      date: "2025-06-21T10:30:00Z",
      type: "client-receipt",
      clientId: "CL-1001",
      clientName: "Farhan Rangrez",
      bookingId: "BK-2025-001",
      label: "Payment from Farhan Rangrez",
      currency: "USD",
      amount: 3200,
      mode: "bank-transfer",
      reference: "UTR-88321",
    },
    {
      id: "TX-2025-0002",
      date: "2025-06-20T14:00:00Z",
      type: "vendor-payment",
      supplierId: "SUP-DMC-001",
      supplierName: "Bali DMC Partners",
      bookingId: "BK-2025-001",
      label: "Payment to Bali DMC",
      currency: "USD",
      amount: 2100,
      mode: "bank-transfer",
      reference: "BT-112233",
    },
    {
      id: "TX-2025-0003",
      date: "2025-06-19T09:00:00Z",
      type: "expense",
      label: "Zoom subscription",
      currency: "USD",
      amount: 49,
      mode: "card",
      reference: "CARD-9001",
    },
    {
      id: "TX-2025-0004",
      date: "2025-06-18T12:30:00Z",
      type: "client-receipt",
      clientId: "CL-1002",
      clientName: "Haruka Watanabe",
      bookingId: "BK-2025-002",
      label: "Advance from Haruka",
      currency: "USD",
      amount: 1800,
      mode: "upi",
      reference: "UPI-ADV-2233",
    },
    {
      id: "TX-2025-0005",
      date: "2025-06-17T16:00:00Z",
      type: "vendor-payment",
      supplierId: "SUP-HOTEL-88",
      supplierName: "Sunrise Beach Resort Bali",
      bookingId: "BK-2025-002",
      label: "Hotel advance payment",
      currency: "USD",
      amount: 900,
      mode: "card",
      reference: "CARD-HTL-7788",
    },
    {
      id: "TX-2025-0006",
      date: "2025-06-16T11:15:00Z",
      type: "adjustment",
      label: "FX adjustment",
      currency: "USD",
      amount: -120,
      mode: "other",
      note: "FX loss",
    },
    {
      id: "TX-2025-0007",
      date: "2025-06-15T09:45:00Z",
      type: "client-receipt",
      clientId: "CL-1003",
      clientName: "Ahmed Khan",
      bookingId: "BK-2025-003",
      label: "Receipt from Ahmed",
      currency: "USD",
      amount: 2500,
      mode: "cash",
    },
    {
      id: "TX-2025-0008",
      date: "2025-06-14T15:00:00Z",
      type: "vendor-payment",
      supplierId: "SUP-TRANS-11",
      supplierName: "Island Transfers Co.",
      bookingId: "BK-2025-003",
      label: "Transfer vendor payment",
      currency: "USD",
      amount: 400,
      mode: "bank-transfer",
    },
    {
      id: "TX-2025-0009",
      date: "2025-06-13T13:00:00Z",
      type: "expense",
      label: "Team lunch",
      currency: "USD",
      amount: 120,
      mode: "cash",
    },
    {
      id: "TX-2025-0010",
      date: "2025-06-12T10:10:00Z",
      type: "client-receipt",
      clientId: "CL-1004",
      clientName: "Patel Family",
      bookingId: "BK-2025-004",
      label: "Final receipt from Patel Family",
      currency: "USD",
      amount: 5200,
      mode: "bank-transfer",
      reference: "UTR-PTL-5566",
    },
    {
      id: "TX-2025-0011",
      date: "2025-06-11T09:35:00Z",
      type: "vendor-payment",
      supplierId: "SUP-REST-21",
      supplierName: "Local Eats Restaurant Group",
      bookingId: "BK-2025-004",
      label: "Restaurant advance",
      currency: "USD",
      amount: 300,
      mode: "upi",
    },
    {
      id: "TX-2025-0012",
      date: "2025-06-10T18:05:00Z",
      type: "client-receipt",
      clientId: "CL-1005",
      clientName: "Sarah Johnson",
      bookingId: "BK-2025-005",
      label: "Receipt from Sarah",
      currency: "USD",
      amount: 1250,
      mode: "bank-transfer",
    },
    {
      id: "TX-2025-0013",
      date: "2025-06-09T08:45:00Z",
      type: "vendor-payment",
      supplierId: "SUP-AIR-55",
      supplierName: "Garuda Indonesia",
      bookingId: "BK-2025-005",
      label: "Flight ticket payment",
      currency: "USD",
      amount: 850,
      mode: "card",
      reference: "CARD-AIR-9900",
    },
    {
      id: "TX-2025-0014",
      date: "2025-06-08T12:20:00Z",
      type: "expense",
      label: "Office supplies",
      currency: "USD",
      amount: 76,
      mode: "card",
    },
    {
      id: "TX-2025-0015",
      date: "2025-06-07T17:00:00Z",
      type: "adjustment",
      label: "Round-off adjustment",
      currency: "USD",
      amount: 25,
      mode: "other",
    },
  ];
}
