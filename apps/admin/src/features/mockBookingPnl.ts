export interface BookingPnlRow {
  bookingId: string;
  clientName: string;
  destination: string;
  startDate: string;
  endDate: string;
  salesOwner: string;
  opsOwner: string;
  status: "upcoming" | "completed" | "cancelled";
  revenue: number;
  vendorCost: number;
  miscExpense: number;
}

export function useMockBookingPnl(): BookingPnlRow[] {
  return [
    {
      bookingId: "BK-2025-0012",
      clientName: "John Doe",
      destination: "Bali",
      startDate: "2025-04-02",
      endDate: "2025-04-08",
      salesOwner: "Akshay",
      opsOwner: "Rahul",
      status: "upcoming",
      revenue: 7200,
      vendorCost: 5200,
      miscExpense: 300,
    },
    {
      bookingId: "BK-2025-0009",
      clientName: "Acme Corp",
      destination: "Dubai",
      startDate: "2025-03-12",
      endDate: "2025-03-17",
      salesOwner: "Neha",
      opsOwner: "Aparna",
      status: "completed",
      revenue: 18500,
      vendorCost: 14600,
      miscExpense: 0,
    },
    {
      bookingId: "BK-2025-0003",
      clientName: "Priya Sharma",
      destination: "Singapore",
      startDate: "2025-05-20",
      endDate: "2025-05-25",
      salesOwner: "Akshay",
      opsOwner: "Rahul",
      status: "upcoming",
      revenue: 9800,
      vendorCost: 7000,
      miscExpense: 200,
    },
  ];
}
