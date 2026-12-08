import React from 'react';
import type { OrderDetailProfile } from '../../data/ordersData';
import type { OrderRecord } from '../../types';
import { FulfillmentStatusBadge, PaymentStatusBadge } from './OrderStatusBadges';

interface OrderDetailSidebarProps {
  order: OrderRecord;
  profile: OrderDetailProfile;
  totalUnits: number;
  subtotal: number;
  grandTotal: number;
  refundedAmount: number;
  onViewCustomerProfile: () => void;
  onViewTransaction: () => void;
  onOpenRefund: () => void;
  onTrackingClick: () => void;
  onCreateShipment: () => void;
  onConfirmDelivery: () => void;
}

export const OrderDetailSidebar: React.FC<OrderDetailSidebarProps> = ({
  order,
  profile,
  totalUnits,
  subtotal,
  grandTotal,
  refundedAmount,
  onViewCustomerProfile,
  onViewTransaction,
  onOpenRefund,
  onTrackingClick,
  onCreateShipment,
  onConfirmDelivery,
}) => {
  const isPaymentCollected =
    order.payment === 'Paid' ||
    order.payment === 'Partially Refunded' ||
    order.payment === 'Refunded';
  const amountPaid = isPaymentCollected ? grandTotal : 0;

  const canRefund =
    order.payment !== 'Refunded' &&
    order.payment !== 'Pending' &&
    order.payment !== 'Failed' &&
    grandTotal - refundedAmount > 0.01;

  const canCreateShipment =
    order.status !== 'Cancelled' &&
    (order.fulfillment === 'Unfulfilled' ||
      order.fulfillment === 'Partially Fulfilled' ||
      order.fulfillment === 'Fulfilled');

  const canConfirmDelivery =
    order.status !== 'Cancelled' && order.fulfillment === 'Shipped';

  return (
    <aside className="lg:col-span-4 min-w-0 flex flex-col gap-6">
      {/* 7. Pricing & Order Summary */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
        <h2 className="font-title text-title-md text-dark-navy border-b border-border pb-2">
          Order Summary
        </h2>

        <div className="flex items-center justify-between text-body-sm">
          <span className="text-secondary-text">Subtotal ({totalUnits} items)</span>
          <span className="font-body text-on-surface tabular-nums">${subtotal.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between text-body-sm">
          <span className="text-secondary-text">Discount</span>
          <span className="font-body text-on-surface tabular-nums">
            {profile.discountAmount > 0 ? `-$${profile.discountAmount.toFixed(2)}` : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between text-body-sm">
          <span className="text-secondary-text">Shipping ({profile.shippingMethod})</span>
          <span className="font-body text-on-surface tabular-nums">
            ${profile.shippingCost.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between text-body-sm">
          <span className="text-secondary-text">VAT / Tax</span>
          <span className="font-body text-on-surface tabular-nums">
            ${profile.taxAmount.toFixed(2)}
          </span>
        </div>

        <div className="border-t border-border pt-2 mt-1 flex items-center justify-between">
          <span className="font-label text-label-lg text-dark-navy">Total Amount</span>
          <span className="font-title text-title-lg text-dark-navy tabular-nums">
            ${grandTotal.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between text-body-sm pt-1">
          <span className="text-secondary-text">Amount Paid</span>
          <span
            id="summary-paid"
            className={`font-label text-label-md tabular-nums ${
              isPaymentCollected ? 'text-success' : 'text-warning'
            }`}
          >
            ${amountPaid.toFixed(2)}
          </span>
        </div>

        {refundedAmount > 0 && (
          <div id="summary-refunded-row" className="flex items-center justify-between text-body-sm">
            <span className="text-secondary-text">Refunded</span>
            <span id="summary-refunded" className="font-label text-label-md text-error tabular-nums">
              -${refundedAmount.toFixed(2)}
            </span>
          </div>
        )}
      </section>

      {/* 5. Customer Information */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-dark-navy">Customer</h2>
          <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
            {profile.customerBadge}
          </span>
        </div>

        <div>
          <p className="font-label text-label-md text-dark-navy">{order.customer}</p>
          <p className="font-mono text-mono-sm text-secondary-text">
            {profile.customerId} · {profile.previousOrders} previous orders
          </p>
        </div>

        <div className="text-body-sm text-secondary-text flex flex-col gap-1 pt-1 border-t border-border">
          <span className="break-all">{order.email}</span>
          <span className="tabular-nums">{profile.phone}</span>
        </div>

        <button
          id="view-customer-btn"
          type="button"
          onClick={onViewCustomerProfile}
          className="mt-1 w-full px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
        >
          View Customer Profile
        </button>
      </section>

      {/* 8. Payment Information */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-dark-navy">Payment</h2>
          <div id="pay-card-badge">
            <PaymentStatusBadge value={order.payment} />
          </div>
        </div>

        <div className="text-body-sm flex flex-col gap-1">
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Method</span>
            <span className="font-label text-on-surface">{profile.paymentMethod}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Transaction ID</span>
            <span className="font-mono text-mono-sm text-on-surface">{profile.transactionId}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Date</span>
            <span className="text-on-surface tabular-nums">{profile.paymentDate}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 pt-2 border-t border-border">
          <button
            id="view-txn-btn"
            type="button"
            onClick={onViewTransaction}
            className="w-full px-2 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
          >
            View Transaction
          </button>
          <button
            id="open-refund-btn"
            type="button"
            disabled={!canRefund}
            onClick={onOpenRefund}
            className="w-full px-2 py-1.5 rounded border border-border bg-surface text-warning hover:bg-warning-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-sm cursor-pointer"
          >
            Process Refund
          </button>
        </div>
      </section>

      {/* 9. Shipping & Fulfillment */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
        <div className="flex flex-col items-start gap-1">
          <h2 className="font-title text-title-md text-dark-navy">Shipping &amp; Fulfillment</h2>
          <div id="ship-card-badge">
            <FulfillmentStatusBadge value={order.fulfillment} />
          </div>
        </div>

        <div className="text-body-sm flex flex-col gap-1">
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Carrier</span>
            <span className="font-label text-on-surface">{profile.carrier}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Tracking</span>
            <button
              id="tracking-link"
              type="button"
              onClick={onTrackingClick}
              className="font-mono text-mono-sm text-primary hover:underline cursor-pointer"
            >
              {profile.trackingNumber}
            </button>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-secondary-text">Est. Delivery</span>
            <span className="text-on-surface tabular-nums">{profile.estimatedDelivery}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1 pt-2 border-t border-border">
          {canCreateShipment && (
            <button
              id="fulfill-primary-btn"
              type="button"
              onClick={onCreateShipment}
              className="w-full px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Create Shipment
            </button>
          )}
          {canConfirmDelivery && (
            <button
              id="mark-delivered-btn"
              type="button"
              onClick={onConfirmDelivery}
              className="w-full px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Confirm Delivery &amp; Complete
            </button>
          )}
          {!canCreateShipment && !canConfirmDelivery && (
            <p className="font-body text-body-sm text-secondary-text text-center py-1">
              {order.status === 'Cancelled'
                ? 'Fulfillment halted because order is cancelled.'
                : 'Shipment delivered and order completed.'}
            </p>
          )}
        </div>
      </section>
    </aside>
  );
};
