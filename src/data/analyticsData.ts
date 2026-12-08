import type {
  AnalyticsCategoryShare,
  AnalyticsDateRangeOption,
  AnalyticsGranularity,
  AnalyticsProductRankRow,
  AnalyticsReportType,
  AnalyticsStoreShare,
  DashboardStoreId,
} from '../types';

export const ANALYTICS_STORE_OPTIONS: Array<{ id: DashboardStoreId; label: string }> = [
  { id: 'all', label: 'All Stores (4)' },
  { id: 'northside', label: 'Northside Flagship' },
  { id: 'gcc', label: 'GCC Online Store' },
  { id: 'eu', label: 'EU Direct' },
];

export const ANALYTICS_DATE_RANGE_OPTIONS: Array<{
  id: AnalyticsDateRangeOption;
  label: string;
  periodDisplay: string;
  multiplier: number;
}> = [
  { id: 'today', label: 'Today', periodDisplay: 'Dec 8, 2026', multiplier: 0.045 },
  { id: '7d', label: 'Last 7 Days', periodDisplay: 'Dec 1 – Dec 8, 2026', multiplier: 0.27 },
  { id: '30d', label: 'Last 30 Days', periodDisplay: 'Nov 8 – Dec 8, 2026', multiplier: 1.0 },
  { id: '90d', label: 'Last 90 Days', periodDisplay: 'Sep 9 – Dec 8, 2026', multiplier: 2.86 },
  { id: 'this-month', label: 'This Month', periodDisplay: 'Dec 1 – Dec 8, 2026', multiplier: 0.31 },
  { id: 'last-month', label: 'Last Month', periodDisplay: 'Nov 1 – Nov 30, 2026', multiplier: 0.94 },
  { id: 'custom', label: 'Custom Range', periodDisplay: 'Oct 15 – Dec 8, 2026', multiplier: 1.68 },
];

export const STORE_BASELINES: Record<
  DashboardStoreId,
  {
    label: string;
    revenue: number;
    prevRevenue: number;
    revenueDelta: string;
    orders: number;
    prevOrders: number;
    ordersDelta: string;
    aov: number;
    prevAov: number;
    aovDelta: string;
    convRate: string;
    prevConvRate: string;
    convDelta: string;
    customers: number;
    newCustomers: number;
    returningCustomers: number;
    customersDelta: string;
    profitMargin: string;
    grossProfit: number;
    prevGrossProfit: number;
    profitDelta: string;
  }
> = {
  all: {
    label: 'All Stores (4)',
    revenue: 284920,
    prevRevenue: 248180,
    revenueDelta: '+14.8%',
    orders: 2418,
    prevOrders: 2174,
    ordersDelta: '+11.2%',
    aov: 117.83,
    prevAov: 114.16,
    aovDelta: '+3.2%',
    convRate: '3.42%',
    prevConvRate: '3.04%',
    convDelta: '+0.38%',
    customers: 1694,
    newCustomers: 612,
    returningCustomers: 1082,
    customersDelta: '+9.4%',
    profitMargin: '39.5%',
    grossProfit: 112540,
    prevGrossProfit: 100390,
    profitDelta: '+12.1%',
  },
  northside: {
    label: 'Northside Flagship',
    revenue: 124800,
    prevRevenue: 106940,
    revenueDelta: '+16.7%',
    orders: 1042,
    prevOrders: 924,
    ordersDelta: '+12.8%',
    aov: 119.77,
    prevAov: 115.74,
    aovDelta: '+3.5%',
    convRate: '3.78%',
    prevConvRate: '3.31%',
    convDelta: '+0.47%',
    customers: 748,
    newCustomers: 264,
    returningCustomers: 484,
    customersDelta: '+10.6%',
    profitMargin: '41.2%',
    grossProfit: 51418,
    prevGrossProfit: 44610,
    profitDelta: '+15.3%',
  },
  gcc: {
    label: 'GCC Online Store',
    revenue: 98420,
    prevRevenue: 86710,
    revenueDelta: '+13.5%',
    orders: 824,
    prevOrders: 752,
    ordersDelta: '+9.6%',
    aov: 119.44,
    prevAov: 115.31,
    aovDelta: '+3.6%',
    convRate: '3.29%',
    prevConvRate: '2.96%',
    convDelta: '+0.33%',
    customers: 586,
    newCustomers: 214,
    returningCustomers: 372,
    customersDelta: '+8.8%',
    profitMargin: '38.4%',
    grossProfit: 37793,
    prevGrossProfit: 33920,
    profitDelta: '+11.4%',
  },
  eu: {
    label: 'EU Direct',
    revenue: 61700,
    prevRevenue: 54530,
    revenueDelta: '+13.1%',
    orders: 552,
    prevOrders: 498,
    ordersDelta: '+10.8%',
    aov: 111.78,
    prevAov: 109.5,
    aovDelta: '+2.1%',
    convRate: '2.84%',
    prevConvRate: '2.61%',
    convDelta: '+0.23%',
    customers: 360,
    newCustomers: 134,
    returningCustomers: 226,
    customersDelta: '+7.5%',
    profitMargin: '37.8%',
    grossProfit: 23329,
    prevGrossProfit: 21860,
    profitDelta: '+6.7%',
  },
};

