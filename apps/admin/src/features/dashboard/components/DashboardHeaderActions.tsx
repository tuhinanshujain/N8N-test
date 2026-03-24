import React from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../Icons';
import { Button } from '@travnet/ui';

export interface DashboardHeaderActionsProps {}

const DashboardHeaderActionsInner: React.FC<DashboardHeaderActionsProps> = () => {
  return (
    <>
      <div className="relative">
        <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input
          placeholder="Search enquiries, clients, proposals..."
          className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:bg-white focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all min-w-[260px]"
        />
      </div>
      <Button variant="outline" size="md">
        <Icons.Calendar size={16} className="text-primary-500" /> Today
      </Button>
      <Button variant="outline" size="icon" aria-label="Notifications">
        <Icons.Bell size={18} />
      </Button>
      <Link to={"/admin/enquiries/new"}>
        <Button
          variant="default"
          size="md"
        >
          <Icons.Plus size={16} /> New Enquiry
        </Button>
      </Link>
    </>
  );
};

export const DashboardHeaderActions = React.memo(DashboardHeaderActionsInner);
