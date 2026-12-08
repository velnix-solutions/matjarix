import type {
  ChartTimeframe,
  ChartTimeframeData,
  DashboardActivityItem,
  DashboardDateRange,
  DashboardInventoryAlert,
  DashboardOrder,
  DashboardStoreId,
  DashboardTopProduct,
} from '../types';

export const STORE_MULTIPLIERS: Record<DashboardStoreId, number> = {
  all: 1,
  northside: 0.42,
  gcc: 0.36,
  eu: 0.22,
};

export const DATE_MULTIPLIERS: Record<DashboardDateRange, number> = {
  '30d': 1,
  '7d': 0.28,
  '90d': 2.85,
  ytd: 9.4,
};

export const CHART_SERIES_BY_TIMEFRAME: Record<ChartTimeframe, ChartTimeframeData> = {
  daily: {
    prevPath: 'M 70 148 L 176 138 L 282 126 L 388 132 L 494 114 L 600 98',
    currPath: 'M 70 134 L 176 118 L 282 104 L 388 88 L 494 68 L 600 48',
    xLabels: ['Dec 01', 'Dec 02', 'Dec 03', 'Dec 04', 'Dec 05', 'Dec 06'],
    defaultReadout: 'Daily · $42,180',
    points: [
      { x: 70, y: 134, label: 'Dec 01 · $5,840' },
      { x: 176, y: 118, label: 'Dec 02 · $6,420' },
      { x: 282, y: 104, label: 'Dec 03 · $7,190' },
      { x: 388, y: 88, label: 'Dec 04 · $8,040' },
      { x: 494, y: 68, label: 'Dec 05 · $8,920' },
      { x: 600, y: 48, label: 'Dec 06 · $9,770', active: true },
    ],
  },
  weekly: {
    prevPath: 'M 70 142 L 176 130 L 282 118 L 388 124 L 494 96 L 600 84',
    currPath: 'M 70 128 L 176 108 L 282 94 L 388 76 L 494 54 L 600 32',
    xLabels: ['Nov 01', 'Nov 08', 'Nov 15', 'Nov 22', 'Nov 29', 'Dec 06'],
    defaultReadout: 'Week 4 · $42,180',
    points: [
      { x: 70, y: 128, label: 'Week 1 · $18,400' },
      { x: 176, y: 108, label: 'Week 2 · $23,950' },
      { x: 282, y: 94, label: 'Week 3 · $28,120' },
      { x: 388, y: 76, label: 'Week 4 · $34,600' },
      { x: 494, y: 54, label: 'Week 5 · $38,910' },
      { x: 600, y: 32, label: 'Week 6 · $42,180', active: true },
    ],
  },
  monthly: {
    prevPath: 'M 70 146 L 176 134 L 282 122 L 388 112 L 494 98 L 600 86',
    currPath: 'M 70 124 L 176 106 L 282 88 L 388 74 L 494 52 L 600 28',
    xLabels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    defaultReadout: 'Monthly · $42,180',
    points: [
      { x: 70, y: 124, label: 'Jul · $98,400' },
      { x: 176, y: 106, label: 'Aug · $112,200' },
      { x: 282, y: 88, label: 'Sep · $124,800' },
      { x: 388, y: 74, label: 'Oct · $131,900' },
      { x: 494, y: 52, label: 'Nov · $140,600' },
      { x: 600, y: 28, label: 'Dec · $148,920', active: true },
    ],
  },
  yearly: {
    prevPath: 'M 70 152 L 176 140 L 282 128 L 388 116 L 494 102 L 600 88',
    currPath: 'M 70 132 L 176 112 L 282 92 L 388 70 L 494 48 L 600 24',
    xLabels: ['2021', '2022', '2023', '2024', '2025', '2026'],
    defaultReadout: 'Yearly · $42,180',
    points: [
      { x: 70, y: 132, label: '2021 · $420,000' },
      { x: 176, y: 112, label: '2022 · $618,500' },
      { x: 282, y: 92, label: '2023 · $842,100' },
      { x: 388, y: 70, label: '2024 · $1,085,400' },
      { x: 494, y: 48, label: '2025 · $1,240,900' },
      { x: 600, y: 24, label: '2026 · $1,399,840', active: true },
    ],
  },
};

export const DASHBOARD_ORDERS: DashboardOrder[] = [
  {
    id: '#MJX-4829',
    customer: 'Nadia Al-Mansoor',
    date: 'Dec 08',
    total: '$642.00',
    payment: 'Paid',
    fulfillment: 'Shipped',
  },
  {
    id: '#MJX-4828',
    customer: 'Tariq Haddad',
    date: 'Dec 08',
    total: '$194.50',
    payment: 'Paid',
    fulfillment: 'Delivered',
  },
  {
    id: '#MJX-4827',
    customer: 'Claire Bennett',
    date: 'Dec 07',
    total: '$318.00',
    payment: 'Pending',
    fulfillment: 'Processing',
  },
  {
    id: '#MJX-4826',
    customer: 'Omar Farooq',
    date: 'Dec 07',
    total: '$89.00',
    payment: 'Failed',
    fulfillment: 'Cancelled',
  },
];

export const DASHBOARD_TOP_PRODUCTS: DashboardTopProduct[] = [
  {
    icon: 'headphones',
    name: 'Studio ANC Headphones',
    soldLabel: '412 units sold',
    revenue: '$48,616',
    growth: '+24.2%',
  },
  {
    icon: 'watch',
    name: 'Chronos Smart Band V2',
    soldLabel: '318 units sold',
    revenue: '$31,482',
    growth: '+16.8%',
  },
  {
    icon: 'dock',
    name: 'Aerolite Wireless Dock',
    soldLabel: '274 units sold',
    revenue: '$19,180',
    growth: '+11.5%',
  },
  {
    icon: 'keyboard',
    name: 'Tactile Mechanical Keycap Set',
    soldLabel: '189 units sold',
    revenue: '$11,340',
    growth: '+7.4%',
  },
];

export const DASHBOARD_INVENTORY_ALERTS: DashboardInventoryAlert[] = [
  {
    name: 'Aerolite Wireless Dock',
    detail: '4 left · Min threshold: 15',
    status: 'Low Stock',
    severity: 'warning',
  },
  {
    name: 'USB-C Braided Cable (2m)',
    detail: '2 left · Min threshold: 25',
    status: 'Critical Stock',
    severity: 'error',
  },
  {
    name: 'Nomad Leather Sleeve (14")',
    detail: '0 left · Min threshold: 10',
    status: 'Out of Stock',
    severity: 'error',
  },
];

export const DASHBOARD_RECENT_ACTIVITY: DashboardActivityItem[] = [
  {
    icon: 'shopping_cart_checkout',
    iconColorClass: 'text-primary',
    text: 'New order #MJX-4829 received ($642.00)',
    timeAgo: '12m ago',
  },
  {
    icon: 'warning',
    iconColorClass: 'text-warning',
    text: 'Inventory alert triggered for Aerolite Dock',
    timeAgo: '48m ago',
  },
  {
    icon: 'local_shipping',
    iconColorClass: 'text-success',
    text: 'Shipment dispatched for #MJX-4825',
    timeAgo: '2h ago',
  },
];
