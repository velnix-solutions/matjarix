import React, { useEffect } from 'react';
import type { PaymentTransaction } from '../../types';
import {
  computeRemainingRefundable,
  getPaymentBadgeClass,
} from '../../utils/paymentsLogic';

interface TransactionDetailDrawerProps {
  transaction: PaymentTransaction | null;
  onClose: () => void;
  onOpenOrderDetails: (orderId: string) => void;
  onOpenRefundModal: (transaction: PaymentTransaction) => void;
}

export const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({
  transaction,
  onClose,
  onOpenOrderDetails,
  onOpenRefundModal,
}) => {
  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const remaining = computeRemainingRefundable(transaction);
  const netSettlement = Number((transaction.amount - transaction.fees).toFixed(2));
  const canRefund = transaction.status === 'Successful' && remaining > 0;

  return (
    <div
      id="txn-drawer-overlay"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-txn-id"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface w-full max-w-md min-h-screen border-l border-border shadow-xl flex flex-col overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 sticky top-0 bg-surface z-10">
          <div className="min-w-0">
            <h2
              id="drawer-txn-id"
              className="font-mono text-title-md text-dark-navy truncate"
            >
              {transaction.id}
            </h2>
            <p
              id="drawer-txn-date"
              className="font-body text-body-sm text-secondary-text tabular-nums"
            >
              {transaction.dateLabel} UTC
            </p>
          </div>
          <button
            id="close-drawer-btn"
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span
              id="drawer-status-badge"
              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${getPaymentBadgeClass(
                transaction.status,
              )}`}
            >
              {transaction.status}
            </span>
            <button
              id="drawer-order-link"
              type="button"
              onClick={() => onOpenOrderDetails(transaction.orderId)}
              className="font-mono text-mono-sm text-primary hover:underline cursor-pointer"
            >
              #{transaction.orderId} →
            </button>
          </div>

          <div className="border border-border rounded-md p-4 flex flex-col gap-2 text-body-sm">
            <h3 className="font-label text-label-md text-dark-navy pb-1 border-b border-border">
              Financial Breakdown
            </h3>
            <div className="flex justify-between">
              <span className="text-secondary-text">Gross Amount</span>
              <span id="drawer-gross" className="font-label text-dark-navy tabular-nums">
                ${transaction.amount.toFixed(2)} {transaction.currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Gateway Fees</span>
              <span id="drawer-fees" className="text-on-surface tabular-nums">
                -${transaction.fees.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Net Settlement</span>
              <span id="drawer-net" className="font-label text-dark-navy tabular-nums">
                ${netSettlement.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Refunded</span>
              <span id="drawer-refunded" className="text-error tabular-nums">
                ${transaction.refunded.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border">
              <span className="font-label text-dark-navy">Remaining Refundable</span>
              <span id="drawer-refundable" className="font-label text-primary tabular-nums">
                ${remaining.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="border border-border rounded-md p-4 flex flex-col gap-2 text-body-sm">
            <h3 className="font-label text-label-md text-dark-navy pb-1 border-b border-border">
              Customer &amp; Gateway
            </h3>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Customer</span>
              <span id="drawer-customer" className="font-label text-on-surface text-right">
                {transaction.customer}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Email</span>
              <span id="drawer-email" className="text-on-surface truncate text-right">
                {transaction.email}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Store</span>
              <span className="text-on-surface text-right">{transaction.store}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Method</span>
              <span id="drawer-method" className="text-on-surface text-right">
                {transaction.methodDisplay}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Provider</span>
              <span id="drawer-provider" className="text-on-surface text-right">
                {transaction.provider}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Provider Ref</span>
              <span id="drawer-ref" className="font-mono text-mono-sm text-on-surface text-right">
                {transaction.ref}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Response Code</span>
              <span
                id="drawer-code"
                className={`font-mono text-mono-sm text-right ${
                  transaction.status === 'Failed' ? 'text-error' : 'text-success'
                }`}
              >
                {transaction.code}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border bg-background flex items-center justify-between gap-2 sticky bottom-0">
          <button
            type="button"
            onClick={() => onOpenOrderDetails(transaction.orderId)}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            View Order
          </button>
          <button
            id="drawer-refund-btn"
            type="button"
            disabled={!canRefund}
            onClick={() => onOpenRefundModal(transaction)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md disabled:bg-surface-subtle disabled:text-slate-warm disabled:cursor-not-allowed cursor-pointer"
          >
            Initiate Refund
          </button>
        </div>
      </div>
    </div>
  );
};
