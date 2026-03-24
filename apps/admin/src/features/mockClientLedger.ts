export interface ClientLedgerRow {
  clientId: string;
  clientName: string;
  totalInvoiced: number;
  totalReceived: number;
  outstanding: number;
  bookingCount: number;
}

export function useMockClientLedger(): ClientLedgerRow[] {
  return [
    {
      clientId: "cl-001",
      clientName: "John Doe",
      totalInvoiced: 7200,
      totalReceived: 5200,
      outstanding: 2000,
      bookingCount: 3,
    },
    {
      clientId: "cl-002",
      clientName: "Acme Corp (Corporate)",
      totalInvoiced: 18500,
      totalReceived: 18500,
      outstanding: 0,
      bookingCount: 5,
    },
    {
      clientId: "cl-003",
      clientName: "Priya Sharma",
      totalInvoiced: 9800,
      totalReceived: 4000,
      outstanding: 5800,
      bookingCount: 2,
    },
  ];
}
