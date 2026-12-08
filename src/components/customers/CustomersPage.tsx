import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BUILT_IN_CUSTOMER_SEGMENTS,
  CUSTOMER_STORES,
  INITIAL_CUSTOMERS_DATA,
  getCustomerInitials,
  getCustomerStatusBadgeClass,
  matchesCustomerSegment,
} from '../../data/customersData';
import type {
  CustomerAccountStatus,
  CustomerPreviewState,
  CustomerRecord,
  CustomerSegmentDefinition,
  CustomerSortBy,
  CustomerTypeFilter,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  CreateSegmentModal,
  CustomerConfirmModal,
  CustomerExportModal,
  CustomerFormModal,
  CustomerImportModal,
} from './CustomerModals';
import { CustomerProfileDrawer } from './CustomerProfileDrawer';
import {
  CustomerRowActionsMenu,
  type CustomerRowActionType,
} from './CustomerRowActionsMenu';

interface CustomersPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigatePayments?: () => void;
  onNavigateShipping?: () => void;
  onNavigateMarketing?: () => void;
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

const STORE_TO_TOPBAR_MAP: Record<string, DashboardStoreId> = {
  all: 'all',
  'Northside Flagship': 'northside',
  'GCC Online Store': 'gcc',
  'EU Direct': 'eu',
};

