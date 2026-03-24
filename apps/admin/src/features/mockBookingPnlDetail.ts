export interface BookingInvoice {
  id: string;
  date: string;
  description: string;
  amount: number;
}

export interface VendorCostRow {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string;
  description: string;
  amount: number;
}

export interface MiscExpenseRow {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
}

export interface BookingPnlDetail {
  bookingId: string;
  clientName: string;
  destination: string;
  startDate: string;
  endDate: string;
  revenue: number;
  vendorCost: number;
  miscExpense: number;
  clientInvoices: BookingInvoice[];
  vendorInvoices: VendorCostRow[];
  expenses: MiscExpenseRow[];
}

export function getMockBookingPnlDetail(bookingId: string): BookingPnlDetail {
  return {
    bookingId,
    clientName: "John Doe",
    destination: "Bali",
    startDate: "2025-04-02",
    endDate: "2025-04-08",
    revenue: 7200,
    vendorCost: 5200,
    miscExpense: 300,
    clientInvoices: [
      {
        id: "INV-101",
        date: "2025-03-20",
        description: "Package invoice",
        amount: 7200,
      },
    ],
    vendorInvoices: [
      {
        id: "SUP-INV-1",
        supplierId: "sup-001",
        supplierName: "Bali DMC",
        date: "2025-04-01",
        description: "Ground handling & tours",
        amount: 3500,
      },
      {
        id: "SUP-INV-2",
        supplierId: "sup-002",
        supplierName: "Hilton Bali",
        date: "2025-04-02",
        description: "Hotel accommodation",
        amount: 1700,
      },
    ],
    expenses: [
      {
        id: "EXP-1",
        date: "2025-03-18",
        category: "Ops",
        description: "Local SIM card + misc ops",
        amount: 80,
      },
      {
        id: "EXP-2",
        date: "2025-03-25",
        category: "Service charge",
        description: "Agent service fee",
        amount: 220,
      },
    ],
  };
}
