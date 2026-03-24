import React, { useState } from "react";
import {
  AccountsCategory,
  CategoryType,
  ChartAccount,
  PaymentMode,
  getInitialMockCategories,
  getInitialMockChartOfAccounts,
  getInitialMockPaymentModes,
} from "../../mockAccountsSettings";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export function AccountsSettingsPage() {
  const router = useNavigateSafe();
  const [categories, setCategories] = useState<AccountsCategory[]>(
    getInitialMockCategories()
  );
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>(
    getInitialMockPaymentModes()
  );
  const [chartAccounts, setChartAccounts] = useState<ChartAccount[]>(
    getInitialMockChartOfAccounts()
  );
  const [activeTab, setActiveTab] = useState<
    "categories" | "payment-modes" | "coa"
  >("categories");

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Accounts settings
          </h1>
          <p className="text-xs text-muted-foreground">
            Define categories, payment modes and basic chart of accounts.
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts")}
        >
          ← Back to Accounts
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 text-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-3">
          <SettingsTabButton
            label="Categories"
            emoji="🏷️"
            active={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
          />
          <SettingsTabButton
            label="Payment modes"
            emoji="💳"
            active={activeTab === "payment-modes"}
            onClick={() => setActiveTab("payment-modes")}
          />
          <SettingsTabButton
            label="Chart of accounts"
            emoji="📚"
            active={activeTab === "coa"}
            onClick={() => setActiveTab("coa")}
          />
        </div>

        {activeTab === "categories" && (
          <CategoriesSettingsPanel
            categories={categories}
            setCategories={setCategories}
          />
        )}

        {activeTab === "payment-modes" && (
          <PaymentModesSettingsPanel
            paymentModes={paymentModes}
            setPaymentModes={setPaymentModes}
          />
        )}

        {activeTab === "coa" && (
          <ChartOfAccountsSettingsPanel
            chartAccounts={chartAccounts}
            setChartAccounts={setChartAccounts}
          />
        )}
      </section>
    </div>
  );
}

