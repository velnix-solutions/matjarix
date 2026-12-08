import type {
  BillingInvoiceRecord,
  NotificationChannelPreference,
  SettingsTabKey,
  StoreOperationalConfig,
  WorkspaceAccountProfile,
  WorkspaceActiveSession,
  WorkspaceAppPreferences,
  WorkspaceExportEntry,
  WorkspaceGeneralSettings,
  WorkspaceIntegrationItem,
  WorkspaceNotification,
  WorkspaceTeamMember,
} from '../types';

export const INITIAL_NOTIFICATIONS: WorkspaceNotification[] = [
  {
    id: 'notif-1',
    title: 'Critical stock threshold reached',
    message: 'Aerolite Wireless Dock (SKU-4410) has 4 units remaining at Riyadh Hub. Reorder 120 units to cover 14-day demand.',
    category: 'inventory',
    severity: 'critical',
    storeName: 'GCC Online Store',
    timestamp: '12 mins ago',
    read: false,
    archived: false,
    actionLabel: 'Review Inventory',
    actionHash: 'inventory',
  },
  {
    id: 'notif-2',
    title: 'High-value order #ORD-88413 awaiting packing',
    message: 'Order from Nadia Al-Mansoor ($642.00 · Paid via Stripe) is ready for DHL Express label generation.',
    category: 'orders',
    severity: 'info',
    storeName: 'Northside Flagship',
    timestamp: '34 mins ago',
    read: false,
    archived: false,
    actionLabel: 'Open Order',
    actionHash: 'order-details',
  },
  {
    id: 'notif-3',
    title: 'EU Direct tax & shipping zone pending',
    message: 'Configure VAT registration numbers and DHL Express EU rates before activating public storefront checkout.',
    category: 'system',
    severity: 'warning',
    storeName: 'EU Direct',
    timestamp: '2 hours ago',
    read: false,
    archived: false,
    actionLabel: 'Configure Store',
    actionHash: 'settings',
  },
  {
    id: 'notif-4',
    title: 'PayTabs GCC settlement batch matched',
    message: 'Settlement batch #PT-2026-1208 ($18,420.00 across 74 transactions) reconciled with zero discrepancies.',
    category: 'payments',
    severity: 'success',
    storeName: 'GCC Online Store',
    timestamp: 'Yesterday · 06:15 PM',
    read: true,
    archived: false,
    actionLabel: 'View Payments',
    actionHash: 'payments',
  },
  {
    id: 'notif-5',
    title: 'Ceramic Pour-Over Kit demand surge (+24%)',
    message: 'AI Commerce Assistant flagged elevated 7-day order velocity on SKU-2041 across Northside Flagship.',
    category: 'inventory',
    severity: 'warning',
    storeName: 'Northside Flagship',
    timestamp: 'Yesterday · 02:40 PM',
    read: true,
    archived: false,
    actionLabel: 'Ask AI Assistant',
    actionHash: 'ai-assistant',
  },
  {
    id: 'notif-6',
    title: 'TLS 1.3 certificate renewed automatically',
    message: 'Custom domain northside.velnixretail.com TLS certificate renewed cleanly with zero downtime.',
    category: 'system',
    severity: 'success',
    storeName: 'Northside Flagship',
    timestamp: '2 days ago',
    read: true,
    archived: false,
  },
];

export const INITIAL_NOTIFICATION_CHANNELS: NotificationChannelPreference[] = [
  {
    id: 'pref-inventory',
    label: 'Inventory & Low-Stock Alerts',
    description: 'Notify when SKU counts drop below configured reorder thresholds.',
    inApp: true,
    email: true,
    webhook: true,
  },
  {
    id: 'pref-orders',
    label: 'Order & Fulfillment Exceptions',
    description: 'High-value orders, carrier delays, and delivery exceptions.',
    inApp: true,
    email: true,
    webhook: false,
  },
  {
    id: 'pref-payments',
    label: 'Payments & Settlement Reconciliation',
    description: 'Failed captures, refund approvals, and daily payout summaries.',
    inApp: true,
    email: false,
    webhook: true,
  },
  {
    id: 'pref-system',
    label: 'Storefront & Security Events',
    description: 'Domain verification, TLS renewals, and team access changes.',
    inApp: true,
    email: true,
    webhook: false,
  },
];


export interface SettingsCategoryNavItem {
  key: Exclude<SettingsTabKey, 'team'>;
  label: string;
  icon: string;
  keywords: string;
}

