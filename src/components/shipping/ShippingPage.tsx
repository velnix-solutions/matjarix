import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ELIGIBLE_ORDERS_FOR_SHIPMENT,
  INITIAL_SHIPMENTS,
  INITIAL_SHIPPING_PROVIDERS,
  SHIPPING_BASELINE_METRICS,
} from '../../data/shippingData';
import type {
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  ShipmentRecord,
  ShipmentStatus,
  ShippingMainTab,
  ShippingPreviewState,
  ShippingProviderName,
  ShippingProviderProfile,
  ShippingSortBy,
} from '../../types';
import {
  computeLiveShippingSummary,
  computeShippingTabCounts,
  createShipmentRecord,
  filterAndSortShipments,
  generateShipmentsCsv,
  generateTrackingReportCsv,
  getShipmentBadgeClass,
} from '../../utils/shippingLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { ShipmentDetailDrawer } from './ShipmentDetailDrawer';
import {
  CarrierSettingsModal,
  CreateShipmentModal,
  LabelPreviewModal,
} from './ShippingModals';

interface ShippingPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments: () => void;
  onNavigateMarketing?: () => void;
  onNavigateAiAssistant?: () => void;
  onNavigateAnalytics?: () => void;
  onOpenOrderDetails: (orderId: string) => void;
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

