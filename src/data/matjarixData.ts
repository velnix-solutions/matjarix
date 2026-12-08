import type {
  AiCapabilityItem,
  BusinessBenefit,
  ChannelKey,
  ChannelMetricSnapshot,
  ChannelOption,
  FaqItem,
  HowItWorksStep,
  IntegrationItem,
  PlatformCapability,
  PricingTier,
  SidebarNavItem,
  WorkspaceCustomer,
  WorkspaceOrder,
  WorkspaceProduct,
  WorkspaceStore,
} from '../types';

export const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { key: 'overview', label: 'Overview', icon: 'dashboard' },
  { key: 'stores', label: 'Stores', icon: 'storefront' },
  { key: 'products', label: 'Products', icon: 'inventory_2' },
  { key: 'orders', label: 'Orders', icon: 'shopping_bag' },
  { key: 'customers', label: 'Customers', icon: 'group' },
  { key: 'ai', label: 'AI Assistant', icon: 'auto_awesome' },
];

export const CHANNEL_OPTIONS: ChannelOption[] = [
  { key: 'all', label: 'All Channels' },
  { key: 'eu', label: 'Flagship EU' },
  { key: 'mena', label: 'MENA Direct' },
  { key: 'us', label: 'US Wholesale' },
];

export const CHANNEL_METRICS: Record<ChannelKey, ChannelMetricSnapshot> = {
  all: {
    label: 'All Channels',
    subtitle: 'Unified metrics across 4 active storefronts — Last 30 days',
    totalSales: '$148,920',
    salesDelta: '+18.4%',
    prevSales: 'vs. $125,775 previous period',
    totalOrders: '3,412',
    ordersDelta: '+12.1%',
    fulfillmentRate: '98.4% on-time fulfillment rate',
    momDelta: '+$23,145 MoM',
    insight:
      'Ceramic Pour-Over Kit demand rose 24% this week. Restock 120 units before Friday to avoid stockout.',
    chartPoints: [112, 98, 104, 76, 64, 46, 32, 22],
  },
  eu: {
    label: 'Flagship EU',
    subtitle: 'Regional performance for Flagship EU — Last 30 days',
    totalSales: '$64,210',
    salesDelta: '+21.4%',
    prevSales: 'vs. $52,890 previous period',
    totalOrders: '1,488',
    ordersDelta: '+15.8%',
    fulfillmentRate: '99.1% on-time fulfillment rate',
    momDelta: '+$11,320 MoM',
    insight:
      'Brewing Equipment leads Flagship EU growth. Bundle promotions increased average order value to $81.60.',
    chartPoints: [114, 102, 95, 82, 68, 50, 36, 26],
  },
  mena: {
    label: 'MENA Direct',
    subtitle: 'Regional performance for MENA Direct — Last 30 days',
    totalSales: '$49,860',
    salesDelta: '+16.2%',
    prevSales: 'vs. $42,910 previous period',
    totalOrders: '1,190',
    ordersDelta: '+11.4%',
    fulfillmentRate: '97.9% on-time fulfillment rate',
    momDelta: '+$6,950 MoM',
    insight:
      'Bilingual Arabic product pages improved conversion by 14% across weekend orders in Dubai and Riyadh.',
    chartPoints: [116, 106, 98, 86, 72, 58, 44, 30],
  },
  us: {
    label: 'US Wholesale',
    subtitle: 'Regional performance for US Wholesale — Last 30 days',
    totalSales: '$34,850',
    salesDelta: '+14.1%',
    prevSales: 'vs. $30,540 previous period',
    totalOrders: '734',
    ordersDelta: '+8.6%',
    fulfillmentRate: '97.6% on-time fulfillment rate',
    momDelta: '+$4,310 MoM',
    insight:
      'Linen Tote wholesale replenishment orders are trending ahead of forecast; schedule 80 additional units.',
    chartPoints: [115, 108, 104, 92, 78, 66, 52, 40],
  },
};

