import { MARKETING_BASELINE_METRICS } from '../data/marketingData';
import type {
  AiCampaignDraft,
  AiGoalKey,
  CampaignAudience,
  CampaignStatus,
  CampaignType,
  CouponDiscountType,
  CouponStatus,
  MarketingCampaign,
  MarketingCoupon,
  PromotionStatus,
} from '../types';

export interface CampaignFilterOptions {
  search: string;
  status: 'all' | CampaignStatus;
  type: 'all' | CampaignType;
  store?: string;
}

export interface CampaignDraftInput {
  name: string;
  type: CampaignType;
  audience: CampaignAudience;
  startDate: string;
  endDate: string;
}

export interface CouponDraftInput {
  code: string;
  type: CouponDiscountType;
  value: number;
  usageLimit: number;
  expiryDate: string;
}

export interface BannerPreviewState {
  badge: string;
  validity: string;
  title: string;
  description: string;
  ctaLabel: string;
  isPublished: boolean;
}

export function getMarketingStatusBadgeClass(
  status: CampaignStatus | CouponStatus | PromotionStatus,
): string {
  if (status === 'Active') {
    return 'bg-success-container text-on-success-container';
  }
  if (status === 'Scheduled' || status === 'Paused') {
    return 'bg-warning-container text-on-warning-container';
  }
  if (status === 'Expired' || status === 'Ended' || status === 'Disabled') {
    return 'bg-error-container text-on-error-container';
  }
  return 'bg-background border border-border text-slate-warm';
}

