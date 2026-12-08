import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  INITIAL_MARKETING_CAMPAIGNS,
  INITIAL_MARKETING_COUPONS,
} from '../data/marketingData';
import {
  computeBannerPreviewFromCampaign,
  computeLiveMarketingMetrics,
  createCampaignRecord,
  createCouponRecord,
  filterCampaigns,
  generateAiCampaignIdea,
  generateCampaignsCsv,
  generateCouponsCsv,
  getMarketingStatusBadgeClass,
  validateCampaignDraft,
  validateCouponDraft,
} from './marketingLogic';

describe('marketingLogic', () => {
  it('filters campaigns by search query, status, type, and store', () => {
    const bySearch = filterCampaigns(INITIAL_MARKETING_CAMPAIGNS, {
      search: 'VIP',
      status: 'all',
      type: 'all',
    });
    assert.equal(bySearch.length, 1);
    assert.equal(bySearch[0].id, 'CMP-103');

    const byStatus = filterCampaigns(INITIAL_MARKETING_CAMPAIGNS, {
      search: '',
      status: 'Active',
      type: 'all',
    });
    assert.equal(byStatus.length, 3);

    const byTypeAndStore = filterCampaigns(INITIAL_MARKETING_CAMPAIGNS, {
      search: '',
      status: 'all',
      type: 'Seasonal Promotion',
      store: 'EU Direct',
    });
    assert.equal(byTypeAndStore.length, 1);
    assert.equal(byTypeAndStore[0].name, 'Spring Tech Essentials');
  });

  it('computes live KPI counts from baseline when campaigns or coupons change', () => {
    const initialMetrics = computeLiveMarketingMetrics(
      INITIAL_MARKETING_CAMPAIGNS,
      INITIAL_MARKETING_COUPONS,
    );
    assert.equal(initialMetrics.activeCampaignsCount, 4);
    assert.equal(initialMetrics.totalCampaignsCount, 18);
    assert.equal(initialMetrics.activeCouponsCount, 3);

    const newCamp = createCampaignRecord(
      {
        name: 'Flash Weekend Deal',
        type: 'Discount Campaign',
        audience: 'All Customers',
        startDate: '2026-04-01',
        endDate: '2026-04-04',
      },
      'publish',
      INITIAL_MARKETING_CAMPAIGNS.length,
    );
    const updatedMetrics = computeLiveMarketingMetrics(
      [newCamp, ...INITIAL_MARKETING_CAMPAIGNS],
      INITIAL_MARKETING_COUPONS,
    );
    assert.equal(updatedMetrics.activeCampaignsCount, 5);
    assert.equal(updatedMetrics.totalCampaignsCount, 19);
  });

  it('generates goal-tailored AI campaign drafts incorporating custom objectives', () => {
    const acq = generateAiCampaignIdea('acquisition', 'Wireless Earbuds');
    assert.equal(acq.suggestedType, 'Discount Campaign');
    assert.equal(acq.suggestedAudience, 'New Customers');
    assert.match(acq.title, /Wireless Earbuds/);
    assert.match(acq.copy, /Wireless Earbuds/);

    const clearance = generateAiCampaignIdea('clearance');
    assert.equal(clearance.suggestedType, 'Seasonal Promotion');
    assert.equal(clearance.bannerBadge, '20% OFF');
  });

  it('validates campaign and coupon forms accurately', () => {
    assert.ok(
      validateCampaignDraft(
        {
          name: '   ',
          type: 'Discount Campaign',
          audience: 'All Customers',
          startDate: '2026-04-01',
          endDate: '2026-04-15',
        },
        'publish',
      ),
    );
    assert.equal(
      validateCampaignDraft(
        {
          name: '',
          type: 'Discount Campaign',
          audience: 'All Customers',
          startDate: '2026-04-01',
          endDate: '2026-04-15',
        },
        'draft',
      ),
      null,
    );
    assert.ok(
      validateCampaignDraft(
        {
          name: 'Bad Dates',
          type: 'Discount Campaign',
          audience: 'All Customers',
          startDate: '2026-04-20',
          endDate: '2026-04-10',
        },
        'publish',
      ),
    );

    assert.ok(
      validateCouponDraft(
        {
          code: 'SPRING15',
          type: 'Percentage',
          value: 15,
          usageLimit: 100,
          expiryDate: '2026-04-30',
        },
        INITIAL_MARKETING_COUPONS,
      ),
    );
    assert.ok(
      validateCouponDraft(
        {
          code: 'NEW120',
          type: 'Percentage',
          value: 120,
          usageLimit: 50,
          expiryDate: '2026-04-30',
        },
        INITIAL_MARKETING_COUPONS,
      ),
    );
    assert.equal(
      validateCouponDraft(
        {
          code: 'SAVE20',
          type: 'Percentage',
          value: 20,
          usageLimit: 250,
          expiryDate: '2026-05-01',
        },
        INITIAL_MARKETING_COUPONS,
      ),
      null,
    );
  });

  it('creates normalized coupon and campaign records and updates banner preview', () => {
    const coupon = createCouponRecord({
      code: ' save20 ',
      type: 'Fixed Amount',
      value: 20,
      usageLimit: 150,
      expiryDate: '2026-05-15',
    });
    assert.equal(coupon.code, 'SAVE20');
    assert.equal(coupon.value, '$20.00');
    assert.equal(coupon.usage, '0 / 150');
    assert.equal(coupon.status, 'Active');

    const camp = createCampaignRecord(
      {
        name: 'Summer Launch',
        type: 'Free Shipping',
        audience: 'New Customers',
        startDate: '2026-05-01',
        endDate: '2026-05-31',
      },
      'publish',
      INITIAL_MARKETING_CAMPAIGNS.length,
      'GCC Online Store',
    );
    const preview = computeBannerPreviewFromCampaign(camp);
    assert.equal(preview.badge, 'FREE SHIPPING');
    assert.equal(preview.isPublished, true);
    assert.match(preview.description, /GCC Online Store/);
  });

  it('returns semantic badge classes and escapes CSV exports properly', () => {
    assert.match(getMarketingStatusBadgeClass('Active'), /bg-success-container/);
    assert.match(getMarketingStatusBadgeClass('Paused'), /bg-warning-container/);
    assert.match(getMarketingStatusBadgeClass('Expired'), /bg-error-container/);

    const campCsv = generateCampaignsCsv(INITIAL_MARKETING_CAMPAIGNS);
    assert.match(campCsv, /^Campaign ID,Campaign Name,/);
    assert.match(campCsv, /CMP-101,Spring Tech Essentials/);

    const couponCsv = generateCouponsCsv(INITIAL_MARKETING_COUPONS);
    assert.match(couponCsv, /^Coupon Code,Discount Type,/);
    assert.match(couponCsv, /SPRING15,Percentage,15%/);
  });
});