export const INITIAL_ORDERS: WorkspaceOrder[] = [
  {
    id: '#MJX-4821',
    customer: 'Nadia Al-Mansoor',
    store: 'Flagship EU',
    channel: 'eu',
    status: 'Fulfilled',
    total: '$428.00',
  },
  {
    id: '#MJX-4820',
    customer: 'Tariq Haddad',
    store: 'MENA Direct',
    channel: 'mena',
    status: 'Processing',
    total: '$194.50',
  },
  {
    id: '#MJX-4819',
    customer: 'Claire Bennett',
    store: 'US Wholesale',
    channel: 'us',
    status: 'Awaiting Stock',
    total: '$860.00',
  },
  {
    id: '#MJX-4818',
    customer: 'Henrik Lindholm',
    store: 'Flagship EU',
    channel: 'eu',
    status: 'Fulfilled',
    total: '$312.00',
  },
  {
    id: '#MJX-4817',
    customer: 'Layla Mansour',
    store: 'MENA Direct',
    channel: 'mena',
    status: 'Fulfilled',
    total: '$245.00',
  },
];

export const INITIAL_PRODUCTS: WorkspaceProduct[] = [
  {
    sku: 'SKU-2041',
    name: 'Ceramic Pour-Over Kit',
    category: 'Brewing Equipment',
    sold: 418,
    revenue: '$28,424',
    stock: 14,
    channel: 'eu',
  },
  {
    sku: 'SKU-1840',
    name: 'Merino Travel Hoodie',
    category: 'Apparel',
    sold: 294,
    revenue: '$22,050',
    stock: 86,
    channel: 'mena',
  },
  {
    sku: 'SKU-1189',
    name: 'Linen Tote',
    category: 'Accessories',
    sold: 215,
    revenue: '$11,610',
    stock: 3,
    channel: 'us',
  },
  {
    sku: 'SKU-3092',
    name: 'Double-Wall Espresso Set',
    category: 'Brewing Equipment',
    sold: 176,
    revenue: '$9,856',
    stock: 52,
    channel: 'eu',
  },
];

export const WORKSPACE_STORES: WorkspaceStore[] = [
  {
    id: 'store-eu',
    name: 'Flagship EU',
    region: 'Europe · Berlin Hub',
    currency: 'EUR / USD',
    ordersCount: 1488,
    revenue: '$64,210',
    syncStatus: 'Synced 2m ago',
  },
  {
    id: 'store-mena',
    name: 'MENA Direct',
    region: 'GCC · Dubai Hub',
    currency: 'AED / SAR',
    ordersCount: 1190,
    revenue: '$49,860',
    syncStatus: 'Synced 2m ago',
  },
  {
    id: 'store-us',
    name: 'US Wholesale',
    region: 'North America · Newark Hub',
    currency: 'USD',
    ordersCount: 734,
    revenue: '$34,850',
    syncStatus: 'Synced 4m ago',
  },
  {
    id: 'store-uk',
    name: 'UK Boutique',
    region: 'United Kingdom · Manchester',
    currency: 'GBP',
    ordersCount: 412,
    revenue: '$18,940',
    syncStatus: 'Synced 5m ago',
  },
];

export const WORKSPACE_CUSTOMERS: WorkspaceCustomer[] = [
  {
    name: 'Nadia Al-Mansoor',
    email: 'nadia.m@atelier-nord.eu',
    store: 'Flagship EU',
    orders: 14,
    lifetimeSpend: '$3,480.00',
  },
  {
    name: 'Tariq Haddad',
    email: 't.haddad@oasisretail.ae',
    store: 'MENA Direct',
    orders: 9,
    lifetimeSpend: '$2,140.50',
  },
  {
    name: 'Claire Bennett',
    email: 'cbennett@harborwholesale.com',
    store: 'US Wholesale',
    orders: 22,
    lifetimeSpend: '$11,920.00',
  },
  {
    name: 'Henrik Lindholm',
    email: 'henrik@kaffehus.se',
    store: 'Flagship EU',
    orders: 7,
    lifetimeSpend: '$1,685.00',
  },
];

