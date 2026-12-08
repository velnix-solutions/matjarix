import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_AI_CAMPAIGN_DRAFT,
  INITIAL_MARKETING_CAMPAIGNS,
  INITIAL_MARKETING_CHANNELS,
  INITIAL_MARKETING_COUPONS,
  INITIAL_MARKETING_PROMOTIONS,
  INITIAL_STOREFRONT_BANNER,
  MARKETING_BASELINE_METRICS,
  TOP_PERFORMING_CAMPAIGNS,
} from '../../data/marketingData';
import type {
  AiCampaignDraft,
  AiGoalKey,
  CampaignStatus,
  CampaignType,
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  MarketingCampaign,
  MarketingChannelSetting,
  MarketingCoupon,
  MarketingPreviewState,
  MarketingPromotion,
  MarketingTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';
import {
  type BannerPreviewState,
  type CampaignDraftInput,
  type CouponDraftInput,
  computeBannerPreviewFromCampaign,
  computeLiveMarketingMetrics,
  createCampaignRecord,
  createCouponRecord,
  filterCampaigns,
  generateAiCampaignIdea,
  generateCampaignsCsv,
  generateCouponsCsv,
  getMarketingStatusBadgeClass,
} from '../../utils/marketingLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  CreateCampaignModal,
  CreateCouponModal,
  EditPromotionModal,
  MarketingChannelSettingsModal,
} from './MarketingModals';

interface MarketingPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments: () => void;
  onNavigateShipping: () => void;
  onNavigateAiAssistant?: () => void;
  onNavigateAnalytics?: () => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

