import React, { useMemo, useState } from 'react';
import {
  INITIAL_INVENTORY_ITEMS,
  INITIAL_INVENTORY_MOVEMENTS,
  getInventoryStockStatus,
} from '../../data/inventoryData';
import type {
  DashboardStoreId,
  InventoryAdjustmentOp,
  InventoryItem,
  InventoryLocation,
  InventoryMovement,
  InventoryMovementType,
  InventorySortBy,
  InventoryStockStatus,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { BulkInventoryModal, type BulkInventoryOperation } from './BulkInventoryModal';
import { AdjustmentsTabPanel, MovementsTabPanel } from './InventoryMovementsTab';
import { StockAdjustmentDrawer } from './StockAdjustmentDrawer';

interface InventoryPageProps {
  initialTab?: InventoryTabKey;
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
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

const renderStockStatusBadge = (status: InventoryStockStatus) => {
  if (status === 'In Stock') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          check_circle
        </span>
        In Stock
      </span>
    );
  }
  if (status === 'Low Stock') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          warning
        </span>
        Low Stock
      </span>
    );
  }
  if (status === 'Critical Stock') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          priority_high
        </span>
        Critical Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        cancel
      </span>
      Out of Stock
    </span>
  );
};

export const InventoryPage: React.FC<InventoryPageProps> = ({
  initialTab = 'stock-levels',
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');

  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY_ITEMS);
  const [movements, setMovements] = useState<InventoryMovement[]>(INITIAL_INVENTORY_MOVEMENTS);
  const [activeTab, setActiveTab] = useState<InventoryTabKey>(initialTab);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Stock Levels Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InventoryStockStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState<'all' | InventoryLocation>('all');
  const [sortBy, setSortBy] = useState<InventorySortBy>('lowest');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Movements Tab Filters
  const [movSearch, setMovSearch] = useState('');
  const [movTypeFilter, setMovTypeFilter] = useState<'all' | InventoryMovementType>('all');
  const [movDateFilter, setMovDateFilter] = useState<'all' | '7d' | 'today'>('all');

  // Modals & Drawers
  const [adjustDrawerOpen, setAdjustDrawerOpen] = useState(false);
  const [adjustInitialItemId, setAdjustInitialItemId] = useState<string | null>(null);
  const [bulkModalState, setBulkModalState] = useState<{
    open: boolean;
    defaultOp: BulkInventoryOperation;
  }>({ open: false, defaultOp: 'increase' });

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  // KPIs & Alerts
  const metrics = useMemo(() => {
    const totalUnits = inventory.reduce((sum, item) => sum + item.available, 0);
    const lowCount = inventory.filter((item) => {
      const st = getInventoryStockStatus(item);
      return st === 'Low Stock' || st === 'Critical Stock';
    }).length;
    const outCount = inventory.filter(
      (item) => getInventoryStockStatus(item) === 'Out of Stock',
    ).length;
    const totalValue = inventory.reduce((sum, item) => sum + item.available * item.unitCost, 0);

    const alerts = inventory.filter((item) => getInventoryStockStatus(item) !== 'In Stock');
    const distCounts: Record<InventoryStockStatus, number> = {
      'In Stock': inventory.filter((i) => getInventoryStockStatus(i) === 'In Stock').length,
      'Low Stock': inventory.filter((i) => getInventoryStockStatus(i) === 'Low Stock').length,
      'Critical Stock': inventory.filter((i) => getInventoryStockStatus(i) === 'Critical Stock')
        .length,
      'Out of Stock': inventory.filter((i) => getInventoryStockStatus(i) === 'Out of Stock').length,
    };

    return { totalUnits, lowCount, outCount, totalValue, alerts, distCounts };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();
    const list = inventory.filter((item) => {
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.sku.toLowerCase().includes(q) &&
        !item.barcode.includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && getInventoryStockStatus(item) !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (locationFilter !== 'all' && item.location !== locationFilter) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'lowest') return a.available - b.available;
      if (sortBy === 'highest') return b.available - a.available;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.updatedTs - a.updatedTs;
    });
    return sorted;
  }, [inventory, searchQuery, globalSearch, statusFilter, categoryFilter, locationFilter, sortBy]);

  const allFilteredSelected =
    filteredInventory.length > 0 && filteredInventory.every((i) => selectedIds.has(i.id));

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredInventory.map((i) => i.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleSelectRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const clearAllFilters = () => {
    setGlobalSearch('');
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setLocationFilter('all');
    setSortBy('lowest');
  };

  const openAdjustDrawer = (itemId: string | null = null) => {
    setAdjustInitialItemId(itemId);
    setAdjustDrawerOpen(true);
  };

  const handleSubmitAdjustment = (payload: {
    itemId: string;
    op: InventoryAdjustmentOp;
    qty: number;
    reason: string;
    note: string;
    resultingQty: number;
    delta: number;
  }) => {
    const targetItem = inventory.find((i) => i.id === payload.itemId);
    if (!targetItem) return;

    const prevQty = targetItem.available;
    const nowTs = Date.now();
    setInventory((prev) =>
      prev.map((item) =>
        item.id === payload.itemId
          ? {
              ...item,
              available: payload.resultingQty,
              updated: 'Apr 2, 2026',
              updatedTs: nowTs,
            }
          : item,
      ),
    );

    const newMovement: InventoryMovement = {
      id: `MOV-${9043 + movements.length}`,
      product: targetItem.name,
      sku: targetItem.sku,
      type:
        payload.delta > 0 && payload.reason === 'New Stock Received' ? 'Stock In' : 'Adjustment',
      qty: payload.delta,
      prev: prevQty,
      next: payload.resultingQty,
      reason: payload.reason,
      ref: payload.note ? payload.note : `ADJ-${320 + movements.length}`,
      by: 'Layla Al-Rashid',
      date: 'Apr 2, 2026 · Just now',
      daysAgo: 0,
    };

    setMovements((prev) => [newMovement, ...prev]);
    setAdjustDrawerOpen(false);
    showToast(`Stock updated for ${targetItem.name}: ${prevQty} → ${payload.resultingQty} units.`);
  };

  const handleConfirmBulk = (operation: BulkInventoryOperation, quantity: number) => {
    const count = selectedIds.size;
    if (count === 0) return;

    setInventory((prev) =>
      prev.map((item) => {
        if (!selectedIds.has(item.id)) return item;
        if (operation === 'increase') {
          return {
            ...item,
            available: item.available + quantity,
            updated: 'Apr 2, 2026',
            updatedTs: Date.now(),
          };
        }
        return {
          ...item,
          reorder: quantity,
          updated: 'Apr 2, 2026',
          updatedTs: Date.now(),
        };
      }),
    );

    setBulkModalState({ open: false, defaultOp: 'increase' });
    showToast(`Updated ${count} selected inventory records.`);
  };

  const breadcrumbLabel =
    activeTab === 'stock-levels'
      ? 'Stock Levels'
      : activeTab === 'adjustments'
        ? 'Stock Adjustments'
        : 'Stock Movements';

  const distBarConfig: Array<{ label: InventoryStockStatus; colorClass: string }> = [
    { label: 'In Stock', colorClass: 'bg-success' },
    { label: 'Low Stock', colorClass: 'bg-warning' },
    { label: 'Critical Stock', colorClass: 'bg-error' },
    { label: 'Out of Stock', colorClass: 'bg-dark-navy' },
  ];

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation */}
      <DashboardSidebar
        activePage="inventory"
        activeInventoryTab={activeTab}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={(tab) => {
          if (tab) setActiveTab(tab);
        }}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={(_id, label) => showToast(`Viewing ${label}.`)}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          contextMode="products"
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          selectedStore={selectedStore}
          onStoreChange={(store) => {
            setSelectedStore(store);
            showToast(`Inventory view scoped to ${store}.`);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        {/* Main Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Toast Notification */}
          {toastMessage && (
            <div
              id="inventory-toast"
              role="status"
              aria-live="polite"
              className="flex rounded-md p-4 border border-primary bg-accent text-on-accent items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <p id="inventory-toast-text" className="font-label text-label-md">
                  {toastMessage}
                </p>
              </div>
              <button
                id="inventory-toast-close"
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="text-on-accent hover:text-dark-navy cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Main Page Header */}
          <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 font-label text-label-sm text-slate-warm"
              >
                <span>Inventory</span>
                <span aria-hidden="true">/</span>
                <span id="breadcrumb-current" className="text-on-background">
                  {breadcrumbLabel}
                </span>
              </nav>
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-navy text-balance">
                Inventory Management
              </h1>
              <p className="font-body text-body-sm sm:text-body-md text-slate-warm text-pretty">
                Monitor stock levels, manage inventory adjustments, and track product movements
                across your store.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="export-inventory-btn"
                type="button"
                onClick={() => showToast('Inventory snapshot prepared for export.')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Inventory</span>
              </button>
              <button
                id="view-movements-header-btn"
                type="button"
                onClick={() => setActiveTab('movements')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  history
                </span>
                <span>View Stock Movements</span>
              </button>
              <button
                id="open-adjust-btn"
                type="button"
                onClick={() => openAdjustDrawer(null)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg whitespace-nowrap cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Adjust Stock</span>
              </button>
            </div>
          </section>

          {/* Five Inventory Overview KPI Cards */}
          <section
            aria-label="Inventory overview metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch"
          >
            <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Total Products
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-background text-dark-navy shrink-0">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    inventory_2
                  </span>
                </span>
              </div>
              <div>
                <p id="kpi-products" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  {inventory.length}
                </p>
                <p className="font-body text-body-sm text-secondary-text">Stock tracking enabled</p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Total Stock Units
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-accent text-on-accent shrink-0">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    layers
                  </span>
                </span>
              </div>
              <div>
                <p id="kpi-units" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  {metrics.totalUnits.toLocaleString()}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Across tracked products
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Low Stock
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                  Warning
                </span>
              </div>
              <div>
                <p id="kpi-low" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  {metrics.lowCount}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Below reorder threshold
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Out of Stock
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm shrink-0">
                  Critical
                </span>
              </div>
              <div>
                <p id="kpi-out" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  {metrics.outCount}
                </p>
                <p className="font-body text-body-sm text-secondary-text">Zero available units</p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Inventory Value
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-background text-dark-navy shrink-0">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    payments
                  </span>
                </span>
              </div>
              <div>
                <p id="kpi-value" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  ${metrics.totalValue.toLocaleString()}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Qty × recorded unit cost
                </p>
              </div>
            </div>
          </section>

          {/* Inventory Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Inventory workflows"
            className="flex flex-wrap items-center gap-1 border-b border-border"
          >
            {(
              [
                { id: 'stock-levels', label: 'Stock Levels' },
                { id: 'adjustments', label: 'Stock Adjustments' },
                { id: 'movements', label: 'Stock Movements' },
              ] as Array<{ id: InventoryTabKey; label: string }>
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 border-b-2 font-label text-label-lg whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-primary text-primary-hover'
                      : 'border-transparent text-slate-warm hover:text-dark-navy'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: STOCK LEVELS */}
          {activeTab === 'stock-levels' && (
            <div id="panel-stock-levels" role="tabpanel" className="flex flex-col gap-6">
              {/* Alerts Panel + Stock Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                <section className="lg:col-span-8 bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-warning-container text-on-warning-container shrink-0">
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          notification_important
                        </span>
                      </span>
                      <div>
                        <h2 className="font-title text-title-md text-dark-navy">
                          Inventory Alerts
                        </h2>
                        <p className="font-body text-body-sm text-secondary-text">
                          Products below reorder threshold or out of stock
                        </p>
                      </div>
                    </div>
                    <span
                      id="alerts-count-pill"
                      className="px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums"
                    >
                      {metrics.alerts.length}{' '}
                      {metrics.alerts.length === 1 ? 'alert' : 'alerts'}
                    </span>
                  </div>

                  <div id="alerts-list" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {metrics.alerts.length === 0 ? (
                      <p className="col-span-2 font-body text-body-sm text-secondary-text">
                        All tracked products are currently above their configured stock thresholds.
                      </p>
                    ) : (
                      metrics.alerts.slice(0, 4).map((item) => {
                        const st = getInventoryStockStatus(item);
                        return (
                          <div
                            key={item.id}
                            className="border border-border rounded p-2 bg-background flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-label text-label-md text-dark-navy truncate">
                                {item.name}
                              </p>
                              <p className="font-mono text-mono-sm text-slate-warm tabular-nums">
                                {item.sku} · {item.available} / {item.reorder} min
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openAdjustDrawer(item.id)}
                              className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:border-primary font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {st === 'Out of Stock' ? 'Replenish' : 'Adjust'}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                <section className="lg:col-span-4 bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-title text-title-md text-dark-navy">Stock Distribution</h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      Tracked SKUs by stock condition
                    </p>
                  </div>
                  <div id="stock-dist-bars" className="flex flex-col gap-2">
                    {distBarConfig.map(({ label, colorClass }) => {
                      const count = metrics.distCounts[label];
                      const pct =
                        inventory.length > 0 ? Math.round((count / inventory.length) * 100) : 0;
                      return (
                        <div key={label} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="font-label text-label-sm text-on-surface">
                              {label}
                            </span>
                            <span className="font-mono text-mono-sm text-secondary-text tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-background overflow-hidden">
                            <div
                              className={`h-full ${colorClass} rounded-full`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Search & Filters Toolbar */}
              <section className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col gap-4">
                  <div className="relative w-full">
                    <span
                      className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      id="inv-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search by product name, SKU, or barcode"
                      placeholder="Search by product name, SKU, or barcode"
                      className="w-full pl-10 pr-10 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                    />
                    {searchQuery.trim() !== '' && (
                      <button
                        id="inv-clear-search"
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-text hover:text-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          close
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      id="inv-filter-status"
                      aria-label="Filter by stock status"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value as 'all' | InventoryStockStatus)
                      }
                      className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="all">All Stock Statuses</option>
                      <option value="In Stock">In Stock</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Critical Stock">Critical Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>

                    <select
                      id="inv-filter-category"
                      aria-label="Filter by category"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Wearables">Wearables</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Home Office">Home Office</option>
                    </select>

                    <select
                      id="inv-filter-location"
                      aria-label="Filter by warehouse location"
                      value={locationFilter}
                      onChange={(e) =>
                        setLocationFilter(e.target.value as 'all' | InventoryLocation)
                      }
                      className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="all">All Locations</option>
                      <option value="Riyadh Hub">Riyadh Hub</option>
                      <option value="Dubai Fulfillment">Dubai Fulfillment</option>
                    </select>

                    <select
                      id="inv-sort"
                      aria-label="Sort inventory"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as InventorySortBy)}
                      className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="lowest">Sort: Lowest Stock First</option>
                      <option value="highest">Sort: Highest Stock First</option>
                      <option value="name">Sort: Product Name</option>
                      <option value="updated">Sort: Recently Updated</option>
                    </select>

                    <button
                      id="inv-clear-filters"
                      type="button"
                      onClick={clearAllFilters}
                      className="px-2 py-2 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
                    >
                      <span>Clear Filters</span>
                    </button>
                  </div>
                </div>

                {/* Contextual Bulk Action Toolbar */}
                {selectedIds.size > 0 && (
                  <div
                    id="inv-bulk-bar"
                    className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        id="inv-bulk-count"
                        className="px-2 py-1 rounded bg-accent text-on-accent font-label text-label-sm tabular-nums"
                      >
                        {selectedIds.size} selected
                      </span>
                      <button
                        id="inv-bulk-clear"
                        type="button"
                        onClick={() => setSelectedIds(new Set())}
                        className="font-label text-label-sm text-secondary-text hover:text-on-surface cursor-pointer"
                      >
                        Clear selection
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        id="bulk-adjust-btn"
                        type="button"
                        onClick={() => setBulkModalState({ open: true, defaultOp: 'increase' })}
                        className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm whitespace-nowrap cursor-pointer"
                      >
                        Bulk Stock Adjustment
                      </button>
                      <button
                        id="bulk-reorder-btn"
                        type="button"
                        onClick={() => setBulkModalState({ open: true, defaultOp: 'reorder' })}
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                      >
                        Update Reorder Levels
                      </button>
                      <button
                        id="bulk-export-btn"
                        type="button"
                        onClick={() =>
                          showToast(
                            `Prepared ${selectedIds.size} selected inventory records for export.`,
                          )
                        }
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                      >
                        Export Selected
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* Inventory Data Table or Empty State */}
              {filteredInventory.length === 0 ? (
                <section
                  id="inv-empty-section"
                  className="bg-surface border border-border rounded-md p-12 text-center flex flex-col items-center justify-center gap-4"
                >
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                    <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                      inventory
                    </span>
                  </span>
                  <div className="flex flex-col gap-1 max-w-md">
                    <h2 className="font-title text-title-lg text-dark-navy">
                      No inventory records match your search.
                    </h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      Try adjusting your SKU query or clearing active filters.
                    </p>
                  </div>
                  <button
                    id="inv-empty-clear-btn"
                    type="button"
                    onClick={clearAllFilters}
                    className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
                  >
                    Clear Search
                  </button>
                </section>
              ) : (
                <section
                  id="inv-table-section"
                  className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
                >
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-surface-subtle border-b border-border">
                        <tr>
                          <th scope="col" className="px-4 py-2 w-10">
                            <input
                              id="inv-select-all"
                              type="checkbox"
                              checked={allFilteredSelected}
                              onChange={(e) => toggleSelectAll(e.target.checked)}
                              aria-label="Select all inventory rows"
                              className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                            />
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                          >
                            Product
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                          >
                            Category
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                          >
                            Available
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                          >
                            Reserved
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                          >
                            Incoming
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                          >
                            Reorder
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                          >
                            Stock Status
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                          >
                            Updated
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody id="inv-tbody" className="divide-y divide-border">
                        {filteredInventory.map((item) => {
                          const st = getInventoryStockStatus(item);
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-background/60 transition-colors duration-state-change"
                            >
                              <td className="px-4 py-2">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.has(item.id)}
                                  onChange={(e) => toggleSelectRow(item.id, e.target.checked)}
                                  aria-label={`Select ${item.name}`}
                                  className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-2">
                                <div className="min-w-0">
                                  <p className="font-label text-label-md text-dark-navy whitespace-nowrap">
                                    {item.name}
                                  </p>
                                  <p className="font-mono text-mono-sm text-secondary-text whitespace-nowrap">
                                    {item.sku} · {item.variant}
                                  </p>
                                </div>
                              </td>
                              <td className="px-4 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap">
                                {item.category}
                              </td>
                              <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                                {item.available}
                              </td>
                              <td className="px-4 py-2 font-body text-body-sm text-secondary-text text-right tabular-nums whitespace-nowrap">
                                {item.reserved !== null ? item.reserved : '—'}
                              </td>
                              <td className="px-4 py-2 font-body text-body-sm text-secondary-text text-right tabular-nums whitespace-nowrap">
                                {item.incoming !== null ? item.incoming : '—'}
                              </td>
                              <td className="px-4 py-2 font-body text-body-sm text-secondary-text text-right tabular-nums whitespace-nowrap">
                                {item.reorder}
                              </td>
                              <td className="px-4 py-2">{renderStockStatusBadge(st)}</td>
                              <td className="px-4 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                                {item.updated}
                              </td>
                              <td className="px-4 py-2 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openAdjustDrawer(item.id)}
                                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:border-primary font-label text-label-sm whitespace-nowrap cursor-pointer"
                                  >
                                    Adjust
                                  </button>
                                  <button
                                    type="button"
                                    onClick={onNavigateProducts}
                                    aria-label={`Edit ${item.name} in products`}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
                                  >
                                    <span
                                      className="material-symbols-outlined text-body-md"
                                      aria-hidden="true"
                                    >
                                      edit
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="px-4 sm:px-6 py-2 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <p
                      id="inv-pagination-info"
                      className="font-body text-body-sm text-secondary-text tabular-nums"
                    >
                      Showing 1–{filteredInventory.length} of {filteredInventory.length} tracked
                      products
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={onNavigateProducts}
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                      >
                        Open Product Listing
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* TAB 2: STOCK ADJUSTMENTS */}
          {activeTab === 'adjustments' && (
            <AdjustmentsTabPanel
              movements={movements}
              onOpenAdjustDrawer={() => openAdjustDrawer(null)}
            />
          )}

          {/* TAB 3: STOCK MOVEMENTS */}
          {activeTab === 'movements' && (
            <MovementsTabPanel
              movements={movements}
              search={movSearch}
              onSearchChange={setMovSearch}
              typeFilter={movTypeFilter}
              onTypeFilterChange={setMovTypeFilter}
              dateFilter={movDateFilter}
              onDateFilterChange={setMovDateFilter}
            />
          )}
        </main>
      </div>

      {/* Stock Adjustment Slide-Over Drawer */}
      <StockAdjustmentDrawer
        isOpen={adjustDrawerOpen}
        items={inventory}
        initialItemId={adjustInitialItemId}
        onClose={() => setAdjustDrawerOpen(false)}
        onSubmitAdjustment={handleSubmitAdjustment}
      />

      {/* Bulk Inventory Update Modal */}
      <BulkInventoryModal
        isOpen={bulkModalState.open}
        selectedCount={selectedIds.size}
        defaultOperation={bulkModalState.defaultOp}
        onClose={() => setBulkModalState((prev) => ({ ...prev, open: false }))}
        onConfirm={handleConfirmBulk}
      />
    </div>
  );
};
