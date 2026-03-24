export interface ClientLedgerEntry {
  id: string;
  date: string;
  type: "invoice" | "payment" | "adjustment";
  bookingId?: string;
  description: string;
  debit: number;
  credit: number;
}

export interface ClientLedgerDetail {
  clientId: string;
  clientName: string;
  email?: string;
  phone?: string;
  totalInvoiced: number;
  totalReceived: number;
  outstanding: number;
  entries: ClientLedgerEntry[];
}

export function getMockClientLedgerDetail(clientId: string): ClientLedgerDetail {
  return {
    clientId,
    clientName: clientId === "cl-001" ? "John Doe" : "Unknown Client",
    email: "john@example.com",
    phone: "+1 555-234-789",
    totalInvoiced: 7200,
    totalReceived: 5200,
    outstanding: 2000,
    entries: [
      {
        id: "TX-001",
        date: "2025-06-01",
        type: "invoice",
        bookingId: "BK-2025-0012",
        description: "Invoice for Bali Package",
        debit: 3200,
        credit: 0,
      },
      {
        id: "TX-002",
        date: "2025-06-04",
        type: "payment",
        bookingId: "BK-2025-0012",
        description: "Payment received via bank transfer",
        debit: 0,
        credit: 1500,
      },
      {
        id: "TX-003",
        date: "2025-06-10",
        type: "invoice",
        bookingId: "BK-2025-0008",
        description: "Invoice for Dubai Trip",
        debit: 4000,
        credit: 0,
      },
      {
        id: "TX-004",
        date: "2025-06-13",
        type: "payment",
        bookingId: "BK-2025-0008",
        description: "Payment received",
        debit: 0,
        credit: 1300,
      },
    ],
  };
}
