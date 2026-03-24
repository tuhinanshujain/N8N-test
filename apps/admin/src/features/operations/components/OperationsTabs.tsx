import React from "react";
import { useNavigate } from "react-router-dom";

interface OperationsTabsProps {
  active: "dashboard" | "bookings";
}

export const OperationsTabs: React.FC<OperationsTabsProps> = ({ active }) => {
  const navigate = useNavigate();

  const tabClass = (isActive: boolean) =>
    `px-3 py-2 text-sm font-medium border-b-2 transition ${
      isActive ? "border-orange-500 text-orange-600" : "border-transparent text-slate-500 hover:text-slate-800"
    }`;

  return (
    <div className="flex gap-2 mb-4 border-b border-slate-200">
      <button className={tabClass(active === "dashboard")} onClick={() => navigate("/operations")}>Dashboard</button>
      <button className={tabClass(active === "bookings")} onClick={() => navigate("/operations/bookings")}>Bookings</button>
    </div>
  );
};

export default OperationsTabs;