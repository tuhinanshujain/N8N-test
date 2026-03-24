import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminLayout } from '../layouts';
import { ClientListPage } from '../features/client/pages/ClientListPage'; 
import { ClientDetail } from '../features/client/pages/ClientDetail';
import QuotationPreview from '../features/QuotationPreview';

import ProposalBuilderPage from '../features/proposals/ProposalBuilderPage';
import PublicItineraryShare from '../features/PublicItineraryShare';
import MarketplaceTabs, {
  MarketplaceDeals,
  MarketplaceListings,
  MarketplaceProfile,
  MarketplaceRequestsChats,
  MarketplaceReviewsTrust,
  MarketplaceSettings,
  MarketplaceWallet,
} from '../features/MarketplaceTabs';
import WalletTabs from '../features/WalletTabs';
import Marketplace from '../features/migrated/Marketplace/Marketplace';
import InventoryDetail from '../features/migrated/Marketplace/InventoryDetail';
import PostInventoryAdd from '../features/migrated/Marketplace/PostInventoryAdd';
import WalletDashboard from '../features/migrated/Wallet/Wallet';
import WalletTransactions from '../features/migrated/Wallet/WalletTransactions';
import WalletHistory from '../features/migrated/Wallet/WalletHistory';
import WithdrawFunds from '../features/migrated/Wallet/WithdrawFunds';
import WalletSettings from '../features/migrated/Wallet/WalletSettings';
import WalletReports from '../features/migrated/Wallet/WalletReports';

import AccountsPeriodicPnlPage from '../features/accounts/pages/AccountsPeriodicPnlPage';
import AccountsCashBankPage from '../features/accounts/components/AccountsCashBankPage';
import { AccountsSettingsPage } from '../features/accounts/pages/AccountsSettingsPage';
import AccountsInvoicesPage from '../features/accounts/pages/AccountsInvoicesPage';
import AccountsGeneralLedgerPage from '../features/accounts/pages/AccountsGeneralLedgerPage';
import AccountsProfitPerFileReport from '../features/accounts/components/AccountsProfitPerFileReport';
import { AccountsPageShell } from '../features/accounts/components/AccountsPageShell';
import SettingsPage from '../features/settings/pages/SettingsPage';

import OperationsLayout from '../features/operationsNew/components/OperationsLayout';
import ReportsDashboardPage from '../features/reports/pages/reports-dashboard.page';

import DriverDispatchBoard from '../../src/components/operations/dispatch/DriverDispatchBoard';
import IssueTrackerBoard from '../../src/components/operations/support/IssueTrackerBoard';
import ClientAdd from '../features/client/components/ClientAdd';

import Communication from '../features/migrated/Communication/Communication';
import Email from '../features/migrated/Email_WhatsApp/Email';
import WhatsApp from '../features/migrated/Email_WhatsApp/WhatsApp';
import AccountsDashboard from '../features/accounts/pages/AccountsDashboard';
import AccountsTransactionsPage from '../features/accounts/pages/AccountsTransactionsPage';
import AccountsNewTransactionPage from '../features/accounts/pages/AccountsNewTransactionPage';
import AccountsClientLedgerPage from '../features/accounts/pages/AccountsClientLedgerPage';
import AccountsClientLedgerDetailPage from '../features/accounts/pages/AccountsClientLedgerDetailPage';
import AccountsSupplierLedgerPage from '../features/accounts/pages/AccountsSupplierLedgerPage';
import AccountsSupplierLedgerDetailPage from '../features/accounts/pages/AccountsSupplierLedgerDetailPage';
import AccountsBookingPnlPage from '../features/accounts/components/AccountsBookingPnlPage';
import AccountsBookingPnlDetailPage from '../features/accounts/components/AccountsBookingPnlDetailPage';
import { refreshAccessToken } from '../lib/auth';

const queryClient = new QueryClient();

const OperationsQueuePage = lazy(() => import('../features/operationsNew/pages/OperationsQueuePage'));
const OperationsNewDashboard = lazy(() => import('../features/operationsNew/pages/OperationsNewDashboard'));
const OperationsNewTaskBoard = lazy(() => import('../features/operationsNew/pages/OperationsNewTaskBoard'));
const TripCommandCenter = lazy(() => import('../features/operationsNew/pages/TripCommandCenter'));
const SupplierInvoiceTaggingPage = lazy(() => import('../features/operationsNew/pages/SupplierInvoiceTaggingPage'));
const TravelKitBuilderPage = lazy(() => import('../features/operationsNew/pages/TravelKitBuilderPage'));
const Dashboard = lazy(() =>
  import('../features/dashboard/pages/Dashboard').then((module) => ({ default: module.Dashboard }))
);
const ItineraryBuilder = lazy(() =>
  import('../features/itineraries/components/ItineraryBuilder').then((module) => ({ default: module.ItineraryBuilder }))
);
const ItineraryListPage = lazy(() => import('../features/itineraries/pages/ItineraryListPage'));
const EnquiryList = lazy(() =>
  import('../features/enquiry/pages/EnquiryList').then((module) => ({ default: module.EnquiryList }))
);
const EnquiryDetail = lazy(() =>
  import('../features/enquiry/pages/EnquiryDetail').then((module) => ({ default: module.EnquiryDetail }))
);
const NewEnquiryForm = lazy(() =>
  import('../features/enquiry/components/NewEnquiryForm').then((module) => ({ default: module.NewEnquiryForm }))
);
const BookingsListPage = lazy(() => import('../features/bookings/pages/BookingsListPage'));
const BookingsCalendarPage = lazy(() => import('../features/bookings/pages/BookingsCalendarPage'));

