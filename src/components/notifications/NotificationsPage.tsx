import React, { useMemo, useState } from 'react';
import type {
  InventoryTabKey,
  ModalType,
  NotificationChannelPreference,
  NotificationFilterTab,
  OrderWorkflowStatus,
  SettingsTabKey,
  WorkspaceNotification,
} from '../../types';
import {
  archiveNotification,
  countUnreadNotifications,
  filterNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../utils/settingsNotificationsLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';

interface NotificationsPageProps {
  notifications: WorkspaceNotification[];
  onUpdateNotifications: (next: WorkspaceNotification[]) => void;
  channelPrefs: NotificationChannelPreference[];
  onUpdateChannelPrefs: (next: NotificationChannelPreference[]) => void;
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
  onNavigateSettings: (tab?: SettingsTabKey) => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

const FILTER_TABS: Array<{ key: NotificationFilterTab; label: string }> = [
  { key: 'all', label: 'All Alerts' },
  { key: 'unread', label: 'Unread' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'orders', label: 'Orders' },
  { key: 'payments', label: 'Payments' },
  { key: 'system', label: 'System' },
];

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  notifications,
  onUpdateNotifications,
  channelPrefs,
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
  onNavigateSettings,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => countUnreadNotifications(notifications),
    [notifications],
  );

  const visibleNotifications = useMemo(
    () => filterNotifications(notifications, activeTab, globalSearch),
    [notifications, activeTab, globalSearch],
  );

  const handleMarkRead = (id: string, read: boolean) => {
    onUpdateNotifications(markNotificationRead(notifications, id, read));
    setToastMessage(read ? 'Notification marked as read.' : 'Notification marked as unread.');
  };

  const handleMarkAllRead = () => {
    onUpdateNotifications(markAllNotificationsRead(notifications));
    setToastMessage('All workspace notifications marked as read.');
  };

  const handleArchive = (id: string) => {
    onUpdateNotifications(archiveNotification(notifications, id));
    setToastMessage('Notification archived.');
  };

  const handleTogglePref = (
    prefId: string,
    channel: 'inApp' | 'email' | 'webhook',
  ) => {
    onUpdateChannelPrefs(
      channelPrefs.map((p) =>
        p.id === prefId ? { ...p, [channel]: !p[channel] } : p,
      ),
    );
    setToastMessage('Notification delivery preference updated.');
  };

  const handleNotificationAction = (item: WorkspaceNotification) => {
    if (!item.read) {
      onUpdateNotifications(markNotificationRead(notifications, item.id, true));
    }
    if (!item.actionHash) return;
    if (item.actionHash === 'settings') {
      onNavigateSettings('stores');
    } else {
      window.location.hash = item.actionHash;
    }
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <DashboardSidebar
        activePage="notifications"
        unreadNotificationsCount={unreadCount}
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
        onNavigateSettings={onNavigateSettings}
        onNavigateSection={(_id, label) => setToastMessage(`${label} active.`)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          unreadCount={unreadCount}
          onNavigateNotifications={() => setActiveTab('all')}
          onNavigateSettings={() => onNavigateSettings('general')}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-md p-4 border border-primary bg-accent text-on-accent flex items-center justify-between gap-2"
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
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-headline text-headline-md text-dark-navy">
                  Notification Center
                </h1>
                <span className="font-label text-label-md text-secondary-text tabular-nums">
                  {unreadCount} unread alerts
                </span>
              </div>
              <p className="font-body text-body-md text-slate-warm">
                Monitor inventory thresholds, high-value orders, settlement reconciliations, and system events.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  done_all
                </span>
                <span>Mark All Read</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateSettings('notifications')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  tune
                </span>
                <span>Alert Preferences</span>
              </button>
            </div>
          </section>

          {/* Filter Tabs */}
          <div
            className="flex items-center gap-1 p-1 bg-surface border border-border rounded-md overflow-x-auto"
            role="tablist"
            aria-label="Notification category filters"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-1.5 rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-dark-navy text-on-dark-navy'
                      : 'text-slate-warm hover:text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  {tab.label}
                  {tab.key === 'unread' && ` (${unreadCount})`}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Notification Feed */}
            <section
              aria-label="Workspace notifications"
              className="xl:col-span-8 bg-surface border border-border rounded-md overflow-hidden"
            >
              {visibleNotifications.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center gap-3">
                  <span
                    className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-headline-sm">
                      notifications_off
                    </span>
                  </span>
                  <h2 className="font-title text-title-md text-dark-navy">
                    No matching notifications
                  </h2>
                  <p className="font-body text-body-sm text-slate-warm max-w-md">
                    You&apos;re caught up in this category. Switch tabs or clear your search query to view all operational activity.
                  </p>
                  {activeTab !== 'all' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('all');
                        setGlobalSearch('');
                      }}
                      className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      View All Alerts
                    </button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {visibleNotifications.map((item) => {
                    const iconName =
                      item.category === 'inventory'
                        ? 'inventory_2'
                        : item.category === 'orders'
                        ? 'shopping_bag'
                        : item.category === 'payments'
                        ? 'payments'
                        : 'dns';
                    const severityTone =
                      item.severity === 'critical'
                        ? 'bg-error-container text-on-error-container'
                        : item.severity === 'warning'
                        ? 'bg-warning-container text-on-warning-container'
                        : item.severity === 'success'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-accent text-on-accent';

                    return (
                      <li
                        key={item.id}
                        className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                          item.read ? 'bg-surface' : 'bg-accent-subtle/60'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`inline-flex items-center justify-center w-9 h-9 rounded shrink-0 ${severityTone}`}
                            aria-hidden="true"
                          >
                            <span className="material-symbols-outlined text-title-md">
                              {iconName}
                            </span>
                          </span>
                          <div className="flex flex-col gap-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="font-title text-title-md text-dark-navy">
                                {item.title}
                              </h2>
                              {!item.read && (
                                <span className="font-label text-label-sm text-primary uppercase">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="font-body text-body-sm text-slate-warm">
                              {item.message}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 pt-1 font-label text-label-sm text-secondary-text">
                              <span>{item.storeName}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{item.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{item.timestamp}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 sm:pt-0.5">
                          {item.actionLabel && item.actionHash && (
                            <button
                              type="button"
                              onClick={() => handleNotificationAction(item)}
                              className="px-3 py-1.5 rounded bg-surface border border-border hover:border-primary text-on-surface font-label text-label-sm cursor-pointer whitespace-nowrap"
                            >
                              {item.actionLabel}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item.id, !item.read)}
                            aria-label={
                              item.read
                                ? `Mark "${item.title}" as unread`
                                : `Mark "${item.title}" as read`
                            }
                            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
                            title={item.read ? 'Mark unread' : 'Mark read'}
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              {item.read ? 'mark_email_unread' : 'mark_email_read'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleArchive(item.id)}
                            aria-label={`Archive "${item.title}"`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-error hover:bg-error-container cursor-pointer"
                            title="Archive"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              archive
                            </span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Delivery Channels Sidebar */}
            <aside className="xl:col-span-4 bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
              <div>
                <h2 className="font-title text-title-md text-dark-navy">
                  Delivery Channels
                </h2>
                <p className="font-body text-body-sm text-slate-warm mt-1">
                  Control how operational events route to your team.
                </p>
              </div>

              <div className="divide-y divide-border">
                {channelPrefs.map((pref) => (
                  <div key={pref.id} className="py-4 first:pt-0 last:pb-0 flex flex-col gap-2">
                    <div>
                      <div className="font-label text-label-md text-on-surface">
                        {pref.label}
                      </div>
                      <p className="font-body text-body-sm text-secondary-text">
                        {pref.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      {(
                        [
                          { key: 'inApp', label: 'In-App' },
                          { key: 'email', label: 'Email' },
                          { key: 'webhook', label: 'Webhook' },
                        ] as const
                      ).map((ch) => (
                        <label
                          key={ch.key}
                          className="inline-flex items-center gap-1.5 cursor-pointer select-none font-label text-label-sm text-on-surface"
                        >
                          <input
                            type="checkbox"
                            checked={pref[ch.key]}
                            onChange={() => handleTogglePref(pref.id, ch.key)}
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                          />
                          <span>{ch.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};
