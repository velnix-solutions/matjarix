import React, { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACCOUNT_PROFILE,
  INITIAL_ACTIVE_SESSIONS,
  INITIAL_APP_PREFERENCES,
  INITIAL_EXPORT_HISTORY,
  INITIAL_INTEGRATIONS,
  INITIAL_NOTIFICATION_CHANNELS,
  INITIAL_STORE_CONFIGS,
  INITIAL_WORKSPACE_SETTINGS,
  SETTINGS_CATEGORIES,
} from '../../data/settingsNotificationsData';
import type {
  BillingInvoiceRecord,
  InventoryTabKey,
  ModalType,
  NotificationChannelPreference,
  OrderWorkflowStatus,
  RbacMainTab,
  SettingsPreviewState,
  SettingsTabKey,
  StoreOperationalConfig,
  WorkspaceAccountProfile,
  WorkspaceActiveSession,
  WorkspaceAppPreferences,
  WorkspaceExportEntry,
  WorkspaceGeneralSettings,
  WorkspaceIntegrationItem,
} from '../../types';
import {
  buildWorkspaceArchivePayload,
  filterSettingsCategories,
  formatInvoiceDownloadContent,
  revokeActiveSession,
  revokeAllOtherSessions,
  validateAccountProfile,
  validateStoreConfig,
  validateWebhookUrl,
  validateWorkspaceGeneralSettings,
} from '../../utils/settingsNotificationsLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  ManageMfaModal,
  ManageSubscriptionModal,
  UnsavedChangesConfirmModal,
} from './SettingsModals';
import {
  AccountProfilePanel,
  GeneralSettingsPanel,
  SecurityPrivacyPanel,
  StoreConfigPanel,
} from './SettingsPanelsPrimary';
import {
  AppPreferencesPanel,
  BillingPlanPanel,
  DataManagementPanel,
  IntegrationsApiPanel,
  NotificationsPrefsPanel,
} from './SettingsPanelsSecondary';

interface SettingsPageProps {
  initialTab?: SettingsTabKey;
  unreadNotificationsCount?: number;
  channelPrefs?: NotificationChannelPreference[];
  onUpdateChannelPrefs?: React.Dispatch<
    React.SetStateAction<NotificationChannelPreference[]>
  >;
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments: () => void;
  onNavigateShipping: () => void;
  onNavigateMarketing: () => void;
  onNavigateAiAssistant: () => void;
  onNavigateAnalytics: () => void;
  onNavigateNotifications: () => void;
  onNavigateUsers?: (tab?: RbacMainTab) => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

type CategoryKey = Exclude<SettingsTabKey, 'team'>;

function normalizeTabKey(tab?: SettingsTabKey): CategoryKey {
  if (!tab || tab === 'team') return 'general';
  return tab;
}

function triggerFileDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  initialTab = 'general',
  unreadNotificationsCount = 3,
  channelPrefs: externalChannelPrefs,
  onUpdateChannelPrefs,
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateShipping,
  onNavigateMarketing,
  onNavigateAiAssistant,
  onNavigateAnalytics,
  onNavigateNotifications,
  onNavigateUsers,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(() =>
    normalizeTabKey(initialTab),
  );
  const [previewState, setPreviewState] = useState<SettingsPreviewState>('live');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync external tab prop changes
  useEffect(() => {
    setActiveCategory(normalizeTabKey(initialTab));
  }, [initialTab]);

  // Saved snapshots & editable drafts
  const [savedGeneral, setSavedGeneral] = useState<WorkspaceGeneralSettings>(
    INITIAL_WORKSPACE_SETTINGS,
  );
  const [general, setGeneral] = useState<WorkspaceGeneralSettings>(
    INITIAL_WORKSPACE_SETTINGS,
  );
  const [generalErrors, setGeneralErrors] = useState<
    Partial<Record<keyof WorkspaceGeneralSettings, string>>
  >({});