const renderOperationsRoute = (node) => (
  <Suspense fallback={<OperationsRouteLoader />}>
    {node}
  </Suspense>
);

const renderItineraryRoute = (node) => (
  <Suspense fallback={<ItineraryRouteLoader />}>
    {node}
  </Suspense>
);

const renderEnquiryRoute = (node) => (
  <Suspense fallback={<EnquiryRouteLoader />}>
    {node}
  </Suspense>
);

const renderDashboardRoute = (node) => (
  <Suspense fallback={<DashboardRouteLoader />}>
    {node}
  </Suspense>
);

const renderBookingsRoute = (node) => (
  <Suspense fallback={<BookingsRouteLoader />}>
    {node}
  </Suspense>
);

export default function Admin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const refresh = async () => {
      if (cancelled) return;
      try {
        await refreshAccessToken();
      } catch {
        // ignore refresh failures; user will be redirected on auth-required calls
      }
    };

    const onFocus = () => void refresh();
    const onVisibilityChange = () => {
      if (document.hidden) return;
      void refresh();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const intervalMs = 8 * 60 * 1000;
    const timer = window.setInterval(() => void refresh(), intervalMs);

    void refresh();

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const activeModule = location.pathname.split('/')[2] || 'dashboard';

  // Public share view should not render admin chrome
  if (location.pathname.startsWith('/share/itinerary')) {
    return (
      <div className="min-h-screen bg-white">
        <Routes>
          <Route path="/share/itinerary/:shareId" element={<PublicItineraryShare />} />
          <Route path="*" element={<Navigate to="/share/itinerary/demo" replace />} />
        </Routes>
      </div>
    );
  }

  const handleCreateClick = () => {
    navigate('/admin/enquiries/new');
  };

  const handleBackToList = () => {
    setSelectedEnquiry(null);
    navigate('/admin/enquiries');
  };

  const handleEnquiryClick = (enquiry) => {
    setSelectedEnquiry(enquiry);
    navigate(`/admin/enquiries/${enquiry.id}`);
  };

  const handleNavigate = (module) => {
    const path = (() => {
      switch (module) {
        case 'dashboard':
          return '/admin/dashboard';
        case 'itineraries':
          return '/admin/itineraries';
        case 'operations-new':
          return '/admin/operations';
        case 'operations-new/support':
          return '/admin/operations/support';
        case 'itinerary-templates':
          return '/admin/itinerary-templates';
        case 'enquiries':
          return '/admin/enquiries';
        default:
          return `/admin/${module}`;
      }
    })();
    setSelectedEnquiry(null);
    navigate(path);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route element={<AdminLayout />}>
          {/* ================= DASHBOARD ================= */}
          <Route path="dashboard" element={renderDashboardRoute(<Dashboard />)} />

          {/* ================= ITINERARIES ================= */}
          <Route path="itineraries">
            <Route index element={renderItineraryRoute(<ItineraryListPage />)} />
            <Route path=":itineraryId" element={renderItineraryRoute(<ItineraryBuilder />)} />
            <Route path=":itineraryId/preview" element={<QuotationPreview />} />
          </Route>
         
          {/* ================= OPERATIONS ================= */}
          <Route path="operations">
            <Route index element={renderOperationsRoute(<OperationsNewDashboard />)} />
            <Route path="tasks" element={renderOperationsRoute(<OperationsNewTaskBoard />)} />
            <Route path="bookings">
              <Route index element={renderOperationsRoute(<OperationsQueuePage />)} />
              <Route path=":id" element={renderOperationsRoute(<TripCommandCenter />)} />
            </Route>
            <Route path="finance/tagging" element={renderOperationsRoute(<SupplierInvoiceTaggingPage />)} />
            <Route path="kit-builder" element={renderOperationsRoute(<TravelKitBuilderPage />)} />
            <Route path="dispatch" element={<DispatchWrapper />} />
            <Route path="support" element={<SupportWrapper />} />
            <Route path="reports" element={<ReportsDashboardPage />} />
          </Route>

          {/* ================= OPERATIONS (LEGACY PATH) ================= */}
          <Route path="operations-new/*" element={<Navigate to="/admin/operations" replace />} />

          {/* ================= MARKETPLACE ================= */}
          <Route path="marketplace" element={<MarketplaceTabs />}>
            <Route index element={<Marketplace />} />
            <Route path="profile" element={<MarketplaceProfile />} />
            <Route path="listings" element={<MarketplaceListings />} />
            <Route path="requests" element={<MarketplaceRequestsChats />} />
            <Route path="deals" element={<MarketplaceDeals />} />
            <Route path="wallet" element={<MarketplaceWallet />} />
            <Route path="reviews" element={<MarketplaceReviewsTrust />} />
            <Route path="settings" element={<MarketplaceSettings />} />
            <Route path="post" element={<PostInventoryAdd />} />
            <Route path="inventory" element={<InventoryDetail />} />
          </Route>

          {/* ================= BOOKINGS ================= */}
          <Route path="bookings">
            <Route index element={renderBookingsRoute(<BookingsListPage />)} />
            <Route path="calendar" element={renderBookingsRoute(<BookingsCalendarPage />)} />
          </Route>

          {/* ================= FINANCE / WALLET ================= */}
          <Route path="wallet" element={<WalletTabs />}>
            <Route index element={<WalletDashboard />} />
            <Route path="transactions" element={<WalletTransactions />} />
            <Route path="history" element={<WalletHistory />} />
            <Route path="withdraw" element={<WithdrawFunds />} />
            <Route path="settings" element={<WalletSettings />} />
            <Route path="reports" element={<WalletReports />} />
          </Route>

          {/* ================= COMMUNICATION ================= */}
       
            <Route  path="communication" element={<Communication />} />
            <Route path="email" element={<Email />} />
            <Route path="whatsapp"  element={<WhatsApp />} />
     

          {/* ================= ACCOUNTS (ALREADY PERFECT) ================= */}
          <Route
            path="accounts"
            element={
              <AccountsPageShell>
                <Outlet />
              </AccountsPageShell>
            }
          >
            <Route index element={<AccountsDashboard />} />
            <Route path="client-ledger" element={<AccountsClientLedgerPage />} />
            <Route path="client-ledger/:clientId" element={<AccountsClientLedgerDetailPage />} />
            <Route path="supplier-ledger" element={<AccountsSupplierLedgerPage />} />
            <Route path="supplier-ledger/:supplierId" element={<AccountsSupplierLedgerDetailPage />} />
            <Route path="booking-pnl" element={<AccountsBookingPnlPage />} />
            <Route path="booking-pnl/:bookingId" element={<AccountsBookingPnlDetailPage />} />
            <Route path="pnl" element={<AccountsPeriodicPnlPage />} />
            <Route path="invoices" element={<AccountsInvoicesPage />} />
            <Route path="ledgers" element={<AccountsGeneralLedgerPage />} />
            <Route path="cash-bank" element={<AccountsCashBankPage />} />
            <Route path="settings" element={<AccountsSettingsPage />} />
            <Route path="new" element={<AccountsNewTransactionPage />} />
            <Route path="transactions" element={<AccountsTransactionsPage />} />
            <Route path="reports/profit-per-file" element={<AccountsProfitPerFileReport />} />
          </Route>

          {/* ================= CLIENTS ================= */}
          <Route path="clients">
            <Route index element={<ClientListPage />} />
            <Route path="new" element={<ClientAdd />} />
            <Route path=":clientId" element={<ClientDetail />} />
          </Route>

          {/* ================= ENQUIRIES ================= */}
          <Route path="enquiries">
            <Route
              index
              element={renderEnquiryRoute(<EnquiryList onEnquiryClick={handleEnquiryClick} onCreateClick={handleCreateClick} />)}
            />
            <Route path="new" element={renderEnquiryRoute(<NewEnquiryForm onCancel={handleBackToList} />)} />
            <Route path=":enquiryId/proposals/:proposalId/edit" element={<ProposalBuilderPage />} />
            <Route
              path=":enquiryId"
              element={renderEnquiryRoute(<EnquiryDetail enquiry={selectedEnquiry} onBack={handleBackToList} />)}
            />
          </Route>

          {/* ================= SETTINGS ================= */}
          <Route path="settings" element={<SettingsPage />} />

          {/* ================= FALLBACK ================= */}
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}

function OperationsRouteLoader() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-600">
      Loading operations module...
    </div>
  );
}

function ItineraryRouteLoader() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-600">
      Loading itinerary module...
    </div>
  );
}

function EnquiryRouteLoader() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-600">
      Loading enquiry module...
    </div>
  );
}

function DashboardRouteLoader() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-600">
      Loading dashboard module...
    </div>
  );
}

function BookingsRouteLoader() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-600">
      Loading bookings module...
    </div>
  );
}

function ReportsPlaceholder() {
  return (
    <OperationsLayout>
      <div className="min-h-screen bg-slate-50/50 p-6 text-sm text-slate-700">
        Reports module coming soon. Navigate via the Operations New tabs.
      </div>
    </OperationsLayout>
  );
}

function DispatchWrapper() {
  return (
    <OperationsLayout>
      <div className="min-h-screen bg-slate-50/50">
        <DriverDispatchBoard bookingId="BKG-992" clientPhone="+91 98765 43210" />
      </div>
    </OperationsLayout>
  );
}

function SupportWrapper() {
  return (
    <OperationsLayout>
      <div className="min-h-screen bg-slate-50/50">
        <IssueTrackerBoard bookingId="BKG-992" />
      </div>
    </OperationsLayout>
  );
}
