import React from "react";
import { Icons } from "../../Icons";

interface BookingsEmptyStateProps {
  isFiltered: boolean;
  onClearFilters: () => void;
  onNewBooking?: () => void;
}

export const BookingsEmptyState: React.FC<BookingsEmptyStateProps> = ({
  isFiltered,
  onClearFilters,
  onNewBooking,
}) => {
  return (
    <div className="mt-10 flex flex-col items-center text-center p-6">
      <div className="text-5xl mb-3">{isFiltered ? "🔍" : "🧳"}</div>
      <p className="text-sm font-semibold mb-1">
        {isFiltered ? "No bookings match your filters" : "No bookings found"}
      </p>
      <p className="text-[11px] text-muted-foreground max-w-xs mb-4">
        {isFiltered
          ? "Try resetting filters or adjusting the search keywords."
          : "You haven’t added any bookings yet. Once enquiries convert to confirmed trips, they will appear here."}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {isFiltered && (
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={onClearFilters}
          >
            Clear filters
          </button>
        )}
        {onNewBooking && (
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={onNewBooking}
          >
            + New Booking
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingsEmptyState;