function SettingsTabButton({
  label,
  emoji,
  active,
  onClick,
}: {
  label: string;
  emoji: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={classNames(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px]",
        active
          ? "bg-slate-900 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      )}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  );
}

function CategoriesSettingsPanel({
  categories,
  setCategories,
}: {
  categories: AccountsCategory[];
  setCategories: React.Dispatch<React.SetStateAction<AccountsCategory[]>>;
}) {
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<CategoryType>("income");

  const updateCategory = (id: string, patch: Partial<AccountsCategory>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium flex items-center gap-1">
            🏷️ Categories
          </p>
          <p className="text-[10px] text-muted-foreground">
            Used to tag transactions as income, expense or other.
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => {
            console.log("MOCK SAVE CATEGORIES", categories);
            alert("Mock: categories saved (see console).");
          }}
        >
          Save changes
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Name</th>
              <th className="px-3 py-2 text-left font-medium">Code</th>
              <th className="px-3 py-2 text-left font-medium">Type</th>
              <th className="px-3 py-2 text-left font-medium">Default</th>
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={cat.name}
                    onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={cat.code ?? ""}
                    onChange={(e) => updateCategory(cat.id, { code: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <select
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={cat.type}
                    onChange={(e) =>
                      updateCategory(cat.id, { type: e.target.value as CategoryType })
                    }
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                    <option value="other">Other</option>
                  </select>
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={!!cat.isDefault}
                    onChange={(e) =>
                      updateCategory(cat.id, { isDefault: e.target.checked })
                    }
                  />
                </td>
                <td className="px-3 py-2 align-top text-right">
                  {!cat.isDefault && (
                    <button
                      className="text-[11px] text-red-500 hover:underline"
                      onClick={() =>
                        setCategories((prev) => prev.filter((c) => c.id !== cat.id))
                      }
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">New category</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Code</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="Optional"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
          />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Type</p>
          <select
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            value={newType}
            onChange={(e) => setNewType(e.target.value as CategoryType)}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            disabled={!newName.trim()}
            onClick={() => {
              setCategories((prev) => [
                ...prev,
                {
                  id: `cat-${prev.length + 1}`,
                  name: newName.trim(),
                  code: newCode.trim() || undefined,
                  type: newType,
                },
              ]);
              setNewName("");
              setNewCode("");
              setNewType("income");
            }}
          >
            + Add category
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentModesSettingsPanel({
  paymentModes,
  setPaymentModes,
}: {
  paymentModes: PaymentMode[];
  setPaymentModes: React.Dispatch<React.SetStateAction<PaymentMode[]>>;
}) {
  const [newLabel, setNewLabel] = useState("");
  const [newCode, setNewCode] = useState("");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium flex items-center gap-1">
            💳 Payment modes
          </p>
          <p className="text-[10px] text-muted-foreground">
            Control which payment methods appear when recording transactions.
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => {
            console.log("MOCK SAVE PAYMENT MODES", paymentModes);
            alert("Mock: payment modes saved (see console).");
          }}
        >
          Save changes
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Label</th>
              <th className="px-3 py-2 text-left font-medium">Code</th>
              <th className="px-3 py-2 text-left font-medium">Active</th>
              <th className="px-3 py-2 text-left font-medium">
                Show in client portal
              </th>
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paymentModes.map((pm) => (
              <tr
                key={pm.id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={pm.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPaymentModes((prev) =>
                        prev.map((p) => (p.id === pm.id ? { ...p, label: val } : p))
                      );
                    }}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={pm.code ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPaymentModes((prev) =>
                        prev.map((p) => (p.id === pm.id ? { ...p, code: val } : p))
                      );
                    }}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={pm.isActive}
                    onChange={(e) =>
                      setPaymentModes((prev) =>
                        prev.map((p) =>
                          p.id === pm.id ? { ...p, isActive: e.target.checked } : p
                        )
                      )
                    }
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={!!pm.showInClientPortal}
                    onChange={(e) =>
                      setPaymentModes((prev) =>
                        prev.map((p) =>
                          p.id === pm.id
                            ? { ...p, showInClientPortal: e.target.checked }
                            : p
                        )
                      )
                    }
                  />
                </td>
                <td className="px-3 py-2 align-top text-right">
                  <button
                    className="text-[11px] text-red-500 hover:underline"
                    onClick={() =>
                      setPaymentModes((prev) => prev.filter((p) => p.id !== pm.id))
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">New payment mode</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="Label (e.g. Stripe, Wise)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
          />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Code</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="Optional"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            disabled={!newLabel.trim()}
            onClick={() => {
              setPaymentModes((prev) => [
                ...prev,
                {
                  id: `pm-${prev.length + 1}`,
                  label: newLabel.trim(),
                  code: newCode.trim() || undefined,
                  isActive: true,
                  showInClientPortal: false,
                },
              ]);
              setNewLabel("");
              setNewCode("");
            }}
          >
            + Add payment mode
          </button>
        </div>
      </div>
    </div>
  );
}

function ChartOfAccountsSettingsPanel({
  chartAccounts,
  setChartAccounts,
}: {
  chartAccounts: ChartAccount[];
  setChartAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
}) {
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<ChartAccount["type"]>("asset");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium flex items-center gap-1">
            📚 Chart of accounts
          </p>
          <p className="text-[10px] text-muted-foreground">
            Basic accounts used to group balances and P&amp;L lines.
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => {
            console.log("MOCK SAVE COA", chartAccounts);
            alert("Mock: chart of accounts saved (see console).");
          }}
        >
          Save changes
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Code</th>
              <th className="px-3 py-2 text-left font-medium">Name</th>
              <th className="px-3 py-2 text-left font-medium">Type</th>
              <th className="px-3 py-2 text-left font-medium">System</th>
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {chartAccounts.map((acc) => (
              <tr
                key={acc.id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={acc.code}
                    disabled={acc.isSystem}
                    onChange={(e) => {
                      const val = e.target.value;
                      setChartAccounts((prev) =>
                        prev.map((a) =>
                          a.id === acc.id ? { ...a, code: val } : a
                        )
                      );
                    }}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={acc.name}
                    disabled={acc.isSystem}
                    onChange={(e) => {
                      const val = e.target.value;
                      setChartAccounts((prev) =>
                        prev.map((a) =>
                          a.id === acc.id ? { ...a, name: val } : a
                        )
                      );
                    }}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <select
                    className="h-7 w-full text-[11px] rounded border border-slate-200 px-2"
                    value={acc.type}
                    disabled={acc.isSystem}
                    onChange={(e) =>
                      setChartAccounts((prev) =>
                        prev.map((a) =>
                          a.id === acc.id
                            ? { ...a, type: e.target.value as ChartAccount["type"] }
                            : a
                        )
                      )
                    }
                  >
                    <option value="asset">Asset</option>
                    <option value="liability">Liability</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                    <option value="equity">Equity</option>
                  </select>
                </td>
                <td className="px-3 py-2 align-top">
                  {acc.isSystem ? (
                    <span className="text-[10px] text-muted-foreground">System</span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Custom</span>
                  )}
                </td>
                <td className="px-3 py-2 align-top text-right">
                  {!acc.isSystem && (
                    <button
                      className="text-[11px] text-red-500 hover:underline"
                      onClick={() =>
                        setChartAccounts((prev) => prev.filter((a) => a.id !== acc.id))
                      }
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Code</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="e.g. 4003"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
          />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Name</p>
          <input
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            placeholder="e.g. FX gain/loss"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">Type</p>
          <select
            className="h-8 w-full text-[11px] rounded border border-slate-200 px-2"
            value={newType}
            onChange={(e) =>
              setNewType(e.target.value as ChartAccount["type"])
            }
          >
            <option value="asset">Asset</option>
            <option value="liability">Liability</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="equity">Equity</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            disabled={!newCode.trim() || !newName.trim()}
            onClick={() => {
              setChartAccounts((prev) => [
                ...prev,
                {
                  id: `coa-${prev.length + 1}`,
                  code: newCode.trim(),
                  name: newName.trim(),
                  type: newType,
                },
              ]);
              setNewCode("");
              setNewName("");
              setNewType("asset");
            }}
          >
            + Add account
          </button>
        </div>
      </div>
    </div>
  );
}

function useNavigateSafe() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const nav = require("react-router-dom").useNavigate();
    return nav;
  } catch {
    return (path: string) => {
      window.location.href = path;
    };
  }
}

export default AccountsSettingsPage;
