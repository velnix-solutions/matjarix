import React, { useEffect, useState } from 'react';
import type { PaymentProviderSummary, ReconciliationRecord } from '../../types';

interface ReconciliationReviewModalProps {
  record: ReconciliationRecord | null;
  onClose: () => void;
  onResolve: (txnId: string, resolutionNote: string) => void;
}

export const ReconciliationReviewModal: React.FC<ReconciliationReviewModalProps> = ({
  record,
  onClose,
  onResolve,
}) => {
  const [resolutionNote, setResolutionNote] = useState(
    'Verified FX conversion fee variance with gateway statement',
  );

  useEffect(() => {
    if (!record) return;
    setResolutionNote(
      record.note || 'Verified FX conversion fee variance with gateway statement',
    );
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [record, onClose]);

  if (!record) return null;

  const variance = Number((record.amount - record.settled).toFixed(2));

  return (
    <div
      id="reconciliation-review-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reconcile-modal-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="reconcile-modal-title" className="font-title text-title-lg text-dark-navy">
            Review Settlement Discrepancy
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reconciliation review dialog"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="bg-background border border-border rounded p-3 flex flex-col gap-1 text-body-sm">
          <div className="flex justify-between">
            <span className="text-slate-warm">Internal Transaction</span>
            <span className="font-mono text-dark-navy">{record.txnId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-warm">Provider Reference</span>
            <span className="font-mono text-secondary-text">{record.ref}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-warm">Captured Amount</span>
            <span className="font-label text-dark-navy tabular-nums">
              ${record.amount.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-warm">Settled Payout</span>
            <span className="font-label text-dark-navy tabular-nums">
              ${record.settled.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between pt-1 border-t border-border">
            <span className="font-label text-warning">Variance</span>
            <span className="font-label text-warning tabular-nums">
              ${variance.toFixed(2)}
            </span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onResolve(record.txnId, resolutionNote.trim());
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reconcile-note-input"
              className="font-label text-label-sm text-dark-navy"
            >
              Audit Resolution Note
            </label>
            <textarea
              id="reconcile-note-input"
              rows={3}
              required
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Mark Reconciled
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface GatewaySettingsModalProps {
  open: boolean;
  providers: PaymentProviderSummary[];
  onClose: () => void;
  onSave: (autoCapture: boolean, autoReconcile: boolean) => void;
}

export const GatewaySettingsModal: React.FC<GatewaySettingsModalProps> = ({
  open,
  providers,
  onClose,
  onSave,
}) => {
  const [autoCapture, setAutoCapture] = useState(true);
  const [autoReconcile, setAutoReconcile] = useState(true);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="gateway-settings-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gateway-settings-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="gateway-settings-title" className="font-title text-title-lg text-dark-navy">
            Payment Gateway Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gateway settings dialog"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {providers.map((p) => (
            <div
              key={p.id}
              className="bg-background border border-border rounded p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-label text-label-md text-dark-navy">{p.name}</p>
                <p className="font-body text-body-sm text-slate-warm truncate">{p.subtitle}</p>
              </div>
              <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                {p.status}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-3 flex flex-col gap-3">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoCapture}
              onChange={(e) => setAutoCapture(e.target.checked)}
              className="mt-0.5 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
            />
            <span className="flex flex-col">
              <span className="font-label text-label-md text-dark-navy">
                Automatic payment capture
              </span>
              <span className="font-body text-body-sm text-secondary-text">
                Capture authorized card funds immediately upon checkout approval.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoReconcile}
              onChange={(e) => setAutoReconcile(e.target.checked)}
              className="mt-0.5 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
            />
            <span className="flex flex-col">
              <span className="font-label text-label-md text-dark-navy">
                Daily payout reconciliation
              </span>
              <span className="font-body text-body-sm text-secondary-text">
                Automatically flag settlement variances exceeding $1.00 USD.
              </span>
            </span>
          </label>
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
            type="button"
            onClick={() => onSave(autoCapture, autoReconcile)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
