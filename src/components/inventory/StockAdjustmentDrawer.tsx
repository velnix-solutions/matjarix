import React, { useEffect, useState } from 'react';
import { ADJUSTMENT_REASONS } from '../../data/inventoryData';
import type { InventoryAdjustmentOp, InventoryItem } from '../../types';

interface StockAdjustmentDrawerProps {
  isOpen: boolean;
  items: InventoryItem[];
  initialItemId: string | null;
  onClose: () => void;
  onSubmitAdjustment: (payload: {
    itemId: string;
    op: InventoryAdjustmentOp;
    qty: number;
    reason: string;
    note: string;
    resultingQty: number;
    delta: number;
  }) => void;
}

export const StockAdjustmentDrawer: React.FC<StockAdjustmentDrawerProps> = ({
  isOpen,
  items,
  initialItemId,
  onClose,
  onSubmitAdjustment,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [op, setOp] = useState<InventoryAdjustmentOp>('increase');
  const [qtyInput, setQtyInput] = useState<string>('10');
  const [reason, setReason] = useState<string>(ADJUSTMENT_REASONS[0]);
  const [note, setNote] = useState<string>('');
  const [submittedError, setSubmittedError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const defaultId = initialItemId ?? items[0]?.id ?? '';
    setSelectedItemId(defaultId);
    setOp('increase');
    setQtyInput('10');
    setReason(ADJUSTMENT_REASONS[0]);
    setNote('');
    setSubmittedError(false);
  }, [isOpen, initialItemId, items]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedItem = items.find((item) => item.id === selectedItemId) ?? items[0];
  if (!selectedItem) return null;

  const parsedQty = Math.max(0, Number.parseInt(qtyInput || '0', 10) || 0);
  let delta = 0;
  let resulting = selectedItem.available;

  if (op === 'increase') {
    delta = parsedQty;
    resulting = selectedItem.available + parsedQty;
  } else if (op === 'decrease') {
    delta = -parsedQty;
    resulting = selectedItem.available - parsedQty;
  } else {
    delta = parsedQty - selectedItem.available;
    resulting = parsedQty;
  }

  const isNegative = resulting < 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNegative) {
      setSubmittedError(true);
      return;
    }
    onSubmitAdjustment({
      itemId: selectedItem.id,
      op,
      qty: parsedQty,
      reason,
      note: note.trim(),
      resultingQty: resulting,
      delta,
    });
  };

  return (
    <>
      <div
        id="adjust-backdrop"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-dark-navy/50"
        aria-hidden="true"
      />
      <aside
        id="adjust-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjust-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-lg bg-surface border-l border-border shadow-xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 id="adjust-drawer-title" className="font-title text-title-lg text-dark-navy">
              Adjust Stock
            </h2>
            <p className="font-body text-body-sm text-secondary-text">
              Update available quantity and record an auditable movement.
            </p>
          </div>
          <button
            id="adjust-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close stock adjustment drawer"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Form Body */}
        <form
          id="adjust-form"
          noValidate
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="adj-product" className="font-label text-label-md text-on-surface">
              Product / Variant <span className="text-error">*</span>
            </label>
            <select
              id="adj-product"
              value={selectedItem.id}
              onChange={(e) => {
                setSelectedItemId(e.target.value);
                setSubmittedError(false);
              }}
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.sku})
                </option>
              ))}
            </select>
          </div>

          <div
            id="adj-product-card"
            className="bg-background border border-border rounded-md p-4 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p id="adj-prod-name" className="font-label text-label-md text-dark-navy truncate">
                {selectedItem.name}
              </p>
              <p id="adj-prod-sku" className="font-mono text-mono-sm text-slate-warm">
                {selectedItem.sku} · {selectedItem.variant}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-label text-label-sm text-slate-warm">Current Stock</p>
              <p
                id="adj-current-qty"
                className="font-headline text-title-lg text-dark-navy tabular-nums"
              >
                {selectedItem.available} units
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="adj-type" className="font-label text-label-md text-on-surface">
                Adjustment Type
              </label>
              <select
                id="adj-type"
                value={op}
                onChange={(e) => {
                  setOp(e.target.value as InventoryAdjustmentOp);
                  setSubmittedError(false);
                }}
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="increase">Stock Increase (+)</option>
                <option value="decrease">Stock Decrease (−)</option>
                <option value="set">Set Exact Quantity (=)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="adj-qty" className="font-label text-label-md text-on-surface">
                Quantity (units) <span className="text-error">*</span>
              </label>
              <input
                id="adj-qty"
                type="number"
                min={0}
                value={qtyInput}
                onChange={(e) => {
                  setQtyInput(e.target.value);
                  setSubmittedError(false);
                }}
                required
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
              {(isNegative || submittedError) && (
                <p id="err-adj-qty" className="font-body text-body-sm text-error">
                  Enter a valid quantity (resulting stock cannot be negative).
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adj-reason" className="font-label text-label-md text-on-surface">
              Adjustment Reason
            </label>
            <select
              id="adj-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              {ADJUSTMENT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adj-note" className="font-label text-label-md text-on-surface">
              Reference / Note
            </label>
            <textarea
              id="adj-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional PO number, cycle count note, or reason details"
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Adjustment Summary */}
          <div className="bg-accent-subtle border border-primary rounded-md p-4 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-accent uppercase">
              Adjustment Summary
            </span>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-on-surface">Current Quantity</span>
              <span id="sum-current" className="font-mono text-mono-sm text-dark-navy tabular-nums">
                {selectedItem.available}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-on-surface">Adjustment</span>
              <span id="sum-delta" className="font-mono text-mono-sm text-primary-hover tabular-nums">
                {delta >= 0 ? `+${delta}` : String(delta)}
              </span>
            </div>
            <div className="border-t border-primary/20 pt-1 mt-1 flex items-center justify-between">
              <span className="font-label text-label-md text-dark-navy">
                Resulting Stock Quantity
              </span>
              <span id="sum-resulting" className="font-title text-title-md text-dark-navy tabular-nums">
                {resulting} units
              </span>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border bg-surface flex items-center justify-end gap-2 shrink-0">
          <button
            id="adjust-cancel-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="adjust-submit-btn"
            type="submit"
            form="adjust-form"
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer shadow-sm"
          >
            Confirm Adjustment
          </button>
        </div>
      </aside>
    </>
  );
};