export const PLATFORM_CAPABILITIES: PlatformCapability[] = [
  {
    id: 'store-management',
    icon: 'storefront',
    title: 'Store Management',
    description: 'Manage multiple stores and centralized configurations.',
    workspaceTab: 'stores',
  },
  {
    id: 'product-management',
    icon: 'category',
    title: 'Product Management',
    description: 'Organize products, categories, pricing, and variants.',
    workspaceTab: 'products',
  },
  {
    id: 'inventory-management',
    icon: 'inventory_2',
    title: 'Inventory Management',
    description: 'Monitor stock levels and manage inventory movements.',
    workspaceTab: 'products',
  },
  {
    id: 'order-management',
    icon: 'receipt_long',
    title: 'Order Management',
    description: 'Track and process orders through their lifecycle.',
    workspaceTab: 'orders',
  },
  {
    id: 'customer-management',
    icon: 'group',
    title: 'Customer Management',
    description: 'Centralize customer information and activity.',
    workspaceTab: 'customers',
  },
  {
    id: 'payment-management',
    icon: 'credit_card',
    title: 'Payment Management',
    description: 'Monitor payment transactions and statuses.',
    workspaceTab: 'orders',
  },
  {
    id: 'marketing-management',
    icon: 'campaign',
    title: 'Marketing Management',
    description: 'Manage coupons, promotions, and campaigns.',
    workspaceTab: 'overview',
  },
  {
    id: 'ai-commerce-assistant',
    icon: 'auto_awesome',
    title: 'AI Commerce Assistant',
    description: 'Use AI-powered tools for content generation and business insights.',
    highlighted: true,
    workspaceTab: 'ai',
  },
];

