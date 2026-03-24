import React from 'react';
import { Icons } from '../features/Icons';
import { useLocation, useNavigate } from 'react-router-dom';

interface HeaderProps {
  onCreateClick?: () => void;
  onExportClick?: () => void;
  onImportClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onCreateClick, 
  onExportClick, 
  onImportClick 
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine which page we're on to show appropriate action button
  const isEnquiriesPage = location.pathname.includes('/enquiries');
  const isClientsPage = location.pathname.includes('/clients');

  const handleCreate = () => {
    if (onCreateClick) {
      onCreateClick();
    } else if (isEnquiriesPage) {
      navigate('/admin/enquiries/new');
    } else if (isClientsPage) {
      navigate('/admin/clients/clientadd');
    }
  };

  const handleExport = () => {
    if (onExportClick) {
      onExportClick();
    }
  };

  const handleImport = () => {
    if (onImportClick) {
      onImportClick();
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm w-full">
      <div className="px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shrink-0">
              T
            </div>
            <span className="font-bold text-xl text-gray-800 hidden sm:inline">Travnet.io</span>
          </div>

          {/* Right Section: Currency/Region & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Country/Currency Dropdowns - Hidden on mobile */}
            <div className="hidden sm:flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                <Icons.Globe size={14} className="text-gray-400" />
                <span>US</span>
                <Icons.ChevronDown size={10} className="text-gray-400 ml-0.5" />
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                <Icons.DollarSign size={14} className="text-gray-400" />
                <span>$ USD</span>
                <Icons.ChevronDown size={10} className="text-gray-400 ml-0.5" />
              </button>
              <div className="h-6 w-px bg-gray-200 mx-1"></div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {(onExportClick || isEnquiriesPage || isClientsPage) && (
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all"
                >
                  <Icons.Export size={16} />
                  <span className="hidden sm:inline">Export</span>
                </button>
              )}
              {(onImportClick || isEnquiriesPage || isClientsPage) && (
                <button 
                  onClick={handleImport}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all"
                >
                  <Icons.Download size={16} />
                  <span className="hidden sm:inline">Import</span>
                </button>
              )}
              {(onCreateClick || isEnquiriesPage || isClientsPage) && (
                <button 
                  onClick={handleCreate}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 shadow-md transition-all hover:shadow-lg"
                >
                  <Icons.Plus size={16} />
                  <span>
                    {isEnquiriesPage ? 'New Enquiry' : isClientsPage ? 'New Client' : 'New'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

