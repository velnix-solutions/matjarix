import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ANALYTICS_DATE_RANGE_OPTIONS,
  ANALYTICS_REPORT_TYPES,
  ANALYTICS_STORE_OPTIONS,
  PRODUCT_PERFORMANCE_ROWS,
} from '../../data/analyticsData';
import type {
  AnalyticsDateRangeOption,
  AnalyticsGranularity,
  AnalyticsPreviewState,
  AnalyticsReportType,
  AnalyticsTabKey,
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  SavedReportConfig,
} from '../../types';
import {
  computeAnalyticsSnapshot,
  filterProductRankings,
  generateAnalyticsReportCsv,
  getRevenueChartSeries,
  mapAnalyticsDateToTopbar,
  mapTopbarDateToAnalytics,
} from '../../utils/analyticsLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';

interface AnalyticsPageProps {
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
  onNavigateMarketing: () => void;
  onNavigateAiAssistant: () => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

const UI_STATE_TABS: Array<{ key: AnalyticsPreviewState; label: string }> = [
  { key: 'live', label: 'Live Data' },
  { key: 'loading', label: 'Skeletons' },
  { key: 'partial', label: 'Partial Data' },
  { key: 'empty', label: 'Empty' },
  { key: 'error', label: 'Error' },
  { key: 'restricted', label: 'Restricted' },
];

const ANALYTICS_TABS: Array<{ key: AnalyticsTabKey; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'sales', label: 'Sales' },
  { key: 'products', label: 'Products' },
  { key: 'customers', label: 'Customers' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'marketing', label: 'Marketing' },
  { key: 'payments', label: 'Payments' },
  { key: 'shipping', label: 'Shipping' },
  { key: 'reports', label: 'Reports & Export' },
];

const GRANULARITY_OPTIONS: Array<{ key: AnalyticsGranularity; label: string }> = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

