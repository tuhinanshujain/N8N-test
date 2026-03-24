import React, { useEffect, useMemo, useState } from "react";

export interface CreateInvoiceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  prefillBookingId?: string;
}

type LineItem = {
  description: string;
  amount: number;
  type: "Flight" | "Hotel" | "Package" | "Visa" | "Service Fee" | "Other";
};

const MOCK_BOOKING_SOURCE = {
  id: "BKG-9821",
  clientName: "Rahul Sharma",
  destination: "Dubai Family Trip",
  travelDate: "2025-01-10",
  items: [
    { description: "Flight: DEL-DXB (Indigo)", amount: 45000, type: "Flight" as const },
    { description: "Hotel: Atlantis The Palm (3 Nights)", amount: 85000, type: "Hotel" as const },
    { description: "Visa Fees (4 Pax)", amount: 12000, type: "Visa" as const },
  ],
};

const defaultItems: LineItem[] = [
  {
    description: "Service fee",
    amount: 0,
    type: "Service Fee",
  },
];

const formatDate = (date: Date) => date.toISOString().split("T")[0];

const today = new Date();
const plus7 = new Date(today);
plus7.setDate(today.getDate() + 7);

const CreateInvoiceDrawer: React.FC<CreateInvoiceDrawerProps> = ({ isOpen, onClose, prefillBookingId }) => {
  const [clientName, setClientName] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [issueDate, setIssueDate] = useState(formatDate(today));
  const [dueDate, setDueDate] = useState(formatDate(plus7));
  const [items, setItems] = useState<LineItem[]>(defaultItems);
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(5);

  useEffect(() => {
    if (prefillBookingId) {
      handleImport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillBookingId]);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0), [items]);
  const taxAmount = useMemo(() => (subtotal - discount) * (taxPercent / 100), [subtotal, discount, taxPercent]);
  const grandTotal = useMemo(() => Math.max(subtotal - discount + taxAmount, 0), [subtotal, discount, taxAmount]);

  const handleImport = () => {
    setClientName(MOCK_BOOKING_SOURCE.clientName);
    setBookingRef(MOCK_BOOKING_SOURCE.id);
    setItems(MOCK_BOOKING_SOURCE.items);
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, { description: "New line item", amount: 0, type: "Service Fee" }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
      <div className="h-full w-full max-w-4xl overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">New Invoice</p>
            <p className="text-xs text-muted-foreground">Create a generic invoice or import from a booking.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleImport}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Import from booking
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>

        {/* Client and meta */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-700">Client name</label>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
              placeholder="Client name"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-700">Booking reference</label>
            <input
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
              placeholder="BKG-XXXX"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-700">Invoice date</label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-700">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
            />
          </div>
        </div>

        {/* Line items */}
        <div className="mt-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <p className="text-sm font-semibold text-slate-800">Line items</p>
            <button
              type="button"
              onClick={handleAddItem}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Add line item
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-slate-50 text-[12px] text-slate-600">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Item / Description</th>
                  <th className="px-3 py-2 text-left font-semibold">Type</th>
                  <th className="px-3 py-2 text-left font-semibold">Amount</th>
                  <th className="px-3 py-2 text-left font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-t border-slate-100">
                    <td className="px-3 py-2">
                      <input
                        value={item.description}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it, i) => (i === index ? { ...it, description: e.target.value } : it))
                          )
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={item.type}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it, i) => (i === index ? { ...it, type: e.target.value as LineItem["type"] } : it))
                          )
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
                      >
                        <option value="Flight">Flight</option>
                        <option value="Hotel">Hotel</option>
                        <option value="Package">Package</option>
                        <option value="Visa">Visa</option>
                        <option value="Service Fee">Service Fee</option>
                        <option value="Other">Other</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={item.amount}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it, i) => (i === index ? { ...it, amount: Number(e.target.value) } : it))
                          )
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 flex flex-col items-end gap-2">
          <div className="flex w-full flex-col gap-1 text-sm text-slate-800 md:w-1/2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Subtotal</span>
              <span className="font-semibold">USD {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Discount</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="h-9 w-32 rounded-lg border border-slate-200 px-2 text-sm text-right focus:outline-none focus:ring-1 focus:ring-slate-300"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Tax (%)</span>
              <input
                type="number"
                value={taxPercent}
                onChange={(e) => setTaxPercent(Number(e.target.value))}
                className="h-9 w-20 rounded-lg border border-slate-200 px-2 text-sm text-right focus:outline-none focus:ring-1 focus:ring-slate-300"
              />
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="text-xs font-semibold text-slate-800">Grand Total</span>
              <span className="text-lg font-bold text-[#FF6A1A]">USD {grandTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => {
                // stub save as draft
                onClose();
              }}
            >
              Save as draft
            </button>
          </div>
          <button
            type="button"
            className="rounded-lg bg-[#FF6A1A] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-orange-700"
            onClick={() => {
              // stub submit
              onClose();
            }}
          >
            Generate invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateInvoiceDrawer;
