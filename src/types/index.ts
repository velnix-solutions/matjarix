// App & Auth Types
export type ModalType =
  | 'sign-in'
  | 'get-started'
  | 'contact-sales'
  | 'documentation'
  | 'privacy'
  | 'terms'
  | 'about'
  | null;

export type AppView =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'dashboard'
  | 'stores'
  | 'products'
  | 'product-editor'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'order-details'
  | 'customers'
  | 'payments'
  | 'shipping'
  | 'marketing'
  | 'ai-assistant'
  | 'analytics'
  | 'notifications'
  | 'settings'
  | 'users';

export interface AuthToastState {
  type: 'success' | 'error';
  message: string;
}

export type BusinessType =
  | ''
  | 'retail'
  | 'ecommerce'
  | 'wholesale'
  | 'marketplace'
  | 'other';

export type BusinessSize = '' | 'starting' | '1-5' | '6-20' | '21-50' | '50+';

export type PasswordStrengthLevel = 'none' | 'weak' | 'fair' | 'strong';

export interface RegisterFormErrors {
  fullName?: string;
  businessEmail?: string;
  phoneNumber?: string;
  password?: string;
  confirmPassword?: string;
  businessName?: string;
  businessType?: string;
  businessSize?: string;
  termsAgree?: string;
}

export interface ModalState {
  type: ModalType;
  plan?: string;
}

// Navigation Types
export type DropdownKey = 'platform' | 'solutions' | 'resources' | null;

// Workspace Dashboard Types
export type ChannelKey = 'all' | 'eu' | 'mena' | 'us';

export type WorkspaceTabKey =
  | 'overview'
  | 'stores'
  | 'products'
  | 'orders'
  | 'customers'
  | 'ai';

export interface WorkspaceOrder {
  id: string;
  customer: string;
  store: string;
  channel: Exclude<ChannelKey, 'all'>;
  status: 'Fulfilled' | 'Processing' | 'Awaiting Stock';
  total: string;
}

export interface WorkspaceProduct {
  sku: string;
  name: string;
  category: string;
  sold: number;
  revenue: string;
  stock: number;
  channel: Exclude<ChannelKey, 'all'>;
}

export interface WorkspaceStore {
  id: string;
  name: string;
  region: string;
  currency: string;
  ordersCount: number;
  revenue: string;
  syncStatus: string;
}

export interface WorkspaceCustomer {
  name: string;
  email: string;
  store: string;
  orders: number;
  lifetimeSpend: string;
}

export interface ChannelMetricSnapshot {
  label: string;
  subtitle: string;
  totalSales: string;
  salesDelta: string;
  prevSales: string;
  totalOrders: string;
  ordersDelta: string;
  fulfillmentRate: string;
  momDelta: string;
  insight: string;
  chartPoints: number[];
}

export interface SidebarNavItem {
  key: WorkspaceTabKey;
  label: string;
  icon: string;
}

export interface ChannelOption {
  key: ChannelKey;
  label: string;
}

// Platform & AI Types
export interface PlatformCapability {
  id: string;
  icon: string;
  title: string;
  description: string;
  highlighted?: boolean;
  workspaceTab: WorkspaceTabKey;
}

export type AiTabKey = 'content' | 'insights' | 'recommendations';

export interface AiCapabilityItem {
  key: AiTabKey;
  icon: string;
  tabTitle: string;
  tabDescription: string;
  prompt: string;
  badge: string;
  refCode: string;
  outputTitle: string;
  outputDescription: string;
  refinedDescription: string;
  arabicTitle: string;
  arabicDescription: string;
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  action1Label: string;
  action2Label: string;
}

// Solutions & Benefits Types
export interface HowItWorksStep {
  step: string;
  icon: string;
  title: string;
  description: string;
  highlightStep: boolean;
}

export interface BusinessBenefit {
  title: string;
  description: string;
  metricIcon: string;
  metricText: string;
  statusLabel: string;
  statusType: 'badge' | 'mono';
}