export const SETTINGS_CATEGORIES: SettingsCategoryNavItem[] = [
  {
    key: 'general',
    label: 'General Settings',
    icon: 'tune',
    keywords: 'workspace logo name legal email phone website timezone currency description',
  },
  {
    key: 'stores',
    label: 'Store Configuration',
    icon: 'storefront',
    keywords: 'storefront domain currency tax vat hub checkout fulfillment order status',
  },
  {
    key: 'account',
    label: 'Account & Profile',
    icon: 'person',
    keywords: 'profile layla name email phone job title team roles users',
  },
  {
    key: 'security',
    label: 'Security & Privacy',
    icon: 'shield_lock',
    keywords: 'password mfa 2fa authenticator active sessions sign out',
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: 'notifications',
    keywords: 'alerts inventory orders shipping payments marketing security email webhook',
  },
  {
    key: 'integrations',
    label: 'Integrations',
    icon: 'extension',
    keywords: 'stripe dhl paytabs aramex api key webhook developer sync',
  },
  {
    key: 'billing',
    label: 'Billing & Plan',
    icon: 'credit_card',
    keywords: 'subscription plan invoice pdf visa payment method renewal credits upgrade',
  },
  {
    key: 'preferences',
    label: 'App Preferences',
    icon: 'palette',
    keywords: 'appearance dark light mode table density date format reduced motion',
  },
  {
    key: 'data',
    label: 'Data Management',
    icon: 'database',
    keywords: 'export archive json csv backup retention logs',
  },
];

export const INITIAL_WORKSPACE_SETTINGS: WorkspaceGeneralSettings = {
  workspaceName: 'Velnix Retail Group',
  legalEntity: 'Velnix Solutions LLC',
  supportEmail: 'operations@velnix.com',
  phone: '+971 4 555 0192',
  website: 'https://velnix.com',
  description:
    'Multi-region direct-to-consumer electronics, apparel, and lifestyle commerce group.',
  logoInitials: 'VR',
  logoDataUrl: null,
  defaultCurrency: 'USD ($)',
  timezone: 'Asia/Dubai (UTC+04:00)',
  autoLowStockAlerts: true,
  requireAiApproval: true,
};

export const INITIAL_STORE_CONFIGS: StoreOperationalConfig[] = [
  {
    storeId: 'northside',
    storeName: 'Northside Flagship',
    domain: 'northside.velnix.com',
    currency: 'USD ($)',
    defaultOrderStatus: 'Pending Fulfillment',
    taxRegion: 'United States · Nexus Multi-State',
    fulfillmentHub: 'Newark Logistics Hub',
    checkoutActive: true,
    autoTaxCalculation: true,
    autoInventoryTracking: true,
    tlsVerified: true,
  },
  {
    storeId: 'gcc',
    storeName: 'GCC Online Store',
    domain: 'shop.velnixgcc.com',
    currency: 'SAR (﷼)',
    defaultOrderStatus: 'Confirmed',
    taxRegion: 'Saudi Arabia & UAE · 15% / 5% VAT',
    fulfillmentHub: 'Riyadh Hub',
    checkoutActive: true,
    autoTaxCalculation: true,
    autoInventoryTracking: true,
    tlsVerified: true,
  },
  {
    storeId: 'eu',
    storeName: 'EU Direct',
    domain: 'eu.velnix.com',
    currency: 'EUR (€)',
    defaultOrderStatus: 'Pending Fulfillment',
    taxRegion: 'European Union · OSS VAT Pending',
    fulfillmentHub: 'Berlin Fulfillment Center',
    checkoutActive: false,
    autoTaxCalculation: false,
    autoInventoryTracking: true,
    tlsVerified: true,
  },
  {
    storeId: 'uk',
    storeName: 'UK Boutique',
    domain: 'uk.velnix.com',
    currency: 'GBP (£)',
    defaultOrderStatus: 'Confirmed',
    taxRegion: 'United Kingdom · 20% VAT',
    fulfillmentHub: 'Manchester Hub',
    checkoutActive: true,
    autoTaxCalculation: true,
    autoInventoryTracking: true,
    tlsVerified: true,
  },
];

export const INITIAL_ACCOUNT_PROFILE: WorkspaceAccountProfile = {
  fullName: 'Layla Al-Rashid',
  email: 'layla@velnix.com',
  phone: '+971 50 555 0144',
  jobTitle: 'Founder & Managing Director',
};

