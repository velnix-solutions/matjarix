import React, { useEffect, useState } from 'react';
import type {
  AiCampaignDraft,
  CampaignAudience,
  CampaignType,
  CouponDiscountType,
  MarketingChannelSetting,
  MarketingCoupon,
  MarketingPromotion,
  PromotionStatus,
} from '../../types';
import {
  type CampaignDraftInput,
  type CouponDraftInput,
  validateCampaignDraft,
  validateCouponDraft,
} from '../../utils/marketingLogic';

interface CreateCampaignModalProps {
  open: boolean;
  initialDraft: AiCampaignDraft | null;
  onClose: () => void;
  onSaveCampaign: (input: CampaignDraftInput, mode: 'publish' | 'draft') => void;
}

export const CreateCampaignModal: React.FC<CreateCampaignModalProps> = ({
  open,
  initialDraft,
  onClose,
  onSaveCampaign,
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<CampaignType>('Discount Campaign');
  const [audience, setAudience] = useState<CampaignAudience>('All Customers');
  const [startDate, setStartDate] = useState('2026-04-01');
  const [endDate, setEndDate] = useState('2026-04-15');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initialDraft?.title ?? '');
    setType(initialDraft?.suggestedType ?? 'Discount Campaign');
    setAudience(initialDraft?.suggestedAudience ?? 'All Customers');
    setStartDate('2026-04-01');
    setEndDate('2026-04-15');
    setErrorMsg(null);
  }, [open, initialDraft]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const submitWithMode = (mode: 'publish' | 'draft') => {
    const payload: CampaignDraftInput = {
      name,
      type,
      audience,
      startDate,
      endDate,
    };
    const err = validateCampaignDraft(payload, mode);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    onSaveCampaign(payload, mode);
  };

  return (
    <div
      id="campaign-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-modal-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 max-h-screen overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <h2 id="campaign-modal-title" className="font-title text-title-lg text-dark-navy">
            Create Campaign
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 font-label text-label-sm">
          <span className="px-2 py-1 rounded bg-accent text-on-accent">1. Info</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">2. Offer</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">3. Audience</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">4. Schedule</span>
        </div>

        <form
          id="campaign-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitWithMode('publish');
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="cf-name" className="font-label text-label-sm text-dark-navy">
              Campaign Name
            </label>
            <input
              id="cf-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. Spring Audio Bundle"
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cf-type" className="font-label text-label-sm text-dark-navy">
                Campaign Type
              </label>
              <select
                id="cf-type"
                value={type}
                onChange={(e) => setType(e.target.value as CampaignType)}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              >
                <option value="Discount Campaign">Discount Campaign</option>
                <option value="Seasonal Promotion">Seasonal Promotion</option>
                <option value="Customer Retention">Customer Retention</option>
                <option value="Free Shipping">Free Shipping</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cf-audience" className="font-label text-label-sm text-dark-navy">
                Target Audience
              </label>
              <select
                id="cf-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value as CampaignAudience)}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              >
                <option value="All Customers">All Customers</option>
                <option value="Returning Customers">Returning Customers</option>
                <option value="New Customers">New Customers</option>
                <option value="High-Value Customers">High-Value Customers</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cf-start" className="font-label text-label-sm text-dark-navy">
                Start Date
              </label>
              <input
                id="cf-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cf-end" className="font-label text-label-sm text-dark-navy">
                End Date
              </label>
              <input
                id="cf-end"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {errorMsg && (
            <p
              id="cf-error"
              role="alert"
              className="px-3 py-2 rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              id="cf-save-draft-btn"
              type="button"
              onClick={() => submitWithMode('draft')}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              id="cf-publish-btn"
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Publish Campaign
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CreateCouponModalProps {
  open: boolean;
  existingCoupons: MarketingCoupon[];
  onClose: () => void;
  onCreateCoupon: (input: CouponDraftInput) => void;
}

export const CreateCouponModal: React.FC<CreateCouponModalProps> = ({
  open,
  existingCoupons,
  onClose,
  onCreateCoupon,
}) => {
  const [code, setCode] = useState('');
  const [type, setType] = useState<CouponDiscountType>('Percentage');
  const [value, setValue] = useState('15');
  const [usageLimit, setUsageLimit] = useState('250');
  const [expiryDate, setExpiryDate] = useState('2026-04-30');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCode('');
    setType('Percentage');
    setValue('15');
    setUsageLimit('250');
    setExpiryDate('2026-04-30');
    setErrorMsg(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CouponDraftInput = {
      code,
      type,
      value: Number(value),
      usageLimit: Number(usageLimit),
      expiryDate,
    };
    const err = validateCouponDraft(payload, existingCoupons);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    onCreateCoupon(payload);
  };

  return (
    <div
      id="coupon-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-modal-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="coupon-modal-title" className="font-title text-title-lg text-dark-navy">
            Create Coupon
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form id="coupon-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="cp-code" className="font-label text-label-sm text-dark-navy">
              Coupon Code
            </label>
            <input
              id="cp-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="SPRING15"
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-mono text-body-sm uppercase focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-type" className="font-label text-label-sm text-dark-navy">
                Discount Type
              </label>
              <select
                id="cp-type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value as CouponDiscountType);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              >
                <option value="Percentage">Percentage (%)</option>
                <option value="Fixed Amount">Fixed Amount ($)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-val" className="font-label text-label-sm text-dark-navy">
                Discount Value
              </label>
              <input
                id="cp-val"
                type="number"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-limit" className="font-label text-label-sm text-dark-navy">
                Usage Limit
              </label>
              <input
                id="cp-limit"
                type="number"
                value={usageLimit}
                onChange={(e) => {
                  setUsageLimit(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-expiry" className="font-label text-label-sm text-dark-navy">
                Expiry Date
              </label>
              <input
                id="cp-expiry"
                type="date"
                value={expiryDate}
                onChange={(e) => {
                  setExpiryDate(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {errorMsg && (
            <p
              id="cp-error"
              role="alert"
              className="px-3 py-2 rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="cp-submit-btn"
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Create Coupon
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditPromotionModalProps {
  promotion: MarketingPromotion | null;
  onClose: () => void;
  onSave: (updated: MarketingPromotion) => void;
}

export const EditPromotionModal: React.FC<EditPromotionModalProps> = ({
  promotion,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<PromotionStatus>('Active');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!promotion) return;
    setTitle(promotion.title);
    setSubtitle(promotion.subtitle);
    setDescription(promotion.description);
    setStatus(promotion.status);
    setErrorMsg(null);
  }, [promotion]);

  useEffect(() => {
    if (!promotion) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [promotion, onClose]);

  if (!promotion) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Promotion title is required.');
      return;
    }
    onSave({
      ...promotion,
      title: title.trim(),
      subtitle: subtitle.trim() || promotion.subtitle,
      description: description.trim() || promotion.description,
      status,
    });
  };

  return (
    <div
      id="edit-promotion-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-promo-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="edit-promo-title" className="font-title text-title-lg text-dark-navy">
            Edit Promotion
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="ep-title" className="font-label text-label-sm text-dark-navy">
              Promotion Title
            </label>
            <input
              id="ep-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="ep-subtitle" className="font-label text-label-sm text-dark-navy">
              Offer Summary
            </label>
            <input
              id="ep-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="ep-desc" className="font-label text-label-sm text-dark-navy">
              Scope &amp; Schedule
            </label>
            <input
              id="ep-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="ep-status" className="font-label text-label-sm text-dark-navy">
              Status
            </label>
            <select
              id="ep-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PromotionStatus)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            >
              <option value="Active">Active</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Paused">Paused</option>
              <option value="Ended">Ended</option>
            </select>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="px-3 py-2 rounded bg-error-container text-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="ep-save-btn"
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface MarketingChannelSettingsModalProps {
  open: boolean;
  channels: MarketingChannelSetting[];
  onClose: () => void;
  onSaveChannels: (updated: MarketingChannelSetting[]) => void;
}

export const MarketingChannelSettingsModal: React.FC<MarketingChannelSettingsModalProps> = ({
  open,
  channels,
  onClose,
  onSaveChannels,
}) => {
  const [draft, setDraft] = useState<MarketingChannelSetting[]>(channels);

  useEffect(() => {
    if (open) setDraft(channels);
  }, [open, channels]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="marketing-channel-settings-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="channel-settings-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="channel-settings-title" className="font-title text-title-lg text-dark-navy">
              Marketing Channels
            </h2>
            <p className="font-body text-body-sm text-secondary-text">
              Configure connected marketing sync &amp; attribution channels.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {draft.map((channel) => (
            <label
              key={channel.id}
              className="flex items-center justify-between gap-3 p-3 rounded border border-border bg-background cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-label text-label-md text-dark-navy">{channel.name}</p>
                <p className="font-body text-body-sm text-secondary-text">{channel.subtitle}</p>
              </div>
              <input
                type="checkbox"
                checked={channel.enabled}
                onChange={(e) => {
                  const nextChecked = e.target.checked;
                  setDraft((prev) =>
                    prev.map((item) =>
                      item.id === channel.id
                        ? {
                            ...item,
                            enabled: nextChecked,
                            badgeText: nextChecked
                              ? item.id === 'chn-storefront'
                                ? 'Built-in'
                                : item.id === 'chn-analytics'
                                  ? 'Active'
                                  : 'Connected'
                              : 'Paused',
                          }
                        : item,
                    ),
                  );
                }}
                className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="save-channel-settings-btn"
            type="button"
            onClick={() => onSaveChannels(draft)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
