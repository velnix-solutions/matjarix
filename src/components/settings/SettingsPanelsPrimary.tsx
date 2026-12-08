import React, { useRef } from 'react';
import type {
  StoreOperationalConfig,
  WorkspaceAccountProfile,
  WorkspaceActiveSession,
  WorkspaceGeneralSettings,
} from '../../types';

interface GeneralPanelProps {
  general: WorkspaceGeneralSettings;
  errors: Partial<Record<keyof WorkspaceGeneralSettings, string>>;
  onChange: (patch: Partial<WorkspaceGeneralSettings>) => void;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
  onShowToast: (msg: string) => void;
}

export const GeneralSettingsPanel: React.FC<GeneralPanelProps> = ({
  general,
  errors,
  onChange,
  onSave,
  onCancel,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onShowToast('Logo file exceeds 2 MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ logoDataUrl: reader.result });
        onShowToast(`Uploaded logo "${file.name}". Click Save Changes to apply.`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <form
      id="panel-general"
      onSubmit={onSave}
      noValidate
      className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
    >
      <div className="pb-3 border-b border-border">
        <h2 className="font-headline text-title-lg text-dark-navy">
          General Workspace Settings
        </h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Core business identity, contact details, and regional defaults for {general.workspaceName || 'your workspace'}.
        </p>
      </div>

      {/* Workspace Logo Upload */}
      <div className="flex flex-wrap items-center gap-4 p-4 rounded border border-border bg-background">
        {general.logoDataUrl ? (
          <img
            src={general.logoDataUrl}
            alt="Workspace logo"
            className="w-14 h-14 rounded-md object-cover border border-border shrink-0"
          />
        ) : (
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-md bg-primary text-on-primary font-headline text-title-lg shrink-0">
            {general.logoInitials || 'VR'}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-label text-label-md text-dark-navy">Workspace Logo</p>
          <p className="font-body text-body-sm text-slate-warm">
            PNG or SVG, max 2 MB. Used on invoices and team invitations.
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/svg+xml,image/jpeg"
          onChange={handleLogoUpload}
          className="hidden"
          aria-label="Upload workspace logo file"
        />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap"
          >
            Upload Logo
          </button>
          <button
            type="button"
            onClick={() => {
              onChange({ logoDataUrl: null, logoInitials: 'VR' });
              onShowToast('Logo reset to workspace monogram.');
            }}
            className="px-3 py-1.5 rounded border border-border bg-surface text-error hover:bg-error-container font-label text-label-sm cursor-pointer whitespace-nowrap"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="ws-name" className="font-label text-label-md text-on-surface">
            Workspace Name
          </label>
          <input
            id="ws-name"
            type="text"
            value={general.workspaceName}
            onChange={(e) => onChange({ workspaceName: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.workspaceName && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.workspaceName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="biz-name" className="font-label text-label-md text-on-surface">
            Legal Business Name
          </label>
          <input
            id="biz-name"
            type="text"
            value={general.legalEntity}
            onChange={(e) => onChange({ legalEntity: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.legalEntity && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.legalEntity}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="biz-email" className="font-label text-label-md text-on-surface">
            Business Email
          </label>
          <input
            id="biz-email"
            type="email"
            value={general.supportEmail}
            onChange={(e) => onChange({ supportEmail: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.supportEmail && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.supportEmail}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="biz-phone" className="font-label text-label-md text-on-surface">
            Business Phone
          </label>
          <input
            id="biz-phone"
            type="tel"
            value={general.phone ?? ''}
            onChange={(e) => onChange({ phone: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="biz-web" className="font-label text-label-md text-on-surface">
            Business Website
          </label>
          <input
            id="biz-web"
            type="url"
            value={general.website ?? ''}
            onChange={(e) => onChange({ website: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.website && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.website}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="biz-tz" className="font-label text-label-md text-on-surface">
            Default Timezone
          </label>
          <select
            id="biz-tz"
            value={general.timezone}
            onChange={(e) => onChange({ timezone: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="Asia/Dubai (UTC+04:00)">(UTC+04:00) Dubai</option>
            <option value="Asia/Riyadh (UTC+03:00)">(UTC+03:00) Riyadh</option>
            <option value="Europe/London (UTC+00:00)">(UTC+00:00) London</option>
            <option value="Europe/Berlin (UTC+01:00)">(UTC+01:00) Berlin</option>
            <option value="America/New_York (UTC-05:00)">(UTC-05:00) New York</option>
          </select>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="ws-currency" className="font-label text-label-md text-on-surface">
            Reporting Currency
          </label>
          <select
            id="ws-currency"
            value={general.defaultCurrency}
            onChange={(e) => onChange({ defaultCurrency: e.target.value })}
            className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="USD ($)">USD ($)</option>
            <option value="EUR (€)">EUR (€)</option>
            <option value="SAR (﷼)">SAR (﷼)</option>
            <option value="AED (د.إ)">AED (د.إ)</option>
            <option value="GBP (£)">GBP (£)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="biz-desc" className="font-label text-label-md text-on-surface">
          Business Description
        </label>
        <textarea
          id="biz-desc"
          rows={2}
          value={general.description ?? ''}
          onChange={(e) => onChange({ description: e.target.value })}
          className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="border-t border-border pt-4 flex flex-col gap-2">
        <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
          <div>
            <div className="font-label text-label-md text-on-surface">
              Automated Low-Stock Threshold Alerts
            </div>
            <p className="font-body text-body-sm text-secondary-text">
              Trigger notifications and restock drafts whenever SKU stock dips below safety levels.
            </p>
          </div>
          <input
            type="checkbox"
            checked={general.autoLowStockAlerts}
            onChange={(e) => onChange({ autoLowStockAlerts: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer shrink-0"
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
          <div>
            <div className="font-label text-label-md text-on-surface">
              Human-in-the-Loop AI Approval
            </div>
            <p className="font-body text-body-sm text-secondary-text">
              Require explicit team confirmation before AI Assistant publishes catalog copy or purchase orders.
            </p>
          </div>
          <input
            type="checkbox"
            checked={general.requireAiApproval}
            onChange={(e) => onChange({ requireAiApproval: e.target.checked })}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer shrink-0"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
};

interface StoreConfigPanelProps {
  stores: StoreOperationalConfig[];
  selectedStoreId: string;
  errors: Partial<Record<'storeName' | 'domain', string>>;
  onSelectStore: (storeId: string) => void;
  onChangeStore: (storeId: string, patch: Partial<StoreOperationalConfig>) => void;
  onSaveStore: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export const StoreConfigPanel: React.FC<StoreConfigPanelProps> = ({
  stores,
  selectedStoreId,
  errors,
  onSelectStore,
  onChangeStore,
  onSaveStore,
  onCancel,
}) => {
  const activeStore = stores.find((s) => s.storeId === selectedStoreId) ?? stores[0];

  return (
    <form
      id="panel-store"
      onSubmit={onSaveStore}
      noValidate
      className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
    >
      <div className="pb-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-title-lg text-dark-navy">Store Configuration</h2>
          <p className="font-body text-body-sm text-slate-warm mt-0.5">
            Storefront identity, regional currency, tax jurisdiction, and checkout behavior.
          </p>
        </div>
        <select
          aria-label="Select store to configure"
          value={activeStore.storeId}
          onChange={(e) => onSelectStore(e.target.value)}
          className="px-3 py-1.5 rounded border border-border bg-background font-label text-label-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          {stores.map((s) => (
            <option key={s.storeId} value={s.storeId}>
              {s.storeName}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded border border-warning bg-warning-container p-3 flex items-start gap-2.5">
        <span
          className="material-symbols-outlined text-title-md text-warning shrink-0"
          aria-hidden="true"
        >
          warning
        </span>
        <p className="font-body text-body-sm text-on-warning-container">
          Changing store currency or tax calculation rules applies to new orders only and will not retroactively alter settled transactions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="st-name" className="font-label text-label-md text-on-surface">
            Store Name
          </label>
          <input
            id="st-name"
            type="text"
            value={activeStore.storeName}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { storeName: e.target.value })
            }
            className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.storeName && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.storeName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="st-domain" className="font-label text-label-md text-on-surface">
            Store Domain
          </label>
          <input
            id="st-domain"
            type="text"
            value={activeStore.domain}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { domain: e.target.value })
            }
            className="px-3 py-2 rounded border border-border bg-background font-mono text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          {errors.domain && (
            <p role="alert" className="font-body text-body-sm text-error">
              {errors.domain}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="st-curr" className="font-label text-label-md text-on-surface">
            Currency
          </label>
          <select
            id="st-curr"
            value={activeStore.currency ?? 'USD ($)'}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { currency: e.target.value })
            }
            className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="USD ($)">USD ($)</option>
            <option value="AED (د.إ)">AED (د.إ)</option>
            <option value="SAR (﷼)">SAR (﷼)</option>
            <option value="EUR (€)">EUR (€)</option>
            <option value="GBP (£)">GBP (£)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="st-order-status" className="font-label text-label-md text-on-surface">
            Default New Order Status
          </label>
          <select
            id="st-order-status"
            value={activeStore.defaultOrderStatus ?? 'Pending Fulfillment'}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, {
                defaultOrderStatus: e.target.value as StoreOperationalConfig['defaultOrderStatus'],
              })
            }
            className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="Pending Fulfillment">Pending Fulfillment</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Processing">Processing</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="st-tax" className="font-label text-label-md text-on-surface">
            Tax Jurisdiction
          </label>
          <input
            id="st-tax"
            type="text"
            value={activeStore.taxRegion}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { taxRegion: e.target.value })
            }
            className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="st-hub" className="font-label text-label-md text-on-surface">
            Primary Fulfillment Hub
          </label>
          <input
            id="st-hub"
            type="text"
            value={activeStore.fulfillmentHub}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { fulfillmentHub: e.target.value })
            }
            className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
          <span className="font-body text-body-sm text-on-surface">
            Public storefront checkout enabled ({activeStore.tlsVerified ? 'TLS 1.3 Verified' : 'TLS Pending'})
          </span>
          <input
            type="checkbox"
            checked={activeStore.checkoutActive}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { checkoutActive: e.target.checked })
            }
            className="w-4 h-4 rounded border-border text-primary cursor-pointer shrink-0"
          />
        </label>
        <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
          <span className="font-body text-body-sm text-on-surface">
            Automatic inventory tracking &amp; low-stock alerts
          </span>
          <input
            type="checkbox"
            checked={activeStore.autoInventoryTracking ?? true}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { autoInventoryTracking: e.target.checked })
            }
            className="w-4 h-4 rounded border-border text-primary cursor-pointer shrink-0"
          />
        </label>
        <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
          <span className="font-body text-body-sm text-on-surface">
            Include VAT / Tax in displayed product prices
          </span>
          <input
            type="checkbox"
            checked={activeStore.autoTaxCalculation}
            onChange={(e) =>
              onChangeStore(activeStore.storeId, { autoTaxCalculation: e.target.checked })
            }
            className="w-4 h-4 rounded border-border text-primary cursor-pointer shrink-0"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
        >
          Save Store Settings
        </button>
      </div>
    </form>
  );
};

interface AccountProfilePanelProps {
  profile: WorkspaceAccountProfile;
  errors: Partial<Record<keyof WorkspaceAccountProfile, string>>;
  onChange: (patch: Partial<WorkspaceAccountProfile>) => void;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
  onNavigateTeamRoles: () => void;
}

export const AccountProfilePanel: React.FC<AccountProfilePanelProps> = ({
  profile,
  errors,
  onChange,
  onSave,
  onCancel,
  onNavigateTeamRoles,
}) => (
  <form
    id="panel-account"
    onSubmit={onSave}
    noValidate
    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
  >
    <div className="pb-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-headline text-title-lg text-dark-navy">Account &amp; Profile</h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Personal account details for {profile.fullName || 'Workspace Owner'}.
        </p>
      </div>
      <button
        type="button"
        onClick={onNavigateTeamRoles}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border bg-background hover:border-primary font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          manage_accounts
        </span>
        <span>Manage Team &amp; Roles</span>
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="acc-name" className="font-label text-label-md text-on-surface">
          Full Name
        </label>
        <input
          id="acc-name"
          type="text"
          value={profile.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
        {errors.fullName && (
          <p role="alert" className="font-body text-body-sm text-error">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="acc-email" className="font-label text-label-md text-on-surface">
          Email Address (Verified)
        </label>
        <input
          id="acc-email"
          type="email"
          value={profile.email}
          onChange={(e) => onChange({ email: e.target.value })}
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
        {errors.email && (
          <p role="alert" className="font-body text-body-sm text-error">
            {errors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="acc-phone" className="font-label text-label-md text-on-surface">
          Phone Number
        </label>
        <input
          id="acc-phone"
          type="tel"
          value={profile.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="acc-title" className="font-label text-label-md text-on-surface">
          Job Title
        </label>
        <input
          id="acc-title"
          type="text"
          value={profile.jobTitle}
          onChange={(e) => onChange({ jobTitle: e.target.value })}
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
        />
        {errors.jobTitle && (
          <p role="alert" className="font-body text-body-sm text-error">
            {errors.jobTitle}
          </p>
        )}
      </div>
    </div>

    <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
      >
        Save Profile
      </button>
    </div>
  </form>
);

interface SecurityPrivacyPanelProps {
  mfaEnabled: boolean;
  enforceSso2Fa: boolean;
  sessions: WorkspaceActiveSession[];
  onOpenManageMfa: () => void;
  onToggleEnforce2Fa: (checked: boolean) => void;
  onRevokeSession: (sessionId: string) => void;
  onRevokeAllOther: () => void;
}

export const SecurityPrivacyPanel: React.FC<SecurityPrivacyPanelProps> = ({
  mfaEnabled,
  enforceSso2Fa,
  sessions,
  onOpenManageMfa,
  onToggleEnforce2Fa,
  onRevokeSession,
  onRevokeAllOther,
}) => {
  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <section
      id="panel-security"
      className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
    >
      <div className="pb-3 border-b border-border">
        <h2 className="font-headline text-title-lg text-dark-navy">Security &amp; Privacy</h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Password enforcement, Multi-Factor Authentication, and active workspace sessions.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded border border-border bg-accent-subtle">
        <div>
          <p className="font-label text-label-md text-dark-navy">
            Multi-Factor Authentication (Authenticator App)
          </p>
          <p className="font-body text-body-sm text-slate-warm">
            Status: {mfaEnabled ? 'Enabled · Recovery codes stored securely' : 'Disabled'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenManageMfa}
          className="px-3 py-1.5 rounded border border-border bg-surface hover:border-primary font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap shrink-0"
        >
          Manage MFA
        </button>
      </div>

      <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
        <div>
          <div className="font-label text-label-md text-on-surface">
            Enforce Two-Factor Authentication (2FA) Workspace-Wide
          </div>
          <p className="font-body text-body-sm text-secondary-text">
            Require authenticator verification for every team seat login.
          </p>
        </div>
        <input
          type="checkbox"
          checked={enforceSso2Fa}
          onChange={(e) => onToggleEnforce2Fa(e.target.checked)}
          className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer shrink-0"
        />
      </label>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-label text-label-md text-dark-navy">
            Active Sessions ({sessions.length})
          </h3>
          {otherSessionsCount > 0 && (
            <button
              type="button"
              onClick={onRevokeAllOther}
              className="font-label text-label-sm text-error hover:underline cursor-pointer whitespace-nowrap"
            >
              Sign Out All Other Sessions
            </button>
          )}
        </div>
        {sessions.map((session) => (
          <div
            key={session.id}
            className="p-3 rounded border border-border bg-background flex flex-wrap items-center justify-between gap-3 font-body text-body-sm"
          >
            <div>
              <p className="font-label text-on-surface">
                {session.device} · {session.location}
                {session.isCurrent ? ' (Current Session)' : ''}
              </p>
              <p className="text-slate-warm">Last active: {session.lastActive}</p>
            </div>
            {session.isCurrent ? (
              <span className="px-2 py-0.5 rounded border border-success/30 bg-success-container text-on-success-container font-label text-label-sm">
                Current
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onRevokeSession(session.id)}
                className="px-3 py-1.5 rounded border border-border bg-surface text-error hover:bg-error-container font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
