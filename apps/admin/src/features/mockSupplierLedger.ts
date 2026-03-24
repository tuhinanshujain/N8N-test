export type SupplierType = "hotel" | "airline" | "dmc" | "transport" | "other";

export interface SupplierLedgerRow {
  supplierId: string;
  supplierName: string;
  supplierType: SupplierType;
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  bookingCount: number;
}

export function useMockSupplierLedger(): SupplierLedgerRow[] {
  return [
    {
      supplierId: "sup-001",
      supplierName: "Bali DMC",
      supplierType: "dmc",
      totalInvoiced: 23000,
      totalPaid: 18000,
      outstanding: 5000,
      bookingCount: 7,
    },
    {
      supplierId: "sup-002",
      supplierName: "Hilton Dubai",
      supplierType: "hotel",
      totalInvoiced: 14500,
      totalPaid: 14500,
      outstanding: 0,
      bookingCount: 5,
    },
    {
      supplierId: "sup-003",
      supplierName: "Emirates Airlines",
      supplierType: "airline",
      totalInvoiced: 32000,
      totalPaid: 27000,
      outstanding: 5000,
      bookingCount: 9,
    },
  ];
}
