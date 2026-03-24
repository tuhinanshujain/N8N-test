export interface AccountsSummary {
  totalRevenue: number;
  totalVendorCost: number;
  totalOtherExpenses: number;
  grossProfit: number;
  outstandingFromClients: number;
  outstandingToSuppliers: number;
  currency: string;
}

export interface RevenueCostPoint {
  monthLabel: string;
  revenue: number;
  cost: number;
}

export interface TopDestinationProfit {
  destination: string;
  revenue: number;
  profit: number;
}

export interface RecentTransaction {
  id: string;
  date: string;
  type: "client-receipt" | "vendor-payment" | "expense";
  label: string;
  relatedName?: string;
  bookingId?: string;
  currency: string;
  amount: number;
}

export function useMockAccountsDashboardData() {
  const summary: AccountsSummary = {
    currency: "USD",
    totalRevenue: 125000,
    totalVendorCost: 86000,
    totalOtherExpenses: 12000,
    grossProfit: 27000,
    outstandingFromClients: 18000,
    outstandingToSuppliers: 9000,
  };

  const trend: RevenueCostPoint[] = [
    { monthLabel: "Jan 2025", revenue: 18000, cost: 14500 },
    { monthLabel: "Feb 2025", revenue: 22000, cost: 17000 },
    { monthLabel: "Mar 2025", revenue: 26000, cost: 19000 },
    { monthLabel: "Apr 2025", revenue: 23000, cost: 16500 },
    { monthLabel: "May 2025", revenue: 19000, cost: 15000 },
    { monthLabel: "Jun 2025", revenue: 17000, cost: 14000 },
  ];

  const topDestinations: TopDestinationProfit[] = [
    { destination: "Bali, Indonesia", revenue: 32000, profit: 8000 },
    { destination: "Dubai, UAE", revenue: 28000, profit: 6500 },
    { destination: "Europe Multi-City", revenue: 41000, profit: 9500 },
  ];

  const recentTransactions: RecentTransaction[] = [
    {
      id: "TX-001",
      date: "2025-06-20",
      type: "client-receipt",
      label: "Payment from John Doe",
      relatedName: "John Doe",
      bookingId: "BK-2025-0012",
      currency: "USD",
      amount: 3200,
    },
    {
      id: "TX-002",
      date: "2025-06-19",
      type: "vendor-payment",
      label: "Payment to Bali DMC",
      relatedName: "Bali DMC",
      bookingId: "BK-2025-0009",
      currency: "USD",
      amount: 2100,
    },
    {
      id: "TX-003",
      date: "2025-06-18",
      type: "expense",
      label: "Zoom subscription",
      relatedName: "Zoom",
      currency: "USD",
      amount: 49,
    },
  ];

  return { summary, trend, topDestinations, recentTransactions };
}
