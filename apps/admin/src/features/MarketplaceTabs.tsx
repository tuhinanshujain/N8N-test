import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb } from './Breadcrumb';

const marketplaceTabs = [
  { label: 'Explore', path: '/admin/marketplace' },
  { label: 'Marketplace Profile', path: '/admin/marketplace/profile' },
  { label: 'My Listings', path: '/admin/marketplace/listings' },
  { label: 'Requests & Chats', path: '/admin/marketplace/requests' },
  { label: 'Deals', path: '/admin/marketplace/deals' },
  { label: 'Wallet', path: '/admin/marketplace/wallet' },
  { label: 'Reviews & Trust', path: '/admin/marketplace/reviews' },
  { label: 'Settings', path: '/admin/marketplace/settings' },
];

function MarketplaceTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const activePath =
    marketplaceTabs
      .slice()
      .sort((a, b) => b.path.length - a.path.length)
      .find((tab) => location.pathname.startsWith(tab.path))?.path ??
    marketplaceTabs[0].path;

  return (
    <div className="flex-1 min-h-screen bg-[#F7F7F7] p-4 space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <Breadcrumb />
          <div className="flex items-center space-x-3">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><i className="ri-search-line text-gray-400 text-sm"></i></div>
                <input placeholder="Search hotels, cities, flights, activities, suppliers..." className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200" type="text" />
              </div>
            </div>
            <nav className="flex space-x-3">
              <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
                <i className="ri-list-check mr-1"></i>My Listings
              </button>

              <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap" onClick={() => navigate('/admin/marketplace/wallet')}>
                <i className="ri-exchange-line mr-1"></i>Transactions
              </button>

              <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap" onClick={() => navigate('/admin/marketplace/post')}>
                <i className="ri-add-line mr-1"></i>Post Inventory
              </button>
            </nav>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex w-full items-center gap-1 sm:gap-2 rounded-full border border-slate-200 bg-white/80 p-0.5 sm:p-1 shadow-sm">
          {marketplaceTabs.map((tab) => {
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
    </div>
  );
}

export function MarketplaceProfile() {
  const operatingRegions = ['Asia', 'Europe', 'Middle East', 'Africa', 'North America', 'South America', 'Oceania'];
  const countriesServed = ['United States', 'Canada', 'United Kingdom', 'United Arab Emirates', 'Thailand', 'India', 'Singapore'];
  const languagesSupported = ['English', 'Hindi', 'Arabic', 'Spanish', 'French'];
  const serviceRows = [
    { name: 'Flights', coverage: 'Domestic/International', priority: 'High' },
    { name: 'Hotels', coverage: 'All', priority: 'High' },
    { name: 'Transfers', coverage: 'All', priority: 'Medium' },
    { name: 'Sightseeing', coverage: 'All', priority: 'Medium' },
    { name: 'Visa Services', coverage: 'All', priority: 'Medium' },
    { name: 'Insurance', coverage: 'All', priority: 'Low' },
    { name: 'Group Tours', coverage: 'All', priority: 'Medium' },
    { name: 'MICE', coverage: 'All', priority: 'Low' },
    { name: 'Forex', coverage: 'All', priority: 'Low' },
    { name: 'Custom Packages', coverage: 'All', priority: 'High' },
  ];
  const reviewSources = [
    {
      platform: 'Google Business Profile',
      url: 'https://g.page/travnet',
      rating: '4.7',
      reviews: '320',
      uploaded: true,
      lastUpdated: '2025-12-18',
    },
    {
      platform: 'Trustpilot',
      url: 'https://trustpilot.com/review/travnet.io',
      rating: '4.4',
      reviews: '128',
      uploaded: false,
      lastUpdated: '2025-10-02',
    },
  ];
  const memberships = [
    { name: 'IATA', number: 'IATA-214009', validUntil: '2026-06-30', uploaded: true },
    { name: 'TAAI', number: 'TAAI-8891', validUntil: '2025-12-31', uploaded: false },
    { name: 'IATO', number: '', validUntil: '', uploaded: false },
    { name: 'ASTA', number: '', validUntil: '', uploaded: false },
    { name: 'UFTAA', number: '', validUntil: '', uploaded: false },
    { name: 'Local Tourism Board', number: '', validUntil: '', uploaded: false },
  ];
  const awards = [
    { title: 'Best Luxury Tour Operator', authority: 'Travel Awards Asia', year: '2024', uploaded: true },
    { title: 'Top Destination Specialist', authority: 'Global Travel Expo', year: '2023', uploaded: false },
  ];

  return (
    <div className="space-y-2">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="relative h-44 overflow-hidden">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <linearGradient id="marketBannerGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFE8D6" />
                    <stop offset="55%" stopColor="#FFF7ED" />
                    <stop offset="100%" stopColor="#E8F1FF" />
                  </linearGradient>
                </defs>
                <rect width="1200" height="320" fill="url(#marketBannerGradient)" />
                <circle cx="1000" cy="80" r="120" fill="#FFEDD5" />
                <circle cx="180" cy="260" r="160" fill="#FFE4E6" />
              </svg>
              <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-white/10 to-transparent"></div>
              <div className="absolute right-4 top-4">
                <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg bg-white/90 hover:bg-white inline-flex items-center gap-2">
                  <i className="ri-upload-2-line text-orange-600"></i>Upload Banner
                </button>
              </div>
            </div>
            <div className="px-6 pb-6">
              <div className="flex flex-col lg:flex-row lg:items-end gap-4">
                <div className="relative -mt-10">
                  <div className="h-20 w-20 rounded-full border-4 border-white bg-white shadow-sm overflow-hidden">
                    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="marketAvatarGradient" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#FFEDD5" />
                          <stop offset="100%" stopColor="#FDBA74" />
                        </linearGradient>
                      </defs>
                      <rect width="200" height="200" rx="100" fill="url(#marketAvatarGradient)" />
                      <text x="50%" y="55%" textAnchor="middle" fontFamily="Arial" fontSize="72" fill="#C2410C" fontWeight="700">
                        TN
                      </text>
                    </svg>
                  </div>
                  <button className="absolute -right-2 -bottom-2 h-8 w-8 rounded-full border border-gray-200 bg-white shadow-sm inline-flex items-center justify-center">
                    <i className="ri-camera-line text-orange-600"></i>
                  </button>
                </div>
                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Display Name</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-lg font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        defaultValue="Travnet Travel Group"
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full bg-green-50 text-green-700 border border-green-200">
                          Verified
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                          Trust Score: --
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                          On Travnet Since: Jan 2016
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Profile Logo</div>
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-lg border border-orange-100 bg-white overflow-hidden">
                          <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
                            <defs>
                              <linearGradient id="marketAvatarGradientSmall" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#FFEDD5" />
                                <stop offset="100%" stopColor="#FDBA74" />
                              </linearGradient>
                            </defs>
                            <rect width="200" height="200" rx="100" fill="url(#marketAvatarGradientSmall)" />
                            <text x="50%" y="55%" textAnchor="middle" fontFamily="Arial" fontSize="72" fill="#C2410C" fontWeight="700">
                              TN
                            </text>
                          </svg>
                        </div>
                        <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2">
                          <i className="ri-upload-2-line text-orange-600"></i>Upload
                        </button>
                      </div>
                      <p className="text-xs text-gray-500">Square, min 512x512.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="text-base font-semibold text-gray-900">Personal & Organization Details</h4>
                <p className="text-sm text-gray-600">Public-facing profile details for marketplace visibility.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Legal Business Name</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500" type="text" defaultValue="Travnet Holdings LLC" disabled />
                <p className="text-xs text-gray-500 mt-1">Read-only reference.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Year Established</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="number" defaultValue="2014" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Organization Type</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                  <option>Travel Agency</option>
                  <option>DMC</option>
                  <option>Tour Operator</option>
                  <option>OTA</option>
                  <option>Corporate Travel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Head Office Location</label>
                <div className="grid grid-cols-2 gap-3">
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="text" defaultValue="San Francisco" />
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="text" defaultValue="United States" />
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Operating Regions</label>
                <div className="grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
                  {operatingRegions.map((region) => (
                    <label key={region} className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" defaultChecked={['Asia', 'Europe', 'Middle East'].includes(region)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                      <span>{region}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Countries Served</label>
                <select multiple className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px]">
                  {countriesServed.map((country) => (
                    <option key={country}>{country}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-base font-semibold text-gray-900">Business Capabilities & Services</h4>
                <p className="text-sm text-gray-600">Showcase what you can deliver for buyers.</p>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-900">Services Offered</p>
                <span className="text-xs text-gray-500">Priority order influences marketplace search.</span>
              </div>
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Service</th>
                      <th className="px-4 py-3">Coverage</th>
                      <th className="px-4 py-3">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    {serviceRows.map((service) => (
                      <tr key={service.name}>
                        <td className="px-4 py-3">
                          <label className="flex items-center gap-2 text-sm font-medium text-gray-900">
                            <input type="checkbox" defaultChecked={['Flights', 'Hotels', 'Custom Packages'].includes(service.name)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                            {service.name}
                          </label>
                        </td>
                        <td className="px-4 py-3">
                          {service.name === 'Flights' ? (
                            <div className="flex items-center gap-3">
                              <label className="flex items-center gap-2 text-xs text-gray-600">
                                <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                                Domestic
                              </label>
                              <label className="flex items-center gap-2 text-xs text-gray-600">
                                <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                                International
                              </label>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-600">{service.coverage}</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            defaultValue={service.priority}
                            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          >
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination Specialization</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="text" defaultValue="Europe, Thailand, UAE" />
                <p className="text-xs text-gray-500 mt-1">Comma-separated or region codes.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client Type Expertise</label>
                <div className="grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
                  {['FIT', 'Groups', 'Luxury', 'Budget', 'Corporate'].map((type) => (
                    <label key={type} className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" defaultChecked={['FIT', 'Corporate', 'Luxury'].includes(type)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Niche Expertise</label>
                <div className="grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
                  {['Honeymoon', 'Adventure', 'Religious', 'Medical Tourism', 'Student Travel'].map((niche) => (
                    <label key={niche} className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" defaultChecked={['Honeymoon', 'Adventure'].includes(niche)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                      <span>{niche}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Average Response Time</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                      <option>Within 1 hour</option>
                      <option>Within 4 hours</option>
                      <option>Within 24 hours</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Booking Volume Range / Month</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                      <option>0 - 50</option>
                      <option>51 - 200</option>
                      <option>200+</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Team Size (Sales)</label>
                    <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="number" defaultValue="14" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Team Size (Operations)</label>
                    <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="number" defaultValue="18" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Languages Supported</label>
                  <select multiple className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px]">
                    {languagesSupported.map((language) => (
                      <option key={language}>{language}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-base font-semibold text-gray-900">Social Proof & External Reviews</h4>
                <p className="text-sm text-gray-600">Add verified review sources to build trust.</p>
                <p className="text-xs text-gray-500 mt-1">
                  India: Google Business Profile, Justdial, Trustpilot. Other regions: Google Reviews, Yelp, Trustpilot, Facebook Reviews, TripAdvisor.
                </p>
              </div>
              <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2">
                <i className="ri-add-line text-orange-600"></i>Add Review Source
              </button>
            </div>
            <div className="mb-4 rounded-lg border border-orange-100 bg-orange-50 px-4 py-3 text-xs text-orange-700">
              Externally verified by agent - platform verification pending.
            </div>
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Platform Name</th>
                    <th className="px-4 py-3">Public Profile URL</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Total Reviews</th>
                    <th className="px-4 py-3">Screenshot Upload</th>
                    <th className="px-4 py-3">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700">
                  {reviewSources.map((review) => (
                    <tr key={review.platform}>
                      <td className="px-4 py-3">
                        <input
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="text"
                          defaultValue={review.platform}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="url"
                          defaultValue={review.url}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="number"
                          step="0.1"
                          defaultValue={review.rating}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="number"
                          defaultValue={review.reviews}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button className="text-sm font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-2">
                          {review.uploaded ? (
                            <>
                              <i className="ri-checkbox-circle-line"></i>Uploaded
                            </>
                          ) : (
                            <>
                              <i className="ri-upload-2-line"></i>Upload
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="date"
                          defaultValue={review.lastUpdated}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Credentials, Affiliations & Certifications</h4>
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-3">Industry Memberships</p>
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Membership</th>
                        <th className="px-4 py-3">Number</th>
                        <th className="px-4 py-3">Validity Date</th>
                        <th className="px-4 py-3">Upload Proof</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-700">
                      {memberships.map((member) => (
                        <tr key={member.name}>
                          <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                          <td className="px-4 py-3">
                            <input
                              className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              type="text"
                              defaultValue={member.number}
                              placeholder="Enter number"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              type="date"
                              defaultValue={member.validUntil}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-sm font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-2">
                              {member.uploaded ? (
                                <>
                                  <i className="ri-checkbox-circle-line"></i>Uploaded
                                </>
                              ) : (
                                <>
                                  <i className="ri-upload-2-line"></i>Upload
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-gray-900">Awards & Recognition</p>
                  <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2">
                    <i className="ri-add-line text-orange-600"></i>Add Award
                  </button>
                </div>
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Award Title</th>
                        <th className="px-4 py-3">Issuing Authority</th>
                        <th className="px-4 py-3">Year</th>
                        <th className="px-4 py-3">Certificate Upload</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-700">
                      {awards.map((award) => (
                        <tr key={award.title}>
                          <td className="px-4 py-3">
                            <input
                              className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              type="text"
                              defaultValue={award.title}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              type="text"
                              defaultValue={award.authority}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                              type="number"
                              defaultValue={award.year}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-sm font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-2">
                              {award.uploaded ? (
                                <>
                                  <i className="ri-checkbox-circle-line"></i>Uploaded
                                </>
                              ) : (
                                <>
                                  <i className="ri-upload-2-line"></i>Upload
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Compliance & Legal Snapshot</h4>
            <p className="text-sm text-gray-600 mb-4">Public-safe indicators only. Full documents are stored in Compliance.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Business Registration', status: 'Verified' },
                { label: 'Tax Registration', status: 'Pending' },
                { label: 'Bank Account', status: 'Verified' },
              ].map((item) => (
                <div key={item.label} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-900">{item.label}</p>
                  <span
                    className={`inline-flex items-center mt-2 px-2.5 py-1 text-xs font-semibold rounded-full border ${
                      item.status === 'Verified'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-orange-50 text-orange-600 border-orange-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-semibold text-gray-900">Marketplace Performance & Listings</h4>
              <button className="text-sm font-semibold text-orange-600 hover:text-orange-700">View All Listings</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Total Transactions', value: '1,284' },
                { label: 'Successful Bookings %', value: '96%' },
                { label: 'Cancellation Ratio', value: '2.4%' },
                { label: 'Dispute Rate', value: '0.6%' },
                { label: 'Avg Fulfillment Time', value: '3.2 days' },
                { label: 'Active Listings', value: '38' },
                { label: 'Inventory Categories', value: 'Flights, Hotels, Packages' },
                { label: 'Last Active Date', value: 'Jan 28, 2026' },
              ].map((metric) => (
                <div key={metric.label} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">{metric.label}</p>
                  <p className="text-lg font-semibold text-gray-900">{metric.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['High Fulfillment Partner', 'Low Cancellation', 'Fast Responder'].map((tag) => (
                <span key={tag} className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-orange-50 text-orange-600">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Contact & Communication Preferences</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Contact Method</label>
                <div className="flex flex-wrap gap-4">
                  {['Chat', 'WhatsApp', 'Email'].map((method) => (
                    <label key={method} className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="radio" name="preferred-contact" defaultChecked={method === 'Chat'} className="h-4 w-4 text-orange-600 border-gray-300" />
                      <span>{method}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Hours</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="text" defaultValue="Mon - Sat, 9:00 AM - 8:00 PM" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact (optional)</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="tel" defaultValue="+1 (415) 555-0108" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Show contact details to other agents</p>
                  <p className="text-xs text-gray-500">Privacy controlled by organization owners.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-24 space-y-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Verification & Status Panel</h4>
              <div className="space-y-3">
                {[
                  { label: 'Identity Verified', status: 'Verified' },
                  { label: 'Business Verified', status: 'Verified' },
                  { label: 'Bank Verified', status: 'Pending' },
                  { label: 'High-Volume Seller', status: 'Pending' },
                  { label: 'Trusted Partner', status: 'Pending' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{item.label}</span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${
                        item.status === 'Verified'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-orange-50 text-orange-600 border-orange-200'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Agent Actions</h4>
              <div className="space-y-3">
                <button className="w-full px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center justify-center gap-2">
                  <i className="ri-shield-check-line text-orange-600"></i>Apply for Verification
                </button>
                <button className="w-full px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center justify-center gap-2">
                  <i className="ri-upload-2-line text-orange-600"></i>Upload Additional Documents
                </button>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Notes for Admin</label>
                  <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[80px]" placeholder="Share context for reviewers..." />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-900">Admin Controls</h4>
                <span className="text-xs text-gray-500">Internal only</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <button className="flex-1 px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">Approve</button>
                  <button className="flex-1 px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 text-red-600">Reject</button>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Assign Trust Badge Level</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option>Standard</option>
                    <option>Trusted</option>
                    <option>Elite</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Internal Notes</label>
                  <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[80px]" placeholder="Internal review notes..." />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export function MarketplaceListings() {
  const [viewMode, setViewMode] = React.useState('table');
  const [activeStatus, setActiveStatus] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [serviceFilter, setServiceFilter] = React.useState('All');
  const [visibilityFilter, setVisibilityFilter] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [sortBy, setSortBy] = React.useState('Newest');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [selectedIds, setSelectedIds] = React.useState([]);
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);
  const [pricingModalOpen, setPricingModalOpen] = React.useState(false);
  const [visibilityModalOpen, setVisibilityModalOpen] = React.useState(false);
  const [pricingVisibility, setPricingVisibility] = React.useState('Both');
  const [toast, setToast] = React.useState(null);
  const [b2bPriceMax, setB2bPriceMax] = React.useState(2000);
  const [b2cPriceMax, setB2cPriceMax] = React.useState(2400);
  const [inventoryMin, setInventoryMin] = React.useState('');
  const [inventoryMax, setInventoryMax] = React.useState('');
  const [createdByFilter, setCreatedByFilter] = React.useState('All');
  const [destinationFilter, setDestinationFilter] = React.useState('');
  const [expiryFrom, setExpiryFrom] = React.useState('');
  const [expiryTo, setExpiryTo] = React.useState('');
  const [refundability, setRefundability] = React.useState('All');
  const [verifiedReadyOnly, setVerifiedReadyOnly] = React.useState(false);

  const listings = [
    {
      id: 'LST-10021',
      title: 'Taj Mahal Palace - Deluxe Room',
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb2101d?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Hotels',
      destination: 'Mumbai, India',
      route: 'Mumbai - Colaba',
      travelStart: '2026-03-12',
      travelEnd: '2026-03-18',
      travelLabel: 'Mar 12-18, 2026',
      visibility: 'Both',
      b2bPrice: 110,
      b2cPrice: 140,
      priceUnit: 'night',
      inventoryRemaining: 12,
      inventoryTotal: 20,
      inventoryUnit: 'rooms',
      status: 'Active',
      views: 1240,
      requests: 38,
      updatedAt: '2026-02-05T14:20:00',
      updatedLabel: 'Feb 05, 2026 2:20 PM',
      createdAt: '2026-01-10',
      createdBy: 'A. Khan',
      expiresIn: 6,
    },
    {
      id: 'LST-10034',
      title: 'Air India - DEL to BOM',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Flights',
      destination: 'Delhi - Mumbai',
      route: 'DEL - BOM',
      travelStart: '2026-03-22',
      travelEnd: '2026-03-22',
      travelLabel: 'Mar 22, 2026',
      visibility: 'B2B',
      b2bPrice: 85,
      b2cPrice: null,
      priceUnit: 'seat',
      inventoryRemaining: 40,
      inventoryTotal: 40,
      inventoryUnit: 'seats',
      status: 'Paused',
      views: 680,
      requests: 12,
      updatedAt: '2026-02-01T09:10:00',
      updatedLabel: 'Feb 01, 2026 9:10 AM',
      createdAt: '2026-01-05',
      createdBy: 'R. Sharma',
      expiresIn: 18,
    },
    {
      id: 'LST-10048',
      title: 'Airport Transfer - Luxury SUV',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Transfers',
      destination: 'Mumbai, India',
      route: 'Mumbai Airport - Hotel',
      travelStart: '2026-03-15',
      travelEnd: '2026-03-15',
      travelLabel: 'Mar 15, 2026',
      visibility: 'B2C',
      b2bPrice: null,
      b2cPrice: 45,
      priceUnit: 'trip',
      inventoryRemaining: 6,
      inventoryTotal: 10,
      inventoryUnit: 'vehicles',
      status: 'Active',
      views: 980,
      requests: 21,
      updatedAt: '2026-02-06T16:45:00',
      updatedLabel: 'Feb 06, 2026 4:45 PM',
      createdAt: '2026-01-15',
      createdBy: 'S. Patel',
      expiresIn: 10,
    },
    {
      id: 'LST-10052',
      title: 'Red Fort Guided Tour',
      image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Sightseeing',
      destination: 'Delhi, India',
      route: 'Red Fort - Old Delhi',
      travelStart: '2026-02-20',
      travelEnd: '2026-02-20',
      travelLabel: 'Feb 20, 2026',
      visibility: 'Both',
      b2bPrice: 18,
      b2cPrice: 25,
      priceUnit: 'ticket',
      inventoryRemaining: 0,
      inventoryTotal: 30,
      inventoryUnit: 'tickets',
      status: 'Sold Out',
      views: 1520,
      requests: 45,
      updatedAt: '2026-02-03T11:05:00',
      updatedLabel: 'Feb 03, 2026 11:05 AM',
      createdAt: '2026-01-12',
      createdBy: 'M. Verma',
      expiresIn: 0,
    },
    {
      id: 'LST-10067',
      title: 'Bali Honeymoon Package',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Packages',
      destination: 'Bali, Indonesia',
      route: 'Ubud - Seminyak',
      travelStart: '2026-04-05',
      travelEnd: '2026-04-12',
      travelLabel: 'Apr 05-12, 2026',
      visibility: 'Both',
      b2bPrice: 720,
      b2cPrice: 880,
      priceUnit: 'package',
      inventoryRemaining: 20,
      inventoryTotal: 20,
      inventoryUnit: 'packages',
      status: 'Draft',
      views: 120,
      requests: 4,
      updatedAt: '2026-01-28T18:30:00',
      updatedLabel: 'Jan 28, 2026 6:30 PM',
      createdAt: '2026-01-28',
      createdBy: 'L. Duarte',
      expiresIn: 30,
    },
    {
      id: 'LST-10072',
      title: 'Dubai City Pass',
      image: 'https://images.unsplash.com/photo-1489516408517-0c0a15662682?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Sightseeing',
      destination: 'Dubai, UAE',
      route: 'City Pass',
      travelStart: '2026-02-10',
      travelEnd: '2026-02-15',
      travelLabel: 'Feb 10-15, 2026',
      visibility: 'B2C',
      b2bPrice: null,
      b2cPrice: 130,
      priceUnit: 'pass',
      inventoryRemaining: 12,
      inventoryTotal: 50,
      inventoryUnit: 'passes',
      status: 'Expired',
      views: 520,
      requests: 9,
      updatedAt: '2026-01-20T10:00:00',
      updatedLabel: 'Jan 20, 2026 10:00 AM',
      createdAt: '2025-12-15',
      createdBy: 'A. Lee',
      expiresIn: 0,
    },
    {
      id: 'LST-10083',
      title: 'Zurich Corporate Flight Block',
      image: 'https://images.unsplash.com/photo-1489516408517-0c0a15662682?auto=format&fit=crop&w=800&q=80',
      serviceType: 'Flights',
      destination: 'Zurich, Switzerland',
      route: 'ZRH - LHR',
      travelStart: '2026-03-30',
      travelEnd: '2026-03-30',
      travelLabel: 'Mar 30, 2026',
      visibility: 'B2B',
      b2bPrice: 420,
      b2cPrice: null,
      priceUnit: 'seat',
      inventoryRemaining: 5,
      inventoryTotal: 12,
      inventoryUnit: 'seats',
      status: 'Active',
      views: 310,
      requests: 6,
      updatedAt: '2026-02-04T13:15:00',
      updatedLabel: 'Feb 04, 2026 1:15 PM',
      createdAt: '2026-01-22',
      createdBy: 'C. Stein',
      expiresIn: 14,
    },
  ];

  const statusTabs = ['All', 'Active', 'Draft', 'Paused', 'Expired', 'Sold Out'];
  const statusCounts = listings.reduce(
    (acc, listing) => {
      const status = listing.inventoryRemaining === 0 ? 'Sold Out' : listing.status;
      acc[status] = (acc[status] || 0) + 1;
      acc.All += 1;
      return acc;
    },
    { All: 0 }
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredListings = listings.filter((listing) => {
    const listingStatus = listing.inventoryRemaining === 0 ? 'Sold Out' : listing.status;
    if (activeStatus !== 'All' && listingStatus !== activeStatus) {
      return false;
    }
    if (statusFilter !== 'All' && listingStatus !== statusFilter) {
      return false;
    }
    if (serviceFilter !== 'All' && listing.serviceType !== serviceFilter) {
      return false;
    }
    if (visibilityFilter !== 'All' && listing.visibility !== visibilityFilter) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${listing.title} ${listing.destination} ${listing.id}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    if (dateFrom && new Date(listing.createdAt) < new Date(dateFrom)) {
      return false;
    }
    if (dateTo && new Date(listing.createdAt) > new Date(dateTo)) {
      return false;
    }
    return true;
  });

  const sortedListings = [...filteredListings].sort((a, b) => {
    switch (sortBy) {
      case 'Oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'Most viewed':
        return b.views - a.views;
      case 'Most requested':
        return b.requests - a.requests;
      case 'Expiring soon':
        return (a.expiresIn || 999) - (b.expiresIn || 999);
      case 'Newest':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const visibleIds = sortedListings.map((listing) => listing.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const hasSelection = selectedIds.length > 0;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const clearFilters = () => {
    setSearchQuery('');
    setServiceFilter('All');
    setVisibilityFilter('All');
    setStatusFilter('All');
    setSortBy('Newest');
    setDateFrom('');
    setDateTo('');
  };

  const handlePauseResume = (listing) => {
    const nextAction = listing.status === 'Paused' ? 'resumed' : 'paused';
    setToast({ message: `${listing.title} ${nextAction}.`, id: listing.id });
  };

  const statusStyles = {
    Active: 'bg-green-50 text-green-700 border-green-200',
    Draft: 'bg-gray-50 text-gray-600 border-gray-200',
    Paused: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    Expired: 'bg-slate-100 text-slate-600 border-slate-200',
    'Sold Out': 'bg-red-50 text-red-600 border-red-200',
  };

  const visibilityStyles = {
    B2B: 'bg-blue-50 text-blue-600 border-blue-200',
    B2C: 'bg-purple-50 text-purple-600 border-purple-200',
    Both: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  const cardStatusStyles = {
    Active: 'bg-green-100 text-green-800',
    Draft: 'bg-gray-100 text-gray-700',
    Paused: 'bg-yellow-100 text-yellow-800',
    Expired: 'bg-gray-200 text-gray-700',
    'Sold Out': 'bg-red-100 text-red-800',
  };

  const cardVisibilityStyles = {
    B2B: 'bg-blue-100 text-blue-800',
    B2C: 'bg-purple-100 text-purple-800',
    Both: 'bg-orange-100 text-orange-800',
  };

  const serviceIcons = {
    Hotels: { icon: 'ri-hotel-line', bg: 'bg-blue-100', text: 'text-blue-600' },
    Flights: { icon: 'ri-plane-line', bg: 'bg-sky-100', text: 'text-sky-600' },
    Transfers: { icon: 'ri-car-line', bg: 'bg-green-100', text: 'text-green-600' },
    Sightseeing: { icon: 'ri-camera-line', bg: 'bg-purple-100', text: 'text-purple-600' },
    Insurance: { icon: 'ri-shield-line', bg: 'bg-amber-100', text: 'text-amber-700' },
    Packages: { icon: 'ri-briefcase-4-line', bg: 'bg-orange-100', text: 'text-orange-600' },
  };

  const renderPricing = (listing) => {
    const b2bValue = listing.b2bPrice ?? '--';
    const b2cValue = listing.b2cPrice ?? '--';
    if (listing.visibility === 'B2B') {
      return <div className="text-xs text-gray-600">B2B: ${b2bValue} / {listing.priceUnit}</div>;
    }
    if (listing.visibility === 'B2C') {
      return <div className="text-xs text-gray-600">B2C: ${b2cValue} / {listing.priceUnit}</div>;
    }
    return (
      <div className="space-y-1 text-xs text-gray-600">
        <div>B2B: ${b2bValue} / {listing.priceUnit}</div>
        <div>B2C: ${b2cValue} / {listing.priceUnit}</div>
      </div>
    );
  };

  const renderInventory = (listing) => {
    const total = listing.inventoryTotal ? listing.inventoryTotal : '--';
    return (
      <div className="text-xs text-gray-600">
        {listing.inventoryRemaining} / {total} {listing.inventoryUnit}
      </div>
    );
  };

  const renderEmptyState = (title, description, action) => (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 mb-4">
        <i className="ri-inbox-2-line text-xl"></i>
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1">{description}</p>
      {action}
    </div>
  );

  return (
    <div className="space-y-4">

      <div className="flex items-center mb-3 gap-3">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm sticky top-20 z-20 flex-1">
          <div className="flex items-center border-b border-gray-200">
            {statusTabs.map((status) => {
              const isActive = activeStatus === status;
              return (
                <button
                  key={status}
                  onClick={() => setActiveStatus(status)}
                  className={`flex items-center space-x-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-orange-500 text-orange-600 bg-orange-50'
                      : 'border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300'
                  }`}
                >
                  {status === 'All' && <i className="ri-apps-line text-sm"></i>}
                  {status === 'Active' && <i className="ri-check-circle-line text-sm"></i>}
                  {status === 'Draft' && <i className="ri-file-text-line text-sm"></i>}
                  {status === 'Expired' && <i className="ri-time-line text-sm"></i>}
                  {status === 'Sold Out' && <i className="ri-shopping-cart-line text-sm"></i>}
                  <span>{status}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white p-1 text-sm">
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-3.5 rounded-md font-semibold ${
              viewMode === 'table' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Table View
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-3.5 rounded-md font-semibold ${
              viewMode === 'cards' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Card View
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Search by listing title, destination, ID..."
            />
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Service Type</label>
            <select
              value={serviceFilter}
              onChange={(event) => setServiceFilter(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
            >
              <option>All</option>
              <option>Hotels</option>
              <option>Flights</option>
              <option>Transfers</option>
              <option>Sightseeing</option>
              <option>Insurance</option>
              <option>Packages</option>
            </select>
          </div>
          <div className="min-w-[140px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Visibility</label>
            <select
              value={visibilityFilter}
              onChange={(event) => setVisibilityFilter(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
            >
              <option>All</option>
              <option>B2B</option>
              <option>B2C</option>
              <option>Both</option>
            </select>
          </div>
          <div className="min-w-[140px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
            >
              <option>All</option>
              <option>Active</option>
              <option>Draft</option>
              <option>Paused</option>
              <option>Expired</option>
              <option>Sold Out</option>
            </select>
          </div>
          <div className="min-w-[220px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Created Date</label>
            <div className="mt-1 flex gap-2">
              <input
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
              <input
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sort</label>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
            >
              <option>Newest</option>
              <option>Oldest</option>
              <option>Most viewed</option>
              <option>Most requested</option>
              <option>Expiring soon</option>
            </select>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={() => setIsFilterOpen(true)}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              More Filters
            </button>
            <button onClick={clearFilters} className="text-xs font-semibold text-gray-500 hover:text-gray-700">
              Clear
            </button>
          </div>
        </div>
      </div>

      {listings.length === 0
        ? renderEmptyState(
            'Post your first inventory',
            'Create your first listing to start selling in the marketplace.',
            <div className="mt-4">
              <Link
                to="/admin/marketplace/post"
                className="inline-flex items-center justify-center rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
              >
                <i className="ri-add-line mr-2"></i>Post Inventory
              </Link>
            </div>
          )
        : null}

      {listings.length > 0 && sortedListings.length === 0
        ? renderEmptyState(
            'No results',
            'No listings match the selected filters.',
            <div className="mt-4">
              <button
                onClick={clearFilters}
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Clear filters
              </button>
            </div>
          )
        : null}

      {listings.length > 0 && sortedListings.length > 0 && viewMode === 'table' ? (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          {hasSelection ? (
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-orange-50 border-b border-orange-100 px-4 py-2 text-sm">
              <div className="text-orange-700 font-semibold">{selectedIds.length} selected</div>
              <div className="flex flex-wrap items-center gap-2">
                <button className="px-3 py-1.5 text-xs font-semibold border border-orange-200 rounded-lg text-orange-700 bg-white hover:bg-orange-100">
                  Bulk Pause
                </button>
                <button className="px-3 py-1.5 text-xs font-semibold border border-orange-200 rounded-lg text-orange-700 bg-white hover:bg-orange-100">
                  Bulk Resume
                </button>
                <button
                  onClick={() => setVisibilityModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold border border-orange-200 rounded-lg text-orange-700 bg-white hover:bg-orange-100"
                >
                  Bulk Change Visibility
                </button>
                <button
                  onClick={() => setPricingModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold border border-orange-200 rounded-lg text-orange-700 bg-white hover:bg-orange-100"
                >
                  Bulk Update Pricing
                </button>
                <button className="px-3 py-1.5 text-xs font-semibold border border-orange-200 rounded-lg text-orange-700 bg-white hover:bg-orange-100">
                  Bulk Expire
                </button>
              </div>
            </div>
          ) : null}
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3">
                  <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                </th>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">Service Type</th>
                <th className="px-4 py-3">Destination / Route</th>
                <th className="px-4 py-3">Travel Dates</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3">Inventory</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Performance</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {sortedListings.map((listing) => {
                const listingStatus = listing.inventoryRemaining === 0 ? 'Sold Out' : listing.status;
                const expiringSoon = listing.expiresIn > 0 && listing.expiresIn <= 7 && listingStatus === 'Active';
                return (
                  <tr key={listing.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(listing.id)}
                        onChange={() => toggleSelectOne(listing.id)}
                        className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={listing.image}
                          alt={listing.title}
                          className="h-12 w-16 rounded-lg object-cover border border-gray-200"
                        />
                        <div>
                          <div className="font-semibold text-gray-900">{listing.title}</div>
                          <div className="text-xs text-gray-500">
                            {listing.id} - Created by {listing.createdBy}
                            {listing.expiresIn ? ` - Expires in ${listing.expiresIn} days` : ''}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {expiringSoon ? (
                              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full bg-orange-50 text-orange-600 border border-orange-200">
                                Expiring soon
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{listing.serviceType}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-700">{listing.destination}</div>
                      <div className="text-xs text-gray-500">{listing.route}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{listing.travelLabel}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${visibilityStyles[listing.visibility]}`}>
                        {listing.visibility}
                      </span>
                    </td>
                    <td className="px-4 py-3">{renderPricing(listing)}</td>
                    <td className="px-4 py-3">{renderInventory(listing)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${statusStyles[listingStatus]}`}>
                        {listingStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-gray-500">Views: {listing.views}</div>
                      <div className="text-xs text-gray-500">Requests: {listing.requests}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{listing.updatedLabel}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="h-8 w-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                          <i className="ri-eye-line text-gray-600"></i>
                        </button>
                        <Link to="/admin/marketplace/post" className="h-8 w-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                          <i className="ri-edit-line text-gray-600"></i>
                        </Link>
                        <details className="relative">
                          <summary className="list-none h-8 w-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <i className="ri-more-2-fill text-gray-600"></i>
                          </summary>
                          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                            <button
                              onClick={() => handlePauseResume(listing)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                            >
                              {listing.status === 'Paused' ? 'Resume' : 'Pause'}
                            </button>
                            <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">Duplicate</button>
                            <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">Expire</button>
                            <Link to={`/admin/marketplace/requests?listing=${listing.id}`} className="block px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                              Open Requests
                            </Link>
                            <Link to={`/admin/marketplace/deals?listing=${listing.id}`} className="block px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                              Open Deals
                            </Link>
                            {listing.status === 'Draft' ? (
                              <button className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">Delete</button>
                            ) : null}
                          </div>
                        </details>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {listings.length > 0 && sortedListings.length > 0 && viewMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sortedListings.map((listing) => {
            const listingStatus = listing.inventoryRemaining === 0 ? 'Sold Out' : listing.status;
            const expiringSoon = listing.expiresIn > 0 && listing.expiresIn <= 7 && listingStatus === 'Active';
            const icon = serviceIcons[listing.serviceType] || serviceIcons.Packages;
            const primaryPrice = listing.visibility === 'B2C' ? listing.b2cPrice : listing.b2bPrice;
            return (
              <div key={listing.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                <div className="relative h-48 bg-gray-100">
                  <img src={listing.image} alt={listing.title} className="w-full h-full object-cover object-top" />
                  <div className="absolute top-3 left-3 flex items-center space-x-1">
                    <div className={`w-6 h-6 flex items-center justify-center rounded-full ${icon.bg}`}>
                      <i className={`${icon.icon} text-xs ${icon.text}`}></i>
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 flex flex-col space-y-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${cardStatusStyles[listingStatus]}`}>
                      {listingStatus}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${cardVisibilityStyles[listing.visibility]}`}>
                      {listing.visibility}
                    </span>
                    {expiringSoon ? (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Expiring Soon
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="p-4">
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">{listing.title}</h3>
                  </div>
                  <div className="space-y-1 mb-3 text-xs text-gray-600">
                    <div className="flex items-center">
                      <i className="ri-map-pin-line mr-1"></i>
                      <span>{listing.destination}</span>
                    </div>
                    <div className="flex items-center">
                      <i className="ri-calendar-line mr-1"></i>
                      <span>{listing.travelLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <i className="ri-group-line mr-1"></i>
                        <span>{listing.inventoryRemaining} {listing.inventoryUnit}</span>
                      </div>
                      <span className="text-gray-500">{listing.visibility === 'Both' ? 'B2B + B2C' : listing.visibility}</span>
                    </div>
                  </div>
                  <div className="mb-3 pb-3 border-b border-gray-100">
                    <div className="flex items-baseline">
                      <span className="text-lg font-bold text-gray-900">${primaryPrice}</span>
                      <span className="text-sm text-gray-600 ml-1">/{listing.priceUnit}</span>
                      <span className="text-xs text-gray-500 ml-2">{listing.visibility === 'B2C' ? 'B2C' : 'B2B'}</span>
                    </div>
                    {listing.visibility === 'Both' ? (
                      <div className="text-sm text-gray-600">B2C: ${listing.b2cPrice} / {listing.priceUnit}</div>
                    ) : null}
                  </div>
                  <div className="mb-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">Views {listing.views}</span>
                      <span className="text-gray-600">Requests {listing.requests}</span>
                    </div>
                    <span className="text-gray-500">Updated {listing.updatedLabel}</span>
                  </div>
                  <div className="flex space-x-2">
                    <button className="flex-1 bg-orange-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors">View</button>
                    <Link to="/admin/marketplace/post" className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors text-center">
                      Edit
                    </Link>
                    <button
                      onClick={() => handlePauseResume(listing)}
                      className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                    >
                      {listing.status === 'Paused' ? 'Resume' : 'Pause'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {listings.length > 0 && sortedListings.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between mt-8 bg-white rounded-lg border border-gray-200 px-6 py-4">
          <div className="text-sm text-gray-600">Showing 1-16 of 284</div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Previous</button>
            <button className="px-3 py-2 text-sm bg-orange-600 text-white rounded-lg">1</button>
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">2</button>
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">3</button>
            <span className="px-2 text-gray-400">...</span>
            <button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Next</button>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Page size:</span>
            <select className="border border-gray-300 rounded px-2 py-1 pr-8">
              <option value="16">16</option>
              <option value="24">24</option>
              <option value="32">32</option>
              <option value="48">48</option>
            </select>
          </div>
        </div>
      ) : null}

      {isFilterOpen ? (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setIsFilterOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">More Filters</h3>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="h-9 w-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Destination / Country</label>
                <input
                  value={destinationFilter}
                  onChange={(event) => setDestinationFilter(event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Mumbai, India"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={verifiedReadyOnly}
                  onChange={(event) => setVerifiedReadyOnly(event.target.checked)}
                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                />
                Show only verified-ready listings
              </label>
              <div>
                <label className="text-sm font-semibold text-gray-700">Price Range (B2B)</label>
                <div className="flex items-center gap-3 mt-2">
                  <input
                    type="range"
                    min="0"
                    max="5000"
                    value={b2bPriceMax}
                    onChange={(event) => setB2bPriceMax(Number(event.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-500">${b2bPriceMax}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Price Range (B2C)</label>
                <div className="flex items-center gap-3 mt-2">
                  <input
                    type="range"
                    min="0"
                    max="5000"
                    value={b2cPriceMax}
                    onChange={(event) => setB2cPriceMax(Number(event.target.value))}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-500">${b2cPriceMax}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Refundability</label>
                <select
                  value={refundability}
                  onChange={(event) => setRefundability(event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                >
                  <option>All</option>
                  <option>Refundable</option>
                  <option>Non-refundable</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Expiry Date Range</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={expiryFrom}
                    onChange={(event) => setExpiryFrom(event.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <input
                    type="date"
                    value={expiryTo}
                    onChange={(event) => setExpiryTo(event.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Inventory Quantity Range</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={inventoryMin}
                    onChange={(event) => setInventoryMin(event.target.value)}
                    placeholder="Min"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <input
                    type="number"
                    value={inventoryMax}
                    onChange={(event) => setInventoryMax(event.target.value)}
                    placeholder="Max"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Listing Created By</label>
                <select
                  value={createdByFilter}
                  onChange={(event) => setCreatedByFilter(event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                >
                  <option>All</option>
                  <option>A. Khan</option>
                  <option>R. Sharma</option>
                  <option>S. Patel</option>
                  <option>M. Verma</option>
                  <option>L. Duarte</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {visibilityModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setVisibilityModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Change Visibility</h3>
            <p className="text-sm text-gray-500 mb-4">Apply a visibility rule to selected listings.</p>
            <div className="space-y-3">
              {['B2B', 'B2C', 'Both'].map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="visibility-option"
                    defaultChecked={option === 'Both'}
                    className="h-4 w-4 text-orange-600 border-gray-300"
                  />
                  {option}
                </label>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button onClick={() => setVisibilityModalOpen(false)} className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button className="px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                Apply Visibility
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pricingModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setPricingModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Update Pricing</h3>
            <p className="text-sm text-gray-500 mb-4">Update pricing for selected listings.</p>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Visibility</label>
                <div className="mt-2 flex flex-wrap gap-3">
                  {['B2B', 'B2C', 'Both'].map((option) => (
                    <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="radio"
                        name="pricing-visibility"
                        checked={pricingVisibility === option}
                        onChange={() => setPricingVisibility(option)}
                        className="h-4 w-4 text-orange-600 border-gray-300"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
              {(pricingVisibility === 'B2B' || pricingVisibility === 'Both') ? (
                <div>
                  <label className="text-sm font-semibold text-gray-700">B2B Net Price</label>
                  <input
                    type="number"
                    placeholder="Enter B2B price"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              ) : null}
              {(pricingVisibility === 'B2C' || pricingVisibility === 'Both') ? (
                <div>
                  <label className="text-sm font-semibold text-gray-700">B2C Public Price</label>
                  <input
                    type="number"
                    placeholder="Enter B2C price"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              ) : null}
              <p className="text-xs text-gray-500">Both visibility requires both B2B and B2C prices.</p>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button onClick={() => setPricingModalOpen(false)} className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button className="px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                Apply Pricing
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-6 right-6 z-50 bg-white border border-gray-200 shadow-lg rounded-lg px-4 py-3 flex items-center gap-3">
          <div className="text-sm text-gray-700">{toast.message}</div>
          <button className="text-sm font-semibold text-orange-600 hover:text-orange-700">Undo</button>
          <button onClick={() => setToast(null)} className="text-gray-400 hover:text-gray-600">
            <i className="ri-close-line"></i>
          </button>
        </div>
      ) : null}
    </div>
  );
}


export function MarketplaceRequestsChats() {
  const [activeTab, setActiveTab] = React.useState('All');
  const [selectedId, setSelectedId] = React.useState('REQ-2401');
  const [unreadOnly, setUnreadOnly] = React.useState(false);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [showCounterForm, setShowCounterForm] = React.useState(false);
  const [dealModalOpen, setDealModalOpen] = React.useState(false);
  const [roleFilter, setRoleFilter] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [serviceFilter, setServiceFilter] = React.useState('All');
  const [destinationFilter, setDestinationFilter] = React.useState('');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [priceMin, setPriceMin] = React.useState('');
  const [priceMax, setPriceMax] = React.useState('');
  const [verifiedOnly, setVerifiedOnly] = React.useState(false);
  const [idFilter, setIdFilter] = React.useState('');

  const threads = [
    {
      id: 'REQ-2401',
      role: 'Seller',
      counterparty: 'Aarav Tours',
      counterpartyRating: '4.6',
      listingTitle: 'Taj Mahal Palace - Deluxe Room',
      listingId: 'LST-10021',
      serviceType: 'Hotels',
      destination: 'Mumbai, India',
      status: 'New',
      lastMessage: 'Can you offer 2 more nights with the same rate?',
      timestamp: '2m ago',
      unread: true,
      requestedPrice: 110,
      requestedQuantity: 5,
      requestedDates: 'Mar 12-18, 2026',
      createdDate: '2026-02-06',
      source: 'B2B agent',
      verified: true,
      listingImage: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb2101d?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Mar 12-18, 2026',
      inventoryQty: '12 rooms',
      visibility: 'Both',
      offer: {
        by: 'Buyer',
        price: 105,
        quantity: 5,
        validity: '48h',
      },
      messages: [
        { id: 'm1', from: 'them', text: 'We need a luxury hotel for a VIP group.', time: '09:10 AM' },
        { id: 'm2', from: 'me', text: 'Sure. We can confirm 5 rooms with breakfast.', time: '09:12 AM' },
        { id: 'm3', from: 'system', text: 'Offer sent: $110 / night for 5 rooms.', time: '09:13 AM' },
        { id: 'm4', from: 'them', text: 'Can you offer 2 more nights with the same rate?', time: '09:18 AM' },
      ],
      timeline: ['Request created', 'Offer sent', 'Awaiting response'],
    },
    {
      id: 'REQ-2402',
      role: 'Buyer',
      counterparty: 'Sky Connect Agency',
      counterpartyRating: '4.3',
      listingTitle: 'Air India - DEL to BOM',
      listingId: 'LST-10034',
      serviceType: 'Flights',
      destination: 'DEL - BOM',
      status: 'Negotiating',
      lastMessage: 'We can hold 20 seats until tonight.',
      timestamp: '18m ago',
      unread: false,
      requestedPrice: 82,
      requestedQuantity: 20,
      requestedDates: 'Mar 22, 2026',
      createdDate: '2026-02-05',
      source: 'B2B agent',
      verified: true,
      listingImage: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Mar 22, 2026',
      inventoryQty: '40 seats',
      visibility: 'B2B',
      offer: {
        by: 'Seller',
        price: 85,
        quantity: 20,
        validity: '12h',
      },
      messages: [
        { id: 'm1', from: 'them', text: 'Seats are available. Can you confirm at $85?', time: '08:40 AM' },
        { id: 'm2', from: 'me', text: 'Can you do $82 for 20 seats?', time: '08:43 AM' },
        { id: 'm3', from: 'system', text: 'Counter offer sent: $82 / seat for 20 seats.', time: '08:44 AM' },
      ],
      timeline: ['Request created', 'Countered', 'Negotiating'],
    },
    {
      id: 'REQ-2403',
      role: 'Seller',
      counterparty: 'Zenith Holidays',
      counterpartyRating: '4.8',
      listingTitle: 'Airport Transfer - Luxury SUV',
      listingId: 'LST-10048',
      serviceType: 'Transfers',
      destination: 'Mumbai Airport - Hotel',
      status: 'Countered',
      lastMessage: 'We can do $45 with 3 vehicles.',
      timestamp: '2h ago',
      unread: false,
      requestedPrice: 42,
      requestedQuantity: 3,
      requestedDates: 'Mar 15, 2026',
      createdDate: '2026-02-04',
      source: 'B2C website',
      verified: false,
      listingImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Mar 15, 2026',
      inventoryQty: '6 vehicles',
      visibility: 'B2C',
      offer: {
        by: 'Seller',
        price: 45,
        quantity: 3,
        validity: '24h',
      },
      messages: [
        { id: 'm1', from: 'them', text: 'Can you do $42 for 3 SUVs?', time: '07:18 AM' },
        { id: 'm2', from: 'me', text: 'We can do $45 for 3 vehicles.', time: '07:20 AM' },
        { id: 'm3', from: 'system', text: 'Offer updated: $45 / trip for 3 vehicles.', time: '07:21 AM' },
      ],
      timeline: ['Request created', 'Countered'],
    },
    {
      id: 'REQ-2404',
      role: 'Seller',
      counterparty: 'Heritage Tours India',
      counterpartyRating: '4.7',
      listingTitle: 'Red Fort Guided Tour',
      listingId: 'LST-10052',
      serviceType: 'Sightseeing',
      destination: 'Delhi, India',
      status: 'Accepted',
      lastMessage: 'Thanks, proceeding to deal.',
      timestamp: '1d ago',
      unread: false,
      requestedPrice: 22,
      requestedQuantity: 10,
      requestedDates: 'Feb 20, 2026',
      createdDate: '2026-02-02',
      source: 'B2B agent',
      verified: true,
      listingImage: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Feb 20, 2026',
      inventoryQty: '0 tickets',
      visibility: 'Both',
      offer: {
        by: 'Buyer',
        price: 22,
        quantity: 10,
        validity: '24h',
      },
      messages: [
        { id: 'm1', from: 'them', text: 'We can pay $22 per ticket.', time: 'Yesterday 03:40 PM' },
        { id: 'm2', from: 'me', text: 'Accepted. Moving to deal.', time: 'Yesterday 03:42 PM' },
        { id: 'm3', from: 'system', text: 'Request accepted.', time: 'Yesterday 03:43 PM' },
      ],
      timeline: ['Request created', 'Offer accepted'],
      listingExpired: true,
    },
    {
      id: 'REQ-2405',
      role: 'Buyer',
      counterparty: 'Premium Travel Co.',
      counterpartyRating: '4.9',
      listingTitle: 'Bali Honeymoon Package',
      listingId: 'LST-10067',
      serviceType: 'Packages',
      destination: 'Bali, Indonesia',
      status: 'Converted',
      lastMessage: 'Deal created, confirming vouchers.',
      timestamp: '2d ago',
      unread: false,
      requestedPrice: 860,
      requestedQuantity: 2,
      requestedDates: 'Apr 05-12, 2026',
      createdDate: '2026-01-30',
      source: 'B2B agent',
      verified: true,
      listingImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Apr 05-12, 2026',
      inventoryQty: '20 packages',
      visibility: 'Both',
      offer: {
        by: 'Seller',
        price: 880,
        quantity: 2,
        validity: '24h',
      },
      messages: [
        { id: 'm1', from: 'system', text: 'Deal created from accepted request.', time: '2d ago' },
      ],
      timeline: ['Request created', 'Accepted', 'Converted'],
      listingDeleted: true,
    },
    {
      id: 'REQ-2406',
      role: 'Seller',
      counterparty: 'Global Corporate',
      counterpartyRating: '4.2',
      listingTitle: 'Zurich Corporate Flight Block',
      listingId: 'LST-10083',
      serviceType: 'Flights',
      destination: 'ZRH - LHR',
      status: 'Closed',
      lastMessage: 'Client cancelled. Closing request.',
      timestamp: '3d ago',
      unread: false,
      requestedPrice: 400,
      requestedQuantity: 6,
      requestedDates: 'Mar 30, 2026',
      createdDate: '2026-01-28',
      source: 'B2B agent',
      verified: false,
      listingImage: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
      listingDates: 'Mar 30, 2026',
      inventoryQty: '5 seats',
      visibility: 'B2B',
      offer: {
        by: 'Buyer',
        price: 400,
        quantity: 6,
        validity: '12h',
      },
      messages: [
        { id: 'm1', from: 'them', text: 'Client cancelled, closing.', time: '3d ago' },
        { id: 'm2', from: 'system', text: 'Request closed.', time: '3d ago' },
      ],
      timeline: ['Request created', 'Closed'],
    },
  ];

  const serviceIcons = {
    Hotels: { icon: 'ri-hotel-line', bg: 'bg-blue-100', text: 'text-blue-600' },
    Flights: { icon: 'ri-plane-line', bg: 'bg-sky-100', text: 'text-sky-600' },
    Transfers: { icon: 'ri-car-line', bg: 'bg-green-100', text: 'text-green-600' },
    Sightseeing: { icon: 'ri-camera-line', bg: 'bg-purple-100', text: 'text-purple-600' },
    Insurance: { icon: 'ri-shield-line', bg: 'bg-amber-100', text: 'text-amber-700' },
    Packages: { icon: 'ri-briefcase-4-line', bg: 'bg-orange-100', text: 'text-orange-600' },
  };

  const statusStyles = {
    New: 'bg-green-50 text-green-700 border-green-200',
    Negotiating: 'bg-orange-50 text-orange-600 border-orange-200',
    Countered: 'bg-blue-50 text-blue-600 border-blue-200',
    Accepted: 'bg-green-50 text-green-700 border-green-200',
    Rejected: 'bg-red-50 text-red-600 border-red-200',
    Converted: 'bg-purple-50 text-purple-600 border-purple-200',
    Closed: 'bg-gray-100 text-gray-600 border-gray-200',
  };

  const roleStyles = {
    Buyer: 'bg-blue-50 text-blue-600 border-blue-200',
    Seller: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  const tabConfig = [
    { key: 'All', label: 'All' },
    { key: 'Incoming', label: 'Incoming' },
    { key: 'Outgoing', label: 'Outgoing' },
    { key: 'Negotiating', label: 'Negotiating' },
    { key: 'Converted', label: 'Converted' },
    { key: 'Closed', label: 'Closed' },
  ];

  const matchesTab = (thread, tabKey) => {
    if (tabKey === 'All') return true;
    if (tabKey === 'Incoming') return thread.role === 'Seller';
    if (tabKey === 'Outgoing') return thread.role === 'Buyer';
    if (tabKey === 'Negotiating') return ['Negotiating', 'Countered'].includes(thread.status);
    if (tabKey === 'Converted') return thread.status === 'Converted';
    if (tabKey === 'Closed') return ['Rejected', 'Closed'].includes(thread.status);
    return true;
  };

  const tabCounts = tabConfig.reduce((acc, tab) => {
    acc[tab.key] = threads.filter((thread) => matchesTab(thread, tab.key)).length;
    return acc;
  }, {});

  const filteredThreads = threads.filter((thread) => {
    if (!matchesTab(thread, activeTab)) return false;
    if (unreadOnly && !thread.unread) return false;
    if (roleFilter !== 'All' && thread.role !== roleFilter) return false;
    if (statusFilter !== 'All' && thread.status !== statusFilter) return false;
    if (serviceFilter !== 'All' && thread.serviceType !== serviceFilter) return false;
    if (destinationFilter && !thread.destination.toLowerCase().includes(destinationFilter.toLowerCase())) return false;
    if (idFilter) {
      const haystack = `${thread.id} ${thread.listingId}`.toLowerCase();
      if (!haystack.includes(idFilter.toLowerCase())) return false;
    }
    if (dateFrom && new Date(thread.createdDate) < new Date(dateFrom)) return false;
    if (dateTo && new Date(thread.createdDate) > new Date(dateTo)) return false;
    if (priceMin && thread.requestedPrice < Number(priceMin)) return false;
    if (priceMax && thread.requestedPrice > Number(priceMax)) return false;
    if (verifiedOnly && !thread.verified) return false;
    return true;
  });

  const selectedThread = filteredThreads.find((thread) => thread.id === selectedId) || filteredThreads[0] || null;

  React.useEffect(() => {
    if (!selectedThread && filteredThreads.length > 0) {
      setSelectedId(filteredThreads[0].id);
    }
  }, [filteredThreads, selectedThread]);

  const isReadOnly = selectedThread ? ['Accepted', 'Converted', 'Rejected', 'Closed'].includes(selectedThread.status) : true;
  const canAccept = selectedThread && selectedThread.role === 'Seller' && ['New', 'Negotiating', 'Countered'].includes(selectedThread.status) && !selectedThread.listingExpired;
  const canCounter = selectedThread && selectedThread.role === 'Seller' && !['Converted', 'Closed', 'Rejected'].includes(selectedThread.status);
  const canReject = selectedThread && selectedThread.role === 'Seller' && !['Converted', 'Closed', 'Rejected'].includes(selectedThread.status);
  const canConvert = selectedThread && selectedThread.role === 'Seller' && selectedThread.status === 'Accepted';
  const canCancel = selectedThread && selectedThread.role === 'Buyer' && !['Converted', 'Closed', 'Rejected'].includes(selectedThread.status);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Requests & Chats</h3>
            <p className="text-sm text-gray-500 mt-1">Manage marketplace enquiries and negotiations</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setFiltersOpen(true)}
              className="h-10 w-10 border border-gray-300 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50"
            >
              <i className="ri-filter-3-line"></i>
            </button>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <button
                onClick={() => setUnreadOnly(!unreadOnly)}
                className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${
                  unreadOnly ? 'bg-orange-500' : 'bg-gray-200'
                }`}
              >
                <span className={`h-4 w-4 rounded-full bg-white transition-transform ${unreadOnly ? 'translate-x-4' : 'translate-x-0'}`}></span>
              </button>
              Unread only
            </label>
            <button className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Mark all as read</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)_320px] gap-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col min-h-[640px]">
          <div className="border-b border-gray-200 px-4 py-3">
            <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
              {tabConfig.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold border-b-2 ${
                      isActive ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
                        isActive ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      {tabCounts[tab.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredThreads.length === 0 ? (
              <div className="p-6 text-center">
                <div className="mx-auto h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 mb-3">
                  <i className="ri-inbox-2-line"></i>
                </div>
                <p className="text-sm font-semibold text-gray-900">No matching requests</p>
                <p className="text-xs text-gray-500 mt-1">Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredThreads.map((thread) => {
                  const icon = serviceIcons[thread.serviceType] || serviceIcons.Packages;
                  const isSelected = selectedThread && selectedThread.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      onClick={() => setSelectedId(thread.id)}
                      className={`w-full text-left px-4 py-4 hover:bg-gray-50 ${isSelected ? 'bg-orange-50/40' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-700">
                            {thread.counterparty.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                          </div>
                          {thread.unread ? <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-orange-500"></span> : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-sm font-semibold ${thread.unread ? 'text-gray-900' : 'text-gray-700'}`}>{thread.counterparty}</span>
                            <span className="text-xs text-gray-500">{thread.timestamp}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${roleStyles[thread.role]}`}>
                              {thread.role}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${statusStyles[thread.status]}`}>
                              {thread.status === 'Converted' ? 'Converted to Deal' : thread.status}
                            </span>
                          </div>
                          <div className="mt-2 text-sm font-medium text-gray-900 truncate">{thread.listingTitle}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                            <span className={`h-5 w-5 rounded-full flex items-center justify-center ${icon.bg}`}>
                              <i className={`${icon.icon} text-[10px] ${icon.text}`}></i>
                            </span>
                            <span className="truncate">{thread.destination}</span>
                          </div>
                          <div className={`mt-2 text-xs ${thread.unread ? 'text-gray-900 font-semibold' : 'text-gray-500'} truncate`}>
                            {thread.lastMessage}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="border-t border-gray-200 px-4 py-3 text-xs text-gray-500 flex items-center justify-between">
            <span>Showing {filteredThreads.length} threads</span>
            <button className="text-orange-600 font-semibold">Load more</button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col min-h-[640px] min-w-0">
          {selectedThread ? (
            <>
              <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link to={`/admin/marketplace/inventory?listing=${selectedThread.listingId}`} className="text-sm font-semibold text-gray-900 hover:text-orange-600">
                      {selectedThread.listingTitle} ({selectedThread.listingId})
                    </Link>
                    <div className="text-xs text-gray-500 mt-1">{selectedThread.counterparty} - Rating {selectedThread.counterpartyRating}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
                      <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-gray-50 text-gray-600" title="Call">
                        <i className="ri-phone-line"></i>
                      </button>
                      <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-gray-50 text-gray-600" title="Video Call">
                        <i className="ri-vidicon-line"></i>
                      </button>
                      <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-gray-50 text-gray-600" title="Email">
                        <i className="ri-mail-line"></i>
                      </button>
                      <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-gray-50 text-gray-600" title="WhatsApp">
                        <i className="ri-whatsapp-line"></i>
                      </button>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${roleStyles[selectedThread.role]}`}>
                      {selectedThread.role}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${statusStyles[selectedThread.status]}`}>
                      {selectedThread.status === 'Converted' ? 'Converted to Deal' : selectedThread.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {selectedThread.listingDeleted ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                    Listing has been deleted by the owner. Responses are read-only.
                  </div>
                ) : null}
                {selectedThread.listingExpired ? (
                  <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
                    Listing expired during negotiation. Accept actions are disabled.
                  </div>
                ) : null}

                {selectedThread.messages.map((message) => {
                  if (message.from === 'system') {
                    return (
                      <div key={message.id} className="text-center">
                        <span className="inline-flex items-center px-3 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                          {message.text}
                        </span>
                      </div>
                    );
                  }

                  const isMe = message.from === 'me';
                  return (
                    <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${isMe ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                        <div>{message.text}</div>
                        <div className={`mt-1 text-[10px] ${isMe ? 'text-orange-100' : 'text-gray-500'}`}>{message.time}</div>
                      </div>
                    </div>
                  );
                })}

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500">Offer by {selectedThread.offer.by}</div>
                      <div className="text-lg font-semibold text-gray-900">${selectedThread.offer.price}</div>
                      <div className="text-xs text-gray-500">Qty {selectedThread.offer.quantity} - Valid {selectedThread.offer.validity}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={selectedThread.offer.by === selectedThread.role || !canAccept}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                          selectedThread.offer.by === selectedThread.role || !canAccept
                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                            : 'border-green-200 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        Accept
                      </button>
                      <button
                        disabled={!canCounter}
                        onClick={() => setShowCounterForm(!showCounterForm)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                          canCounter ? 'border-orange-200 text-orange-700 hover:bg-orange-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Counter Offer
                      </button>
                      <button
                        disabled={!canReject}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                          canReject ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                  {showCounterForm ? (
                    <div className="mt-4 border-t border-gray-100 pt-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase">Price</label>
                          <input className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" type="number" placeholder="$" />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase">Validity</label>
                          <input className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" type="text" placeholder="24h" />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase">Notes</label>
                          <input className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" type="text" placeholder="Optional" />
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setShowCounterForm(false)} className="px-4 py-2 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                        <button className="px-4 py-2 text-xs font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Send Counter</button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="border-t border-gray-200 p-4">
                <div className="flex items-center gap-2">
                  <button className="h-10 w-10 border border-gray-300 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50">
                    <i className="ri-attachment-2"></i>
                  </button>
                  <input
                    disabled={isReadOnly}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder={isReadOnly ? 'Chat disabled for this request' : 'Type a message...'}
                  />
                  <button
                    disabled={isReadOnly}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg ${
                      isReadOnly ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-orange-600 text-white hover:bg-orange-700'
                    }`}
                  >
                    Send
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    disabled={isReadOnly}
                    className={`px-3 py-1.5 text-xs font-semibold border rounded-lg ${
                      isReadOnly ? 'border-gray-200 text-gray-400 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Send Offer
                  </button>
                  <button
                    disabled={isReadOnly}
                    className={`px-3 py-1.5 text-xs font-semibold border rounded-lg ${
                      isReadOnly ? 'border-gray-200 text-gray-400 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Request Revision
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">Select a request to view details.</div>
          )}
        </div>

        <div className="space-y-4">
          {selectedThread ? (
            <>
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Listing Snapshot</h4>
                <div className="flex items-center gap-3">
                  <img src={selectedThread.listingImage} alt={selectedThread.listingTitle} className="h-14 w-20 rounded-lg object-cover border border-gray-200" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{selectedThread.listingTitle}</p>
                    <p className="text-xs text-gray-500">{selectedThread.serviceType} - {selectedThread.listingDates}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div>Inventory: {selectedThread.inventoryQty}</div>
                  <div>Visibility: {selectedThread.visibility}</div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Request Summary</h4>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center justify-between">
                    <span>Requested price</span>
                    <span className="font-semibold text-gray-900">${selectedThread.requestedPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Quantity</span>
                    <span className="font-semibold text-gray-900">{selectedThread.requestedQuantity}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Requested dates</span>
                    <span className="font-semibold text-gray-900">{selectedThread.requestedDates}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Created</span>
                    <span className="font-semibold text-gray-900">{selectedThread.createdDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Source</span>
                    <span className="font-semibold text-gray-900">{selectedThread.source}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Action Panel</h4>
                <div className="space-y-2">
                  <button
                    disabled={!canAccept}
                    className={`w-full px-3 py-2 text-sm font-semibold rounded-lg ${
                      canAccept ? 'bg-orange-600 text-white hover:bg-orange-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Accept Request
                  </button>
                  <button
                    disabled={!canCounter}
                    onClick={() => setShowCounterForm(true)}
                    className={`w-full px-3 py-2 text-sm font-semibold rounded-lg border ${
                      canCounter ? 'border-orange-200 text-orange-600 hover:bg-orange-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Send Counter Offer
                  </button>
                  <button
                    disabled={!canReject}
                    className={`w-full px-3 py-2 text-sm font-semibold rounded-lg border ${
                      canReject ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Reject Request
                  </button>
                  <button
                    disabled={!canConvert}
                    onClick={() => setDealModalOpen(true)}
                    className={`w-full px-3 py-2 text-sm font-semibold rounded-lg border ${
                      canConvert ? 'border-gray-300 text-gray-700 hover:bg-gray-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Convert to Deal
                  </button>
                  {canCancel ? (
                    <button className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                      Cancel Request
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Activity Timeline</h4>
                <ul className="space-y-2 text-xs text-gray-600">
                  {selectedThread.timeline.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setFiltersOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
              <button
                onClick={() => setFiltersOpen(false)}
                className="h-9 w-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Role</label>
                <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Buyer</option>
                  <option>Seller</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Status</label>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>New</option>
                  <option>Negotiating</option>
                  <option>Countered</option>
                  <option>Accepted</option>
                  <option>Rejected</option>
                  <option>Converted</option>
                  <option>Closed</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Service Type</label>
                <select value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Hotels</option>
                  <option>Flights</option>
                  <option>Transfers</option>
                  <option>Sightseeing</option>
                  <option>Insurance</option>
                  <option>Packages</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Destination</label>
                <input value={destinationFilter} onChange={(event) => setDestinationFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Date range</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                  <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Price range</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input type="number" value={priceMin} onChange={(event) => setPriceMin(event.target.value)} placeholder="Min" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                  <input type="number" value={priceMax} onChange={(event) => setPriceMax(event.target.value)} placeholder="Max" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                Verified seller only
              </label>
              <div>
                <label className="text-sm font-semibold text-gray-700">Listing ID / Request ID</label>
                <input value={idFilter} onChange={(event) => setIdFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="REQ-2401" />
              </div>
              <button onClick={() => setFiltersOpen(false)} className="w-full px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Apply Filters</button>
            </div>
          </div>
        </div>
      ) : null}

      {dealModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setDealModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Convert this request into a Deal?</h3>
            <p className="text-sm text-gray-500 mb-4">This will lock the negotiated price and move the thread to Converted.</p>
            <div className="flex items-center justify-end gap-2">
              <button onClick={() => setDealModalOpen(false)} className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button className="px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Convert to Deal</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


export function MarketplaceDeals() {
  const [activeTab, setActiveTab] = React.useState('All');
  const [selectedDealId, setSelectedDealId] = React.useState('DL-5601');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('All');
  const [serviceFilter, setServiceFilter] = React.useState('All');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [sortBy, setSortBy] = React.useState('Newest');
  const [disputeOpen, setDisputeOpen] = React.useState(false);

  const deals = [
    {
      id: 'DL-5601',
      role: 'Seller',
      counterparty: 'Aarav Tours',
      counterpartyRating: '4.6',
      listingTitle: 'Taj Mahal Palace - Deluxe Room',
      listingId: 'LST-10021',
      serviceType: 'Hotels',
      destination: 'Mumbai, India',
      travelDates: 'Mar 12-18, 2026',
      amount: 2200,
      currency: 'USD',
      paymentStatus: 'Payment Pending',
      fulfilmentStatus: 'Not Started',
      stage: 'Pending Payment',
      createdAt: '2026-02-05',
      updatedAt: '2026-02-06',
      escrowState: 'Locked',
      paymentMode: 'Wallet',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-02-08',
      fulfilmentDeadline: '2026-03-10',
      buyer: { name: 'Aarav Tours', org: 'Aarav Travels', rating: '4.6' },
      seller: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      lineItems: [
        {
          type: 'Hotel',
          description: 'Taj Mahal Palace - Deluxe Room - 2N',
          dates: 'Mar 12-14, 2026',
          qty: '2 rooms',
          supplier: 'Taj Hotels',
          supplierRef: 'TJH-7789',
          voucherStatus: 'Not uploaded',
          status: 'Not Started',
        },
        {
          type: 'Hotel',
          description: 'Taj Mahal Palace - Deluxe Room - 4N',
          dates: 'Mar 14-18, 2026',
          qty: '3 rooms',
          supplier: 'Taj Hotels',
          supplierRef: 'TJH-7794',
          voucherStatus: 'Not uploaded',
          status: 'Not Started',
        },
      ],
      timeline: ['Request created', 'Offer accepted', 'Deal created'],
    },
    {
      id: 'DL-5602',
      role: 'Buyer',
      counterparty: 'Sky Connect Agency',
      counterpartyRating: '4.3',
      listingTitle: 'Air India - DEL to BOM',
      listingId: 'LST-10034',
      serviceType: 'Flights',
      destination: 'DEL - BOM',
      travelDates: 'Mar 22, 2026',
      amount: 1700,
      currency: 'USD',
      paymentStatus: 'Paid',
      fulfilmentStatus: 'In Progress',
      stage: 'In Fulfilment',
      createdAt: '2026-02-03',
      updatedAt: '2026-02-06',
      escrowState: 'Locked',
      paymentMode: 'Wallet',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-02-04',
      fulfilmentDeadline: '2026-03-20',
      buyer: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      seller: { name: 'Sky Connect Agency', org: 'Sky Connect', rating: '4.3' },
      lineItems: [
        {
          type: 'Flight',
          description: 'Air India - DEL to BOM - Economy',
          dates: 'Mar 22, 2026, 14:30',
          qty: '20 seats',
          supplier: 'Air India',
          supplierRef: 'AI-5521',
          voucherStatus: 'Uploaded',
          status: 'In Progress',
        },
      ],
      timeline: ['Request created', 'Offer accepted', 'Deal created', 'Payment completed', 'Voucher uploaded'],
    },
    {
      id: 'DL-5603',
      role: 'Seller',
      counterparty: 'Zenith Holidays',
      counterpartyRating: '4.8',
      listingTitle: 'Airport Transfer - Luxury SUV',
      listingId: 'LST-10048',
      serviceType: 'Transfers',
      destination: 'Mumbai, India',
      travelDates: 'Mar 15, 2026',
      amount: 540,
      currency: 'USD',
      paymentStatus: 'Paid',
      fulfilmentStatus: 'Completed',
      stage: 'Fulfilled',
      createdAt: '2026-02-01',
      updatedAt: '2026-02-05',
      escrowState: 'Partially released',
      paymentMode: 'Wallet',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-02-02',
      fulfilmentDeadline: '2026-03-14',
      buyer: { name: 'Zenith Holidays', org: 'Zenith Group', rating: '4.7' },
      seller: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      lineItems: [
        {
          type: 'Transfer',
          description: 'Airport Transfer - Luxury SUV',
          dates: 'Mar 15, 2026',
          qty: '3 vehicles',
          supplier: 'Elite Transfers',
          supplierRef: 'ET-3001',
          voucherStatus: 'Uploaded',
          status: 'Completed',
        },
      ],
      timeline: ['Request created', 'Offer accepted', 'Deal created', 'Payment completed', 'Fulfilled'],
    },
    {
      id: 'DL-5604',
      role: 'Buyer',
      counterparty: 'Heritage Tours India',
      counterpartyRating: '4.7',
      listingTitle: 'Red Fort Guided Tour',
      listingId: 'LST-10052',
      serviceType: 'Sightseeing',
      destination: 'Delhi, India',
      travelDates: 'Feb 20, 2026',
      amount: 250,
      currency: 'USD',
      paymentStatus: 'Paid',
      fulfilmentStatus: 'Completed',
      stage: 'Completed',
      createdAt: '2026-01-28',
      updatedAt: '2026-02-04',
      escrowState: 'Released',
      paymentMode: 'Wallet',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-01-29',
      fulfilmentDeadline: '2026-02-19',
      buyer: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      seller: { name: 'Heritage Tours India', org: 'Heritage Tours', rating: '4.7' },
      lineItems: [
        {
          type: 'Sightseeing',
          description: 'Red Fort Guided Tour',
          dates: 'Feb 20, 2026, 10:00 AM',
          qty: '10 tickets',
          supplier: 'Heritage Tours',
          supplierRef: 'HT-4412',
          voucherStatus: 'Uploaded',
          status: 'Completed',
        },
      ],
      timeline: ['Request created', 'Offer accepted', 'Deal created', 'Payment completed', 'Fulfilled', 'Completed'],
    },
    {
      id: 'DL-5605',
      role: 'Seller',
      counterparty: 'Global Corporate',
      counterpartyRating: '4.2',
      listingTitle: 'Zurich Corporate Flight Block',
      listingId: 'LST-10083',
      serviceType: 'Flights',
      destination: 'ZRH - LHR',
      travelDates: 'Mar 30, 2026',
      amount: 2520,
      currency: 'USD',
      paymentStatus: 'Failed',
      fulfilmentStatus: 'Not Started',
      stage: 'Cancelled',
      createdAt: '2026-01-24',
      updatedAt: '2026-01-30',
      escrowState: 'Locked',
      paymentMode: 'Bank',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-01-25',
      fulfilmentDeadline: '2026-03-28',
      buyer: { name: 'Global Corporate', org: 'Global Corp', rating: '4.2' },
      seller: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      lineItems: [
        {
          type: 'Flight',
          description: 'Zurich Corporate Flight Block',
          dates: 'Mar 30, 2026, 08:15 AM',
          qty: '6 seats',
          supplier: 'Swiss Air',
          supplierRef: 'SA-9922',
          voucherStatus: 'Not uploaded',
          status: 'Not Started',
        },
      ],
      timeline: ['Request created', 'Deal created', 'Payment failed', 'Cancelled'],
    },
    {
      id: 'DL-5606',
      role: 'Buyer',
      counterparty: 'Premium Travel Co.',
      counterpartyRating: '4.9',
      listingTitle: 'Bali Honeymoon Package',
      listingId: 'LST-10067',
      serviceType: 'Packages',
      destination: 'Bali, Indonesia',
      travelDates: 'Apr 05-12, 2026',
      amount: 1760,
      currency: 'USD',
      paymentStatus: 'Paid',
      fulfilmentStatus: 'Issue',
      stage: 'Disputed',
      createdAt: '2026-01-30',
      updatedAt: '2026-02-06',
      escrowState: 'Locked',
      paymentMode: 'Wallet',
      releaseRule: 'Release on fulfilment completion',
      paymentDeadline: '2026-01-31',
      fulfilmentDeadline: '2026-04-01',
      buyer: { name: 'Travnet Travel Group', org: 'Travnet Holdings', rating: '4.8' },
      seller: { name: 'Premium Travel Co.', org: 'Premium Travel', rating: '4.9' },
      lineItems: [
        {
          type: 'Package',
          description: 'Bali Honeymoon Package - 7N',
          dates: 'Apr 05-12, 2026',
          qty: '2 packages',
          supplier: 'Bali Resort Group',
          supplierRef: 'BR-3344',
          voucherStatus: 'Needs revision',
          status: 'In Progress',
        },
      ],
      timeline: ['Request created', 'Deal created', 'Payment completed', 'Dispute opened'],
    },
  ];

  const statusTabs = [
    'All',
    'Pending Payment',
    'Paid / In Escrow',
    'In Fulfilment',
    'Fulfilled',
    'Completed',
    'Cancelled',
    'Disputed',
  ];

  const paymentStatusStyles = {
    'Payment Pending': 'bg-orange-50 text-orange-600 border-orange-200',
    Paid: 'bg-green-50 text-green-700 border-green-200',
    Refunded: 'bg-gray-100 text-gray-600 border-gray-200',
    Failed: 'bg-red-50 text-red-600 border-red-200',
  };

  const fulfilmentStatusStyles = {
    'Not Started': 'bg-gray-100 text-gray-600 border-gray-200',
    'In Progress': 'bg-blue-50 text-blue-600 border-blue-200',
    Completed: 'bg-green-50 text-green-700 border-green-200',
    Issue: 'bg-red-50 text-red-600 border-red-200',
  };

  const roleStyles = {
    Buyer: 'bg-blue-50 text-blue-600 border-blue-200',
    Seller: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  const tabCounts = statusTabs.reduce((acc, tab) => {
    if (tab === 'All') {
      acc[tab] = deals.length;
    } else if (tab === 'Pending Payment') {
      acc[tab] = deals.filter((deal) => deal.stage === 'Pending Payment').length;
    } else if (tab === 'Paid / In Escrow') {
      acc[tab] = deals.filter((deal) => deal.paymentStatus === 'Paid').length;
    } else if (tab === 'In Fulfilment') {
      acc[tab] = deals.filter((deal) => deal.stage === 'In Fulfilment').length;
    } else if (tab === 'Fulfilled') {
      acc[tab] = deals.filter((deal) => deal.stage === 'Fulfilled').length;
    } else if (tab === 'Completed') {
      acc[tab] = deals.filter((deal) => deal.stage === 'Completed').length;
    } else if (tab === 'Cancelled') {
      acc[tab] = deals.filter((deal) => deal.stage === 'Cancelled').length;
    } else if (tab === 'Disputed') {
      acc[tab] = deals.filter((deal) => deal.stage === 'Disputed').length;
    }
    return acc;
  }, {});

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredDeals = deals.filter((deal) => {
    if (activeTab === 'Pending Payment' && deal.stage !== 'Pending Payment') return false;
    if (activeTab === 'Paid / In Escrow' && deal.paymentStatus !== 'Paid') return false;
    if (activeTab === 'In Fulfilment' && deal.stage !== 'In Fulfilment') return false;
    if (activeTab === 'Fulfilled' && deal.stage !== 'Fulfilled') return false;
    if (activeTab === 'Completed' && deal.stage !== 'Completed') return false;
    if (activeTab === 'Cancelled' && deal.stage !== 'Cancelled') return false;
    if (activeTab === 'Disputed' && deal.stage !== 'Disputed') return false;
    if (roleFilter !== 'All' && deal.role !== roleFilter) return false;
    if (serviceFilter !== 'All' && deal.serviceType !== serviceFilter) return false;
    if (normalizedSearch) {
      const haystack = `${deal.id} ${deal.listingId} ${deal.counterparty} ${deal.destination}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }
    if (dateFrom && new Date(deal.createdAt) < new Date(dateFrom)) return false;
    if (dateTo && new Date(deal.createdAt) > new Date(dateTo)) return false;
    return true;
  });

  const sortedDeals = [...filteredDeals].sort((a, b) => {
    if (sortBy === 'Oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === 'Amount high->low') {
      return b.amount - a.amount;
    }
    if (sortBy === 'Expiring soon') {
      return new Date(a.fulfilmentDeadline).getTime() - new Date(b.fulfilmentDeadline).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const selectedDeal = sortedDeals.find((deal) => deal.id === selectedDealId) || sortedDeals[0] || null;
  const isSeller = selectedDeal?.role === 'Seller';
  const isBuyer = selectedDeal?.role === 'Buyer';
  const paymentConfirmed = selectedDeal?.paymentStatus === 'Paid';
  const canRaiseDispute = selectedDeal && !['Cancelled'].includes(selectedDeal.stage);

  React.useEffect(() => {
    if (!selectedDeal && sortedDeals.length > 0) {
      setSelectedDealId(sortedDeals[0].id);
    }
  }, [selectedDeal, sortedDeals]);

  const lineProgress = (deal) => {
    const total = deal.lineItems.length;
    const completed = deal.lineItems.filter((item) => item.status === 'Completed').length;
    return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Deals</h3>
            <p className="text-sm text-gray-500 mt-1">Track marketplace orders and fulfilment</p>
          </div>
          <div className="flex items-center space-x-3">
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Search by Deal ID, listing, counterparty"
            />
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Export
            </button>
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Download Statements
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 pb-2">
          {statusTabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold border-b-2 ${
                  isActive ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
                    isActive ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}
                >
                  {tabCounts[tab] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Deal ID, listing ID, destination"
            />
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</label>
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option>All</option>
              <option>Buyer</option>
              <option>Seller</option>
            </select>
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Service</label>
            <select value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option>All</option>
              <option>Hotels</option>
              <option>Flights</option>
              <option>Transfers</option>
              <option>Sightseeing</option>
              <option>Packages</option>
            </select>
          </div>
          <div className="min-w-[220px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date range</label>
            <div className="mt-1 flex gap-2">
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>
          <div className="min-w-[160px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sort</label>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option>Newest</option>
              <option>Oldest</option>
              <option>Amount high to low</option>
              <option>Expiring soon</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_440px] gap-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3">Deal ID</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Counterparty</th>
                <th className="px-4 py-3">Inventory Summary</th>
                <th className="px-4 py-3">Travel Dates</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Fulfilment</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {sortedDeals.map((deal) => {
                const progress = lineProgress(deal);
                return (
                  <tr key={deal.id} onClick={() => setSelectedDealId(deal.id)} className={`cursor-pointer hover:bg-gray-50 ${selectedDeal && selectedDeal.id === deal.id ? 'bg-orange-50/40' : ''}`}>
                    <td className="px-4 py-3 font-semibold text-gray-900">{deal.id}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${roleStyles[deal.role]}`}>
                        {deal.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{deal.counterparty}</div>
                      <div className="text-xs text-gray-500">Rating {deal.counterpartyRating}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-900">{deal.serviceType} - {deal.listingTitle}</div>
                      <div className="text-xs text-gray-500">{deal.destination}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{deal.travelDates}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{deal.currency} {deal.amount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${paymentStatusStyles[deal.paymentStatus]}`}>
                        {deal.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${fulfilmentStatusStyles[deal.fulfilmentStatus]}`}>
                        {deal.fulfilmentStatus}
                      </span>
                      {deal.stage === 'Disputed' ? (
                        <span className="mt-1 inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full border border-red-200 text-red-600 bg-red-50">
                          Disputed
                        </span>
                      ) : null}
                      <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{ width: `${progress.percent}%` }}></div>
                      </div>
                      <div className="text-[10px] text-gray-500 mt-1">{progress.completed}/{progress.total} items</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{deal.updatedAt}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="h-8 w-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                          <i className="ri-eye-line text-gray-600"></i>
                        </button>
                        <button className="h-8 w-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">
                          <i className="ri-more-2-fill text-gray-600"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col max-h-[760px]">
          {selectedDeal ? (
            <>
              <div className="border-b border-gray-200 px-6 py-4 sticky top-0 bg-white z-10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900">{selectedDeal.id}</h3>
                      <button className="h-6 w-6 flex items-center justify-center border border-gray-200 rounded-md">
                        <i className="ri-file-copy-line text-xs text-gray-500"></i>
                      </button>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{selectedDeal.listingTitle}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${roleStyles[selectedDeal.role]}`}>
                      {selectedDeal.role}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${paymentStatusStyles[selectedDeal.paymentStatus]}`}>
                      {selectedDeal.paymentStatus}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${fulfilmentStatusStyles[selectedDeal.fulfilmentStatus]}`}>
                      {selectedDeal.fulfilmentStatus}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link to={`/admin/marketplace/requests?deal=${selectedDeal.id}`} className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Open Chat</Link>
                  <Link to={`/admin/marketplace/inventory?listing=${selectedDeal.listingId}`} className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">View Listing Snapshot</Link>
                  <button
                    onClick={() => setDisputeOpen(true)}
                    disabled={!canRaiseDispute}
                    className={`px-3 py-1.5 text-xs font-semibold border rounded-lg ${
                      canRaiseDispute ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Raise Dispute
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Deal Overview</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>
                      <div className="text-gray-500">Buyer</div>
                      <div className="text-sm font-semibold text-gray-900">{selectedDeal.buyer.name}</div>
                      <div>{selectedDeal.buyer.org} - Rating {selectedDeal.buyer.rating}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Seller</div>
                      <div className="text-sm font-semibold text-gray-900">{selectedDeal.seller.name}</div>
                      <div>{selectedDeal.seller.org} - Rating {selectedDeal.seller.rating}</div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>
                      <div className="text-gray-500">Agreed price</div>
                      <div className="text-sm font-semibold text-gray-900">{selectedDeal.currency} {selectedDeal.amount.toLocaleString()}</div>
                      <div>Base price: {selectedDeal.currency} {(selectedDeal.amount - 120).toLocaleString()}</div>
                      <div>Platform fee: {selectedDeal.currency} 80</div>
                      <div>Taxes: {selectedDeal.currency} 40</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Key dates</div>
                      <div>Created: {selectedDeal.createdAt}</div>
                      <div>Accepted: {selectedDeal.createdAt}</div>
                      <div>Payment deadline: {selectedDeal.paymentDeadline}</div>
                      <div>Fulfilment deadline: {selectedDeal.fulfilmentDeadline}</div>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Inventory Line Items</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-xs">
                      <thead className="text-left text-[10px] font-semibold text-gray-500 uppercase bg-gray-50">
                        <tr>
                          <th className="px-3 py-2">Type</th>
                          <th className="px-3 py-2">Description</th>
                          <th className="px-3 py-2">Dates</th>
                          <th className="px-3 py-2">Qty</th>
                          <th className="px-3 py-2">Supplier</th>
                          <th className="px-3 py-2">Voucher</th>
                          <th className="px-3 py-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedDeal.lineItems.map((item, idx) => (
                          <tr key={`${item.description}-${idx}`}>
                            <td className="px-3 py-2 font-semibold text-gray-900">{item.type}</td>
                            <td className="px-3 py-2 text-gray-700">{item.description}</td>
                            <td className="px-3 py-2 text-gray-600">{item.dates}</td>
                            <td className="px-3 py-2 text-gray-600">{item.qty}</td>
                            <td className="px-3 py-2 text-gray-600">{item.supplier || 'Assign supplier'}</td>
                            <td className="px-3 py-2">
                              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full border border-gray-200 text-gray-600">
                                {item.voucherStatus}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  disabled={!isSeller}
                                  className={`px-2 py-1 text-[10px] font-semibold border rounded-md ${
                                    isSeller ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                  }`}
                                >
                                  Upload
                                </button>
                                <button className="px-2 py-1 text-[10px] font-semibold border border-gray-300 rounded-md hover:bg-gray-50">View</button>
                                <button
                                  disabled={!isSeller}
                                  className={`px-2 py-1 text-[10px] font-semibold border rounded-md ${
                                    isSeller ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                  }`}
                                >
                                  Replace
                                </button>
                                <button
                                  disabled={!isSeller || !paymentConfirmed}
                                  className={`px-2 py-1 text-[10px] font-semibold border rounded-md ${
                                    isSeller && paymentConfirmed
                                      ? 'border-gray-300 hover:bg-gray-50'
                                      : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                  }`}
                                >
                                  Mark Completed
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Supplier Assignment</h4>
                  <div className="space-y-3">
                    {selectedDeal.lineItems.map((item, idx) => (
                      <div key={`${item.description}-${idx}`} className="border border-gray-100 rounded-lg p-3">
                        <div className="text-xs font-semibold text-gray-700">{item.description}</div>
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select
                            disabled={!isSeller}
                            className={`w-full px-3 py-2 border rounded-lg text-sm ${isSeller ? 'border-gray-300' : 'border-gray-200 bg-gray-50 text-gray-400'}`}
                          >
                            <option>{item.supplier || 'Select supplier'}</option>
                            <option>Supplier A</option>
                            <option>Supplier B</option>
                          </select>
                          <input
                            disabled={!isSeller}
                            className={`w-full px-3 py-2 border rounded-lg text-sm ${isSeller ? 'border-gray-300' : 'border-gray-200 bg-gray-50 text-gray-400'}`}
                            placeholder="Supplier reference"
                            defaultValue={item.supplierRef}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <input
                            disabled={!isSeller}
                            className={`w-full px-3 py-2 border rounded-lg text-sm ${isSeller ? 'border-gray-300' : 'border-gray-200 bg-gray-50 text-gray-400'}`}
                            placeholder="Supplier notes"
                          />
                          <button
                            disabled={!isSeller}
                            className={`ml-2 px-3 py-2 text-sm font-semibold border rounded-lg ${isSeller ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                          >
                            Quick Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Payment & Escrow</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>
                      <div>Payment mode: {selectedDeal.paymentMode}</div>
                      <div>Buyer status: {selectedDeal.paymentStatus}</div>
                      <div>Escrow state: {selectedDeal.escrowState}</div>
                      <div>Release rule: {selectedDeal.releaseRule}</div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {selectedDeal.paymentStatus === 'Payment Pending' && isBuyer ? (
                        <button className="px-3 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Pay Now</button>
                      ) : null}
                      {selectedDeal.fulfilmentStatus === 'Completed' && isSeller && paymentConfirmed ? (
                        <button className="px-3 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Request Release</button>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Activity Timeline</h4>
                  <ul className="space-y-2 text-xs text-gray-600">
                    {selectedDeal.timeline.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">Select a deal to view details.</div>
          )}
        </div>
      </div>

      {disputeOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setDisputeOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Raise Dispute</h3>
            <p className="text-sm text-gray-500 mb-4">Provide details to help resolve this issue quickly.</p>
            <div className="space-y-3">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option>Reason</option>
                <option>Service not delivered</option>
                <option>Incorrect voucher details</option>
                <option>Payment issue</option>
              </select>
              <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} placeholder="Describe the issue"></textarea>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option>Select line item</option>
                {selectedDeal ? selectedDeal.lineItems.map((item, idx) => (
                  <option key={`${item.description}-${idx}`}>{item.description}</option>
                )) : null}
              </select>
              <button className="w-full px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Attach files</button>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button onClick={() => setDisputeOpen(false)} className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button className="px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Submit Dispute</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


export function MarketplaceWallet() {
  const [activeTab, setActiveTab] = React.useState('Transactions');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('All');
  const [roleFilter, setRoleFilter] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [serviceFilter, setServiceFilter] = React.useState('All');
  const [counterpartyFilter, setCounterpartyFilter] = React.useState('');
  const [amountMin, setAmountMin] = React.useState('');
  const [amountMax, setAmountMax] = React.useState('');
  const [moreFiltersOpen, setMoreFiltersOpen] = React.useState(false);
  const [transactionDrawerOpen, setTransactionDrawerOpen] = React.useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = React.useState('TX-9021');
  const [counterpartySearch, setCounterpartySearch] = React.useState('');
  const [selectedCounterpartyId, setSelectedCounterpartyId] = React.useState('CP-01');

  const walletCards = [
    { label: 'Available Balance', amount: '$24,580', helper: 'Ready to use funds' },
    { label: 'Locked in Escrow', amount: '$8,910', helper: 'Pending fulfilment' },
    { label: 'Pending Release', amount: '$2,340', helper: 'Awaiting confirmation' },
    { label: 'Pending Payout', amount: '$3,240', helper: 'Queued for payout' },
    { label: 'This Month Net', amount: '$6,120', helper: 'After fees and refunds' },
  ];

  const transactions = [
    {
      id: 'TX-9021',
      dealId: 'DL-5601',
      listingId: 'LST-10021',
      role: 'Buyer',
      counterparty: 'Aarav Tours',
      counterpartyRating: '4.6',
      type: 'Payment',
      amount: 2200,
      fee: 0,
      direction: 'outflow',
      status: 'Success',
      date: '2026-02-06 10:24 AM',
      serviceType: 'Hotels',
      destination: 'Mumbai, India',
    },
    {
      id: 'TX-9022',
      dealId: 'DL-5601',
      listingId: 'LST-10021',
      role: 'Seller',
      counterparty: 'Aarav Tours',
      counterpartyRating: '4.6',
      type: 'Escrow Lock',
      amount: 2200,
      fee: 80,
      direction: 'inflow',
      status: 'Pending',
      date: '2026-02-06 10:25 AM',
      serviceType: 'Hotels',
      destination: 'Mumbai, India',
    },
    {
      id: 'TX-9023',
      dealId: 'DL-5602',
      listingId: 'LST-10034',
      role: 'Buyer',
      counterparty: 'Sky Connect Agency',
      counterpartyRating: '4.3',
      type: 'Payment',
      amount: 1700,
      fee: 0,
      direction: 'outflow',
      status: 'Success',
      date: '2026-02-04 09:10 AM',
      serviceType: 'Flights',
      destination: 'DEL - BOM',
    },
    {
      id: 'TX-9024',
      dealId: 'DL-5602',
      listingId: 'LST-10034',
      role: 'Seller',
      counterparty: 'Travnet Travel Group',
      counterpartyRating: '4.8',
      type: 'Escrow Release',
      amount: 1600,
      fee: 100,
      direction: 'inflow',
      status: 'Success',
      date: '2026-02-05 03:30 PM',
      serviceType: 'Flights',
      destination: 'DEL - BOM',
    },
    {
      id: 'TX-9025',
      dealId: 'DL-5603',
      listingId: 'LST-10048',
      role: 'Seller',
      counterparty: 'Zenith Holidays',
      counterpartyRating: '4.8',
      type: 'Payout',
      amount: 540,
      fee: 18,
      direction: 'inflow',
      status: 'Success',
      date: '2026-02-05 06:10 PM',
      serviceType: 'Transfers',
      destination: 'Mumbai, India',
    },
    {
      id: 'TX-9026',
      dealId: 'DL-5606',
      listingId: 'LST-10067',
      role: 'Buyer',
      counterparty: 'Premium Travel Co.',
      counterpartyRating: '4.9',
      type: 'Refund',
      amount: 300,
      fee: 0,
      direction: 'inflow',
      status: 'Failed',
      date: '2026-02-06 01:45 PM',
      serviceType: 'Packages',
      destination: 'Bali, Indonesia',
    },
  ];

  const settlements = [
    { dealId: 'DL-5601', counterparty: 'Aarav Tours', amount: 2200, releaseDate: '2026-02-08', status: 'Eligible' },
    { dealId: 'DL-5602', counterparty: 'Sky Connect Agency', amount: 1600, releaseDate: '2026-02-05', status: 'Released' },
    { dealId: 'DL-5606', counterparty: 'Premium Travel Co.', amount: 1760, releaseDate: '2026-02-10', status: 'Processing' },
  ];

  const counterparties = [
    {
      id: 'CP-01',
      name: 'Aarav Tours',
      verified: true,
      netBalance: -620,
      lastTransaction: '2026-02-06',
      ledger: [
        { date: '2026-02-06', dealId: 'DL-5601', type: 'Payment', amount: -2200, balance: -620 },
        { date: '2026-02-04', dealId: 'DL-5591', type: 'Refund', amount: 1580, balance: 1580 },
      ],
    },
    {
      id: 'CP-02',
      name: 'Sky Connect Agency',
      verified: true,
      netBalance: 380,
      lastTransaction: '2026-02-05',
      ledger: [
        { date: '2026-02-05', dealId: 'DL-5602', type: 'Escrow Release', amount: 1600, balance: 1600 },
        { date: '2026-02-02', dealId: 'DL-5594', type: 'Payment', amount: -1220, balance: 380 },
      ],
    },
    {
      id: 'CP-03',
      name: 'Premium Travel Co.',
      verified: false,
      netBalance: -980,
      lastTransaction: '2026-02-06',
      ledger: [
        { date: '2026-02-06', dealId: 'DL-5606', type: 'Refund', amount: -300, balance: -980 },
        { date: '2026-02-01', dealId: 'DL-5579', type: 'Payment', amount: -680, balance: -680 },
      ],
    },
  ];

  const payouts = [
    { id: 'PO-2201', period: 'Jan 2026', amount: '$3,240', status: 'Processing', reference: 'BNK-4451' },
    { id: 'PO-2198', period: 'Dec 2025', amount: '$5,910', status: 'Completed', reference: 'BNK-4302' },
    { id: 'PO-2196', period: 'Nov 2025', amount: '$2,210', status: 'Failed', reference: 'BNK-4211' },
  ];

  const feeBreakdown = [
    { dealId: 'DL-5601', fee: '$80', percent: '3.6%' },
    { dealId: 'DL-5602', fee: '$100', percent: '5.8%' },
    { dealId: 'DL-5603', fee: '$18', percent: '3.3%' },
  ];

  const statusStyles = {
    Success: 'bg-green-50 text-green-700 border-green-200',
    Pending: 'bg-orange-50 text-orange-600 border-orange-200',
    Failed: 'bg-red-50 text-red-600 border-red-200',
  };

  const typeStyles = {
    Payment: 'bg-blue-50 text-blue-600 border-blue-200',
    'Escrow Lock': 'bg-orange-50 text-orange-600 border-orange-200',
    'Escrow Release': 'bg-green-50 text-green-700 border-green-200',
    Payout: 'bg-purple-50 text-purple-600 border-purple-200',
    Refund: 'bg-gray-100 text-gray-600 border-gray-200',
    Fee: 'bg-slate-100 text-slate-600 border-slate-200',
    Adjustment: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const roleStyles = {
    Buyer: 'bg-blue-50 text-blue-600 border-blue-200',
    Seller: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  const tabs = ['Transactions', 'Escrow & Settlements', 'Counterparty Ledger', 'Payouts & Fees'];

  const filteredTransactions = transactions.filter((tx) => {
    if (typeFilter !== 'All' && tx.type !== typeFilter) return false;
    if (roleFilter !== 'All' && tx.role !== roleFilter) return false;
    if (statusFilter !== 'All' && tx.status !== statusFilter) return false;
    if (serviceFilter !== 'All' && tx.serviceType !== serviceFilter) return false;
    if (counterpartyFilter && !tx.counterparty.toLowerCase().includes(counterpartyFilter.toLowerCase())) return false;
    if (searchQuery) {
      const haystack = `${tx.id} ${tx.dealId} ${tx.listingId} ${tx.counterparty}`.toLowerCase();
      if (!haystack.includes(searchQuery.toLowerCase())) return false;
    }
    if (dateFrom && new Date(tx.date) < new Date(dateFrom)) return false;
    if (dateTo && new Date(tx.date) > new Date(dateTo)) return false;
    if (amountMin && tx.amount < Number(amountMin)) return false;
    if (amountMax && tx.amount > Number(amountMax)) return false;
    return true;
  });

  const selectedTransaction = transactions.find((tx) => tx.id === selectedTransactionId) || transactions[0];
  const selectedCounterparty = counterparties.find((cp) => cp.id === selectedCounterpartyId) || counterparties[0];
  const hasPending = transactions.some((tx) => tx.status === 'Pending');
  const hasFailedPayout = payouts.some((payout) => payout.status === 'Failed');

  const formatCurrency = (value) => `${value < 0 ? '-' : ''}$${Math.abs(value).toLocaleString()}`;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Wallet & Transactions</h3>
            <p className="text-sm text-gray-500 mt-1">Track escrow, settlements, and marketplace payments</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Download Statement
            </button>
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Export CSV
            </button>
            <Link to="/admin/wallet" className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap">
              Manage Wallet
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 flex-1">
            {walletCards.map((card) => (
              <div key={card.label} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <i className="ri-information-line text-gray-400"></i>
                </div>
                <p className="text-lg font-semibold text-gray-900 mt-1">{card.amount}</p>
                <p className="text-xs text-gray-500">{card.helper}</p>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-500 whitespace-nowrap">Last updated: Feb 07, 2026 09:12 AM</div>
        </div>
      </div>

      {hasPending ? (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
          Some transactions are processing. Balances will update once completed.
        </div>
      ) : null}

      {hasFailedPayout ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          One or more payouts failed. Retry or contact support.
        </div>
      ) : null}

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 pb-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold border-b-2 ${
                  isActive ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {activeTab === 'Transactions' ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[240px] flex-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Transaction ID, deal ID, counterparty"
                />
              </div>
              <div className="min-w-[220px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date range</label>
                <div className="mt-1 flex gap-2">
                  <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                  <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              </div>
              <div className="min-w-[160px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</label>
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Payment</option>
                  <option>Escrow Lock</option>
                  <option>Escrow Release</option>
                  <option>Payout</option>
                  <option>Refund</option>
                  <option>Fee</option>
                  <option>Adjustment</option>
                </select>
              </div>
              <div className="min-w-[140px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</label>
                <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Buyer</option>
                  <option>Seller</option>
                </select>
              </div>
              <div className="min-w-[140px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</label>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Success</option>
                  <option>Pending</option>
                  <option>Failed</option>
                </select>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <button onClick={() => setMoreFiltersOpen(true)} className="text-sm font-semibold text-orange-600 hover:text-orange-700">
                  More Filters
                </button>
              </div>
            </div>

            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Date & Time</th>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Deal ID</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Counterparty</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Fees</th>
                    <th className="px-4 py-3">Net</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700">
                  {filteredTransactions.map((tx) => {
                    const net = tx.direction === 'outflow' ? -(tx.amount + tx.fee) : tx.amount - tx.fee;
                    return (
                      <tr key={tx.id}>
                        <td className="px-4 py-3 text-xs text-gray-500">{tx.date}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">
                          <div className="flex items-center gap-2">
                            {tx.id}
                            <button className="h-6 w-6 flex items-center justify-center border border-gray-200 rounded-md">
                              <i className="ri-file-copy-line text-xs text-gray-400"></i>
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Link to={`/admin/marketplace/deals?deal=${tx.dealId}`} className="text-sm font-semibold text-gray-900 hover:text-orange-600">
                            {tx.dealId}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${roleStyles[tx.role]}`}>
                            {tx.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-900">{tx.counterparty}</div>
                          <div className="text-xs text-gray-500">Rating {tx.counterpartyRating}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${typeStyles[tx.type]}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className={`px-4 py-3 font-semibold ${tx.direction === 'inflow' ? 'text-green-600' : 'text-gray-700'}`}>
                          {formatCurrency(tx.direction === 'outflow' ? -tx.amount : tx.amount)}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{tx.fee ? formatCurrency(-tx.fee) : '--'}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(net)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${statusStyles[tx.status]}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedTransactionId(tx.id);
                              setTransactionDrawerOpen(true);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTab === 'Escrow & Settlements' ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900">Escrow Overview</h4>
                <div className="mt-3 space-y-2 text-xs text-gray-600">
                  <div>Total locked escrow: $8,910</div>
                  <div>Pending releases: $2,340</div>
                  <div>Average release time: 2.1 days</div>
                </div>
                <div className="mt-3 rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-orange-700">
                  Escrow is released after fulfilment is completed or dispute resolved.
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900">Escrow Release Trend</h4>
                <div className="mt-4 h-32 rounded-lg border border-dashed border-gray-200 flex items-center justify-center text-xs text-gray-500">
                  Escrow release trend
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Deal ID</th>
                    <th className="px-4 py-3">Counterparty</th>
                    <th className="px-4 py-3">Escrow Locked</th>
                    <th className="px-4 py-3">Release Eligible</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700">
                  {settlements.map((settlement) => (
                    <tr key={settlement.dealId}>
                      <td className="px-4 py-3 font-semibold text-gray-900">{settlement.dealId}</td>
                      <td className="px-4 py-3">{settlement.counterparty}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">${settlement.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{settlement.releaseDate}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${
                          settlement.status === 'Eligible'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : settlement.status === 'Processing'
                            ? 'bg-orange-50 text-orange-600 border-orange-200'
                            : 'bg-gray-100 text-gray-600 border-gray-200'
                        }`}>
                          {settlement.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/admin/marketplace/deals?deal=${settlement.dealId}`} className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
                            View Deal
                          </Link>
                          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
                            Request Release
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTab === 'Counterparty Ledger' ? (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Counterparty</label>
              <input
                value={counterpartySearch}
                onChange={(event) => setCounterpartySearch(event.target.value)}
                className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Search counterparty"
              />
              <div className="mt-4 space-y-3">
                {counterparties
                  .filter((cp) => cp.name.toLowerCase().includes(counterpartySearch.toLowerCase()))
                  .map((cp) => (
                    <button
                      key={cp.id}
                      onClick={() => setSelectedCounterpartyId(cp.id)}
                      className={`w-full text-left border rounded-lg p-3 ${selectedCounterpartyId === cp.id ? 'border-orange-200 bg-orange-50/40' : 'border-gray-200'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900">{cp.name}</span>
                        {cp.verified ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">Verified</span>
                        ) : null}
                      </div>
                      <div className={`mt-1 text-xs ${cp.netBalance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {cp.netBalance < 0 ? 'You owe' : 'They owe you'} {formatCurrency(cp.netBalance)}
                      </div>
                      <div className="text-xs text-gray-500">Last activity: {cp.lastTransaction}</div>
                    </button>
                  ))}
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{selectedCounterparty.name}</h4>
                  <p className="text-xs text-gray-500">Ledger summary</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Export ledger</button>
                  <button className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Open chat</button>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Total inflow</div>
                  <div className="text-sm font-semibold text-gray-900">$4,820</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Total outflow</div>
                  <div className="text-sm font-semibold text-gray-900">$3,260</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Outstanding</div>
                  <div className={`text-sm font-semibold ${selectedCounterparty.netBalance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(selectedCounterparty.netBalance)}
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Deal ID</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    {selectedCounterparty.ledger.map((entry, index) => (
                      <tr key={`${entry.dealId}-${index}`}>
                        <td className="px-4 py-3 text-xs text-gray-500">{entry.date}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">{entry.dealId}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{entry.type}</td>
                        <td className={`px-4 py-3 font-semibold ${entry.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(entry.amount)}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(entry.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'Payouts & Fees' ? (
          <div className="mt-4 space-y-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Payouts</h4>
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Payout ID</th>
                      <th className="px-4 py-3">Period</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Bank Ref</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    {payouts.map((payout) => (
                      <tr key={payout.id}>
                        <td className="px-4 py-3 font-semibold text-gray-900">{payout.id}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{payout.period}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">{payout.amount}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${
                            payout.status === 'Completed'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : payout.status === 'Processing'
                              ? 'bg-orange-50 text-orange-600 border-orange-200'
                              : 'bg-red-50 text-red-600 border-red-200'
                          }`}>
                            {payout.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{payout.reference}</td>
                        <td className="px-4 py-3 text-right">
                          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-900">Fees & Charges</h4>
                <button className="text-sm font-semibold text-orange-600 hover:text-orange-700">Download fee invoice</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Platform fee</div>
                  <div className="text-sm font-semibold text-gray-900">3.5%</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Total fees this month</div>
                  <div className="text-sm font-semibold text-gray-900">$198</div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <div className="text-xs text-gray-500">Avg fee per deal</div>
                  <div className="text-sm font-semibold text-gray-900">$65</div>
                </div>
              </div>
              <div className="mt-4 overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Deal ID</th>
                      <th className="px-4 py-3">Fee Amount</th>
                      <th className="px-4 py-3">Fee %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    {feeBreakdown.map((fee) => (
                      <tr key={fee.dealId}>
                        <td className="px-4 py-3 font-semibold text-gray-900">{fee.dealId}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{fee.fee}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{fee.percent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {moreFiltersOpen ? (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMoreFiltersOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">More Filters</h3>
              <button onClick={() => setMoreFiltersOpen(false)} className="h-9 w-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Counterparty</label>
                <input value={counterpartyFilter} onChange={(event) => setCounterpartyFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Search name" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Amount range</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input value={amountMin} onChange={(event) => setAmountMin(event.target.value)} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Min" />
                  <input value={amountMax} onChange={(event) => setAmountMax(event.target.value)} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Max" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Service type</label>
                <select value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>All</option>
                  <option>Hotels</option>
                  <option>Flights</option>
                  <option>Transfers</option>
                  <option>Sightseeing</option>
                  <option>Packages</option>
                </select>
              </div>
              <button onClick={() => setMoreFiltersOpen(false)} className="w-full px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Apply Filters</button>
            </div>
          </div>
        </div>
      ) : null}

      {transactionDrawerOpen ? (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/30" onClick={() => setTransactionDrawerOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Transaction Details</h3>
              <button onClick={() => setTransactionDrawerOpen(false)} className="h-9 w-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            {selectedTransaction ? (
              <div className="space-y-4 text-sm text-gray-600">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Transaction ID</p>
                      <p className="text-sm font-semibold text-gray-900">{selectedTransaction.id}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${statusStyles[selectedTransaction.status]}`}>
                      {selectedTransaction.status}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>Type: {selectedTransaction.type}</div>
                    <div>Role: {selectedTransaction.role}</div>
                    <div>Counterparty: {selectedTransaction.counterparty}</div>
                    <div>Date: {selectedTransaction.date}</div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Linked Deal</h4>
                  <div className="text-xs text-gray-600">Deal ID: {selectedTransaction.dealId}</div>
                  <div className="text-xs text-gray-600">Listing ID: {selectedTransaction.listingId}</div>
                  <div className="text-xs text-gray-600">Destination: {selectedTransaction.destination}</div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Fee Breakdown</h4>
                  <div className="text-xs text-gray-600">Amount: {formatCurrency(selectedTransaction.amount)}</div>
                  <div className="text-xs text-gray-600">Fees: {selectedTransaction.fee ? formatCurrency(-selectedTransaction.fee) : '--'}</div>
                  <div className="text-xs text-gray-600">Net: {formatCurrency(selectedTransaction.direction === 'outflow' ? -(selectedTransaction.amount + selectedTransaction.fee) : selectedTransaction.amount - selectedTransaction.fee)}</div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Settlement References</h4>
                  <div className="text-xs text-gray-600">Escrow reference: ESC-{selectedTransaction.dealId}</div>
                  <div className="text-xs text-gray-600">Wallet batch: WAL-{selectedTransaction.id}</div>
                  <button className="mt-3 px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Download receipt</button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}


export function MarketplaceReviewsTrust() {
  const [activeTab, setActiveTab] = React.useState('Overview');
  const [channelFilter, setChannelFilter] = React.useState('B2B');
  const [ratingFilter, setRatingFilter] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [replyOpenId, setReplyOpenId] = React.useState(null);
  const [externalDrawerOpen, setExternalDrawerOpen] = React.useState(false);

  const trustCards = [
    { label: 'Verification Status', value: 'Verified', helper: 'Overall marketplace verification' },
    { label: 'Trust Badge Level', value: 'Gold', helper: 'Based on performance' },
    { label: 'Average Rating (B2B)', value: '4.6/5', helper: 'Last 12 months' },
    { label: 'Total Reviews (B2B)', value: '128', helper: 'Verified buyers' },
    { label: 'Response Time', value: '< 1h', helper: 'Median response time' },
    { label: 'Dispute Rate', value: '0.6%', helper: 'Lower is better' },
  ];

  const trustFactors = [
    { label: 'Business Verified', status: true },
    { label: 'Bank Verified', status: true },
    { label: 'Email Verified', status: true },
    { label: 'Phone Verified', status: true },
    { label: 'Minimum successful deals', status: false },
    { label: 'Low cancellation rate', status: true },
    { label: 'Low dispute rate', status: true },
  ];

  const highlights = [
    { label: 'Top destinations served', value: 'UAE, Thailand, Singapore' },
    { label: 'Most sold categories', value: 'Hotels, Transfers, Packages' },
    { label: 'Repeat buyers', value: '32%' },
    { label: 'Fast responder', value: 'Top 15%' },
  ];

  const ratingBreakdown = [
    { rating: 5, count: 86 },
    { rating: 4, count: 28 },
    { rating: 3, count: 10 },
    { rating: 2, count: 3 },
    { rating: 1, count: 1 },
  ];
  const maxRatingCount = Math.max(...ratingBreakdown.map((item) => item.count));

  const reviewsReceived = [
    {
      id: 'RV-101',
      channel: 'B2B',
      reviewer: 'Aarav Tours',
      org: 'Aarav Travels',
      verified: true,
      dealId: 'DL-5601',
      service: 'Hotels',
      destination: 'Mumbai, India',
      rating: 5,
      text: 'Great support and quick confirmation. Smooth check-in for our VIP client.',
      date: '2026-02-05',
      tags: ['Fast response', 'Good pricing'],
      flagged: false,
    },
    {
      id: 'RV-102',
      channel: 'B2B',
      reviewer: 'Sky Connect Agency',
      org: 'Sky Connect',
      verified: true,
      dealId: 'DL-5602',
      service: 'Flights',
      destination: 'DEL - BOM',
      rating: 4,
      text: 'Seats confirmed quickly. Pricing was competitive. Would book again.',
      date: '2026-02-03',
      tags: ['On-time', 'Reliable'],
      flagged: false,
    },
    {
      id: 'RV-103',
      channel: 'B2B',
      reviewer: 'Zenith Holidays',
      org: 'Zenith Group',
      verified: false,
      dealId: 'DL-5603',
      service: 'Transfers',
      destination: 'Mumbai, India',
      rating: 3,
      text: 'Vehicle arrived slightly late but service recovered quickly.',
      date: '2026-02-01',
      tags: ['Average experience'],
      flagged: true,
    },
  ];

  const reviewsGiven = [
    {
      id: 'RG-201',
      counterparty: 'Heritage Tours India',
      org: 'Heritage Tours',
      dealId: 'DL-5604',
      service: 'Sightseeing',
      destination: 'Delhi, India',
      rating: 5,
      text: 'Clear vouchers and punctual guide. Excellent support.',
      date: '2026-02-04',
      canEdit: true,
    },
    {
      id: 'RG-202',
      counterparty: 'Premium Travel Co.',
      org: 'Premium Travel',
      dealId: 'DL-5606',
      service: 'Packages',
      destination: 'Bali, Indonesia',
      rating: 4,
      text: 'Package delivered as promised. Minor delays with documents.',
      date: '2026-02-01',
      canEdit: false,
    },
  ];

  const externalSources = [
    {
      platform: 'Google Business Profile',
      url: 'https://g.page/travnet',
      rating: '4.7',
      reviews: '320',
      proof: 'Uploaded',
      region: 'Global',
      status: 'Verified',
    },
    {
      platform: 'Justdial',
      url: 'https://justdial.com/travnet',
      rating: '4.4',
      reviews: '128',
      proof: 'Pending',
      region: 'India',
      status: 'Pending',
    },
  ];

  const verificationSteps = [
    { label: 'Upload required business docs', completed: true },
    { label: 'Add bank settlement details', completed: true },
    { label: 'Add external reviews', completed: false },
    { label: 'Complete marketplace profile', completed: true },
    { label: 'Submit verification request', completed: false },
  ];
  const completedSteps = verificationSteps.filter((step) => step.completed).length;
  const progressPercent = Math.round((completedSteps / verificationSteps.length) * 100);

  const filteredReceived = reviewsReceived.filter((review) => {
    if (channelFilter !== 'All' && review.channel !== channelFilter) return false;
    if (ratingFilter !== 'All' && review.rating !== Number(ratingFilter)) return false;
    if (searchQuery) {
      const haystack = `${review.dealId} ${review.reviewer}`.toLowerCase();
      if (!haystack.includes(searchQuery.toLowerCase())) return false;
    }
    if (dateFrom && new Date(review.date) < new Date(dateFrom)) return false;
    if (dateTo && new Date(review.date) > new Date(dateTo)) return false;
    return true;
  });

  const tabs = ['Overview', 'Reviews Received', 'Reviews Given', 'External Reviews', 'Verification & Badges'];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Reviews & Trust</h3>
            <p className="text-sm text-gray-500 mt-1">Build credibility and improve marketplace conversions</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap">
              Apply for Verification
            </button>
            <Link to="/admin/marketplace/profile" className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Edit Marketplace Profile
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 flex-1">
            {trustCards.map((card) => (
              <div key={card.label} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <i className="ri-information-line text-gray-400" title={card.helper}></i>
                </div>
                <p className="text-lg font-semibold text-gray-900 mt-1">{card.value}</p>
                <p className="text-xs text-gray-500">{card.helper}</p>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-500 whitespace-nowrap">Last evaluated on: Feb 07, 2026</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 pb-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold border-b-2 ${
                  isActive ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {activeTab === 'Overview' ? (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Trust Factors</h4>
                <div className="space-y-2">
                  {trustFactors.map((factor) => (
                    <div key={factor.label} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`h-6 w-6 rounded-full flex items-center justify-center ${factor.status ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          <i className={factor.status ? 'ri-check-line' : 'ri-close-line'}></i>
                        </span>
                        <span className="text-gray-700">{factor.label}</span>
                      </div>
                      <span className={`text-xs font-semibold ${factor.status ? 'text-green-600' : 'text-gray-400'}`}>
                        {factor.status ? 'Complete' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">Complete these to unlock verification badges.</p>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Highlights</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  {highlights.map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <span>{item.label}</span>
                      <span className="text-gray-900 font-semibold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Rating Distribution</h4>
                <div className="space-y-2">
                  {ratingBreakdown.map((item) => (
                    <div key={item.rating} className="flex items-center gap-3">
                      <div className="w-12 text-xs text-gray-500">{item.rating} star</div>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{ width: `${Math.round((item.count / maxRatingCount) * 100)}%` }}></div>
                      </div>
                      <div className="w-8 text-xs text-gray-500 text-right">{item.count}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-900">Recent Reviews</h4>
                  <button onClick={() => setActiveTab('Reviews Received')} className="text-xs font-semibold text-orange-600 hover:text-orange-700">View all reviews</button>
                </div>
                <div className="space-y-3">
                  {reviewsReceived.slice(0, 3).map((review) => (
                    <div key={review.id} className="border border-gray-100 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-gray-900">{review.reviewer}</div>
                        <div className="text-xs text-gray-500">{review.date}</div>
                      </div>
                      <div className="text-xs text-gray-500">{review.dealId} - {review.service}</div>
                      <div className="mt-1 text-sm text-gray-700">{review.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'Reviews Received' ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[160px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Channel</label>
                <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="All">All</option>
                  <option value="B2B">B2B</option>
                  <option value="B2C">B2C (coming soon)</option>
                </select>
              </div>
              <div className="min-w-[140px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rating</label>
                <select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="All">All</option>
                  <option value="5">5</option>
                  <option value="4">4</option>
                  <option value="3">3</option>
                  <option value="2">2</option>
                  <option value="1">1</option>
                </select>
              </div>
              <div className="min-w-[220px]">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date range</label>
                <div className="mt-1 flex gap-2">
                  <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                  <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              </div>
              <div className="min-w-[240px] flex-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
                <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Deal ID or buyer name" />
              </div>
            </div>

            {filteredReceived.length === 0 ? (
              <div className="border border-gray-200 rounded-lg p-8 text-center">
                <div className="mx-auto h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 mb-2">
                  <i className="ri-star-smile-line"></i>
                </div>
                <p className="text-sm font-semibold text-gray-900">No reviews received yet</p>
                <p className="text-xs text-gray-500 mt-1">Complete more deals to collect reviews.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReceived.map((review) => (
                  <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-4">
                        <div className="text-2xl font-semibold text-gray-900">{review.rating}/5</div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-900">{review.reviewer}</span>
                            <span className="text-xs text-gray-500">{review.org}</span>
                            {review.verified ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">Verified</span>
                            ) : null}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">Deal {review.dealId} - {review.service} - {review.destination}</div>
                          <div className="mt-2 text-sm text-gray-700 line-clamp-2">{review.text}</div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {review.tags.map((tag) => (
                              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{tag}</span>
                            ))}
                            {review.flagged ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">Under investigation</span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">{review.date}</div>
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button className="text-xs font-semibold text-gray-600 hover:text-gray-800">Report review</button>
                      <button
                        onClick={() => setReplyOpenId(replyOpenId === review.id ? null : review.id)}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                      >
                        Reply
                      </button>
                    </div>
                    {replyOpenId === review.id ? (
                      <div className="mt-3 border-t border-gray-100 pt-3">
                        <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} placeholder="Write a public reply"></textarea>
                        <div className="mt-2 flex justify-end gap-2">
                          <button onClick={() => setReplyOpenId(null)} className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                          <button className="px-3 py-1.5 text-xs font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Submit Reply</button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeTab === 'Reviews Given' ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Write reviews for completed deals to build reciprocity.</p>
              <button className="px-3 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Write Review</button>
            </div>
            <div className="space-y-3">
              {reviewsGiven.map((review) => (
                <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{review.counterparty}</div>
                      <div className="text-xs text-gray-500">{review.org}</div>
                      <div className="text-xs text-gray-500 mt-1">Deal {review.dealId} - {review.service} - {review.destination}</div>
                      <div className="mt-2 text-sm text-gray-700">{review.text}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-semibold text-gray-900">{review.rating}/5</div>
                      <div className="text-xs text-gray-500">{review.date}</div>
                      <button className={`mt-2 text-xs font-semibold ${review.canEdit ? 'text-orange-600' : 'text-gray-400 cursor-not-allowed'}`} disabled={!review.canEdit}>
                        Edit review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'External Reviews' ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Link external review profiles to boost credibility.</p>
              <button onClick={() => setExternalDrawerOpen(true)} className="px-3 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Add External Source</button>
            </div>
            {externalSources.some((source) => source.status === 'Pending') ? (
              <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
                External reviews are pending verification.
              </div>
            ) : null}
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Profile URL</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Total Reviews</th>
                    <th className="px-4 py-3">Proof</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700">
                  {externalSources.map((source) => (
                    <tr key={source.platform}>
                      <td className="px-4 py-3 font-semibold text-gray-900">{source.platform}</td>
                      <td className="px-4 py-3 text-xs text-gray-500 truncate max-w-[180px]">{source.url}</td>
                      <td className="px-4 py-3">{source.rating}</td>
                      <td className="px-4 py-3">{source.reviews}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-gray-600">{source.proof}</span>
                      </td>
                      <td className="px-4 py-3">{source.region}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${
                          source.status === 'Verified'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-orange-50 text-orange-600 border-orange-200'
                        }`}>
                          {source.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">Edit</button>
                          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTab === 'Verification & Badges' ? (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Verification Progress</h4>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{completedSteps} of {verificationSteps.length} completed</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500" style={{ width: `${progressPercent}%` }}></div>
              </div>
              <div className="mt-4 space-y-3">
                {verificationSteps.map((step) => (
                  <div key={step.label} className="flex items-center gap-2 text-sm">
                    <span className={`h-6 w-6 rounded-full flex items-center justify-center ${step.completed ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      <i className={step.completed ? 'ri-check-line' : 'ri-checkbox-blank-circle-line'}></i>
                    </span>
                    <span className="text-gray-700">{step.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Current Badge Status</h4>
                <div className="text-xs text-gray-600">Badge level: Gold</div>
                <div className="text-xs text-gray-600">Issued on: 2025-10-12</div>
                <div className="text-xs text-gray-600">Valid till: 2026-10-12</div>
                <div className="mt-2 rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-orange-700">
                  Status: Pending renewal review
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Apply for Verification</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Verification type</label>
                    <select className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                      <option>Business Verified Badge</option>
                      <option>Trusted Seller Badge</option>
                      <option>High-Volume Seller</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Notes to admin</label>
                    <textarea className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} placeholder="Share context for review"></textarea>
                  </div>
                  <button className="w-full px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Upload attachments</button>
                  <button className="w-full px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Submit request</button>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Admin Review Status</h4>
                <div className="text-xs text-gray-600">Submitted: 2026-02-01 10:12 AM</div>
                <div className="text-xs text-gray-600">Reviewed by: Pending</div>
                <div className="mt-2 inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border bg-orange-50 text-orange-600 border-orange-200">Pending</div>
                <div className="mt-2 text-xs text-gray-500">Admin notes will appear here after review.</div>
                <button className="mt-3 px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Reapply</button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {externalDrawerOpen ? (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/30" onClick={() => setExternalDrawerOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Add External Review Source</h3>
              <button onClick={() => setExternalDrawerOpen(false)} className="h-9 w-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Platform</label>
                <select className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Google Business Profile</option>
                  <option>Trustpilot</option>
                  <option>Facebook Reviews</option>
                  <option>Yelp</option>
                  <option>Justdial</option>
                  <option>Sulekha</option>
                  <option>TripAdvisor</option>
                  <option>Add custom platform</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Profile URL</label>
                <input className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="https://" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Rating (1-5)</label>
                  <input type="number" min="1" max="5" className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="4.5" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Total reviews</label>
                  <input type="number" min="0" className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="120" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Screenshot upload</label>
                <button className="mt-1 w-full px-3 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Upload screenshot</button>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Notes</label>
                <textarea className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} placeholder="Optional notes"></textarea>
              </div>
              <div className="text-xs text-gray-500">Status: Pending verification</div>
              <button className="w-full px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Add source</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


export function MarketplaceSettings() {
  const initialSettings = {
    sellingEnabled: true,
    b2cEnabled: true,
    b2bEnabled: true,
    primaryMode: 'B2B First',
    defaultVisibility: 'Both',
    defaultServiceTypes: ['Hotels', 'Transfers', 'Packages'],
    defaultExpiry: '15',
    cancellationType: 'Refundable',
    pricingRule: 'Percentage markup',
    markupValue: '12',
    markupType: 'percent',
    roundOff: 'No rounding',
    minMarginWarning: true,
    minMarginValue: '8',
    allowDifferentPricing: true,
    autoAccept: false,
    autoAcceptPrice: '100',
    autoAcceptQuantity: '5',
    autoAcceptValidity: '2',
    offerValidity: '48 hrs',
    allowCounterOffers: true,
    settlementMode: 'Escrow release after fulfilment',
    partialRelease: true,
    payoutFrequency: 'Weekly',
    payoutThreshold: '500',
    showSupplierName: 'After deal confirmation',
    showRatings: true,
    showResponseTime: true,
    profileStatus: 'Public',
    allowDiscovery: true,
    allowEnquiries: true,
    notifications: {
      requests: {
        newRequest: true,
        newMessage: true,
        counterOffer: true,
      },
      deals: {
        dealAccepted: true,
        paymentReceived: true,
        escrowReleased: true,
        payoutCompleted: true,
      },
      trust: {
        newReview: true,
        verificationUpdate: true,
        disputeRaised: true,
      },
      channels: {
        inApp: true,
        email: true,
        whatsapp: false,
      },
    },
  };

  const [settings, setSettings] = React.useState(initialSettings);
  const [hasUnsaved, setHasUnsaved] = React.useState(false);
  const [confirmAction, setConfirmAction] = React.useState(null);

  const walletVerified = false;

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasUnsaved(true);
  };

  const updateNotification = (group, key, value) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [group]: {
          ...prev.notifications[group],
          [key]: value,
        },
      },
    }));
    setHasUnsaved(true);
  };

  const handleToggle = (key, value) => {
    if (key === 'sellingEnabled' && settings.sellingEnabled && !value) {
      setConfirmAction({
        key,
        value,
        title: 'Pause marketplace listings?',
        description: 'Turning off selling will hide all active listings until you re-enable it.',
      });
      return;
    }
    if (key === 'b2cEnabled' && settings.b2cEnabled && !value) {
      setConfirmAction({
        key,
        value,
        title: 'Disable B2C sales?',
        description: 'B2C pricing fields will be hidden and B2C listings will be paused.',
      });
      return;
    }
    updateSetting(key, value);
  };

  const applyConfirmAction = () => {
    if (!confirmAction) return;
    updateSetting(confirmAction.key, confirmAction.value);
    if (confirmAction.key === 'b2cEnabled' && confirmAction.value === false) {
      updateSetting('defaultVisibility', 'B2B only');
    }
    setConfirmAction(null);
  };

  const toggleServiceType = (service) => {
    setSettings((prev) => {
      const exists = prev.defaultServiceTypes.includes(service);
      return {
        ...prev,
        defaultServiceTypes: exists
          ? prev.defaultServiceTypes.filter((item) => item !== service)
          : [...prev.defaultServiceTypes, service],
      };
    });
    setHasUnsaved(true);
  };

  const resetDefaults = () => {
    setSettings(initialSettings);
    setHasUnsaved(false);
  };

  const saveChanges = () => {
    setHasUnsaved(false);
  };

  const Toggle = ({ checked, onChange, disabled }) => (
    <button
      type="button"
      onClick={() => {
        if (!disabled) {
          onChange(!checked);
        }
      }}
      className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${
        disabled ? 'bg-gray-200' : checked ? 'bg-orange-500' : 'bg-gray-200'
      }`}
    >
      <span
        className={`h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : 'translate-x-0'} ${
          disabled ? 'opacity-70' : ''
        }`}
      ></span>
    </button>
  );

  const b2cFieldsVisible = settings.b2cEnabled;
  const hasVisibilityConflict = !b2cFieldsVisible && settings.defaultVisibility !== 'B2B only';
  const autoAcceptInvalid = settings.autoAccept && (!settings.autoAcceptPrice || !settings.autoAcceptQuantity || !settings.autoAcceptValidity);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Marketplace Settings</h3>
            <p className="text-sm text-gray-500 mt-1">Control how you buy and sell inventory on the marketplace</p>
            <p className="text-xs text-gray-500 mt-1">Last saved on: Feb 07, 2026 09:12 AM</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={resetDefaults}
              className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap"
            >
              Reset to Default
            </button>
            <button
              onClick={saveChanges}
              className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {!settings.sellingEnabled ? (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
          Marketplace is currently paused. Enable selling to show listings again.
        </div>
      ) : null}

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Marketplace Participation</h3>
          <p className="text-xs text-gray-500">Enable channels without deleting data.</p>
        </div>
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Enable Marketplace Selling</p>
              <p className="text-xs text-gray-500">Turn off to hide all your listings temporarily.</p>
            </div>
            <Toggle checked={settings.sellingEnabled} onChange={(value) => handleToggle('sellingEnabled', value)} />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Enable B2C Sales</p>
              <p className="text-xs text-gray-500">Allow your listings to appear on the B2C website.</p>
            </div>
            <Toggle checked={settings.b2cEnabled} onChange={(value) => handleToggle('b2cEnabled', value)} />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Enable B2B Sales</p>
              <p className="text-xs text-gray-500">B2B selling is always enabled for marketplace.</p>
            </div>
            <Toggle checked={settings.b2bEnabled} onChange={() => {}} disabled />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Primary Selling Mode</p>
              <p className="text-xs text-gray-500">Defines priority in marketplace search results.</p>
            </div>
            <select
              value={settings.primaryMode}
              onChange={(event) => updateSetting('primaryMode', event.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>B2B First</option>
              <option>B2C First</option>
              <option>Both Equal</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Default Listing Preferences</h3>
          <p className="text-xs text-gray-500">Applied automatically to new listings. You can override per listing.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Visibility</label>
            <select
              value={settings.defaultVisibility}
              onChange={(event) => updateSetting('defaultVisibility', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>B2B only</option>
              {b2cFieldsVisible ? <option>B2C only</option> : null}
              {b2cFieldsVisible ? <option>Both</option> : null}
            </select>
            {hasVisibilityConflict ? (
              <p className="text-xs text-red-600 mt-1">B2C is disabled. Switch visibility to B2B only.</p>
            ) : null}
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Inventory Expiry</label>
            <select
              value={settings.defaultExpiry}
              onChange={(event) => updateSetting('defaultExpiry', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="7">7 days</option>
              <option value="15">15 days</option>
              <option value="30">30 days</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Service Types</label>
            <div className="mt-2 grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
              {['Flights', 'Hotels', 'Transfers', 'Sightseeing', 'Packages', 'Insurance'].map((service) => (
                <label key={service} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={settings.defaultServiceTypes.includes(service)}
                    onChange={() => toggleServiceType(service)}
                    className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                  />
                  {service}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Cancellation Type</label>
            <select
              value={settings.cancellationType}
              onChange={(event) => updateSetting('cancellationType', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>Refundable</option>
              <option>Non-refundable</option>
              <option>Conditional</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Pricing & Margin Rules</h3>
          <p className="text-xs text-gray-500">Standardize B2B vs B2C pricing logic.</p>
        </div>
        {b2cFieldsVisible ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default B2C Pricing Rule</label>
              <select
                value={settings.pricingRule}
                onChange={(event) => updateSetting('pricingRule', event.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option>Fixed markup</option>
                <option>Percentage markup</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Markup Value</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={settings.markupValue}
                  onChange={(event) => updateSetting('markupValue', event.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  type="number"
                />
                <select
                  value={settings.markupType}
                  onChange={(event) => updateSetting('markupType', event.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="percent">%</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500">
            B2C pricing rules are hidden because B2C sales are disabled.
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Round-off Rule</label>
            <select
              value={settings.roundOff}
              onChange={(event) => updateSetting('roundOff', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>No rounding</option>
              <option>Nearest 10</option>
              <option>Nearest 50</option>
              <option>Nearest 100</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Minimum Margin Warning</label>
            <div className="mt-1 flex items-center gap-3">
              <Toggle checked={settings.minMarginWarning} onChange={(value) => updateSetting('minMarginWarning', value)} />
              <input
                value={settings.minMarginValue}
                onChange={(event) => updateSetting('minMarginValue', event.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                type="number"
                placeholder="%"
                disabled={!settings.minMarginWarning}
              />
              <span className="text-xs text-gray-500">% margin threshold</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Allow different pricing per listing</p>
            <p className="text-xs text-gray-500">Advanced control for special deals.</p>
          </div>
          <Toggle checked={settings.allowDifferentPricing} onChange={(value) => updateSetting('allowDifferentPricing', value)} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Negotiation & Deal Controls</h3>
          <p className="text-xs text-gray-500">Control how requests convert to deals.</p>
        </div>
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Auto-accept Requests</p>
              <p className="text-xs text-gray-500">Automatically accept requests that meet conditions.</p>
            </div>
            <Toggle checked={settings.autoAccept} onChange={(value) => updateSetting('autoAccept', value)} />
          </div>
          {settings.autoAccept ? (
            <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
              Auto-accept may create binding deals.
            </div>
          ) : null}
          {settings.autoAccept ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Price greater than</label>
                <input
                  value={settings.autoAcceptPrice}
                  onChange={(event) => updateSetting('autoAcceptPrice', event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  type="number"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Quantity less than</label>
                <input
                  value={settings.autoAcceptQuantity}
                  onChange={(event) => updateSetting('autoAcceptQuantity', event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  type="number"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Validity less than</label>
                <input
                  value={settings.autoAcceptValidity}
                  onChange={(event) => updateSetting('autoAcceptValidity', event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  type="number"
                />
              </div>
            </div>
          ) : null}
          {autoAcceptInvalid ? (
            <p className="text-xs text-red-600">All auto-accept conditions must be filled.</p>
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Offer Validity</label>
              <select
                value={settings.offerValidity}
                onChange={(event) => updateSetting('offerValidity', event.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option>24 hrs</option>
                <option>48 hrs</option>
                <option>72 hrs</option>
                <option>Custom</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Allow Counter Offers</p>
                <p className="text-xs text-gray-500">Enable negotiation flexibility.</p>
              </div>
              <Toggle checked={settings.allowCounterOffers} onChange={(value) => updateSetting('allowCounterOffers', value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Wallet & Settlement Preferences</h3>
          <p className="text-xs text-gray-500">These settings apply only to marketplace deals.</p>
        </div>
        {!walletVerified ? (
          <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-700">
            Wallet is not verified. Payout settings are locked until verification.
          </div>
        ) : null}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Default Settlement Mode</label>
            <select
              value={settings.settlementMode}
              onChange={(event) => updateSetting('settlementMode', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>Escrow release after fulfilment</option>
              <option>Manual release request</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Partial Release Allowed</p>
              <p className="text-xs text-gray-500">Allow partial escrow release per line item.</p>
            </div>
            <Toggle checked={settings.partialRelease} onChange={(value) => updateSetting('partialRelease', value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Preferred Payout Frequency</label>
            <select
              value={settings.payoutFrequency}
              onChange={(event) => updateSetting('payoutFrequency', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              disabled={!walletVerified}
            >
              <option>Daily</option>
              <option>Weekly</option>
              <option>Monthly</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Payout Threshold</label>
            <input
              value={settings.payoutThreshold}
              onChange={(event) => updateSetting('payoutThreshold', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              type="number"
              disabled={!walletVerified}
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Notifications & Alerts</h3>
          <p className="text-xs text-gray-500">Avoid notification fatigue.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Requests & Chats</p>
            <label className="flex items-center justify-between text-sm">
              New request received
              <Toggle checked={settings.notifications.requests.newRequest} onChange={(value) => updateNotification('requests', 'newRequest', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              New message
              <Toggle checked={settings.notifications.requests.newMessage} onChange={(value) => updateNotification('requests', 'newMessage', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Counter-offer received
              <Toggle checked={settings.notifications.requests.counterOffer} onChange={(value) => updateNotification('requests', 'counterOffer', value)} />
            </label>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Deals & Payments</p>
            <label className="flex items-center justify-between text-sm">
              Deal accepted
              <Toggle checked={settings.notifications.deals.dealAccepted} onChange={(value) => updateNotification('deals', 'dealAccepted', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Payment received
              <Toggle checked={settings.notifications.deals.paymentReceived} onChange={(value) => updateNotification('deals', 'paymentReceived', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Escrow released
              <Toggle checked={settings.notifications.deals.escrowReleased} onChange={(value) => updateNotification('deals', 'escrowReleased', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Payout completed
              <Toggle checked={settings.notifications.deals.payoutCompleted} onChange={(value) => updateNotification('deals', 'payoutCompleted', value)} />
            </label>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Trust & Compliance</p>
            <label className="flex items-center justify-between text-sm">
              New review received
              <Toggle checked={settings.notifications.trust.newReview} onChange={(value) => updateNotification('trust', 'newReview', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Verification status update
              <Toggle checked={settings.notifications.trust.verificationUpdate} onChange={(value) => updateNotification('trust', 'verificationUpdate', value)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              Dispute raised
              <Toggle checked={settings.notifications.trust.disputeRaised} onChange={(value) => updateNotification('trust', 'disputeRaised', value)} />
            </label>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Channels</p>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={settings.notifications.channels.inApp} onChange={(event) => updateNotification('channels', 'inApp', event.target.checked)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
              In-app
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={settings.notifications.channels.email} onChange={(event) => updateNotification('channels', 'email', event.target.checked)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
              Email
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={settings.notifications.channels.whatsapp} onChange={(event) => updateNotification('channels', 'whatsapp', event.target.checked)} className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
              WhatsApp
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Privacy & Visibility Controls</h3>
          <p className="text-xs text-gray-500">Balance transparency and protection.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Show supplier name to buyer</label>
            <select
              value={settings.showSupplierName}
              onChange={(event) => updateSetting('showSupplierName', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>Always</option>
              <option>After deal confirmation</option>
              <option>Never</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Show ratings publicly</p>
              <p className="text-xs text-gray-500">Display ratings on listings.</p>
            </div>
            <Toggle checked={settings.showRatings} onChange={(value) => updateSetting('showRatings', value)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Show response time publicly</p>
              <p className="text-xs text-gray-500">Display response time on listings.</p>
            </div>
            <Toggle checked={settings.showResponseTime} onChange={(value) => updateSetting('showResponseTime', value)} />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Marketplace Profile Visibility</h3>
          <p className="text-xs text-gray-500">Control public presence.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Marketplace Profile Status</label>
            <select
              value={settings.profileStatus}
              onChange={(event) => updateSetting('profileStatus', event.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option>Public</option>
              <option>Hidden</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Allow profile discovery</p>
              <p className="text-xs text-gray-500">Let others find your profile.</p>
            </div>
            <Toggle checked={settings.allowDiscovery} onChange={(value) => updateSetting('allowDiscovery', value)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Allow direct enquiries</p>
              <p className="text-xs text-gray-500">Enable marketplace users to message you.</p>
            </div>
            <Toggle checked={settings.allowEnquiries} onChange={(value) => updateSetting('allowEnquiries', value)} />
          </div>
        </div>
        <div>
          <button className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Preview Public Profile</button>
        </div>
      </div>

      {hasUnsaved ? (
        <div className="fixed bottom-4 right-6 left-6 bg-white border border-gray-200 shadow-lg rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 z-40">
          <div className="text-sm text-gray-600">You have unsaved changes. Review settings before saving.</div>
          <div className="flex items-center gap-2">
            <button onClick={resetDefaults} className="px-3 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Reset</button>
            <button onClick={saveChanges} className="px-3 py-1.5 text-xs font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Save Changes</button>
          </div>
        </div>
      ) : null}

      {confirmAction ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setConfirmAction(null)}></div>
          <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{confirmAction.title}</h3>
            <p className="text-sm text-gray-500 mb-4">{confirmAction.description}</p>
            <div className="flex items-center justify-end gap-2">
              <button onClick={() => setConfirmAction(null)} className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={applyConfirmAction} className="px-4 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700">Confirm</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default MarketplaceTabs;
