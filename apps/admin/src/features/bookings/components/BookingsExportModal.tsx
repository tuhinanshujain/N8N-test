import React, { useMemo, useState } from "react";
import { FileSpreadsheet, FileText, FileType2 } from "lucide-react";
import { TravnetBooking } from "../../mockBookingsData";
import { Icons } from "../../Icons";

export interface BookingsExportModalProps {
  open: boolean;
  onClose: () => void;
  filteredBookings: TravnetBooking[];
}

type ExportType = "csv" | "excel" | "pdf";

const runExportWorker = async (
  fileType: ExportType,
  rows: Record<string, unknown>[]
): Promise<{ content: string; mimeType: string; extension: string }> => {
  const workerSource = `
    const toCsv = (items) => {
      if (!items.length) return "";
      const headers = Object.keys(items[0]);
      const quote = (value) => {
        const raw = String(value ?? "");
        return '"' + raw.replace(/"/g, '""') + '"';
      };
      const body = items.map((row) => headers.map((key) => quote(row[key])).join(",")).join("\\n");
      return headers.join(",") + "\\n" + body;
    };

    self.onmessage = (event) => {
      const data = event.data || {};
      const type = data.fileType || "csv";
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const csv = toCsv(rows);

      if (type === "pdf") {
        self.postMessage({
          content: rows.map((row, index) => (index + 1) + ". " + JSON.stringify(row)).join("\\n"),
          mimeType: "text/plain;charset=utf-8",
          extension: "txt"
        });
        return;
      }

      self.postMessage({
        content: csv,
        mimeType: "text/csv;charset=utf-8",
        extension: type === "excel" ? "csv" : "csv"
      });
    };
  `;

  return new Promise((resolve, reject) => {
    const blob = new Blob([workerSource], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    worker.onmessage = (event) => {
      resolve(event.data as { content: string; mimeType: string; extension: string });
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.onerror = (error) => {
      reject(error);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.postMessage({ fileType, rows });
  });
};

export const BookingsExportModal: React.FC<BookingsExportModalProps> = ({ open, onClose, filteredBookings }) => {
  const [fileType, setFileType] = useState<ExportType>("excel");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "id",
    "tripName",
    "clientName",
    "supplierName",
    "startDate",
    "endDate",
    "totalAmount",
    "status",
  ]);
  const [dateOverride, setDateOverride] = useState<{ from?: string; to?: string }>({});
  const [exporting, setExporting] = useState(false);

  const rowsToExport = useMemo(() => {
    const inRange = (booking: TravnetBooking) => {
      if (dateOverride.from && dateOverride.to) {
        const from = new Date(dateOverride.from);
        const to = new Date(dateOverride.to);
        const start = new Date(booking.startDate);
        const end = new Date(booking.endDate);
        return start >= from && end <= to;
      }
      return true;
    };

    return filteredBookings.filter(inRange).map((booking) => {
      const row: Record<string, unknown> = {};
      selectedColumns.forEach((column) => {
        row[column] = (booking as unknown as Record<string, unknown>)[column];
      });
      return row;
    });
  }, [filteredBookings, selectedColumns, dateOverride]);

  if (!open) return null;

  const allColumns: [string, string][] = [
    ["id", "Booking ID"],
    ["tripName", "Trip name"],
    ["serviceType", "Service type"],
    ["clientName", "Client"],
    ["supplierName", "Supplier"],
    ["startDate", "Start date"],
    ["endDate", "End date"],
    ["totalAmount", "Amount"],
    ["status", "Status"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold flex items-center gap-2">
              Export bookings
              <span className="text-xs text-muted-foreground">({rowsToExport.length} rows)</span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              Export the currently filtered bookings in your preferred format.
            </p>
          </div>
          <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500" onClick={onClose}>
            <Icons.Close size={14} />
          </button>
        </div>

        <div className="mt-2 mb-3 text-[11px] text-muted-foreground">
          You are exporting <span className="font-semibold text-slate-700">{filteredBookings.length} bookings</span>. The export will
          include those currently in view (after filters). You can optionally override travel dates below.
        </div>

        <section className="space-y-2">
          <p className="text-[11px] font-medium">File format</p>
          <div className="flex items-center gap-2">
            {[
              { id: "excel", label: "Excel", icon: FileSpreadsheet },
              { id: "csv", label: "CSV", icon: FileType2 },
              { id: "pdf", label: "PDF", icon: FileText },
            ].map((typeOption) => (
              <button
                key={typeOption.id}
                type="button"
                onClick={() => setFileType(typeOption.id as ExportType)}
                className={`border rounded-xl px-3 py-1.5 flex items-center gap-1 text-[11px] ${
                  fileType === typeOption.id ? "border-primary bg-primary/10 text-primary" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <typeOption.icon size={13} />
                {typeOption.label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-1 mt-3">
          <p className="text-[11px] font-medium">Columns to include</p>
          <div className="grid grid-cols-2 gap-2">
            {allColumns.map(([key, label]) => {
              const checked = selectedColumns.includes(key);
              return (
                <label key={key} className="flex items-center gap-2 text-[11px]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedColumns((prev) => (checked ? prev.filter((column) => column !== key) : [...prev, key]))
                    }
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </section>

        <section className="space-y-1 mt-3">
          <p className="text-[11px] font-medium">Date range override</p>
          <p className="text-[10px] text-muted-foreground mb-1">
            By default, export uses the currently applied filters. You can optionally override the travel date range below.
          </p>
          <div className="flex items-center gap-2">
            <input
              type="date"
              className="h-8 text-[11px] border border-slate-200 rounded-lg px-2"
              value={dateOverride.from || ""}
              onChange={(event) => setDateOverride({ ...dateOverride, from: event.target.value })}
            />
            <span className="text-[10px] text-muted-foreground">to</span>
            <input
              type="date"
              className="h-8 text-[11px] border border-slate-200 rounded-lg px-2"
              value={dateOverride.to || ""}
              onChange={(event) => setDateOverride({ ...dateOverride, to: event.target.value })}
            />
          </div>
        </section>

        <div className="mt-4 flex justify-between items-center">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
            disabled={exporting}
          >
            Cancel
          </button>
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            disabled={exporting}
            onClick={async () => {
              try {
                setExporting(true);
                const { content, mimeType, extension } = await runExportWorker(fileType, rowsToExport);
                const blob = new Blob([content], { type: mimeType });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `bookings-export.${extension}`;
                link.click();
                URL.revokeObjectURL(url);
                onClose();
              } catch (error) {
                console.error("Bookings export failed", error);
                alert("Export failed. Please try again.");
              } finally {
                setExporting(false);
              }
            }}
          >
            {exporting ? "Exporting..." : `Export ${fileType.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
};
