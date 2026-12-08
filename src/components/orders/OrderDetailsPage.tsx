import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getOrderDetailProfile } from '../../data/ordersData';
import type {
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderCommunicationEntry,
  OrderInternalNote,
  OrderRecord,
  OrderTimelineEvent,
  OrderWorkflowStatus,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { OrderCancelModal, OrderRefundModal } from './OrderDetailModals';
import { OrderDetailSidebar } from './OrderDetailSidebar';
import {
  FulfillmentStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from './OrderStatusBadges';

interface OrderDetailsPageProps {
  order: OrderRecord;
  onUpdateOrder: (updated: OrderRecord) => void;
  onDuplicateOrder?: (order: OrderRecord) => string | void;
  onBackToOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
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

const STORE_TO_TOPBAR: Record<string, DashboardStoreId> = {
  'Northside Flagship': 'northside',
  'GCC Online Store': 'gcc',
  'EU Direct': 'eu',
};

export const OrderDetailsPage: React.FC<OrderDetailsPageProps> = ({
  order,
  onUpdateOrder,
  onDuplicateOrder,
  onBackToOrders,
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
  const profile = useMemo(() => getOrderDetailProfile(order), [order]);

  const subtotal = useMemo(
    () => profile.lineItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [profile.lineItems],
  );
  const totalUnits = useMemo(
    () => profile.lineItems.reduce((sum, item) => sum + item.qty, 0),
    [profile.lineItems],
  );
  const grandTotal = useMemo(
    () =>
      Number(
        (subtotal - profile.discountAmount + profile.shippingCost + profile.taxAmount).toFixed(2),
      ),
    [subtotal, profile.discountAmount, profile.shippingCost, profile.taxAmount],
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedTopStore, setSelectedTopStore] = useState<DashboardStoreId>(
    STORE_TO_TOPBAR[order.store] ?? 'eu',
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const [timeline, setTimeline] = useState<OrderTimelineEvent[]>(profile.initialTimeline);
  const [notes, setNotes] = useState<OrderInternalNote[]>(profile.initialNotes);
  const [newNoteText, setNewNoteText] = useState('');
  const [communications, setCommunications] = useState<OrderCommunicationEntry[]>(
    profile.initialCommunications,
  );
  const [shippingAddress, setShippingAddress] = useState(profile.shippingAddress);
  const [isEditingShipping, setIsEditingShipping] = useState(false);
  const [draftShippingAddress, setDraftShippingAddress] = useState(profile.shippingAddress);

  const [refundedAmount, setRefundedAmount] = useState<number>(() => {
    if (order.payment === 'Refunded') return grandTotal;
    if (order.payment === 'Partially Refunded') return Number((grandTotal * 0.2).toFixed(2));
    return 0;
  });

  // Reset detail-local panels when switching to a different order
  useEffect(() => {
    const nextProfile = getOrderDetailProfile(order);
    const nextSubtotal = nextProfile.lineItems.reduce((s, item) => s + item.unitPrice * item.qty, 0);
    const nextGrandTotal = Number(
      (
        nextSubtotal -
        nextProfile.discountAmount +
        nextProfile.shippingCost +
        nextProfile.taxAmount
      ).toFixed(2),
    );
    setSelectedTopStore(STORE_TO_TOPBAR[order.store] ?? 'eu');
    setTimeline(nextProfile.initialTimeline);
    setNotes(nextProfile.initialNotes);
    setNewNoteText('');
    setCommunications(nextProfile.initialCommunications);
    setShippingAddress(nextProfile.shippingAddress);
    setDraftShippingAddress(nextProfile.shippingAddress);
    setIsEditingShipping(false);
    setRefundedAmount(
      order.payment === 'Refunded'
        ? nextGrandTotal
        : order.payment === 'Partially Refunded'
          ? Number((nextGrandTotal * 0.2).toFixed(2))
          : 0,
    );
  }, [order.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  const prependTimelineEvent = (title: string, desc: string, by = 'Layla Al-Rashid') => {
    setTimeline((prev) => [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        time: 'Apr 2, 2026 · Just now',
        desc,
        by,
      },
      ...prev,
    ]);
  };

  const handleAddNote = () => {
    const text = newNoteText.trim();
    if (!text) return;
    setNotes((prev) => [
      { id: Date.now(), author: 'Layla Al-Rashid', time: 'Just now', text },
      ...prev,
    ]);
    setNewNoteText('');
    showToast('Internal note added (visible to team only).');
  };

  const handleSendEmail = (kind: 'shipping' | 'delivery') => {
    const subject = kind === 'shipping' ? 'Shipping Update' : 'Delivery Notice';
    setCommunications((prev) => [
      {
        id: `comm-${Date.now()}`,
        subject,
        statusLabel: 'Queued',
        recipientInfo: `Sent to ${order.email} · Just now`,
      },
      ...prev,
    ]);
    showToast(
      kind === 'shipping'
        ? `Shipping update email queued for ${order.email}.`
        : `Delivery notice queued for ${order.email}.`,
    );
  };

  const handleCreateShipment = () => {
    onUpdateOrder({ ...order, fulfillment: 'Shipped' });
    prependTimelineEvent(
      'Order Shipped',
      `Shipment created with ${profile.carrier} (${profile.trackingNumber}).`,
    );
    showToast('Shipment created and order marked as Shipped.');
  };

  const handleConfirmDelivery = () => {
    onUpdateOrder({ ...order, fulfillment: 'Delivered', status: 'Completed' });
    prependTimelineEvent('Order Completed', 'Delivery confirmed; order marked Completed.');
    showToast('Delivery confirmed and order marked Completed.');
  };

  const handleConfirmRefund = (amount: number, reason: string) => {
    const nextRefundTotal = Number(Math.min(grandTotal, refundedAmount + amount).toFixed(2));
    const isFull = nextRefundTotal >= grandTotal - 0.01;
    setRefundedAmount(nextRefundTotal);
    onUpdateOrder({
      ...order,
      payment: isFull ? 'Refunded' : 'Partially Refunded',
    });
    setRefundModalOpen(false);
    prependTimelineEvent(
      'Refund Completed',
      `Refunded $${amount.toFixed(2)} (${reason}).`,
    );
    showToast(`Refund of $${amount.toFixed(2)} confirmed.`);
  };

  const handleConfirmCancel = () => {
    onUpdateOrder({ ...order, status: 'Cancelled' });
    setCancelModalOpen(false);
    prependTimelineEvent('Order Cancelled', `Order #${order.id} cancelled by store team.`);
    showToast(`Order #${order.id} has been cancelled.`);
  };

  const handleSaveShippingAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setShippingAddress(draftShippingAddress);
    setIsEditingShipping(false);
    prependTimelineEvent(
      'Shipping Address Updated',
      `Updated destination to ${draftShippingAddress.line1}, ${draftShippingAddress.line2}.`,
    );
    showToast('Shipping address updated.');
  };

  const fulfillmentSubtitle =
    order.fulfillment === 'Shipped'
      ? `Dispatched via ${profile.carrier}`
      : order.fulfillment === 'Delivered'
        ? 'Delivered to recipient'
        : order.fulfillment === 'Fulfilled'
          ? `All ${totalUnits} units packed`
          : order.fulfillment === 'Partially Fulfilled'
            ? `1 of ${order.items} items packed`
            : 'Awaiting fulfillment';

  const maxRefundable = Math.max(0.01, Number((grandTotal - refundedAmount).toFixed(2)));

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="orders"
        activeOrderFilter="all"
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
        onNavigateOrders={(filter) => onBackToOrders(filter)}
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
          onSearchChange={(val) => {
            setGlobalSearch(val);
            if (val.trim()) {
              showToast(`Use Orders list to search across orders for "${val.trim()}".`);
            }
          }}
          selectedStore={selectedTopStore}
          onStoreChange={(storeId) => {
            setSelectedTopStore(storeId);
            showToast(`Store view switched (${storeId.toUpperCase()}).`);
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
              id="details-toast"
              role="status"
              aria-live="polite"
              className="rounded-md p-4 border border-primary bg-accent text-on-accent flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <p id="details-toast-text" className="font-label text-label-md">
                  {toastMessage}
                </p>
              </div>
              <button
                id="details-toast-close"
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

          {/* 3. Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1 font-label text-label-sm text-slate-warm"
              >
                <button
                  type="button"
                  onClick={onNavigateDashboard}
                  className="hover:text-primary cursor-pointer"
                >
                  Dashboard
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onBackToOrders('all')}
                  className="hover:text-primary cursor-pointer"
                >
                  Orders
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-on-background">Order Details</span>
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-navy tabular-nums">
                  Order #{order.id}
                </h1>
                <div id="header-order-badge">
                  <OrderStatusBadge value={order.status} />
                </div>
              </div>

              <p className="font-body text-body-sm text-slate-warm tabular-nums text-balance">
                {order.date} &nbsp;·&nbsp; {order.customer} &nbsp;·&nbsp; Store: {order.store}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onBackToOrders('all')}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Orders</span>
              </button>

              <button
                id="print-invoice-btn"
                type="button"
                onClick={() => showToast(`Invoice for #${order.id} prepared.`)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  print
                </span>
                <span>Print Invoice</span>
              </button>

              <div ref={moreMenuRef} className="relative">
                <button
                  id="header-more-btn"
                  type="button"
                  aria-expanded={moreMenuOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreMenuOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-md whitespace-nowrap cursor-pointer"
                >
                  <span>More Actions</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                {moreMenuOpen && (
                  <div
                    id="header-more-menu"
                    className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-md shadow-lg py-1 z-40"
                  >
                    <button
                      type="button"
                      id="menu-duplicate-btn"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        const newId = onDuplicateOrder?.(order);
                        showToast(
                          newId
                            ? `Draft order #${newId} duplicated from #${order.id}.`
                            : `Draft order duplicated from #${order.id}.`,
                        );
                      }}
                      className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Duplicate Order
                    </button>
                    <button
                      type="button"
                      id="menu-export-btn"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        showToast(`Order #${order.id} details exported.`);
                      }}
                      className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
                    >
                      Export Order Details
                    </button>
                    <div className="border-t border-border my-1" />
                    <button
                      type="button"
                      id="menu-refund-btn"
                      disabled={
                        order.payment === 'Refunded' ||
                        order.payment === 'Pending' ||
                        order.payment === 'Failed'
                      }
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setRefundModalOpen(true);
                      }}
                      className="w-full text-left px-4 py-1.5 font-body text-body-sm text-warning hover:bg-warning-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Process Refund
                    </button>
                    <button
                      type="button"
                      id="menu-cancel-btn"
                      disabled={order.status === 'Cancelled' || order.status === 'Completed'}
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setCancelModalOpen(true);
                      }}
                      className="w-full text-left px-4 py-1.5 font-body text-body-sm text-error hover:bg-error-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Two-Column Layout (~68% Main Content / ~32% Right Sidebar) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Column (8 cols) */}
            <div className="lg:col-span-8 min-w-0 flex flex-col gap-6">
              {/* 4. Order Overview */}
              <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-title text-title-lg text-dark-navy">Order Overview</h2>
                  <span className="font-mono text-mono-sm text-secondary-text">
                    Channel: {profile.channel}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-background border border-border rounded p-4 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-slate-warm uppercase">
                      Order Status
                    </span>
                    <div id="ov-order-badge" className="flex items-center">
                      <OrderStatusBadge value={order.status} />
                    </div>
                    <span className="font-body text-body-sm text-slate-warm tabular-nums">
                      Updated {order.date.replace(', 2026', '')}
                    </span>
                  </div>

                  <div className="bg-background border border-border rounded p-4 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-slate-warm uppercase">
                      Payment Status
                    </span>
                    <div id="ov-payment-badge" className="flex items-center">
                      <PaymentStatusBadge value={order.payment} />
                    </div>
                    <span className="font-body text-body-sm text-slate-warm tabular-nums">
                      Confirmed {profile.paymentDate}
                    </span>
                  </div>

                  <div className="bg-background border border-border rounded p-4 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-slate-warm uppercase">
                      Fulfillment Status
                    </span>
                    <div id="ov-fulfill-badge" className="flex items-center">
                      <FulfillmentStatusBadge value={order.fulfillment} />
                    </div>
                    <span
                      id="ov-fulfill-time"
                      className="font-body text-body-sm text-slate-warm tabular-nums"
                    >
                      {fulfillmentSubtitle}
                    </span>
                  </div>
                </div>
              </section>

              {/* 6. Order Items */}
              <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-lg text-dark-navy">Order Items</h2>
                  <span className="font-label text-label-md text-secondary-text tabular-nums">
                    {profile.lineItems.length} line items · {totalUnits} units
                  </span>
                </div>

                {/* Desktop/Tablet Items Table */}
                <div className="hidden md:block w-full overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-subtle border-b border-border">
                      <tr>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Product
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          SKU
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                        >
                          Variant
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Unit Price
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Qty
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                        >
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {profile.lineItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-background border border-border text-dark-navy shrink-0">
                                <span
                                  className="material-symbols-outlined text-body-md"
                                  aria-hidden="true"
                                >
                                  {item.icon}
                                </span>
                              </span>
                              <span className="font-label text-label-md text-dark-navy whitespace-nowrap">
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-2 py-2 font-mono text-mono-sm text-secondary-text whitespace-nowrap">
                            {item.sku}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap">
                            {item.variant}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-on-surface text-right tabular-nums whitespace-nowrap">
                            ${item.unitPrice.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-on-surface text-right tabular-nums whitespace-nowrap">
                            {item.qty}
                          </td>
                          <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                            ${(item.unitPrice * item.qty).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Items Cards */}
                <div className="md:hidden divide-y divide-border">
                  {profile.lineItems.map((item) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-dark-navy truncate">
                          {item.name}
                        </p>
                        <p className="font-mono text-mono-sm text-secondary-text">
                          {item.sku} · {item.variant} · Qty {item.qty}
                        </p>
                      </div>
                      <span className="font-label text-label-md text-dark-navy tabular-nums shrink-0">
                        ${(item.unitPrice * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 10. Billing and Shipping Addresses */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                <div className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2 h-full">
                  <div className="flex items-center gap-2 border-b border-border pb-2">
                    <span
                      className="material-symbols-outlined text-title-md text-secondary-text"
                      aria-hidden="true"
                    >
                      receipt
                    </span>
                    <h2 className="font-title text-title-md text-dark-navy">Billing Address</h2>
                  </div>
                  <div className="font-body text-body-sm text-on-surface flex flex-col gap-1">
                    <p className="font-label text-label-md text-dark-navy">
                      {profile.billingAddress.name}
                    </p>
                    <p>{profile.billingAddress.line1}</p>
                    <p>{profile.billingAddress.line2}</p>
                    <p>{profile.billingAddress.country}</p>
                    <p className="text-secondary-text tabular-nums">
                      {profile.billingAddress.phone}
                    </p>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2 h-full">
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-title-md text-primary"
                        aria-hidden="true"
                      >
                        local_shipping
                      </span>
                      <h2 className="font-title text-title-md text-dark-navy">Shipping Address</h2>
                    </div>
                    <button
                      id="edit-shipping-addr-btn"
                      type="button"
                      onClick={() => {
                        if (!isEditingShipping) {
                          setDraftShippingAddress(shippingAddress);
                          setIsEditingShipping(true);
                          showToast('Shipping address edit mode ready.');
                        } else {
                          setIsEditingShipping(false);
                        }
                      }}
                      className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                    >
                      {isEditingShipping ? 'Cancel' : 'Edit'}
                    </button>
                  </div>

                  {isEditingShipping ? (
                    <form onSubmit={handleSaveShippingAddress} className="flex flex-col gap-2">
                      <input
                        type="text"
                        aria-label="Recipient name"
                        value={draftShippingAddress.name}
                        onChange={(e) =>
                          setDraftShippingAddress((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                        required
                      />
                      <input
                        type="text"
                        aria-label="Street address"
                        value={draftShippingAddress.line1}
                        onChange={(e) =>
                          setDraftShippingAddress((prev) => ({ ...prev, line1: e.target.value }))
                        }
                        className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                        required
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          aria-label="City and postal code"
                          value={draftShippingAddress.line2}
                          onChange={(e) =>
                            setDraftShippingAddress((prev) => ({ ...prev, line2: e.target.value }))
                          }
                          className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                          required
                        />
                        <input
                          type="text"
                          aria-label="Country"
                          value={draftShippingAddress.country}
                          onChange={(e) =>
                            setDraftShippingAddress((prev) => ({
                              ...prev,
                              country: e.target.value,
                            }))
                          }
                          className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="submit"
                          className="px-3 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
                        >
                          Save Address
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="font-body text-body-sm text-on-surface flex flex-col gap-1">
                      <p className="font-label text-label-md text-dark-navy">
                        {shippingAddress.name}
                      </p>
                      <p>{shippingAddress.line1}</p>
                      <p>{shippingAddress.line2}</p>
                      <p>{shippingAddress.country}</p>
                      <p className="text-secondary-text tabular-nums">{shippingAddress.phone}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* 11. Order Activity Timeline */}
              <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-dark-navy">Order Activity Timeline</h2>
                <ol
                  id="activity-timeline"
                  className="flex flex-col gap-4 border-l-2 border-border pl-4 ml-1"
                >
                  {timeline.map((ev, idx) => (
                    <li key={ev.id} className="relative pl-2">
                      <span
                        className={`absolute -left-[23px] top-1 w-3 h-3 rounded-full ${
                          idx === 0 ? 'bg-primary' : 'bg-border-strong'
                        } border-2 border-surface`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="font-label text-label-md text-dark-navy">{ev.title}</p>
                        <span className="font-mono text-mono-sm text-secondary-text tabular-nums">
                          {ev.time}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-secondary-text">{ev.desc}</p>
                      <p className="font-label text-label-sm text-slate-warm">{ev.by}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {/* 12. Internal Notes & 13. Customer Communication */}
              <div className="flex flex-col gap-4">
                {/* Internal Notes */}
                <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-dark-navy">Internal Notes</h2>
                    <span className="px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
                      Team Only
                    </span>
                  </div>

                  <div id="internal-notes-list" className="flex flex-col gap-2">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className="bg-background border border-border rounded p-2 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-label text-label-sm text-dark-navy">
                            {n.author}
                          </span>
                          <span className="font-mono text-mono-sm text-slate-warm tabular-nums">
                            {n.time}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface">{n.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1 pt-1 border-t border-border">
                    <label htmlFor="new-note-input" className="sr-only">
                      Add internal note
                    </label>
                    <textarea
                      id="new-note-input"
                      rows={2}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Add a private note for your team..."
                      className="w-full px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                    />
                    <button
                      id="add-note-btn"
                      type="button"
                      onClick={handleAddNote}
                      className="self-end px-4 py-1.5 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                    >
                      Add Note
                    </button>
                  </div>
                </section>

                {/* Customer Communication */}
                <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-dark-navy">
                      Customer Communication
                    </h2>
                    <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
                      Email Active
                    </span>
                  </div>

                  <div id="comm-history" className="flex flex-col gap-2">
                    {communications.map((c) => (
                      <div
                        key={c.id}
                        className="bg-background border border-border rounded p-2 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-label text-label-sm text-dark-navy">
                            {c.subject}
                          </span>
                          <span className="font-label text-label-sm text-success">
                            {c.statusLabel}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-slate-warm text-balance">
                          {c.recipientInfo}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-border">
                    <button
                      id="send-shipping-email-btn"
                      type="button"
                      onClick={() => handleSendEmail('shipping')}
                      className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                    >
                      Send Shipping Update
                    </button>
                    <button
                      id="send-delivery-email-btn"
                      type="button"
                      onClick={() => handleSendEmail('delivery')}
                      className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                    >
                      Send Delivery Notice
                    </button>
                  </div>
                </section>
              </div>
            </div>

            {/* Right Sidebar (4 cols ~32%) */}
            <OrderDetailSidebar
              order={order}
              profile={profile}
              totalUnits={totalUnits}
              subtotal={subtotal}
              grandTotal={grandTotal}
              refundedAmount={refundedAmount}
              onViewCustomerProfile={() =>
                showToast(`Viewing customer profile for ${order.customer} (${profile.customerId}).`)
              }
              onViewTransaction={() =>
                showToast(`Transaction ${profile.transactionId} verified via Stripe Gateway.`)
              }
              onOpenRefund={() => setRefundModalOpen(true)}
              onTrackingClick={() =>
                showToast(
                  `Tracking ${profile.trackingNumber} (${profile.carrier}) copied to clipboard.`,
                )
              }
              onCreateShipment={handleCreateShipment}
              onConfirmDelivery={handleConfirmDelivery}
            />
          </div>
        </main>
      </div>

      {/* Refund Dialog */}
      <OrderRefundModal
        isOpen={refundModalOpen}
        orderId={order.id}
        maxRefundable={maxRefundable}
        onCancel={() => setRefundModalOpen(false)}
        onConfirm={handleConfirmRefund}
      />

      {/* Cancel Order Confirmation Dialog */}
      <OrderCancelModal
        isOpen={cancelModalOpen}
        orderId={order.id}
        onKeep={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
};