const TOPBAR_STORE_MAP: Record<DashboardStoreId, string> = {
  all: 'all',
  northside: 'Northside Flagship',
  gcc: 'GCC Online Store',
  eu: 'EU Direct',
};

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const MarketingPage: React.FC<MarketingPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateShipping,
  onNavigateAiAssistant,
  onNavigateAnalytics,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedTopStore, setSelectedTopStore] = useState<DashboardStoreId>('all');
  const [dateRange, setDateRange] = useState<DashboardDateRange>('30d');

  // Primary Domain State
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>(INITIAL_MARKETING_CAMPAIGNS);
  const [coupons, setCoupons] = useState<MarketingCoupon[]>(INITIAL_MARKETING_COUPONS);
  const [promotions, setPromotions] = useState<MarketingPromotion[]>(INITIAL_MARKETING_PROMOTIONS);
  const [channels, setChannels] = useState<MarketingChannelSetting[]>(INITIAL_MARKETING_CHANNELS);

  // Navigation, Filters & View State
  const [mainTab, setMainTab] = useState<MarketingTabKey>('overview');
  const [viewState, setViewState] = useState<MarketingPreviewState>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | CampaignType>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<Set<string>>(new Set());

  // AI Draft & Storefront Banner Preview State
  const [aiGoal, setAiGoal] = useState<AiGoalKey>('retention');
  const [aiObjective, setAiObjective] = useState('');
  const [aiDraft, setAiDraft] = useState<AiCampaignDraft>(INITIAL_AI_CAMPAIGN_DRAFT);
  const [bannerPreview, setBannerPreview] = useState<BannerPreviewState>(INITIAL_STOREFRONT_BANNER);

  // Overlays & Menus
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campaignPrefillDraft, setCampaignPrefillDraft] = useState<AiCampaignDraft | null>(null);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<MarketingPromotion | null>(null);
  const [channelSettingsOpen, setChannelSettingsOpen] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  const liveMetrics = useMemo(
    () => computeLiveMarketingMetrics(campaigns, coupons),
    [campaigns, coupons],
  );

  const filteredCampaigns = useMemo(
    () =>
      filterCampaigns(campaigns, {
        search: searchQuery,
        status: statusFilter,
        type: typeFilter,
        store: storeFilter,
      }),
    [campaigns, searchQuery, statusFilter, typeFilter, storeFilter],
  );

  const filteredCoupons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return coupons;
    return coupons.filter(
      (cp) => cp.code.toLowerCase().includes(q) || cp.type.toLowerCase().includes(q),
    );
  }, [coupons, searchQuery]);

  const activePromotionsCount = useMemo(
    () => promotions.filter((p) => p.status !== 'Ended').length,
    [promotions],
  );

  const allFilteredSelected =
    filteredCampaigns.length > 0 &&
    filteredCampaigns.every((c) => selectedCampaignIds.has(c.id));

  const toggleSelectAllCampaigns = (checked: boolean) => {
    if (checked) {
      setSelectedCampaignIds(new Set(filteredCampaigns.map((c) => c.id)));
    } else {
      setSelectedCampaignIds(new Set());
    }
  };

  const toggleCampaignRow = (id: string, checked: boolean) => {
    setSelectedCampaignIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleGenerateIdea = () => {
    const nextDraft = generateAiCampaignIdea(aiGoal, aiObjective);
    setAiDraft(nextDraft);
    showToast('Generated editable AI campaign suggestion');
  };

  const handleApplyDraftToCampaign = () => {
    setBannerPreview({
      badge: aiDraft.bannerBadge,
      validity: 'Draft Schedule',
      title: aiDraft.title,
      description: aiDraft.copy,
      ctaLabel: aiDraft.bannerCta,
      isPublished: false,
    });
    setCampaignPrefillDraft(aiDraft);
    setCampaignModalOpen(true);
  };

  const handleSaveCampaign = (input: CampaignDraftInput, mode: 'publish' | 'draft') => {
    const storeName =
      selectedTopStore === 'all' ? 'Northside Flagship' : TOPBAR_STORE_MAP[selectedTopStore];
    const created = createCampaignRecord(input, mode, campaigns.length, storeName);
    setCampaigns((prev) => [created, ...prev]);
    setBannerPreview(computeBannerPreviewFromCampaign(created));
    setCampaignModalOpen(false);
    setCampaignPrefillDraft(null);
    if (viewState !== 'default') setViewState('default');
    showToast(
      mode === 'draft'
        ? `Saved "${created.name}" as draft`
        : `Published campaign "${created.name}"`,
    );
  };

  const handleCreateCoupon = (input: CouponDraftInput) => {
    const created = createCouponRecord(input);
    setCoupons((prev) => [created, ...prev]);
    setCouponModalOpen(false);
    if (viewState !== 'default') setViewState('default');
    showToast(`Created coupon ${created.code}`);
  };

  const handleBulkPauseCampaigns = () => {
    const count = selectedCampaignIds.size;
    setCampaigns((prev) =>
      prev.map((c) => (selectedCampaignIds.has(c.id) ? { ...c, status: 'Paused' } : c)),
    );
    setSelectedCampaignIds(new Set());
    showToast(`Paused ${count} selected campaigns`);
  };

  const handleBulkExportCampaigns = () => {
    const selectedList = campaigns.filter((c) => selectedCampaignIds.has(c.id));
    const csv = generateCampaignsCsv(selectedList);
    triggerFileDownload(
      'matjarix-selected-campaigns.csv',
      csv,
      'text/csv;charset=utf-8;',
    );
    showToast(`Exported ${selectedList.length} selected campaigns`);
  };

  const handleExportAllCampaigns = () => {
    const csv = generateCampaignsCsv(campaigns);
    triggerFileDownload('matjarix-campaigns.csv', csv, 'text/csv;charset=utf-8;');
    setMoreMenuOpen(false);
    showToast('Exported campaigns (CSV)');
  };

  const handleExportAllCoupons = () => {
    const csv = generateCouponsCsv(coupons);
    triggerFileDownload('matjarix-coupons.csv', csv, 'text/csv;charset=utf-8;');
    setMoreMenuOpen(false);
    showToast('Exported coupons (CSV)');
  };

  const handleTogglePausePromotion = (promo: MarketingPromotion) => {
    const nextStatus = promo.status === 'Paused' ? 'Active' : 'Paused';
    setPromotions((prev) =>
      prev.map((p) => (p.id === promo.id ? { ...p, status: nextStatus } : p)),
    );
    showToast(
      nextStatus === 'Paused'
        ? `Paused promotion "${promo.title}"`
        : `Resumed promotion "${promo.title}"`,
    );
  };

  const handleEndPromotion = (promo: MarketingPromotion) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === promo.id ? { ...p, status: 'Ended' } : p)),
    );
    showToast(`Ended promotion "${promo.title}"`);
  };

  const handleSavePromotionEdit = (updated: MarketingPromotion) => {
    setPromotions((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditingPromotion(null);
    showToast(`Updated promotion "${updated.title}"`);
  };

  const handleCopyCouponCode = async (code: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts; toast still confirms action.
    }
    showToast(`Copied coupon code ${code}`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setGlobalSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setStoreFilter('all');
    setSelectedTopStore('all');
  };

  const renderWorkspaceStateBanner = () => {
    if (viewState === 'loading') {
      return (
        <div
          id="mkt-loading-panel"
          className="bg-surface border border-border rounded-md p-6 flex flex-col gap-3 animate-pulse"
        >
          <div className="h-5 w-48 bg-surface-subtle rounded" />
          <div className="h-10 w-full bg-surface-subtle rounded" />
          <div className="h-10 w-full bg-surface-subtle rounded" />
          <div className="h-10 w-5/6 bg-surface-subtle rounded" />
        </div>
      );
    }

    if (viewState === 'error') {
      return (
        <div
          id="mkt-error-panel"
          className="bg-surface border border-border rounded-md p-8 flex flex-col items-center justify-center text-center gap-4"
        >
          <span className="w-12 h-12 rounded-full bg-error-container text-on-error-container inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              error_outline
            </span>
          </span>
          <div className="flex flex-col gap-1 max-w-md">
            <h3 className="font-title text-title-lg text-dark-navy">
              Failed to publish campaign updates
            </h3>
            <p className="font-body text-body-sm text-secondary-text text-pretty">
              Unable to reach storefront promotion sync. Check connection status and retry syncing
              active campaigns.
            </p>
          </div>
          <button
            id="mkt-retry-btn"
            type="button"
            onClick={() => {
              setViewState('default');
              showToast('Campaign sync restored.');
            }}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      );
    }

    if (viewState === 'permission') {
      return (
        <div
          id="mkt-permission-panel"
          className="bg-surface border border-border rounded-md p-8 flex flex-col items-center justify-center text-center gap-4"
        >
          <span className="w-12 h-12 rounded-full bg-warning-container text-on-warning-container inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              lock
            </span>
          </span>
          <div className="flex flex-col gap-1 max-w-md">
            <h3 className="font-title text-title-lg text-dark-navy">
              Restricted Marketing Access
            </h3>
            <p className="font-body text-body-sm text-secondary-text text-pretty">
              Your current workspace role allows viewing marketing performance only. Ask a Store
              Owner to enable campaign publishing permissions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setViewState('default')}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Return to Active Preview
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Shared Sidebar Navigation */}
      <DashboardSidebar
        activePage="marketing"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={(_id, label) => showToast(`Viewing ${label}.`)}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          contextMode="dashboard"
          searchQuery={globalSearch}
          onSearchChange={(val) => {
            setGlobalSearch(val);
            setSearchQuery(val);
            if (val.trim() && mainTab === 'overview') {
              setMainTab('campaigns');
            }
          }}
          selectedStore={selectedTopStore}
          onStoreChange={(storeId) => {
            setSelectedTopStore(storeId);
            setStoreFilter(TOPBAR_STORE_MAP[storeId]);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setDateRange(range);
            showToast(`Marketing attribution updated for ${range}.`);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        {/* Workspace Content */}
        <main className="flex-1 px-4 sm:px-6 py-6 pb-24 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {/* Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                Marketing
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Create promotions, manage discount campaigns, and track marketing performance across
                your stores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative" ref={moreMenuRef}>
                <button
                  id="more-actions-btn"
                  type="button"
                  aria-expanded={moreMenuOpen}
                  aria-haspopup="menu"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreMenuOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <span>More Actions</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    expand_more
                  </span>
                </button>
                {moreMenuOpen && (
                  <div
                    id="more-actions-menu"
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-md shadow-lg py-1 z-40"
                  >
                    <button
                      type="button"
                      id="export-campaigns-menu-btn"
                      role="menuitem"
                      onClick={handleExportAllCampaigns}
                      className="w-full text-left px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Export Campaigns (CSV)
                    </button>
                    <button
                      type="button"
                      id="export-coupons-menu-btn"
                      role="menuitem"
                      onClick={handleExportAllCoupons}
                      className="w-full text-left px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Export Coupons (CSV)
                    </button>
                  </div>
                )}
              </div>

              <button
                id="create-coupon-btn"
                type="button"
                onClick={() => setCouponModalOpen(true)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  confirmation_number
                </span>
                <span>Create Coupon</span>
              </button>

              <button
                id="create-campaign-btn"
                type="button"
                onClick={() => {
                  setCampaignPrefillDraft(null);
                  setCampaignModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Create Campaign</span>
              </button>
            </div>
          </section>

          {/* Five Marketing Summary Cards */}
          <section aria-label="Marketing Summary Metrics" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Marketing Attribution · Last 30 Days (Illustrative Preview)
              </span>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="view-state-select"
                  className="font-label text-label-sm text-slate-warm hidden sm:inline"
                >
                  View State:
                </label>
                <select
                  id="view-state-select"
                  aria-label="Switch preview state"
                  value={viewState}
                  onChange={(e) => {
                    const next = e.target.value as MarketingPreviewState;
                    setViewState(next);
                    if (next === 'empty' && mainTab === 'overview') {
                      setMainTab('campaigns');
                    }
                  }}
                  className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="default">Active Data</option>
                  <option value="loading">Loading Skeleton</option>
                  <option value="empty">Empty State</option>
                  <option value="error">Publish Error</option>
                  <option value="permission">Restricted Access</option>
                </select>
              </div>
            </div>

            {viewState === 'loading' ? (
              <div
                id="kpi-skeleton"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="bg-surface border border-border rounded-md p-4 flex flex-col gap-3 animate-pulse"
                  >
                    <div className="h-4 w-24 bg-surface-subtle rounded" />
                    <div className="h-7 w-20 bg-surface-subtle rounded" />
                    <div className="h-3 w-32 bg-surface-subtle rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div
                id="kpi-grid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 items-stretch"
              >
                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        campaign
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                      Live
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-secondary-text">
                      Active Campaigns
                    </span>
                    <span
                      id="kpi-active-campaigns"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      {liveMetrics.activeCampaignsCount}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Running across 3 stores
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        folder_open
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums whitespace-nowrap">
                      +3
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-secondary-text">
                      Total Campaigns
                    </span>
                    <span
                      id="kpi-total-campaigns"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      {liveMetrics.totalCampaignsCount}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Created in last 30 days
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        confirmation_number
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +14.2%
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-secondary-text">
                      Coupon Redemptions
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveMetrics.couponRedemptions}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Completed checkout uses
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        payments
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +18.4%
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-secondary-text">
                      Marketing Revenue
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveMetrics.marketingRevenueFormatted}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Attributed only (vs. $42.8k total)
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        trending_up
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +0.6%
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-secondary-text">
                      Conversion Rate
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveMetrics.conversionRateFormatted}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Attributed orders ÷ visits
                  </p>
                </article>
              </div>
            )}
          </section>

          {/* Marketing Navigation Tabs */}
          <section className="flex flex-col gap-4">
            <div
              className="border-b border-border flex items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Marketing workspace sections"
            >
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'campaigns', label: `Campaigns (${campaigns.length})` },
                  { id: 'coupons', label: `Coupons & Discounts (${coupons.length})` },
                  { id: 'promotions', label: `Promotions (${activePromotionsCount})` },
                  { id: 'performance', label: 'Performance' },
                ] as { id: MarketingTabKey; label: string }[]
              ).map((tab) => {
                const isActive = mainTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-mkt-tab={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setMainTab(tab.id)}
                    className={`px-4 py-2 border-b-2 font-label text-label-md whitespace-nowrap cursor-pointer transition-colors ${
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-slate-warm hover:text-dark-navy'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {viewState === 'loading' || viewState === 'error' || viewState === 'permission' ? (
              renderWorkspaceStateBanner()
            ) : (
              <>
                {/* TAB 1: Overview */}
                {mainTab === 'overview' && (
                  <div id="panel-overview" className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                      {/* AI Marketing Assistance Panel (7 cols) */}
                      <section className="xl:col-span-7 bg-dark-navy text-on-dark-navy rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                auto_awesome
                              </span>
                            </span>
                            <div>
                              <h2 className="font-title text-title-md text-on-dark-navy">
                                Need a new promotion?
                              </h2>
                              <p className="font-body text-body-sm text-muted-text">
                                Draft campaign ideas from your store catalog. Requires your review
                                before publishing.
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-dark-navy-muted text-accent font-label text-label-sm whitespace-nowrap">
                            AI Draft
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            id="ai-goal-select"
                            aria-label="Select promotion goal"
                            value={aiGoal}
                            onChange={(e) => setAiGoal(e.target.value as AiGoalKey)}
                            className="sm:col-span-1 px-3 py-2 rounded border border-dark-navy bg-dark-navy-muted text-on-dark-navy font-body text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <option value="retention">Returning Buyers</option>
                            <option value="acquisition">New Customers</option>
                            <option value="clearance">Seasonal Clearance</option>
                          </select>
                          <input
                            id="ai-objective-input"
                            type="text"
                            value={aiObjective}
                            onChange={(e) => setAiObjective(e.target.value)}
                            placeholder="e.g. Boost weekend audio accessory orders..."
                            className="sm:col-span-2 px-3 py-2 rounded border border-dark-navy bg-dark-navy-muted text-on-dark-navy placeholder:text-muted-text font-body text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          />
                        </div>

                        <div
                          id="ai-suggestion-box"
                          className="bg-dark-navy-muted border border-primary/40 rounded p-4 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              id="ai-draft-title"
                              className="font-label text-label-md text-accent"
                            >
                              {aiDraft.title}
                            </span>
                            <span className="font-label text-label-sm text-muted-text whitespace-nowrap">
                              Editable Draft
                            </span>
                          </div>
                          <p id="ai-draft-copy" className="font-body text-body-sm text-on-dark-navy">
                            {aiDraft.copy}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            id="ai-generate-btn"
                            type="button"
                            onClick={handleGenerateIdea}
                            className="px-4 py-2 rounded border border-muted-text/40 text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                          >
                            Generate Idea
                          </button>
                          <button
                            id="ai-apply-draft-btn"
                            type="button"
                            onClick={handleApplyDraftToCampaign}
                            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
                          >
                            Apply to Campaign Draft
                          </button>
                        </div>
                      </section>

                      {/* Storefront Banner Preview (5 cols) */}
                      <section className="xl:col-span-5 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-title text-title-md text-dark-navy">
                            Storefront Banner Preview
                          </h2>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                              bannerPreview.isPublished
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {bannerPreview.isPublished ? 'Active Offer' : 'Preview Only'}
                          </span>
                        </div>

                        <div className="border border-border rounded-md p-4 bg-background flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0">
                              {bannerPreview.badge}
                            </span>
                            <span className="font-mono text-mono-sm text-slate-warm">
                              {bannerPreview.validity}
                            </span>
                          </div>
                          <h3
                            id="preview-banner-title"
                            className="font-title text-title-md text-dark-navy"
                          >
                            {bannerPreview.title}
                          </h3>
                          <p
                            id="preview-banner-desc"
                            className="font-body text-body-sm text-slate-warm text-pretty"
                          >
                            {bannerPreview.description}
                          </p>
                          <div className="pt-1">
                            <span className="inline-flex items-center px-3 py-1.5 rounded bg-dark-navy text-on-dark-navy font-label text-label-sm">
                              {bannerPreview.ctaLabel}
                            </span>
                          </div>
                        </div>

                        <p className="font-body text-body-sm text-secondary-text">
                          Previews reflect draft or recently published copy before going live across
                          selected storefronts.
                        </p>
                      </section>
                    </div>

                    {/* Marketing Channels & Integrations */}
                    <section className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-title text-title-md text-dark-navy">
                          Marketing Channels &amp; Integrations
                        </h2>
                        <button
                          id="manage-channels-btn"
                          type="button"
                          onClick={() => setChannelSettingsOpen(true)}
                          className="font-label text-label-sm text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Manage in Settings
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {channels.map((channel) => (
                          <div
                            key={channel.id}
                            className="bg-background border border-border rounded p-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-label text-label-md text-dark-navy">
                                {channel.name}
                              </p>
                              <p className="font-body text-body-sm text-slate-warm">
                                {channel.subtitle}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                                channel.enabled
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-warning-container text-on-warning-container'
                              }`}
                            >
                              {channel.badgeText}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {/* TAB 2: Campaigns */}
                {mainTab === 'campaigns' && (
                  <div id="panel-campaigns" className="flex flex-col gap-4">
                    <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-4">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-2">
                        <div className="relative flex-1 min-w-0">
                          <span
                            className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          >
                            search
                          </span>
                          <input
                            id="camp-search-input"
                            type="search"
                            aria-label="Search campaigns"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search campaign name or type..."
                            className="w-full pl-10 pr-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            id="camp-filter-status"
                            aria-label="Filter by campaign status"
                            value={statusFilter}
                            onChange={(e) =>
                              setStatusFilter(e.target.value as 'all' | CampaignStatus)
                            }
                            className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                          >
                            <option value="all">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Draft">Draft</option>
                            <option value="Paused">Paused</option>
                            <option value="Completed">Completed</option>
                          </select>
                          <select
                            id="camp-filter-type"
                            aria-label="Filter by campaign type"
                            value={typeFilter}
                            onChange={(e) =>
                              setTypeFilter(e.target.value as 'all' | CampaignType)
                            }
                            className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                          >
                            <option value="all">All Types</option>
                            <option value="Discount Campaign">Discount Campaign</option>
                            <option value="Seasonal Promotion">Seasonal Promotion</option>
                            <option value="Customer Retention">Customer Retention</option>
                            <option value="Free Shipping">Free Shipping</option>
                          </select>
                          <button
                            id="camp-clear-btn"
                            type="button"
                            onClick={handleResetFilters}
                            className="px-3 py-2 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      {/* Bulk Actions Bar */}
                      {selectedCampaignIds.size > 0 && (
                        <div
                          id="camp-bulk-bar"
                          className="bg-accent-subtle border border-primary/30 rounded p-2.5 flex flex-wrap items-center justify-between gap-2"
                        >
                          <span
                            id="camp-bulk-count"
                            className="px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm tabular-nums"
                          >
                            {selectedCampaignIds.size} selected
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              id="bulk-pause-camp-btn"
                              onClick={handleBulkPauseCampaigns}
                              className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                            >
                              Pause Selected
                            </button>
                            <button
                              type="button"
                              id="bulk-export-camp-btn"
                              onClick={handleBulkExportCampaigns}
                              className="px-3 py-1.5 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                            >
                              Export Campaigns
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
                      {viewState === 'empty' || filteredCampaigns.length === 0 ? (
                        <div
                          id="camp-state-panel"
                          className="p-10 flex flex-col items-center justify-center text-center gap-4"
                        >
                          <span className="w-12 h-12 rounded-full bg-background border border-border inline-flex items-center justify-center text-slate-warm">
                            <span
                              className="material-symbols-outlined text-headline-sm"
                              aria-hidden="true"
                            >
                              campaign
                            </span>
                          </span>
                          <div className="flex flex-col gap-1 max-w-md">
                            <h3 className="font-title text-title-lg text-dark-navy">
                              {viewState === 'empty'
                                ? 'No campaigns created yet'
                                : 'No matching campaigns found'}
                            </h3>
                            <p className="font-body text-body-sm text-secondary-text text-pretty">
                              {viewState === 'empty'
                                ? 'Create your first marketing campaign to promote your products and offers.'
                                : 'Try clearing filters or adjusting your search query.'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {viewState !== 'empty' && (
                              <button
                                type="button"
                                onClick={handleResetFilters}
                                className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                              >
                                Reset Filters
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setCampaignPrefillDraft(null);
                                setCampaignModalOpen(true);
                              }}
                              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                            >
                              Create Campaign
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Desktop Table */}
                          <div id="camp-desktop-wrap" className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead className="bg-background border-b border-border sticky top-0 z-10">
                                <tr>
                                  <th scope="col" className="w-10 px-4 py-2.5">
                                    <input
                                      id="camp-select-all"
                                      type="checkbox"
                                      aria-label="Select all campaigns"
                                      checked={allFilteredSelected}
                                      onChange={(e) => toggleSelectAllCampaigns(e.target.checked)}
                                      className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                    />
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Campaign Name
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Type
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Target Audience
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Schedule
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right"
                                  >
                                    Usage
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody id="camp-table-body" className="divide-y divide-border">
                                {filteredCampaigns.map((camp) => (
                                  <tr key={camp.id} className="hover:bg-background/70">
                                    <td className="px-4 py-2.5">
                                      <input
                                        type="checkbox"
                                        checked={selectedCampaignIds.has(camp.id)}
                                        aria-label={`Select ${camp.name}`}
                                        onChange={(e) =>
                                          toggleCampaignRow(camp.id, e.target.checked)
                                        }
                                        className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                      />
                                    </td>
                                    <td className="px-3 py-2.5 font-label text-label-md text-dark-navy">
                                      {camp.name}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-secondary-text">
                                      {camp.type}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-on-surface">
                                      {camp.audience}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                                      {camp.start} – {camp.end}
                                    </td>
                                    <td className="px-3 py-2.5 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                                      {camp.usage}
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getMarketingStatusBadgeClass(camp.status)}`}
                                      >
                                        {camp.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Mobile Cards */}
                          <div id="camp-mobile-wrap" className="md:hidden divide-y divide-border">
                            {filteredCampaigns.map((camp) => (
                              <div key={camp.id} className="p-4 flex flex-col gap-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2 min-w-0">
                                    <input
                                      type="checkbox"
                                      checked={selectedCampaignIds.has(camp.id)}
                                      aria-label={`Select ${camp.name}`}
                                      onChange={(e) => toggleCampaignRow(camp.id, e.target.checked)}
                                      className="mt-1 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                    />
                                    <p className="font-label text-label-md text-dark-navy">
                                      {camp.name}
                                    </p>
                                  </div>
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getMarketingStatusBadgeClass(camp.status)}`}
                                  >
                                    {camp.status}
                                  </span>
                                </div>
                                <p className="font-body text-body-sm text-secondary-text">
                                  {camp.type} · {camp.audience}
                                </p>
                                <div className="flex justify-between text-body-sm text-slate-warm pt-2 border-t border-border">
                                  <span>
                                    {camp.start} – {camp.end}
                                  </span>
                                  <span className="font-label text-dark-navy tabular-nums">
                                    {camp.usage}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: Coupons & Discounts */}
                {mainTab === 'coupons' && (
                  <div id="panel-coupons" className="flex flex-col gap-4">
                    <div className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
                      {viewState === 'empty' || filteredCoupons.length === 0 ? (
                        <div className="p-10 flex flex-col items-center justify-center text-center gap-4">
                          <span className="w-12 h-12 rounded-full bg-background border border-border inline-flex items-center justify-center text-slate-warm">
                            <span
                              className="material-symbols-outlined text-headline-sm"
                              aria-hidden="true"
                            >
                              confirmation_number
                            </span>
                          </span>
                          <div className="flex flex-col gap-1 max-w-md">
                            <h3 className="font-title text-title-lg text-dark-navy">
                              No coupons available
                            </h3>
                            <p className="font-body text-body-sm text-secondary-text">
                              Create a checkout discount code to drive customer conversions.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCouponModalOpen(true)}
                            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                          >
                            Create Coupon
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead className="bg-background border-b border-border">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Coupon Code
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Discount Type
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Value
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right"
                                  >
                                    Usage
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Expiry Date
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase"
                                  >
                                    Status
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right"
                                  >
                                    Actions
                                  </th>
                                </tr>
                              </thead>
                              <tbody id="coupon-table-body" className="divide-y divide-border">
                                {filteredCoupons.map((cp) => (
                                  <tr key={cp.code} className="hover:bg-background/70">
                                    <td className="px-4 py-2.5 font-mono text-mono-sm text-dark-navy">
                                      {cp.code}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-secondary-text">
                                      {cp.type}
                                    </td>
                                    <td className="px-3 py-2.5 font-label text-label-md text-dark-navy tabular-nums">
                                      {cp.value}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-on-surface text-right tabular-nums">
                                      {cp.usage}
                                    </td>
                                    <td className="px-3 py-2.5 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                                      {cp.expiry}
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getMarketingStatusBadgeClass(cp.status)}`}
                                      >
                                        {cp.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                      <button
                                        type="button"
                                        onClick={() => handleCopyCouponCode(cp.code)}
                                        className="px-2.5 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                                      >
                                        Copy Code
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <div className="md:hidden divide-y divide-border">
                            {filteredCoupons.map((cp) => (
                              <div key={cp.code} className="p-4 flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-mono-sm text-dark-navy font-semibold">
                                    {cp.code}
                                  </span>
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${getMarketingStatusBadgeClass(cp.status)}`}
                                  >
                                    {cp.status}
                                  </span>
                                </div>
                                <div className="flex justify-between text-body-sm text-secondary-text">
                                  <span>
                                    {cp.type} · {cp.value}
                                  </span>
                                  <span className="tabular-nums">{cp.usage}</span>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-border">
                                  <span className="font-body text-body-sm text-slate-warm">
                                    Expires {cp.expiry}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCouponCode(cp.code)}
                                    className="px-2.5 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                                  >
                                    Copy Code
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 4: Promotions */}
                {mainTab === 'promotions' && (
                  <div
                    id="panel-promotions"
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
                  >
                    {viewState === 'empty' ? (
                      <div className="md:col-span-3 bg-surface border border-border rounded-md p-10 flex flex-col items-center justify-center text-center gap-3">
                        <h3 className="font-title text-title-lg text-dark-navy">
                          No active promotions
                        </h3>
                        <p className="font-body text-body-sm text-secondary-text">
                          Launch a campaign to automatically schedule storefront promotions.
                        </p>
                      </div>
                    ) : (
                      promotions.map((promo) => (
                        <article
                          key={promo.id}
                          data-promo-id={promo.id}
                          className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-title text-title-md text-dark-navy">
                                {promo.title}
                              </h3>
                              <p className="font-body text-body-sm text-secondary-text">
                                {promo.subtitle}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${getMarketingStatusBadgeClass(promo.status)}`}
                            >
                              {promo.status}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-slate-warm">
                            {promo.description}
                          </p>
                          <div className="flex items-center gap-2 pt-3 border-t border-border">
                            {promo.status === 'Scheduled' ? (
                              <button
                                type="button"
                                onClick={() => setEditingPromotion(promo)}
                                className="flex-1 px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                              >
                                Edit
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={promo.status === 'Ended'}
                                  onClick={() => handleTogglePausePromotion(promo)}
                                  className="flex-1 px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-sm cursor-pointer"
                                >
                                  {promo.status === 'Paused' ? 'Resume' : 'Pause'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPromotion(promo)}
                                  className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={promo.status === 'Ended'}
                                  onClick={() => handleEndPromotion(promo)}
                                  className="px-3 py-1.5 rounded border border-border bg-surface text-error hover:bg-error-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-sm cursor-pointer"
                                >
                                  End
                                </button>
                              </>
                            )}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 5: Performance */}
                {mainTab === 'performance' && (
                  <div
                    id="panel-performance"
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-3">
                      <h2 className="font-title text-title-md text-dark-navy">
                        Top Performing Campaigns (30d)
                      </h2>
                      <div className="flex flex-col gap-1 text-body-sm">
                        {TOP_PERFORMING_CAMPAIGNS.map((item, idx) => (
                          <div
                            key={item.id}
                            className={`flex justify-between py-2 ${
                              idx < TOP_PERFORMING_CAMPAIGNS.length - 1
                                ? 'border-b border-border'
                                : ''
                            }`}
                          >
                            <span>{item.name}</span>
                            <span className="font-label tabular-nums text-dark-navy">
                              {item.revenue} · {item.conversion}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-3">
                      <h2 className="font-title text-title-md text-dark-navy">
                        Attribution &amp; Coupon Summary
                      </h2>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-background border border-border rounded p-3">
                          <span className="font-label text-label-sm text-slate-warm">
                            Redemption Rate
                          </span>
                          <p className="font-title text-title-md text-dark-navy tabular-nums">
                            {MARKETING_BASELINE_METRICS.redemptionRateFormatted}
                          </p>
                        </div>
                        <div className="bg-background border border-border rounded p-3">
                          <span className="font-label text-label-sm text-slate-warm">
                            Total Discounts
                          </span>
                          <p className="font-title text-title-md text-dark-navy tabular-nums">
                            {MARKETING_BASELINE_METRICS.totalDiscountsFormatted}
                          </p>
                        </div>
                      </div>
                      <p className="font-body text-body-sm text-secondary-text">
                        Attributed using 30-day UTM &amp; checkout coupon redemption records.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </main>
      </div>

      {/* Modals */}
      <CreateCampaignModal
        open={campaignModalOpen}
        initialDraft={campaignPrefillDraft}
        onClose={() => {
          setCampaignModalOpen(false);
          setCampaignPrefillDraft(null);
        }}
        onSaveCampaign={handleSaveCampaign}
      />

      <CreateCouponModal
        open={couponModalOpen}
        existingCoupons={coupons}
        onClose={() => setCouponModalOpen(false)}
        onCreateCoupon={handleCreateCoupon}
      />

      <EditPromotionModal
        promotion={editingPromotion}
        onClose={() => setEditingPromotion(null)}
        onSave={handleSavePromotionEdit}
      />

      <MarketingChannelSettingsModal
        open={channelSettingsOpen}
        channels={channels}
        onClose={() => setChannelSettingsOpen(false)}
        onSaveChannels={(updated) => {
          setChannels(updated);
          setChannelSettingsOpen(false);
          showToast('Saved marketing channel preferences');
        }}
      />

      {/* Toast Banner */}
      {toastMessage && (
        <div
          id="toast-banner"
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-dark-navy text-on-dark-navy px-4 py-3 rounded-md shadow-lg flex items-center gap-2 border border-dark-navy-muted"
        >
          <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
            check_circle
          </span>
          <span id="toast-message" className="font-label text-label-md">
            {toastMessage}
          </span>
        </div>
      )}
    </div>
  );
};
