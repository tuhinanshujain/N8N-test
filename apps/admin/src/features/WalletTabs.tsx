import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb } from './Breadcrumb';
import { Wallet, Lock, Clock, Plus, Minus, Banknote, RotateCcw, BarChart } from 'lucide-react';
import { StatsGrid } from '@travnet/ui';

const walletTabs = [
  { label: 'Dashboard', path: '/admin/wallet' },
  { label: 'Transactions', path: '/admin/wallet/transactions' },
  { label: 'Withdraw', path: '/admin/wallet/withdraw' },
  { label: 'Settings', path: '/admin/wallet/settings' },
  { label: 'History', path: '/admin/wallet/history' },
  { label: 'Reports', path: '/admin/wallet/reports' }
];

function WalletTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const activePath =
    walletTabs.find((tab) => location.pathname === tab.path)?.path ?? walletTabs[0].path;

  return (
    <div className="flex-1 min-h-screen bg-[#F7F7F7] p-4 space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5 space-y-4">
        <div className="flex items-center justify-between">
          <Breadcrumb />
          <nav className="flex space-x-3">
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap">
              <i className="ri-add-line mr-1"></i>Add Funds
            </button>

            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              <i className="ri-bank-line mr-1"></i>Withdraw Funds
            </button>

            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm whitespace-nowrap">
              <i className="ri-settings-line mr-1"></i>Settings
            </button>
          </nav>
        </div>

        <StatsGrid
          className="px-2 sm:px-0"
          items={[
            {
              label: 'Available Balance',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 2,500</span>,
              icon: ({ size = 18, className }) => <Wallet size={size} className={className} />,
              colorClass: 'bg-blue-500',
            },
            {
              label: 'Held in Escrow',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 1,200</span>,
              icon: ({ size = 18, className }) => <Lock size={size} className={className} />,
              colorClass: 'bg-orange-500',
            },
            {
              label: 'Pending Withdrawals',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 800</span>,
              icon: ({ size = 18, className }) => <Clock size={size} className={className} />,
              colorClass: 'bg-red-500',
            },
            {
              label: 'Total Added',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 5,000</span>,
              icon: ({ size = 18, className }) => <Plus size={size} className={className} />,
              colorClass: 'bg-green-500',
            },
            {
              label: 'Total Spent',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 3,800</span>,
              icon: ({ size = 18, className }) => <Minus size={size} className={className} />,
              colorClass: 'bg-red-500',
            },
            {
              label: 'Total Withdrawn',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 2,000</span>,
              icon: ({ size = 18, className }) => <Banknote size={size} className={className} />,
              colorClass: 'bg-purple-500',
            },
            {
              label: 'Total Refunded',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">USD 200</span>,
              icon: ({ size = 18, className }) => <RotateCcw size={size} className={className} />,
              colorClass: 'bg-teal-500',
            },
            {
              label: 'Credits vs Debits',
              value: <span className="text-sm sm:text-base font-bold text-gray-900">Chart</span>,
              badge: (
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-100 px-3 py-0.5 text-[10px] sm:text-xs font-medium text-gray-700 hover:bg-gray-200"
                  type="button"
                >
                  <i className="ri-eye-line" />
                  <span>View</span>
                </button>
              ),
              icon: ({ size = 18, className }) => <BarChart size={size} className={className} />,
              colorClass: 'bg-orange-500',
            },
          ]}
        />
      </div>

      <div className="overflow-x-auto">
        <div className="flex w-full items-center gap-1 sm:gap-2 rounded-full border border-slate-200 bg-white/80 p-0.5 sm:p-1 shadow-sm">
          {walletTabs.map((tab) => {
            const isActive = activePath === tab.path;

            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`inline-flex flex-1 items-center justify-center rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Outlet />
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-white/30">
          <div className="bg-white p-6 rounded-2xl max-w-5xl w-full mx-4 relative min-h-[600px] shadow-xl border border-gray-200 flex flex-col">

            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <i className="ri-close-line text-xl"></i>
            </button>

            <h3 className="text-lg font-semibold mb-4">Credits vs Debits</h3>

            <div className="flex items-center space-x-4 text-sm mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">Credits</span>
              </div>

              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Debits</span>
              </div>
            </div>

            <div className="flex items-end justify-between h-[50vh] min-h-[300px] w-full space-x-3">

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '62.5%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '25%' }}></div>
                </div>
                <span className="text-xs text-gray-500">1</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '37.5%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '18.75%' }}></div>
                </div>
                <span className="text-xs text-gray-500">2</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '100%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '50%' }}></div>
                </div>
                <span className="text-xs text-gray-500">3</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '25%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '37.5%' }}></div>
                </div>
                <span className="text-xs text-gray-500">4</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '75%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '31.25%' }}></div>
                </div>
                <span className="text-xs text-gray-500">5</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '50%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '22.5%' }}></div>
                </div>
                <span className="text-xs text-gray-500">6</span>
              </div>

              <div className="flex flex-col items-center space-y-1 flex-1 h-full">
                <div className="flex items-end space-x-2 h-full">
                  <div className="bg-green-500 rounded-t w-8 md:w-10" style={{ height: '87.5%' }}></div>
                  <div className="bg-red-500 rounded-t w-8 md:w-10" style={{ height: '40%' }}></div>
                </div>
                <span className="text-xs text-gray-500">7</span>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WalletTabs;
