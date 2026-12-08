import React, { useEffect, useState } from 'react';
import type { PaymentTransaction } from '../../types';
import {
  computeRemainingRefundable,
  validateRefundAmount,
} from '../../utils/paymentsLogic';

interface RefundModalProps {
  transaction: PaymentTransaction | null;
  onClose: () => void;
  onSubmitRefund: (payload: {
    txnId: string;
    amount: number;
    reason: string;
    note: string;
  }) => void;
}

export const RefundModal: React.FC<RefundModalProps> = ({
  transaction,
  onClose,
  onSubmitRefund,
}) => {
  const maxRefundable = transaction ? computeRemainingRefundable(transaction) : 0;
  const [amountInput, setAmountInput] = useState('');
  const [reason, setReason] = useState('Customer requested return');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!transaction) return;
    const max = computeRemainingRefundable(transaction);
    setAmountInput(max.toFixed(2));
    setReason('Customer requested return');
    setNote('');
    setError(null);
  }, [transaction]);

  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const parsedAmount = Number(amountInput);
  const clampedValue = Number.isFinite(parsedAmount)
    ? Math.min(maxRefundable, Math.max(0, parsedAmount))
    : 0;
  const remainingPreview = Math.max(0, maxRefundable - clampedValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRefundAmount(parsedAmount, transaction);
    if (!check.valid) {
      setError(check.error ?? 'Enter a valid refund amount.');
      return;
    }
    onSubmitRefund({
      txnId: transaction.id,
      amount: parsedAmount,
      reason,
      note: note.trim(),
    });
  };

  return (
    <div
      id="refund-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-modal-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="refund-modal-title" className="font-title text-title-lg text-dark-navy">
            Initiate Refund
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close refund dialog"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form id="refund-form" onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="bg-background border border-border rounded p-3 flex flex-col gap-1 text-body-sm">
            <div className="flex justify-between">
              <span className="text-slate-warm">Original Transaction</span>
              <span id="refund-orig-id" className="font-mono text-dark-navy">
                {transaction.id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-warm">Refundable Balance</span>
              <span id="refund-max-amt" className="font-label text-dark-navy tabular-nums">
                ${maxRefundable.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="refund-amount-input"
              className="font-label text-label-sm text-dark-navy"
            >
              Refund Amount ({transaction.currency})
            </label>
            <input
              id="refund-amount-input"
              type="number"
              step="0.01"
              min="0.01"
              max={maxRefundable.toFixed(2)}
              required
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError(null);
              }}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
            <span
              id="refund-remaining-preview"
              className="font-body text-body-sm text-secondary-text tabular-nums"
            >
              Remaining refundable balance: ${remainingPreview.toFixed(2)}
            </span>
            {error && (
              <p className="font-label text-label-sm text-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="refund-reason-select"
              className="font-label text-label-sm text-dark-navy"
            >
              Refund Reason
            </label>
            <select
              id="refund-reason-select"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="Customer requested return">Customer requested return</option>
              <option value="Damaged or defective item">Damaged or defective item</option>
              <option value="Order cancelled before shipment">
                Order cancelled before shipment
              </option>
              <option value="Duplicate charge">Duplicate charge</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="refund-note-input"
              className="font-label text-label-sm text-dark-navy"
            >
              Internal Note (Optional)
            </label>
            <input
              id="refund-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add audit trail note..."
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-refund-submit-btn"
              type="submit"
              className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-md cursor-pointer"
            >
              Confirm &amp; Submit Refund
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
