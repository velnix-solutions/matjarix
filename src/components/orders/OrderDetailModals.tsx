import React, { useEffect, useState } from 'react';

interface OrderRefundModalProps {
  isOpen: boolean;
  orderId: string;
  maxRefundable: number;
  onCancel: () => void;
  onConfirm: (amount: number, reason: string) => void;
}

export const OrderRefundModal: React.FC<OrderRefundModalProps> = ({
  isOpen,
  orderId,
  maxRefundable,
  onCancel,
  onConfirm,
}) => {
  const defaultAmount = maxRefundable >= 69.5 ? '69.50' : maxRefundable.toFixed(2);
  const [amountInput, setAmountInput] = useState(defaultAmount);
  const [reason, setReason] = useState('Partial item return');

  useEffect(() => {
    if (isOpen) {
      setAmountInput(maxRefundable >= 69.5 ? '69.50' : maxRefundable.toFixed(2));
      setReason('Partial item return');
    }
  }, [isOpen, maxRefundable]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const parsed = Number(amountInput) || 0;
    const clamped = Math.min(maxRefundable, Math.max(0.01, parsed));
    onConfirm(Number(clamped.toFixed(2)), reason);
  };

  return (
    <div
      id="refund-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div>
          <h2 id="refund-modal-title" className="font-title text-title-lg text-dark-navy">
            Process Refund
          </h2>
          <p className="font-body text-body-sm text-secondary-text">
            Maximum refundable amount for #{orderId} is ${maxRefundable.toFixed(2)}.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="refund-amount-input" className="font-label text-label-md text-on-surface">
            Refund Amount (USD)
          </label>
          <input
            id="refund-amount-input"
            type="number"
            step="0.01"
            min="0.01"
            max={maxRefundable.toFixed(2)}
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="refund-reason-select" className="font-label text-label-md text-on-surface">
            Reason
          </label>
          <select
            id="refund-reason-select"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="Partial item return">Partial item return</option>
            <option value="Damaged in transit">Damaged in transit</option>
            <option value="Customer requested cancellation">Customer requested cancellation</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="refund-cancel-btn"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="refund-confirm-btn"
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
          >
            Confirm Refund
          </button>
        </div>
      </div>
    </div>
  );
};

interface OrderCancelModalProps {
  isOpen: boolean;
  orderId: string;
  onKeep: () => void;
  onConfirm: () => void;
}

export const OrderCancelModal: React.FC<OrderCancelModalProps> = ({
  isOpen,
  orderId,
  onKeep,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onKeep();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onKeep]);

  if (!isOpen) return null;

  return (
    <div
      id="cancel-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onKeep();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-start gap-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-on-error-container shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              warning
            </span>
          </span>
          <div>
            <h2 id="cancel-modal-title" className="font-title text-title-lg text-dark-navy">
              Cancel Order #{orderId}
            </h2>
            <p className="font-body text-body-sm text-secondary-text">
              Cancelling this order stops fulfillment. Any payment refund must be processed
              separately.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="cancel-keep-btn"
            type="button"
            onClick={onKeep}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Keep Order
          </button>
          <button
            id="cancel-confirm-btn"
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg cursor-pointer"
          >
            Confirm Cancellation
          </button>
        </div>
      </div>
    </div>
  );
};
