import React, { useEffect, useState } from 'react';

export type BulkInventoryOperation = 'increase' | 'reorder';

interface BulkInventoryModalProps {
  isOpen: boolean;
  selectedCount: number;
  defaultOperation: BulkInventoryOperation;
  onClose: () => void;
  onConfirm: (operation: BulkInventoryOperation, quantity: number) => void;
}

export const BulkInventoryModal: React.FC<BulkInventoryModalProps> = ({
  isOpen,
  selectedCount,
  defaultOperation,
  onClose,
  onConfirm,
}) => {
  const [operation, setOperation] = useState<BulkInventoryOperation>(defaultOperation);
  const [qtyInput, setQtyInput] = useState<string>('15');

  useEffect(() => {
    if (!isOpen) return;
    setOperation(defaultOperation);
    setQtyInput('15');
  }, [isOpen, defaultOperation]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const qty = Math.max(1, Number.parseInt(qtyInput || '1', 10) || 1);
    onConfirm(operation, qty);
  };

  return (
    <div
      id="bulk-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div>
          <h2 id="bulk-modal-title" className="font-title text-title-lg text-dark-navy">
            Bulk Inventory Update
          </h2>
          <p id="bulk-modal-desc" className="font-body text-body-sm text-secondary-text">
            Applying update to {selectedCount} selected{' '}
            {selectedCount === 1 ? 'product' : 'products'}.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bulk-op-type" className="font-label text-label-md text-on-surface">
            Operation
          </label>
          <select
            id="bulk-op-type"
            value={operation}
            onChange={(e) => setOperation(e.target.value as BulkInventoryOperation)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="increase">Increase Available Stock By</option>
            <option value="reorder">Set Reorder Threshold To</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bulk-op-qty" className="font-label text-label-md text-on-surface">
            Quantity (units)
          </label>
          <input
            id="bulk-op-qty"
            type="number"
            min={1}
            value={qtyInput}
            onChange={(e) => setQtyInput(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="bulk-cancel-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="bulk-confirm-btn"
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
          >
            Confirm Bulk Update
          </button>
        </div>
      </div>
    </div>
  );
};