export const STORE_BREAKDOWN_BASE: AnalyticsStoreShare[] = [
  {
    storeId: 'northside',
    name: 'Northside Flagship',
    revenueValue: 124800,
    revenueLabel: '$124,800',
    shareLabel: '43.8%',
    widthPercent: 44,
    barColorClass: 'bg-primary',
  },
  {
    storeId: 'gcc',
    name: 'GCC Online Store',
    revenueValue: 98420,
    revenueLabel: '$98,420',
    shareLabel: '34.5%',
    widthPercent: 35,
    barColorClass: 'bg-dark-navy',
  },
  {
    storeId: 'eu',
    name: 'EU Direct',
    revenueValue: 61700,
    revenueLabel: '$61,700',
    shareLabel: '21.7%',
    widthPercent: 22,
    barColorClass: 'bg-slate-warm',
  },
];

export const CATEGORY_BREAKDOWN_BASE: AnalyticsCategoryShare[] = [
  {
    name: 'Electronics & Audio',
    revenueLabel: '$118,450 (41.6%)',
    sharePercent: 42,
    barColorClass: 'bg-primary',
  },
  {
    name: 'Apparel & Travel',
    revenueLabel: '$84,120 (29.5%)',
    sharePercent: 30,
    barColorClass: 'bg-dark-navy',
  },
  {
    name: 'Home & Living',
    revenueLabel: '$52,890 (18.6%)',
    sharePercent: 19,
    barColorClass: 'bg-slate-warm',
  },
  {
    name: 'Accessories',
    revenueLabel: '$29,460 (10.3%)',
    sharePercent: 10,
    barColorClass: 'bg-border-strong',
  },
];

export const PRODUCT_PERFORMANCE_ROWS: AnalyticsProductRankRow[] = [
  {
    sku: 'SKU-NF-1042',
    name: 'AeroSound Pro Earbuds',
    category: 'Electronics',
    icon: 'headphones',
    iconBgClass: 'bg-accent text-on-accent',
    unitsSold: 412,
    revenue: '$61,388',
    conversionRate: '4.82%',
    returnRate: '1.4%',
    tier: 'Top Seller',
    storeId: 'northside',
  },
  {
    sku: 'SKU-NF-2218',
    name: 'Linen Travel Overshirt',
    category: 'Apparel',
    icon: 'checkroom',
    iconBgClass: 'bg-accent text-on-accent',
    unitsSold: 368,
    revenue: '$34,960',
    conversionRate: '3.95%',
    returnRate: '3.1%',
    tier: 'Top Seller',
    storeId: 'gcc',
  },
  {
    sku: 'SKU-NF-3089',
    name: 'Ceramic Pour-Over Set',
    category: 'Home & Living',
    icon: 'coffee',
    iconBgClass: 'bg-surface-subtle text-slate-warm',
    unitsSold: 214,
    revenue: '$19,260',
    conversionRate: '2.71%',
    returnRate: '1.8%',
    tier: 'Steady',
    storeId: 'northside',
  },
  {
    sku: 'SKU-EU-4410',
    name: 'Minimalist Desk Dock',
    category: 'Accessories',
    icon: 'watch',
    iconBgClass: 'bg-warning-container text-on-warning-container',
    unitsSold: 18,
    revenue: '$972',
    conversionRate: '0.64%',
    returnRate: '6.2%',
    tier: 'Low Performer',
    storeId: 'eu',
  },
];

