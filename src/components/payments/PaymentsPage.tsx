import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_PAYMENT_RECONCILIATIONS,
  INITIAL_PAYMENT_REFUNDS,
  INITIAL_PAYMENT_TRANSACTIONS,
  PAYMENT_BASELINE_METRICS,
  PAYMENT_PROVIDERS,
} from '../../data/paymentsData';
import type {
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  PaymentMainTab,
  PaymentMethodType,
  PaymentPreviewState,
  PaymentProviderName,
  PaymentRefundRecord,
  PaymentSortBy,
  PaymentTransaction,
  PaymentTransactionStatus,
  ReconciliationRecord,
} from '../../types';
import {
  applyTransactionRefund,
  filterAndSortTransactions,
  generateTransactionsCsv,
  getPaymentBadgeClass,
} from '../../utils/paymentsLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  GatewaySettingsModal,
  ReconciliationReviewModal,
} from './PaymentModals';
import { RefundModal } from './RefundModal';
import { TransactionDetailDrawer } from './TransactionDetailDrawer';

interface PaymentsPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigateShipping?: () => void;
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

function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const PaymentsPage: React.FC<PaymentsPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigateShipping,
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

  // Data state
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(
    INITIAL_PAYMENT_TRANSACTIONS,
  );
  const [refunds, setRefunds] = useState<PaymentRefundRecord[]>(INITIAL_PAYMENT_REFUNDS);
  const [reconciliations, setReconciliations] = useState<ReconciliationRecord[]>(
    INITIAL_PAYMENT_RECONCILIATIONS,
  );

  // View & Filter state
  const [mainTab, setMainTab] = useState<PaymentMainTab>('transactions');
  const [viewState, setViewState] = useState<PaymentPreviewState>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentTransactionStatus>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethodType>('all');
  const [providerFilter, setProviderFilter] = useState<'all' | PaymentProviderName>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<PaymentSortBy>('newest');

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Overlays
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const [activeDrawerTxnId, setActiveDrawerTxnId] = useState<string | null>(null);
  const [refundModalTxn, setRefundModalTxn] = useState<PaymentTransaction | null>(null);
  const [reviewRecord, setReviewRecord] = useState<ReconciliationRecord | null>(null);
  const [gatewaySettingsOpen, setGatewaySettingsOpen] = useState(false);
  const [sentRetryIds, setSentRetryIds] = useState<Set<string>>(new Set());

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

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    document.addEventListener('click', handleDocClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filteredTransactions = useMemo(
    () =>
      filterAndSortTransactions(transactions, {
        search: searchQuery || globalSearch,
        status: statusFilter,
        method: methodFilter,
        provider: providerFilter,
        store: storeFilter,
        sort: sortBy,
      }),
    [
      transactions,
      searchQuery,
      globalSearch,
      statusFilter,
      methodFilter,
      providerFilter,
      storeFilter,
      sortBy,
    ],
  );

  const totalFiltered = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredTransactions.slice(startIdx, startIdx + pageSize);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((t) => selectedIds.has(t.id));

  const toggleSelectAllPage = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      pageItems.forEach((t) => {
        if (checked) next.add(t.id);
        else next.delete(t.id);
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
    setMethodFilter('all');
    setProviderFilter('all');
    setStoreFilter('all');
    setSelectedTopStore('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const extraRefundedTotal = useMemo(() => {
    const addedCount = Math.max(0, refunds.length - INITIAL_PAYMENT_REFUNDS.length);
    const addedSum = refunds
      .slice(0, addedCount)
      .reduce((sum, r) => sum + r.amount, 0);
    return {
      amount: PAYMENT_BASELINE_METRICS.refundedAmount + addedSum,
      count: PAYMENT_BASELINE_METRICS.refundedCount + addedCount,
    };
  }, [refunds]);

  const failedTransactions = useMemo(
    () => transactions.filter((t) => t.status === 'Failed'),
    [transactions],
  );

  const activeDrawerTxn = activeDrawerTxnId
    ? transactions.find((t) => t.id === activeDrawerTxnId) ?? null
    : null;

  const handleConfirmRefund = (payload: {
    txnId: string;
    amount: number;
    reason: string;
    note: string;
  }) => {
    const target = transactions.find((t) => t.id === payload.txnId);
    if (!target) return;
    const { nextTransactions, nextRefunds } = applyTransactionRefund(
      transactions,
      refunds,
      {
        txnId: payload.txnId,
        amount: payload.amount,
        reason: payload.reason,
      },
    );
    setTransactions(nextTransactions);
    setRefunds(nextRefunds);
    setRefundModalTxn(null);
    showToast(`Refund of $${payload.amount.toFixed(2)} submitted to ${target.provider}`);
  };

  const handleSendRetryLink = async (txn: PaymentTransaction) => {
    const retryUrl = `https://checkout.matjarix.io/retry/${txn.id.toLowerCase()}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(retryUrl);
      }
    } catch {
      // Clipboard may be blocked in headless contexts; still record action
    }
    setSentRetryIds((prev) => new Set(prev).add(txn.id));
    showToast(`Customer payment retry link copied for ${txn.customer}`);
  };

  const handleResolveReconciliation = (txnId: string, resolutionNote: string) => {
    setReconciliations((prev) =>
      prev.map((rec) =>
        rec.txnId === txnId
          ? {
              ...rec,
              status: 'Matched',
              settled: rec.amount,
              note: resolutionNote,
            }
          : rec,
      ),
    );
    setReviewRecord(null);
    showToast(`Reconciliation variance resolved for ${txnId}`);
  };

  const handleExportFiltered = () => {
    const csv = generateTransactionsCsv(filteredTransactions);
    triggerCsvDownload('matjarix-transactions.csv', csv);
    showToast('Exported filtered transactions (CSV)');
  };

  const handleExportSelected = () => {
    const selectedList = transactions.filter((t) => selectedIds.has(t.id));
    const csv = generateTransactionsCsv(selectedList);
    triggerCsvDownload('matjarix-selected-transactions.csv', csv);
    showToast(`Exported ${selectedIds.size} selected transactions (CSV)`);
  };

  const handleDownloadSettlementCsv = () => {
    setMoreMenuOpen(false);
    const headers = ['Internal Txn', 'Provider Ref', 'Txn Amount', 'Settled', 'Date', 'Status'];
    const rows = reconciliations.map((r) =>
      [r.txnId, r.ref, r.amount.toFixed(2), r.settled.toFixed(2), r.date, r.status].join(','),
    );
    triggerCsvDownload('matjarix-settlement-report.csv', [headers.join(','), ...rows].join('\n'));
    showToast('Settlement report (CSV) downloaded');
  };

  const isTableVisible =
    viewState === 'default' && filteredTransactions.length > 0;

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="payments"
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
            showToast(`Payments summary updated for ${range}.`);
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
                Payments
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Monitor transactions, track payment performance, and manage refunds across your
                stores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="reconcile-header-btn"
                type="button"
                onClick={() => setMainTab('reconciliation')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  fact_check
                </span>
                <span>Reconcile Payments</span>
              </button>

              <div ref={moreMenuRef} className="relative">
                <button
                  id="more-actions-btn"
                  type="button"
                  aria-expanded={moreMenuOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreMenuOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
                >
                  <span>More Actions</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    expand_more
                  </span>
                </button>
                {moreMenuOpen && (
                  <div
                    id="more-actions-menu"
                    className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-md shadow-lg py-1 z-40"
                  >
                    <button
                      type="button"
                      id="download-settlement-btn"
                      onClick={handleDownloadSettlementCsv}
                      className="w-full text-left px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Download Settlement CSV
                    </button>
                    <button
                      type="button"
                      id="open-gateway-settings-btn"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setGatewaySettingsOpen(true);
                      }}
                      className="w-full text-left px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Gateway Settings
                    </button>
                  </div>
                )}
              </div>

              <button
                id="export-txns-btn"
                type="button"
                onClick={handleExportFiltered}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export Transactions</span>
              </button>
            </div>
          </section>

          {/* Five Payment Summary Cards */}
          <section aria-label="Payment Financial Summary" className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Financial Summary · Last 30 Days (Illustrative Preview · UTC)
              </span>
              <div className="flex items-center gap-1">
                <span className="font-label text-label-sm text-slate-warm hidden sm:inline">
                  View State:
                </span>
                <select
                  id="view-state-select"
                  aria-label="Switch preview state"
                  value={viewState}
                  onChange={(e) => setViewState(e.target.value as PaymentPreviewState)}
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
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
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
                        payments
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      {PAYMENT_BASELINE_METRICS.totalPaymentsDelta}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Total Payments
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      ${PAYMENT_BASELINE_METRICS.totalPayments.toLocaleString()}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Captured revenue (excludes pending)
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        check_circle
                      </span>
                    </span>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap">
                      {PAYMENT_BASELINE_METRICS.successfulDelta}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Successful Transactions
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {PAYMENT_BASELINE_METRICS.successfulCount}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    {PAYMENT_BASELINE_METRICS.captureRate} capture rate vs. prev. 30d
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-warning-container text-on-warning-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        schedule
                      </span>
                    </span>
                    <span className="font-label text-label-md text-warning tabular-nums whitespace-nowrap">
                      ${PAYMENT_BASELINE_METRICS.pendingAmount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Pending Payments
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {PAYMENT_BASELINE_METRICS.pendingCount}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Awaiting gateway confirmation
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-error-container text-on-error-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        error
                      </span>
                    </span>
                    <span className="font-label text-label-md text-error tabular-nums whitespace-nowrap">
                      ${PAYMENT_BASELINE_METRICS.failedAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Failed Payments
                    </span>
                    <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                      {PAYMENT_BASELINE_METRICS.failedCount}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Declined or 3DS failed attempts
                  </p>
                </article>

                <article className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-7 h-7 rounded bg-background border border-border text-dark-navy inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        currency_exchange
                      </span>
                    </span>
                    <span
                      id="kpi-refunded-count"
                      className="px-2 py-1 rounded-full bg-background border border-border text-slate-warm font-label text-label-sm tabular-nums whitespace-nowrap"
                    >
                      {extraRefundedTotal.count} txns
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary-text">
                      Refunded Amount
                    </span>
                    <span
                      id="kpi-refunded-amount"
                      className="font-headline text-headline-sm text-dark-navy tabular-nums"
                    >
                      ${extraRefundedTotal.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-secondary-text text-balance">
                    Completed &amp; submitted refunds
                  </p>
                </article>
              </div>
            )}
          </section>

          {/* Payment Analytics & Payment Providers */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            <div className="xl:col-span-7 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 className="font-title text-title-md text-dark-navy">Payment Analytics</h2>
                  <span className="font-body text-body-sm text-secondary-text">
                    · 30d settled attempts
                  </span>
                </div>
                <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums whitespace-nowrap">
                  96.8% Success Rate
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-label text-label-sm text-secondary-text">
                    <span>Status Distribution</span>
                    <span className="tabular-nums">384 total</span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden flex"
                    aria-label="Transaction status distribution"
                  >
                    <div className="h-2.5 bg-success w-[92.8%]" />
                    <div className="h-2.5 bg-warning w-[3.6%]" />
                    <div className="h-2.5 bg-error w-[2.1%]" />
                    <div className="h-2.5 bg-slate-warm w-[1.5%]" />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-sm text-secondary-text pt-1">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                      <span>Successful (92.8%)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-warning" aria-hidden="true" />
                      <span>Pending (3.6%)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-error" aria-hidden="true" />
                      <span>Failed (2.1%)</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-label text-label-sm text-secondary-text">
                    <span>Payment Method Mix</span>
                    <span className="tabular-nums">$42,890</span>
                  </div>
                  <div className="flex flex-col gap-1 font-body text-body-sm text-on-surface">
                    <div className="flex items-center justify-between">
                      <span>Credit &amp; Debit Cards</span>
                      <span className="font-label tabular-nums">70%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Digital Wallets (Apple Pay)</span>
                      <span className="font-label tabular-nums">24%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Bank Transfer (SEPA)</span>
                      <span className="font-label tabular-nums">6%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-dark-navy">Payment Providers</h2>
                <button
                  type="button"
                  onClick={() => setGatewaySettingsOpen(true)}
                  className="font-label text-label-sm text-primary hover:underline whitespace-nowrap cursor-pointer"
                >
                  Configure in Settings
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {PAYMENT_PROVIDERS.map((provider) => (
                  <div
                    key={provider.id}
                    className="bg-background border border-border rounded p-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-dark-navy">{provider.name}</p>
                      <p className="font-body text-body-sm text-slate-warm truncate">
                        {provider.subtitle}
                      </p>
                    </div>
                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                      {provider.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Primary Module Tabs */}
          <section className="flex flex-col gap-4">
            <div
              className="border-b border-border flex items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Payment operations views"
            >
              {(
                [
                  { key: 'transactions', label: 'Transactions' },
                  { key: 'refunds', label: 'Refund Management' },
                  {
                    key: 'failed',
                    label: `Failed Payments (${failedTransactions.length})`,
                  },
                  { key: 'reconciliation', label: 'Reconciliation' },
                ] as Array<{ key: PaymentMainTab; label: string }>
              ).map((tab) => {
                const active = mainTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    data-main-tab={tab.key}
                    aria-selected={active}
                    onClick={() => setMainTab(tab.key)}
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

            {/* TAB 1: Transactions */}
            {mainTab === 'transactions' && (
              <div id="panel-transactions" className="flex flex-col gap-4">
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
                        id="txn-search-input"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        aria-label="Search by Transaction ID, Order ID, customer name, email, or reference"
                        placeholder="Search Transaction ID, Order ID, customer, or reference..."
                        className="w-full pl-10 pr-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        id="filter-status"
                        aria-label="Filter by payment status"
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(
                            e.target.value as 'all' | PaymentTransactionStatus,
                          );
                          setCurrentPage(1);
                        }}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Successful">Successful</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Failed">Failed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      <select
                        id="filter-method"
                        aria-label="Filter by payment method"
                        value={methodFilter}
                        onChange={(e) => {
                          setMethodFilter(e.target.value as 'all' | PaymentMethodType);
                          setCurrentPage(1);
                        }}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Methods</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="Digital Wallet">Digital Wallet</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>

                      <select
                        id="filter-provider"
                        aria-label="Filter by payment provider"
                        value={providerFilter}
                        onChange={(e) => {
                          setProviderFilter(
                            e.target.value as 'all' | PaymentProviderName,
                          );
                          setCurrentPage(1);
                        }}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Providers</option>
                        <option value="Stripe">Stripe</option>
                        <option value="PayTabs GCC">PayTabs GCC</option>
                      </select>

                      <select
                        id="sort-select"
                        aria-label="Sort transactions"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as PaymentSortBy)}
                        className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="highest">Highest Amount</option>
                        <option value="lowest">Lowest Amount</option>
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
                          Bulk refunds are disabled for safety; use individual transaction review.
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          id="bulk-export-btn"
                          onClick={handleExportSelected}
                          className="px-2 py-1 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                        >
                          Export Selected
                        </button>
                        <button
                          type="button"
                          id="bulk-report-btn"
                          onClick={() =>
                            showToast(
                              `Generated report for ${selectedIds.size} transactions`,
                            )
                          }
                          className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Download Report
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Table / Mobile Cards / State Panels */}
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
                  ) : viewState !== 'default' || filteredTransactions.length === 0 ? (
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
                            ? 'receipt_long'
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
                            ? 'No transactions yet'
                            : viewState === 'error'
                              ? 'Payment provider connection error'
                              : viewState === 'permission'
                                ? 'Restricted financial access'
                                : 'No matching transactions'}
                        </h3>
                        <p id="state-desc" className="font-body text-body-sm text-secondary-text text-pretty">
                          {viewState === 'empty'
                            ? 'Payment transactions will appear here when your store begins processing payments.'
                            : viewState === 'error'
                              ? 'Unable to sync latest gateway statuses. Existing confirmed transactions remain preserved.'
                              : viewState === 'permission'
                                ? 'Your current role does not have permission to view settlement details or issue refunds.'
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
                            Retry Sync
                          </button>
                        )}
                        {viewState === 'default' && filteredTransactions.length === 0 && (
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
                                  aria-label="Select all visible transactions"
                                  className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                />
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Transaction ID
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
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap"
                              >
                                Date (UTC)
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap hidden xl:table-cell"
                              >
                                Method
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap hidden xl:table-cell"
                              >
                                Provider
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap"
                              >
                                Amount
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
                          <tbody id="txn-table-body" className="divide-y divide-border">
                            {pageItems.map((t) => {
                              const [datePart, timePart] = t.dateLabel.split(' · ');
                              return (
                                <tr
                                  key={t.id}
                                  onClick={() => setActiveDrawerTxnId(t.id)}
                                  className="hover:bg-background/70 transition-colors cursor-pointer"
                                >
                                  <td
                                    className="pl-4 pr-2 py-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedIds.has(t.id)}
                                      onChange={(e) => toggleSelectOne(t.id, e.target.checked)}
                                      aria-label={`Select ${t.id}`}
                                      className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                    />
                                  </td>
                                  <td className="px-2 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                                    {t.id}
                                  </td>
                                  <td
                                    className="px-2 py-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => onOpenOrderDetails(t.orderId)}
                                      className="font-mono text-mono-sm text-primary hover:underline whitespace-nowrap cursor-pointer"
                                    >
                                      #{t.orderId}
                                    </button>
                                  </td>
                                  <td className="px-2 py-2 max-w-[180px]">
                                    <p className="font-label text-label-md text-dark-navy truncate">
                                      {t.customer}
                                    </p>
                                    <p className="font-body text-body-sm text-secondary-text truncate">
                                      {t.email}
                                    </p>
                                  </td>
                                  <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                                    <p className="text-on-surface">{datePart}</p>
                                    {timePart && <p className="text-secondary-text">{timePart} UTC</p>}
                                  </td>
                                  <td className="px-2 py-2 font-body text-body-sm text-on-surface whitespace-nowrap hidden xl:table-cell">
                                    {t.methodDisplay}
                                  </td>
                                  <td className="px-2 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap hidden xl:table-cell">
                                    {t.provider}
                                  </td>
                                  <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                                    ${t.amount.toFixed(2)} {t.currency}
                                  </td>
                                  <td className="px-2 py-2">
                                    <span
                                      className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getPaymentBadgeClass(
                                        t.status,
                                      )}`}
                                    >
                                      {t.status}
                                    </span>
                                  </td>
                                  <td
                                    className="pl-2 pr-4 py-2 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setActiveDrawerTxnId(t.id)}
                                      aria-label={`View details for ${t.id}`}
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
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div id="mobile-cards-wrap" className="md:hidden divide-y divide-border">
                        {pageItems.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => setActiveDrawerTxnId(t.id)}
                            className="p-4 flex flex-col gap-2 cursor-pointer hover:bg-background/60"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.has(t.id)}
                                  onChange={(e) => toggleSelectOne(t.id, e.target.checked)}
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Select ${t.id}`}
                                  className="rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                                />
                                <div className="min-w-0">
                                  <p className="font-mono text-mono-sm text-dark-navy flex items-center gap-1 flex-wrap">
                                    <span>{t.id}</span>
                                    <span aria-hidden="true">·</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenOrderDetails(t.orderId);
                                      }}
                                      className="text-primary hover:underline cursor-pointer"
                                    >
                                      #{t.orderId}
                                    </button>
                                  </p>
                                  <p className="font-label text-label-md text-dark-navy truncate">
                                    {t.customer}
                                  </p>
                                </div>
                              </div>
                              <span className="font-label text-label-md text-dark-navy tabular-nums whitespace-nowrap">
                                ${t.amount.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-border text-body-sm">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${getPaymentBadgeClass(
                                  t.status,
                                )}`}
                              >
                                {t.status}
                              </span>
                              <span className="text-secondary-text tabular-nums">
                                {t.methodDisplay}
                              </span>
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
                            transactions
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
            )}

            {/* TAB 2: Refund Management */}
            {mainTab === 'refunds' && (
              <div
                id="panel-refunds"
                className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-md text-dark-navy">Refund Management</h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      Provider-confirmed and pending refund requests across orders.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-background border-b border-border">
                      <tr>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Refund ID
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Original Txn
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Order
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Customer
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Date
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Reason
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody id="refunds-table-body" className="divide-y divide-border">
                      {refunds.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                            {r.id}
                          </td>
                          <td className="px-2 py-2 font-mono text-mono-sm text-primary whitespace-nowrap">
                            {r.txnId}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenOrderDetails(r.orderId)}
                              className="font-mono text-mono-sm text-primary hover:underline cursor-pointer"
                            >
                              #{r.orderId}
                            </button>
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy">
                            {r.customer}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                            {r.date}
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${r.amount.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text">
                            {r.reason}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getPaymentBadgeClass(
                                r.status,
                              )}`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: Failed Payments */}
            {mainTab === 'failed' && (
              <div
                id="panel-failed"
                className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-md text-dark-navy">Failed Payments</h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      Declined or incomplete payment attempts (distinct from cancelled orders).
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-background border-b border-border">
                      <tr>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Transaction ID
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Order ID
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Customer
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Failure Date
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Failure Reason
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody id="failed-table-body" className="divide-y divide-border">
                      {failedTransactions.map((t) => {
                        const retrySent = sentRetryIds.has(t.id);
                        return (
                          <tr key={t.id}>
                            <td className="px-4 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                              {t.id}
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onOpenOrderDetails(t.orderId)}
                                className="font-mono text-mono-sm text-primary hover:underline cursor-pointer"
                              >
                                #{t.orderId}
                              </button>
                            </td>
                            <td className="px-2 py-2 font-label text-label-md text-dark-navy">
                              {t.customer}
                            </td>
                            <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                              ${t.amount.toFixed(2)}
                            </td>
                            <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                              {t.dateLabel}
                            </td>
                            <td className="px-2 py-2 font-body text-body-sm text-error">
                              {t.code}
                            </td>
                            <td className="px-4 py-2 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleSendRetryLink(t)}
                                className={`px-2 py-1 rounded border font-label text-label-sm cursor-pointer ${
                                  retrySent
                                    ? 'border-primary/30 bg-accent-subtle text-on-accent'
                                    : 'border-border bg-surface text-on-surface hover:bg-surface-subtle'
                                }`}
                              >
                                {retrySent ? 'Retry Link Copied' : 'Send Retry Link'}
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

            {/* TAB 4: Reconciliation */}
            {mainTab === 'reconciliation' && (
              <div
                id="panel-reconciliation"
                className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-md text-dark-navy">
                      Payment Reconciliation
                    </h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      Compare internal captured amounts against gateway settlement payouts.
                      Discrepancies require authorized review.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-background border-b border-border">
                      <tr>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Internal Txn
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Provider Ref
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Txn Amount
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right"
                        >
                          Settled
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase"
                        >
                          Settlement Date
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
                          Review
                        </th>
                      </tr>
                    </thead>
                    <tbody id="reconcile-table-body" className="divide-y divide-border">
                      {reconciliations.map((rec) => (
                        <tr key={rec.txnId}>
                          <td className="px-4 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                            {rec.txnId}
                          </td>
                          <td className="px-2 py-2 font-mono text-mono-sm text-secondary-text whitespace-nowrap">
                            {rec.ref}
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${rec.amount.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${rec.settled.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                            {rec.date}
                          </td>
                          <td className="px-2 py-2">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${getPaymentBadgeClass(
                                rec.status,
                              )}`}
                            >
                              {rec.status}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right whitespace-nowrap">
                            {rec.status === 'Discrepancy Detected' ? (
                              <button
                                type="button"
                                onClick={() => setReviewRecord(rec)}
                                className="px-2 py-1 rounded bg-warning-container text-on-warning-container hover:opacity-90 font-label text-label-sm cursor-pointer"
                              >
                                Review
                              </button>
                            ) : (
                              <span className="font-body text-body-sm text-secondary-text">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Transaction Details Side Drawer */}
      <TransactionDetailDrawer
        transaction={activeDrawerTxn}
        onClose={() => setActiveDrawerTxnId(null)}
        onOpenOrderDetails={onOpenOrderDetails}
        onOpenRefundModal={(txn) => setRefundModalTxn(txn)}
      />

      {/* Refund Confirmation Modal */}
      <RefundModal
        transaction={refundModalTxn}
        onClose={() => setRefundModalTxn(null)}
        onSubmitRefund={handleConfirmRefund}
      />

      {/* Reconciliation Discrepancy Review Modal */}
      <ReconciliationReviewModal
        record={reviewRecord}
        onClose={() => setReviewRecord(null)}
        onResolve={handleResolveReconciliation}
      />

      {/* Gateway Settings Modal */}
      <GatewaySettingsModal
        open={gatewaySettingsOpen}
        providers={PAYMENT_PROVIDERS}
        onClose={() => setGatewaySettingsOpen(false)}
        onSave={(autoCapture, autoReconcile) => {
          setGatewaySettingsOpen(false);
          showToast(
            `Gateway preferences saved (Auto-capture: ${autoCapture ? 'On' : 'Off'}, Daily reconcile: ${autoReconcile ? 'On' : 'Off'}).`,
          );
        }}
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
