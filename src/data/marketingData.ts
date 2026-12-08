import type {
  AiCampaignDraft,
  MarketingCampaign,
  MarketingChannelSetting,
  MarketingCoupon,
  MarketingPerformanceItem,
  MarketingPromotion,
} from '../types';

export const INITIAL_MARKETING_CAMPAIGNS: MarketingCampaign[] = [
  {
    id: 'CMP-101',
    name: 'Spring Tech Essentials',
    type: 'Seasonal Promotion',
    audience: 'All Customers',
    start: 'Mar 29, 2026',
    end: 'Apr 15, 2026',
    usage: '112 uses',
    status: 'Active',
    store: 'EU Direct',
  },
  {
    id: 'CMP-102',
    name: 'EU Free Shipping $120+',
    type: 'Free Shipping',
    audience: 'All Customers',
    start: 'Mar 15, 2026',
    end: 'Apr 30, 2026',
    usage: '64 uses',
    status: 'Active',
    store: 'EU Direct',
  },
  {
    id: 'CMP-103',
    name: 'Returning VIP Offer',
    type: 'Customer Retention',
    audience: 'High-Value Customers',
    start: 'Mar 20, 2026',
    end: 'Apr 10, 2026',
    usage: '38 uses',
    status: 'Active',
    store: 'Northside Flagship',
  },
  {
    id: 'CMP-104',
    name: 'Workspace Bundle Launch',
    type: 'Discount Campaign',
    audience: 'Returning Customers',
    start: 'Apr 5, 2026',
    end: 'Apr 25, 2026',
    usage: '0 uses',
    status: 'Scheduled',
    store: 'Northside Flagship',
  },
  {
    id: 'CMP-105',
    name: 'Q1 Clearance Draft',
    type: 'Seasonal Promotion',
    audience: 'All Customers',
    start: '—',
    end: '—',
    usage: '0 uses',
    status: 'Draft',
    store: 'GCC Online Store',
  },
];

export const INITIAL_MARKETING_COUPONS: MarketingCoupon[] = [
  {
    code: 'SPRING15',
    type: 'Percentage',
    value: '15%',
    usage: '112 / 500',
    expiry: 'Apr 15, 2026',
    status: 'Active',
  },
  {
    code: 'VIP25',
    type: 'Fixed Amount',
    value: '$25.00',
    usage: '38 / 100',
    expiry: 'Apr 10, 2026',
    status: 'Active',
  },
  {
    code: 'WELCOME10',
    type: 'Percentage',
    value: '10%',
    usage: '64 / 1000',
    expiry: 'Jun 30, 2026',
    status: 'Active',
  },
  {
    code: 'WINTER20',
    type: 'Percentage',
    value: '20%',
    usage: '185 / 200',
    expiry: 'Feb 28, 2026',
    status: 'Expired',
  },
];

export const INITIAL_MARKETING_PROMOTIONS: MarketingPromotion[] = [
  {
    id: 'PRM-201',
    title: 'Spring Audio Sale',
    subtitle: 'Product Discount · 15% Off',
    description: 'Applies to AeroPulse & Nomad accessories · Ends Apr 15, 2026',
    status: 'Active',
  },
  {
    id: 'PRM-202',
    title: 'EU Free Shipping',
    subtitle: 'Free Shipping · Orders $120+',
    description: 'Applies to EU Direct storefront · Ongoing',
    status: 'Active',
  },
  {
    id: 'PRM-203',
    title: 'Workspace Bundle',
    subtitle: 'Bundle Discount · Save $35',
    description: 'Starts Apr 5, 2026 · Northside Flagship',
    status: 'Scheduled',
  },
];

export const INITIAL_MARKETING_CHANNELS: MarketingChannelSetting[] = [
  {
    id: 'chn-storefront',
    name: 'Storefront Promotions',
    subtitle: 'Banners & checkout coupons',
    badgeText: 'Built-in',
    enabled: true,
  },
  {
    id: 'chn-email',
    name: 'Email Campaigns',
    subtitle: 'Transactional & segment sends',
    badgeText: 'Connected',
    enabled: true,
  },
  {
    id: 'chn-analytics',
    name: 'Analytics Attribution',
    subtitle: '30-day UTM & coupon tracking',
    badgeText: 'Active',
    enabled: true,
  },
];

export const INITIAL_AI_CAMPAIGN_DRAFT: AiCampaignDraft = {
  title: 'Spring Audio Bundle — 15% Off Orders $150+',
  copy: 'Target returning customers with 15% off AeroPulse & Nomad accessories when order subtotal reaches $150.',
  suggestedType: 'Customer Retention',
  suggestedAudience: 'Returning Customers',
  bannerBadge: '15% OFF',
  bannerCta: 'Shop Spring Offer',
};

export const INITIAL_STOREFRONT_BANNER = {
  badge: '15% OFF',
  validity: 'Valid Mar 29 – Apr 15',
  title: 'Spring Tech Essentials',
  description: 'Save 15% on orders over $150 across EU Direct and Northside Flagship.',
  ctaLabel: 'Shop Spring Offer',
  isPublished: false,
};

export const TOP_PERFORMING_CAMPAIGNS: MarketingPerformanceItem[] = [
  {
    id: 'perf-1',
    name: 'Spring Tech Essentials',
    revenue: '$6,420',
    conversion: '4.2% conv.',
  },
  {
    id: 'perf-2',
    name: 'EU Free Shipping $120+',
    revenue: '$4,890',
    conversion: '3.9% conv.',
  },
  {
    id: 'perf-3',
    name: 'Returning VIP Offer',
    revenue: '$3,310',
    conversion: '5.1% conv.',
  },
];

export const MARKETING_BASELINE_METRICS = {
  activeBaselineCount: 4,
  seedActiveCount: 3, // active campaigns in INITIAL_MARKETING_CAMPAIGNS
  totalBaselineCount: 18,
  seedTotalCount: 5, // rows in INITIAL_MARKETING_CAMPAIGNS
  couponRedemptions: 214,
  marketingRevenueFormatted: '$14,620',
  conversionRateFormatted: '3.8%',
  redemptionRateFormatted: '18.6%',
  totalDiscountsFormatted: '$2,180.00',
};
