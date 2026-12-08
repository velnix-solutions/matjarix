import {
  ANALYTICS_DATE_RANGE_OPTIONS,
  CATEGORY_BREAKDOWN_BASE,
  CHART_SERIES_TEMPLATES,
  PRODUCT_PERFORMANCE_ROWS,
  STORE_BASELINES,
  STORE_BREAKDOWN_BASE,
} from '../data/analyticsData';
import type {
  AnalyticsChartSeries,
  AnalyticsDateRangeOption,
  AnalyticsGranularity,
  AnalyticsProductRankRow,
  AnalyticsReportType,
  AnalyticsSnapshot,
  DashboardDateRange,
  DashboardStoreId,
} from '../types';

function formatCurrency(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

function formatCurrencyExact(value: number): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatNumber(value: number): string {
  return Math.max(1, Math.round(value)).toLocaleString('en-US');
}

export function mapTopbarDateToAnalytics(range: DashboardDateRange): AnalyticsDateRangeOption {
  if (range === '7d') return '7d';
  if (range === '90d') return '90d';
  if (range === 'ytd') return 'custom';
  return '30d';
}

export function mapAnalyticsDateToTopbar(range: AnalyticsDateRangeOption): DashboardDateRange {
  if (range === 'today' || range === '7d' || range === 'this-month') return '7d';
  if (range === '90d') return '90d';
  if (range === 'custom') return 'ytd';
  return '30d';
}

export function computeAnalyticsSnapshot(
  storeId: DashboardStoreId,
  dateRange: AnalyticsDateRangeOption,
): AnalyticsSnapshot {
  const store = STORE_BASELINES[storeId];
  const rangeMeta =
    ANALYTICS_DATE_RANGE_OPTIONS.find((item) => item.id === dateRange) ??
    ANALYTICS_DATE_RANGE_OPTIONS[2];
  const m = rangeMeta.multiplier;

  const revenue = store.revenue * m;
  const prevRevenue = store.prevRevenue * m;
  const orders = Math.max(12, Math.round(store.orders * m));
  const prevOrders = Math.max(10, Math.round(store.prevOrders * m));
  const aov = revenue / orders;
  const prevAov = prevRevenue / prevOrders;
  const customers = Math.max(10, Math.round(store.customers * Math.min(2.4, Math.max(0.08, m))));
  const newCustomers = Math.max(4, Math.round(customers * (store.newCustomers / store.customers)));
  const returningCustomers = Math.max(1, customers - newCustomers);
  const grossProfit = store.grossProfit * m;
  const prevGrossProfit = store.prevGrossProfit * m;

  const storeScaleRatio = store.revenue / STORE_BASELINES.all.revenue;
  const fullScale = storeScaleRatio * m;

  const completedOrders = Math.round(orders * 0.907);
  const pendingOrders = Math.max(1, Math.round(orders * 0.059));
  const cancelledOrders = Math.max(1, Math.round(orders * 0.022));
  const refundedOrders = Math.max(0, orders - completedOrders - pendingOrders - cancelledOrders);
  const refundedVolume = Math.round(6560 * fullScale);

  const webRev = Math.round(revenue * 0.731);
  const appPosRev = Math.round(revenue - webRev);
  const cardRev = Math.round(revenue * 0.684);
  const walletRev = Math.round(revenue - cardRev);

  const visibleStores =
    storeId === 'all'
      ? STORE_BREAKDOWN_BASE.map((s) => ({
          ...s,
          revenueValue: Math.round(s.revenueValue * m),
          revenueLabel: formatCurrency(s.revenueValue * m),
        }))
      : STORE_BREAKDOWN_BASE.filter((s) => s.storeId === storeId).map((s) => ({
          ...s,
          revenueValue: Math.round(s.revenueValue * m),
          revenueLabel: formatCurrency(s.revenueValue * m),
          shareLabel: '100.0%',
          widthPercent: 100,
        }));

  const categoryBreakdown = CATEGORY_BREAKDOWN_BASE.map((cat, idx) => {
    const baseRev = [118450, 84120, 52890, 29460][idx] * fullScale;
    const pct = ['41.6%', '29.5%', '18.6%', '10.3%'][idx];
    return {
      ...cat,
      revenueLabel: `${formatCurrency(baseRev)} (${pct})`,
    };
  });

  return {
    storeLabel: store.label,
    periodDateLabel: rangeMeta.periodDisplay,
    rangeLabel: rangeMeta.label,
    kpis: [
      {
        id: 'revenue',
        title: 'Sales Revenue',
        icon: 'payments',
        value: formatCurrency(revenue),
        deltaBadge: store.revenueDelta,
        deltaPositive: true,
        compareText: `vs ${formatCurrency(prevRevenue)} prior`,
        tooltip:
          'Total net sales revenue after discounts and before refunds for the selected period.',
        sparklinePoints: '2,24 14,19 26,21 38,13 50,15 62,8 70,4',
        sparklineColor: '#087F6A',
      },
      {
        id: 'orders',
        title: 'Total Orders',
        icon: 'shopping_bag',
        value: formatNumber(orders),
        deltaBadge: store.ordersDelta,
        deltaPositive: true,
        compareText: `vs ${formatNumber(prevOrders)} prior`,
        tooltip: 'Total completed and active customer orders received in the selected period.',
        sparklinePoints: '2,22 14,20 26,16 38,17 50,11 62,9 70,6',
        sparklineColor: '#087F6A',
      },
      {
        id: 'aov',
        title: 'Average Order Value',
        icon: 'receipt_long',
        value: formatCurrencyExact(aov),
        deltaBadge: store.aovDelta,
        deltaPositive: true,
        compareText: `vs ${formatCurrencyExact(prevAov)} prior`,
        tooltip: 'Sales Revenue divided by Total Orders for the selected period.',
        sparklinePoints: '2,18 14,17 26,19 38,14 50,15 62,12 70,10',
        sparklineColor: '#087F6A',
      },
      {
        id: 'conversion',
        title: 'Conversion Rate',
        icon: 'conversion_path',
        value: store.convRate,
        deltaBadge: store.convDelta,
        deltaPositive: true,
        compareText: `vs ${store.prevConvRate} prior · Traffic active`,
        tooltip:
          'Percentage of store sessions resulting in a completed checkout (shown where traffic tracking is active).',
        sparklinePoints: '2,23 14,21 26,18 38,16 50,14 62,11 70,8',
        sparklineColor: '#087F6A',
      },
      {
        id: 'customers',
        title: 'Active Customers',
        icon: 'group',
        value: formatNumber(customers),
        deltaBadge: store.customersDelta,
        deltaPositive: true,
        compareText: `${formatNumber(newCustomers)} new · ${formatNumber(returningCustomers)} returning`,
        tooltip:
          'Unique customers who placed at least one order or registered during the selected period.',
        sparklinePoints: '2,21 14,18 26,17 38,14 50,12 62,10 70,7',
        sparklineColor: '#087F6A',
      },
      {
        id: 'profit',
        title: `Gross Profit (${store.profitMargin})`,
        icon: 'account_balance_wallet',
        value: formatCurrency(grossProfit),
        deltaBadge: store.profitDelta,
        deltaPositive: true,
        compareText: `vs ${formatCurrency(prevGrossProfit)} prior · COGS verified`,
        tooltip:
          'Net Sales Revenue minus Cost of Goods Sold (COGS) for products with verified unit cost.',
        sparklinePoints: '2,24 14,22 26,18 38,15 50,13 62,10 70,6',
        sparklineColor: '#101C2C',
      },
    ],
    orderLifecycle: {
      completed: formatNumber(completedOrders),
      completedRate: '90.7% fulfillment rate',
      pending: formatNumber(pendingOrders),
      cancelled: formatNumber(cancelledOrders),
      cancelledRate: '2.2% of total orders',
      refunded: formatNumber(refundedOrders),
      refundedVolume: `${formatCurrency(refundedVolume)} refunded volume`,
    },
    storeBreakdown: visibleStores,
    categoryBreakdown,
    channelBreakdown: [
      { title: 'Web Storefront', value: formatCurrency(webRev), subtitle: '73.1% of revenue' },
      { title: 'Mobile App & POS', value: formatCurrency(appPosRev), subtitle: '26.9% of revenue' },
      {
        title: 'Cards (Visa / MC / Mada)',
        value: formatCurrency(cardRev),
        subtitle: '68.4% share',
      },
      { title: 'Apple Pay & BNPL', value: formatCurrency(walletRev), subtitle: '31.6% share' },
    ],
    customerStats: [
      {
        label: 'New Customers',
        value: formatNumber(newCustomers),
        caption: '36.1% of active buyers',
      },
      {
        label: 'Returning Customers',
        value: formatNumber(returningCustomers),
        caption: '63.9% of active buyers',
        valueClass: 'text-primary',
      },
      {
        label: 'Repeat Purchase Rate',
        value: storeId === 'northside' ? '41.2%' : storeId === 'eu' ? '34.8%' : '38.4%',
        caption: '+4.1% vs prior period',
        captionClass: 'text-success tabular-nums',
      },
      {
        label: 'Avg Lifetime Value',
        value: storeId === 'northside' ? '$446.20' : storeId === 'eu' ? '$368.90' : '$412.50',
        caption: 'Based on 12-mo history',
      },
    ],
    inventoryStats: [
      {
        label: 'Total Inventory Units',
        value: formatNumber(18420 * storeScaleRatio),
        caption: storeId === 'all' ? 'Across 3 warehouses' : `${store.label} fulfillment`,
      },
      {
        label: 'Low-Stock SKUs',
        value: storeId === 'all' ? '14' : storeId === 'northside' ? '6' : '4',
        caption: '<7 days cover',
        valueClass: 'text-warning',
      },
      {
        label: 'Out-of-Stock SKUs',
        value: storeId === 'all' ? '4' : storeId === 'eu' ? '2' : '1',
        caption: 'Immediate restock needed',
        valueClass: 'text-error',
      },
      {
        label: 'Inventory Value & Turnover',
        value: formatCurrency(394200 * storeScaleRatio),
        caption: '4.8x annual turnover',
        captionClass: 'text-primary tabular-nums',
      },
    ],
    marketingStats: [
      {
        label: 'Attributed Revenue',
        value: formatCurrency(64120 * fullScale),
        badge: 'Tracked',
        badgeTone: 'success',
      },
      {
        label: 'Campaign Conv. Rate',
        value: storeId === 'northside' ? '4.48%' : '4.15%',
        badge: 'Tracked',
        badgeTone: 'success',
      },
      {
        label: 'Click-Through Rate',
        value: storeId === 'gcc' ? '2.96%' : '2.84%',
        badge: 'Estimated',
        badgeTone: 'accent',
      },
      {
        label: 'Acquisition Cost (CAC)',
        value: storeId === 'eu' ? '$21.10' : '$18.40',
        badge: 'Ad Spend Synced',
        badgeTone: 'accent',
      },
    ],
    paymentStats: [
      { label: 'Total Volume', value: formatCurrency(291480 * fullScale) },
      { label: 'Success Rate', value: '97.4%', valueClass: 'text-success' },
      { label: 'Failed / Pending', value: '2.6%', valueClass: 'text-warning' },
      { label: 'Refunded Amount', value: formatCurrency(refundedVolume), valueClass: 'text-error' },
    ],
    shippingStats: [
      { label: 'Total Shipments', value: formatNumber(Math.max(10, Math.round(orders * 0.984))) },
      {
        label: 'Delivered',
        value: formatNumber(Math.max(8, Math.round(orders * 0.885))),
        valueClass: 'text-success',
      },
      {
        label: 'In-Transit / Delayed',
        value: `${Math.max(1, Math.round(198 * fullScale))} / ${Math.max(0, Math.round(42 * fullScale))}`,
        valueClass: 'text-warning',
      },
      { label: 'Avg Delivery Time', value: storeId === 'eu' ? '3.1 days' : '2.4 days' },
    ],
  };
}

export function getRevenueChartSeries(
  granularity: AnalyticsGranularity,
  storeId: DashboardStoreId,
  dateRange: AnalyticsDateRangeOption,
): AnalyticsChartSeries {
  const tpl = CHART_SERIES_TEMPLATES[granularity];
  const store = STORE_BASELINES[storeId];
  const rangeMeta =
    ANALYTICS_DATE_RANGE_OPTIONS.find((item) => item.id === dateRange) ??
    ANALYTICS_DATE_RANGE_OPTIONS[2];
  const scaleFactor =
    granularity === 'yearly'
      ? 12 * (store.revenue / STORE_BASELINES.all.revenue)
      : (store.revenue / STORE_BASELINES.all.revenue) * rangeMeta.multiplier;

  const currentTotal =
    granularity === 'yearly' ? store.revenue * 11.4 : store.revenue * rangeMeta.multiplier;
  const prevTotal =
    granularity === 'yearly' ? store.prevRevenue * 10.6 : store.prevRevenue * rangeMeta.multiplier;

  const currentPoints = tpl.currentCoords.map(([x, y]) => `${x},${y}`).join(' ');
  const firstX = tpl.currentCoords[0][0];
  const lastX = tpl.currentCoords[tpl.currentCoords.length - 1][0];
  const areaPolygonPoints = `${currentPoints} ${lastX},190 ${firstX},190`;
  const previousPoints = tpl.previousCoords.map(([x, y]) => `${x},${y}`).join(' ');

  const highlightDots = tpl.highlightIndices.map((idx, dotIdx) => {
    const [cx, cy, label] = tpl.currentCoords[idx];
    const approxPointVal = Math.round((currentTotal / tpl.currentCoords.length) * (1 + dotIdx * 0.12));
    return {
      cx,
      cy,
      label,
      value: formatCurrency(approxPointVal),
      dark: dotIdx === tpl.highlightIndices.length - 1,
    };
  });

  // Scale Y-axis labels proportionally if a single store or wider window is chosen
  const yScale =
    granularity === 'daily' ? Math.max(0.2, Math.min(3.5, scaleFactor)) : Math.max(0.25, scaleFactor);
  const yMaxBases: Record<AnalyticsGranularity, number> = {
    daily: 14000,
    weekly: 88000,
    monthly: 320000,
    yearly: 3200000,
  };
  const topVal = yMaxBases[granularity] * yScale;
  const formatAxisK = (val: number): string => {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1000) return `$${Math.round(val / 1000)}k`;
    return `$${Math.round(val)}`;
  };

  return {
    granularity,
    currentTotalLabel: formatCurrency(currentTotal),
    previousTotalLabel: formatCurrency(prevTotal),
    yAxisLabels: [
      formatAxisK(topVal),
      formatAxisK(topVal * 0.78),
      formatAxisK(topVal * 0.57),
      formatAxisK(topVal * 0.35),
      '$0',
    ],
    xAxisLabels: tpl.xAxisLabels,
    currentPoints,
    areaPolygonPoints,
    previousPoints,
    highlightDots,
  };
}

