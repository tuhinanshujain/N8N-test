import React from 'react';
import { Icons } from './Icons';  
import { useOutletContext } from 'react-router-dom';
import { Breadcrumb } from './Breadcrumb';

type LayoutContextType = {
  toggleMobileSidebar: () => void;
};

type EnquiryListProps = {
  onCreateClick?: () => void;
};

export const Header: React.FC<EnquiryListProps> = ({ onCreateClick }) => { 
  const outletContext = useOutletContext<LayoutContextType | null>();
  const toggleMobileSidebar = outletContext?.toggleMobileSidebar ?? (() => {});

  return (
    <div className="flex flex-col h-full">
      <header className="bg-white pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3"> 
          <div className="flex items-center gap-2">
            {/* Mobile sidebar toggle button */}
            <button
              onClick={toggleMobileSidebar}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
            >
              <Icons.Menu size={20} />
            </button> 
            {/* Breadcrumb Navigation */}
            <Breadcrumb />
          </div>
        </div> 
      </header>
    </div>
  );
};