export interface IntegrationItem {
  icon: string;
  title: string;
  description: string;
}

// Pricing & FAQ Types
export interface PricingTier {
  id: 'starter' | 'professional' | 'enterprise';
  name: string;
  description: string;
  priceText: string;
  priceUnit?: string;
  priceNote: string;
  featured: boolean;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

// Dashboard Workspace Types
export type DashboardViewState = 'live' | 'loading' | 'empty';
export type DashboardStoreId = 'all' | 'northside' | 'gcc' | 'eu';
export type DashboardDateRange = '30d' | '7d' | '90d' | 'ytd';
export type ChartTimeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type PaymentFilter = 'all' | 'Paid' | 'Pending' | 'Failed';

export interface DashboardOrder {
  id: string;
  customer: string;
  date: string;
  total: string;
  payment: Exclude<PaymentFilter, 'all'>;
  fulfillment: 'Shipped' | 'Delivered' | 'Processing' | 'Cancelled';
}

export interface DashboardTopProduct {
  icon: string;
  name: string;
  soldLabel: string;
  revenue: string;
  growth: string;
}

export interface DashboardInventoryAlert {
  name: string;
  detail: string;
  status: 'Low Stock' | 'Critical Stock' | 'Out of Stock';
  severity: 'warning' | 'error';
}

export interface DashboardActivityItem {
  icon: string;
  iconColorClass: string;
  text: string;
  timeAgo: string;
}

export interface ChartSeriesPoint {
  x: number;
  y: number;
  label: string;
  active?: boolean;
}

export interface ChartTimeframeData {
  prevPath: string;
  currPath: string;
  xLabels: string[];
  points: ChartSeriesPoint[];
  defaultReadout: string;
}

// Store Management Types
export type WorkspaceId = 'velnix' | 'wholesale';
export type StoreStatus = 'Active' | 'Inactive' | 'Pending Setup' | 'Suspended';
export type StoreViewMode = 'grid' | 'list';
export type StoreSortBy = 'activity' | 'name' | 'created';

export interface ManagedStore {
  id: string;
  abbr: string;
  name: string;
  domain: string;
  type: string;
  status: StoreStatus;
  products: number;
  orders: number;
  created: string;
  activity: string;
  sortOrder: number;
}

// Product Catalog Types
export type ProductStatus = 'Active' | 'Draft' | 'Archived';
export type ProductStockState = 'In Stock' | 'Low Stock' | 'Out of Stock';
export type ProductDisplayMode = 'table' | 'grid';
export type ProductSortBy = 'newest' | 'name' | 'price-asc' | 'price-desc';
export type AiAssistTask = 'description' | 'tags' | 'seo';

export type ProductTypeOption = 'Physical Product' | 'Digital Product' | 'Service';
export type ProductAiSideAction = 'desc' | 'title' | 'tags' | 'seo';

export interface ProductMediaItem {
  icon: string;
}

export interface ProductVariantItem {
  name: string;
  sku: string;
  price: string;
  stock: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  stockState: ProductStockState;
  status: ProductStatus;
  updated: string;
  icon: string;
  description?: string;
  shortDescription?: string;
  productType?: ProductTypeOption;
  compareAtPrice?: string;
  costPerItem?: string;
  taxable?: boolean;
  barcode?: string;
  trackInventory?: boolean;
  allowBackorder?: boolean;
  lowStockThreshold?: number;
  brand?: string;
  tags?: string[];
  seoTitle?: string;
  seoSlug?: string;
  seoMeta?: string;
  storeAvailability?: string;
  variantsEnabled?: boolean;
  variants?: ProductVariantItem[];
  images?: ProductMediaItem[];
}

// Product Category Types
export type CategoryStatus = 'Active' | 'Inactive' | 'Draft';
export type CategoryVisibility = 'Visible' | 'Hidden';
export type CategoryViewMode = 'hierarchy' | 'table';
export type CategorySortBy = 'name' | 'newest' | 'oldest' | 'products';

export interface CatalogCategory {
  id: string;
  name: string;
  parentId: string | null;
  icon: string;
  description: string;
  products: number;
  visibility: CategoryVisibility;
  status: CategoryStatus;
  updated: string;
  updatedTs: number;
  slug: string;
  seoTitle: string;
  seoMeta: string;
  hasImage: boolean;
}

// Inventory Management Types
export type InventoryStockStatus =
  | 'In Stock'
  | 'Low Stock'
  | 'Critical Stock'
  | 'Out of Stock';
export type InventoryLocation = 'Riyadh Hub' | 'Dubai Fulfillment';
export type InventorySortBy = 'lowest' | 'highest' | 'name' | 'updated';
export type InventoryTabKey = 'stock-levels' | 'adjustments' | 'movements';
export type InventoryMovementType = 'Stock In' | 'Stock Out' | 'Adjustment' | 'Return';
export type InventoryAdjustmentOp = 'increase' | 'decrease' | 'set';

export interface InventoryItem {
  id: string;
  name: string;
  variant: string;
  sku: string;
  barcode: string;
  category: string;
  location: InventoryLocation;
  available: number;
  reserved: number | null;
  incoming: number | null;
  reorder: number;
  unitCost: number;
  updated: string;
  updatedTs: number;
}

export interface InventoryMovement {
  id: string;
  product: string;
  sku: string;
  type: InventoryMovementType;
  qty: number;
  prev: number;
  next: number;
  reason: string;
  ref: string;
  by: string;
  date: string;
  daysAgo: number;
}

// Orders Management Types
export type OrderWorkflowStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Completed'
  | 'Cancelled';
export type OrderPaymentStatus =
  | 'Pending'
  | 'Paid'
  | 'Failed'
  | 'Partially Refunded'
  | 'Refunded';
export type OrderFulfillmentStatus =
  | 'Unfulfilled'
  | 'Partially Fulfilled'
  | 'Fulfilled'
  | 'Shipped'
  | 'Delivered';
export type OrderSortBy = 'newest' | 'oldest' | 'total-desc' | 'total-asc';

export interface OrderRecord {
  id: string;
  customer: string;
  email: string;
  store: string;
  date: string;
  ts: number;
  items: number;
  total: number;
  payment: OrderPaymentStatus;
  status: OrderWorkflowStatus;
  fulfillment: OrderFulfillmentStatus;
}

export interface OrderLineItem {
  id: string;
  name: string;
  sku: string;
  variant: string;
  icon: string;
  unitPrice: number;
  qty: number;
}

export interface OrderTimelineEvent {
  id: string;
  title: string;
  time: string;
  desc: string;
  by: string;
}

export interface OrderInternalNote {
  id: number;
  author: string;
  time: string;
  text: string;
}

export interface OrderCommunicationEntry {
  id: string;
  subject: string;
  statusLabel: string;
  recipientInfo: string;
}

// Customers Management Types
export type CustomerAccountStatus = 'Active' | 'Inactive' | 'Restricted';
export type CustomerTypeFilter = 'all' | 'Returning' | 'New';
export type CustomerSortBy = 'recent' | 'oldest' | 'spent' | 'orders' | 'active' | 'name';
export type CustomerPreviewState = 'default' | 'loading' | 'empty' | 'error' | 'permission';

export interface CustomerActivityItem {
  type: string;
  desc: string;
  time: string;
}

export interface CustomerNoteItem {
  author: string;
  time: string;
  text: string;
}

export interface CustomerRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
  lastOrder: string;
  lastOrderLabel: string;
  since: string;
  sinceLabel: string;
  status: CustomerAccountStatus;
  store: string;
  address: string;
  tags: string[];
  activity: CustomerActivityItem[];
  notes: CustomerNoteItem[];
}