export const CustomersPage: React.FC<CustomersPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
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
  const [selectedTopStore, setSelectedTopStore] = useState<DashboardStoreId>('all');

  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS_DATA);
  const [customSegments, setCustomSegments] = useState<CustomerSegmentDefinition[]>([]);
  const [viewState, setViewState] = useState<CustomerPreviewState>('default');

  // Search, Filters, Sort, Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerAccountStatus>('all');
  const [typeFilter, setTypeFilter] = useState<CustomerTypeFilter>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [ordersMinFilter, setOrdersMinFilter] = useState<string>('all');
  const [regPeriodFilter, setRegPeriodFilter] = useState<string>('all');
  const [savedFilterKey, setSavedFilterKey] = useState<string>('');
  const [sortBy, setSortBy] = useState<CustomerSortBy>('recent');
  const [activeSegment, setActiveSegment] = useState<string>('all');
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Overlays & Modals
  const [drawerState, setDrawerState] = useState<{
    customerId: string;
    tab: 'activity' | 'notes';
  } | null>(null);
  const [menuState, setMenuState] = useState<{
    customerId: string;
    position: { top: number; left: number };
  } | null>(null);
  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    customer: CustomerRecord | null;
  }>({ open: false, customer: null });
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [segmentModalOpen, setSegmentModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    inputLabel?: string;
    confirmLabel?: string;
    onConfirm: (val: string) => void;
  } | null>(null);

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

  const allSegments = useMemo(
    () => [...BUILT_IN_CUSTOMER_SEGMENTS, ...customSegments],
    [customSegments],
  );

  const filteredCustomers = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();
    const list = customers.filter((c) => {
      if (q) {
        const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
        if (
          !fullName.includes(q) &&
          !c.email.toLowerCase().includes(q) &&
          !c.phone.toLowerCase().includes(q) &&
          !c.id.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (typeFilter === 'Returning' && c.orders <= 1) return false;
      if (typeFilter === 'New' && c.orders > 1) return false;
      if (storeFilter !== 'all' && c.store !== storeFilter) return false;
      if (ordersMinFilter !== 'all' && c.orders < Number(ordersMinFilter)) return false;
      if (regPeriodFilter === '30d' && c.since < '2026-03-01') return false;
      if (regPeriodFilter === '90d' && c.since < '2026-01-01') return false;
      if (regPeriodFilter === '2025' && c.since >= '2026-01-01') return false;
      if (!matchesCustomerSegment(c, activeSegment, customSegments)) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'recent') return b.since.localeCompare(a.since);
      if (sortBy === 'oldest') return a.since.localeCompare(b.since);
      if (sortBy === 'spent') return b.spent - a.spent;
      if (sortBy === 'orders') return b.orders - a.orders;
      if (sortBy === 'active') return b.lastOrder.localeCompare(a.lastOrder);
      return a.firstName.localeCompare(b.firstName);
    });
    return sorted;
  }, [
    customers,
    searchQuery,
    globalSearch,
    statusFilter,
    typeFilter,
    storeFilter,
    ordersMinFilter,
    regPeriodFilter,
    activeSegment,
    customSegments,
    sortBy,
  ]);

  const totalFiltered = filteredCustomers.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredCustomers.slice(startIdx, startIdx + pageSize);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((c) => selectedIds.has(c.id));

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      pageItems.forEach((c) => {
        if (checked) next.add(c.id);
        else next.delete(c.id);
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
    setTypeFilter('all');
    setStoreFilter('all');
    setSelectedTopStore('all');
    setOrdersMinFilter('all');
    setRegPeriodFilter('all');
    setSavedFilterKey('');
    setActiveSegment('all');
    setCurrentPage(1);
  };

  const handleSavedFilterChange = (val: string) => {
    setSavedFilterKey(val);
    if (val === 'vip-eu') {
      setStoreFilter('EU Direct');
      setSelectedTopStore('eu');
      setTypeFilter('Returning');
    } else if (val === 'at-risk') {
      setStatusFilter('Inactive');
    }
    setCurrentPage(1);
  };

  const handleSaveCustomer = (
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      status: CustomerAccountStatus;
      store: string;
      address: string;
      tags: string[];
    },
    existingId?: string,
  ) => {
    if (existingId) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === existingId ? { ...c, ...payload } : c)),
      );
      showToast(`Updated ${payload.firstName} ${payload.lastName}`);
    } else {
      const newId = `CUST-${2050 + customers.length}`;
      const newCustomer: CustomerRecord = {
        id: newId,
        ...payload,
        orders: 0,
        spent: 0,
        lastOrder: '—',
        lastOrderLabel: '—',
        since: '2026-03-30',
        sinceLabel: 'Mar 30, 2026',
        activity: [
          {
            type: 'Customer Registration',
            desc: 'Created manually by workspace team',
            time: 'Just now',
          },
        ],
        notes: [],
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      showToast(`Added ${payload.firstName} ${payload.lastName} (${newId})`);
    }
    setFormModalState({ open: false, customer: null });
  };

  const handleAddNoteToCustomer = (customerId: string, text: string) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              notes: [{ author: 'Layla Al-Rashid', time: 'Just now', text }, ...c.notes],
            }
          : c,
      ),
    );
    showToast('Internal note saved');
  };

  const handleAddTagPrompt = (customer: CustomerRecord) => {
    setConfirmState({
      title: 'Add Customer Tag',
      description: `Assign a tag to ${customer.firstName} ${customer.lastName} (${customer.id}).`,
      inputLabel: 'Tag Name',
      confirmLabel: 'Confirm',
      onConfirm: (val) => {
        if (val && !customer.tags.includes(val)) {
          setCustomers((prev) =>
            prev.map((c) =>
              c.id === customer.id
                ? {
                    ...c,
                    tags: [...c.tags, val],
                    activity: [
                      {
                        type: 'Customer Tag Added',
                        desc: `Tag "${val}" added`,
                        time: 'Just now',
                      },
                      ...c.activity,
                    ],
                  }
                : c,
            ),
          );
          showToast(`Added tag "${val}" to ${customer.firstName} ${customer.lastName}`);
        }
        setConfirmState(null);
      },
    });
  };

  const handleRowAction = (action: CustomerRowActionType, customer: CustomerRecord) => {
    setMenuState(null);

    if (action === 'view') {
      setDrawerState({ customerId: customer.id, tab: 'activity' });
      return;
    }
    if (action === 'edit') {
      setFormModalState({ open: true, customer });
      return;
    }
    if (action === 'orders') {
      showToast(
        `Filtering orders for ${customer.firstName} ${customer.lastName} (${customer.orders} orders)`,
      );
      onNavigateOrders('all');
      return;
    }
    if (action === 'note') {
      setDrawerState({ customerId: customer.id, tab: 'notes' });
      return;
    }
    if (action === 'tag') {
      handleAddTagPrompt(customer);
      return;
    }
    if (action === 'export') {
      showToast(`Exported customer record ${customer.id} (CSV)`);
      return;
    }
    if (action === 'delete') {
      setConfirmState({
        title: 'Deactivate or Delete Customer',
        description: `${customer.firstName} ${customer.lastName} has ${customer.orders} completed orders. To comply with order-history retention requirements, deactivating or anonymizing the record is recommended over permanent deletion.`,
        confirmLabel: 'Deactivate Record',
        onConfirm: () => {
          setCustomers((prev) =>
            prev.map((c) => (c.id === customer.id ? { ...c, status: 'Inactive' } : c)),
          );
          setConfirmState(null);
          showToast(`${customer.firstName} ${customer.lastName} deactivated`);
        },
      });
    }
  };

  const handleBulkAction = (
    action: 'add-tag' | 'remove-tag' | 'add-segment' | 'update-status' | 'export',
  ) => {
    const count = selectedIds.size;
    if (count === 0) return;
    if (action === 'export') {
      setExportModalOpen(true);
      return;
    }

    const cfgMap = {
      'add-tag': {
        title: `Add Tag to ${count} Customers`,
        description: `Apply a tag to all ${count} selected customer records.`,
        inputLabel: 'Tag Name',
      },
      'remove-tag': {
        title: `Remove Tag from ${count} Customers`,
        description: `Remove a tag from all ${count} selected customer records.`,
        inputLabel: 'Tag Name',
      },
      'add-segment': {
        title: `Add ${count} Customers to Segment`,
        description: `Assign ${count} selected customers to a segment.`,
        inputLabel: 'Segment Name',
      },
      'update-status': {
        title: `Update Status for ${count} Customers`,
        description: `Set status (Active, Inactive, or Restricted) for ${count} selected records.`,
        inputLabel: 'New Status',
      },
    } as const;

    const cfg = cfgMap[action];
    setConfirmState({
      title: cfg.title,
      description: cfg.description,
      inputLabel: cfg.inputLabel,
      confirmLabel: 'Confirm',
      onConfirm: (val) => {
        if (val) {
          setCustomers((prev) =>
            prev.map((c) => {
              if (!selectedIds.has(c.id)) return c;
              if (action === 'add-tag' || action === 'add-segment') {
                return c.tags.includes(val) ? c : { ...c, tags: [...c.tags, val] };
              }
              if (action === 'remove-tag') {
                return { ...c, tags: c.tags.filter((t) => t.toLowerCase() !== val.toLowerCase()) };
              }
              if (action === 'update-status') {
                const normalized = val.trim().toLowerCase();
                const nextStatus: CustomerAccountStatus | null =
                  normalized === 'active'
                    ? 'Active'
                    : normalized === 'inactive'
                      ? 'Inactive'
                      : normalized === 'restricted'
                        ? 'Restricted'
                        : null;
                return nextStatus ? { ...c, status: nextStatus } : c;
              }
              return c;
            }),
          );
        }
        setSelectedIds(new Set());
        setConfirmState(null);
        showToast(`Updated ${count} customer records${val ? ` (${val})` : ''}`);
      },
    });
  };

  const openRowMenu = (e: React.MouseEvent<HTMLButtonElement>, customerId: string) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuState({
      customerId,
      position: {
        top: Math.min(rect.bottom + 4, window.innerHeight - 260),
        left: Math.max(12, rect.right - 208),
      },
    });
  };

  const activeMenuCustomer = menuState
    ? customers.find((c) => c.id === menuState.customerId) ?? null
    : null;
  const activeDrawerCustomer = drawerState
    ? customers.find((c) => c.id === drawerState.customerId) ?? null
    : null;

  const totalCustomersKpi = (1284 + Math.max(0, customers.length - INITIAL_CUSTOMERS_DATA.length)).toLocaleString();
  const isNormalActiveMode = viewState === 'default' && customers.length > 0 && totalFiltered > 0;

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="customers"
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
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        {/* Workspace Content */}
        <main className="flex-1 px-4 sm:px-6 py-6 pb-24 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {/* 3. Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                Customers
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Manage customer profiles, understand purchasing activity, and build stronger customer
                relationships.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="import-customers-btn"
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  upload_file
                </span>
                <span>Import Customers</span>
              </button>
              <button
                id="export-customers-btn"
                type="button"
                onClick={() => setExportModalOpen(true)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Customers</span>
              </button>
              <button
                id="add-customer-btn"
                type="button"
                onClick={() => setFormModalState({ open: true, customer: null })}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  person_add
                </span>
                <span>Add Customer</span>
              </button>
            </div>
          </section>

          {/* 4. Customer Summary Cards (4 KPIs) */}
          <section aria-label="Customer Summary Metrics" className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Customer Overview · Illustrative Preview
              </span>
              <div className="flex items-center gap-1" role="group" aria-label="Preview view state">
                <span className="font-label text-label-sm text-slate-warm hidden sm:inline">
                  View State:
                </span>
                <select
                  id="view-state-select"
                  aria-label="Switch preview state"
                  value={viewState}
                  onChange={(e) => setViewState(e.target.value as CustomerPreviewState)}
                  className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="default">Active Data</option>
                  <option value="loading">Loading Skeleton</option>
                  <option value="empty">Empty State</option>
                  <option value="error">Server Error</option>
                  <option value="permission">Restricted Access</option>
                </select>
              </div>
            </div>

            {viewState === 'loading' ? (
              <div
                id="kpi-skeleton"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2 animate-pulse"
                  >
                    <div className="h-4 w-28 bg-surface-subtle rounded" />
                    <div className="h-7 w-20 bg-surface-subtle rounded" />
                    <div className="h-3 w-36 bg-surface-subtle rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div
                id="kpi-grid"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
              >
                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-secondary-text">
                      Total Customers
                    </span>
                    <span className="w-8 h-8 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        group
                      </span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      id="kpi-total"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      {totalCustomersKpi}
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +8.4%
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Registered records vs. prev. 30d
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-secondary-text">
                      New Customers
                    </span>
                    <span className="w-8 h-8 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        person_add
                      </span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      id="kpi-new"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      142
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +12.6%
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Acquired in last 30 days
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-secondary-text">
                      Returning Customers
                    </span>
                    <span className="w-8 h-8 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        repeat
                      </span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      id="kpi-returning"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      618
                    </span>
                    <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums whitespace-nowrap">
                      48.1%
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    2+ completed orders
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-secondary-text truncate">
                      Customer Lifetime Value
                    </span>
                    <span className="w-8 h-8 rounded bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        payments
                      </span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      id="kpi-clv"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      $284.50
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      +4.2%
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Total net spend ÷ active buyers
                  </p>
                </article>
              </div>
            )}
          </section>

          {/* 7. Customer Segmentation & 12. Compact Customer Insights */}
          <section
            id="segments-insights-section"
            className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch"
          >
            {/* Customer Segments (7 cols) */}
            <div className="xl:col-span-7 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 className="font-title text-title-md text-dark-navy">Customer Segments</h2>
                  <span className="font-body text-body-sm text-secondary-text">
                    · Calculated from order history
                  </span>
                </div>
                <button
                  id="create-segment-btn"
                  type="button"
                  onClick={() => setSegmentModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    add
                  </span>
                  <span>Create Segment</span>
                </button>
              </div>

              <div
                id="segment-pills"
                className="flex flex-wrap items-center gap-1"
                role="tablist"
                aria-label="Customer segments"
              >
                {allSegments.map((seg) => {
                  const count = customers.filter((c) =>
                    matchesCustomerSegment(c, seg.id, customSegments),
                  ).length;
                  const active = activeSegment === seg.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveSegment(seg.id);
                        setCurrentPage(1);
                      }}
                      className={
                        active
                          ? 'inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer'
                          : 'inline-flex items-center gap-1 px-2 py-1 rounded-full border border-border bg-background text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer'
                      }
                    >
                      <span>{seg.label}</span>
                      <span className="tabular-nums">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Customer Insights (5 cols) */}
            <div className="xl:col-span-5 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-dark-navy">Customer Insights</h2>
                <span className="font-label text-label-sm text-secondary-text">30-day window</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">Avg. Order</span>
                  <span className="font-title text-title-md text-dark-navy tabular-nums">
                    $118.40
                  </span>
                </div>
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">Frequency</span>
                  <span className="font-title text-title-md text-dark-navy tabular-nums">
                    2.4 orders
                  </span>
                </div>
                <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-slate-warm">Retention</span>
                  <span className="font-title text-title-md text-primary tabular-nums">48.1%</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-label text-label-sm text-secondary-text">
                  <span>New vs. Returning Split</span>
                  <span className="tabular-nums">51.9% New · 48.1% Returning</span>
                </div>
                <div
                  className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden flex"
                  aria-label="New vs Returning customer ratio"
                >
                  <div className="h-2 bg-dark-navy w-[51.9%]" />
                  <div className="h-2 bg-primary w-[48.1%]" />
                </div>
              </div>
            </div>
          </section>

          {/* 5. Customer Search & Filters Toolbar + 10. Bulk Actions Bar */}
          <section className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <span
                  className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="customer-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Search customers by name, email, phone, or ID"
                  placeholder="Search by name, email, phone, or Customer ID..."
                  className="w-full pl-10 pr-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  id="filter-status"
                  aria-label="Filter by customer status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'all' | CustomerAccountStatus);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Restricted">Restricted</option>
                </select>

                <select
                  id="filter-type"
                  aria-label="Filter by customer type"
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as CustomerTypeFilter);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="all">All Types</option>
                  <option value="Returning">Returning</option>
                  <option value="New">New</option>
                </select>

                <select
                  id="sort-select"
                  aria-label="Sort customers"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as CustomerSortBy)}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <option value="recent">Recently Added</option>
                  <option value="oldest">Oldest Added</option>
                  <option value="spent">Highest Total Spent</option>
                  <option value="orders">Most Orders</option>
                  <option value="active">Last Active</option>
                </select>

                <button
                  id="toggle-advanced-filters-btn"
                  type="button"
                  aria-expanded={advancedFiltersOpen}
                  onClick={() => setAdvancedFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    tune
                  </span>
                  <span>Filters</span>
                </button>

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

            {/* Advanced Filters Panel */}
            {advancedFiltersOpen && (
              <div
                id="advanced-filters-panel"
                className="pt-2 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
              >
                <div className="flex flex-col gap-1">
                  <label htmlFor="filter-store" className="font-label text-label-sm text-secondary-text">
                    Store
                  </label>
                  <select
                    id="filter-store"
                    value={storeFilter}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStoreFilter(val);
                      setSelectedTopStore(STORE_TO_TOPBAR_MAP[val] ?? 'all');
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
                  >
                    <option value="all">All Stores</option>
                    {CUSTOMER_STORES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="filter-orders-min"
                    className="font-label text-label-sm text-secondary-text"
                  >
                    Purchase History
                  </label>
                  <select
                    id="filter-orders-min"
                    value={ordersMinFilter}
                    onChange={(e) => {
                      setOrdersMinFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
                  >
                    <option value="all">Any order count</option>
                    <option value="0">0 orders (Leads)</option>
                    <option value="1">1+ orders</option>
                    <option value="3">3+ orders</option>
                    <option value="5">5+ orders (VIP)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="filter-reg-period"
                    className="font-label text-label-sm text-secondary-text"
                  >
                    Registration Date
                  </label>
                  <select
                    id="filter-reg-period"
                    value={regPeriodFilter}
                    onChange={(e) => {
                      setRegPeriodFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
                  >
                    <option value="all">All time</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="2025">2025 or earlier</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="saved-filter-select"
                    className="font-label text-label-sm text-secondary-text"
                  >
                    Saved Filters
                  </label>
                  <select
                    id="saved-filter-select"
                    value={savedFilterKey}
                    onChange={(e) => handleSavedFilterChange(e.target.value)}
                    className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
                  >
                    <option value="">Select saved filter...</option>
                    <option value="vip-eu">EU High-Value Returning</option>
                    <option value="at-risk">Inactive 60+ Days</option>
                  </select>
                </div>
              </div>
            )}

            {/* Contextual Bulk Actions Bar */}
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
                    Bulk actions require confirmation before modifying records.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleBulkAction('add-tag')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                  >
                    Add Tag
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('remove-tag')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                  >
                    Remove Tag
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('add-segment')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                  >
                    Add to Segment
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('update-status')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                  >
                    Update Status
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('export')}
                    className="px-2 py-1 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                  >
                    Export Selected
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 6. Customer Data Table (Desktop/Tablet) & Mobile Cards + 15. States */}
          <section
            id="customer-list-container"
            className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col"
          >
            {viewState === 'loading' ? (
              <div id="table-skeleton" className="p-6 flex flex-col gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="h-10 bg-surface-subtle rounded animate-pulse" />
                ))}
              </div>
            ) : !isNormalActiveMode ? (
              <div
                id="state-panel"
                className="p-8 flex flex-col items-center justify-center text-center gap-4"
              >
                <span className="w-12 h-12 rounded-full bg-background border border-border inline-flex items-center justify-center text-slate-warm">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    {viewState === 'empty' || customers.length === 0
                      ? 'group'
                      : viewState === 'error'
                        ? 'cloud_off'
                        : viewState === 'permission'
                          ? 'lock'
                          : 'search_off'}
                  </span>
                </span>
                <div className="flex flex-col gap-1 max-w-md">
                  <h3 className="font-title text-title-lg text-dark-navy">
                    {viewState === 'empty' || customers.length === 0
                      ? 'No customers yet'
                      : viewState === 'error'
                        ? 'Unable to load customer records'
                        : viewState === 'permission'
                          ? 'Restricted customer access'
                          : 'No matching customers'}
                  </h3>
                  <p className="font-body text-body-sm text-secondary-text text-pretty">
                    {viewState === 'empty' || customers.length === 0
                      ? 'Customer profiles will appear here when people register or place orders.'
                      : viewState === 'error'
                        ? 'A temporary server error occurred while fetching customer data. Your filters have been preserved.'
                        : viewState === 'permission'
                          ? 'Your current role does not have permission to view or export full customer records. Contact your workspace owner.'
                          : 'Try adjusting your search or filters.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {(viewState === 'empty' || customers.length === 0) && (
                    <button
                      type="button"
                      onClick={() => setFormModalState({ open: true, customer: null })}
                      className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      Add Customer
                    </button>
                  )}
                  {viewState === 'error' && (
                    <button
                      type="button"
                      onClick={() => setViewState('default')}
                      className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                  {viewState === 'default' && totalFiltered === 0 && customers.length > 0 && (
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
            ) : (
              <>
                {/* Desktop / Tablet Table */}
                <div id="desktop-table-wrap" className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-background border-b border-border sticky top-0 z-10">
                      <tr>
                        <th scope="col" className="w-10 px-4 py-2">
                          <input
                            id="select-all-checkbox"
                            type="checkbox"
                            checked={allPageSelected}
                            onChange={(e) => toggleSelectAll(e.target.checked)}
                            aria-label="Select all visible customers"
                            className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                          />
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          <button
                            type="button"
                            onClick={() => setSortBy('name')}
                            className="inline-flex items-center gap-1 hover:text-dark-navy cursor-pointer"
                          >
                            Customer{' '}
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              unfold_more
                            </span>
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Email
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase hidden xl:table-cell"
                        >
                          Phone
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          <button
                            type="button"
                            onClick={() => setSortBy('orders')}
                            className="inline-flex items-center gap-1 hover:text-dark-navy cursor-pointer"
                          >
                            Orders{' '}
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              unfold_more
                            </span>
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          <button
                            type="button"
                            onClick={() => setSortBy('spent')}
                            className="inline-flex items-center gap-1 hover:text-dark-navy cursor-pointer"
                          >
                            Total Spent{' '}
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              unfold_more
                            </span>
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Last Order
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase hidden xl:table-cell"
                        >
                          Customer Since
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody id="customer-table-body" className="divide-y divide-border">
                      {pageItems.map((c) => (
                        <tr
                          key={c.id}
                          onClick={() => setDrawerState({ customerId: c.id, tab: 'activity' })}
                          className="hover:bg-background/70 transition-colors cursor-pointer"
                        >
                          <td
                            className="px-4 py-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={selectedIds.has(c.id)}
                              onChange={(e) => toggleSelectOne(c.id, e.target.checked)}
                              aria-label={`Select ${c.firstName} ${c.lastName}`}
                              className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-8 h-8 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-sm inline-flex items-center justify-center shrink-0">
                                {getCustomerInitials(c)}
                              </span>
                              <div className="min-w-0">
                                <p className="font-label text-label-md text-dark-navy truncate">
                                  {c.firstName} {c.lastName}
                                </p>
                                <p className="font-mono text-mono-sm text-secondary-text">{c.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-on-surface">
                            {c.email}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap hidden xl:table-cell">
                            {c.phone}
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums">
                            {c.orders}
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${c.spent.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                            {c.lastOrderLabel}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap hidden xl:table-cell">
                            {c.sinceLabel}
                          </td>
                          <td className="px-2 py-2">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getCustomerStatusBadgeClass(
                                c.status,
                              )}`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td
                            className="px-4 py-2 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              data-cust-menu={c.id}
                              onClick={(e) => openRowMenu(e, c.id)}
                              aria-label={`Actions for ${c.firstName} ${c.lastName}`}
                              className="w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-dark-navy hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                more_vert
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List */}
                <div id="mobile-cards-wrap" className="md:hidden divide-y divide-border">
                  {pageItems.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setDrawerState({ customerId: c.id, tab: 'activity' })}
                      className="p-4 flex flex-col gap-2 cursor-pointer hover:bg-background/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(c.id)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => toggleSelectOne(c.id, e.target.checked)}
                            aria-label={`Select ${c.firstName} ${c.lastName}`}
                            className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                          />
                          <span className="w-9 h-9 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-sm inline-flex items-center justify-center shrink-0">
                            {getCustomerInitials(c)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-label text-label-md text-dark-navy truncate">
                              {c.firstName} {c.lastName}
                            </p>
                            <p className="font-body text-body-sm text-secondary-text truncate">
                              {c.email}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          data-cust-menu={c.id}
                          onClick={(e) => openRowMenu(e, c.id)}
                          aria-label={`Actions for ${c.firstName} ${c.lastName}`}
                          className="w-8 h-8 rounded border border-border bg-surface text-secondary-text inline-flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            more_vert
                          </span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border text-body-sm">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${getCustomerStatusBadgeClass(
                            c.status,
                          )}`}
                        >
                          {c.status}
                        </span>
                        <span className="font-label text-label-md text-dark-navy tabular-nums">
                          {c.orders} orders · ${c.spent.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Footer */}
                <div
                  id="pagination-bar"
                  className="px-4 py-2 bg-background border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      id="pagination-summary"
                      className="font-body text-body-sm text-slate-warm tabular-nums"
                    >
                      Showing {startIdx + 1}–{Math.min(startIdx + pageSize, totalFiltered)} of{' '}
                      {totalFiltered} customers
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
                      <option value={25}>25 / page</option>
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
          </section>
        </main>
      </div>

      {/* Contextual Row Action Menu */}
      <CustomerRowActionsMenu
        customer={activeMenuCustomer}
        position={menuState?.position ?? null}
        onClose={() => setMenuState(null)}
        onAction={handleRowAction}
      />

      {/* Profile Preview Drawer */}
      <CustomerProfileDrawer
        customer={activeDrawerCustomer}
        initialTab={drawerState?.tab ?? 'activity'}
        onClose={() => setDrawerState(null)}
        onEditCustomer={(cust) => setFormModalState({ open: true, customer: cust })}
        onAddTag={handleAddTagPrompt}
        onAddNote={handleAddNoteToCustomer}
        onViewFullProfile={(cust) =>
          showToast(`Full profile view ready for ${cust.firstName} ${cust.lastName} (${cust.id}).`)
        }
      />

      {/* Modals */}
      <CustomerFormModal
        isOpen={formModalState.open}
        customer={formModalState.customer}
        onClose={() => setFormModalState({ open: false, customer: null })}
        onSave={handleSaveCustomer}
      />

      <CustomerImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onDownloadErrors={() =>
          showToast('Downloaded import error report (2 duplicate rows)')
        }
        onConfirm={() => {
          setImportModalOpen(false);
          showToast('Imported 24 customer records (2 duplicates skipped)');
        }}
      />

      <CustomerExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onConfirm={(format) => {
          setExportModalOpen(false);
          showToast(`Customer export (${format.toUpperCase()}) ready`);
        }}
      />

      <CreateSegmentModal
        isOpen={segmentModalOpen}
        onClose={() => setSegmentModalOpen(false)}
        onCreate={(seg) => {
          setCustomSegments((prev) => [
            ...prev,
            {
              id: `seg-${Date.now()}`,
              label: seg.label,
              description: seg.description,
              minOrders: seg.minOrders,
              minSpent: seg.minSpent,
            },
          ]);
          setSegmentModalOpen(false);
          showToast(`Created segment "${seg.label}"`);
        }}
      />

      <CustomerConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        inputLabel={confirmState?.inputLabel}
        confirmLabel={confirmState?.confirmLabel}
        onCancel={() => setConfirmState(null)}
        onConfirm={(val) => confirmState?.onConfirm(val)}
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
