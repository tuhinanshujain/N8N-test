import React, { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const MOCK_PENDING_INVOICES = [
  { id: "INV-001", client: "Rahul Sharma", bookingRef: "BKG-9821", total: 142000, balance: 42000 },
  { id: "INV-002", client: "Acme Corp", bookingRef: "BKG-9900", total: 50000, balance: 50000 },
  { id: "INV-003", client: "Priya Sharma", bookingRef: "BKG-9810", total: 78000, balance: 18000 },
  { id: "INV-004", client: "Tokyo Corporate", bookingRef: "BKG-9922", total: 92000, balance: 32000 },
] as const;

type FormValues = z.infer<typeof formSchema>;

const formSchema = z.object({
  invoiceId: z.string().min(1, "Select an invoice"),
  amount: z.number().positive("Amount must be greater than zero"),
  paymentDate: z.string().min(1, "Select payment date"),
  mode: z.enum(["Bank Transfer", "UPI", "Cash", "Cheque", "Credit Card"]),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export interface RecordPaymentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedInvoiceId?: string;
}

export const RecordPaymentDialog: React.FC<RecordPaymentDialogProps> = ({
  isOpen,
  onClose,
  preselectedInvoiceId,
}) => {
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema.refine((data) => data.mode !== "Cash" || !!data.reference || data.reference === "", {
      message: "Reference required for non-cash modes",
      path: ["reference"],
    })),
    defaultValues: {
      invoiceId: "",
      amount: 0,
      paymentDate: new Date().toISOString().split("T")[0],
      mode: "Bank Transfer",
      reference: "",
      notes: "",
    },
  });

  const selectedInvoice = useMemo(
    () => MOCK_PENDING_INVOICES.find((inv) => inv.id === watch("invoiceId")),
    [watch("invoiceId")]
  );

  useEffect(() => {
    if (preselectedInvoiceId) {
      const inv = MOCK_PENDING_INVOICES.find((i) => i.id === preselectedInvoiceId);
      if (inv) {
        setValue("invoiceId", inv.id);
        setValue("amount", inv.balance);
      }
    }
  }, [preselectedInvoiceId, setValue]);

  const amount = watch("amount");
  const remainingBalance = selectedInvoice ? selectedInvoice.balance - amount : 0;

  const onSubmit = (data: FormValues) => {
    console.log("MOCK RECEIPT", data);
    onClose();
    reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold">Record Payment Receipt</DialogTitle>
          <DialogDescription className="text-xs">
            Log incoming funds and allocate to an invoice.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
          {/* Invoice selection */}
          <div className="space-y-2">
            <label className="text-[11px] font-medium text-slate-700">Link to Invoice</label>
            <Controller
              control={control}
              name="invoiceId"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val);
                    const inv = MOCK_PENDING_INVOICES.find((i) => i.id === val);
                    if (inv) {
                      setValue("amount", inv.balance);
                    }
                  }}
                  disabled={!!preselectedInvoiceId}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select invoice" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_PENDING_INVOICES.map((inv) => (
                      <SelectItem key={inv.id} value={inv.id}>
                        {inv.id} — {inv.client}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.invoiceId && <p className="text-[11px] text-red-600">{errors.invoiceId.message}</p>}

            {selectedInvoice && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px]">
                <p className="font-medium text-slate-800">
                  Total Invoice Value: ₹ {selectedInvoice.total.toLocaleString()}
                </p>
                <p className="text-red-600">
                  Current Balance Due: ₹ {selectedInvoice.balance.toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Payment details */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-700">Amount Received</label>
              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <Input
                    type="number"
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    className="h-9"
                    min={0}
                  />
                )}
              />
              {errors.amount && <p className="text-[11px] text-red-600">{errors.amount.message}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-700">Payment Date</label>
              <Controller
                control={control}
                name="paymentDate"
                render={({ field }) => <Input type="date" className="h-9" {...field} />}
              />
              {errors.paymentDate && <p className="text-[11px] text-red-600">{errors.paymentDate.message}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-700">Payment Mode</label>
              <Controller
                control={control}
                name="mode"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Cheque">Cheque</SelectItem>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-700">Reference / Transaction ID</label>
              <Controller
                control={control}
                name="reference"
                render={({ field }) => <Input className="h-9" placeholder="UTR / ref no." {...field} />}
              />
              {errors.reference && <p className="text-[11px] text-red-600">{errors.reference.message}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-700">Notes / Remarks</label>
            <Controller
              control={control}
              name="notes"
              render={({ field }) => <Textarea rows={3} className="text-sm" placeholder="Internal notes..." {...field} />}
            />
          </div>

          {/* Summary */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-slate-800">Allocation summary</p>
            {selectedInvoice ? (
              <div className="mt-1 space-y-1 text-[12px]">
                <p>Remaining Balance: ₹ {remainingBalance.toLocaleString()}</p>
                {remainingBalance === 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-[2px] text-[11px] font-semibold text-green-700">
                    Full Settlement
                  </span>
                )}
                {remainingBalance > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-[2px] text-[11px] font-semibold text-amber-700">
                    Partial Payment
                  </span>
                )}
                {amount > (selectedInvoice.balance || 0) && (
                  <p className="text-[11px] font-semibold text-red-600">Amount exceeds balance due!</p>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">Select an invoice to see balances.</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="text-xs">
              Cancel
            </Button>
            <div className="flex gap-2">
              <Button type="submit" className="bg-[#FF6A1A] text-xs text-white hover:bg-orange-700">
                Generate Receipt
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RecordPaymentDialog;