export interface CustomerSegmentDefinition {
  id: string;
  label: string;
  description?: string;
  minOrders?: number;
  minSpent?: number;
}

// Payments Management Types
export type PaymentTransactionStatus =
  | 'Successful'
  | 'Pending'
  | 'Processing'
  | 'Failed'
  | 'Cancelled';

export type PaymentMethodType =
  | 'Credit Card'
  | 'Debit Card'
  | 'Digital Wallet'
  | 'Bank Transfer';

export type PaymentProviderName = 'Stripe' | 'PayTabs GCC';

export type PaymentSortBy = 'newest' | 'oldest' | 'highest' | 'lowest';

export type PaymentMainTab =
  | 'transactions'
  | 'refunds'
  | 'failed'
  | 'reconciliation';

export type PaymentPreviewState =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'permission';

export type PaymentRefundStatus =
  | 'Refunded'
  | 'Refund Pending'
  | 'Refund Failed';

export type ReconciliationStatus =
  | 'Matched'
  | 'Pending'
  | 'Discrepancy Detected';

export interface PaymentTransaction {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  date: string;
  dateLabel: string;
  methodType: PaymentMethodType;
  methodDisplay: string;
  provider: PaymentProviderName;
  amount: number;
  fees: number;
  refunded: number;
  currency: string;
  status: PaymentTransactionStatus;
  ref: string;
  code: string;
  store: string;
}

