"use client";

import * as React from "react";
import { useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowUpRight, Calendar, CreditCard } from "lucide-react";

type PendingBill = {
  id: string;
  supplier: string;
  bookingRef: string;
  total: number;
  balance: number;
  due: string; // ISO or display
};

const MOCK_PENDING_BILLS: PendingBill[] = [
  {
    id: "BILL-882",
    supplier: "Taj Hotels",
    bookingRef: "BKG-9821",
    total: 85000,
    balance: 85000,
    due: "2025-01-15",
  },
  {
    id: "BILL-901",
    supplier: "Indigo Airlines",
    bookingRef: "BKG-9900",
    total: 45000,
    balance: 12000,
    due: "2024-12-20",
  },
  {
    id: "BILL-925",
    supplier: "Island Transfers",
    bookingRef: "BKG-9902",
    total: 26000,
    balance: 14000,
    due: "2025-01-05",
  },
  {
    id: "BILL-940",
    supplier: "Bali DMC",
    bookingRef: "BKG-9788",
    total: 52000,
    balance: 52000,
    due: "2025-01-12",
  },
];

const currency = (amount: number) =>
  amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });

const payoutSchema = z.object({
  supplierId: z.string().min(1, "Supplier is required"),
  billId: z.string().min(1, "Bill is required"),
  amount: z
    .number({ invalid_type_error: "Amount is required" })
    .positive("Amount must be positive"),
  paymentDate: z.string().min(1, "Payment date is required"),
  paymentMode: z.enum(["bank-transfer", "neft-imps", "corporate-card", "cash"]),
  reference: z.string().optional(),
  paidFrom: z.string().min(1, "Select the account debited"),
  notes: z.string().optional(),
});

type PayoutFormValues = z.infer<typeof payoutSchema>;

interface RecordPayoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedSupplierId?: string;
  preselectedBillId?: string;
}

