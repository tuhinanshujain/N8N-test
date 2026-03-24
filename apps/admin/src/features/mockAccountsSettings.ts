export type CategoryType = "income" | "expense" | "other";

export interface AccountsCategory {
  id: string;
  name: string;
  code?: string;
  type: CategoryType;
  isDefault?: boolean;
}

export interface PaymentMode {
  id: string;
  label: string;
  code?: string;
  isActive: boolean;
  showInClientPortal?: boolean;
}

export interface ChartAccount {
  id: string;
  code: string;
  name: string;
  type: "asset" | "liability" | "income" | "expense" | "equity";
  isSystem?: boolean;
}

export function getInitialMockCategories(): AccountsCategory[] {
  return [
    { id: "cat-1", name: "Package revenue", code: "INC-PKG", type: "income", isDefault: true },
    { id: "cat-2", name: "Service fee", code: "INC-SVC", type: "income" },
    { id: "cat-3", name: "Vendor payment", code: "EXP-VEND", type: "expense", isDefault: true },
    { id: "cat-4", name: "Marketing & ads", code: "EXP-MKT", type: "expense" },
    { id: "cat-5", name: "Software & tools", code: "EXP-SW", type: "expense" },
  ];
}

export function getInitialMockPaymentModes(): PaymentMode[] {
  return [
    { id: "pm-1", label: "Bank transfer", code: "BANK", isActive: true, showInClientPortal: true },
    { id: "pm-2", label: "UPI / QR", code: "UPI", isActive: true, showInClientPortal: true },
    { id: "pm-3", label: "Cash", code: "CASH", isActive: true, showInClientPortal: false },
    { id: "pm-4", label: "Credit card (POS)", code: "CARD", isActive: true, showInClientPortal: false },
  ];
}

export function getInitialMockChartOfAccounts(): ChartAccount[] {
  return [
    { id: "coa-1", code: "1001", name: "Cash", type: "asset", isSystem: true },
    { id: "coa-2", code: "1002", name: "Bank accounts", type: "asset", isSystem: true },
    { id: "coa-3", code: "2001", name: "Client advances", type: "liability", isSystem: true },
    { id: "coa-4", code: "3001", name: "Package revenue", type: "income", isSystem: true },
    { id: "coa-5", code: "4001", name: "Vendor expense", type: "expense", isSystem: true },
    { id: "coa-6", code: "4002", name: "Marketing expense", type: "expense" },
  ];
}