export interface PaymentRefundRecord {
  id: string;
  txnId: string;
  orderId: string;
  customer: string;
  date: string;
  amount: number;
  reason: string;
  status: PaymentRefundStatus;
}

export interface ReconciliationRecord {
  txnId: string;
  ref: string;
  amount: number;
  settled: number;
  date: string;
  status: ReconciliationStatus;
  note?: string;
}

export interface PaymentProviderSummary {
  id: string;
  name: string;
  subtitle: string;
  status: 'Connected' | 'Action Needed';
}

// Shipping & Fulfillment Types
export type ShipmentStatus =
  | 'Ready to Ship'
  | 'Label Created'
  | 'In Transit'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Delivery Failed'
  | 'Returned';

export type ShippingProviderName = 'DHL Express' | 'Aramex' | 'FedEx';

export type ShippingSortBy = 'newest' | 'oldest' | 'eta';

export type ShippingMainTab =
  | 'all'
  | 'Ready to Ship'
  | 'In Transit'
  | 'Delivered'
  | 'exceptions'
  | 'providers';

export type ShippingPreviewState =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'permission';

export interface ShipmentTrackingEvent {
  title: string;
  time: string;
  loc: string;
  source: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  dest: string;
  provider: ShippingProviderName;
  tracking: string;
  method: string;
  shipDate: string;
  eta: string;
  etaSort: string;
  status: ShipmentStatus;
  store: string;
  weightKg?: number;
  labelGenerated?: boolean;
  events: ShipmentTrackingEvent[];
}

export interface ShippingProviderProfile {
  id: string;
  name: ShippingProviderName;
  serviceSubtitle: string;
  shipments30d: number;
  lastSync: string;
  status: 'Connected' | 'Action Needed';
  autoCreateLabels: boolean;
  webhookActive: boolean;
}

export interface EligibleOrderForShipment {
  orderId: string;
  customer: string;
  email: string;
  dest: string;
  store: string;
  summary: string;
}

// Marketing Types
export type MarketingTabKey =
  | 'overview'
  | 'campaigns'
  | 'coupons'
  | 'promotions'
  | 'performance';

export type MarketingPreviewState =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'permission';

export type CampaignStatus =
  | 'Active'
  | 'Scheduled'
  | 'Draft'
  | 'Paused'
  | 'Completed';

export type CampaignType =
  | 'Discount Campaign'
  | 'Seasonal Promotion'
  | 'Customer Retention'
  | 'Free Shipping';

