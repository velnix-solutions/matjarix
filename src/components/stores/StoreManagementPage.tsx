import React, { useMemo, useState } from 'react';
import { INITIAL_MANAGED_STORES, STORE_FILTER_TYPES } from '../../data/storesData';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { AddStoreModal } from './AddStoreModal';
import { ConfirmStoreActionModal } from './ConfirmStoreActionModal';
import { StoreDetailDrawer } from './StoreDetailDrawer';
import type {
  DashboardViewState,
  InventoryTabKey,
  ManagedStore,
  ModalType,
  OrderWorkflowStatus,
  StoreSortBy,
  StoreStatus,
  StoreViewMode,
  WorkspaceId,
} from '../../types';

interface StoreManagementPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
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

interface PendingConfirmAction {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

function getStatusBadgeConfig(status: StoreStatus) {
  if (status === 'Active') {
    return {
      container: 'bg-success-container text-on-success-container',
      dot: 'bg-success',
    };
  }
  if (status === 'Pending Setup') {
    return {
      container: 'bg-warning-container text-on-warning-container',
      dot: 'bg-warning',
    };
  }
  if (status === 'Suspended') {
    return {
      container: 'bg-error-container text-on-error-container',
      dot: 'bg-error',
    };
  }
  return {
    container: 'bg-surface-subtle text-on-surface',
    dot: 'bg-secondary-text',
  };
}

export const StoreManagementPage: React.FC<StoreManagementPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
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
  const [workspaceId, setWorkspaceId] = useState<WorkspaceId>('velnix');
  const [globalSearch, setGlobalSearch] = useState('');

