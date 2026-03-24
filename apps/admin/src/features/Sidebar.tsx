
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { clearTokens } from '../lib/auth';
import { Icons } from './Icons';

interface SidebarProps {
  activeModule: string;
  onNavigate: (module: string) => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isMobile?: boolean;
  isMobileSidebarOpen?: boolean;
  onClose?: () => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Icons.Dashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Icons.Enquiries },
  { id: 'clients', label: 'Client & Customer', icon: Icons.Clients },
  { id: 'itineraries', label: 'Itineraries', icon: Icons.Itineraries },
  // { id: 'operations', label: 'Operation Old', icon: Icons.Operations },
  { id: 'operations-new', label: 'Operation', icon: Icons.Operations },
  { id: 'bookings', label: 'Bookings', icon: Icons.Calendar },
  { id: 'marketplace', label: 'Shop / Marketplace', icon: Icons.Marketplace },
  { id: 'communication', label: 'Communication', icon: Icons.Communication },
  { id: 'email', label: 'Email', icon: Icons.Email },
  { id: 'whatsapp', label: 'WhatsApp', icon: Icons.WhatsApp },
  { id: 'wallet', label: 'Wallet', icon: Icons.Wallet },
  { id: 'accounts', label: 'Accounts', icon: Icons.Accounts },
  { id: 'wallet/reports', label: 'Reports', icon: Icons.Reports },
  { id: 'settings', label: 'Setting', icon: Icons.Settings },
  { id: 'operations-new/support', label: 'Help & Support', icon: Icons.Support },
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeModule, 
  onNavigate, 
  isCollapsed, 
  toggleCollapse, 
  isMobile,
  isMobileSidebarOpen = false,
  onClose 
}) => {
  const navigate = useNavigate();

  // Close sidebar when clicking on a menu item in mobile view
  const handleItemClick = (id: string) => {
    onNavigate(id);
    if (isMobile && onClose) {
      onClose();
    }
  };

  const handleLogout = () => {
    clearTokens();
    navigate('/login');
  };
  return (
    <>
      {/* Overlay for mobile - only show when sidebar is open on mobile */}
      {isMobile && isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside 
        className={`bg-white border-r border-gray-200 h-screen flex flex-col fixed left-0 top-0 overflow-y-auto z-50 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${
          // Hide on mobile by default, show when menu is toggled
          isMobile ? (isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'
        }`}
      >
      <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} relative`}>
        
        <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shrink-0">
          T
        </div>
        {!isCollapsed && <span className="font-bold text-xl text-gray-800 truncate">Travnet.io</span>}
        
        <button 
          onClick={toggleCollapse}
          className="absolute -right-2 top-7 bg-white border border-gray-200 rounded-full p-1 text-gray-500 hover:text-primary-600 shadow-sm"
        >
          {isCollapsed ? <Icons.ChevronRight size={14} /> : <Icons.ChevronLeft size={14} />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={18} className={`shrink-0 ${isActive ? 'text-primary-500' : 'text-gray-400'}`} />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className={`p-4 border-t border-gray-100 ${isCollapsed ? 'flex flex-col items-center gap-3' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden shrink-0">
            <img src="https://picsum.photos/100/100" alt="Profile" className="w-full h-full object-cover" />
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">Alex Morgan</p>
              <p className="text-xs text-gray-500 truncate">Super Admin</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className={`mt-3 w-full flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 ${isCollapsed ? 'justify-center' : ''}`}
          title={isCollapsed ? 'Log out' : undefined}
        >
          <Icons.Logout size={16} className="text-gray-400" />
          {!isCollapsed && <span>Log out</span>}
        </button>
      </div>
      </aside>
    </>
  );
};