export type CampaignAudience =
  | 'All Customers'
  | 'Returning Customers'
  | 'New Customers'
  | 'High-Value Customers';

export interface MarketingCampaign {
  id: string;
  name: string;
  type: CampaignType;
  audience: CampaignAudience;
  start: string;
  end: string;
  usage: string;
  status: CampaignStatus;
  store?: string;
}

export type CouponDiscountType = 'Percentage' | 'Fixed Amount';

export type CouponStatus = 'Active' | 'Expired' | 'Disabled';

export interface MarketingCoupon {
  code: string;
  type: CouponDiscountType;
  value: string;
  usage: string;
  expiry: string;
  status: CouponStatus;
}

export type PromotionStatus = 'Active' | 'Paused' | 'Scheduled' | 'Ended';

export interface MarketingPromotion {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: PromotionStatus;
}

export type AiGoalKey = 'retention' | 'acquisition' | 'clearance';

export interface AiCampaignDraft {
  title: string;
  copy: string;
  suggestedType: CampaignType;
  suggestedAudience: CampaignAudience;
  bannerBadge: string;
  bannerCta: string;
}

export interface MarketingChannelSetting {
  id: string;
  name: string;
  subtitle: string;
  badgeText: string;
  enabled: boolean;
}

export interface MarketingPerformanceItem {
  id: string;
  name: string;
  revenue: string;
  conversion: string;
}

// AI Commerce Assistant Types
export type AiAssistantStateMode =
  | 'active'
  | 'welcome'
  | 'thinking'
  | 'empty-history'
  | 'error'
  | 'restricted';

export type AiContentTone = 'clean' | 'warm' | 'concise';
export type AiResponseLanguage = 'English' | 'Arabic' | 'French';
export type AiResponseStyle = 'executive' | 'detailed' | 'operational';
export type AiFeedbackRating = 'up' | 'down' | null;

export interface AiLowStockRow {
  sku: string;
  productName: string;
  onHand: number;
  dailyRate: string;
  daysLeft: string;
  severity: 'error' | 'warning';
  reorderUnits: string;
}

export interface AiInlineMetric {
  label: string;
  value: string;
  badgeText: string;
  badgeTone: 'success' | 'warning' | 'accent';
}

export interface AiProposedAction {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetStoreLabel: string;
  summaryText: string;
  confirmed: boolean;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sourceLabel?: string;
  periodLabel?: string;
  metrics?: AiInlineMetric[];
  tableRows?: AiLowStockRow[];
  proposedAction?: AiProposedAction;
  showInventoryLink?: boolean;
  feedback?: AiFeedbackRating;
  insightTitle?: string;
  insightSummary?: string;
}

export interface AiConversationThread {
  id: string;
  title: string;
  preview: string;
  updated: string;
  metaLabel: string;
  messages: AiChatMessage[];
}

export interface AiDataSourceItem {
  id: string;
  name: string;
  statusLabel: 'Connected' | 'Available' | 'Unavailable' | 'Access Restricted';
  tone: 'success' | 'accent' | 'neutral' | 'warning';
}

export interface AiRecentInsight {
  id: string;
  title: string;
  summary: string;
}

export interface AiWelcomeCard {
  id: string;
  category: string;
  title: string;
  description: string;
  icon: string;
  iconColorClass: string;
  prompt?: string;
  opensContentGenerator?: boolean;
}

export interface AiAssistantPreferences {
  language: AiResponseLanguage;
  style: AiResponseStyle;
  requireConfirmation: boolean;
}

export interface AiStoreContextStats {
  label: string;
  currency: string;
  activeSkus: string;
  orders30d: string;
  netRevenue30d: string;
  revenueDelta: string;
  aov: string;
  aovDelta: string;
  atRiskSkusCount: number;
}