export const INITIAL_ACTIVE_SESSIONS: WorkspaceActiveSession[] = [
  {
    id: 'sess-macos',
    device: 'Chrome on macOS',
    location: 'Dubai, UAE',
    lastActive: 'Just now',
    isCurrent: true,
  },
  {
    id: 'sess-ios',
    device: 'Safari on iOS',
    location: 'Riyadh, SA',
    lastActive: 'Yesterday',
    isCurrent: false,
  },
  {
    id: 'sess-win',
    device: 'Edge on Windows 11',
    location: 'London, UK',
    lastActive: '3 days ago',
    isCurrent: false,
  },
];

export const INITIAL_INTEGRATIONS: WorkspaceIntegrationItem[] = [
  {
    id: 'int-stripe',
    name: 'Stripe Payments',
    description: 'Card & Apple Pay processing across North America and Europe',
    category: 'Payments',
    status: 'Connected',
    lastSynced: '4 mins ago',
    environment: 'Production',
  },
  {
    id: 'int-dhl',
    name: 'DHL Express',
    description: 'Automated label generation, customs manifests & live tracking',
    category: 'Shipping',
    status: 'Connected',
    lastSynced: '11 mins ago',
    environment: 'Production',
  },
  {
    id: 'int-paytabs',
    name: 'PayTabs GCC',
    description: 'Mada, Apple Pay, and multi-currency GCC settlements',
    category: 'Payments',
    status: 'Connected',
    lastSynced: '18 mins ago',
    environment: 'Production',
  },
  {
    id: 'int-aramex',
    name: 'Aramex Courier',
    description: 'Domestic courier dispatch across Saudi Arabia and UAE',
    category: 'Shipping',
    status: 'Action Needed',
    lastSynced: '2 hours ago',
    environment: 'Sandbox',
  },
];

export const INITIAL_APP_PREFERENCES: WorkspaceAppPreferences = {
  appearance: 'Light Mode (MATJARIX Warm White)',
  tableDensity: 'Comfortable',
  dateFormat: 'MM/DD/YYYY',
  reducedMotion: false,
};

export const INITIAL_EXPORT_HISTORY: WorkspaceExportEntry[] = [
  {
    id: 'exp-102',
    format: 'JSON',
    filename: 'matjarix-workspace-archive-2026-12-01.json',
    createdAt: 'Dec 01, 2026 · 09:30 UTC',
    scope: 'Full Workspace (Products, Orders, Customers, Settings)',
  },
  {
    id: 'exp-101',
    format: 'CSV',
    filename: 'matjarix-orders-ledger-2026-11-15.csv',
    createdAt: 'Nov 15, 2026 · 14:12 UTC',
    scope: 'Orders & Settlement Summary',
  },
];

export const INITIAL_TEAM_MEMBERS: WorkspaceTeamMember[] = [
  {
    id: 'tm-1',
    name: 'Layla Al-Rashid',
    email: 'layla@velnixretail.com',
    role: 'Owner',
    status: 'Active',
    lastActive: 'Online now',
  },
  {
    id: 'tm-2',
    name: 'Omar Farooq',
    email: 'omar.f@velnixretail.com',
    role: 'Operations Manager',
    status: 'Active',
    lastActive: '18 mins ago',
  },
  {
    id: 'tm-3',
    name: 'Claire Bennett',
    email: 'claire.bennett@velnixretail.com',
    role: 'Catalog Editor',
    status: 'Active',
    lastActive: '2 hours ago',
  },
  {
    id: 'tm-4',
    name: 'Tariq Mansour',
    email: 'tariq.m@velnixretail.com',
    role: 'Support Analyst',
    status: 'Pending Invite',
    lastActive: 'Invited Dec 07',
  },
];

export const INITIAL_BILLING_INVOICES: BillingInvoiceRecord[] = [
  {
    id: 'INV-2026-12',
    date: 'Dec 01, 2026',
    description: 'MATJARIX Professional Plan · Annual Billing',
    amount: '$1,428.00',
    status: 'Paid',
  },
  {
    id: 'INV-2026-11',
    date: 'Nov 01, 2026',
    description: 'AI Assistant Additional Credit Pack (5,000 credits)',
    amount: '$39.00',
    status: 'Paid',
  },
  {
    id: 'INV-2025-12',
    date: 'Dec 01, 2025',
    description: 'MATJARIX Professional Plan · Annual Billing',
    amount: '$1,428.00',
    status: 'Paid',
  },
];