export const ShippingPage: React.FC<ShippingPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateMarketing,
  onNavigateAiAssistant,
  onNavigateAnalytics,
  onOpenOrderDetails,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedTopStore, setSelectedTopStore] = useState<DashboardStoreId>('all');
  const [dateRange, setDateRange] = useState<DashboardDateRange>('30d');

  // Data State
  const [shipments, setShipments] = useState<ShipmentRecord[]>(INITIAL_SHIPMENTS);
  const [providers, setProviders] = useState<ShippingProviderProfile[]>(
    INITIAL_SHIPPING_PROVIDERS,
  );

  // Filter / Tab / View State
  const [mainTab, setMainTab] = useState<ShippingMainTab>('all');
  const [viewState, setViewState] = useState<ShippingPreviewState>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ShipmentStatus>('all');
  const [providerFilter, setProviderFilter] = useState<'all' | ShippingProviderName>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ShippingSortBy>('newest');

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Overlays
  const [activeDrawerShipId, setActiveDrawerShipId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [labelPreviewShip, setLabelPreviewShip] = useState<ShipmentRecord | null>(null);
  const [settingsProvider, setSettingsProvider] = useState<ShippingProviderProfile | null>(
    null,
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const filteredShipments = useMemo(
    () =>
      filterAndSortShipments(shipments, {
        tab: mainTab,
        search: searchQuery || globalSearch,
        status: statusFilter,
        provider: providerFilter,
        store: storeFilter,
        sort: sortBy,
      }),
    [
      shipments,
      mainTab,
      searchQuery,
      globalSearch,
      statusFilter,
      providerFilter,
      storeFilter,
      sortBy,
    ],
  );

  const tabCounts = useMemo(() => computeShippingTabCounts(shipments), [shipments]);
  const liveSummary = useMemo(
    () => computeLiveShippingSummary(shipments, INITIAL_SHIPMENTS.length),
    [shipments],
  );

  const totalFiltered = filteredShipments.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredShipments.slice(startIdx, startIdx + pageSize);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((s) => selectedIds.has(s.id));

  const toggleSelectAllPage = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      pageItems.forEach((s) => {
        if (checked) next.add(s.id);
        else next.delete(s.id);
      });
      return next;
    });
  };

  const toggleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setGlobalSearch('');
    setStatusFilter('all');
    setProviderFilter('all');
    setStoreFilter('all');
    setSelectedTopStore('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const activeDrawerShipment = activeDrawerShipId
    ? shipments.find((s) => s.id === activeDrawerShipId) ?? null
    : null;

  const handleCreateShipment = (payload: {
    order: (typeof ELIGIBLE_ORDERS_FOR_SHIPMENT)[number];
    weightKg: number;
    carrier: ShippingProviderName;
  }) => {
    const newShipment = createShipmentRecord(shipments, {
      order: payload.order,
      carrier: payload.carrier,
      weightKg: payload.weightKg,
    });
    setShipments((prev) => [newShipment, ...prev]);
    setCreateModalOpen(false);
    setCurrentPage(1);
    showToast(`Created shipment ${newShipment.id}`);
  };

  const handleDownloadLabel = (ship: ShipmentRecord) => {
    const labelSheet = [
      `MATJARIX CARRIER SHIPPING LABEL`,
      `========================================`,
      `Carrier:       ${ship.provider} (${ship.method})`,
      `Shipment ID:   ${ship.id}`,
      `Order ID:      #${ship.orderId}`,
      `Tracking Ref:  ${ship.tracking}`,
      `Recipient:     ${ship.customer}`,
      `Destination:   ${ship.dest}`,
      `Store:         ${ship.store}`,
      `Est. Delivery: ${ship.eta}`,
    ].join('\n');
    triggerFileDownload(
      `label-${ship.id}.txt`,
      labelSheet,
      'text/plain;charset=utf-8;',
    );
    setLabelPreviewShip(null);
    showToast(`Downloaded shipping label for ${ship.id}`);
  };

  const handleSyncTracking = (ship: ShipmentRecord) => {
    setShipments((prev) =>
      prev.map((item) => {
        if (item.id !== ship.id) return item;
        const nextTracking =
          item.tracking === 'PENDING-LABEL'
            ? `${
                item.provider === 'DHL Express'
                  ? 'DHL'
                  : item.provider === 'Aramex'
                    ? 'ARX'
                    : 'FDX'
              }-${Math.floor(70000000 + Math.random() * 29000000)}`
            : item.tracking;
        return {
          ...item,
          tracking: nextTracking,
          labelGenerated: true,
          events: [
            {
              title: 'Carrier Checkpoint Synced',
              time: 'Mar 30, 2026 · Just now',
              loc: item.dest,
              source: item.provider,
            },
            ...item.events,
          ],
        };
      }),
    );
    showToast(`Synced latest tracking events from ${ship.provider}`);
  };

  const handleBulkPrintLabels = () => {
    const selectedList = shipments.filter((s) => selectedIds.has(s.id));
    setShipments((prev) =>
      prev.map((s) =>
        selectedIds.has(s.id) ? { ...s, labelGenerated: true } : s,
      ),
    );
    showToast(`Validated & queued ${selectedList.length} shipping labels`);
  };

  const handleBulkExportCsv = () => {
    const selectedList = shipments.filter((s) => selectedIds.has(s.id));
    const csv = generateShipmentsCsv(selectedList);
    triggerFileDownload(
      'matjarix-selected-shipments.csv',
      csv,
      'text/csv;charset=utf-8;',
    );
    showToast(`Exported ${selectedList.length} shipments (CSV)`);
  };

  const handleBulkTrackingReport = () => {
    const selectedList = shipments.filter((s) => selectedIds.has(s.id));
    const csv = generateTrackingReportCsv(selectedList);
    triggerFileDownload(
      'matjarix-tracking-report.csv',
      csv,
      'text/csv;charset=utf-8;',
    );
    showToast(`Generated tracking report for ${selectedList.length} shipments`);
  };

  const handleSaveCarrierSettings = (
    providerId: string,
    autoCreateLabels: boolean,
    webhookActive: boolean,
  ) => {
    setProviders((prev) =>
      prev.map((p) =>
        p.id === providerId
          ? { ...p, autoCreateLabels, webhookActive, lastSync: 'Just now' }
          : p,
      ),
    );
    const updatedName = providers.find((p) => p.id === providerId)?.name ?? 'Carrier';
    setSettingsProvider(null);
    showToast(`Updated preferences for ${updatedName}`);
  };

  const isTableVisible =
    mainTab !== 'providers' &&
    viewState === 'default' &&
    filteredShipments.length > 0;

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Shared Sidebar Navigation */}
      <DashboardSidebar
        activePage="shipping"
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
        onNavigateMarketing={onNavigateMarketing}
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
            setCurrentPage(1);
          }}
          selectedStore={selectedTopStore}
          onStoreChange={(storeId) => {
            setSelectedTopStore(storeId);
            setStoreFilter(TOPBAR_STORE_MAP[storeId]);
            setCurrentPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setDateRange(range);
            showToast(`Fulfillment summary updated for ${range}.`);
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
                Shipping &amp; Fulfillment
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Manage shipments, track deliveries, and coordinate order fulfillment across your
                stores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="manage-providers-header-btn"
                type="button"
                onClick={() => setMainTab('providers')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  hub
                </span>
                <span>Manage Providers</span>
              </button>
              <button
                id="add-tracking-header-btn"
                type="button"
                onClick={() => {
                  const target =
                    shipments.find((s) => s.status === 'Ready to Ship') ?? shipments[0];
                  if (target) setActiveDrawerShipId(target.id);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_2
                </span>
                <span>Add Tracking</span>
              </button>
              <button
                id="create-shipment-btn"
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add_box
                </span>
                <span>Create Shipment</span>
              </button>
            </div>
          </section>

          {/* Five Shipping Summary Cards */}
          <section aria-label="Shipping Summary Metrics" className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Fulfillment Overview · Last 30 Days (Illustrative Preview)
              </span>
              <div className="flex items-center gap-1">
                <span className="font-label text-label-sm text-slate-warm hidden sm:inline">
                  View State:
                </span>
                <select
                  id="view-state-select"
                  aria-label="Switch preview state"
                  value={viewState}
                  onChange={(e) => {
                    const next = e.target.value as ShippingPreviewState;
                    setViewState(next);
                    if (next !== 'default' && mainTab === 'providers') {
                      setMainTab('all');
                    }
                  }}
                  className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="default">Active Data</option>
                  <option value="loading">Loading Skeleton</option>
                  <option value="empty">Empty State</option>
                  <option value="error">Provider Error</option>
                  <option value="permission">Restricted Access</option>
                </select>
              </div>
            </div>

            {viewState === 'loading' ? (
              <div
                id="kpi-skeleton"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2"
              >
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2 animate-pulse"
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
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2 items-stretch"
              >
                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        local_shipping
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      {SHIPPING_BASELINE_METRICS.totalDelta}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Total Shipments
                    </span>
                    <span
                      id="kpi-total-shipments"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      {liveSummary.totalShipments}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Created in last 30 days
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-warning-container text-on-warning-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        inventory
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
                      Dispatch
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Ready to Ship
                    </span>
                    <span
                      id="kpi-ready-shipments"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      {liveSummary.readyToShip}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Prepared, awaiting pickup
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        route
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
                      Active
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      In Transit
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveSummary.inTransit}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Moving via carrier network
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        task_alt
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      {SHIPPING_BASELINE_METRICS.deliveredRate}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Delivered
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveSummary.delivered}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Confirmed carrier deliveries
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-error-container text-on-error-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        report_problem
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                      Attention
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Delivery Exceptions
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {liveSummary.exceptions}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Reported delivery issues
                  </p>
                </article>
              </div>
            )}
          </section>

          {/* Compact Shipping Analytics */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            <div className="xl:col-span-7 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 className="font-title text-title-md text-dark-navy">
                    Delivery Performance
                  </h2>
                  <span className="font-body text-body-sm text-secondary-text">
                    · Confirmed carrier timestamps (30d)
                  </span>
                </div>
                <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums whitespace-nowrap">
                  {SHIPPING_BASELINE_METRICS.onTimeRate} On-Time
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">
                    Avg. Transit Time
                  </span>
                  <span className="font-title text-title-md text-dark-navy tabular-nums">
                    {SHIPPING_BASELINE_METRICS.avgTransitDays}
                  </span>
                </div>
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">
                    Exception Rate
                  </span>
                  <span className="font-title text-title-md text-error tabular-nums">
                    {SHIPPING_BASELINE_METRICS.exceptionRate}
                  </span>
                </div>
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">
                    On-Time Delivery
                  </span>
                  <span className="font-title text-title-md text-primary tabular-nums">
                    {SHIPPING_BASELINE_METRICS.onTimeRate}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div
                  className="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden flex"
                  aria-label="Shipment status distribution"
                >
                  <div className="h-2.5 bg-success w-[77.9%]" />
                  <div className="h-2.5 bg-primary w-[15.5%]" />
                  <div className="h-2.5 bg-warning w-[4.6%]" />
                  <div className="h-2.5 bg-error w-[2.0%]" />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-sm text-secondary-text">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                    <span>Delivered (77.9%)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                    <span>In Transit (15.5%)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-warning" aria-hidden="true" />
                    <span>Ready (4.6%)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-error" aria-hidden="true" />
                    <span>Exceptions (2.0%)</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-dark-navy">
                  Shipping Cost Overview
                </h2>
                <span className="font-label text-label-sm text-secondary-text">
                  30d carrier charges
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  ${SHIPPING_BASELINE_METRICS.totalCarrierCost.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </span>
                <span className="font-body text-body-sm text-secondary-text tabular-nums">
                  Avg. ${SHIPPING_BASELINE_METRICS.avgCostPerShipment.toFixed(2)} / shipment
                </span>
              </div>
              <div className="flex flex-col gap-1 font-body text-body-sm text-on-surface border-t border-border pt-2">
                {SHIPPING_BASELINE_METRICS.providerCostBreakdown.map((item) => (
                  <div key={item.name} className="flex justify-between">
                    <span>{item.name}</span>
                    <span className="font-label tabular-nums">
                      ${item.cost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Secondary Navigation Tabs */}
          <section className="flex flex-col gap-4">
            <div
              id="shipping-tabs"
              className="border-b border-border flex items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Shipping views"
            >
              {(
                [
                  { key: 'all', label: `All Shipments (${tabCounts.all})` },
                  { key: 'Ready to Ship', label: `Ready to Ship (${tabCounts.readyToShip})` },
                  { key: 'In Transit', label: `In Transit (${tabCounts.inTransit})` },
                  { key: 'Delivered', label: `Delivered (${tabCounts.delivered})` },
                  {
                    key: 'exceptions',
                    label: `Delivery Exceptions (${tabCounts.exceptions})`,
                  },
                  {
                    key: 'providers',
                    label: `Shipping Providers (${providers.length})`,
                  },
                ] as Array<{ key: ShippingMainTab; label: string }>
              ).map((tab) => {
                const active = mainTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    data-ship-tab={tab.key}
                    aria-selected={active}
                    onClick={() => {
                      setMainTab(tab.key);
                      setCurrentPage(1);
                    }}
                    className={`px-4 py-2 border-b-2 font-label text-label-md whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-primary text-primary'
                        : 'border-transparent text-slate-warm hover:text-dark-navy'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Shipments List Panel */}
            {mainTab !== 'providers' ? (
              <div id="shipments-panel" className="flex flex-col gap-4">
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
                        id="ship-search-input"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        aria-label="Search by Shipment ID, Order ID, tracking number, or customer"
                        placeholder="Search Shipment ID, Order ID, tracking, or customer..."
                        className="w-full pl-10 pr-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        id="filter-status"
                        aria-label="Filter by shipment status"
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value as 'all' | ShipmentStatus);
                          setCurrentPage(1);
                        }}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Ready to Ship">Ready to Ship</option>
                        <option value="Label Created">Label Created</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Delivery Failed">Delivery Failed</option>
                        <option value="Returned">Returned</option>
                      </select>

                      <select
                        id="filter-provider"
                        aria-label="Filter by shipping provider"
                        value={providerFilter}
                        onChange={(e) => {
                          setProviderFilter(
                            e.target.value as 'all' | ShippingProviderName,
                          );
                          setCurrentPage(1);
                        }}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Providers</option>
                        <option value="DHL Express">DHL Express</option>
                        <option value="Aramex">Aramex</option>
                        <option value="FedEx">FedEx</option>
                      </select>

                      <select
                        id="sort-select"
                        aria-label="Sort shipments"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as ShippingSortBy)}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="newest">Newest Shipments</option>
                        <option value="oldest">Oldest Shipments</option>
                        <option value="eta">Estimated Delivery</option>
                      </select>

                      <button
                        id="clear-filters-btn"
                        type="button"
                        onClick={clearAllFilters}
                        className="px-2 py-2 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Bulk Actions Bar */}
                  {selectedIds.size > 0 && viewState === 'default' && (
                    <div
                      id="bulk-actions-bar"
                      className="bg-accent-subtle border border-primary/30 rounded p-2 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          id="bulk-selected-count"
                          className="px-2 py-1 rounded bg-primary text-on-primary font-label text-label-sm tabular-nums"
                        >
                          {selectedIds.size} selected
                        </span>
                        <span className="font-body text-body-sm text-dark-navy">
                          Bulk label printing validates carrier eligibility before processing.
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          id="bulk-print-labels-btn"
                          onClick={handleBulkPrintLabels}
                          className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
                        >
                          Print Selected Labels
                        </button>
                        <button
                          type="button"
                          id="bulk-export-btn"
                          onClick={handleBulkExportCsv}
                          className="px-2 py-1 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                        >
                          Export Selected
                        </button>
                        <button
                          type="button"
                          id="bulk-tracking-btn"
                          onClick={handleBulkTrackingReport}
                          className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Tracking Report
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Shipment Table, Mobile Cards, & Preview State Panels */}
                <div className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
                  {viewState === 'loading' ? (
                    <div id="table-skeleton" className="p-6 flex flex-col gap-4">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="h-10 bg-surface-subtle rounded animate-pulse"
                        />
                      ))}
                    </div>
                  ) : viewState !== 'default' || filteredShipments.length === 0 ? (
                    <div
                      id="state-panel"
                      className="p-12 flex flex-col items-center justify-center text-center gap-4"
                    >
                      <span className="w-12 h-12 rounded-full bg-background border border-border inline-flex items-center justify-center text-slate-warm">
                        <span
                          id="state-icon"
                          className="material-symbols-outlined text-headline-sm"
                          aria-hidden="true"
                        >
                          {viewState === 'empty'
                            ? 'local_shipping'
                            : viewState === 'error'
                              ? 'cloud_off'
                              : viewState === 'permission'
                                ? 'lock'
                                : 'search_off'}
                        </span>
                      </span>
                      <div className="flex flex-col gap-1 max-w-md">
                        <h3 id="state-title" className="font-title text-title-lg text-dark-navy">
                          {viewState === 'empty'
                            ? 'No shipments yet'
                            : viewState === 'error'
                              ? 'Carrier connection error'
                              : viewState === 'permission'
                                ? 'Restricted fulfillment access'
                                : 'No matching shipments'}
                        </h3>
                        <p id="state-desc" className="font-body text-body-sm text-secondary-text text-pretty">
                          {viewState === 'empty'
                            ? 'Shipments will appear here when orders are prepared for delivery.'
                            : viewState === 'error'
                              ? 'Unable to retrieve live carrier tracking updates. Local shipment records are preserved.'
                              : viewState === 'permission'
                                ? 'Your current role does not have permission to create shipments or generate carrier labels.'
                                : 'Try changing your search or filters.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {viewState === 'error' && (
                          <button
                            id="retry-sync-btn"
                            type="button"
                            onClick={() => setViewState('default')}
                            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                          >
                            Retry Connection
                          </button>
                        )}
                        {viewState === 'default' && filteredShipments.length === 0 && (
                          <button
                            type="button"
                            onClick={clearAllFilters}
                            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        )}
                      </div>
                    </div>
                  ) : null}

                  {isTableVisible && (
                    <>
                      {/* Desktop Table */}
                      <div id="desktop-table-wrap" className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-background border-b border-border sticky top-0 z-10">
                            <tr>
                              <th scope="col" className="w-10 pl-4 pr-2 py-2">
                                <input
                                  id="select-all-checkbox"
                                  type="checkbox"
                                  checked={allPageSelected}
                                  onChange={(e) => toggleSelectAllPage(e.target.checked)}
                                  aria-label="Select all visible shipments"
                                  className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                />
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Shipment ID
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Order ID
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Customer
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap hidden xl:table-cell"
                              >
                                Destination
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Provider &amp; Tracking
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Est. Delivery
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Status
                              </th>
                              <th
                                scope="col"
                                className="pl-2 pr-4 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap"
                              >
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody id="ship-table-body" className="divide-y divide-border">
                            {pageItems.map((s) => (
                              <tr
                                key={s.id}
                                onClick={() => setActiveDrawerShipId(s.id)}
                                className="hover:bg-background/70 transition-colors cursor-pointer"
                              >
                                <td
                                  className="pl-4 pr-2 py-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.has(s.id)}
                                    onChange={(e) => toggleSelectOne(s.id, e.target.checked)}
                                    aria-label={`Select ${s.id}`}
                                    className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                  />
                                </td>
                                <td className="px-2 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                                  {s.id}
                                </td>
                                <td
                                  className="px-2 py-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => onOpenOrderDetails(s.orderId)}
                                    className="font-mono text-mono-sm text-primary hover:underline whitespace-nowrap cursor-pointer"
                                  >
                                    #{s.orderId}
                                  </button>
                                </td>
                                <td className="px-2 py-2 max-w-[165px]">
                                  <p className="font-label text-label-md text-dark-navy truncate">
                                    {s.customer}
                                  </p>
                                </td>
                                <td className="px-2 py-2 font-body text-body-sm text-secondary-text max-w-[160px] truncate hidden xl:table-cell">
                                  {s.dest}
                                </td>
                                <td className="px-2 py-2">
                                  <p className="font-label text-label-sm text-dark-navy whitespace-nowrap">
                                    {s.provider}
                                  </p>
                                  <p className="font-mono text-mono-sm text-primary whitespace-nowrap">
                                    {s.tracking}
                                  </p>
                                </td>
                                <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                                  {s.eta}
                                </td>
                                <td className="px-2 py-2">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getShipmentBadgeClass(
                                      s.status,
                                    )}`}
                                  >
                                    {s.status}
                                  </span>
                                </td>
                                <td
                                  className="pl-2 pr-4 py-2 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setActiveDrawerShipId(s.id)}
                                    aria-label={`View details for ${s.id}`}
                                    className="w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-dark-navy hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
                                  >
                                    <span
                                      className="material-symbols-outlined text-title-md"
                                      aria-hidden="true"
                                    >
                                      chevron_right
                                    </span>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div id="mobile-cards-wrap" className="md:hidden divide-y divide-border">
                        {pageItems.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => setActiveDrawerShipId(s.id)}
                            className="p-4 flex flex-col gap-2 cursor-pointer hover:bg-background/60"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.has(s.id)}
                                  onChange={(e) => toggleSelectOne(s.id, e.target.checked)}
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Select ${s.id}`}
                                  className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                />
                                <div className="min-w-0">
                                  <p className="font-mono text-mono-sm text-dark-navy flex items-center gap-1 flex-wrap">
                                    <span>{s.id}</span>
                                    <span aria-hidden="true">·</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenOrderDetails(s.orderId);
                                      }}
                                      className="text-primary hover:underline cursor-pointer"
                                    >
                                      #{s.orderId}
                                    </button>
                                  </p>
                                  <p className="font-label text-label-md text-dark-navy truncate">
                                    {s.customer}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getShipmentBadgeClass(
                                  s.status,
                                )}`}
                              >
                                {s.status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-border text-body-sm">
                              <span className="font-mono text-mono-sm text-primary">
                                {s.tracking}
                              </span>
                              <span className="text-secondary-text tabular-nums">{s.dest}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Pagination */}
                      <div
                        id="pagination-bar"
                        className="px-4 py-2 bg-background border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            id="pagination-summary"
                            className="font-body text-body-sm text-slate-warm tabular-nums"
                          >
                            Showing {startIdx + 1}–
                            {Math.min(startIdx + pageSize, totalFiltered)} of {totalFiltered}{' '}
                            shipments
                          </span>
                          <select
                            id="page-size-select"
                            aria-label="Rows per page"
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setCurrentPage(1);
                            }}
                            className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm cursor-pointer"
                          >
                            <option value={6}>6 / page</option>
                            <option value={10}>10 / page</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            id="prev-page-btn"
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm disabled:bg-surface-subtle disabled:text-slate-warm disabled:cursor-not-allowed cursor-pointer"
                          >
                            Previous
                          </button>
                          <span
                            id="page-indicator"
                            className="px-2 py-1 font-label text-label-sm text-dark-navy tabular-nums"
                          >
                            Page {safePage} of {totalPages}
                          </span>
                          <button
                            id="next-page-btn"
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm disabled:bg-surface-subtle disabled:text-slate-warm disabled:cursor-not-allowed cursor-pointer"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* Shipping Providers Panel */
              <div
                id="providers-panel"
                className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
              >
                {providers.map((provider) => (
                  <article
                    key={provider.id}
                    className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-title text-title-md text-dark-navy">
                          {provider.name}
                        </h3>
                        <p className="font-body text-body-sm text-secondary-text">
                          {provider.serviceSubtitle}
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                        {provider.status}
                      </span>
                    </div>

                    <div className="text-body-sm flex flex-col gap-1 border-t border-border pt-2">
                      <div className="flex justify-between">
                        <span className="text-secondary-text">30d Shipments</span>
                        <span className="font-label tabular-nums">{provider.shipments30d}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-text">Last Sync</span>
                        <span className="text-on-surface">{provider.lastSync}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-text">Auto Labels</span>
                        <span className="text-on-surface">
                          {provider.autoCreateLabels ? 'Enabled' : 'Manual'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() =>
                          showToast(`${provider.name} connection verified (200 OK)`)
                        }
                        className="flex-1 px-2 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                      >
                        Test Connection
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettingsProvider(provider)}
                        className="px-3 py-1.5 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                      >
                        Settings
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Shipment Details & Tracking Timeline Side Drawer */}
      <ShipmentDetailDrawer
        shipment={activeDrawerShipment}
        onClose={() => setActiveDrawerShipId(null)}
        onOpenOrderDetails={onOpenOrderDetails}
        onPreviewLabel={(ship) => setLabelPreviewShip(ship)}
        onDownloadLabel={handleDownloadLabel}
        onSyncTracking={handleSyncTracking}
      />

      {/* Create Shipment Guided Modal */}
      <CreateShipmentModal
        open={createModalOpen}
        eligibleOrders={ELIGIBLE_ORDERS_FOR_SHIPMENT}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateShipment}
      />

      {/* Shipping Label Preview Modal */}
      <LabelPreviewModal
        shipment={labelPreviewShip}
        onClose={() => setLabelPreviewShip(null)}
        onDownload={handleDownloadLabel}
      />

      {/* Carrier Settings Modal */}
      <CarrierSettingsModal
        provider={settingsProvider}
        onClose={() => setSettingsProvider(null)}
        onSave={handleSaveCarrierSettings}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          id="toast-banner"
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-dark-navy text-on-dark-navy px-4 py-2 rounded-md shadow-lg flex items-center gap-2 border border-dark-navy-muted"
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
