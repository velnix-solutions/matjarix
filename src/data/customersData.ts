import type { CustomerAccountStatus, CustomerRecord, CustomerSegmentDefinition } from '../types';

export const CUSTOMER_STORES = [
  'Northside Flagship',
  'GCC Online Store',
  'EU Direct',
] as const;

export const INITIAL_CUSTOMERS_DATA: CustomerRecord[] = [
  {
    id: 'CUST-2049',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'e.rostova@nordictech.eu',
    phone: '+46 70 412 8890',
    orders: 5,
    spent: 842.5,
    lastOrder: '2026-03-29',
    lastOrderLabel: 'Mar 29, 2026',
    since: '2025-01-14',
    sinceLabel: 'Jan 14, 2025',
    status: 'Active',
    store: 'EU Direct',
    address: 'Kungsgatan 18, Stockholm 111 35, Sweden',
    tags: ['VIP', 'Corporate'],
    activity: [
      {
        type: 'Order Placed',
        desc: 'Placed order #ORD-88413 ($357.50)',
        time: 'Mar 29, 2026 · 12:18',
      },
      {
        type: 'Payment Completed',
        desc: 'Visa •••• 4821 authorized ($357.50)',
        time: 'Mar 29, 2026 · 12:19',
      },
      {
        type: 'Customer Registration',
        desc: 'Registered on EU Direct storefront',
        time: 'Jan 14, 2025 · 09:42',
      },
    ],
    notes: [
      {
        author: 'Layla Al-Rashid',
        time: 'Mar 29, 2026',
        text: 'Prefers discreet packaging for corporate orders.',
      },
    ],
  },
  {
    id: 'CUST-2048',
    firstName: 'Tariq',
    lastName: 'Al-Mansoor',
    email: 'tariq.mansoor@gulfretail.ae',
    phone: '+971 50 384 1120',
    orders: 8,
    spent: 1640.0,
    lastOrder: '2026-03-27',
    lastOrderLabel: 'Mar 27, 2026',
    since: '2024-11-03',
    sinceLabel: 'Nov 3, 2024',
    status: 'Active',
    store: 'GCC Online Store',
    address: 'Al Wasl Rd 42, Dubai, UAE',
    tags: ['High-Value', 'Wholesale'],
    activity: [
      {
        type: 'Order Delivered',
        desc: 'Order #ORD-88390 delivered via Aramex',
        time: 'Mar 28, 2026 · 15:10',
      },
      {
        type: 'Order Placed',
        desc: 'Placed order #ORD-88390 ($410.00)',
        time: 'Mar 27, 2026 · 10:05',
      },
    ],
    notes: [],
  },
  {
    id: 'CUST-2047',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'm.vance@northsidestudio.com',
    phone: '+1 415 890 2311',
    orders: 1,
    spent: 149.0,
    lastOrder: '2026-03-25',
    lastOrderLabel: 'Mar 25, 2026',
    since: '2026-03-24',
    sinceLabel: 'Mar 24, 2026',
    status: 'Active',
    store: 'Northside Flagship',
    address: '742 Howard St, San Francisco, CA',
    tags: ['New'],
    activity: [
      {
        type: 'Order Placed',
        desc: 'Placed first order #ORD-88361 ($149.00)',
        time: 'Mar 25, 2026 · 16:40',
      },
      {
        type: 'Customer Registration',
        desc: 'Registered via web checkout',
        time: 'Mar 24, 2026 · 16:38',
      },
    ],
    notes: [],
  },
  {
    id: 'CUST-2046',
    firstName: 'Nadia',
    lastName: 'Khoury',
    email: 'nadia.k@levantdesign.jo',
    phone: '+962 79 512 4409',
    orders: 3,
    spent: 428.75,
    lastOrder: '2026-03-19',
    lastOrderLabel: 'Mar 19, 2026',
    since: '2025-07-11',
    sinceLabel: 'Jul 11, 2025',
    status: 'Active',
    store: 'GCC Online Store',
    address: 'Abdoun Circle, Amman, Jordan',
    tags: ['Returning'],
    activity: [
      {
        type: 'Profile Updated',
        desc: 'Updated default shipping address',
        time: 'Mar 19, 2026 · 11:22',
      },
      {
        type: 'Order Placed',
        desc: 'Placed order #ORD-88295 ($162.75)',
        time: 'Mar 19, 2026 · 11:25',
      },
    ],
    notes: [],
  },
  {
    id: 'CUST-2045',
    firstName: 'Henrik',
    lastName: 'Lindqvist',
    email: 'henrik@lindqvist-home.se',
    phone: '+46 73 998 1044',
    orders: 2,
    spent: 195.0,
    lastOrder: '2025-11-12',
    lastOrderLabel: 'Nov 12, 2025',
    since: '2025-06-08',
    sinceLabel: 'Jun 8, 2025',
    status: 'Inactive',
    store: 'EU Direct',
    address: 'Avenyn 21, Gothenburg, Sweden',
    tags: ['Win-Back'],
    activity: [
      {
        type: 'Order Delivered',
        desc: 'Order #ORD-84102 delivered',
        time: 'Nov 15, 2025 · 14:00',
      },
    ],
    notes: [
      {
        author: 'Layla Al-Rashid',
        time: 'Feb 10, 2026',
        text: 'No orders in 90+ days; eligible for seasonal re-engagement.',
      },
    ],
  },
  {
    id: 'CUST-2044',
    firstName: 'Devon',
    lastName: 'Brooks',
    email: 'd.brooks@metro-logistics.us',
    phone: '+1 312 604 7781',
    orders: 1,
    spent: 89.0,
    lastOrder: '2026-01-18',
    lastOrderLabel: 'Jan 18, 2026',
    since: '2026-01-18',
    sinceLabel: 'Jan 18, 2026',
    status: 'Restricted',
    store: 'Northside Flagship',
    address: '210 N Michigan Ave, Chicago, IL',
    tags: ['Review'],
    activity: [
      {
        type: 'Order Placed',
        desc: 'Placed order #ORD-86910 ($89.00)',
        time: 'Jan 18, 2026 · 09:12',
      },
    ],
    notes: [
      {
        author: 'Compliance Team',
        time: 'Feb 02, 2026',
        text: 'Account restricted pending chargeback verification.',
      },
    ],
  },
];

