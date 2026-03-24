export interface CashBankAccount {
  id: string;
  name: string;
  type: "bank" | "cash" | "gateway";
  currency: string;
  opening: number;
  credits: number;
  debits: number;
  closing: number;
}

export function useMockCashBankAccounts(): CashBankAccount[] {
  return [
    {
      id: "acc-001",
      name: "HDFC Current A/C",
      type: "bank",
      currency: "INR",
      opening: 250000,
      credits: 180000,
      debits: 140000,
      closing: 290000,
    },
    {
      id: "acc-002",
      name: "ICICI Travel Ops A/C",
      type: "bank",
      currency: "INR",
      opening: 120000,
      credits: 90000,
      debits: 45000,
      closing: 165000,
    },
    {
      id: "acc-003",
      name: "Cash / Petty Cash",
      type: "cash",
      currency: "INR",
      opening: 20000,
      credits: 6000,
      debits: 9000,
      closing: 17000,
    },
    {
      id: "acc-004",
      name: "Razorpay Wallet",
      type: "gateway",
      currency: "INR",
      opening: 50000,
      credits: 85000,
      debits: 70000,
      closing: 65000,
    },
  ];
}