  const [savedStores, setSavedStores] =
    useState<StoreOperationalConfig[]>(INITIAL_STORE_CONFIGS);
  const [stores, setStores] = useState<StoreOperationalConfig[]>(INITIAL_STORE_CONFIGS);
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    INITIAL_STORE_CONFIGS[0].storeId,
  );
  const [storeErrors, setStoreErrors] = useState<
    Partial<Record<'storeName' | 'domain', string>>
  >({});

  const [savedAccount, setSavedAccount] = useState<WorkspaceAccountProfile>(
    INITIAL_ACCOUNT_PROFILE,
  );
  const [account, setAccount] = useState<WorkspaceAccountProfile>(INITIAL_ACCOUNT_PROFILE);
  const [accountErrors, setAccountErrors] = useState<
    Partial<Record<keyof WorkspaceAccountProfile, string>>
  >({});

  const [mfaEnabled, setMfaEnabled] = useState(true);
  const [enforceSso2Fa, setEnforceSso2Fa] = useState(true);
  const [sessions, setSessions] =
    useState<WorkspaceActiveSession[]>(INITIAL_ACTIVE_SESSIONS);
  const [mfaModalOpen, setMfaModalOpen] = useState(false);

  const initialChannels = externalChannelPrefs ?? INITIAL_NOTIFICATION_CHANNELS;
  const [savedChannels, setSavedChannels] =
    useState<NotificationChannelPreference[]>(initialChannels);
  const [channelsDraft, setChannelsDraft] =
    useState<NotificationChannelPreference[]>(initialChannels);

  const [integrations, setIntegrations] =
    useState<WorkspaceIntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [apiKeyRevealed, setApiKeyRevealed] = useState(false);
  const [apiKeySuffix, setApiKeySuffix] = useState('9f3b82d1');
  const [webhookUrl, setWebhookUrl] = useState(
    'https://hooks.velnixretail.com/matjarix-events',
  );
  const [webhookError, setWebhookError] = useState<string | null>(null);

  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Annual'>('Annual');
  const [subModalOpen, setSubModalOpen] = useState(false);

  const [savedPrefs, setSavedPrefs] =
    useState<WorkspaceAppPreferences>(INITIAL_APP_PREFERENCES);
  const [prefs, setPrefs] = useState<WorkspaceAppPreferences>(INITIAL_APP_PREFERENCES);

  const [exportHistory, setExportHistory] =
    useState<WorkspaceExportEntry[]>(INITIAL_EXPORT_HISTORY);

  // Unsaved-changes modal guard
  const [pendingCategory, setPendingCategory] = useState<CategoryKey | null>(null);

  const hasUnsaved = useMemo(() => {
    return (
      JSON.stringify(general) !== JSON.stringify(savedGeneral) ||
      JSON.stringify(stores) !== JSON.stringify(savedStores) ||
      JSON.stringify(account) !== JSON.stringify(savedAccount) ||
      JSON.stringify(channelsDraft) !== JSON.stringify(savedChannels) ||
      JSON.stringify(prefs) !== JSON.stringify(savedPrefs)
    );
  }, [
    general,
    savedGeneral,
    stores,
    savedStores,
    account,
    savedAccount,
    channelsDraft,
    savedChannels,
    prefs,
    savedPrefs,
  ]);

  const matchingCategories = useMemo(
    () => filterSettingsCategories(SETTINGS_CATEGORIES, globalSearch),
    [globalSearch],
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const resetAllDraftsToSaved = () => {
    setGeneral(savedGeneral);
    setGeneralErrors({});
    setStores(savedStores);
    setStoreErrors({});
    setAccount(savedAccount);
    setAccountErrors({});
    setChannelsDraft(savedChannels);
    setPrefs(savedPrefs);
  };

  const requestCategorySwitch = (nextCat: CategoryKey) => {
    if (nextCat === activeCategory) return;
    if (hasUnsaved) {
      setPendingCategory(nextCat);
      return;
    }
    setActiveCategory(nextCat);
  };

  const handleConfirmDiscardAndSwitch = () => {
    resetAllDraftsToSaved();
    if (pendingCategory) {
      setActiveCategory(pendingCategory);
    }
    setPendingCategory(null);
    showToast('Discarded unsaved changes.');
  };

  const handleCancelDrafts = () => {
    resetAllDraftsToSaved();
    showToast('Restored last saved values.');
  };

  // Handlers per panel
  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateWorkspaceGeneralSettings(general);
    if (!res.valid) {
      setGeneralErrors(res.errors);
      return;
    }
    setGeneralErrors({});
    setSavedGeneral(general);
    showToast('Settings saved successfully');
  };

  const handleChangeStore = (storeId: string, patch: Partial<StoreOperationalConfig>) => {
    setStores((prev) =>
      prev.map((s) => (s.storeId === storeId ? { ...s, ...patch } : s)),
    );
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    const current = stores.find((s) => s.storeId === selectedStoreId) ?? stores[0];
    const res = validateStoreConfig(current);
    if (!res.valid) {
      setStoreErrors(res.errors);
      return;
    }
    setStoreErrors({});
    setSavedStores(stores);
    showToast(`Saved configuration for ${current.storeName}.`);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateAccountProfile(account);
    if (!res.valid) {
      setAccountErrors(res.errors);
      return;
    }
    setAccountErrors({});
    setSavedAccount(account);
    showToast(`Profile saved for ${account.fullName.trim()}.`);
  };

  const handleToggleChannelPref = (id: string, field: 'inApp' | 'email' | 'webhook') => {
    setChannelsDraft((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: !c[field] } : c)),
    );
  };

  const handleSaveNotificationPrefs = () => {
    setSavedChannels(channelsDraft);
    if (onUpdateChannelPrefs) {
      onUpdateChannelPrefs(channelsDraft);
    }
    showToast('Notification preferences updated.');
  };

  const handleTestIntegration = (id: string) => {
    const target = integrations.find((i) => i.id === id);
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: 'Connected', lastSynced: 'Just now' } : i,
      ),
    );
    showToast(`${target?.name ?? 'Integration'} connection healthy.`);
  };

  const handleToggleIntegrationEnv = (id: string) => {
    const target = integrations.find((i) => i.id === id);
    const nextEnv = target?.environment === 'Production' ? 'Sandbox' : 'Production';
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, environment: nextEnv, lastSynced: 'Just now' } : i,
      ),
    );
    showToast(`${target?.name ?? 'Integration'} switched to ${nextEnv}.`);
  };

  const handleRotateApiKey = () => {
    const next = Math.random().toString(16).slice(2, 10);
    setApiKeySuffix(next);
    setApiKeyRevealed(true);
    showToast('Generated a fresh workspace API key. Update connected services.');
  };

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateWebhookUrl(webhookUrl);
    if (err) {
      setWebhookError(err);
      return;
    }
    setWebhookError(null);
    showToast('Webhook endpoint verified and saved.');
  };

  const handleDownloadInvoice = (invoice: BillingInvoiceRecord) => {
    const text = formatInvoiceDownloadContent(
      invoice,
      savedGeneral.workspaceName,
      savedGeneral.legalEntity,
    );
    triggerFileDownload(text, 'text/plain;charset=utf-8', `${invoice.id}.txt`);
    showToast(`Downloaded invoice ${invoice.id}.`);
  };

  const handleSaveAppPreferences = () => {
    setSavedPrefs(prefs);
    showToast('Application preferences saved.');
  };

  const handleRequestExport = (format: 'JSON' | 'CSV') => {
    const payload = buildWorkspaceArchivePayload({
      general: savedGeneral,
      stores: savedStores,
      account: savedAccount,
      preferences: savedPrefs,
      format,
    });
    triggerFileDownload(payload.content, payload.mimeType, payload.filename);
    const entry: WorkspaceExportEntry = {
      id: `exp-${Date.now()}`,
      format,
      filename: payload.filename,
      createdAt: 'Just now',
      scope:
        format === 'JSON'
          ? 'Full Workspace Configuration & Storefront Archive'
          : 'Storefront Directory & Operational Config Table',
    };
    setExportHistory((prev) => [entry, ...prev]);
    showToast(`Workspace ${format} archive generated (${payload.filename}).`);
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <DashboardSidebar
        activePage="settings"
        unreadNotificationsCount={unreadNotificationsCount}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateNotifications={onNavigateNotifications}
        onNavigateSettings={(tab) => requestCategorySwitch(normalizeTabKey(tab))}
        onNavigateUsers={onNavigateUsers}
        onNavigateSection={(id, label) => {
          if (id === 'store-settings') {
            requestCategorySwitch('stores');
          } else {
            showToast(`${label} section active.`);
          }
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          unreadCount={unreadNotificationsCount}
          onNavigateNotifications={onNavigateNotifications}
          onNavigateSettings={() => requestCategorySwitch('general')}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-md px-4 py-3 border border-primary bg-accent text-on-accent flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-md">{toastMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="text-on-accent hover:opacity-75 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                  Settings
                </h1>
                <span
                  id="unsaved-badge"
                  className={`px-2.5 py-1 rounded border font-label text-label-sm whitespace-nowrap ${
                    hasUnsaved
                      ? 'border-warning bg-warning-container text-on-warning-container'
                      : 'border-primary/30 bg-accent text-on-accent'
                  }`}
                >
                  {hasUnsaved ? 'Unsaved changes' : 'All changes saved'}
                </span>
              </div>
              <p className="font-body text-body-sm text-slate-warm">
                Manage workspace configuration, store settings, security, integrations, billing, and application preferences.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <span className="font-label text-label-sm text-slate-warm uppercase mr-1">
                State:
              </span>
              {(['live', 'loading', 'restricted', 'error'] as SettingsPreviewState[]).map(
                (st) => {
                  const active = previewState === st;
                  const label =
                    st === 'live'
                      ? 'Live'
                      : st === 'loading'
                        ? 'Loading'
                        : st === 'restricted'
                          ? 'Restricted'
                          : 'Error';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPreviewState(st)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface border border-border text-on-surface hover:bg-surface-subtle'
                      }`}
                    >
                      {label}
                    </button>
                  );
                },
              )}
            </div>
          </section>

          {/* Search Filter Match Bar (when user types in Topbar search) */}
          {globalSearch.trim() && previewState === 'live' && (
            <section className="bg-surface border border-border rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm text-slate-warm">
                  Matches for &ldquo;{globalSearch.trim()}&rdquo;:
                </span>
                {matchingCategories.length === 0 ? (
                  <span className="font-body text-body-sm text-slate-warm">
                    No settings categories matched.
                  </span>
                ) : (
                  matchingCategories.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => requestCategorySwitch(cat.key)}
                      className={`px-2.5 py-1 rounded border font-label text-label-sm cursor-pointer whitespace-nowrap ${
                        activeCategory === cat.key
                          ? 'border-primary bg-accent text-on-accent'
                          : 'border-border bg-background text-on-surface hover:border-primary'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="font-label text-label-sm text-primary hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </section>
          )}

          {/* Special UI States */}
          {previewState === 'loading' && (
            <section
              id="state-loading"
              aria-label="Loading settings"
              className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start"
            >
              <div className="hidden lg:flex flex-col gap-2 bg-surface border border-border rounded-md p-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-9 rounded bg-surface-subtle animate-pulse" />
                ))}
              </div>
              <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                <div className="h-6 w-56 rounded bg-surface-subtle animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-10 rounded bg-surface-subtle animate-pulse" />
                  <div className="h-10 rounded bg-surface-subtle animate-pulse" />
                  <div className="h-10 rounded bg-surface-subtle animate-pulse" />
                  <div className="h-10 rounded bg-surface-subtle animate-pulse" />
                </div>
                <div className="h-24 rounded bg-surface-subtle animate-pulse" />
              </div>
            </section>
          )}

          {previewState === 'restricted' && (
            <section
              id="state-restricted"
              className="bg-warning-container border border-warning rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-title-lg text-warning shrink-0"
                  aria-hidden="true"
                >
                  lock
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-warning-container">
                    Workspace &amp; Billing Settings Restricted
                  </h2>
                  <p className="font-body text-body-sm text-on-warning-container mt-0.5">
                    Your current role can edit Account &amp; Profile and Application Preferences, while Billing, Integrations, and Security require Store Owner access.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="restricted-back-btn"
                onClick={() => setPreviewState('live')}
                className="px-4 py-2 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                Back to Live
              </button>
            </section>
          )}

          {previewState === 'error' && (
            <section
              id="state-error"
              className="bg-error-container border border-error rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-title-lg text-error shrink-0"
                  aria-hidden="true"
                >
                  error
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-error-container">
                    Unable to load workspace configuration
                  </h2>
                  <p className="font-body text-body-sm text-on-error-container mt-0.5">
                    Could not retrieve settings from the server. Please retry.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="error-retry-btn"
                onClick={() => setPreviewState('live')}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                Retry
              </button>
            </section>
          )}

          {/* LIVE TWO-COLUMN SETTINGS WORKSPACE */}
          {previewState === 'live' && (
            <section
              id="live-settings-grid"
              className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start"
            >
              {/* Mobile Category Dropdown */}
              <div className="lg:hidden">
                <label htmlFor="mobile-cat-select" className="sr-only">
                  Settings Category
                </label>
                <select
                  id="mobile-cat-select"
                  value={activeCategory}
                  onChange={(e) => requestCategorySwitch(e.target.value as CategoryKey)}
                  className="w-full px-3 py-2.5 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  {SETTINGS_CATEGORIES.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Desktop Sticky Vertical Category Nav */}
              <aside
                aria-label="Settings categories"
                className="hidden lg:flex flex-col gap-1 bg-surface border border-border rounded-md p-2 sticky top-24"
              >
                {SETTINGS_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.key;
                  const dimmed =
                    globalSearch.trim() !== '' &&
                    !matchingCategories.some((m) => m.key === cat.key);
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => requestCategorySwitch(cat.key)}
                      className={`w-full text-left px-3 py-2 rounded font-label text-label-md flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? 'bg-dark-navy text-on-dark-navy'
                          : dimmed
                            ? 'text-secondary-text/50 hover:bg-surface-subtle hover:text-on-surface'
                            : 'text-slate-warm hover:bg-surface-subtle hover:text-on-surface'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        {cat.icon}
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </aside>

              {/* Active Settings Panel */}
              <div className="flex flex-col gap-6 min-w-0">
                {activeCategory === 'general' && (
                  <GeneralSettingsPanel
                    general={general}
                    errors={generalErrors}
                    onChange={(patch) => setGeneral((prev) => ({ ...prev, ...patch }))}
                    onSave={handleSaveGeneral}
                    onCancel={handleCancelDrafts}
                    onShowToast={showToast}
                  />
                )}

                {activeCategory === 'stores' && (
                  <StoreConfigPanel
                    stores={stores}
                    selectedStoreId={selectedStoreId}
                    errors={storeErrors}
                    onSelectStore={(id) => {
                      setStoreErrors({});
                      setSelectedStoreId(id);
                    }}
                    onChangeStore={handleChangeStore}
                    onSaveStore={handleSaveStore}
                    onCancel={handleCancelDrafts}
                  />
                )}

                {activeCategory === 'account' && (
                  <AccountProfilePanel
                    profile={account}
                    errors={accountErrors}
                    onChange={(patch) => setAccount((prev) => ({ ...prev, ...patch }))}
                    onSave={handleSaveAccount}
                    onCancel={handleCancelDrafts}
                    onNavigateTeamRoles={() => {
                      if (onNavigateUsers) {
                        onNavigateUsers('members');
                      } else {
                        window.location.hash = 'users';
                      }
                    }}
                  />
                )}

                {activeCategory === 'security' && (
                  <SecurityPrivacyPanel
                    mfaEnabled={mfaEnabled}
                    enforceSso2Fa={enforceSso2Fa}
                    sessions={sessions}
                    onOpenManageMfa={() => setMfaModalOpen(true)}
                    onToggleEnforce2Fa={(checked) => {
                      setEnforceSso2Fa(checked);
                      showToast(
                        checked
                          ? '2FA enforcement enabled for all workspace seats.'
                          : '2FA enforcement relaxed to optional.',
                      );
                    }}
                    onRevokeSession={(id) => {
                      setSessions((prev) => revokeActiveSession(prev, id));
                      showToast('Session signed out.');
                    }}
                    onRevokeAllOther={() => {
                      setSessions((prev) => revokeAllOtherSessions(prev));
                      showToast('All other sessions signed out.');
                    }}
                  />
                )}

                {activeCategory === 'notifications' && (
                  <NotificationsPrefsPanel
                    channelPrefs={channelsDraft}
                    onTogglePref={handleToggleChannelPref}
                    onSavePrefs={handleSaveNotificationPrefs}
                    onCancel={handleCancelDrafts}
                    onOpenNotifications={onNavigateNotifications}
                  />
                )}

                {activeCategory === 'integrations' && (
                  <IntegrationsApiPanel
                    integrations={integrations}
                    apiKeyRevealed={apiKeyRevealed}
                    apiKeySuffix={apiKeySuffix}
                    webhookUrl={webhookUrl}
                    webhookError={webhookError}
                    onTestIntegration={handleTestIntegration}
                    onToggleIntegrationEnv={handleToggleIntegrationEnv}
                    onToggleRevealKey={() => setApiKeyRevealed((prev) => !prev)}
                    onRotateApiKey={handleRotateApiKey}
                    onWebhookChange={setWebhookUrl}
                    onSaveWebhook={handleSaveWebhook}
                  />
                )}

                {activeCategory === 'billing' && (
                  <BillingPlanPanel
                    billingCycle={billingCycle}
                    onDownloadInvoice={handleDownloadInvoice}
                    onOpenManageSubscription={() => setSubModalOpen(true)}
                    onRequestEnterprise={() => onOpenModal('contact-sales')}
                  />
                )}

                {activeCategory === 'preferences' && (
                  <AppPreferencesPanel
                    preferences={prefs}
                    onChange={(patch) => setPrefs((prev) => ({ ...prev, ...patch }))}
                    onSave={handleSaveAppPreferences}
                    onCancel={handleCancelDrafts}
                  />
                )}

                {activeCategory === 'data' && (
                  <DataManagementPanel
                    exports={exportHistory}
                    onRequestExport={handleRequestExport}
                  />
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Modals */}
      <UnsavedChangesConfirmModal
        open={pendingCategory !== null}
        onStay={() => setPendingCategory(null)}
        onDiscard={handleConfirmDiscardAndSwitch}
      />

      <ManageMfaModal
        open={mfaModalOpen}
        mfaEnabled={mfaEnabled}
        onClose={() => setMfaModalOpen(false)}
        onToggleMfa={setMfaEnabled}
        onShowToast={showToast}
      />

      <ManageSubscriptionModal
        open={subModalOpen}
        billingCycle={billingCycle}
        onClose={() => setSubModalOpen(false)}
        onChangeCycle={(next) => {
          setBillingCycle(next);
          showToast(`Billing cycle updated to ${next}.`);
        }}
        onRequestEnterprise={() => onOpenModal('contact-sales')}
      />
    </div>
  );
};
