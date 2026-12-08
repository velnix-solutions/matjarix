import type {
  AiAssistantPreferences,
  AiConversationThread,
  AiDataSourceItem,
  AiLowStockRow,
  AiRecentInsight,
  AiStoreContextStats,
  AiWelcomeCard,
  DashboardStoreId,
} from '../types';

export const AI_STORE_CONTEXT_MAP: Record<DashboardStoreId, AiStoreContextStats> = {
  northside: {
    label: 'Northside Flagship',
    currency: 'USD',
    activeSkus: '1,420 active SKUs',
    orders30d: '711 orders (30d)',
    netRevenue30d: '$84,210',
    revenueDelta: '+14.2%',
    aov: '$118.40',
    aovDelta: '+3.8%',
    atRiskSkusCount: 4,
  },
  gcc: {
    label: 'GCC Online Store',
    currency: 'SAR',
    activeSkus: '980 active SKUs',
    orders30d: '538 orders (30d)',
    netRevenue30d: '$61,480',
    revenueDelta: '+18.6%',
    aov: '$114.25',
    aovDelta: '+5.1%',
    atRiskSkusCount: 3,
  },
  eu: {
    label: 'EU Direct',
    currency: 'EUR',
    activeSkus: '640 active SKUs',
    orders30d: '294 orders (30d)',
    netRevenue30d: '$35,190',
    revenueDelta: '+9.4%',
    aov: '$119.69',
    aovDelta: '+2.4%',
    atRiskSkusCount: 2,
  },
  all: {
    label: 'All Stores (4)',
    currency: 'USD',
    activeSkus: '3,040 active SKUs',
    orders30d: '1,543 orders (30d)',
    netRevenue30d: '$180,880',
    revenueDelta: '+15.1%',
    aov: '$117.22',
    aovDelta: '+4.0%',
    atRiskSkusCount: 6,
  },
};

export const INITIAL_LOW_STOCK_ROWS: AiLowStockRow[] = [
  {
    sku: 'SKU-NF-1042',
    productName: 'AeroSound Pro Earbuds',
    onHand: 14,
    dailyRate: '4.5/day',
    daysLeft: '3.1d',
    severity: 'error',
    reorderUnits: '90 units',
  },
  {
    sku: 'SKU-NF-2218',
    productName: 'Linen Travel Overshirt',
    onHand: 22,
    dailyRate: '5.0/day',
    daysLeft: '4.4d',
    severity: 'warning',
    reorderUnits: '75 units',
  },
  {
    sku: 'SKU-NF-3089',
    productName: 'Ceramic Pour-Over Set',
    onHand: 18,
    dailyRate: '3.2/day',
    daysLeft: '5.6d',
    severity: 'warning',
    reorderUnits: '60 units',
  },
];

