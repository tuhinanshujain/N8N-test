import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import {
  useMockBookingsOptions,
  useMockClients,
  useMockSuppliers,
  MockBookingOption,
  MockClientOption,
  MockSupplierOption,
} from "../../mockAccountsEntities";

type TxKind = "client-receipt" | "vendor-payment" | "expense";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

interface TxTypeCardProps {
  selected: boolean;
  onClick: () => void;
  emoji: string;
  title: string;
  description: string;
}

const TxTypeCard: React.FC<TxTypeCardProps> = ({
  selected,
  onClick,
  emoji,
  title,
  description,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={classNames(
      "w-full rounded-xl border px-3 py-2 text-left flex gap-2 items-start transition-colors",
      selected ? "border-primary bg-primary/5" : "border-slate-200 hover:bg-slate-50"
    )}
  >
    <div className="mt-[2px] text-lg">{emoji}</div>
    <div>
      <p className="text-[11px] font-medium">{title}</p>
      <p className="text-[10px] text-muted-foreground">{description}</p>
    </div>
  </button>
);

export const AccountsNewTransactionPage: React.FC = () => {
  const router = useNavigate();
  const clients = useMockClients();
  const suppliers = useMockSuppliers();
  const bookings = useMockBookingsOptions();

  const [txKind, setTxKind] = useState<TxKind>("client-receipt");

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Record new transaction
          </h1>
          <p className="text-xs text-muted-foreground">
            Capture client payments, vendor payments or general expenses in one
            place.
          </p>
        </div>
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts/transactions")}
        >
          ← Back to transactions
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 text-xs mb-4">
        <p className="text-[11px] font-medium mb-2">Select transaction type</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <TxTypeCard
            selected={txKind === "client-receipt"}
            onClick={() => setTxKind("client-receipt")}
            emoji="⬆️"
            title="Receive payment from client"
            description="Record money received against bookings."
          />
          <TxTypeCard
            selected={txKind === "vendor-payment"}
            onClick={() => setTxKind("vendor-payment")}
            emoji="⬇️"
            title="Pay vendor / supplier"
            description="Record payments to hotels, DMCs, airlines, etc."
          />
          <TxTypeCard
            selected={txKind === "expense"}
            onClick={() => setTxKind("expense")}
            emoji="💸"
            title="Record general expense"
            description="Log overheads and ops expenses."
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 mb-8">
        {txKind === "client-receipt" && (
          <ClientReceiptForm
            clients={clients}
            bookings={bookings}
            onCancel={() => router("/admin/accounts/transactions")}
          />
        )}
        {txKind === "vendor-payment" && (
          <VendorPaymentForm
            suppliers={suppliers}
            bookings={bookings}
            onCancel={() => router("/admin/accounts/transactions")}
          />
        )}
        {txKind === "expense" && (
          <GeneralExpenseForm
            bookings={bookings}
            onCancel={() => router("/admin/accounts/transactions")}
          />
        )}
      </div>
    </div>
  );
};

/* Client receipt form */
interface ClientReceiptFormProps {
  clients: MockClientOption[];
  bookings: MockBookingOption[];
  onCancel: () => void;
}

const ClientReceiptForm: React.FC<ClientReceiptFormProps> = ({
  clients,
  bookings,
  onCancel,
}) => {
  const [clientId, setClientId] = useState("");
  const [bookingIds, setBookingIds] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState<
    "bank-transfer" | "cash" | "card" | "upi" | "other"
  >("bank-transfer");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      className="space-y-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        const payload = {
          kind: "client-receipt" as const,
          clientId,
          bookingIds,
          amount: parseFloat(amount || "0"),
          currency,
          date,
          mode,
          reference,
          note,
        };
        console.log("MOCK SAVE CLIENT RECEIPT", payload);
        alert("Mock: client payment recorded.");
        onCancel();
      }}
    >
      <div className="mb-1">
        <p className="text-[11px] font-medium flex items-center gap-1">
          ⬆️ Receive payment from client
        </p>
        <p className="text-[10px] text-muted-foreground">
          Allocate received amount against one or more bookings for a client.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Client</label>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium">
            Linked bookings (optional)
          </label>
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2 py-1.5 max-h-28 overflow-y-auto">
            {bookings.map((b) => {
              const checked = bookingIds.includes(b.id);
              return (
                <label
                  key={b.id}
                  className="flex items-center gap-2 text-[10px] py-[2px]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setBookingIds((prev) =>
                        checked
                          ? prev.filter((id) => id !== b.id)
                          : [...prev, b.id]
                      )
                    }
                  />
                  <span>{b.label}</span>
                </label>
              );
            })}
          </div>
          <p className="text-[10px] text-muted-foreground">
            Link to one or more bookings, or leave unallocated.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Amount received</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="USD">USD</option>
            <option value="INR">INR</option>
            <option value="AED">AED</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Payment date</label>
          <input
            type="date"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Payment mode</label>
          <select
            value={mode}
            onChange={(e) =>
              setMode(e.target.value as typeof mode)
            }
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="bank-transfer">🏦 Bank transfer</option>
            <option value="cash">💵 Cash</option>
            <option value="card">💳 Card</option>
            <option value="upi">📲 UPI</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">
            Reference / UTR (optional)
          </label>
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="UTR / cheque no. / ref id"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-medium">
          Internal note (optional)
        </label>
        <textarea
          className="text-xs min-h-[70px] border border-slate-200 rounded-lg px-2 py-1"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Any additional info about this payment..."
        />
      </div>

      <div className="pt-2 flex justify-between items-center">
        <button
          type="button"
          className="text-[11px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-gray-50"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="text-[11px] px-3 py-1.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60"
          disabled={!clientId || !amount || parseFloat(amount) <= 0}
        >
          Save payment
        </button>
      </div>
    </form>
  );
};

