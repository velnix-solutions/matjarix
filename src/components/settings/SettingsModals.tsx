import React, { useState } from 'react';

interface UnsavedChangesConfirmModalProps {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
}

export const UnsavedChangesConfirmModal: React.FC<UnsavedChangesConfirmModalProps> = ({
  open,
  onStay,
  onDiscard,
}) => {
  if (!open) return null;

  return (
    <div
      id="unsaved-modal"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-title"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span
            className="material-symbols-outlined text-title-lg text-warning shrink-0"
            aria-hidden="true"
          >
            warning
          </span>
          <div>
            <h2 id="unsaved-title" className="font-headline text-title-lg text-dark-navy">
              Discard unsaved changes?
            </h2>
            <p className="font-body text-body-sm text-slate-warm mt-1">
              You have edited settings in this section. Leaving without saving will discard your changes.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            id="stay-save-btn"
            type="button"
            onClick={onStay}
            className="px-4 py-2 rounded border border-border bg-surface hover:bg-surface-subtle text-on-surface font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Stay &amp; Review
          </button>
          <button
            id="discard-switch-btn"
            type="button"
            onClick={onDiscard}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Discard Changes
          </button>
        </div>
      </div>
    </div>
  );
};

interface ManageMfaModalProps {
  open: boolean;
  mfaEnabled: boolean;
  onClose: () => void;
  onToggleMfa: (enabled: boolean) => void;
  onShowToast: (msg: string) => void;
}

export const ManageMfaModal: React.FC<ManageMfaModalProps> = ({
  open,
  mfaEnabled,
  onClose,
  onToggleMfa,
  onShowToast,
}) => {
  const [recoveryCodes, setRecoveryCodes] = useState([
    'MJX-8492-1940',
    'MJX-3108-7721',
    'MJX-9524-0381',
    'MJX-6140-5289',
  ]);

  if (!open) return null;

  const handleRegenerateCodes = () => {
    const fresh = Array.from({ length: 4 }, () => {
      const a = Math.floor(1000 + Math.random() * 9000);
      const b = Math.floor(1000 + Math.random() * 9000);
      return `MJX-${a}-${b}`;
    });
    setRecoveryCodes(fresh);
    onShowToast('Generated fresh single-use MFA recovery codes.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mfa-modal-title"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h2 id="mfa-modal-title" className="font-headline text-title-lg text-dark-navy">
              Multi-Factor Authentication
            </h2>
            <p className="font-body text-body-sm text-slate-warm mt-0.5">
              Authenticator app &amp; backup recovery codes for your workspace account.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close MFA modal"
            className="text-slate-warm hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-3 rounded border border-border bg-background flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-dark-navy">Authenticator App Status</p>
            <p className="font-body text-body-sm text-slate-warm">
              {mfaEnabled ? 'Active · TOTP verified' : 'Disabled · Recommended to enable'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onToggleMfa(!mfaEnabled);
              onShowToast(
                !mfaEnabled
                  ? 'Authenticator MFA enabled for your account.'
                  : 'Authenticator MFA disabled.',
              );
            }}
            className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0 ${
              mfaEnabled
                ? 'border border-error bg-error-container text-on-error-container'
                : 'bg-primary text-on-primary'
            }`}
          >
            {mfaEnabled ? 'Disable MFA' : 'Enable MFA'}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface">Backup Recovery Codes</span>
            <button
              type="button"
              onClick={handleRegenerateCodes}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer"
            >
              Regenerate Codes
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {recoveryCodes.map((code) => (
              <code
                key={code}
                className="px-2.5 py-1.5 rounded border border-border bg-background font-mono text-mono-sm text-dark-navy text-center tabular-nums"
              >
                {code}
              </code>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

interface ManageSubscriptionModalProps {
  open: boolean;
  billingCycle: 'Monthly' | 'Annual';
  onClose: () => void;
  onChangeCycle: (cycle: 'Monthly' | 'Annual') => void;
  onRequestEnterprise: () => void;
}

export const ManageSubscriptionModal: React.FC<ManageSubscriptionModalProps> = ({
  open,
  billingCycle,
  onClose,
  onChangeCycle,
  onRequestEnterprise,
}) => {
  const [selectedCycle, setSelectedCycle] = useState<'Monthly' | 'Annual'>(billingCycle);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sub-modal-title"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h2 id="sub-modal-title" className="font-headline text-title-lg text-dark-navy">
              Manage Subscription
            </h2>
            <p className="font-body text-body-sm text-slate-warm mt-0.5">
              MATJARIX Professional Plan · Up to 10 storefronts &amp; 25 seats
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subscription modal"
            className="text-slate-warm hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(['Annual', 'Monthly'] as const).map((cycle) => {
            const active = selectedCycle === cycle;
            return (
              <button
                key={cycle}
                type="button"
                onClick={() => setSelectedCycle(cycle)}
                className={`p-3 rounded border text-left cursor-pointer transition-colors ${
                  active
                    ? 'border-primary bg-accent/40'
                    : 'border-border bg-background hover:bg-surface-subtle'
                }`}
              >
                <div className="font-label text-label-md text-dark-navy">{cycle}</div>
                <div className="font-headline text-title-md text-dark-navy tabular-nums mt-1">
                  {cycle === 'Annual' ? '$119 / mo' : '$149 / mo'}
                </div>
                <div className="font-body text-body-sm text-slate-warm mt-0.5">
                  {cycle === 'Annual' ? 'Save 20% annually' : 'Billed every 30 days'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-3 rounded border border-border bg-background flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-sm text-dark-navy">Need unlimited storefronts?</p>
            <p className="font-body text-body-sm text-slate-warm">
              Upgrade to Custom Enterprise SLA.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestEnterprise();
            }}
            className="px-3 py-1.5 rounded border border-border bg-surface hover:border-primary font-label text-label-sm text-dark-navy cursor-pointer whitespace-nowrap shrink-0"
          >
            Contact Sales
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeCycle(selectedCycle);
              onClose();
            }}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Update Cycle
          </button>
        </div>
      </div>
    </div>
  );
};