export const AI_CAPABILITIES: AiCapabilityItem[] = [
  {
    key: 'content',
    icon: 'edit_note',
    tabTitle: 'AI Product Content Generation',
    tabDescription:
      'Draft structured titles, product descriptions, and SEO metadata for team review.',
    prompt:
      'Generate a clear product description and highlight key specs for our Ceramic Pour-Over Kit (SKU-2041).',
    badge: 'Generated Product Content',
    refCode: 'SKU-2041',
    outputTitle: 'Artisan Ceramic Pour-Over Coffee Kit',
    outputDescription:
      'Hand-glazed stoneware dripper paired with a 600ml borosilicate carafe. Engineered for even thermal retention and clean extraction across single-origin roasts.',
    refinedDescription:
      'Precision-crafted stoneware dripper and 600ml borosilicate glass server designed for cafe-grade thermal stability and balanced single-origin extraction at home.',
    arabicTitle: 'طقم تحضير القهوة المقطرة من السيراميك الحرفي',
    arabicDescription:
      'مقطر من الخزف المزجج يدويًا مع إبريق زجاجي سعة 600 مل من البوروسيليكات، مصمم للحفاظ على الحرارة واستخلاص نكهة متوازنة للقهوة المختصة.',
    stat1Label: 'Suggested Category',
    stat1Value: 'Brewing Equipment',
    stat2Label: 'SEO Keywords',
    stat2Value: 'ceramic dripper, pour over',
    action1Label: 'Refine tone',
    action2Label: 'Translate to Arabic',
  },
  {
    key: 'insights',
    icon: 'insights',
    tabTitle: 'Intelligent Commerce Insights',
    tabDescription:
      'Surface sales trends, category velocity, and margin shifts in plain language.',
    prompt:
      'Summarize top revenue drivers and category velocity across all connected stores for the past 30 days.',
    badge: 'Intelligent Commerce Insights',
    refCode: '30D-SUMMARY',
    outputTitle: '30-Day Channel & Category Summary',
    outputDescription:
      'Flagship EU grew 21.4% month-over-month, led by Brewing Equipment. Average order value increased from $74.20 to $81.60 following bundle promotions.',
    refinedDescription:
      'Executive summary: Flagship EU (+21.4% MoM) drove 43% of net growth, anchored by Brewing Equipment bundles lifting AOV by +$7.40.',
    arabicTitle: 'ملخص القنوات والفئات خلال 30 يومًا',
    arabicDescription:
      'حقق متجر Flagship EU نموًا بنسبة 21.4% شهريًا بقيادة معدات التحضير، مع ارتفاع متوسط قيمة الطلب من 74.20 دولارًا إلى 81.60 دولارًا.',
    stat1Label: 'Top Growth Channel',
    stat1Value: 'Flagship EU (+21.4%)',
    stat2Label: 'Avg. Order Value',
    stat2Value: '$81.60 (+9.9%)',
    action1Label: 'Refine tone',
    action2Label: 'Translate to Arabic',
  },
  {
    key: 'recommendations',
    icon: 'recommend',
    tabTitle: 'AI-Assisted Business Recommendations',
    tabDescription:
      'Review suggested restock quantities and promotional bundles before applying.',
    prompt:
      'Which SKUs need attention this week based on current stock levels and order velocity?',
    badge: 'AI-Assisted Business Recommendations',
    refCode: 'RESTOCK-2X',
    outputTitle: 'Prioritized Restock & Bundle Actions',
    outputDescription:
      'Two high-velocity SKUs are projected to reach zero stock within 6 days. Review suggested purchase order quantities before approving.',
    refinedDescription:
      'Urgent replenishment: Issue draft purchase orders for SKU-2041 (120 units) and SKU-1189 (80 units) today to maintain 21-day safety stock.',
    arabicTitle: 'إجراءات إعادة التخزين والحزم ذات الأولوية',
    arabicDescription:
      'من المتوقع نفاد مخزون وحدتين سريعتي الحركة خلال 6 أيام. راجع كميات أوامر الشراء المقترحة قبل الاعتماد.',
    stat1Label: 'SKU-2041 (14 left)',
    stat1Value: 'Suggest reorder: 120 units',
    stat2Label: 'SKU-1189 (3 left)',
    stat2Value: 'Suggest reorder: 80 units',
    action1Label: 'Refine tone',
    action2Label: 'Translate to Arabic',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: '01',
    icon: 'workspaces',
    title: 'Create Your Workspace',
    description: 'Set up your MATJARIX account and business environment.',
    highlightStep: false,
  },
  {
    step: '02',
    icon: 'link',
    title: 'Connect Your Store',
    description: 'Configure your store and relevant commerce integrations.',
    highlightStep: false,
  },
  {
    step: '03',
    icon: 'tune',
    title: 'Manage Your Operations',
    description: 'Control products, inventory, orders, and customers.',
    highlightStep: false,
  },
  {
    step: '04',
    icon: 'trending_up',
    title: 'Grow with Intelligence',
    description: 'Use analytics, automation, and AI-assisted capabilities.',
    highlightStep: true,
  },
];

export const BUSINESS_BENEFITS: BusinessBenefit[] = [
  {
    title: 'Centralized Management',
    description: 'Manage essential operations in one workspace.',
    metricIcon: 'hub',
    metricText: '4 Storefronts · 1 Unified Catalog',
    statusLabel: 'Synced',
    statusType: 'badge',
  },
  {
    title: 'Operational Efficiency',
    description: 'Reduce repetitive administrative work.',
    metricIcon: 'bolt',
    metricText: 'Order Routing & Stock Updates',
    statusLabel: 'Automated',
    statusType: 'badge',
  },
  {
    title: 'Business Visibility',
    description: 'Access meaningful operational and sales information.',
    metricIcon: 'monitoring',
    metricText: 'Net Margin · 34.2% Across Channels',
    statusLabel: 'Live',
    statusType: 'mono',
  },
  {
    title: 'Intelligent Workflows',
    description: 'Introduce AI assistance into relevant processes.',
    metricIcon: 'auto_awesome',
    metricText: 'AI Copy & Demand Forecasts',
    statusLabel: 'Assisted',
    statusType: 'badge',
  },
];

