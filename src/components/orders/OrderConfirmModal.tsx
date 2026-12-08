import React, { useEffect } from 'react';

interface OrderConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const OrderConfirmModal: React.FC<OrderConfirmModalProps> = ({
  isOpen,
  title,
  description,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      id="ord-confirm-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ord-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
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
          <div className="flex flex-col gap-1">
            <h2 id="ord-confirm-title" className="font-title text-title-lg text-dark-navy">
              {title}
            </h2>
            <p id="ord-confirm-desc" className="font-body text-body-sm text-secondary-text">
              {description}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="ord-confirm-cancel"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Keep Order
          </button>
          <button
            id="ord-confirm-ok"
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg cursor-pointer"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