export const INITIAL_AI_CONVERSATIONS: AiConversationThread[] = [
  {
    id: 'c1',
    title: 'Q4 Revenue & Low-Stock Risk',
    preview: 'Northside Flagship · 4 SKUs below 7d cover',
    updated: '10:18 AM',
    metaLabel: 'Northside Flagship · Orders & Inventory connected',
    messages: [
      {
        id: 'm1-user',
        role: 'user',
        text: 'Analyze Northside Flagship performance over the last 30 days and highlight any SKUs at risk of stockout this week.',
        timestamp: '10:18 AM',
      },
      {
        id: 'm1-ai',
        role: 'assistant',
        text: 'Northside Flagship generated $84,210 in net sales across 711 orders over the last 30 days (+14.2% vs. prior period). While fulfillment speed improved, 4 high-velocity SKUs have fewer than 6 days of cover remaining.',
        timestamp: '10:18 AM',
        sourceLabel: 'Orders + Inventory',
        periodLabel: 'Nov 8 – Dec 8, 2026',
        metrics: [
          {
            label: 'Net Revenue (30d)',
            value: '$84,210',
            badgeText: '+14.2%',
            badgeTone: 'success',
          },
          {
            label: 'Avg Order Value',
            value: '$118.40',
            badgeText: '+3.8%',
            badgeTone: 'success',
          },
          {
            label: 'At-Risk SKUs (<7d)',
            value: '4 SKUs',
            badgeText: 'Action Needed',
            badgeTone: 'warning',
          },
        ],
        tableRows: INITIAL_LOW_STOCK_ROWS,
        proposedAction: {
          id: 'restock-po',
          title: 'Proposed Action: Create Restock Draft PO',
          description:
            'Prepares a draft purchase order for 225 units across 3 priority SKUs. Nothing is submitted until you confirm.',
          ctaLabel: 'Review & Confirm',
          targetStoreLabel: 'Northside Flagship',
          summaryText: '3 SKUs (225 units)',
          confirmed: false,
        },
        showInventoryLink: true,
        feedback: null,
        insightTitle: 'Northside Low-Stock Risk',
        insightSummary: '4 priority SKUs under 6d cover; 225-unit restock PO drafted.',
      },
    ],
  },
  {
    id: 'c2',
    title: 'Holiday Bundle Campaign Copy',
    preview: 'Drafted 15% VIP weekend promotion rules',
    updated: 'Yesterday',
    metaLabel: 'Northside Flagship · Marketing & Products connected',
    messages: [
      {
        id: 'm2-user',
        role: 'user',
        text: 'Draft a 15% VIP weekend promotion for Holiday Gift Bundles without eroding margin on low-stock electronics.',
        timestamp: 'Yesterday',
      },
      {
        id: 'm2-ai',
        role: 'assistant',
        text: 'Prepared a targeted 15% VIP weekend campaign (code VIP15) scoped to returning customers with orders >= $120, excluding low-stock earbuds so gross margin stays above 41%.',
        timestamp: 'Yesterday',
        sourceLabel: 'Marketing + Products',
        periodLabel: 'Campaign Draft',
        metrics: [
          {
            label: 'Target Audience',
            value: '1,280 VIPs',
            badgeText: 'Returning',
            badgeTone: 'accent',
          },
          {
            label: 'Projected Margin',
            value: '41.4%',
            badgeText: '+2.1% floor',
            badgeTone: 'success',
          },
          {
            label: 'Excluded SKUs',
            value: '4 Low Stock',
            badgeText: 'Protected',
            badgeTone: 'warning',
          },
        ],
        feedback: 'up',
        insightTitle: 'VIP Weekend Promo Scope',
        insightSummary: '15% VIP15 threshold at $120 preserves 41.4% gross margin.',
      },
    ],
  },
  {
    id: 'c3',
    title: 'VIP Repeat Purchase Lift',
    preview: 'Repeat buyer AOV rose +19% in November',
    updated: 'Dec 6',
    metaLabel: 'Northside Flagship · Orders & Customers connected',
    messages: [
      {
        id: 'm3-user',
        role: 'user',
        text: 'What drove the repeat buyer lift in November compared to October?',
        timestamp: 'Dec 6',
      },
      {
        id: 'm3-ai',
        role: 'assistant',
        text: 'Returning customers placed 248 orders in November, lifting repeat buyer average order value by +19% to $118.40. Ceramic & travel apparel bundles accounted for 58% of repeat revenue.',
        timestamp: 'Dec 6',
        sourceLabel: 'Orders + Customers',
        periodLabel: 'Nov 1 – Nov 30, 2026',
        metrics: [
          {
            label: 'Repeat Orders',
            value: '248',
            badgeText: '+19.0% AOV',
            badgeTone: 'success',
          },
          {
            label: 'Bundle Share',
            value: '58%',
            badgeText: 'Top Driver',
            badgeTone: 'accent',
          },
          {
            label: 'Churn Risk',
            value: 'Low (4.2%)',
            badgeText: '-1.3% MoM',
            badgeTone: 'success',
          },
        ],
        feedback: null,
        insightTitle: 'November Bundle Repeat Lift',
        insightSummary: 'Bundle orders drove 58% of November repeat customer revenue.',
      },
    ],
  },
  {
    id: 'c4',
    title: 'EU Direct Shipping Exceptions',
    preview: '3 delayed parcels flagged with DHL Express',
    updated: 'Dec 5',
    metaLabel: 'EU Direct · Orders & Shipping active',
    messages: [
      {
        id: 'm4-user',
        role: 'user',
        text: 'Check EU Direct shipments exceeding carrier SLA limits this week.',
        timestamp: 'Dec 5',
      },
      {
        id: 'm4-ai',
        role: 'assistant',
        text: '3 EU Direct parcels bound for Munich and Lyon crossed the 48-hour customs clearance window with DHL Express. Carrier tracking updates are paused until EU Carrier webhook sync resumes.',
        timestamp: 'Dec 5',
        sourceLabel: 'Orders',
        periodLabel: 'Last 7 Days',
        metrics: [
          {
            label: 'Delayed Parcels',
            value: '3 Shipments',
            badgeText: '>48h SLA',
            badgeTone: 'warning',
          },
          {
            label: 'On-Time Rate',
            value: '95.8%',
            badgeText: '-0.9%',
            badgeTone: 'warning',
          },
          {
            label: 'Carrier Status',
            value: 'Manual Check',
            badgeText: 'EU Webhook',
            badgeTone: 'accent',
          },
        ],
        feedback: null,
        insightTitle: 'EU DHL Customs Hold',
        insightSummary: '3 EU Direct parcels delayed >48h pending carrier webhook.',
      },
    ],
  },
  {
    id: 'c5',
    title: 'AeroSound Pro SEO Listing',
    preview: 'Generated title, bullets & meta tags',
    updated: 'Dec 3',
    metaLabel: 'Northside Flagship · Products Catalog connected',
    messages: [
      {
        id: 'm5-user',
        role: 'user',
        text: 'Create an updated SEO title and storefront overview for AeroSound Pro Wireless Earbuds.',
        timestamp: 'Dec 3',
      },
      {
        id: 'm5-ai',
        role: 'assistant',
        text: 'Drafted SEO Title: "AeroSound Pro Wireless Earbuds — Active Noise Cancelling, 36h Battery". Highlighted custom 11mm drivers, IPX5 sweat sealing, and multipoint Bluetooth 5.3 for commuter shoppers.',
        timestamp: 'Dec 3',
        sourceLabel: 'Products',
        periodLabel: 'Catalog Draft',
        feedback: null,
        insightTitle: 'AeroSound Pro Copy Ready',
        insightSummary: 'SEO title and IPX5 commuter copy prepared for Product draft.',
      },
    ],
  },
];

