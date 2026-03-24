import React, { useMemo, useState } from 'react';
import {
  Settings2,
  ListChecks,
  Flag,
  Plane,
  Building2,
  Bed,
  Utensils,
  Hotel,
  Globe2,
  Banknote,
  Percent,
  Wallet,
  Car,
  Users,
  MapPin,
  ClipboardList,
  FileCheck,
  Ticket,
  Briefcase,
  ArrowUpDown,
  FileText,
  Inbox,
  PhoneCall,
  MessageCircle,
  CalendarClock,
  ShieldCheck,
  Luggage,
  CreditCard
} from 'lucide-react';
import MasterTable from './MasterTable';

const SIDEBAR_GROUPS = [
  {
    label: 'CRM Masters',
    items: [
      { key: 'enquiryStatuses', label: 'Enquiry Statuses', icon: ListChecks },
      { key: 'leadSources', label: 'Lead Sources', icon: Globe2 },
      { key: 'priorities', label: 'Priorities', icon: Flag },
      { key: 'enquirySubStatuses', label: 'Enquiry Sub-Statuses', icon: ClipboardList },
      { key: 'lossReasons', label: 'Loss Reasons', icon: FileCheck },
      { key: 'followUpOutcomes', label: 'Follow-up Outcomes', icon: PhoneCall },
      { key: 'contactPreferences', label: 'Contact Preferences', icon: MessageCircle },
      { key: 'clientTags', label: 'Client Tags', icon: Users },
      { key: 'industries', label: 'Industries', icon: Briefcase }
    ]
  },
  {
    label: 'Itinerary Masters',
    items: [
      { key: 'destinations', label: 'Destinations', icon: MapPin },
      { key: 'airlines', label: 'Airlines', icon: Plane },
      { key: 'hotels', label: 'Hotel Inventory', icon: Building2 },
      { key: 'roomTypes', label: 'Room Types', icon: Bed },
      { key: 'activities', label: 'Activities Catalog', icon: Utensils },
      { key: 'transferTypes', label: 'Transfer Types', icon: Car },
      { key: 'mealPlans', label: 'Meal Plans', icon: Utensils },
      { key: 'amenities', label: 'Amenity Tags', icon: Hotel },
      { key: 'supplierTiers', label: 'Supplier Tiers', icon: ArrowUpDown },
      { key: 'proposalTemplates', label: 'Proposal Templates', icon: FileText }
    ]
  },
  {
    label: 'Communication',
    items: [
      { key: 'commTemplates', label: 'Message Templates', icon: Inbox },
      { key: 'messageTags', label: 'Message Tags', icon: Flag },
      { key: 'meetingPurposes', label: 'Meeting Purposes', icon: CalendarClock }
    ]
  },
  {
    label: 'Documents',
    items: [
      { key: 'documentTypes', label: 'Document Types', icon: FileCheck },
      { key: 'validityRules', label: 'Validity Rules', icon: ShieldCheck }
    ]
  },
  {
    label: 'Finance',
    items: [
      { key: 'taxRates', label: 'Tax Rules', icon: Percent },
      { key: 'paymentModes', label: 'Payment Modes', icon: Wallet },
      { key: 'currencies', label: 'Currencies', icon: Banknote },
      { key: 'invoicePrefixes', label: 'Invoice Prefixes', icon: FileText },
      { key: 'chargeTypes', label: 'Charge Types', icon: CreditCard },
      { key: 'refundReasons', label: 'Refund Reasons', icon: FileCheck },
      { key: 'expenseCategories', label: 'Expense Categories', icon: ClipboardList },
      { key: 'regionalTaxTemplates', label: 'Tax Templates', icon: Percent }
    ]
  },
  {
    label: 'Operations',
    items: [
      { key: 'vendors', label: 'Vendor List', icon: Building2 },
      { key: 'vehicleTypes', label: 'Vehicle Types', icon: Car },
      { key: 'dmcTiers', label: 'DMC Tiers', icon: ArrowUpDown },
      { key: 'guideLanguages', label: 'Guide Languages', icon: Globe2 },
      { key: 'ticketClasses', label: 'Ticket Classes', icon: Ticket },
      { key: 'baggagePolicies', label: 'Baggage Policies', icon: Luggage },
      { key: 'serviceSlas', label: 'Service SLAs', icon: ShieldCheck }
    ]
  },
  {
    label: 'Bookings',
    items: [
      { key: 'bookingStatuses', label: 'Booking Statuses', icon: ListChecks },
      { key: 'cancellationReasons', label: 'Cancellation Reasons', icon: FileCheck },
      { key: 'paymentSchedules', label: 'Payment Schedules', icon: CalendarClock }
    ]
  },
  {
    label: 'Wallet / Accounts',
    items: [
      { key: 'ledgerHeads', label: 'Ledger Heads', icon: ClipboardList },
      { key: 'paymentGateways', label: 'Payment Gateways', icon: CreditCard }
    ]
  }
];

