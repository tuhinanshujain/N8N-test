import React from "react";
import OperationsTabs from "./components/OperationsTabs";
import { OperationsBookingsList } from "./OperationsBookingsList";
import { Icons } from "../Icons";

export const OperationsBookingsListPage: React.FC = () => {
  return (
    <div className="px-6 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Icons.Home size={14} />
            <span>Home</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Operations</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Bookings</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Operations Bookings</h1>
          <p className="text-sm text-gray-500">Queue of confirmed trips currently handled by the operations team.</p>
        </div>
      </div>

      <OperationsTabs active="bookings" />

      <OperationsBookingsList />
    </div>
  );
};

export default OperationsBookingsListPage;
