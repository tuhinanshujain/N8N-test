import React, { useState } from "react";
import { BookingStatus, TravnetBooking } from "../../mockBookingsData";
import { Icons } from "../../Icons";

interface BookingStatusModalProps {
  open: boolean;
  onClose: () => void;
  booking: TravnetBooking | null;
  onUpdateStatus: (bookingId: string, newStatus: BookingStatus, note?: string) => void;
}

export const BookingStatusModal: React.FC<BookingStatusModalProps> = ({ open, onClose, booking, onUpdateStatus }) => {
  if (!open || !booking) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 text-xs">
        <BookingStatusModalContent booking={booking} onClose={onClose} onUpdateStatus={onUpdateStatus} />
      </div>
    </div>
  );
};

function BookingStatusModalContent({
  booking,
  onClose,
  onUpdateStatus,
}: {
  booking: TravnetBooking;
  onClose: () => void;
  onUpdateStatus: (bookingId: string, newStatus: BookingStatus, note?: string) => void;
}) {
  const [selected, setSelected] = useState<BookingStatus>(booking.status);
  const [note, setNote] = useState("");

  const options: { id: BookingStatus; label: string; emoji: string; color: string }[] = [
    { id: "confirmed", label: "Confirmed", emoji: "✅", color: "emerald" },
    { id: "pending", label: "Pending", emoji: "⏳", color: "amber" },
    { id: "cancelled", label: "Cancelled", emoji: "❌", color: "red" },
    { id: "completed", label: "Completed", emoji: "🎉", color: "indigo" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold flex items-center gap-2">
            Change status
            <span className="text-xs text-muted-foreground">for {booking.id}</span>
          </p>
          <p className="text-[11px] text-muted-foreground">
            Update the booking status. This is a frontend-only change tied to mock data.
          </p>
        </div>
        <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500" onClick={onClose}>
          <Icons.Close size={14} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-1">
        {options.map((s) => {
          const isSelected = selected === s.id;
          const selectedClass = isSelected
            ? `bg-${s.color}-50 border-${s.color}-300`
            : "bg-white border-slate-200 hover:bg-slate-50";
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s.id)}
              className={`border rounded-xl px-3 py-2 text-left flex items-center gap-2 transition-all ${selectedClass}`}
            >
              <span className="text-lg">{s.emoji}</span>
              <span className="text-[11px] font-medium">{s.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3">
        <p className="text-[11px] font-medium mb-1">Internal note (optional)</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full border border-slate-200 rounded-lg text-xs min-h-[60px] p-2 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-300"
          placeholder="Add a short note about this status update..."
        />
      </div>

      <div className="mt-4 flex justify-between items-center">
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          onClick={() => {
            onUpdateStatus(booking.id, selected, note);
            onClose();
          }}
        >
          Update status
        </button>
      </div>
    </div>
  );
}
