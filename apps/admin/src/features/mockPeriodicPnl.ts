export type PnlGroupBy = "destination" | "channel" | "product";

export interface PeriodicPnlPoint {
  label: string;
  revenue: number;
  cost: number;
  profit: number;
}

export interface PnlBreakdownRow {
  key: string;
  label: string;
  revenue: number;
  cost: number;
  profit: number;
}

export interface PeriodicPnlData {
  currency: string;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  points: PeriodicPnlPoint[];
  breakdown: {
    byDestination: PnlBreakdownRow[];
    byChannel: PnlBreakdownRow[];
    byProduct: PnlBreakdownRow[];
  };
}

export function useMockPeriodicPnl(): PeriodicPnlData {
  return {
    currency: "USD",
    totalRevenue: 128000,
    totalCost: 98000,
    totalProfit: 30000,
    points: [
      { label: "Jan 2025", revenue: 18000, cost: 14500, profit: 3500 },
      { label: "Feb 2025", revenue: 22000, cost: 17000, profit: 5000 },
      { label: "Mar 2025", revenue: 26000, cost: 19000, profit: 7000 },
      { label: "Apr 2025", revenue: 23000, cost: 17500, profit: 5500 },
      { label: "May 2025", revenue: 19000, cost: 15000, profit: 4000 },
      { label: "Jun 2025", revenue: 20000, cost: 15000, profit: 5000 },
    ],
    breakdown: {
      byDestination: [
        { key: "bali", label: "Bali", revenue: 38000, cost: 29000, profit: 9000 },
        { key: "dubai", label: "Dubai", revenue: 32000, cost: 24500, profit: 7500 },
        {
          key: "europe",
          label: "Europe multi-city",
          revenue: 58000,
          cost: 44500,
          profit: 13500,
        },
      ],
      byChannel: [
        { key: "direct", label: "Direct", revenue: 52000, cost: 39000, profit: 13000 },
        { key: "b2b", label: "B2B agents", revenue: 46000, cost: 36000, profit: 10000 },
        { key: "ota", label: "OTA", revenue: 30000, cost: 23000, profit: 7000 },
      ],
      byProduct: [
        {
          key: "package",
          label: "Full packages",
          revenue: 90000,
          cost: 68000,
          profit: 22000,
        },
        {
          key: "hotel-only",
          label: "Hotel only",
          revenue: 20000,
          cost: 16000,
          profit: 4000,
        },
        {
          key: "flight-only",
          label: "Flight only",
          revenue: 18000,
          cost: 14000,
          profit: 4000,
        },
      ],
    },
  };
}
