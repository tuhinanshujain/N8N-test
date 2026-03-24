export interface SupplierLedgerEntry {
  id: string;
  date: string;
  type: "invoice" | "payment" | "adjustment";
  bookingId?: string;
  description: string;
  debit: number;
  credit: number;
}

export interface SupplierLedgerDetail {
  supplierId: string;
  supplierName: string;
  supplierType: "hotel" | "airline" | "dmc" | "transport" | "other";
  email?: string;
  phone?: string;
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  entries: SupplierLedgerEntry[];
}

export function getMockSupplierLedgerDetail(
  supplierId: string
): SupplierLedgerDetail {
  return {
    supplierId,
    supplierName:
      supplierId === "sup-001"
        ? "Bali DMC"
        : supplierId === "sup-002"
        ? "Hilton Dubai"
        : "Unknown Supplier",
    supplierType: supplierId === "sup-002" ? "hotel" : "dmc",
    email: "accounts@balidmc.com",
    phone: "+62 812-345-6789",
    totalInvoiced: 23000,
    totalPaid: 18000,
    outstanding: 5000,
    entries: [
      {
        id: "TX-SUP-001",
        date: "2025-06-01",
        type: "invoice",
        bookingId: "BK-2025-0012",
        description: "Invoice #INV-1001 for Bali Package",
        debit: 8000,
        credit: 0,
      },
      {
        id: "TX-SUP-002",
        date: "2025-06-05",
        type: "payment",
        bookingId: "BK-2025-0012",
        description: "Payment via bank transfer",
        debit: 0,
        credit: 5000,
      },
      {
        id: "TX-SUP-003",
        date: "2025-06-10",
        type: "invoice",
        bookingId: "BK-2025-0009",
        description: "Invoice #INV-1002 for Dubai Package",
        debit: 15000,
        credit: 0,
      },
      {
        id: "TX-SUP-004",
        date: "2025-06-15",
        type: "payment",
        bookingId: "BK-2025-0009",
        description: "Part payment",
        debit: 0,
        credit: 8000,
      },
    ],
  };
}
