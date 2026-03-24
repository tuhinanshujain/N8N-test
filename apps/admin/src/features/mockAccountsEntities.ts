export interface MockClientOption {
  id: string;
  name: string;
}

export interface MockSupplierOption {
  id: string;
  name: string;
}

export interface MockBookingOption {
  id: string;
  label: string; // e.g. "BK-2025-0012 • Bali – John Doe"
  clientId?: string;
  supplierIds?: string[];
}

export function useMockClients(): MockClientOption[] {
  return [
    { id: "cl-001", name: "John Doe" },
    { id: "cl-002", name: "Acme Corp (Corporate)" },
    { id: "cl-003", name: "Priya Sharma" },
  ];
}

export function useMockSuppliers(): MockSupplierOption[] {
  return [
    { id: "sup-001", name: "Bali DMC" },
    { id: "sup-002", name: "Hilton Dubai" },
    { id: "sup-003", name: "Emirates Airlines" },
  ];
}

export function useMockBookingsOptions(): MockBookingOption[] {
  return [
    {
      id: "BK-2025-0012",
      label: "BK-2025-0012 • Bali – John Doe",
      clientId: "cl-001",
      supplierIds: ["sup-001"],
    },
    {
      id: "BK-2025-0009",
      label: "BK-2025-0009 • Dubai – Acme Corp",
      clientId: "cl-002",
      supplierIds: ["sup-002", "sup-003"],
    },
  ];
}
