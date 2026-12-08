import React, { useState } from 'react';
import { DashboardAnalyticsRow } from './DashboardAnalyticsRow';
import { DashboardOperationsRow } from './DashboardOperationsRow';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardTopbar } from './DashboardTopbar';
import type {
  DashboardDateRange,
  DashboardStoreId,
  DashboardViewState,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';

interface DashboardPageProps {
  onBackToLanding: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments?: () => void;
  onNavigateShipping?: () => void;
  onNavigateMarketing?: () => void;
  onNavigateAiAssistant?: () => void;
  onNavigateAnalytics?: () => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onBackToLanding,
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
  onNavigateAnalytics,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [viewState, setViewState] = useState<DashboardViewState>('live');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');
  const [dateRange, setDateRange] = useState<DashboardDateRange>('30d');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const jumpToSection = (sectionId: string, label?: string) => {
    if (viewState !== 'live') {
      setViewState('live');
    }
    window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (label) {
        setToastMessage(`${label} view is active in Velnix Retail Group workspace.`);
      }
    }, 30);
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <DashboardSidebar
        activePage="dashboard"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onBackToLanding={onBackToLanding}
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
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={jumpToSection}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedStore={selectedStore}
          onStoreChange={setSelectedStore}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Action Toast Banner */}
          {toastMessage && (
            <div
              id="dashboard-toast"
              role="status"
              aria-live="polite"
              className="rounded-md p-4 border border-primary bg-accent text-on-accent flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-md">{toastMessage}</span>
              </div>
              <button
                id="dismiss-toast-btn"
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss message"
                className="text-on-accent hover:opacity-75 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* A. Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-headline text-headline-md text-dark-navy">Dashboard</h1>
                <span className="font-label text-label-md text-secondary-text">
                  Velnix Retail Group · 4 Storefronts
                </span>
              </div>
              <p className="font-body text-body-md text-slate-warm">
                Welcome back, Layla — Here&apos;s an overview of your store&apos;s performance and activity.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* View State Switcher for Prototype Inspection */}
              <div
                className="inline-flex rounded border border-border bg-surface p-0.5"
                role="group"
                aria-label="Dashboard state preview"
              >
                {(['live', 'loading', 'empty'] as DashboardViewState[]).map((stateKey) => {
                  const active = viewState === stateKey;
                  return (
                    <button
                      key={stateKey}
                      type="button"
                      onClick={() => setViewState(stateKey)}
                      className={`px-2 py-1 rounded-sm font-label text-label-sm capitalize cursor-pointer ${
                        active
                          ? 'bg-dark-navy text-on-dark-navy'
                          : 'text-secondary-text hover:text-on-surface'
                      }`}
                    >
                      {stateKey}
                    </button>
                  );
                })}
              </div>

              <button
                id="export-report-btn"
                type="button"
                onClick={() =>
                  setToastMessage('Report summary prepared for the selected store and date range.')
                }
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-lg">Export Report</span>
              </button>
            </div>
          </section>

          {/* LOADING STATE SKELETON */}
          {viewState === 'loading' && (
            <section
              id="dashboard-skeleton-state"
              className="flex flex-col gap-6"
              aria-label="Loading dashboard data"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4"
                  >
                    <div className="h-4 w-24 rounded bg-surface-subtle animate-skeleton" />
                    <div className="h-8 w-32 rounded bg-surface-subtle animate-skeleton" />
                    <div className="h-3 w-28 rounded bg-surface-subtle animate-skeleton" />
                  </div>
                ))}
              </div>
              <div className="bg-surface border border-border rounded-md p-6 h-64 flex items-center justify-center">
                <span className="font-body text-body-md text-secondary-text">
                  Loading sales analytics and order metrics...
                </span>
              </div>
            </section>
          )}

          {/* EMPTY STATE */}
          {viewState === 'empty' && (
            <section
              id="dashboard-empty-state"
              className="bg-surface border border-border rounded-md p-12 flex flex-col items-center justify-center text-center gap-4"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  storefront
                </span>
              </div>
              <div className="max-w-md flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-dark-navy">
                  No store activity yet
                </h2>
                <p className="font-body text-body-md text-secondary-text">
                  Once your store receives orders or you add products to your catalog, sales performance and AI insights will appear here.
                </p>
              </div>
              <button
                id="restore-live-btn"
                type="button"
                onClick={() => setViewState('live')}
                className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                <span>Add First Product</span>
              </button>
            </section>
          )}

          {/* LIVE DASHBOARD CONTENT */}
          {viewState === 'live' && (
            <div id="dashboard-live-content" className="flex flex-col gap-6">
              <DashboardAnalyticsRow
                selectedStore={selectedStore}
                dateRange={dateRange}
                onJumpToSection={(id) => jumpToSection(id)}
                onShowToast={setToastMessage}
              />

              <DashboardOperationsRow
                searchQuery={searchQuery}
                onJumpToSection={(id) => jumpToSection(id)}
                onNavigateProducts={onNavigateProducts}
                onShowToast={setToastMessage}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