export const AI_DATA_SOURCES: AiDataSourceItem[] = [
  { id: 'orders', name: 'Orders', statusLabel: 'Connected', tone: 'success' },
  { id: 'inventory', name: 'Inventory', statusLabel: 'Connected', tone: 'success' },
  { id: 'products', name: 'Products', statusLabel: 'Available', tone: 'accent' },
  { id: 'marketing', name: 'Marketing', statusLabel: 'Available', tone: 'accent' },
  { id: 'eu-carrier', name: 'EU Carrier', statusLabel: 'Unavailable', tone: 'neutral' },
  { id: 'payouts', name: 'Payouts', statusLabel: 'Access Restricted', tone: 'warning' },
];

export const INITIAL_RECENT_INSIGHTS: AiRecentInsight[] = [
  {
    id: 'ins-1',
    title: 'Earbuds Stockout Alert',
    summary: '3.1 days cover left at current run rate.',
  },
  {
    id: 'ins-2',
    title: 'VIP Repeat Lift (+19%)',
    summary: 'Bundle orders lifted AOV to $118.40.',
  },
];

export const AI_WELCOME_CARDS: AiWelcomeCard[] = [
  {
    id: 'w-health',
    category: 'Store Performance',
    title: '30-Day Store Health',
    description: 'Revenue, AOV, and conversion trends compared to last month.',
    icon: 'monitoring',
    iconColorClass: 'text-primary',
    prompt:
      'Summarize Northside Flagship revenue, order volume, and conversion rate for the last 30 days.',
  },
  {
    id: 'w-margin',
    category: 'Sales Analysis',
    title: 'Top Margin Drivers',
    description: 'Break down net sales and repeat purchase lift by category.',
    icon: 'trending_up',
    iconColorClass: 'text-primary',
    prompt:
      'Which categories and top-selling SKUs drove the highest margin growth this month?',
  },
  {
    id: 'w-stock',
    category: 'Inventory Insights',
    title: 'Low-Stock Risk Audit',
    description: 'Spot fast-moving items running low before fulfillment slows.',
    icon: 'inventory',
    iconColorClass: 'text-warning',
    prompt:
      'Identify low-stock SKUs at risk of stockout within 7 days and recommend reorder quantities.',
  },
  {
    id: 'w-copy',
    category: 'Product Content',
    title: 'Generate Product Copy',
    description: 'Create SEO titles, descriptions, and bullet points for drafts.',
    icon: 'edit_note',
    iconColorClass: 'text-primary',
    opensContentGenerator: true,
  },
  {
    id: 'w-orders',
    category: 'Order Insights',
    title: 'Pending Order Triage',
    description: 'Review unshipped orders and carrier SLA exceptions.',
    icon: 'shopping_bag',
    iconColorClass: 'text-primary',
    prompt:
      'Show pending or delayed orders from the past 48 hours that need fulfillment attention.',
  },
  {
    id: 'w-promo',
    category: 'Marketing Ideas',
    title: 'VIP Retention Offer',
    description: 'Draft coupon rules and audience targeting for approval.',
    icon: 'campaign',
    iconColorClass: 'text-primary',
    prompt:
      'Suggest a targeted weekend flash promotion for repeat customers without hurting gross margin.',
  },
];

export const AI_QUICK_SUGGESTIONS = [
  {
    label: 'Highest return rate',
    prompt: 'Which products had the highest return rate this month?',
  },
  {
    label: 'VIP weekend promo',
    prompt: 'Draft a 15% VIP weekend campaign for Northside Flagship.',
  },
  {
    label: 'Delayed orders',
    prompt: 'List unfulfilled orders older than 24 hours.',
  },
];

export const AI_QUICK_ACTIONS = [
  { id: 'weekly-sales', label: 'Analyze Weekly Sales', icon: 'arrow_forward' },
  { id: 'low-stock', label: 'Find Low-Stock Risks', icon: 'arrow_forward' },
  {
    id: 'product-desc',
    label: 'Draft Product Description',
    icon: 'edit_note',
    opensContentGenerator: true,
  },
  { id: 'pending-orders', label: 'Check Pending Orders', icon: 'arrow_forward' },
  { id: 'promo-campaign', label: 'Suggest Promo Campaign', icon: 'arrow_forward' },
  { id: 'store-kpis', label: 'Summarize Store KPIs', icon: 'arrow_forward' },
];

export const DEFAULT_AI_PREFERENCES: AiAssistantPreferences = {
  language: 'English',
  style: 'executive',
  requireConfirmation: true,
};
