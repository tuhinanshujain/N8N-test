import { Client, Invoice, Payment, TravelRecord } from './types';

export const CLIENTS: Client[] = [
  { id: 'CL-10025', name: 'Farhan Rangrez', email: 'farhan@techsolutions.com', phone: '+1 (555) 123-4567', company: 'Tech Solutions Inc.', location: 'San Francisco, USA', status: 'Active', totalSpend: '$32,500', tripsCount: 5, owner: 'Alex Morgan' },
  { id: 'CL-10026', name: 'Sarah Smith', email: 'sarah@example.com', phone: '+44 7700 900077', company: 'Global Corp', location: 'London, UK', status: 'Active', totalSpend: '$18,900', tripsCount: 3, owner: 'John Doe' },
  { id: 'CL-10027', name: 'Michael Brown', email: 'm.brown@brownent.co.uk', phone: '+91 98989 89898', company: 'Brown Enterprises', location: 'Mumbai, India', status: 'Prospect', totalSpend: '$7,200', tripsCount: 1, owner: 'Alex Morgan' },
  { id: 'CL-10028', name: 'Priya Patel', email: 'priya.p@gmail.com', phone: '+91 98989 89898', company: 'Bright Horizons', location: 'Dubai, UAE', status: 'Active', totalSpend: '$14,600', tripsCount: 2, owner: 'Sarah Jenkins' },
  { id: 'CL-10029', name: 'David Wilson', email: 'dwilson@outlook.com', phone: '+61 400 123 456', company: 'Wilson Advisory', location: 'Sydney, Australia', status: 'Active', totalSpend: '$9,800', tripsCount: 2, owner: 'John Doe' },
  { id: 'CL-10030', name: 'Client A Name', email: 'clienta@example.com', phone: '+91 98765 43210', company: 'Blue Peak', location: 'Paris, France', status: 'Active', totalSpend: '$12,400', tripsCount: 3, owner: 'Alex Morgan' },
  { id: 'CL-10031', name: 'Emma Wilson', email: 'emma.w@example.com', phone: '+1 555 0123', company: 'Northwind', location: 'Toronto, Canada', status: 'Prospect', totalSpend: '$5,200', tripsCount: 1, owner: 'Mike Ross' },
  { id: 'CL-10032', name: 'Rahul Verma', email: 'rahul@globalcorp.com', phone: '+91 99887 76655', company: 'Global Corp', location: 'Delhi, India', status: 'Active', totalSpend: '$15,200', tripsCount: 4, owner: 'Alex Morgan' },
  { id: 'CL-10033', name: 'Emily Chen', email: 'emily@chen.com', phone: '+65 9123 4567', company: 'Chen Imports', location: 'Singapore', status: 'Active', totalSpend: '$11,300', tripsCount: 2, owner: 'Sarah Jenkins' },
  { id: 'CL-10034', name: 'Michael Jordan', email: 'mjordan@example.com', phone: '+1 555 2030', company: 'Air Time Co.', location: 'Chicago, USA', status: 'Prospect', totalSpend: '$3,500', tripsCount: 1, owner: 'John Doe' },
  { id: 'CL-10035', name: 'Lisa Thompson', email: 'lisa.thompson@example.com', phone: '+44 7700 910011', company: 'Thompson Media', location: 'Manchester, UK', status: 'Active', totalSpend: '$10,900', tripsCount: 3, owner: 'Alex Morgan' },
  { id: 'CL-10036', name: 'Carlos Gomez', email: 'carlos.gomez@example.com', phone: '+34 600 123 456', company: 'Gomez Holdings', location: 'Madrid, Spain', status: 'Active', totalSpend: '$8,700', tripsCount: 2, owner: 'Sarah Jenkins' },
  { id: 'CL-10037', name: 'Aisha Khan', email: 'aisha.khan@example.com', phone: '+971 50 123 4567', company: 'Desert Sands', location: 'Dubai, UAE', status: 'Active', totalSpend: '$16,400', tripsCount: 4, owner: 'Alex Morgan' },
  { id: 'CL-10038', name: 'Tom Lee', email: 'tom.lee@example.com', phone: '+65 800 123 456', company: 'Lee Ventures', location: 'Singapore', status: 'Churned', totalSpend: '$6,200', tripsCount: 2, owner: 'John Doe' },
  { id: 'CL-10039', name: 'Natalie Parker', email: 'natalie.parker@example.com', phone: '+1 555 8899', company: 'Bright Retail', location: 'Austin, USA', status: 'Active', totalSpend: '$13,100', tripsCount: 3, owner: 'Mike Ross' },
  { id: 'CL-10040', name: 'Yuki Tanaka', email: 'yuki.tanaka@example.com', phone: '+81 90 1234 5678', company: 'Tanaka Trading', location: 'Tokyo, Japan', status: 'Active', totalSpend: '$17,600', tripsCount: 4, owner: 'Sarah Jenkins' },
  { id: 'CL-10041', name: 'Jean Dupont', email: 'jean.dupont@example.com', phone: '+33 6 12 34 56 78', company: 'Dupont Luxe', location: 'Paris, France', status: 'Prospect', totalSpend: '$4,800', tripsCount: 1, owner: 'Alex Morgan' },
  { id: 'CL-10042', name: 'Maria Rossi', email: 'maria.rossi@example.com', phone: '+39 320 123 4567', company: 'Rossi Group', location: 'Rome, Italy', status: 'Active', totalSpend: '$9,900', tripsCount: 2, owner: 'John Doe' },
  { id: 'CL-10043', name: 'Oliver Smith', email: 'oliver.smith@example.com', phone: '+1 555 7788', company: 'Smith Legal', location: 'New York, USA', status: 'Active', totalSpend: '$22,000', tripsCount: 5, owner: 'Mike Ross' },
  { id: 'CL-10044', name: 'Hannah Müller', email: 'hannah.mueller@example.com', phone: '+49 151 123456', company: 'Müller Consulting', location: 'Berlin, Germany', status: 'Active', totalSpend: '$7,400', tripsCount: 2, owner: 'Sarah Jenkins' },
  { id: 'CL-10045', name: 'Lucas Silva', email: 'lucas.silva@example.com', phone: '+55 21 99999-8888', company: 'Silva Imports', location: 'Rio de Janeiro, Brazil', status: 'Prospect', totalSpend: '$5,900', tripsCount: 1, owner: 'Alex Morgan' },
  { id: 'CL-10046', name: 'Chen Wei', email: 'chen.wei@example.com', phone: '+86 138 00138000', company: 'Wei Logistics', location: 'Shanghai, China', status: 'Active', totalSpend: '$19,300', tripsCount: 4, owner: 'John Doe' },
  { id: 'CL-10047', name: 'Sofia Petrova', email: 'sofia.petrova@example.com', phone: '+7 999 123 45 67', company: 'Petrova Design', location: 'Moscow, Russia', status: 'Churned', totalSpend: '$3,200', tripsCount: 1, owner: 'Mike Ross' },
  { id: 'CL-10048', name: 'Peter Novak', email: 'peter.novak@example.com', phone: '+420 777 123 456', company: 'Novak Digital', location: 'Prague, Czechia', status: 'Active', totalSpend: '$8,100', tripsCount: 2, owner: 'Sarah Jenkins' },
  { id: 'CL-10049', name: 'Laura García', email: 'laura.garcia@example.com', phone: '+34 650 987 654', company: 'Garcia Travel', location: 'Barcelona, Spain', status: 'Active', totalSpend: '$12,800', tripsCount: 3, owner: 'Alex Morgan' },
  { id: 'CL-10050', name: 'Samir Khan', email: 'samir.khan@example.com', phone: '+971 55 987 6543', company: 'Khan Group', location: 'Abu Dhabi, UAE', status: 'Prospect', totalSpend: '$6,700', tripsCount: 1, owner: 'John Doe' }
];