const masterData = {
  enquiryStatuses: {
    title: 'Enquiry Statuses',
    description: 'Manage pipeline stages used across CRM',
    columns: [
      { header: 'Status', accessor: 'name' },
      { header: 'Description', accessor: 'description' },
      { header: 'Order', accessor: 'order', width: '80px' }
    ],
    rows: [
      { name: 'New', description: 'Fresh inbound lead', order: 1 },
      { name: 'In Progress', description: 'Actively working with lead', order: 2 },
      { name: 'Quotation Sent', description: 'Proposal shared with client', order: 3 },
      { name: 'Follow Up', description: 'Waiting for client response', order: 4 },
      { name: 'Won', description: 'Converted successfully', order: 5 },
      { name: 'Lost', description: 'Did not convert', order: 6 }
    ]
  },
  leadSources: {
    title: 'Lead Sources',
    description: 'Channels driving inbound enquiries',
    columns: [
      { header: 'Source', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Instagram', type: 'Social', notes: 'Organic & ads' },
      { name: 'Website', type: 'Owned', notes: 'Landing forms' },
      { name: 'Referral', type: 'Partner', notes: 'Affiliate partners' },
      { name: 'Walk-in', type: 'Offline', notes: 'Store footfall' },
      { name: 'Google Ads', type: 'Paid', notes: 'Search campaigns' }
    ]
  },
  priorities: {
    title: 'Priorities',
    description: 'Lead priority levels',
    columns: [
      { header: 'Priority', accessor: 'name' },
      { header: 'Color', accessor: 'color' },
      { header: 'Description', accessor: 'description' }
    ],
    rows: [
      { name: 'High', color: 'Red', description: 'Time-sensitive or high value' },
      { name: 'Medium', color: 'Orange', description: 'Standard follow-up' },
      { name: 'Low', color: 'Green', description: 'Cold or long-term leads' }
    ]
  },
  enquirySubStatuses: {
    title: 'Enquiry Sub-Statuses',
    description: 'Detailed milestones for each enquiry',
    columns: [
      { header: 'Name', accessor: 'name' },
      { header: 'Belongs To', accessor: 'parent' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Docs Pending', parent: 'In Progress', notes: 'Waiting for passports' },
      { name: 'Payment Follow-up', parent: 'Quotation Sent', notes: 'Payment reminder sent' },
      { name: 'Visa Submitted', parent: 'In Progress', notes: 'Awaiting approval' },
      { name: 'Final Itinerary Approved', parent: 'Follow Up', notes: 'Ready to ticket' },
      { name: 'Ticketing', parent: 'Won', notes: 'Issuing tickets' }
    ]
  },
  lossReasons: {
    title: 'Loss Reasons',
    description: 'Structured reasons for lost deals',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Category', accessor: 'category' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Price Too High', category: 'Pricing', notes: 'Budget mismatch' },
      { name: 'Travel Dates Not Flexible', category: 'Availability', notes: 'No inventory' },
      { name: 'Chose Competitor', category: 'Competition', notes: 'Selected other agency' },
      { name: 'Not Travelling Anymore', category: 'Cancelled', notes: 'Plan dropped' },
      { name: 'Delayed Decision', category: 'Timeline', notes: 'Follow later' }
    ]
  },
  followUpOutcomes: {
    title: 'Follow-up Outcomes',
    description: 'Call/meeting results presets',
    columns: [
      { header: 'Outcome', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Answered', type: 'Call', notes: 'Spoke with client' },
      { name: 'No Answer', type: 'Call', notes: 'Left voicemail' },
      { name: 'Reschedule', type: 'Meeting', notes: 'New time shared' },
      { name: 'Decision Pending', type: 'Meeting', notes: 'Waiting on approvals' },
      { name: 'Not Interested', type: 'Call', notes: 'Close lead' }
    ]
  },
  contactPreferences: {
    title: 'Contact Preferences',
    description: 'Client communication preferences',
    columns: [
      { header: 'Preference', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Email', notes: 'Best during working hours' },
      { name: 'Phone', notes: 'Afternoons only' },
      { name: 'WhatsApp', notes: 'Quick responses' },
      { name: 'Do Not Disturb', notes: 'Contact only via email' }
    ]
  },
  clientTags: {
    title: 'Client Tags / Segments',
    description: 'Segment clients for personalization',
    columns: [
      { header: 'Tag', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'VIP', notes: 'High value repeat' },
      { name: 'Honeymoon', notes: 'Romantic trips' },
      { name: 'Corporate', notes: 'Company accounts' },
      { name: 'Budget', notes: 'Price sensitive' },
      { name: 'Family', notes: 'Kids-friendly needs' }
    ]
  },
  industries: {
    title: 'Industries / Client Types',
    description: 'Useful for B2B and agents',
    columns: [
      { header: 'Industry', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Travel Agent', notes: 'Retail sub-agent' },
      { name: 'Corporate Travel', notes: 'Business accounts' },
      { name: 'Wedding Planner', notes: 'Group & events' },
      { name: 'MICE', notes: 'Meetings & Incentives' },
      { name: 'Education', notes: 'Student groups' }
    ]
  },
  destinations: {
    title: 'Destinations',
    description: 'Preferred locations for itineraries',
    columns: [
      { header: 'Destination', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Country', accessor: 'country' }
    ],
    rows: [
      { name: 'Bali', region: 'Asia', country: 'Indonesia' },
      { name: 'Paris', region: 'Europe', country: 'France' },
      { name: 'Dubai', region: 'Middle East', country: 'UAE' },
      { name: 'Phuket', region: 'Asia', country: 'Thailand' },
      { name: 'Swiss Alps', region: 'Europe', country: 'Switzerland' }
    ]
  },
  airlines: {
    title: 'Airline Master',
    description: 'Airline inventory with codes',
    columns: [
      { header: 'Airline', accessor: 'name' },
      { header: 'IATA', accessor: 'iata', width: '90px' },
      { header: 'Logo URL', accessor: 'logo' }
    ],
    rows: [
      { name: 'Singapore Airlines', iata: 'SQ', logo: 'https://singaporeair.com/logo.png' },
      { name: 'Emirates', iata: 'EK', logo: 'https://emirates.com/logo.png' },
      { name: 'Qatar Airways', iata: 'QR', logo: 'https://qatarairways.com/logo.png' },
      { name: 'Vistara', iata: 'UK', logo: 'https://airvistara.com/logo.png' },
      { name: 'IndiGo', iata: '6E', logo: 'https://goindigo.in/logo.png' }
    ]
  },
  hotels: {
    title: 'Hotel Inventory',
    description: 'Manage contracted hotels',
    columns: [
      { header: 'Hotel Name', accessor: 'name' },
      { header: 'City', accessor: 'city' },
      { header: 'Star', accessor: 'star', width: '70px' },
      { header: 'Meal Plan', accessor: 'mealPlan' }
    ],
    rows: [
      { name: 'The Oberoi Udaivilas', city: 'Udaipur', star: '5-Star', mealPlan: 'Breakfast' },
      { name: 'Marina Bay Sands', city: 'Singapore', star: '5-Star', mealPlan: 'Breakfast + Dinner' },
      { name: 'Conrad Bali', city: 'Bali', star: '5-Star', mealPlan: 'Breakfast' },
      { name: 'Hilton Dubai Creek', city: 'Dubai', star: '4-Star', mealPlan: 'Half Board' },
      { name: 'Novotel Phuket', city: 'Phuket', star: '4-Star', mealPlan: 'Breakfast' }
    ]
  },
  roomTypes: {
    title: 'Room Types',
    description: 'Standard room categories',
    columns: [
      { header: 'Room Type', accessor: 'name' },
      { header: 'Occupancy', accessor: 'occupancy' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Deluxe Room', occupancy: '2A', notes: 'City view' },
      { name: 'Premier Pool View', occupancy: '2A+1C', notes: 'Balcony with pool view' },
      { name: 'Suite', occupancy: '2A+2C', notes: 'Separate living area' },
      { name: 'Family Room', occupancy: '4A', notes: 'Bunk beds' }
    ]
  },
  activities: {
    title: 'Activities Catalog',
    description: 'Experiences & activities',
    columns: [
      { header: 'Activity', accessor: 'name' },
      { header: 'Destination', accessor: 'destination' },
      { header: 'Type', accessor: 'type' }
    ],
    rows: [
      { name: 'Sunset Cruise', destination: 'Bali', type: 'Leisure' },
      { name: 'Desert Safari', destination: 'Dubai', type: 'Adventure' },
      { name: 'Eiffel Tower Skip-the-Line', destination: 'Paris', type: 'Sightseeing' },
      { name: 'Mount Titlis Day Trip', destination: 'Swiss Alps', type: 'Adventure' },
      { name: 'Phi Phi Island Hopping', destination: 'Phuket', type: 'Leisure' }
    ]
  },
  transferTypes: {
    title: 'Transfer Types',
    description: 'Ground/boat/rail transfer options',
    columns: [
      { header: 'Transfer', accessor: 'name' },
      { header: 'Mode', accessor: 'mode' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Private Car', mode: 'Road', notes: 'Sedan/SUV' },
      { name: 'SIC Coach', mode: 'Road', notes: 'Shared coach' },
      { name: 'Speedboat', mode: 'Sea', notes: 'Island transfers' },
      { name: 'Rail Transfer', mode: 'Rail', notes: 'Intercity' }
    ]
  },
  mealPlans: {
    title: 'Meal Plans',
    description: 'Standard meal plan options',
    columns: [
      { header: 'Plan', accessor: 'name' },
      { header: 'Includes', accessor: 'includes' }
    ],
    rows: [
      { name: 'Breakfast Only', includes: 'Breakfast' },
      { name: 'Half Board', includes: 'Breakfast + Dinner' },
      { name: 'Full Board', includes: 'Breakfast + Lunch + Dinner' },
      { name: 'All Inclusive', includes: 'All meals + drinks' }
    ]
  },
  amenities: {
    title: 'Amenity Tags',
    description: 'Hotel/itinerary amenity labels',
    columns: [
      { header: 'Amenity', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Free Wi-Fi', notes: 'Throughout property' },
      { name: 'Beachfront', notes: 'Direct beach access' },
      { name: 'Kids Club', notes: 'Supervised kids area' },
      { name: 'Pool', notes: 'Infinity / heated' },
      { name: 'Spa', notes: 'On-site spa' }
    ]
  },
  supplierTiers: {
    title: 'Supplier Tiers',
    description: 'Tiered partner rate categories',
    columns: [
      { header: 'Tier', accessor: 'name' },
      { header: 'Margin', accessor: 'margin' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Gold', margin: '20%', notes: 'Top partners' },
      { name: 'Silver', margin: '15%', notes: 'Preferred partners' },
      { name: 'Bronze', margin: '10%', notes: 'Standard partners' }
    ]
  },
  proposalTemplates: {
    title: 'Proposal Templates',
    description: 'Reusable cover notes & layouts',
    columns: [
      { header: 'Template', accessor: 'name' },
      { header: 'Use Case', accessor: 'useCase' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Luxury Honeymoon', useCase: 'Couples', notes: 'Romantic tone' },
      { name: 'Family Holiday', useCase: 'Families', notes: 'Kid-friendly highlights' },
      { name: 'Corporate Retreat', useCase: 'Corporate', notes: 'Team-building' },
      { name: 'Adventure Seeker', useCase: 'Adventure', notes: 'Action heavy' }
    ]
  },
  commTemplates: {
    title: 'Message Templates',
    description: 'Email/WhatsApp/Call log templates',
    columns: [
      { header: 'Template', accessor: 'name' },
      { header: 'Channel', accessor: 'channel' },
      { header: 'Purpose', accessor: 'purpose' }
    ],
    rows: [
      { name: 'Welcome Email', channel: 'Email', purpose: 'Introduction' },
      { name: 'Quote Sent', channel: 'Email', purpose: 'Proposal delivery' },
      { name: 'Follow-up Nudge', channel: 'WhatsApp', purpose: 'Reminder' },
      { name: 'Payment Reminder', channel: 'WhatsApp', purpose: 'Payment' },
      { name: 'Call Log', channel: 'Call', purpose: 'Notes template' }
    ]
  },
  messageTags: {
    title: 'Message Tags',
    description: 'Sentiment and action tags',
    columns: [
      { header: 'Tag', accessor: 'name' },
      { header: 'Type', accessor: 'type' }
    ],
    rows: [
      { name: 'Positive', type: 'Sentiment' },
      { name: 'Neutral', type: 'Sentiment' },
      { name: 'Negative', type: 'Sentiment' },
      { name: 'Action Required', type: 'Action' },
      { name: 'Urgent', type: 'Priority' }
    ]
  },
  meetingPurposes: {
    title: 'Meeting / Call Purposes',
    description: 'Standard meeting reasons',
    columns: [
      { header: 'Purpose', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Discovery Call', notes: 'Qualify lead' },
      { name: 'Proposal Review', notes: 'Walk through quote' },
      { name: 'Docs Collection', notes: 'Visa/passport docs' },
      { name: 'Closure Call', notes: 'Finalize decision' }
    ]
  },
  documentTypes: {
    title: 'Document Types',
    description: 'Documents you request or share',
    columns: [
      { header: 'Type', accessor: 'name' },
      { header: 'Usage', accessor: 'usage' }
    ],
    rows: [
      { name: 'Passport', usage: 'Identity' },
      { name: 'Visa', usage: 'Travel permit' },
      { name: 'Insurance', usage: 'Travel cover' },
      { name: 'Tickets', usage: 'Flight/train' },
      { name: 'Hotel Voucher', usage: 'Accommodation' }
    ]
  },
  validityRules: {
    title: 'Validity Rules',
    description: 'Document validity presets',
    columns: [
      { header: 'Rule', accessor: 'name' },
      { header: 'Duration', accessor: 'duration' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Passport 6M', duration: '6 months', notes: 'From date of travel' },
      { name: 'Visa 30D', duration: '30 days', notes: 'Single entry' },
      { name: 'Insurance Trip Length', duration: 'Trip duration', notes: 'Matches travel' }
    ]
  },
  taxRates: {
    title: 'Tax Rules',
    description: 'GST/TCS/VAT rules for finance',
    columns: [
      { header: 'Tax Name', accessor: 'name' },
      { header: 'Rate', accessor: 'rate' },
      { header: 'Region', accessor: 'region' }
    ],
    rows: [
      { name: 'GST', rate: '5%', region: 'India' },
      { name: 'TCS', rate: '5%', region: 'India' },
      { name: 'VAT', rate: '20%', region: 'EU' },
      { name: 'Service Tax', rate: '8%', region: 'Global' }
    ]
  },
  paymentModes: {
    title: 'Payment Modes',
    description: 'Accepted payment methods',
    columns: [
      { header: 'Mode', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Credit Card', type: 'Online', notes: 'Visa/Master/Amex' },
      { name: 'Bank Transfer', type: 'Offline', notes: 'NEFT/RTGS' },
      { name: 'UPI', type: 'Online', notes: 'India only' },
      { name: 'Cash', type: 'Offline', notes: 'At branch' }
    ]
  },
  currencies: {
    title: 'Currencies',
    description: 'Supported billing currencies',
    columns: [
      { header: 'Currency', accessor: 'name' },
      { header: 'Code', accessor: 'code' },
      { header: 'Symbol', accessor: 'symbol' }
    ],
    rows: [
      { name: 'US Dollar', code: 'USD', symbol: '$' },
      { name: 'Euro', code: 'EUR', symbol: '€' },
      { name: 'Indian Rupee', code: 'INR', symbol: '₹' },
      { name: 'UAE Dirham', code: 'AED', symbol: 'د.إ' },
      { name: 'Singapore Dollar', code: 'SGD', symbol: 'S$' }
    ]
  },
  invoicePrefixes: {
    title: 'Invoice Prefixes',
    description: 'Prefix and sequence rules',
    columns: [
      { header: 'Prefix', accessor: 'prefix' },
      { header: 'Business Line', accessor: 'line' },
      { header: 'Example', accessor: 'example' }
    ],
    rows: [
      { prefix: 'INV-', line: 'B2C', example: 'INV-2025-001' },
      { prefix: 'CORP-', line: 'B2B', example: 'CORP-2025-045' },
      { prefix: 'OPS-', line: 'Operations', example: 'OPS-2025-010' }
    ]
  },
  chargeTypes: {
    title: 'Charge Types',
    description: 'Standard fee types',
    columns: [
      { header: 'Charge', accessor: 'name' },
      { header: 'Category', accessor: 'category' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Service Fee', category: 'Fee', notes: 'Agency service' },
      { name: 'Convenience Fee', category: 'Fee', notes: 'Payment convenience' },
      { name: 'Change Fee', category: 'Penalty', notes: 'Date/Name change' },
      { name: 'Late Payment Fee', category: 'Penalty', notes: 'Delayed payment' }
    ]
  },
  refundReasons: {
    title: 'Refund Reasons',
    description: 'Reasons for refunds/credits',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Trip Cancelled', notes: 'Client cancelled' },
      { name: 'Service Not Delivered', notes: 'Supplier issue' },
      { name: 'Price Adjustment', notes: 'Post-booking change' },
      { name: 'Duplicate Payment', notes: 'Reversal' }
    ]
  },
  expenseCategories: {
    title: 'Expense Categories',
    description: 'Ops/finance expense buckets',
    columns: [
      { header: 'Category', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Operations Cost', notes: 'Tickets, hotel buys' },
      { name: 'Marketing', notes: 'Ads & promotions' },
      { name: 'Commissions', notes: 'Agent commissions' },
      { name: 'Staff Travel', notes: 'Fam trips' }
    ]
  },
  regionalTaxTemplates: {
    title: 'Tax Templates by Region',
    description: 'Pre-bundled tax sets',
    columns: [
      { header: 'Template', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Details', accessor: 'details' }
    ],
    rows: [
      { name: 'India Domestic', region: 'India', details: 'GST 5% + TCS 5%' },
      { name: 'EU Standard', region: 'EU', details: 'VAT 20%' },
      { name: 'Global Service', region: 'Global', details: 'Service Tax 8%' }
    ]
  },
  vendors: {
    title: 'Vendor List',
    description: 'Operations vendor partners',
    columns: [
      { header: 'Vendor', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Contact', accessor: 'contact' }
    ],
    rows: [
      { name: 'Amazing Travels DMC', type: 'DMC', contact: '+971-55-1234567' },
      { name: 'Skyline Transfers', type: 'Transport', contact: '+91-9988776655' },
      { name: 'Sunrise Guides', type: 'Guides', contact: '+62-812-3456-7890' },
      { name: 'Peak Adventures', type: 'Activities', contact: '+65-9123-4567' }
    ]
  },
  vehicleTypes: {
    title: 'Vehicle Types',
    description: 'Fleet options for ground ops',
    columns: [
      { header: 'Vehicle', accessor: 'name' },
      { header: 'Capacity', accessor: 'capacity' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Sedan', capacity: '3 pax', notes: 'City transfers' },
      { name: 'SUV', capacity: '5 pax', notes: 'Family travel' },
      { name: 'Mini Van', capacity: '8 pax', notes: 'Airport groups' },
      { name: 'Coach', capacity: '20 pax', notes: 'Group tours' }
    ]
  },
  dmcTiers: {
    title: 'DMC Tiers',
    description: 'Tier suppliers for DMCs',
    columns: [
      { header: 'Tier', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Premium', notes: 'Top-rated DMCs' },
      { name: 'Preferred', notes: 'Trusted partners' },
      { name: 'Trial', notes: 'New/under evaluation' }
    ]
  },
  guideLanguages: {
    title: 'Guide Languages',
    description: 'Languages offered by guides',
    columns: [
      { header: 'Language', accessor: 'name' },
      { header: 'Region', accessor: 'region' }
    ],
    rows: [
      { name: 'English', region: 'Global' },
      { name: 'French', region: 'Europe' },
      { name: 'Hindi', region: 'India' },
      { name: 'Arabic', region: 'Middle East' },
      { name: 'Bahasa', region: 'SEA' }
    ]
  },
  ticketClasses: {
    title: 'Ticket Classes',
    description: 'Travel class presets',
    columns: [
      { header: 'Class', accessor: 'name' },
      { header: 'Code', accessor: 'code' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Economy', code: 'Y', notes: 'Standard' },
      { name: 'Premium Economy', code: 'W', notes: 'Extra legroom' },
      { name: 'Business', code: 'J', notes: 'Flatbed' },
      { name: 'First', code: 'F', notes: 'Suites' }
    ]
  },
  baggagePolicies: {
    title: 'Baggage Policies',
    description: 'Standard baggage rules',
    columns: [
      { header: 'Policy', accessor: 'name' },
      { header: 'Allowance', accessor: 'allowance' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Short Haul', allowance: '15kg', notes: 'Carry 7kg' },
      { name: 'Long Haul', allowance: '23kg', notes: 'Carry 8kg' },
      { name: 'Low Cost', allowance: 'Hand baggage only', notes: 'Add-on charges' }
    ]
  },
  serviceSlas: {
    title: 'Service SLAs',
    description: 'Operational response times',
    columns: [
      { header: 'SLA', accessor: 'name' },
      { header: 'Target', accessor: 'target' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Quote Turnaround', target: '24 hours', notes: 'From enquiry' },
      { name: 'Payment Confirmation', target: '2 hours', notes: 'After receipt' },
      { name: 'Ticket Issuance', target: '6 hours', notes: 'After payment' },
      { name: 'Support Response', target: '1 hour', notes: 'Business hours' }
    ]
  },
  bookingStatuses: {
    title: 'Booking Statuses',
    description: 'Statuses for booking lifecycle',
    columns: [
      { header: 'Status', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Pending Payment', notes: 'Awaiting funds' },
      { name: 'Ticketed', notes: 'Tickets issued' },
      { name: 'Vouchered', notes: 'Hotel vouchers ready' },
      { name: 'Cancelled', notes: 'Booking cancelled' }
    ]
  },
  cancellationReasons: {
    title: 'Cancellation Reasons',
    description: 'Reasons for booking cancellation',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Client Cancelled', notes: 'Personal reasons' },
      { name: 'Supplier Cancelled', notes: 'Operational issue' },
      { name: 'Force Majeure', notes: 'Weather/strikes' },
      { name: 'Payment Not Received', notes: 'Auto-cancel' }
    ]
  },
  paymentSchedules: {
    title: 'Payment Schedules',
    description: 'Deposit/balance templates',
    columns: [
      { header: 'Name', accessor: 'name' },
      { header: 'Deposit', accessor: 'deposit' },
      { header: 'Balance Due', accessor: 'balance' }
    ],
    rows: [
      { name: 'Standard', deposit: '25% booking', balance: '75% 15 days prior' },
      { name: 'High Demand', deposit: '50% booking', balance: '50% 30 days prior' },
      { name: 'Last Minute', deposit: '100% upfront', balance: '-' }
    ]
  },
  ledgerHeads: {
    title: 'Ledger Heads',
    description: 'Chart of accounts light mapping',
    columns: [
      { header: 'Ledger', accessor: 'name' },
      { header: 'Type', accessor: 'type' }
    ],
    rows: [
      { name: 'Receivables', type: 'Asset' },
      { name: 'Payables', type: 'Liability' },
      { name: 'Revenue - Tours', type: 'Income' },
      { name: 'COGS - Tours', type: 'Expense' },
      { name: 'Marketing', type: 'Expense' }
    ]
  },
  paymentGateways: {
    title: 'Payment Gateways',
    description: 'Online payment providers',
    columns: [
      { header: 'Gateway', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Stripe', region: 'Global', notes: 'Cards & wallets' },
      { name: 'Razorpay', region: 'India', notes: 'UPI + cards' },
      { name: 'PayPal', region: 'Global', notes: 'Wallet + cards' },
      { name: 'PayU', region: 'India', notes: 'Cards + net banking' }
    ]
  }
};

const MasterSettings = () => {
  const [activeKey, setActiveKey] = useState('enquiryStatuses');
  const [dataState, setDataState] = useState(masterData);
  const active = useMemo(() => dataState[activeKey], [activeKey, dataState]);

  const updateRows = (key, updater) => {
    setDataState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        rows: updater(prev[key].rows)
      }
    }));
  };

  const handleAdd = (payload) => {
    const newRow = { ...payload, id: `ID-${Date.now()}` };
    updateRows(activeKey, (rows) => [...rows, newRow]);
  };

  const handleEdit = (row, payload) => {
    updateRows(activeKey, (rows) => rows.map((r) => (r === row ? { ...r, ...payload } : r)));
  };

  const handleDelete = (row) => {
    updateRows(activeKey, (rows) => rows.filter((r) => r !== row));
  };

  return (
    <div className="bg-slate-50 min-h-full p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings2 className="text-primary-500" size={18} />
          <h2 className="text-lg font-bold text-gray-900">Master Control Panel</h2>
          <span className="text-xs text-gray-500">Manage dropdown options & inventories</span>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-3 xl:col-span-3 2xl:col-span-2 space-y-4">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label} className="bg-white border border-gray-200 rounded-xl shadow-sm">
              <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                {group.label}
              </p>
              <div className="p-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const activeClass =
                    activeKey === item.key
                      ? 'bg-orange-50 text-[#FF6A1A] border border-orange-200'
                      : 'text-gray-700 hover:bg-gray-50 border border-transparent';
                  return (
                    <button
                      key={item.key}
                      onClick={() => setActiveKey(item.key)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeClass}`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="col-span-12 lg:col-span-9 xl:col-span-9 2xl:col-span-10 space-y-4">
          {active && (
            <MasterTable
              title={active.title}
              description={active.description}
              columns={active.columns}
              data={active.rows}
              onAdd={handleAdd}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}

          {activeKey === 'hotels' && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">Bulk Upload</p>
                <p className="text-xs text-gray-500">Upload hotel inventory via CSV to keep records in sync.</p>
              </div>
              <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2">
                <Utensils size={16} className="text-primary-500" /> Upload CSV
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MasterSettings;
