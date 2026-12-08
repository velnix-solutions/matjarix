import React, { useEffect, useMemo, useState } from 'react';
import { INITIAL_ORDERS_DATA, ORDER_STORES } from '../../data/ordersData';
import type {
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderFulfillmentStatus,
  OrderPaymentStatus,
  OrderRecord,
  OrderSortBy,
  OrderWorkflowStatus,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { OrderConfirmModal } from './OrderConfirmModal';
import { OrderRowActionsMenu, type OrderRowActionType } from './OrderRowActionsMenu';
import {
  FulfillmentStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from './OrderStatusBadges';

interface OrdersPageProps {
  orders?: OrderRecord[];
  onUpdateOrders?: React.Dispatch<React.SetStateAction<OrderRecord[]>>;
  initialStatusFilter?: 'all' | OrderWorkflowStatus;
  onOpenOrderDetails?: (orderId: string) => void;
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateCustomers: () => void;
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

export const OrdersPage: React.FC<OrdersPageProps> = ({
  orders: propOrders,
  onUpdateOrders,
  initialStatusFilter = 'all',
  onOpenOrderDetails,
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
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
  const [selectedTopStore, setSelectedTopStore] = useState<DashboardStoreId>('all');
  const [dateRange, setDateRange] = useState<DashboardDateRange>('30d');

  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(INITIAL_ORDERS_DATA);
  const orders = propOrders ?? localOrders;
  const setOrders = onUpdateOrders ?? setLocalOrders;
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderWorkflowStatus>(initialStatusFilter);
  const [paymentFilter, setPaymentFilter] = useState<'all' | OrderPaymentStatus>('all');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<'all' | OrderFulfillmentStatus>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<OrderSortBy>('newest');

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Row Actions Popover & Confirm Modal
  const [menuState, setMenuState] = useState<{
    orderId: string;
    position: { top: number; left: number };
  } | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
    setCurrentPage(1);
  }, [initialStatusFilter]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const kpis = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'Pending').length,
      processing: orders.filter((o) => o.status === 'Processing').length,
      completed: orders.filter((o) => o.status === 'Completed').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();
    const list = orders.filter((o) => {
      if (
        q &&
        !o.id.toLowerCase().includes(q) &&
        !o.customer.toLowerCase().includes(q) &&
        !o.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && o.payment !== paymentFilter) return false;
      if (fulfillmentFilter !== 'all' && o.fulfillment !== fulfillmentFilter) return false;
      if (storeFilter !== 'all' && o.store !== storeFilter) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'newest') return b.ts - a.ts;
      if (sortBy === 'oldest') return a.ts - b.ts;
      if (sortBy === 'total-desc') return b.total - a.total;
      return a.total - b.total;
    });
    return sorted;
  }, [
    orders,
    searchQuery,
    globalSearch,
    statusFilter,
    paymentFilter,
    fulfillmentFilter,
    storeFilter,
    sortBy,
  ]);

  const totalFiltered = filteredOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredOrders.slice(startIdx, startIdx + pageSize);

  const allFilteredSelected =
    filteredOrders.length > 0 && filteredOrders.every((o) => selectedIds.has(o.id));

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredOrders.map((o) => o.id)));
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
    setPaymentFilter('all');
    setFulfillmentFilter('all');
    setStoreFilter('all');
    setSelectedTopStore('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const handleBulkAction = (action: 'processing' | 'export' | 'invoices' | 'cancel') => {
    const count = selectedIds.size;
    if (count === 0) return;

    if (action === 'processing') {
      let updated = 0;
      setOrders((prev) =>
        prev.map((o) => {
          if (selectedIds.has(o.id) && (o.status === 'Pending' || o.status === 'Confirmed')) {
            updated++;
            return { ...o, status: 'Processing' };
          }
          return o;
        }),
      );
      showToast(`Marked ${updated} eligible orders as Processing.`);
    } else if (action === 'export') {
      showToast(`Exported ${count} selected orders.`);
    } else if (action === 'invoices') {
      showToast(`Prepared invoices for ${count} selected orders.`);
    } else if (action === 'cancel') {
      setConfirmState({
        title: `Cancel ${count} Selected Orders`,
        description:
          'Completed or already cancelled orders will be skipped. Proceed with cancelling eligible selected orders?',
        onConfirm: () => {
          let cancelledCount = 0;
          setOrders((prev) =>
            prev.map((o) => {
              if (selectedIds.has(o.id) && o.status !== 'Completed' && o.status !== 'Cancelled') {
                cancelledCount++;
                return { ...o, status: 'Cancelled' };
              }
              return o;
            }),
          );
          setConfirmState(null);
          showToast(`Cancelled ${cancelledCount} eligible orders.`);
        },
      });
    }
  };

  const handleRowAction = (action: OrderRowActionType, order: OrderRecord) => {
    setMenuState(null);

    if (action === 'details') {
      if (onOpenOrderDetails) {
        onOpenOrderDetails(order.id);
      } else {
        showToast(`Viewing order details for #${order.id} (${order.customer}).`);
      }
      return;
    }

    if (action === 'advance-status') {
      const nextMap: Partial<Record<OrderWorkflowStatus, OrderWorkflowStatus>> = {
        Pending: 'Confirmed',
        Confirmed: 'Processing',
        Processing: 'Completed',
      };
      const nextStatus = nextMap[order.status];
      if (nextStatus) {
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)),
        );
        showToast(`Order #${order.id} status updated to ${nextStatus}.`);
      } else {
        showToast(`Order #${order.id} is already ${order.status}.`);
      }
      return;
    }

    if (action === 'advance-fulfillment') {
      const nextMap: Partial<Record<OrderFulfillmentStatus, OrderFulfillmentStatus>> = {
        Unfulfilled: 'Fulfilled',
        'Partially Fulfilled': 'Fulfilled',
        Fulfilled: 'Shipped',
        Shipped: 'Delivered',
      };
      const nextFulfillment = nextMap[order.fulfillment];
      if (nextFulfillment) {
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? { ...o, fulfillment: nextFulfillment } : o)),
        );
        showToast(`Order #${order.id} fulfillment updated to ${nextFulfillment}.`);
      } else {
        showToast(`Order #${order.id} is already ${order.fulfillment}.`);
      }
      return;
    }

    if (action === 'invoice') {
      showToast(`Prepared invoice for #${order.id} (${order.customer}).`);
      return;
    }

    if (action === 'cancel' || action === 'refund') {
      setConfirmState({
        title: action === 'cancel' ? `Cancel #${order.id}` : `Refund #${order.id}`,
        description:
          action === 'cancel'
            ? `Cancel order #${order.id} for ${order.customer} ($${order.total.toFixed(2)})? Cancellation is separate from payment refund.`
            : `Process refund for #${order.id} ($${order.total.toFixed(2)} to ${order.customer})?`,
        onConfirm: () => {
          setOrders((prev) =>
            prev.map((o) => {
              if (o.id !== order.id) return o;
              return action === 'cancel'
                ? { ...o, status: 'Cancelled' }
                : { ...o, payment: 'Refunded' };
            }),
          );
          setConfirmState(null);
          showToast(
            action === 'cancel'
              ? `Order #${order.id} cancelled.`
              : `Refund processed for #${order.id}.`,
          );
        },
      });
    }
  };

  const openRowMenu = (e: React.MouseEvent<HTMLButtonElement>, orderId: string) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuState({
      orderId,
      position: {
        top: Math.min(window.innerHeight - 260, rect.bottom + 6),
        left: Math.max(12, rect.right - 208),
      },
    });
  };

  const activeMenuOrder = menuState
    ? orders.find((o) => o.id === menuState.orderId) ?? null
    : null;

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation */}
      <DashboardSidebar
        activePage="orders"
        activeOrderFilter={statusFilter}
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
        onNavigateOrders={(filter) => {
          setStatusFilter(filter ?? 'all');
          setCurrentPage(1);
        }}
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
          contextMode="dashboard"
          searchQuery={globalSearch}
          onSearchChange={(val) => {
            setGlobalSearch(val);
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
            showToast(`Orders filtered for range: ${range}.`);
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
              id="order-toast"
              role="status"
              aria-live="polite"
              className="flex rounded-md p-4 border border-primary bg-accent text-on-accent items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <p id="order-toast-text" className="font-label text-label-md">
                  {toastMessage}
                </p>
              </div>
              <button
                id="order-toast-close"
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

          {/* Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 font-label text-label-sm text-slate-warm"
              >
                <span>Workspace</span>
                <span aria-hidden="true">/</span>
                <span className="text-on-background">Orders</span>
              </nav>
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-navy text-balance">
                Orders
              </h1>
              <p className="font-body text-body-sm sm:text-body-md text-slate-warm text-pretty">
                Manage customer orders, track fulfillment, and monitor payment status from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="more-actions-btn"
                type="button"
                onClick={() =>
                  showToast('Batch fulfillment and carrier sync available in More Actions.')
                }
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  more_horiz
                </span>
                <span>More Actions</span>
              </button>
              <button
                id="export-orders-btn"
                type="button"
                onClick={() => showToast('Filtered orders dataset prepared for export.')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Orders</span>
              </button>
              <button
                id="create-order-btn"
                type="button"
                onClick={() => showToast('Manual order creation drawer ready.')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg whitespace-nowrap cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Create Order</span>
              </button>
            </div>
          </section>

          {/* Order Summary KPI Cards */}
          <section
            aria-label="Order overview metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
          >
            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Total Orders
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-background text-dark-navy shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shopping_bag
                  </span>
                </span>
              </div>
              <div>
                <p
                  id="kpi-total-orders"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.total}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Sample dataset · +12.4% vs prior
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Pending Orders
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                  Pending
                </span>
              </div>
              <div>
                <p
                  id="kpi-pending-orders"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.pending}
                </p>
                <p className="font-body text-body-sm text-secondary-text">Awaiting confirmation</p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Processing Orders
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm shrink-0">
                  Active
                </span>
              </div>
              <div>
                <p
                  id="kpi-processing-orders"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.processing}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Currently being prepared
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Completed Orders
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                  Done
                </span>
              </div>
              <div>
                <p
                  id="kpi-completed-orders"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.completed}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Delivered &amp; completed
                </p>
              </div>
            </div>
          </section>

          {/* Order Search & Filters Toolbar */}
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
                  id="ord-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Search by order ID, customer name, or email"
                  placeholder="Search by order ID, customer name, or email"
                  className="w-full pl-10 pr-10 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
                {searchQuery.trim() !== '' && (
                  <button
                    id="ord-clear-search"
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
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
                  id="ord-filter-status"
                  aria-label="Filter by order status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'all' | OrderWorkflowStatus);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Order Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <select
                  id="ord-filter-payment"
                  aria-label="Filter by payment status"
                  value={paymentFilter}
                  onChange={(e) => {
                    setPaymentFilter(e.target.value as 'all' | OrderPaymentStatus);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Payment Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                  <option value="Partially Refunded">Partially Refunded</option>
                  <option value="Refunded">Refunded</option>
                </select>

                <select
                  id="ord-filter-fulfillment"
                  aria-label="Filter by fulfillment status"
                  value={fulfillmentFilter}
                  onChange={(e) => {
                    setFulfillmentFilter(e.target.value as 'all' | OrderFulfillmentStatus);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Fulfillment</option>
                  <option value="Unfulfilled">Unfulfilled</option>
                  <option value="Partially Fulfilled">Partially Fulfilled</option>
                  <option value="Fulfilled">Fulfilled</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>

                <select
                  id="ord-filter-store"
                  aria-label="Filter by store"
                  value={storeFilter}
                  onChange={(e) => {
                    const nextStore = e.target.value;
                    setStoreFilter(nextStore);
                    setSelectedTopStore(STORE_TO_TOPBAR_MAP[nextStore] ?? 'all');
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Stores</option>
                  {ORDER_STORES.map((storeName) => (
                    <option key={storeName} value={storeName}>
                      {storeName}
                    </option>
                  ))}
                </select>

                <select
                  id="ord-sort"
                  aria-label="Sort orders"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as OrderSortBy);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="total-desc">Sort: Highest Total</option>
                  <option value="total-asc">Sort: Lowest Total</option>
                </select>

                <button
                  id="ord-clear-filters"
                  type="button"
                  onClick={clearAllFilters}
                  className="px-2 py-2 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
                >
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>

            {/* Contextual Bulk Order Action Toolbar */}
            {selectedIds.size > 0 && (
              <div
                id="ord-bulk-bar"
                className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border"
              >
                <div className="flex items-center gap-2">
                  <span
                    id="ord-bulk-count"
                    className="px-2 py-1 rounded bg-accent text-on-accent font-label text-label-sm tabular-nums"
                  >
                    {selectedIds.size} selected
                  </span>
                  <button
                    id="ord-bulk-clear"
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="font-label text-label-sm text-secondary-text hover:text-on-surface cursor-pointer"
                  >
                    Clear selection
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleBulkAction('processing')}
                    className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Mark as Processing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('export')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Export Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('invoices')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Print Selected Invoices
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('cancel')}
                    className="px-2 py-1 rounded border border-error bg-error-container text-on-error-container hover:bg-error hover:text-on-error font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Cancel Selected
                  </button>
                </div>
              </div>
            )}
          </section>

          {totalFiltered === 0 ? (
            /* Empty / No Matching Orders State */
            <section
              id="ord-empty-section"
              className="bg-surface border border-border rounded-md p-12 text-center flex flex-col items-center justify-center gap-4"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  shopping_bag
                </span>
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 className="font-title text-title-lg text-dark-navy">No matching orders</h2>
                <p className="font-body text-body-sm text-secondary-text">
                  Try changing your search or filters.
                </p>
              </div>
              <button
                id="ord-empty-clear-btn"
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                Clear Filters
              </button>
            </section>
          ) : (
            <div id="ord-list-wrapper" className="flex flex-col gap-4">
              {/* Desktop/Tablet Orders Data Table */}
              <section
                id="ord-table-section"
                className="hidden md:block bg-surface border border-border rounded-md shadow-sm overflow-hidden"
              >
                <div className="w-full overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-subtle border-b border-border">
                      <tr>
                        <th scope="col" className="px-4 py-2 w-10">
                          <input
                            id="ord-select-all"
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={(e) => toggleSelectAll(e.target.checked)}
                            aria-label="Select all orders"
                            className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                          />
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Order ID
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Customer
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Order Date
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Items
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Total
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Payment Status
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Fulfillment
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody id="ord-tbody" className="divide-y divide-border">
                      {pageItems.map((o) => (
                        <tr
                          key={o.id}
                          onClick={(e) => {
                            const target = e.target as HTMLElement;
                            if (
                              target.closest('input[type="checkbox"]') ||
                              target.closest('[data-ord-menu]')
                            ) {
                              return;
                            }
                            if (onOpenOrderDetails) {
                              onOpenOrderDetails(o.id);
                            } else {
                              showToast(`Viewing order details for #${o.id} (${o.customer}).`);
                            }
                          }}
                          className="hover:bg-background/60 transition-colors duration-state-change cursor-pointer"
                        >
                          <td className="px-4 py-2">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(o.id)}
                              onChange={(e) => toggleSelectRow(o.id, e.target.checked)}
                              aria-label={`Select ${o.id}`}
                              className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onOpenOrderDetails) {
                                  onOpenOrderDetails(o.id);
                                } else {
                                  showToast(`Viewing order details for #${o.id} (${o.customer}).`);
                                }
                              }}
                              className="font-mono text-mono-sm text-primary hover:underline font-semibold whitespace-nowrap cursor-pointer"
                            >
                              #{o.id}
                            </button>
                          </td>
                          <td className="px-4 py-2">
                            <p className="font-label text-label-md text-dark-navy whitespace-nowrap">
                              {o.customer}
                            </p>
                            <p className="font-body text-body-sm text-secondary-text whitespace-nowrap">
                              {o.email}
                            </p>
                          </td>
                          <td className="px-4 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                            {o.date}
                          </td>
                          <td className="px-4 py-2 font-body text-body-sm text-on-surface text-right tabular-nums whitespace-nowrap">
                            {o.items}
                          </td>
                          <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${o.total.toFixed(2)}
                          </td>
                          <td className="px-4 py-2">
                            <PaymentStatusBadge value={o.payment} />
                          </td>
                          <td className="px-4 py-2">
                            <OrderStatusBadge value={o.status} />
                          </td>
                          <td className="px-4 py-2">
                            <FulfillmentStatusBadge value={o.fulfillment} />
                          </td>
                          <td className="px-4 py-2 text-right">
                            <button
                              type="button"
                              data-ord-menu={o.id}
                              onClick={(e) => openRowMenu(e, o.id)}
                              aria-label={`Actions for ${o.id}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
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
              </section>

              {/* Mobile Responsive Order Cards */}
              <section
                id="ord-mobile-cards"
                className="md:hidden flex flex-col gap-2"
                aria-label="Orders list"
              >
                {pageItems.map((o) => (
                  <div
                    key={o.id}
                    className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(o.id)}
                          onChange={(e) => toggleSelectRow(o.id, e.target.checked)}
                          aria-label={`Select ${o.id}`}
                          className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer shrink-0"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (onOpenOrderDetails) {
                                onOpenOrderDetails(o.id);
                              } else {
                                showToast(`Viewing order details for #${o.id} (${o.customer}).`);
                              }
                            }}
                            className="font-mono text-mono-sm text-primary font-semibold cursor-pointer"
                          >
                            #{o.id}
                          </button>
                          <p className="font-label text-label-md text-dark-navy truncate">
                            {o.customer}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="font-label text-label-lg text-dark-navy tabular-nums">
                          ${o.total.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          data-ord-menu={o.id}
                          onClick={(e) => openRowMenu(e, o.id)}
                          aria-label={`Actions for ${o.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface cursor-pointer"
                        >
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            more_vert
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <OrderStatusBadge value={o.status} />
                      <PaymentStatusBadge value={o.payment} />
                      <FulfillmentStatusBadge value={o.fulfillment} />
                    </div>
                    <div className="flex items-center justify-between text-body-sm text-secondary-text pt-1 border-t border-border">
                      <span>{o.items} items</span>
                      <span className="tabular-nums">{o.date}</span>
                    </div>
                  </div>
                ))}
              </section>

              {/* Pagination Footer */}
              <section
                id="ord-pagination"
                className="bg-surface border border-border rounded-md px-4 sm:px-6 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <p
                    id="ord-pagination-info"
                    className="font-body text-body-sm text-secondary-text tabular-nums"
                  >
                    Showing {startIdx + 1}–{Math.min(startIdx + pageSize, totalFiltered)} of{' '}
                    {totalFiltered} orders
                  </p>
                  <select
                    id="ord-page-size"
                    aria-label="Orders per page"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    id="ord-prev-btn"
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:bg-background disabled:text-slate-warm disabled:cursor-not-allowed font-label text-label-sm cursor-pointer"
                  >
                    Previous
                  </button>
                  <span
                    id="ord-page-indicator"
                    className="px-2 py-1 font-label text-label-sm text-on-surface tabular-nums"
                  >
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    id="ord-next-btn"
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:bg-background disabled:text-slate-warm disabled:cursor-not-allowed font-label text-label-sm cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Contextual Order Actions Menu */}
      <OrderRowActionsMenu
        order={activeMenuOrder}
        position={menuState?.position ?? null}
        onClose={() => setMenuState(null)}
        onAction={handleRowAction}
      />

      {/* Confirmation Dialog */}
      <OrderConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />
    </div>
  );
};