export const INTEGRATIONS_LIST: IntegrationItem[] = [
  {
    icon: 'payments',
    title: 'Payment Gateways',
    description:
      'Connect supported payment processors to reconcile settlements and transaction statuses.',
  },
  {
    icon: 'local_shipping',
    title: 'Shipping Providers',
    description:
      'Sync carrier tracking, fulfillment milestones, and regional delivery workflows.',
  },
  {
    icon: 'campaign',
    title: 'Marketing Platforms',
    description:
      'Coordinate promotional campaigns, discount codes, and customer lifecycle outreach.',
  },
  {
    icon: 'storefront',
    title: 'Storefront Platforms',
    description:
      'Unify product catalogs, inventory counts, and incoming orders across sales channels.',
  },
  {
    icon: 'analytics',
    title: 'Analytics Tools',
    description:
      'Streamline reporting with unified revenue, conversion, and cohort performance data.',
  },
  {
    icon: 'apps',
    title: 'Business Applications',
    description:
      'Connect accounting, ERP, and back-office tools to keep operational records aligned.',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    description:
      'Essential workspace for single-brand teams launching structured operations.',
    priceText: '$49',
    priceUnit: '/ month',
    priceNote: 'Billed monthly · Cancel or upgrade anytime',
    featured: false,
    features: [
      'Up to 2 connected storefronts',
      'Up to 5 workspace team seats',
      '2,500 AI assistant credits / month',
      'Standard email & help center support',
      'Core product, inventory & order management',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    description:
      'Complete multi-store operations with expanded AI-assisted workflows.',
    priceText: '$149',
    priceUnit: '/ month',
    priceNote: 'Billed monthly · Cancel or upgrade anytime',
    featured: true,
    features: [
      'Up to 10 connected storefronts',
      'Up to 25 workspace team seats',
      '15,000 AI assistant credits / month',
      'Priority live & email support (4h SLA)',
      'Marketing campaigns, analytics & carrier integrations',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description:
      'Tailored scale, governance, and dedicated onboarding for high-volume organizations.',
    priceText: 'Custom',
    priceNote: 'Annual contract with volume SLA & dedicated onboarding',
    featured: false,
    features: [
      'Unlimited storefronts & regional hubs',
      'Unlimited team seats with SAML SSO & RBAC',
      'Custom AI throughput & private workspace tuning',
      'Dedicated solutions architect & 99.99% SLA',
      'Custom ERP webhooks & white-glove migration',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is MATJARIX?',
    answer:
      'MATJARIX is an AI-powered e-commerce management platform developed by Velnix Solutions that centralizes stores, products, inventory, orders, customers, payments, marketing, and business analytics in one workspace.',
  },
  {
    question: 'Who can use MATJARIX?',
    answer:
      'MATJARIX is designed for e-commerce businesses, multi-store operators, retail teams, and growing brands that want to replace fragmented tools with one centralized commerce workspace.',
  },
  {
    question: 'Can I manage multiple stores?',
    answer:
      'Yes. MATJARIX supports centralized multi-store management, allowing your team to configure storefronts, products, inventory, and orders from a single workspace.',
  },
  {
    question: 'Does MATJARIX support inventory management?',
    answer:
      'Yes. You can monitor stock levels, receive low-stock alerts, and track inventory movements across your connected products and variants.',
  },
  {
    question: 'What AI features are available?',
    answer:
      'MATJARIX includes an AI Commerce Assistant for AI product content generation, intelligent commerce insights, and AI-assisted business recommendations that your team can review and apply.',
  },
  {
    question: 'Can I integrate payment and shipping services?',
    answer:
      'Yes. MATJARIX connects with supported payment gateways, shipping providers, storefront platforms, marketing tools, and analytics services.',
  },
  {
    question: 'Is MATJARIX suitable for growing businesses?',
    answer:
      'Yes. MATJARIX scales cleanly from a single storefront to multi-store operations with structured plans tailored for growing teams and enterprise requirements.',
  },
  {
    question: 'How can I get started?',
    answer:
      'Select a plan to create your MATJARIX workspace, connect your first store, and start managing products, inventory, and orders in minutes.',
  },
];