export const CLIENT_INVOICES: Record<string, Invoice[]> = {
  'CL-10025': [
    { id: 'INV-2025-001', clientName: 'Farhan Rangrez', title: 'Paris Tour Package', status: 'Paid', issueDate: 'Jan 10, 2025', dueDate: 'Jan 25, 2025', amount: 4500, itemsCount: 8 },
    { id: 'INV-2025-002', clientName: 'Sarah Johnson', title: 'Tokyo Cultural Experience', status: 'Pending', issueDate: 'Jan 15, 2025', dueDate: 'Feb 15, 2025', amount: 6200, itemsCount: 12 },
    { id: 'INV-2025-003', clientName: 'Michael Chen', title: 'London Business Travel', status: 'Overdue', issueDate: 'Dec 20, 2024', dueDate: 'Jan 20, 2025', amount: 3800, itemsCount: 6 },
    { id: 'INV-2025-004', clientName: 'Emma Wilson', title: 'Luxury Resort Package', status: 'Draft', issueDate: 'Feb 1, 2025', dueDate: 'Feb 15, 2025', amount: 5100, itemsCount: 10 }
  ]
};

export const CLIENT_PAYMENTS: Record<string, Payment[]> = {
  'CL-10025': [
    { id: 'PAY-001', amount: 2500, currency: 'USD', method: 'Card', date: 'Jan 12, 2025', status: 'Completed', reference: 'TX-55421' },
    { id: 'PAY-002', amount: 1200, currency: 'USD', method: 'Wire', date: 'Feb 05, 2025', status: 'Pending', reference: 'TX-55890' }
  ]
};

export const CLIENT_TRAVELS: Record<string, TravelRecord[]> = {
  'CL-10025': [
    { id: 'TR-2024-001', destination: 'Paris, France', startDate: 'Dec 15, 2024', endDate: 'Dec 22, 2024', travelers: 2, amount: 4500, rating: 4.8, status: 'Completed', reference: 'BK-2024-089' },
    { id: 'TR-2024-002', destination: 'Tokyo, Japan', startDate: 'Nov 8, 2024', endDate: 'Nov 18, 2024', travelers: 1, amount: 6200, rating: 4.6, status: 'Completed', reference: 'BK-2024-076' },
    { id: 'TR-2024-003', destination: 'Santorini, Greece', startDate: 'Sep 5, 2024', endDate: 'Sep 12, 2024', travelers: 2, amount: 3800, rating: 4.9, status: 'Completed', reference: 'BK-2024-054' },
    { id: 'TR-2024-004', destination: 'Bali, Indonesia', startDate: 'Aug 12, 2024', endDate: 'Aug 20, 2024', travelers: 2, amount: 2900, rating: 4.7, status: 'Completed', reference: 'BK-2024-041' }
  ]
};