// Analytics & Reports Types
export type AnalyticsTabKey =
  | 'overview'
  | 'sales'
  | 'products'
  | 'customers'
  | 'inventory'
  | 'marketing'
  | 'payments'
  | 'shipping'
  | 'reports';

export type AnalyticsPreviewState =
  | 'live'
  | 'loading'
  | 'partial'
  | 'empty'
  | 'error'
  | 'restricted';

export type AnalyticsGranularity = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type AnalyticsDateRangeOption =
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | 'this-month'
  | 'last-month'
  | 'custom';

export type AnalyticsReportType =
  | 'Sales Report'
  | 'Product Performance Report'
  | 'Customer Report'
  | 'Inventory Report'
  | 'Payment Report'
  | 'Shipping Report'
  | 'Marketing Report';

export interface AnalyticsKpiMetric {
  id: 'revenue' | 'orders' | 'aov' | 'conversion' | 'customers' | 'profit';
  title: string;
  icon: string;
  value: string;
  deltaBadge: string;
  deltaPositive: boolean;
  compareText: string;
  tooltip: string;
  sparklinePoints: string;
  sparklineColor: string;
}

export interface AnalyticsChartSeries {
  granularity: AnalyticsGranularity;
  currentTotalLabel: string;
  previousTotalLabel: string;
  yAxisLabels: [string, string, string, string, string];
  xAxisLabels: [string, string, string, string];
  currentPoints: string;
  areaPolygonPoints: string;
  previousPoints: string;
  highlightDots: Array<{ cx: number; cy: number; label: string; value: string; dark?: boolean }>;
}

export interface AnalyticsStoreShare {
  storeId: Exclude<DashboardStoreId, 'all'>;
  name: string;
  revenueValue: number;
  revenueLabel: string;
  shareLabel: string;
  widthPercent: number;
  barColorClass: string;
}

export interface AnalyticsCategoryShare {
  name: string;
  revenueLabel: string;
  sharePercent: number;
  barColorClass: string;
}

export interface AnalyticsProductRankRow {
  sku: string;
  name: string;
  category: string;
  icon: string;
  iconBgClass: string;
  unitsSold: number;
  revenue: string;
  conversionRate: string;
  returnRate: string;
  tier: 'Top Seller' | 'Steady' | 'Low Performer';
  storeId: Exclude<DashboardStoreId, 'all'>;
}

export interface AnalyticsSnapshot {
  storeLabel: string;
  periodDateLabel: string;
  rangeLabel: string;
  kpis: AnalyticsKpiMetric[];
  orderLifecycle: {
    completed: string;
    completedRate: string;
    pending: string;
    cancelled: string;
    cancelledRate: string;
    refunded: string;
    refundedVolume: string;
  };
  storeBreakdown: AnalyticsStoreShare[];
  categoryBreakdown: AnalyticsCategoryShare[];
  channelBreakdown: Array<{
    title: string;
    value: string;
    subtitle: string;
  }>;
  customerStats: Array<{
    label: string;
    value: string;
    caption: string;
    valueClass?: string;
    captionClass?: string;
  }>;
  inventoryStats: Array<{
    label: string;
    value: string;
    caption: string;
    valueClass?: string;
    captionClass?: string;
  }>;
  marketingStats: Array<{
    label: string;
    value: string;
    badge: string;
    badgeTone: 'success' | 'accent';
  }>;
  paymentStats: Array<{
    label: string;
    value: string;
    valueClass?: string;
  }>;
  shippingStats: Array<{
    label: string;
    value: string;
    valueClass?: string;
  }>;
}

export interface SavedReportConfig {
  id: string;
  reportType: AnalyticsReportType;
  rangeLabel: string;
  storeScope: string;
  savedAt: string;
}

// Notifications & Workspace Settings Types
export type NotificationCategory = 'inventory' | 'orders' | 'payments' | 'system';
export type NotificationSeverity = 'info' | 'warning' | 'critical' | 'success';
export type NotificationFilterTab = 'all' | 'unread' | NotificationCategory;