/* Vendor payment form */
interface VendorPaymentFormProps {
  suppliers: MockSupplierOption[];
  bookings: MockBookingOption[];
  onCancel: () => void;
}

const VendorPaymentForm: React.FC<VendorPaymentFormProps> = ({
  suppliers,
  bookings,
  onCancel,
}) => {
  const [supplierId, setSupplierId] = useState("");
  const [bookingIds, setBookingIds] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState<
    "bank-transfer" | "cash" | "card" | "upi" | "other"
  >("bank-transfer");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      className="space-y-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        const payload = {
          kind: "vendor-payment" as const,
          supplierId,
          bookingIds,
          amount: parseFloat(amount || "0"),
          currency,
          date,
          mode,
          reference,
          note,
        };
        console.log("MOCK SAVE VENDOR PAYMENT", payload);
        alert("Mock: vendor payment recorded.");
        onCancel();
      }}
    >
      <div className="mb-1">
        <p className="text-[11px] font-medium flex items-center gap-1">
          ⬇️ Pay vendor / supplier
        </p>
        <p className="text-[10px] text-muted-foreground">
          Record payments made to hotels, DMCs, airlines or other suppliers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Supplier</label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium">
            Linked bookings (optional)
          </label>
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2 py-1.5 max-h-28 overflow-y-auto">
            {bookings.map((b) => {
              const checked = bookingIds.includes(b.id);
              return (
                <label
                  key={b.id}
                  className="flex items-center gap-2 text-[10px] py-[2px]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setBookingIds((prev) =>
                        checked
                          ? prev.filter((id) => id !== b.id)
                          : [...prev, b.id]
                      )
                    }
                  />
                  <span>{b.label}</span>
                </label>
              );
            })}
          </div>
          <p className="text-[10px] text-muted-foreground">
            Link to bookings for clearer reconciliation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Amount</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="USD">USD</option>
            <option value="INR">INR</option>
            <option value="AED">AED</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Payment date</label>
          <input
            type="date"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Payment mode</label>
          <select
            value={mode}
            onChange={(e) =>
              setMode(e.target.value as typeof mode)
            }
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="bank-transfer">🏦 Bank transfer</option>
            <option value="cash">💵 Cash</option>
            <option value="card">💳 Card</option>
            <option value="upi">📲 UPI</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">
            Reference / UTR (optional)
          </label>
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="UTR / cheque no. / ref id"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-medium">Internal note</label>
        <textarea
          className="text-xs min-h-[70px] border border-slate-200 rounded-lg px-2 py-1"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Any details about this payment..."
        />
      </div>

      <div className="pt-2 flex justify-between items-center">
        <button
          type="button"
          className="text-[11px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-gray-50"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="text-[11px] px-3 py-1.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60"
          disabled={!supplierId || !amount || parseFloat(amount) <= 0}
        >
          Save payment
        </button>
      </div>
    </form>
  );
};

/* General expense form */
interface GeneralExpenseFormProps {
  bookings: MockBookingOption[];
  onCancel: () => void;
}

const GeneralExpenseForm: React.FC<GeneralExpenseFormProps> = ({
  bookings,
  onCancel,
}) => {
  const [category, setCategory] = useState("ops");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paidTo, setPaidTo] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      className="space-y-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        const payload = {
          kind: "expense" as const,
          category,
          amount: parseFloat(amount || "0"),
          currency,
          date,
          paidTo,
          bookingId: bookingId || undefined,
          note,
        };
        console.log("MOCK SAVE GENERAL EXPENSE", payload);
        alert("Mock: expense recorded.");
        onCancel();
      }}
    >
      <div className="mb-1">
        <p className="text-[11px] font-medium flex items-center gap-1">
          💸 Record general expense
        </p>
        <p className="text-[10px] text-muted-foreground">
          Log non-booking expenses like tools, salaries, office costs or
          marketing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="ops">Ops / staff</option>
            <option value="software">Software & tools</option>
            <option value="office">Office & rent</option>
            <option value="marketing">Marketing & ads</option>
            <option value="travel">Travel & misc</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium">Paid to</label>
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={paidTo}
            onChange={(e) => setPaidTo(e.target.value)}
            placeholder="Vendor / staff / tool name"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Amount</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="USD">USD</option>
            <option value="INR">INR</option>
            <option value="AED">AED</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Expense date</label>
          <input
            type="date"
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium">
            Linked booking (optional)
          </label>
          <select
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="">Not linked</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium">Internal note</label>
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional description"
          />
        </div>
      </div>

      <div className="pt-2 flex justify-between items-center">
        <button
          type="button"
          className="text-[11px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-gray-50"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="text-[11px] px-3 py-1.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60"
          disabled={!paidTo && !bookingId ? true : !amount || parseFloat(amount) <= 0}
        >
          Save expense
        </button>
      </div>
    </form>
  );
};

export default AccountsNewTransactionPage;