const INITIAL_SAVED_CONFIGS: SavedReportConfig[] = [
  {
    id: 'cfg-1',
    reportType: 'Sales Report',
    rangeLabel: 'Last 30 Days',
    storeScope: 'All Stores (4)',
    savedAt: 'Nov 30, 2026',
  },
];

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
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
  onNavigateMarketing,
  onNavigateAiAssistant,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Analytics Filters & View State
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');
  const [dateRange, setDateRange] = useState<AnalyticsDateRangeOption>('30d');
  const [comparePeriod, setComparePeriod] = useState(true);
  const [uiState, setUiState] = useState<AnalyticsPreviewState>('live');
  const [activeTab, setActiveTab] = useState<AnalyticsTabKey>('overview');
  const [granularity, setGranularity] = useState<AnalyticsGranularity>('daily');
  const [updatedLabel, setUpdatedLabel] = useState('04:50 AM');
  const [activeChartReadout, setActiveChartReadout] = useState<string | null>(null);

  // Report Builder State
  const [reportType, setReportType] = useState<AnalyticsReportType>('Sales Report');
  const [reportRange, setReportRange] = useState<string>('Last 30 Days');
  const [reportStoreScope, setReportStoreScope] = useState<string>('All Stores (4)');
  const [savedConfigs, setSavedConfigs] = useState<SavedReportConfig[]>(INITIAL_SAVED_CONFIGS);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const snapshot = useMemo(
    () => computeAnalyticsSnapshot(selectedStore, dateRange),
    [selectedStore, dateRange],
  );

  const chartSeries = useMemo(
    () => getRevenueChartSeries(granularity, selectedStore, dateRange),
    [granularity, selectedStore, dateRange],
  );

  const filteredProducts = useMemo(
    () =>
      filterProductRankings(
        PRODUCT_PERFORMANCE_ROWS,
        selectedStore,
        productSearch.trim() || globalSearch,
      ),
    [selectedStore, productSearch, globalSearch],
  );

  const handleStoreChange = (nextStore: DashboardStoreId) => {
    setSelectedStore(nextStore);
    const label =
      ANALYTICS_STORE_OPTIONS.find((item) => item.id === nextStore)?.label ?? 'All Stores (4)';
    setReportStoreScope(label);
    setActiveChartReadout(null);
    showToast(`Filtered analytics to ${label}`);
  };

  const handleAnalyticsDateChange = (nextRange: AnalyticsDateRangeOption) => {
    setDateRange(nextRange);
    const label =
      ANALYTICS_DATE_RANGE_OPTIONS.find((item) => item.id === nextRange)?.label ?? 'Last 30 Days';
    setReportRange(label);
    setActiveChartReadout(null);
    showToast(`Updated reporting window to ${label}`);
  };

  const handleTopbarDateChange = (nextTopbarRange: DashboardDateRange) => {
    handleAnalyticsDateChange(mapTopbarDateToAnalytics(nextTopbarRange));
  };

  const handleRefresh = () => {
    const formattedTime = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    setUpdatedLabel(formattedTime);
    showToast('Analytics metrics refreshed');
  };

  const handleResetFilters = () => {
    setSelectedStore('all');
    setDateRange('30d');
    setReportStoreScope('All Stores (4)');
    setReportRange('Last 30 Days');
    setGlobalSearch('');
    setProductSearch('');
    setUiState('live');
    showToast('Filters reset to All Stores (Last 30 Days)');
  };

  const handleExportCsv = () => {
    const csvContent = generateAnalyticsReportCsv(reportType, reportStoreScope, reportRange);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const slug = reportType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    anchor.href = url;
    anchor.download = `matjarix-${slug}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast(`Exported ${reportType} (CSV)`);
  };

  const handleExportPdf = () => {
    showToast(`Prepared ${reportType} summary (PDF)`);
  };

  const handleSaveReportConfig = () => {
    const newConfig: SavedReportConfig = {
      id: `cfg-${Date.now()}`,
      reportType,
      rangeLabel: reportRange,
      storeScope: reportStoreScope,
      savedAt: 'Just now',
    };
    setSavedConfigs((prev) => [newConfig, ...prev]);
    showToast(`Saved "${reportType}" preset`);
  };

  const handleSidebarSection = (sectionId: string, label: string) => {
    if (sectionId === 'sales-overview') {
      showToast('Already viewing Analytics & Reports');
      return;
    }
    if (sectionId === 'overview' || sectionId === 'inventory-alerts') {
      onNavigateDashboard();
      return;
    }
    showToast(`${label} synchronized with ${snapshot.storeLabel}`);
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Shared Left Sidebar */}
      <DashboardSidebar
        activePage="analytics"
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
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateSection={handleSidebarSection}
      />

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          selectedStore={selectedStore}
          onStoreChange={handleStoreChange}
          dateRange={mapAnalyticsDateToTopbar(dateRange)}
          onDateRangeChange={handleTopbarDateChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        <main className="flex-1 px-4 sm:px-6 py-6 pb-24 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {/* Analytics Overview Header */}
          <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                Analytics &amp; Reports
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Track business performance, discover trends, and turn store data into actionable
                insights.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                id="filter-date-select"
                aria-label="Reporting date range"
                value={dateRange}
                onChange={(e) =>
                  handleAnalyticsDateChange(e.target.value as AnalyticsDateRangeOption)
                }
                className="px-2.5 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                {ANALYTICS_DATE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                id="filter-store-select"
                aria-label="Filter by store"
                value={selectedStore}
                onChange={(e) => handleStoreChange(e.target.value as DashboardStoreId)}
                className="px-2.5 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                {ANALYTICS_STORE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-border bg-surface font-label text-label-md text-on-surface cursor-pointer">
                <input
                  id="compare-period-toggle"
                  type="checkbox"
                  checked={comparePeriod}
                  onChange={(e) => setComparePeriod(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="whitespace-nowrap">Compare Period</span>
              </label>

              <button
                id="refresh-data-btn"
                type="button"
                aria-label="Refresh analytics data"
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
                <span>Refresh</span>
              </button>

              <button
                id="export-report-header-btn"
                type="button"
                onClick={() => {
                  setUiState('live');
                  setActiveTab('reports');
                  showToast('Opened Reports & Export Builder');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Report</span>
              </button>
            </div>
          </section>

          {/* Reporting Context & UI State Switcher Bar */}
          <section className="bg-surface border border-border rounded-md px-4 py-2.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-body-sm text-slate-warm">
              <span
                id="ctx-period"
                className="inline-flex items-center gap-1.5 text-dark-navy font-label text-label-sm whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
                  calendar_today
                </span>
                <span>{snapshot.periodDateLabel}</span>
              </span>
              <span id="ctx-store" className="whitespace-nowrap">
                Store: {snapshot.storeLabel}
              </span>
              <span className="whitespace-nowrap">USD · UTC+03:00</span>
              <span id="ctx-updated" className="tabular-nums whitespace-nowrap">
                Updated: {updatedLabel}
              </span>
            </div>

            <div
              className="flex flex-wrap sm:flex-nowrap items-center gap-1 shrink-0"
              role="tablist"
              aria-label="Interface states"
            >
              {UI_STATE_TABS.map((stateTab) => {
                const isActive = uiState === stateTab.key;
                return (
                  <button
                    key={stateTab.key}
                    type="button"
                    role="tab"
                    data-ui-state={stateTab.key}
                    aria-selected={isActive}
                    onClick={() => setUiState(stateTab.key)}
                    className={`px-2 py-1 rounded font-label text-label-sm whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'bg-background text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    {stateTab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Partial Data Banner */}
          {uiState === 'partial' && (
            <div
              id="partial-data-banner"
              className="rounded-md border border-warning bg-warning-container p-4 flex items-start gap-2.5"
            >
              <span className="material-symbols-outlined text-title-md text-warning shrink-0" aria-hidden="true">
                info
              </span>
              <p className="font-body text-body-sm text-on-warning-container">
                <strong>Partial Analytics Data:</strong> Traffic &amp; Conversion tracking is
                paused for EU Direct. Conversion Rate and Ad Attribution exclude EU Direct until
                storefront pixel sync is restored.
              </p>
            </div>
          )}

          {/* STATE: Loading Skeletons */}
          {uiState === 'loading' && (
            <section id="state-loading" className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2.5"
                  >
                    <div className="h-4 w-28 rounded bg-surface-subtle animate-skeleton" />
                    <div className="h-8 w-36 rounded bg-surface-subtle animate-skeleton" />
                    <div className="h-3 w-44 rounded bg-surface-subtle animate-skeleton" />
                  </div>
                ))}
              </div>
              <div className="bg-surface border border-border rounded-md p-6 h-64 flex flex-col justify-between">
                <div className="h-5 w-48 rounded bg-surface-subtle animate-skeleton" />
                <div className="h-40 w-full rounded bg-surface-subtle animate-skeleton" />
              </div>
            </section>
          )}

          {/* STATE: Empty */}
          {uiState === 'empty' && (
            <section
              id="state-empty"
              className="bg-surface border border-border rounded-md p-12 flex flex-col items-center justify-center text-center gap-2.5"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-subtle text-slate-warm">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  bar_chart
                </span>
              </span>
              <h2 className="font-headline text-title-lg text-dark-navy">
                No analytics data for this period
              </h2>
              <p className="font-body text-body-sm text-slate-warm max-w-md">
                No transactions or traffic events were recorded for the selected store and date
                range. Try expanding the date window or selecting All Stores.
              </p>
              <button
                type="button"
                id="empty-reset-btn"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
              >
                Reset Filters
              </button>
            </section>
          )}

          {/* STATE: Error */}
          {uiState === 'error' && (
            <section
              id="state-error"
              className="bg-error-container border border-error rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-title-lg text-error shrink-0" aria-hidden="true">
                  error
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-error-container">
                    Unable to load analytics warehouse
                  </h2>
                  <p className="font-body text-body-sm text-on-error-container">
                    Query timed out while aggregating store metrics. Please retry in a moment.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="error-retry-btn"
                onClick={() => {
                  setUiState('live');
                  showToast('Analytics refreshed');
                }}
                className="px-4 py-2 rounded bg-error text-on-error hover:bg-dark-navy font-label text-label-md cursor-pointer shrink-0"
              >
                Retry Query
              </button>
            </section>
          )}

          {/* STATE: Restricted */}
          {uiState === 'restricted' && (
            <section
              id="state-restricted"
              className="bg-warning-container border border-warning rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-title-lg text-warning shrink-0" aria-hidden="true">
                  lock
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-warning-container">
                    Permission Restricted for Financial &amp; Export Analytics
                  </h2>
                  <p className="font-body text-body-sm text-on-warning-container">
                    Your role has view access to Store Overview only. Gross Profit, Payment Volumes,
                    and CSV/PDF Exports require Analytics Admin permission.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="restricted-return-btn"
                onClick={() => setUiState('live')}
                className="px-4 py-2 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer shrink-0"
              >
                Back to Live View
              </button>
            </section>
          )}

          {/* LIVE / PARTIAL ANALYTICS CONTENT */}
          {(uiState === 'live' || uiState === 'partial') && (
            <div id="live-analytics-container" className="flex flex-col gap-6">
              {/* 6 Key Performance Indicators */}
              <section
                aria-label="Key Performance Indicators"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch"
              >
                {snapshot.kpis.map((kpi) => {
                  const isPartialConv = uiState === 'partial' && kpi.id === 'conversion';
                  return (
                    <article
                      key={kpi.id}
                      className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2.5 h-full"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-accent text-on-accent shrink-0">
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {kpi.icon}
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            id={kpi.id === 'conversion' ? 'kpi-conv-badge' : undefined}
                            className={`px-1.5 py-0.5 rounded font-label text-label-sm tabular-nums whitespace-nowrap ${
                              isPartialConv
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-success-container text-on-success-container'
                            }`}
                          >
                            {isPartialConv ? 'Partial' : kpi.deltaBadge}
                          </span>
                          <button
                            type="button"
                            title={kpi.tooltip}
                            aria-label={`${kpi.title} definition`}
                            onClick={() => showToast(kpi.tooltip)}
                            className="text-slate-warm hover:text-dark-navy cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              info
                            </span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <h2 className="font-label text-label-md text-slate-warm">{kpi.title}</h2>
                        <div className="flex items-end justify-between gap-2 mt-1">
                          <div>
                            <p
                              id={
                                kpi.id === 'revenue'
                                  ? 'kpi-revenue'
                                  : kpi.id === 'orders'
                                    ? 'kpi-orders'
                                    : kpi.id === 'aov'
                                      ? 'kpi-aov'
                                      : kpi.id === 'conversion'
                                        ? 'kpi-conv'
                                        : kpi.id === 'customers'
                                          ? 'kpi-customers'
                                          : 'kpi-profit'
                              }
                              className="font-headline text-headline-sm text-dark-navy tabular-nums"
                            >
                              {kpi.value}
                            </p>
                            {comparePeriod && (
                              <p className="compare-caption font-body text-body-sm text-slate-warm tabular-nums">
                                {isPartialConv
                                  ? 'EU Direct pixel paused · US/GCC active'
                                  : kpi.compareText}
                              </p>
                            )}
                          </div>
                          <svg
                            width="72"
                            height="28"
                            viewBox="0 0 72 28"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0"
                          >
                            <polyline
                              points={kpi.sparklinePoints}
                              stroke={kpi.sparklineColor}
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Secondary Analytics Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Analytics categories"
                className="bg-surface border border-border rounded-md p-1.5 flex flex-wrap items-center gap-1"
              >
                {ANALYTICS_TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  const isReports = tab.key === 'reports';
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      data-analytics-tab={tab.key}
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.key)}
                      className={`analytics-tab px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-dark-navy text-on-dark-navy'
                          : isReports
                            ? 'text-primary hover:bg-accent-subtle'
                            : 'text-slate-warm hover:bg-surface-subtle hover:text-on-surface'
                      } ${isReports ? 'sm:ml-auto' : ''}`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* PANEL 1: Overview */}
              {activeTab === 'overview' && (
                <section id="panel-overview" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                    {/* Revenue Over Time Chart (2 cols) */}
                    <article className="lg:col-span-2 bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-headline text-title-lg text-dark-navy">
                            Revenue Over Time
                          </h2>
                          <p className="font-body text-body-sm text-slate-warm">
                            {comparePeriod
                              ? 'Current period vs. previous period net sales (USD)'
                              : 'Current period net sales (USD)'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {GRANULARITY_OPTIONS.map((opt) => {
                            const isSelected = granularity === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                data-granularity={opt.key}
                                onClick={() => {
                                  setGranularity(opt.key);
                                  setActiveChartReadout(null);
                                  showToast(`Switched chart granularity to ${opt.key}`);
                                }}
                                className={`granularity-btn px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${
                                  isSelected
                                    ? 'bg-primary text-on-primary'
                                    : 'bg-background text-on-surface hover:bg-surface-subtle'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Chart Legend + Interactive Point Readout */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-4 font-label text-label-sm text-slate-warm">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3 h-1 rounded bg-primary inline-block" />
                            <span>Current Period ({chartSeries.currentTotalLabel})</span>
                          </span>
                          {comparePeriod && (
                            <span className="compare-caption inline-flex items-center gap-1.5">
                              <span className="w-3 h-1 rounded bg-slate-warm inline-block" />
                              <span>Previous Period ({chartSeries.previousTotalLabel})</span>
                            </span>
                          )}
                        </div>
                        {activeChartReadout && (
                          <span className="px-2 py-0.5 rounded bg-accent text-on-accent font-label text-label-sm tabular-nums">
                            {activeChartReadout}
                          </span>
                        )}
                      </div>

                      {/* Responsive SVG Line Chart */}
                      <div className="w-full overflow-x-auto">
                        <svg
                          id="analytics-revenue-svg"
                          viewBox="0 0 640 220"
                          className="w-full min-w-[460px] h-52"
                          role="img"
                          aria-label="Revenue over time line chart"
                        >
                          <line x1="48" y1="20" x2="620" y2="20" stroke="#E5E9E7" strokeWidth="1" />
                          <line x1="48" y1="65" x2="620" y2="65" stroke="#E5E9E7" strokeWidth="1" />
                          <line x1="48" y1="110" x2="620" y2="110" stroke="#E5E9E7" strokeWidth="1" />
                          <line x1="48" y1="155" x2="620" y2="155" stroke="#E5E9E7" strokeWidth="1" />
                          <line x1="48" y1="190" x2="620" y2="190" stroke="#CBD5D1" strokeWidth="1" />

                          <text x="6" y="24" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.yAxisLabels[0]}
                          </text>
                          <text x="6" y="69" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.yAxisLabels[1]}
                          </text>
                          <text x="6" y="114" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.yAxisLabels[2]}
                          </text>
                          <text x="6" y="159" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.yAxisLabels[3]}
                          </text>
                          <text x="6" y="194" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.yAxisLabels[4]}
                          </text>

                          {comparePeriod && (
                            <polyline
                              points={chartSeries.previousPoints}
                              fill="none"
                              stroke="#5A687A"
                              strokeWidth="2"
                              strokeDasharray="5 4"
                            />
                          )}

                          <polygon
                            points={chartSeries.areaPolygonPoints}
                            fill="#DDF3EC"
                            opacity="0.55"
                          />
                          <polyline
                            points={chartSeries.currentPoints}
                            fill="none"
                            stroke="#087F6A"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          {chartSeries.highlightDots.map((dot) => (
                            <circle
                              key={dot.label}
                              cx={dot.cx}
                              cy={dot.cy}
                              r={dot.dark ? 4.5 : 4}
                              fill={dot.dark ? '#101C2C' : '#087F6A'}
                              className="cursor-pointer"
                              onClick={() => setActiveChartReadout(`${dot.label}: ${dot.value}`)}
                            />
                          ))}

                          <text x="50" y="210" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.xAxisLabels[0]}
                          </text>
                          <text x="205" y="210" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.xAxisLabels[1]}
                          </text>
                          <text x="365" y="210" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.xAxisLabels[2]}
                          </text>
                          <text x="575" y="210" fill="#5A687A" fontSize="11" fontFamily="Inter, sans-serif">
                            {chartSeries.xAxisLabels[3]}
                          </text>
                        </svg>
                      </div>
                    </article>

                    {/* Sales by Store */}
                    <article className="bg-surface border border-border rounded-md p-6 flex flex-col justify-between gap-4">
                      <div>
                        <h2 className="font-headline text-title-lg text-dark-navy">Sales by Store</h2>
                        <p className="font-body text-body-sm text-slate-warm">
                          Share of net revenue across active storefronts
                        </p>
                      </div>

                      <div className="flex flex-col gap-4">
                        {snapshot.storeBreakdown.map((store) => (
                          <div key={store.storeId} className="flex flex-col gap-1">
                            <div className="flex justify-between gap-2 font-label text-label-md">
                              <span className="text-dark-navy truncate">{store.name}</span>
                              <span className="tabular-nums text-dark-navy whitespace-nowrap">
                                {store.revenueLabel} ({store.shareLabel})
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                              <div
                                className={`h-full rounded-full ${store.barColorClass}`}
                                style={{ width: `${store.widthPercent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                        <span className="font-body text-body-sm text-slate-warm">
                          Top Category: Electronics
                        </span>
                        <button
                          type="button"
                          data-jump-tab="sales"
                          onClick={() => setActiveTab('sales')}
                          className="font-label text-label-md text-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Full Sales View
                        </button>
                      </div>
                    </article>
                  </div>

                  {/* Order Lifecycle Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-slate-warm uppercase">
                        Completed Orders
                      </span>
                      <p className="font-headline text-headline-sm text-success tabular-nums">
                        {snapshot.orderLifecycle.completed}
                      </p>
                      <span className="font-body text-body-sm text-slate-warm tabular-nums">
                        {snapshot.orderLifecycle.completedRate}
                      </span>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-slate-warm uppercase">
                        Pending Fulfillment
                      </span>
                      <p className="font-headline text-headline-sm text-warning tabular-nums">
                        {snapshot.orderLifecycle.pending}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigateOrders('Pending')}
                        className="self-start font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Review in Orders
                      </button>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-slate-warm uppercase">
                        Cancelled
                      </span>
                      <p className="font-headline text-headline-sm text-dark-navy tabular-nums">
                        {snapshot.orderLifecycle.cancelled}
                      </p>
                      <span className="font-body text-body-sm text-slate-warm tabular-nums">
                        {snapshot.orderLifecycle.cancelledRate}
                      </span>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-slate-warm uppercase">
                        Refunded
                      </span>
                      <p className="font-headline text-headline-sm text-error tabular-nums">
                        {snapshot.orderLifecycle.refunded}
                      </p>
                      <span className="font-body text-body-sm text-slate-warm tabular-nums">
                        {snapshot.orderLifecycle.refundedVolume}
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {/* PANEL 2: Sales */}
              {activeTab === 'sales' && (
                <section id="panel-sales" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <article className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Sales by Product Category
                      </h2>
                      <div className="flex flex-col gap-2.5">
                        {snapshot.categoryBreakdown.map((cat) => (
                          <div key={cat.name} className="flex flex-col gap-1.5">
                            <div className="flex justify-between font-body text-body-sm">
                              <span>{cat.name}</span>
                              <span className="font-label tabular-nums">{cat.revenueLabel}</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                              <div
                                className={`h-full rounded-full ${cat.barColorClass}`}
                                style={{ width: `${cat.sharePercent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>

                    <article className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Sales by Channel &amp; Payment Method
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-body text-body-sm">
                        {snapshot.channelBreakdown.map((item) => (
                          <div
                            key={item.title}
                            className="rounded border border-border bg-background p-4 flex flex-col gap-1"
                          >
                            <span className="font-label text-label-sm text-slate-warm uppercase">
                              {item.title}
                            </span>
                            <p className="font-headline text-title-lg text-dark-navy tabular-nums">
                              {item.value}
                            </p>
                            <span className="text-slate-warm tabular-nums">{item.subtitle}</span>
                          </div>
                        ))}
                      </div>
                    </article>
                  </div>
                </section>
              )}

              {/* PANEL 3: Products */}
              {activeTab === 'products' && (
                <section id="panel-products" className="analytics-panel flex flex-col gap-6">
                  <article className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-headline text-title-lg text-dark-navy">
                          Product Performance Ranking
                        </h2>
                        <p className="font-body text-body-sm text-slate-warm">
                          Top-performing and lowest-performing SKUs with conversion and return
                          tracking.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <span
                            className="material-symbols-outlined text-title-md text-slate-warm absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          >
                            search
                          </span>
                          <input
                            id="analytics-product-search"
                            type="search"
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                            placeholder="Filter SKUs or category..."
                            aria-label="Filter product rankings"
                            className="pl-8 pr-3 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary w-56"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={onNavigateProducts}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded border border-border bg-background hover:bg-surface-subtle font-label text-label-md text-primary cursor-pointer"
                        >
                          <span>Open Product Catalog</span>
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            open_in_new
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-border bg-background">
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                              Product
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                              Category
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                              Units Sold
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                              Revenue
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                              Conv. Rate
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                              Return Rate
                            </th>
                            <th className="px-4 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                              Tier
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border font-body text-body-sm">
                          {filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-4 py-8 text-center text-slate-warm">
                                No matching SKUs for the current search or store filter.
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map((row) => (
                              <tr key={row.sku} className="hover:bg-background">
                                <td className="px-4 py-2.5 whitespace-nowrap">
                                  <div className="flex items-center gap-2.5">
                                    <span
                                      className={`w-9 h-9 rounded inline-flex items-center justify-center shrink-0 ${row.iconBgClass}`}
                                    >
                                      <span
                                        className="material-symbols-outlined text-title-md"
                                        aria-hidden="true"
                                      >
                                        {row.icon}
                                      </span>
                                    </span>
                                    <div>
                                      <p className="font-label text-label-md text-dark-navy">
                                        {row.name}
                                      </p>
                                      <p className="font-mono text-mono-sm text-slate-warm">
                                        {row.sku}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-2.5 whitespace-nowrap text-slate-warm">
                                  {row.category}
                                </td>
                                <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">
                                  {row.unitsSold}
                                </td>
                                <td className="px-4 py-2.5 text-right font-label tabular-nums whitespace-nowrap">
                                  {row.revenue}
                                </td>
                                <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">
                                  {row.conversionRate}
                                </td>
                                <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">
                                  {row.returnRate}
                                </td>
                                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 rounded font-label text-label-sm ${
                                      row.tier === 'Top Seller'
                                        ? 'bg-success-container text-on-success-container'
                                        : row.tier === 'Low Performer'
                                          ? 'bg-warning-container text-on-warning-container'
                                          : 'bg-surface-subtle text-slate-warm'
                                    }`}
                                  >
                                    {row.tier}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </article>
                </section>
              )}

              {/* PANEL 4: Customers */}
              {activeTab === 'customers' && (
                <section id="panel-customers" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {snapshot.customerStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1"
                      >
                        <span className="font-label text-label-sm text-slate-warm uppercase">
                          {stat.label}
                        </span>
                        <p
                          className={`font-headline text-headline-sm tabular-nums ${stat.valueClass ?? 'text-dark-navy'}`}
                        >
                          {stat.value}
                        </p>
                        <span
                          className={`font-body text-body-sm ${stat.captionClass ?? 'text-slate-warm'}`}
                        >
                          {stat.caption}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-surface border border-border rounded-md p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Customer Segments &amp; Geography
                      </h2>
                      <p className="font-body text-body-sm text-slate-warm">
                        VIP (18% · $112k), Repeat (46% · $124k), First-Time (36% · $48k) · Top
                        markets: UAE, KSA, UK, Germany.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onNavigateCustomers}
                      className="px-4 py-2 rounded border border-border bg-background hover:bg-surface-subtle font-label text-label-md text-primary cursor-pointer"
                    >
                      Open Customer Directory
                    </button>
                  </div>
                </section>
              )}

              {/* PANEL 5: Inventory */}
              {activeTab === 'inventory' && (
                <section id="panel-inventory" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {snapshot.inventoryStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1"
                      >
                        <span className="font-label text-label-sm text-slate-warm uppercase">
                          {stat.label}
                        </span>
                        <p
                          className={`font-headline text-headline-sm tabular-nums ${stat.valueClass ?? 'text-dark-navy'}`}
                        >
                          {stat.value}
                        </p>
                        <span
                          className={`font-body text-body-sm ${stat.captionClass ?? 'text-slate-warm'}`}
                        >
                          {stat.caption}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-surface border border-border rounded-md p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Stock Health &amp; Slow-Moving Items
                      </h2>
                      <p className="font-body text-body-sm text-slate-warm">
                        92.4% of catalog is healthy; 18 SKUs require reorder or clearance review.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateInventory('stock-levels')}
                      className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      Manage Inventory
                    </button>
                  </div>
                </section>
              )}

              {/* PANEL 6: Marketing */}
              {activeTab === 'marketing' && (
                <section id="panel-marketing" className="analytics-panel flex flex-col gap-6">
                  <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-headline text-title-lg text-dark-navy">
                          Campaign &amp; Attribution Performance
                        </h2>
                        <p className="font-body text-body-sm text-slate-warm">
                          Distinguishes direct coupon tracking from multi-touch estimated
                          attribution.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onNavigateMarketing}
                        className="px-4 py-1.5 rounded border border-border bg-background hover:bg-surface-subtle font-label text-label-md text-primary cursor-pointer"
                      >
                        Open Marketing
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {snapshot.marketingStats.map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded border border-border bg-background p-4"
                        >
                          <span className="font-label text-label-sm text-slate-warm">
                            {stat.label}
                          </span>
                          <p className="font-headline text-title-lg text-dark-navy tabular-nums mt-1 mb-1">
                            {stat.value}
                          </p>
                          <span
                            className={`px-1.5 py-0.5 rounded font-label text-label-sm ${
                              stat.badgeTone === 'success'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-accent text-on-accent'
                            }`}
                          >
                            {stat.badge}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* PANEL 7: Payments */}
              {activeTab === 'payments' && (
                <section id="panel-payments" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {snapshot.paymentStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-surface border border-border rounded-md p-4"
                      >
                        <span className="font-label text-label-sm text-slate-warm uppercase">
                          {stat.label}
                        </span>
                        <p
                          className={`font-headline text-headline-sm tabular-nums mt-1 ${stat.valueClass ?? 'text-dark-navy'}`}
                        >
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-surface border border-border rounded-md p-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-body text-body-sm text-slate-warm">
                      Payment distribution: Cards 68.4% · Apple Pay 19.2% · Tabby BNPL 12.4%.
                    </p>
                    <button
                      type="button"
                      onClick={onNavigatePayments}
                      className="px-4 py-2 rounded border border-border bg-background hover:bg-surface-subtle font-label text-label-md text-primary cursor-pointer"
                    >
                      Manage Payments
                    </button>
                  </div>
                </section>
              )}

              {/* PANEL 8: Shipping */}
              {activeTab === 'shipping' && (
                <section id="panel-shipping" className="analytics-panel flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {snapshot.shippingStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-surface border border-border rounded-md p-4"
                      >
                        <span className="font-label text-label-sm text-slate-warm uppercase">
                          {stat.label}
                        </span>
                        <p
                          className={`font-headline text-headline-sm tabular-nums mt-1 ${stat.valueClass ?? 'text-dark-navy'}`}
                        >
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-surface border border-border rounded-md p-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-body text-body-sm text-slate-warm">
                      Provider SLA: DHL Express (98.1% on-time) · Aramex (95.6% on-time) · FedEx
                      (96.4% on-time).
                    </p>
                    <button
                      type="button"
                      onClick={onNavigateShipping}
                      className="px-4 py-2 rounded border border-border bg-background hover:bg-surface-subtle font-label text-label-md text-primary cursor-pointer"
                    >
                      Manage Shipping
                    </button>
                  </div>
                </section>
              )}

              {/* PANEL 9: Reports & Export */}
              {activeTab === 'reports' && (
                <section id="panel-reports" className="analytics-panel flex flex-col gap-6">
                  <article className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-headline text-title-lg text-dark-navy">
                          Reports &amp; Export Builder
                        </h2>
                        <p className="font-body text-body-sm text-slate-warm">
                          Select a report type, preview data, and export as CSV or PDF.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          id="export-csv-btn"
                          onClick={handleExportCsv}
                          className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                        >
                          Export CSV
                        </button>
                        <button
                          type="button"
                          id="export-pdf-btn"
                          onClick={handleExportPdf}
                          className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                        >
                          Export PDF
                        </button>
                        <button
                          type="button"
                          id="save-report-cfg-btn"
                          onClick={handleSaveReportConfig}
                          className="px-4 py-2 rounded border border-border bg-surface text-primary hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                        >
                          Save Config
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="report-type-select"
                          className="font-label text-label-md text-on-surface"
                        >
                          Report Type
                        </label>
                        <select
                          id="report-type-select"
                          value={reportType}
                          onChange={(e) => setReportType(e.target.value as AnalyticsReportType)}
                          className="px-2.5 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {ANALYTICS_REPORT_TYPES.map((rt) => (
                            <option key={rt} value={rt}>
                              {rt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="report-range-select"
                          className="font-label text-label-md text-on-surface"
                        >
                          Date Range
                        </label>
                        <select
                          id="report-range-select"
                          value={reportRange}
                          onChange={(e) => setReportRange(e.target.value)}
                          className="px-2.5 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="Last 30 Days">Last 30 Days</option>
                          <option value="Last 7 Days">Last 7 Days</option>
                          <option value="Last 90 Days">Last 90 Days</option>
                          <option value="This Month">This Month</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="report-store-select"
                          className="font-label text-label-md text-on-surface"
                        >
                          Store Scope
                        </label>
                        <select
                          id="report-store-select"
                          value={reportStoreScope}
                          onChange={(e) => setReportStoreScope(e.target.value)}
                          className="px-2.5 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {ANALYTICS_STORE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.label}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {savedConfigs.length > 0 && (
                      <div className="pt-3 border-t border-border flex flex-col gap-2">
                        <p className="font-label text-label-sm text-slate-warm uppercase">
                          Saved Report Configurations ({savedConfigs.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {savedConfigs.map((cfg) => (
                            <div
                              key={cfg.id}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-border bg-background font-body text-body-sm"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setReportType(cfg.reportType);
                                  setReportRange(cfg.rangeLabel);
                                  setReportStoreScope(cfg.storeScope);
                                  showToast(`Loaded "${cfg.reportType}"`);
                                }}
                                className="font-label text-label-sm text-dark-navy hover:text-primary cursor-pointer text-left"
                              >
                                {cfg.reportType} · {cfg.storeScope} ({cfg.rangeLabel})
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove saved ${cfg.reportType}`}
                                onClick={() =>
                                  setSavedConfigs((prev) => prev.filter((item) => item.id !== cfg.id))
                                }
                                className="text-slate-warm hover:text-error cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                                  close
                                </span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          id="toast-banner"
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-dark-navy text-on-dark-navy px-4 py-2 rounded-md shadow-lg border border-dark-navy-muted flex items-center gap-2"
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