  const [stores, setStores] = useState<ManagedStore[]>(INITIAL_MANAGED_STORES);
  const [viewState, setViewState] = useState<DashboardViewState>('live');
  const [displayMode, setDisplayMode] = useState<StoreViewMode>('grid');
  const [storeSearch, setStoreSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StoreStatus>('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<StoreSortBy>('activity');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [detailStore, setDetailStore] = useState<ManagedStore | null>(null);
  const [confirmAction, setConfirmAction] = useState<PendingConfirmAction | null>(null);

  const totalStores = stores.length;
  const activeStores = stores.filter((s) => s.status === 'Active').length;
  const inactiveStores = stores.filter((s) => s.status === 'Inactive').length;
  const attentionStores = stores.filter(
    (s) => s.status === 'Pending Setup' || s.status === 'Suspended'
  ).length;

  const filteredStores = useMemo(() => {
    const q = (storeSearch || globalSearch).trim().toLowerCase();
    const filtered = stores.filter((s) => {
      const matchQuery =
        !q || s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchType = typeFilter === 'all' || s.type === typeFilter;
      return matchQuery && matchStatus && matchType;
    });

    if (sortBy === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'created') {
      return [...filtered].sort((a, b) => a.created.localeCompare(b.created));
    }
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [stores, storeSearch, globalSearch, statusFilter, typeFilter, sortBy]);

  const clearAllFilters = () => {
    setStoreSearch('');
    setGlobalSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setSortBy('activity');
  };

  const handleToggleStoreStatus = (store: ManagedStore) => {
    const deactivating = store.status === 'Active';
    setConfirmAction({
      title: deactivating ? 'Deactivate Store' : 'Activate Store',
      message: deactivating
        ? `Deactivating "${store.name}" will pause storefront checkout and hide public product listings until reactivated.`
        : `Reactivating "${store.name}" will restore public storefront access.`,
      confirmLabel: deactivating ? 'Deactivate' : 'Activate',
      onConfirm: () => {
        const nextStatus: StoreStatus = deactivating ? 'Inactive' : 'Active';
        setStores((prev) =>
          prev.map((item) => (item.id === store.id ? { ...item, status: nextStatus } : item))
        );
        setConfirmAction(null);
        setToastMessage(`${store.name} is now ${nextStatus}.`);
      },
    });
  };

  const handleDeleteStore = (store: ManagedStore) => {
    setConfirmAction({
      title: 'Delete Store',
      message: `Deleting "${store.name}" will permanently remove its storefront configuration and cannot be undone.`,
      confirmLabel: 'Delete Store',
      onConfirm: () => {
        setStores((prev) => prev.filter((item) => item.id !== store.id));
        setConfirmAction(null);
        setToastMessage(`Store "${store.name}" deleted.`);
      },
    });
  };

  const handleCreateStore = (newStore: ManagedStore) => {
    setStores((prev) => [newStore, ...prev]);
    setAddModalOpen(false);
    setViewState('live');
    setToastMessage(`Store "${newStore.name}" created. Complete Store Settings to launch.`);
  };

  const handleSidebarSection = (sectionId: string, label: string) => {
    if (viewState !== 'live') {
      setViewState('live');
    }
    window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        setToastMessage(`${label} module selected for ${workspaceId === 'velnix' ? 'Velnix Retail Group' : 'Velnix Wholesale'}.`);
      }
    }, 30);
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <DashboardSidebar
        activePage="stores"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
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
        onNavigateSection={handleSidebarSection}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          contextMode="stores"
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          workspaceId={workspaceId}
          onWorkspaceChange={(id) => {
            setWorkspaceId(id);
            setToastMessage(
              `Switched workspace view to ${id === 'velnix' ? 'Velnix Retail Group' : 'Velnix Wholesale'}.`
            );
          }}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        {/* Main Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Toast Notification */}
          {toastMessage && (
            <div
              id="store-toast"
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
                aria-label="Dismiss notification"
                className="text-on-accent hover:opacity-75 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Main Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-md text-dark-navy">Store Management</h1>
              <p className="font-body text-body-md text-slate-warm">
                Manage your online stores, monitor their status, and configure your commerce operations from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* State Switcher (Live / Loading / Empty) */}
              <div
                className="inline-flex rounded border border-border bg-surface p-0.5"
                role="group"
                aria-label="Store management state preview"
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
                id="open-add-store-btn"
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-lg">Add New Store</span>
              </button>
            </div>
          </section>

          {/* LOADING STATE SKELETON */}
          {viewState === 'loading' && (
            <section
              id="stores-skeleton-state"
              className="flex flex-col gap-6"
              aria-label="Loading stores"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4"
                  >
                    <div className="h-4 w-24 rounded bg-surface-subtle animate-skeleton" />
                    <div className="h-8 w-16 rounded bg-surface-subtle animate-skeleton" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-6 h-56 animate-skeleton"
                  />
                ))}
              </div>
            </section>
          )}

          {/* NO STORES YET EMPTY STATE */}
          {viewState === 'empty' && (
            <section
              id="stores-empty-state"
              className="bg-surface border border-border rounded-md p-12 flex flex-col items-center justify-center text-center gap-4"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  storefront
                </span>
              </div>
              <div className="max-w-md flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-dark-navy">No Stores Yet</h2>
                <p className="font-body text-body-md text-secondary-text">
                  Create your first store to start managing your e-commerce business with MATJARIX.
                </p>
              </div>
              <button
                id="empty-create-store-btn"
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                <span>Create Your First Store</span>
              </button>
            </section>
          )}

          {/* LIVE STORE MANAGEMENT CONTENT */}
          {viewState === 'live' && (
            <div id="stores-live-content" className="flex flex-col gap-6">
              {/* Store Overview Cards */}
              <section
                aria-label="Store Overview Metrics"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
              >
                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Total Stores
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        storefront
                      </span>
                    </span>
                  </div>
                  <div className="font-headline text-headline-md text-dark-navy tabular-nums">
                    {totalStores}
                  </div>
                  <span className="font-body text-body-sm text-secondary-text">
                    All registered stores
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Active Stores
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-success-container text-on-success-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        check_circle
                      </span>
                    </span>
                  </div>
                  <div className="font-headline text-headline-md text-dark-navy tabular-nums">
                    {activeStores}
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                    <span>Live and accepting orders</span>
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Inactive Stores
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-subtle text-secondary-text">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        pause_circle
                      </span>
                    </span>
                  </div>
                  <div className="font-headline text-headline-md text-dark-navy tabular-nums">
                    {inactiveStores}
                  </div>
                  <span className="font-body text-body-sm text-secondary-text">
                    Paused storefronts
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Attention Required
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-warning-container text-on-warning-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        warning
                      </span>
                    </span>
                  </div>
                  <div className="font-headline text-headline-md text-dark-navy tabular-nums">
                    {attentionStores}
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-warning">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                    <span>Setup or action needed</span>
                  </span>
                </article>
              </section>

              {/* Store Listing Section */}
              <section
                id="stores-section"
                aria-labelledby="your-stores-heading"
                className="flex flex-col gap-4"
              >
                {/* Section Header + View Mode Toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 id="your-stores-heading" className="font-title text-title-lg text-dark-navy">
                    Your Stores
                  </h2>

                  <div
                    className="inline-flex rounded border border-border bg-surface p-0.5 self-start sm:self-auto"
                    role="group"
                    aria-label="Store display mode"
                  >
                    <button
                      id="view-grid-btn"
                      type="button"
                      onClick={() => setDisplayMode('grid')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                        displayMode === 'grid'
                          ? 'bg-primary text-on-primary'
                          : 'text-secondary-text hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        grid_view
                      </span>
                      <span>Grid</span>
                    </button>
                    <button
                      id="view-list-btn"
                      type="button"
                      onClick={() => setDisplayMode('list')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                        displayMode === 'list'
                          ? 'bg-primary text-on-primary'
                          : 'text-secondary-text hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        view_list
                      </span>
                      <span>List</span>
                    </button>
                  </div>
                </div>

                {/* Filter & Search Controls */}
                <div className="bg-surface border border-border rounded-md p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                  <div className="relative flex-1 min-w-0">
                    <span
                      className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      id="store-search-input"
                      type="search"
                      value={storeSearch}
                      onChange={(e) => setStoreSearch(e.target.value)}
                      aria-label="Search stores by name or domain"
                      placeholder="Search stores by name or domain..."
                      className="w-full pl-10 pr-4 py-1 rounded border border-border bg-background text-on-surface placeholder:text-slate-warm font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      id="filter-status"
                      aria-label="Filter by store status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | StoreStatus)}
                      className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                    >
                      <option value="all">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Pending Setup">Pending Setup</option>
                      <option value="Suspended">Suspended</option>
                    </select>

                    <select
                      id="filter-type"
                      aria-label="Filter by store type"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                    >
                      <option value="all">All Types</option>
                      {STORE_FILTER_TYPES.map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>

                    <select
                      id="sort-stores"
                      aria-label="Sort stores"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as StoreSortBy)}
                      className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                    >
                      <option value="activity">Sort: Latest Activity</option>
                      <option value="name">Sort: Name (A–Z)</option>
                      <option value="created">Sort: Creation Date</option>
                    </select>

                    <button
                      id="clear-filters-btn"
                      type="button"
                      onClick={clearAllFilters}
                      className="px-2 py-1 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>

                {/* Search Empty State */}
                {filteredStores.length === 0 ? (
                  <div
                    id="stores-search-empty"
                    className="bg-surface border border-border rounded-md p-8 flex flex-col items-center justify-center text-center gap-2"
                  >
                    <span
                      className="material-symbols-outlined text-headline-sm text-secondary-text"
                      aria-hidden="true"
                    >
                      search_off
                    </span>
                    <p className="font-title text-title-md text-dark-navy">
                      No stores match your search.
                    </p>
                    <button
                      id="clear-search-btn"
                      type="button"
                      onClick={clearAllFilters}
                      className="px-4 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      Clear Search
                    </button>
                  </div>
                ) : displayMode === 'grid' ? (
                  /* A. Store Grid View */
                  <div
                    id="store-grid-view"
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                  >
                    {filteredStores.map((store) => {
                      const badge = getStatusBadgeConfig(store.status);
                      const toggleLabel = store.status === 'Active' ? 'Deactivate' : 'Activate';
                      return (
                        <article
                          key={store.id}
                          className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4"
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-dark-navy text-on-dark-navy font-headline text-title-md shrink-0">
                                  {store.abbr}
                                </span>
                                <div className="min-w-0">
                                  <h3 className="font-title text-title-md text-dark-navy truncate">
                                    {store.name}
                                  </h3>
                                  <p className="font-mono text-mono-sm text-secondary-text truncate">
                                    {store.domain}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm shrink-0 ${badge.container}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                                  aria-hidden="true"
                                />
                                <span>{store.status}</span>
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-body-sm border-t border-border pt-2">
                              <span className="text-secondary-text">{store.type}</span>
                              <span className="text-secondary-text tabular-nums shrink-0">
                                Active {store.activity}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 bg-background rounded p-2">
                              <div>
                                <p className="font-label text-label-sm text-slate-warm">Products</p>
                                <p className="font-label text-label-md text-dark-navy tabular-nums">
                                  {store.products.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="font-label text-label-sm text-slate-warm">Orders</p>
                                <p className="font-label text-label-md text-dark-navy tabular-nums">
                                  {store.orders.toLocaleString()}
                                </p>
                              </div>
                            </div>

                            <p className="font-body text-body-sm text-secondary-text tabular-nums">
                              Created {store.created}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-border">
                            <button
                              type="button"
                              onClick={onNavigateDashboard}
                              className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Open Store
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setDetailStore(store)}
                                className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStoreStatus(store)}
                                className="px-2 py-1 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                              >
                                {toggleLabel}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStore(store)}
                                aria-label={`Delete ${store.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded border border-border text-error hover:bg-error-container cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                                  delete
                                </span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  /* B. Store List View */
                  <div
                    id="store-list-view"
                    className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
                  >
                    <div className="w-full overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-subtle border-b border-border">
                          <tr>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Store
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Domain
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Store Type
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Status
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                            >
                              Products
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                            >
                              Orders
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Created
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Last Activity
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                            >
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredStores.map((store) => {
                            const badge = getStatusBadgeConfig(store.status);
                            return (
                              <tr
                                key={store.id}
                                className="hover:bg-surface-subtle transition-colors duration-state-change"
                              >
                                <td className="px-2 py-2 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-dark-navy text-on-dark-navy font-label text-label-sm">
                                      {store.abbr}
                                    </span>
                                    <span className="font-label text-label-md text-dark-navy">
                                      {store.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap font-mono text-mono-sm text-secondary-text">
                                  {store.domain}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-on-surface">
                                  {store.type}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm shrink-0 ${badge.container}`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                                      aria-hidden="true"
                                    />
                                    <span>{store.status}</span>
                                  </span>
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                                  {store.products.toLocaleString()}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                                  {store.orders.toLocaleString()}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-secondary-text tabular-nums">
                                  {store.created}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-secondary-text tabular-nums">
                                  {store.activity}
                                </td>
                                <td className="px-2 py-2 whitespace-nowrap text-right">
                                  <button
                                    type="button"
                                    onClick={() => setDetailStore(store)}
                                    className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                                  >
                                    Manage
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Add New Store Modal */}
      <AddStoreModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreateStore={handleCreateStore}
      />

      {/* Store Detail Preview Drawer */}
      <StoreDetailDrawer
        store={detailStore}
        onClose={() => setDetailStore(null)}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateProducts={onNavigateProducts}
        onSelectShortcut={(msg) => setToastMessage(msg)}
      />

      {/* Confirmation Dialog */}
      <ConfirmStoreActionModal
        isOpen={Boolean(confirmAction)}
        title={confirmAction?.title ?? ''}
        message={confirmAction?.message ?? ''}
        confirmLabel={confirmAction?.confirmLabel ?? 'Confirm'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => confirmAction?.onConfirm()}
      />
    </div>
  );
};