export function filterProductRankings(
  rows: AnalyticsProductRankRow[],
  storeId: DashboardStoreId,
  searchQuery: string,
): AnalyticsProductRankRow[] {
  const q = searchQuery.trim().toLowerCase();
  return rows.filter((row) => {
    const matchesStore = storeId === 'all' || row.storeId === storeId;
    if (!matchesStore) return false;
    if (!q) return true;
    return (
      row.name.toLowerCase().includes(q) ||
      row.sku.toLowerCase().includes(q) ||
      row.category.toLowerCase().includes(q) ||
      row.tier.toLowerCase().includes(q)
    );
  });
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function generateAnalyticsReportCsv(
  reportType: AnalyticsReportType,
  storeLabel: string,
  rangeLabel: string,
): string {
  const header = ['Report Type', 'Store Scope', 'Date Range', 'Metric', 'Value', 'Comparison / Notes'];
  const rows: string[][] = [
    [reportType, storeLabel, rangeLabel, 'Sales Revenue', '$284,920', '+14.8% vs prior'],
    [reportType, storeLabel, rangeLabel, 'Total Orders', '2,418', '+11.2% vs prior'],
    [reportType, storeLabel, rangeLabel, 'Average Order Value', '$117.83', '+3.2% vs prior'],
    [reportType, storeLabel, rangeLabel, 'Conversion Rate', '3.42%', '+0.38% vs prior'],
    [reportType, storeLabel, rangeLabel, 'Active Customers', '1,694', '612 new / 1,082 returning'],
    [reportType, storeLabel, rangeLabel, 'Gross Profit (39.5%)', '$112,540', 'COGS verified'],
  ];

  if (reportType === 'Product Performance Report') {
    for (const p of PRODUCT_PERFORMANCE_ROWS) {
      rows.push([
        reportType,
        storeLabel,
        rangeLabel,
        `${p.name} (${p.sku})`,
        p.revenue,
        `${p.unitsSold} units · ${p.tier}`,
      ]);
    }
  }

  return [header, ...rows]
    .map((line) => line.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}
