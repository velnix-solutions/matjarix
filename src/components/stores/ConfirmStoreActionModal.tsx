import React, { useEffect } from 'react';

interface ConfirmStoreActionModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmStoreActionModal: React.FC<ConfirmStoreActionModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      id="confirm-action-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-navy/60 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-surface border border-border rounded-lg shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-error shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              warning
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="confirm-title" className="font-title text-title-lg text-dark-navy">
              {title}
            </h2>
            <p id="confirm-message" className="font-body text-body-sm text-secondary-text">
              {message}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            id="confirm-cancel-btn"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-proceed-btn"
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-md cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
