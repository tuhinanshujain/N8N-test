import React, { useEffect, useRef, useState } from 'react';
import { Icons } from '../../Icons';
import type { Enquiry } from '../types';
import { EnquiryFilterDrawer } from '../pages/EnquiryFilterDrawer';
import { AddFollowUpModal } from '../components/AddFollowUpModal';
import { WhatsAppDrawer } from '../components/WhatsAppDrawer';
import { EmailComposeModal } from '../components/EmailComposeModal';
import { StatusChangeModal } from '../components/StatusChangeModal';
import { enquiryApi } from '../enquiry.api';
import { toast } from 'react-hot-toast';
import { EnquiryListProps } from '../types';
import { Link, useOutletContext } from 'react-router-dom';
import { Button, StatsGrid } from '@travnet/ui';
import { Breadcrumb } from '../../Breadcrumb';

/* ✅ CONTEXT TYPE */
type LayoutContextType = {
  toggleMobileSidebar: () => void;
};

export const EnquiryHeader: React.FC<EnquiryListProps> = ({ onCreateClick }) => {
  /* ✅ AdminLayout se function mil raha hai */
  const outletContext =
    useOutletContext<LayoutContextType | null>();

  const toggleMobileSidebar =
    outletContext?.toggleMobileSidebar ?? (() => { });


  const [isFilterOpen, setFilterOpen] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [activeEnquiry, setActiveEnquiry] = useState<Enquiry | null>(null);
  const [modalType, setModalType] =
    useState<'none' | 'followup' | 'whatsapp' | 'email' | 'status'>('none');

  const [open, setOpen] = useState(false);

  const closeModals = () => {
    setModalType('none');
    setActiveEnquiry(null);
  };

  useEffect(() => {
    enquiryApi
      .getAllEnquiries()
      .then((res: any) => setEnquiries(res?.data || res?.items || []))
      .catch(() => toast.error('Failed to load enquiries'));
  }, []);

  const handleExport = () => { };
  const handleImportClick = () => importInputRef.current?.click();

  return (
    <div className="flex flex-col h-full">
      {/* ================= MODALS ================= */}
      {activeEnquiry && (
        <>
          <AddFollowUpModal
            isOpen={modalType === 'followup'}
            onClose={closeModals}
            enquiryId={activeEnquiry.id}
            clientName={activeEnquiry.clientName}
          />
          <WhatsAppDrawer
            isOpen={modalType === 'whatsapp'}
            onClose={closeModals}
            clientName={activeEnquiry.clientName}
            phone={activeEnquiry.phone}
          />
          <EmailComposeModal
            isOpen={modalType === 'email'}
            onClose={closeModals}
            clientName={activeEnquiry.clientName}
            clientEmail={activeEnquiry.email}
            enquiryId={activeEnquiry.id}
          />
          <StatusChangeModal
            isOpen={modalType === 'status'}
            onClose={closeModals}
            currentStatus={activeEnquiry.status}
          />
        </>
      )}

      <EnquiryFilterDrawer
        isOpen={isFilterOpen}
        onClose={() => setFilterOpen(false)}
      />

      <header className="bg-white pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* ✅ SIDEBAR BUTTON */}
            <button
              onClick={toggleMobileSidebar}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
            >
              <Icons.Menu size={20} />
            </button>
            <Breadcrumb />
          </div>
          <div className="flex flex-wrap items-center gap-2 relative">

            <div className="flex flex-wrap items-center gap-2 relative">
              <div className="hidden sm:flex flex-wrap items-center gap-2">
                <Button
                  unstyled
                  className="flex items-center gap-1 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                >
                  <Icons.Globe size={14} /> US
                </Button>

                <Button
                  unstyled
                  className="flex items-center gap-1 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                >
                  <Icons.DollarSign size={14} /> USD
                </Button>
                <Button
                  unstyled
                  onClick={handleExport}
                  className="px-4 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                >
                  Export
                </Button>

                <Button
                  unstyled
                  onClick={handleImportClick}
                  className="px-4 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                >
                  Import
                </Button>
              </div> 
              {/* ✅ ALWAYS VISIBLE (MOBILE + DESKTOP) */}
              <Link to="/admin/enquiries/new">
                <Button
                  unstyled
                  onClick={onCreateClick}
                  className="px-3 py-1.5 text-xs :px-4 sm:py-2 sm:text-sm bg-primary-500 text-white rounded-md sm:rounded-lg font-medium transition-all"
                >
                  + Create Enquiries
                </Button>
              </Link> 
              <div className="relative z-30 sm:hidden pointer-events-auto">
                <button type="button" onClick={() => setOpen(prev => !prev)}
                  className=" p-2 min-w-[30px] min-h-[30px] border rounded-lg bg-white flex items-center justify-center " >
                  <Icons.More size={16} className="pointer-events-none" />
                </button> </div>
            </div>

            {open && (
              <div
                ref={dropdownRef}
                className="absolute right-0 top-12 w-52 bg-white border rounded-xl shadow-lg z-50"
              >
                <button className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50">
                  <Icons.Globe size={14} /> Country (US)
                </button>

                <button className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50">
                  <Icons.DollarSign size={14} /> Currency (USD)
                </button>

                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                >
                  Export
                </button>

                <button
                  onClick={handleImportClick}
                  className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                >
                  Import
                </button>
              </div>
            )}
          </div>
        </div>

        <StatsGrid
          items={[
            { label: 'Total', value: '6', icon: Icons.FileText, colorClass: 'bg-orange-500' },
            { label: 'New', value: '1', icon: Icons.PlusCircle, colorClass: 'bg-blue-500' },
            { label: 'In Progress', value: '3', icon: Icons.Clock, colorClass: 'bg-yellow-500' },
            { label: 'Converted', value: '1', icon: Icons.CheckCircle, colorClass: 'bg-green-500' },
          ]}
        />
      </header>
    </div>
  );
};
