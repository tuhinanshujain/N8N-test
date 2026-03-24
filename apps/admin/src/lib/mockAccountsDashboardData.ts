export interface DashboardKpi {
  id: string;
  title: string;
  emoji: string;
  value: string;
  trend: string;
  sparkline: number[];
  link: string;
  caption: string;
  gradient: string;
}

export interface RevenueCostPoint {
  label: string;
  revenue: number;
  cost: number;
}

export interface DestinationProfit {
  emoji: string;
  destination: string;
  revenue: number;
  profit: number;
  margin: number;
}

export interface AlertItem {
  icon: string;
  title: string;
  value: string;
  link: string;
}

export interface TimelineTx {
  id: string;
  icon: string;
  label: string;
  amount: string;
  bookingId?: string;
  timestamp: string;
  tone: "positive" | "negative" | "neutral";
}

export function useMockAccountsDashboardData() {
  const kpis: DashboardKpi[] = [
    {
      id: "revenue",
      title: "Total revenue",
      emoji: "💰",
      value: "USD 125,000",
      trend: "+12.2% vs last period",
      sparkline: [20000, 24000, 22000, 26000, 28000, 31000],
      link: "/accounts/booking-pnl",
      caption: "Selected period",
      gradient: "from-emerald-50 to-emerald-100",
    },
    {
      id: "vendor",
      title: "Vendor cost",
      emoji: "🧾",
      value: "USD 86,000",
      trend: "+5.4%",
      sparkline: [15000, 14000, 15500, 16000, 17000, 18500],
      link: "/accounts/supplier-ledger",
      caption: "Total vendor invoices",
      gradient: "from-slate-50 to-slate-100",
    },
    {
      id: "profit",
      title: "Gross profit",
      emoji: "📈",
      value: "USD 27,000",
      trend: "+8.1%",
      sparkline: [5000, 6000, 5500, 6500, 7200, 8200],
      link: "/accounts/pnl",
      caption: "Revenue minus cost",
      gradient: "from-blue-50 to-blue-100",
    },
    {
      id: "expenses",
      title: "Other expenses",
      emoji: "💳",
      value: "USD 12,000",
      trend: "+2.3%",
      sparkline: [1500, 1800, 2000, 1900, 2200, 2600],
      link: "/accounts/transactions",
      caption: "Ops, tools, fees",
      gradient: "from-orange-50 to-orange-100",
    },
    {
      id: "receivables",
      title: "Receivables (clients)",
      emoji: "🧍‍♂️",
      value: "USD 18,000",
      trend: "5 clients overdue",
      sparkline: [2500, 2800, 2600, 3000, 3200, 3400],
      link: "/accounts/client-ledger",
      caption: "Outstanding from clients",
      gradient: "from-yellow-50 to-yellow-100",
    },
    {
      id: "payables",
      title: "Payables (suppliers)",
      emoji: "🏦",
      value: "USD 9,000",
      trend: "3 suppliers overdue",
      sparkline: [1200, 1300, 1400, 1600, 1700, 1900],
      link: "/accounts/supplier-ledger",
      caption: "Outstanding to vendors",
      gradient: "from-rose-50 to-rose-100",
    },
  ];

  const revenueCost: RevenueCostPoint[] = [
    { label: "Jan", revenue: 18000, cost: 14500 },
    { label: "Feb", revenue: 22000, cost: 17000 },
    { label: "Mar", revenue: 26000, cost: 19000 },
    { label: "Apr", revenue: 23000, cost: 17500 },
    { label: "May", revenue: 19000, cost: 15000 },
    { label: "Jun", revenue: 20000, cost: 15000 },
  ];

  const destinations: DestinationProfit[] = [
    { emoji: "🌴", destination: "Bali, Indonesia", revenue: 32000, profit: 8000, margin: 0.25 },
    { emoji: "🕌", destination: "Dubai, UAE", revenue: 28000, profit: 6500, margin: 0.23 },
    { emoji: "🗼", destination: "Paris, France", revenue: 21000, profit: 5200, margin: 0.25 },
    { emoji: "🦁", destination: "Singapore", revenue: 22000, profit: 5200, margin: 0.24 },
  ];

  const alerts: AlertItem[] = [
    {
      icon: "🔔",
      title: "High vendor exposure",
      value: "Bali DMC • USD 4,500 unpaid",
      link: "/accounts/supplier-ledger?filter=overdue",
    },
    {
      icon: "🔔",
      title: "Client overdue",
      value: "Tokyo Corporate • USD 2,200",
      link: "/accounts/client-ledger?filter=overdue",
    },
    {
      icon: "🔔",
      title: "Profit dropped 8% MoM",
      value: "Review pricing and costs",
      link: "/accounts/pnl",
    },
  ];

  const timeline: TimelineTx[] = [
    {
      id: "tx-1",
      icon: "🟢",
      label: "Payment received — John Doe",
      amount: "USD 3,200",
      bookingId: "BK-2025-0122",
      timestamp: "Today, 10:20 AM",
      tone: "positive",
    },
    {
      id: "tx-2",
      icon: "🟠",
      label: "Vendor payout — Bali DMC",
      amount: "USD 2,100",
      bookingId: "BK-2025-0009",
      timestamp: "Today, 9:05 AM",
      tone: "neutral",
    },
    {
      id: "tx-3",
      icon: "🔴",
      label: "Expense — SaaS tools",
      amount: "USD 149",
      bookingId: undefined,
      timestamp: "Yesterday, 6:40 PM",
      tone: "negative",
    },
  ];

  return { kpis, revenueCost, destinations, alerts, timeline };
}
