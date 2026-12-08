import React, { useState } from 'react';
import { INITIAL_BILLING_INVOICES } from '../../data/settingsNotificationsData';
import type {
  BillingInvoiceRecord,
  NotificationChannelPreference,
  WorkspaceAppPreferences,
  WorkspaceExportEntry,
  WorkspaceIntegrationItem,
} from '../../types';

interface NotificationsPrefsPanelProps {
  channelPrefs: NotificationChannelPreference[];
  onTogglePref: (id: string, field: 'inApp' | 'email' | 'webhook') => void;
  onSavePrefs: () => void;
  onCancel: () => void;
  onOpenNotifications: () => void;
}

export const NotificationsPrefsPanel: React.FC<NotificationsPrefsPanelProps> = ({
  channelPrefs,
  onTogglePref,
  onSavePrefs,
  onCancel,
  onOpenNotifications,
}) => (
  <section
    id="panel-notifications"
    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
  >
    <div className="pb-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-headline text-title-lg text-dark-navy">
          Notification Preferences
        </h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Synced directly with your Notification Center and operational channels.
        </p>
      </div>
      <button
        type="button"
        onClick={onOpenNotifications}
        className="font-label text-label-md text-primary hover:underline cursor-pointer whitespace-nowrap"
      >
        Open Notifications
      </button>
    </div>

    <div className="divide-y divide-border border border-border rounded-md overflow-hidden">
      {channelPrefs.map((pref) => (
        <div
          key={pref.id}
          className="p-3.5 bg-background flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="font-label text-label-md text-dark-navy">{pref.label}</div>
            <p className="font-body text-body-sm text-slate-warm">{pref.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {(['inApp', 'email', 'webhook'] as const).map((field) => (
              <label
                key={field}
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={pref[field]}
                  onChange={() => onTogglePref(pref.id, field)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <span>{field === 'inApp' ? 'In-App' : field === 'email' ? 'Email' : 'Webhook'}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
      <div className="p-3.5 bg-surface-subtle/50 flex items-center justify-between gap-3 text-slate-warm">
        <div>
          <div className="font-label text-label-md text-on-surface">
            Mandatory Security Alerts
          </div>
          <p className="font-body text-body-sm text-slate-warm">
            Required by workspace security policy for sign-ins, role edits, and key rotations.
          </p>
        </div>
        <input
          type="checkbox"
          checked
          disabled
          aria-label="Mandatory security alerts enabled by policy"
          className="w-4 h-4 rounded border-border text-primary opacity-60 cursor-not-allowed shrink-0"
        />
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
        type="button"
        onClick={onSavePrefs}
        className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
      >
        Save Preferences
      </button>
    </div>
  </section>
);

interface IntegrationsApiPanelProps {
  integrations: WorkspaceIntegrationItem[];
  apiKeyRevealed: boolean;
  apiKeySuffix: string;
  webhookUrl: string;
  webhookError: string | null;
  onTestIntegration: (id: string) => void;
  onToggleIntegrationEnv: (id: string) => void;
  onToggleRevealKey: () => void;
  onRotateApiKey: () => void;
  onWebhookChange: (url: string) => void;
  onSaveWebhook: (e: React.FormEvent) => void;
}

export const IntegrationsApiPanel: React.FC<IntegrationsApiPanelProps> = ({
  integrations,
  apiKeyRevealed,
  apiKeySuffix,
  webhookUrl,
  webhookError,
  onTestIntegration,
  onToggleIntegrationEnv,
  onToggleRevealKey,
  onRotateApiKey,
  onWebhookChange,
  onSaveWebhook,
}) => (
  <section
    id="panel-integrations"
    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
  >
    <div className="pb-3 border-b border-border">
      <h2 className="font-headline text-title-lg text-dark-navy">Integrations &amp; API</h2>
      <p className="font-body text-body-sm text-slate-warm mt-0.5">
        Connected payment gateways, shipping carriers, masked developer keys, and ERP webhooks.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {integrations.map((item) => (
        <article
          key={item.id}
          className="rounded border border-border bg-background p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-title-md text-dark-navy">{item.name}</h3>
              <span
                className={`px-2 py-0.5 rounded border font-label text-label-sm whitespace-nowrap shrink-0 ${
                  item.status === 'Connected'
                    ? 'border-success/30 bg-success-container text-on-success-container'
                    : 'border-warning/30 bg-warning-container text-on-warning-container'
                }`}
              >
                {item.status}
              </span>
            </div>
            <p className="font-body text-body-sm text-slate-warm">{item.description}</p>
            <p className="font-mono text-mono-sm text-secondary-text">
              {item.environment} · Synced {item.lastSynced}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => onTestIntegration(item.id)}
              className="px-3 py-1.5 rounded border border-border bg-surface hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap"
            >
              Test Connection
            </button>
            <button
              type="button"
              onClick={() => onToggleIntegrationEnv(item.id)}
              className="px-3 py-1.5 rounded border border-border bg-surface hover:border-primary font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap"
            >
              Switch to {item.environment === 'Production' ? 'Sandbox' : 'Production'}
            </button>
          </div>
        </article>
      ))}
    </div>

    {/* Developer API Key */}
    <div className="rounded border border-border bg-background p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-headline text-title-md text-dark-navy">Developer API Key</h3>
          <p className="font-body text-body-sm text-slate-warm">
            Secret tokens are masked by default and scoped to storefront &amp; ERP sync.
          </p>
        </div>
        <span className="font-mono text-mono-sm text-slate-warm">
          pk_live_••••••••8492
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <code className="flex-1 min-w-[200px] px-3 py-2 rounded bg-surface border border-border font-mono text-mono-sm text-on-surface truncate">
          {apiKeyRevealed
            ? `mjx_live_velnix_${apiKeySuffix}`
            : 'mjx_live_velnix_••••••••'}
        </code>
        <button
          type="button"
          onClick={onToggleRevealKey}
          className="px-3 py-2 rounded border border-border bg-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          {apiKeyRevealed ? 'Hide' : 'Reveal'}
        </button>
        <button
          type="button"
          onClick={onRotateApiKey}
          className="px-3 py-2 rounded bg-dark-navy text-on-dark-navy hover:opacity-90 font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          Rotate Key
        </button>
      </div>
    </div>

    {/* Webhook Form */}
    <form
      onSubmit={onSaveWebhook}
      noValidate
      className="rounded border border-border bg-background p-4 flex flex-col gap-3"
    >
      <div>
        <h3 className="font-headline text-title-md text-dark-navy">
          ERP &amp; Event Webhook Endpoint
        </h3>
        <p className="font-body text-body-sm text-slate-warm">
          Signed JSON payloads delivered for order, inventory, and settlement events.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-start gap-2">
        <div className="flex-1 min-w-0">
          <label htmlFor="webhook-url" className="sr-only">
            HTTPS Endpoint URL
          </label>
          <input
            id="webhook-url"
            type="url"
            value={webhookUrl}
            onChange={(e) => onWebhookChange(e.target.value)}
            className="w-full px-3 py-2 rounded border border-border bg-surface text-on-surface font-mono text-mono-sm focus:outline-none focus:border-primary"
          />
          {webhookError && (
            <p role="alert" className="font-body text-body-sm text-error mt-1">
              {webhookError}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          Verify &amp; Save Webhook
        </button>
      </div>
    </form>
  </section>
);

interface BillingPlanPanelProps {
  billingCycle: 'Monthly' | 'Annual';
  onDownloadInvoice: (invoice: BillingInvoiceRecord) => void;
  onOpenManageSubscription: () => void;
  onRequestEnterprise: () => void;
}

export const BillingPlanPanel: React.FC<BillingPlanPanelProps> = ({
  billingCycle,
  onDownloadInvoice,
  onOpenManageSubscription,
  onRequestEnterprise,
}) => (
  <section
    id="panel-billing"
    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
  >
    <div className="pb-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-headline text-title-lg text-dark-navy">
          Billing &amp; Subscription
        </h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Active workspace plan, usage limits, payment method, and invoice history.
        </p>
      </div>
      <span className="px-2.5 py-1 rounded border border-primary/30 bg-accent text-on-accent font-label text-label-sm whitespace-nowrap shrink-0">
        MATJARIX Pro · Active
      </span>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-body text-body-sm">
      <div className="rounded border border-border bg-background p-4">
        <span className="text-slate-warm">Billing Cycle</span>
        <p className="font-headline text-title-md text-dark-navy mt-1 tabular-nums">
          {billingCycle} ({billingCycle === 'Annual' ? '$119/mo' : '$149/mo'})
        </p>
      </div>
      <div className="rounded border border-border bg-background p-4">
        <span className="text-slate-warm">Next Renewal</span>
        <p className="font-headline text-title-md text-dark-navy tabular-nums mt-1">
          Jan 12, 2027
        </p>
      </div>
      <div className="rounded border border-border bg-background p-4">
        <span className="text-slate-warm">Payment Method</span>
        <p className="font-headline text-title-md text-dark-navy tabular-nums mt-1">
          Visa •••• 4242
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded border border-border bg-background p-4 flex items-center justify-between gap-2">
        <div>
          <span className="font-label text-label-sm text-secondary-text">
            Connected Storefronts
          </span>
          <p className="font-headline text-title-md text-dark-navy tabular-nums mt-0.5">
            4 / 10 active
          </p>
        </div>
        <span className="font-body text-body-sm text-slate-warm">6 slots remaining</span>
      </div>
      <div className="rounded border border-border bg-background p-4 flex items-center justify-between gap-2">
        <div>
          <span className="font-label text-label-sm text-secondary-text">
            Monthly AI Credits
          </span>
          <p className="font-headline text-title-md text-dark-navy tabular-nums mt-0.5">
            9,420 / 15,000
          </p>
        </div>
        <span className="font-body text-body-sm text-slate-warm tabular-nums">
          Resets Jan 01
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        onClick={onRequestEnterprise}
        className="px-4 py-2 rounded border border-border bg-surface hover:border-primary font-label text-label-md text-on-surface cursor-pointer whitespace-nowrap shrink-0"
      >
        Request Enterprise Upgrade
      </button>
      <button
        type="button"
        onClick={() => onDownloadInvoice(INITIAL_BILLING_INVOICES[0])}
        className="px-4 py-2 rounded border border-border bg-surface hover:bg-surface-subtle font-label text-label-md text-on-surface cursor-pointer whitespace-nowrap shrink-0"
      >
        Download Latest Invoice
      </button>
      <button
        type="button"
        onClick={onOpenManageSubscription}
        className="px-4 py-2 rounded bg-dark-navy text-on-dark-navy hover:opacity-90 font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
      >
        Manage Subscription
      </button>
    </div>

    <div className="border border-border rounded-md overflow-hidden">
      <div className="px-4 py-3 bg-background border-b border-border flex items-center justify-between">
        <h3 className="font-label text-label-md text-dark-navy">Invoice History</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-subtle border-b border-border">
            <tr>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase">Invoice</th>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase">Date</th>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase">Description</th>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase">Status</th>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase text-right">
                Amount
              </th>
              <th className="px-4 py-2.5 font-label text-label-sm uppercase text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {INITIAL_BILLING_INVOICES.map((inv) => (
              <tr key={inv.id} className="hover:bg-surface-subtle/60">
                <td className="px-4 py-2.5 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                  {inv.id}
                </td>
                <td className="px-4 py-2.5 font-body text-body-sm text-slate-warm tabular-nums whitespace-nowrap">
                  {inv.date}
                </td>
                <td className="px-4 py-2.5 font-body text-body-sm text-on-surface">
                  {inv.description}
                </td>
                <td className="px-4 py-2.5 font-label text-label-sm text-success whitespace-nowrap">
                  {inv.status}
                </td>
                <td className="px-4 py-2.5 text-right font-label text-label-md text-dark-navy tabular-nums whitespace-nowrap">
                  {inv.amount}
                </td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onDownloadInvoice(inv)}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);

interface AppPreferencesPanelProps {
  preferences: WorkspaceAppPreferences;
  onChange: (patch: Partial<WorkspaceAppPreferences>) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const AppPreferencesPanel: React.FC<AppPreferencesPanelProps> = ({
  preferences,
  onChange,
  onSave,
  onCancel,
}) => (
  <section
    id="panel-preferences"
    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
  >
    <div className="pb-3 border-b border-border">
      <h2 className="font-headline text-title-lg text-dark-navy">
        Application Preferences
      </h2>
      <p className="font-body text-body-sm text-slate-warm mt-0.5">
        Customize appearance, table density, regional date formatting, and accessibility.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="pref-theme" className="font-label text-label-md text-on-surface">
          Appearance
        </label>
        <select
          id="pref-theme"
          value={preferences.appearance}
          onChange={(e) =>
            onChange({
              appearance: e.target.value as WorkspaceAppPreferences['appearance'],
            })
          }
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <option value="Light Mode (MATJARIX Warm White)">
            Light Mode (MATJARIX Warm White)
          </option>
          <option value="Dark Mode">Dark Mode</option>
          <option value="System Default">System Default</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="pref-density" className="font-label text-label-md text-on-surface">
          Table Density
        </label>
        <select
          id="pref-density"
          value={preferences.tableDensity}
          onChange={(e) =>
            onChange({
              tableDensity: e.target.value as WorkspaceAppPreferences['tableDensity'],
            })
          }
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <option value="Comfortable">Comfortable</option>
          <option value="Compact">Compact</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="pref-date-format" className="font-label text-label-md text-on-surface">
          Date Format
        </label>
        <select
          id="pref-date-format"
          value={preferences.dateFormat}
          onChange={(e) =>
            onChange({
              dateFormat: e.target.value as WorkspaceAppPreferences['dateFormat'],
            })
          }
          className="px-3 py-2 rounded border border-border bg-background font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </select>
      </div>
    </div>

    <label className="flex items-center justify-between p-3 rounded border border-border bg-background cursor-pointer gap-3">
      <span className="font-body text-body-sm text-on-surface">
        Reduced motion across transitions and charts
      </span>
      <input
        type="checkbox"
        checked={preferences.reducedMotion}
        onChange={(e) => onChange({ reducedMotion: e.target.checked })}
        className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer shrink-0"
      />
    </label>

    <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSave}
        className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
      >
        Save Preferences
      </button>
    </div>
  </section>
);

interface DataManagementPanelProps {
  exports: WorkspaceExportEntry[];
  onRequestExport: (format: 'JSON' | 'CSV') => void;
}

export const DataManagementPanel: React.FC<DataManagementPanelProps> = ({
  exports,
  onRequestExport,
}) => {
  const [format, setFormat] = useState<'JSON' | 'CSV'>('JSON');

  return (
    <section
      id="panel-data"
      className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
    >
      <div className="pb-3 border-b border-border">
        <h2 className="font-headline text-title-lg text-dark-navy">Data Management</h2>
        <p className="font-body text-body-sm text-slate-warm mt-0.5">
          Workspace data exports, archive history, and statutory retention controls.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded border border-border bg-background">
        <div className="min-w-0">
          <p className="font-label text-label-md text-dark-navy">
            Export Workspace Archive
          </p>
          <p className="font-body text-body-sm text-slate-warm">
            Generates a downloadable CSV/JSON archive of stores, workspace settings, and configuration snapshots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            aria-label="Export file format"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'JSON' | 'CSV')}
            className="w-full sm:w-auto px-3 py-2 rounded border border-border bg-surface font-label text-label-sm cursor-pointer"
          >
            <option value="JSON">JSON Archive</option>
            <option value="CSV">CSV Storefront Table</option>
          </select>
          <button
            type="button"
            onClick={() => onRequestExport(format)}
            className="w-full sm:w-auto px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Request Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-sm">
        <div className="p-3 rounded border border-border bg-background">
          <span className="font-label text-label-sm text-secondary-text">
            Orders &amp; Invoices Retention
          </span>
          <p className="font-label text-label-md text-dark-navy mt-1 tabular-nums">7 years</p>
        </div>
        <div className="p-3 rounded border border-border bg-background">
          <span className="font-label text-label-sm text-secondary-text">
            RBAC Audit Trail Logs
          </span>
          <p className="font-label text-label-md text-dark-navy mt-1 tabular-nums">365 days</p>
        </div>
        <div className="p-3 rounded border border-border bg-background">
          <span className="font-label text-label-sm text-secondary-text">
            Archived Notifications
          </span>
          <p className="font-label text-label-md text-dark-navy mt-1 tabular-nums">90 days</p>
        </div>
      </div>

      <div className="border border-border rounded-md overflow-hidden">
        <div className="px-4 py-2.5 bg-surface-subtle border-b border-border">
          <h3 className="font-label text-label-md text-dark-navy">Recent Exports</h3>
        </div>
        <div className="divide-y divide-border">
          {exports.map((item) => (
            <div
              key={item.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-body-sm"
            >
              <div className="min-w-0">
                <p className="font-mono text-mono-sm text-dark-navy truncate">
                  {item.filename}
                </p>
                <p className="font-body text-body-sm text-slate-warm">{item.scope}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="px-2 py-0.5 rounded border border-border bg-background font-label text-label-sm">
                  {item.format}
                </span>
                <span className="font-body text-body-sm text-secondary-text tabular-nums">
                  {item.createdAt}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