export const CHART_SERIES_TEMPLATES: Record<
  AnalyticsGranularity,
  {
    yAxisLabels: [string, string, string, string, string];
    xAxisLabels: [string, string, string, string];
    currentCoords: Array<[number, number, string]>;
    previousCoords: Array<[number, number]>;
    highlightIndices: number[];
  }
> = {
  daily: {
    yAxisLabels: ['$14k', '$11k', '$8k', '$5k', '$0'],
    xAxisLabels: ['Nov 8', 'Nov 18', 'Nov 28', 'Dec 8'],
    currentCoords: [
      [56, 144, 'Nov 8'],
      [135, 126, 'Nov 13'],
      [214, 130, 'Nov 18'],
      [293, 98, 'Nov 23'],
      [372, 106, 'Nov 28'],
      [451, 78, 'Dec 2'],
      [530, 68, 'Dec 5'],
      [612, 42, 'Dec 8'],
    ],
    previousCoords: [
      [56, 162],
      [135, 148],
      [214, 154],
      [293, 132],
      [372, 138],
      [451, 116],
      [530, 122],
      [612, 102],
    ],
    highlightIndices: [3, 5, 7],
  },
  weekly: {
    yAxisLabels: ['$88k', '$66k', '$44k', '$22k', '$0'],
    xAxisLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    currentCoords: [
      [56, 132, 'Week 1'],
      [148, 114, 'Week 1B'],
      [240, 102, 'Week 2'],
      [332, 86, 'Week 2B'],
      [424, 72, 'Week 3'],
      [518, 56, 'Week 3B'],
      [612, 36, 'Week 4'],
    ],
    previousCoords: [
      [56, 152],
      [148, 140],
      [240, 128],
      [332, 118],
      [424, 108],
      [518, 98],
      [612, 84],
    ],
    highlightIndices: [2, 4, 6],
  },
  monthly: {
    yAxisLabels: ['$320k', '$240k', '$160k', '$80k', '$0'],
    xAxisLabels: ['Sep', 'Oct', 'Nov', 'Dec'],
    currentCoords: [
      [56, 146, 'Sep'],
      [240, 116, 'Oct'],
      [424, 76, 'Nov'],
      [612, 40, 'Dec'],
    ],
    previousCoords: [
      [56, 160],
      [240, 142],
      [424, 112],
      [612, 92],
    ],
    highlightIndices: [1, 2, 3],
  },
  yearly: {
    yAxisLabels: ['$3.2M', '$2.4M', '$1.6M', '$800k', '$0'],
    xAxisLabels: ['2023', '2024', '2025', '2026'],
    currentCoords: [
      [56, 158, '2023'],
      [240, 122, '2024'],
      [424, 82, '2025'],
      [612, 34, '2026'],
    ],
    previousCoords: [
      [56, 170],
      [240, 146],
      [424, 116],
      [612, 84],
    ],
    highlightIndices: [1, 2, 3],
  },
};

export const ANALYTICS_REPORT_TYPES: AnalyticsReportType[] = [
  'Sales Report',
  'Product Performance Report',
  'Customer Report',
  'Inventory Report',
  'Payment Report',
  'Shipping Report',
  'Marketing Report',
];