export function filterCampaigns(
  campaigns: MarketingCampaign[],
  filters: CampaignFilterOptions,
): MarketingCampaign[] {
  const query = filters.search.trim().toLowerCase();
  return campaigns.filter((campaign) => {
    if (query) {
      const hay = `${campaign.id} ${campaign.name} ${campaign.type} ${campaign.audience}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (filters.status !== 'all' && campaign.status !== filters.status) {
      return false;
    }
    if (filters.type !== 'all' && campaign.type !== filters.type) {
      return false;
    }
    if (filters.store && filters.store !== 'all' && campaign.store !== filters.store) {
      return false;
    }
    return true;
  });
}

export function computeLiveMarketingMetrics(
  campaigns: MarketingCampaign[],
  coupons: MarketingCoupon[],
) {
  const currentActive = campaigns.filter((c) => c.status === 'Active').length;
  const activeDelta = currentActive - MARKETING_BASELINE_METRICS.seedActiveCount;
  const totalDelta = campaigns.length - MARKETING_BASELINE_METRICS.seedTotalCount;

  const activeCampaignsCount = Math.max(
    0,
    MARKETING_BASELINE_METRICS.activeBaselineCount + activeDelta,
  );
  const totalCampaignsCount = Math.max(
    campaigns.length,
    MARKETING_BASELINE_METRICS.totalBaselineCount + totalDelta,
  );
  const activeCouponsCount = coupons.filter((c) => c.status === 'Active').length;

  return {
    activeCampaignsCount,
    totalCampaignsCount,
    activeCouponsCount,
    totalCouponsCount: coupons.length,
    couponRedemptions: MARKETING_BASELINE_METRICS.couponRedemptions,
    marketingRevenueFormatted: MARKETING_BASELINE_METRICS.marketingRevenueFormatted,
    conversionRateFormatted: MARKETING_BASELINE_METRICS.conversionRateFormatted,
  };
}

export function generateAiCampaignIdea(
  goal: AiGoalKey,
  customObjective?: string,
): AiCampaignDraft {
  const objective = customObjective?.trim();

  if (goal === 'acquisition') {
    return {
      title: objective
        ? `First Order Welcome: ${objective}`
        : 'First Order Welcome — $20 Off $100+',
      copy: objective
        ? `Offer new storefront visitors $20 off their first completed purchase focused on ${objective}.`
        : 'Offer new storefront visitors $20 off their first completed purchase over $100.',
      suggestedType: 'Discount Campaign',
      suggestedAudience: 'New Customers',
      bannerBadge: '$20 OFF',
      bannerCta: 'Claim Welcome Offer',
    };
  }

  if (goal === 'clearance') {
    return {
      title: objective
        ? `Q2 Refresh — 20% Off ${objective}`
        : 'Q2 Desk Tech Refresh — 20% Off',
      copy: objective
        ? `Highlight 20% seasonal savings on ${objective} while remaining stock lasts.`
        : 'Highlight 20% seasonal savings on selected workspace accessories while stock lasts.',
      suggestedType: 'Seasonal Promotion',
      suggestedAudience: 'All Customers',
      bannerBadge: '20% OFF',
      bannerCta: 'Shop Seasonal Sale',
    };
  }

  return {
    title: objective
      ? `Spring Retention Offer: ${objective}`
      : 'Spring Audio Bundle — 15% Off Orders $150+',
    copy: objective
      ? `Target returning customers with 15% off orders $150+ tailored to ${objective}.`
      : 'Target returning customers with 15% off AeroPulse & Nomad accessories when order subtotal reaches $150.',
    suggestedType: 'Customer Retention',
    suggestedAudience: 'Returning Customers',
    bannerBadge: '15% OFF',
    bannerCta: 'Shop Spring Offer',
  };
}

export function formatIsoDateLabel(isoDate: string): string {
  if (!isoDate || isoDate === '—') return '—';
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function validateCampaignDraft(
  input: CampaignDraftInput,
  mode: 'publish' | 'draft',
): string | null {
  if (mode === 'publish' && !input.name.trim()) {
    return 'Please enter a campaign name before publishing.';
  }
  if (input.startDate && input.endDate && input.endDate < input.startDate) {
    return 'End date must be on or after the start date.';
  }
  return null;
}

export function validateCouponDraft(
  input: CouponDraftInput,
  existingCoupons: MarketingCoupon[],
): string | null {
  const normalizedCode = input.code.trim().toUpperCase();
  if (!normalizedCode || normalizedCode.length < 3) {
    return 'Enter a coupon code of at least 3 characters (e.g., SPRING15).';
  }
  if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
    return 'Coupon code can only include letters, numbers, hyphens, or underscores.';
  }
  if (existingCoupons.some((c) => c.code.toUpperCase() === normalizedCode)) {
    return `Coupon code "${normalizedCode}" already exists.`;
  }
  if (!Number.isFinite(input.value) || input.value <= 0) {
    return 'Discount value must be greater than zero.';
  }
  if (input.type === 'Percentage' && input.value > 100) {
    return 'Percentage discount cannot exceed 100%.';
  }
  if (!Number.isFinite(input.usageLimit) || input.usageLimit < 1) {
    return 'Usage limit must be at least 1.';
  }
  if (!input.expiryDate) {
    return 'Please choose an expiry date for this coupon.';
  }
  return null;
}

export function createCampaignRecord(
  input: CampaignDraftInput,
  mode: 'publish' | 'draft',
  existingCount: number,
  defaultStore = 'Northside Flagship',
): MarketingCampaign {
  const idNum = 106 + existingCount;
  const cleanName = input.name.trim() || 'Untitled Campaign';
  return {
    id: `CMP-${idNum}`,
    name: cleanName,
    type: input.type,
    audience: input.audience,
    start: mode === 'draft' ? '—' : formatIsoDateLabel(input.startDate),
    end: mode === 'draft' ? '—' : formatIsoDateLabel(input.endDate),
    usage: '0 uses',
    status: mode === 'draft' ? 'Draft' : 'Active',
    store: defaultStore,
  };
}

export function createCouponRecord(input: CouponDraftInput): MarketingCoupon {
  const code = input.code.trim().toUpperCase();
  const value =
    input.type === 'Percentage'
      ? `${Number(input.value)}%`
      : `$${Number(input.value).toFixed(2)}`;
  return {
    code,
    type: input.type,
    value,
    usage: `0 / ${Math.round(input.usageLimit)}`,
    expiry: formatIsoDateLabel(input.expiryDate),
    status: 'Active',
  };
}

export function computeBannerPreviewFromCampaign(
  campaign: MarketingCampaign,
): BannerPreviewState {
  const badge =
    campaign.type === 'Free Shipping'
      ? 'FREE SHIPPING'
      : campaign.type === 'Customer Retention'
        ? 'VIP OFFER'
        : campaign.type === 'Discount Campaign'
          ? 'LIMITED OFFER'
          : '15% OFF';

  const validity =
    campaign.start !== '—' && campaign.end !== '—'
      ? `Valid ${campaign.start} – ${campaign.end}`
      : 'Schedule Pending';

  return {
    badge,
    validity,
    title: campaign.name,
    description: `${campaign.type} targeted at ${campaign.audience}${
      campaign.store ? ` across ${campaign.store}` : ''
    }.`,
    ctaLabel: campaign.status === 'Active' ? 'Shop Live Offer' : 'Preview Offer',
    isPublished: campaign.status === 'Active',
  };
}

function escapeCsvField(value: string): string {
  const s = String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

export function generateCampaignsCsv(campaigns: MarketingCampaign[]): string {
  const headers = [
    'Campaign ID',
    'Campaign Name',
    'Type',
    'Target Audience',
    'Start Date',
    'End Date',
    'Usage',
    'Status',
  ];
  const rows = campaigns.map((c) =>
    [c.id, c.name, c.type, c.audience, c.start, c.end, c.usage, c.status]
      .map(escapeCsvField)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}

export function generateCouponsCsv(coupons: MarketingCoupon[]): string {
  const headers = [
    'Coupon Code',
    'Discount Type',
    'Value',
    'Usage',
    'Expiry Date',
    'Status',
  ];
  const rows = coupons.map((c) =>
    [c.code, c.type, c.value, c.usage, c.expiry, c.status]
      .map(escapeCsvField)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}