export const BUILT_IN_CUSTOMER_SEGMENTS: CustomerSegmentDefinition[] = [
  { id: 'all', label: 'All Customers' },
  { id: 'new', label: 'New Customers' },
  { id: 'returning', label: 'Returning Customers' },
  { id: 'high-value', label: 'High-Value Customers' },
  { id: 'inactive', label: 'Inactive Customers' },
  { id: 'recent', label: 'Recent Buyers' },
];

export function getCustomerInitials(customer: Pick<CustomerRecord, 'firstName' | 'lastName'>): string {
  return `${(customer.firstName[0] || '').toUpperCase()}${(customer.lastName[0] || '').toUpperCase()}`;
}

export function getCustomerStatusBadgeClass(status: CustomerAccountStatus): string {
  if (status === 'Active') return 'bg-success-container text-on-success-container';
  if (status === 'Inactive') return 'bg-warning-container text-on-warning-container';
  return 'bg-error-container text-on-error-container';
}

export function matchesCustomerSegment(
  customer: CustomerRecord,
  segmentId: string,
  customSegments: CustomerSegmentDefinition[],
): boolean {
  if (segmentId === 'all') return true;
  if (segmentId === 'new') return customer.orders <= 1 && customer.since >= '2026-01-01';
  if (segmentId === 'returning') return customer.orders > 1;
  if (segmentId === 'high-value') return customer.spent >= 400;
  if (segmentId === 'inactive') {
    return customer.status === 'Inactive' || customer.lastOrder < '2026-01-01';
  }
  if (segmentId === 'recent') return customer.lastOrder >= '2026-03-01';
  const custom = customSegments.find((s) => s.id === segmentId);
  if (custom) {
    return (
      customer.orders >= (custom.minOrders ?? 0) &&
      customer.spent >= (custom.minSpent ?? 0)
    );
  }
  return true;
}