export function RecordPayoutDialog({
  isOpen,
  onClose,
  preselectedSupplierId,
  preselectedBillId,
}: RecordPayoutDialogProps) {
  const suppliers = useMemo(
    () =>
      Array.from(new Set(MOCK_PENDING_BILLS.map((b) => b.supplier))).map(
        (name, idx) => ({ id: name, name }),
      ),
    [],
  );

  const form = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutSchema.refine((data) => {
      if (
        (data.paymentMode === "bank-transfer" || data.paymentMode === "neft-imps") &&
        !data.reference?.trim()
      ) {
        return false;
      }
      return true;
    }, { message: "Reference is required for this payment mode", path: ["reference"] })),
    defaultValues: {
      supplierId: preselectedSupplierId ?? "",
      billId: preselectedBillId ?? "",
      amount: 0,
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMode: "bank-transfer",
      paidFrom: "",
      reference: "",
      notes: "",
    },
  });

  const supplierId = form.watch("supplierId");
  const billId = form.watch("billId");
  const amount = form.watch("amount");
  const paymentMode = form.watch("paymentMode");

  const filteredBills = useMemo(() => {
    const billsForSupplier = supplierId
      ? MOCK_PENDING_BILLS.filter((b) => b.supplier === supplierId)
      : MOCK_PENDING_BILLS;
    return billsForSupplier;
  }, [supplierId]);

  const selectedBill = useMemo(
    () => MOCK_PENDING_BILLS.find((b) => b.id === billId),
    [billId],
  );

  useEffect(() => {
    if (billId && selectedBill) {
      form.setValue("amount", selectedBill.balance, { shouldValidate: true });
    }
  }, [billId, selectedBill, form]);

  useEffect(() => {
    if (preselectedSupplierId) {
      form.setValue("supplierId", preselectedSupplierId);
    }
    if (preselectedBillId) {
      form.setValue("billId", preselectedBillId);
    }
  }, [preselectedSupplierId, preselectedBillId, form]);

  const remainingBalance = selectedBill ? selectedBill.balance - (amount || 0) : 0;
  const overpay = remainingBalance < 0;

  const dueInPast =
    selectedBill && new Date(selectedBill.due).getTime() < new Date().setHours(0, 0, 0, 0);

  const onSubmit = (values: PayoutFormValues) => {
    console.log("MOCK PAYOUT SUBMIT", values);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-600">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <div>
              <DialogTitle className="text-sm">Record Outgoing Payment</DialogTitle>
              <DialogDescription className="text-xs">
                Log a payment made to a vendor/supplier.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          className="space-y-4 text-sm"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {/* Supplier & Bill */}
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px]">Paid To (Supplier)</Label>
              <Select
                value={supplierId}
                onValueChange={(val) => {
                  form.setValue("supplierId", val, { shouldValidate: true });
                  form.setValue("billId", "", { shouldValidate: true });
                }}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px]">Link to Bill / Reference</Label>
              <Select
                value={billId}
                onValueChange={(val) => form.setValue("billId", val, { shouldValidate: true })}
                disabled={!supplierId && !!preselectedBillId}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Select bill" />
                </SelectTrigger>
                <SelectContent>
                  {filteredBills.map((bill) => (
                    <SelectItem key={bill.id} value={bill.id}>
                      {bill.id} • {bill.bookingRef}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedBill && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-snug">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      {selectedBill.id} • {selectedBill.bookingRef}
                    </span>
                    <span
                      className={cn(
                        "text-[10px]",
                        dueInPast ? "text-red-600" : "text-muted-foreground",
                      )}
                    >
                      Due: {selectedBill.due}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Balance to pay</span>
                    <span className="font-semibold text-amber-700">
                      {currency(selectedBill.balance)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Transaction details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px]">Amount paid</Label>
              <div className="relative">
                <Input
                  type="number"
                  step="0.01"
                  className="h-9 text-sm pr-10"
                  value={Number.isNaN(amount) ? "" : amount}
                  onChange={(e) => form.setValue("amount", Number(e.target.value), { shouldValidate: true })}
                  placeholder="0.00"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                  INR
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px]">Payment date</Label>
              <div className="relative">
                <Input
                  type="date"
                  className="h-9 text-sm pr-9"
                  {...form.register("paymentDate")}
                />
                <Calendar className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px]">Payment mode</Label>
              <Select
                value={paymentMode}
                onValueChange={(val) => form.setValue("paymentMode", val as PayoutFormValues["paymentMode"], { shouldValidate: true })}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank-transfer">Bank transfer</SelectItem>
                  <SelectItem value="neft-imps">NEFT / IMPS</SelectItem>
                  <SelectItem value="corporate-card">Corporate Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px]">Reference / Transaction ID</Label>
              <div className="relative">
                <Input
                  className="h-9 text-sm pr-9"
                  placeholder="UTR / ref no."
                  {...form.register("reference")}
                />
                <CreditCard className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {(paymentMode === "bank-transfer" || paymentMode === "neft-imps") && (
                <p className="text-[10px] text-muted-foreground">Reference is mandatory for this mode.</p>
              )}
            </div>

            <div className="space-y-1 md:col-span-2">
              <Label className="text-[11px]">Paid from account</Label>
              <RadioGroup
                className="grid grid-cols-1 gap-2 md:grid-cols-3"
                value={form.watch("paidFrom")}
                onValueChange={(val) => form.setValue("paidFrom", val, { shouldValidate: true })}
              >
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] hover:bg-slate-50">
                  <RadioGroupItem value="hdfc" id="hdfc" />
                  <span>HDFC Main - ****4421</span>
                </label>
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] hover:bg-slate-50">
                  <RadioGroupItem value="icici" id="icici" />
                  <span>ICICI Ops - ****1122</span>
                </label>
                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] hover:bg-slate-50">
                  <RadioGroupItem value="cash" id="cash" />
                  <span>Petty Cash</span>
                </label>
              </RadioGroup>
              <p className="text-[10px] text-muted-foreground">
                Funds will be deducted from the selected account.
              </p>
            </div>

            <div className="space-y-1 md:col-span-2">
              <Label className="text-[11px]">Notes / Remarks</Label>
              <Textarea
                className="min-h-[70px] text-sm"
                placeholder="Any additional info about this payout..."
                {...form.register("notes")}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">New Bill Balance:</span>
              <div className="text-right">
                <p className={cn("font-semibold", overpay ? "text-red-600" : "text-slate-800")}>
                  {selectedBill ? currency(remainingBalance) : "—"}
                </p>
                {selectedBill && remainingBalance === 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-[2px] text-[10px] font-medium text-emerald-700">
                    Fully settled
                  </span>
                )}
                {selectedBill && remainingBalance > 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-[2px] text-[10px] font-medium text-amber-700">
                    Partial payment
                  </span>
                )}
                {overpay && (
                  <p className="text-[10px] font-medium text-red-600">
                    Amount exceeds bill balance!
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="ghost" size="sm" className="text-[12px]" onClick={onClose}>
              Cancel
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                size="sm"
                className="bg-[#FF6A1A] text-[12px] font-semibold hover:bg-orange-700"
              >
                Confirm payout
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

