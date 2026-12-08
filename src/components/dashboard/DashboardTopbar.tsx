import React, { useEffect, useRef, useState } from 'react';
import type {
  DashboardDateRange,
  DashboardStoreId,
  ModalType,
  WorkspaceId,
} from '../../types';

interface DashboardTopbarProps {
  contextMode?: 'dashboard' | 'stores' | 'products';
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedStore?: DashboardStoreId;
  onStoreChange?: (store: DashboardStoreId) => void;
  dateRange?: DashboardDateRange;
  onDateRangeChange?: (range: DashboardDateRange) => void;
  workspaceId?: WorkspaceId;
  onWorkspaceChange?: (workspace: WorkspaceId) => void;
  unreadCount?: number;
  onNavigateNotifications?: () => void;
  onNavigateSettings?: () => void;
  onOpenMobileMenu: () => void;
  onOpenModal: (type: ModalType) => void;
  onShowToast: (message: string) => void;
  onSignOut: () => void;
}

export const DashboardTopbar: React.FC<DashboardTopbarProps> = ({
  contextMode = 'dashboard',
  searchQuery,
  onSearchChange,
  selectedStore = 'all',
  onStoreChange,
  dateRange = '30d',
  onDateRangeChange,
  workspaceId = 'velnix',
  onWorkspaceChange,
  unreadCount,
  onNavigateNotifications,
  onNavigateSettings,
  onOpenMobileMenu,
  onOpenModal,
  onShowToast,
  onSignOut,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const controlsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isStoresMode = contextMode === 'stores';
  const isProductsMode = contextMode === 'products';
  const resolvedUnread =
    typeof unreadCount === 'number'
      ? unreadCount
      : isStoresMode || isProductsMode
      ? 2
      : 3;
  const unreadLabel = `${resolvedUnread} unread`;

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {/* Mobile Drawer Trigger */}
        <button
          id="mobile-menu-btn"
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-border text-on-surface hover:bg-surface-subtle cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            menu
          </span>
        </button>

        {/* Global Search */}
        <div className="relative flex-1 max-w-md min-w-0">
          <span
            className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="global-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products, orders, customers"
            placeholder="Search products, orders, customers..."
            className="w-full pl-10 pr-4 py-1 rounded border border-border bg-background text-on-surface placeholder:text-slate-warm font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div ref={controlsRef} className="flex items-center gap-2 shrink-0">
        {isStoresMode ? (
          <select
            id="workspace-selector"
            aria-label="Select workspace"
            value={workspaceId}
            onChange={(e) => onWorkspaceChange?.(e.target.value as WorkspaceId)}
            className="hidden md:block px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="velnix">Velnix Retail Group</option>
            <option value="wholesale">Velnix Wholesale</option>
          </select>
        ) : (
          <>
            {/* Store Selector */}
            <select
              id="store-selector"
              aria-label="Select store"
              value={selectedStore}
              onChange={(e) => onStoreChange?.(e.target.value as DashboardStoreId)}
              className="hidden md:block px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="all">All Stores (4)</option>
              <option value="northside">Northside Flagship</option>
              <option value="gcc">GCC Online Store</option>
              <option value="eu">EU Direct</option>
            </select>

            {/* Date Range Selector (Dashboard only) */}
            {!isProductsMode && (
              <select
                id="date-range-selector"
                aria-label="Select date range"
                value={dateRange}
                onChange={(e) => onDateRangeChange?.(e.target.value as DashboardDateRange)}
                className="hidden sm:block px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="ytd">Year to Date</option>
              </select>
            )}
          </>
        )}

        {/* Notifications Button */}
        <div className="relative">
          <button
            id="notifications-btn"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setProfileOpen(false);
              setNotifOpen((prev) => !prev);
            }}
            aria-label={`Notifications (${unreadLabel})`}
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              notifications
            </span>
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"
              aria-hidden="true"
            />
          </button>

          {notifOpen && (
            <div
              id="notifications-menu"
              className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-md shadow-lg p-4 z-50"
            >
              <div className="flex items-center justify-between border-b border-border pb-2 mb-2">
                <span className="font-label text-label-lg text-on-surface">Notifications</span>
                <span className="font-label text-label-sm text-primary">{unreadLabel}</span>
              </div>
              {isStoresMode ? (
                <ul className="flex flex-col gap-2">
                  <li className="text-body-sm text-on-surface border-b border-border pb-1">
                    <p className="font-label text-label-md">EU Direct setup pending</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      Complete tax region &amp; shipping zone configuration.
                    </p>
                  </li>
                  <li className="text-body-sm text-on-surface">
                    <p className="font-label text-label-md">Northside Flagship domain verified</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      TLS certificate renewed automatically.
                    </p>
                  </li>
                </ul>
              ) : isProductsMode ? (
                <ul className="flex flex-col gap-2">
                  <li className="text-body-sm text-on-surface border-b border-border pb-1">
                    <p className="font-label text-label-md">Low stock alert</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      Aerolite Wireless Dock has 4 units remaining.
                    </p>
                  </li>
                  <li className="text-body-sm text-on-surface">
                    <p className="font-label text-label-md">Catalog export completed</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      960 SKUs exported cleanly.
                    </p>
                  </li>
                </ul>
              ) : (
                <ul className="flex flex-col gap-2">
                  <li className="text-body-sm text-on-surface border-b border-border pb-1">
                    <p className="font-label text-label-md">Low stock threshold reached</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      Aerolite Wireless Dock has 4 units left.
                    </p>
                  </li>
                  <li className="text-body-sm text-on-surface">
                    <p className="font-label text-label-md">New high-value order #MJX-4829</p>
                    <p className="font-body text-body-sm text-secondary-text">
                      $642.00 paid via Stripe Checkout.
                    </p>
                  </li>
                </ul>
              )}
              <div className="pt-3 mt-3 border-t border-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (onNavigateNotifications) {
                      onNavigateNotifications();
                    } else {
                      window.location.hash = 'notifications';
                    }
                  }}
                  className="w-full text-center px-3 py-1.5 rounded bg-background border border-border hover:border-primary font-label text-label-sm text-dark-navy cursor-pointer"
                >
                  Open Notification Center
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Help Button */}
        <button
          id="help-btn"
          type="button"
          onClick={() => onOpenModal('documentation')}
          aria-label="Help and documentation"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            help_outline
          </span>
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            id="profile-menu-btn"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setNotifOpen(false);
              setProfileOpen((prev) => !prev);
            }}
            aria-label="Open user profile menu"
            aria-expanded={profileOpen}
            className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded border border-border bg-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-sm">
              LA
            </span>
            <span className="hidden md:inline font-label text-label-md text-on-surface">
              Layla Al-Rashid
            </span>
            <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
              expand_more
            </span>
          </button>

          {profileOpen && (
            <div
              id="profile-menu"
              className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-md shadow-lg py-1 z-50"
            >
              <div className="px-4 py-2 border-b border-border">
                <p className="font-label text-label-md text-on-surface">Layla Al-Rashid</p>
                <p className="font-body text-body-sm text-secondary-text">Owner · Velnix Retail</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  if (onNavigateSettings) {
                    onNavigateSettings();
                  } else {
                    window.location.hash = 'settings';
                  }
                }}
                className="w-full text-left block px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                Workspace Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  window.location.hash = 'users';
                }}
                className="w-full text-left block px-4 py-2 font-body text-body-sm text-on-surface hover:bg-surface-subtle cursor-pointer"
              >
                Team &amp; Roles
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="w-full text-left block px-4 py-2 font-body text-body-sm text-error hover:bg-error-container cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