export interface WorkspaceNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  storeName: string;
  timestamp: string;
  read: boolean;
  archived: boolean;
  actionLabel?: string;
  actionHash?: string;
}

export interface NotificationChannelPreference {
  id: string;
  label: string;
  description: string;
  inApp: boolean;
  email: boolean;
  webhook: boolean;
}

export type SettingsTabKey =
  | 'general'
  | 'stores'
  | 'account'
  | 'security'
  | 'notifications'
  | 'integrations'
  | 'billing'
  | 'preferences'
  | 'data'
  | 'team';

export type SettingsPreviewState = 'live' | 'loading' | 'restricted' | 'error';

export interface WorkspaceGeneralSettings {
  workspaceName: string;
  legalEntity: string;
  supportEmail: string;
  phone?: string;
  website?: string;
  description?: string;
  logoInitials?: string;
  logoDataUrl?: string | null;
  defaultCurrency: string;
  timezone: string;
  autoLowStockAlerts: boolean;
  requireAiApproval: boolean;
}

export interface StoreOperationalConfig {
  storeId: string;
  storeName: string;
  domain: string;
  currency?: string;
  defaultOrderStatus?: 'Pending Fulfillment' | 'Confirmed' | 'Processing';
  taxRegion: string;
  fulfillmentHub: string;
  checkoutActive: boolean;
  autoTaxCalculation: boolean;
  autoInventoryTracking?: boolean;
  tlsVerified: boolean;
}

export interface WorkspaceAccountProfile {
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
}

export interface WorkspaceActiveSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface WorkspaceIntegrationItem {
  id: string;
  name: string;
  description: string;
  category: 'Payments' | 'Shipping' | 'Analytics';
  status: 'Connected' | 'Action Needed';
  lastSynced: string;
  environment: 'Production' | 'Sandbox';
}

export interface WorkspaceAppPreferences {
  appearance: 'Light Mode (MATJARIX Warm White)' | 'Dark Mode' | 'System Default';
  tableDensity: 'Comfortable' | 'Compact';
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
  reducedMotion: boolean;
}

export interface WorkspaceExportEntry {
  id: string;
  format: 'JSON' | 'CSV';
  filename: string;
  createdAt: string;
  scope: string;
}

export type TeamMemberRole =
  | 'Owner'
  | 'Operations Manager'
  | 'Catalog Editor'
  | 'Support Analyst';

export interface WorkspaceTeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  status: 'Active' | 'Pending Invite';
  lastActive: string;
}

export interface BillingInvoiceRecord {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: 'Paid' | 'Pending';
}

// User & Role Management (RBAC) Types
export type RbacRoleName =
  | 'Store Owner'
  | 'Store Administrator'
  | 'Store Manager'
  | 'Product Manager'
  | 'Inventory Manager'
  | 'Order Manager'
  | 'Marketing Manager'
  | 'Analyst'
  | string;

export type RbacMemberStatus = 'Active' | 'Pending' | 'Inactive';

export type RbacMainTab = 'members' | 'roles' | 'audit';

export type RbacPreviewState = 'live' | 'loading' | 'empty' | 'unauthorized' | 'error';

export type RbacPermissionAction = 'view' | 'edit' | 'approve' | 'delete';

export interface RbacModulePermission {
  moduleId: string;
  moduleName: string;
  view: boolean;
  edit: boolean;
  approve: boolean;
  delete: boolean;
}

export interface RbacRoleDefinition {
  id: string;
  name: string;
  kind: 'System Role' | 'Custom Role';
  description: string;
  permissions: RbacModulePermission[];
}

export interface RbacTeamMember {
  id: string;
  initials: string;
  name: string;
  email: string;
  role: RbacRoleName;
  stores: string;
  status: RbacMemberStatus;
  lastActive: string;
  dateAdded: string;
  permissionSummary: string;
}

export interface RbacAuditEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

