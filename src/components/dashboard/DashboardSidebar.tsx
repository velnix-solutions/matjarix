import React, { useState } from 'react';
import type {
  InventoryTabKey,
  OrderWorkflowStatus,
  RbacMainTab,
  SettingsTabKey,
} from '../../types';
import { BrandLogo } from '../common/BrandLogo';

interface DashboardSidebarProps {
  activePage?:
    | 'dashboard'
    | 'stores'
    | 'products'
    | 'categories'
    | 'inventory'
    | 'orders'
    | 'customers'
    | 'payments'
    | 'shipping'
    | 'marketing'
    | 'ai-assistant'
    | 'analytics'
    | 'notifications'
    | 'settings'
    | 'users'
    | 'roles';
  activeInventoryTab?: InventoryTabKey;
  activeOrderFilter?: 'all' | OrderWorkflowStatus;
  unreadNotificationsCount?: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onBackToLanding: () => void;
  onNavigateDashboard?: () => void;
  onNavigateStores?: () => void;
  onNavigateProducts?: () => void;
  onNavigateCategories?: () => void;
  onNavigateInventory?: (tab?: InventoryTabKey) => void;
  onNavigateOrders?: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers?: () => void;
  onNavigatePayments?: () => void;
  onNavigateShipping?: () => void;
  onNavigateMarketing?: () => void;
  onNavigateAiAssistant?: () => void;
  onNavigateAnalytics?: () => void;
  onNavigateNotifications?: () => void;
  onNavigateSettings?: (tab?: SettingsTabKey) => void;
  onNavigateUsers?: (tab?: RbacMainTab) => void;
  onNavigateSection: (sectionId: string, label: string) => void;
}

type NavGroupKey = 'stores' | 'products' | 'inventory' | 'orders' | 'settings';

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activePage = 'dashboard',
  activeInventoryTab = 'stock-levels',
  activeOrderFilter = 'all',
  unreadNotificationsCount = 3,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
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
  onNavigateSettings,
  onNavigateUsers,
  onNavigateSection,
}) => {
  const [openGroups, setOpenGroups] = useState<Record<NavGroupKey, boolean>>({
    stores: activePage === 'stores',
    products: activePage === 'products' || activePage === 'categories',
    inventory: activePage === 'inventory',
    orders: activePage === 'orders',
    settings:
      activePage === 'settings' ||
      activePage === 'users' ||
      activePage === 'roles',
  });

  const toggleGroup = (key: NavGroupKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLinkClick = (sectionId: string, label: string) => {
    onNavigateSection(sectionId, label);
    onCloseMobile();
  };

  const isDashboard = activePage === 'dashboard';
  const isStores = activePage === 'stores';
  const isProducts = activePage === 'products';
  const isCategories = activePage === 'categories';
  const isProductsGroupActive = isProducts || isCategories;
  const isInventory = activePage === 'inventory';
  const isOrders = activePage === 'orders';
  const isCustomers = activePage === 'customers';
  const isPayments = activePage === 'payments';
  const isShipping = activePage === 'shipping';
  const isMarketing = activePage === 'marketing';
  const isAiAssistant = activePage === 'ai-assistant';
  const isAnalytics = activePage === 'analytics';
  const isNotifications = activePage === 'notifications';
  const isSettings = activePage === 'settings';
  const isUsers = activePage === 'users';
  const isRoles = activePage === 'roles';
  const isSettingsGroupActive = isSettings || isUsers || isRoles;

  return (
    <>
      {mobileOpen && (
        <div
          id="mobile-drawer-overlay"
          className="fixed inset-0 z-40 bg-dark-navy/60 lg:hidden"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="app-sidebar"
        aria-label="Primary Sidebar"
        className={`fixed inset-y-0 left-0 z-50 bg-dark-navy-muted text-on-dark-navy flex flex-col border-r border-dark-navy transform lg:translate-x-0 lg:static lg:min-h-screen transition-transform duration-surface-enter shrink-0 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-4 bg-dark-navy border-b border-dark-navy-muted flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded cursor-pointer"
          >
            <BrandLogo size={28} variant="primary" />
            {!isCollapsed && (
              <span className="font-headline text-title-md text-on-dark-navy tracking-tight truncate">
                MATJARIX
              </span>
            )}
          </button>

          <button
            id="sidebar-collapse-btn"
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded text-muted-text hover:text-on-dark-navy hover:bg-dark-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isCollapsed ? 'dock_to_left' : 'dock_to_right'}
            </span>
          </button>

          <button
            id="mobile-close-btn"
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-muted-text hover:text-on-dark-navy cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Workspace Identity */}
        {!isCollapsed && (
          <div className="px-4 py-2 border-b border-dark-navy flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-label text-label-sm text-muted-text uppercase">Workspace</p>
              <p className="font-label text-label-md text-on-dark-navy truncate">
                Velnix Retail Group
              </p>
            </div>
            <span className="px-2 py-1 rounded-full bg-dark-navy text-accent font-label text-label-sm shrink-0">
              Pro
            </span>
          </div>
        )}

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 flex flex-col gap-1" aria-label="Workspace modules">
          {/* Dashboard */}
          <div>
            <button
              type="button"
              aria-current={isDashboard ? 'page' : undefined}
              onClick={() => {
                if (!isDashboard && onNavigateDashboard) {
                  onNavigateDashboard();
                  onCloseMobile();
                } else {
                  handleLinkClick('overview', 'Dashboard Overview');
                }
              }}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isDashboard
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                dashboard
              </span>
              {!isCollapsed && (
                <span className="font-label text-label-md flex-1 text-left truncate">
                  Dashboard
                </span>
              )}
            </button>
            {isDashboard && !isCollapsed && (
              <div className="pl-8 pt-1 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleLinkClick('overview', 'Overview')}
                  className="text-left font-body text-body-sm text-accent py-1 cursor-pointer"
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('sales-overview', 'Performance')}
                  className="text-left font-body text-body-sm text-muted-text hover:text-on-dark-navy py-1 cursor-pointer"
                >
                  Performance
                </button>
              </div>
            )}
          </div>

          {/* Expandable Group: Store Management */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('stores')}
              aria-expanded={openGroups.stores}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isStores
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                storefront
              </span>
              {!isCollapsed && (
                <>
                  <span className="font-label text-label-md flex-1 text-left truncate">
                    Store Management
                  </span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {openGroups.stores ? 'expand_less' : 'expand_more'}
                  </span>
                </>
              )}
            </button>
            {!isCollapsed && openGroups.stores && (
              <div className="pl-8 pt-1 flex flex-col gap-1">
                <button
                  type="button"
                  aria-current={isStores ? 'page' : undefined}
                  onClick={() => {
                    if (!isStores && onNavigateStores) {
                      onNavigateStores();
                      onCloseMobile();
                    } else {
                      handleLinkClick('stores-section', 'Stores');
                    }
                  }}
                  className={`text-left py-1 cursor-pointer ${
                    isStores
                      ? 'font-label text-label-md text-accent'
                      : 'font-body text-body-sm text-muted-text hover:text-on-dark-navy'
                  }`}
                >
                  Stores
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateSettings) {
                      onNavigateSettings('stores');
                    } else {
                      window.location.hash = 'store-settings';
                    }
                    onCloseMobile();
                  }}
                  className="text-left font-body text-body-sm text-muted-text hover:text-on-dark-navy py-1 cursor-pointer"
                >
                  Store Settings
                </button>
              </div>
            )}
          </div>

          {/* Expandable Group: Products */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('products')}
              aria-expanded={openGroups.products}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isProductsGroupActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                inventory_2
              </span>
              {!isCollapsed && (
                <>
                  <span className="font-label text-label-md flex-1 text-left truncate">
                    Products
                  </span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {openGroups.products ? 'expand_less' : 'expand_more'}
                  </span>
                </>
              )}
            </button>
            {!isCollapsed && openGroups.products && (
              <div className="pl-8 pt-1 flex flex-col gap-1">
                <button
                  type="button"
                  aria-current={isProducts ? 'page' : undefined}
                  onClick={() => {
                    if (!isProducts && onNavigateProducts) {
                      onNavigateProducts();
                      onCloseMobile();
                    } else {
                      handleLinkClick('products-section', 'All Products');
                    }
                  }}
                  className={`text-left py-1 cursor-pointer ${
                    isProducts
                      ? 'font-label text-label-md text-accent'
                      : 'font-body text-body-sm text-muted-text hover:text-on-dark-navy'
                  }`}
                >
                  All Products
                </button>
                <button
                  type="button"
                  aria-current={isCategories ? 'page' : undefined}
                  onClick={() => {
                    if (!isCategories && onNavigateCategories) {
                      onNavigateCategories();
                      onCloseMobile();
                    } else {
                      handleLinkClick('hierarchy-view-section', 'Categories');
                    }
                  }}
                  className={`text-left py-1 cursor-pointer ${
                    isCategories
                      ? 'font-label text-label-md text-accent'
                      : 'font-body text-body-sm text-muted-text hover:text-on-dark-navy'
                  }`}
                >
                  Categories
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isProducts && onNavigateProducts) {
                      onNavigateProducts();
                      onCloseMobile();
                    } else {
                      handleLinkClick('products-section', 'Variants');
                    }
                  }}
                  className="text-left font-body text-body-sm text-muted-text hover:text-on-dark-navy py-1 cursor-pointer"
                >
                  Variants
                </button>
              </div>
            )}
          </div>

          {/* Expandable Group: Inventory */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('inventory')}
              aria-expanded={openGroups.inventory}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isInventory
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                warehouse
              </span>
              {!isCollapsed && (
                <>
                  <span className="font-label text-label-md flex-1 text-left truncate">
                    Inventory
                  </span>
                  <span className="px-1 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
                    4
                  </span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {openGroups.inventory ? 'expand_less' : 'expand_more'}
                  </span>
                </>
              )}
            </button>
            {!isCollapsed && openGroups.inventory && (
              <div className="pl-8 py-1 flex flex-col gap-1">
                {(
                  [
                    { key: 'stock-levels', label: 'Stock Levels' },
                    { key: 'adjustments', label: 'Adjustments' },
                    { key: 'movements', label: 'Movements' },
                  ] as Array<{ key: InventoryTabKey; label: string }>
                ).map((sub) => {
                  const subActive = isInventory && activeInventoryTab === sub.key;
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      aria-current={subActive ? 'page' : undefined}
                      onClick={() => {
                        if (onNavigateInventory) {
                          onNavigateInventory(sub.key);
                          onCloseMobile();
                        } else {
                          handleLinkClick('inventory-alerts', sub.label);
                        }
                      }}
                      className={`text-left py-1 cursor-pointer ${
                        subActive
                          ? 'font-label text-label-md text-accent'
                          : 'font-body text-body-sm text-muted-text hover:text-on-dark-navy'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expandable Group: Orders */}
          <div>
            <button
              type="button"
              onClick={() => toggleGroup('orders')}
              aria-expanded={openGroups.orders}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isOrders
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                shopping_bag
              </span>
              {!isCollapsed && (
                <>
                  <span className="font-label text-label-md flex-1 text-left truncate">
                    Orders
                  </span>
                  <span className="px-1 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums">
                    18
                  </span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {openGroups.orders ? 'expand_less' : 'expand_more'}
                  </span>
                </>
              )}
            </button>
            {!isCollapsed && openGroups.orders && (
              <div className="pl-8 py-1 flex flex-col gap-1">
                {(
                  [
                    { key: 'all', label: 'All Orders' },
                    { key: 'Pending', label: 'Pending' },
                    { key: 'Processing', label: 'Processing' },
                    { key: 'Completed', label: 'Completed' },
                  ] as Array<{ key: 'all' | OrderWorkflowStatus; label: string }>
                ).map((sub) => {
                  const subActive = isOrders && activeOrderFilter === sub.key;
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      aria-current={subActive ? 'page' : undefined}
                      onClick={() => {
                        if (onNavigateOrders) {
                          onNavigateOrders(sub.key);
                          onCloseMobile();
                        } else {
                          handleLinkClick('recent-orders', sub.label);
                        }
                      }}
                      className={`text-left py-1 cursor-pointer ${
                        subActive
                          ? 'font-label text-label-md text-accent'
                          : 'font-body text-body-sm text-muted-text hover:text-on-dark-navy'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Customers */}
          <button
            type="button"
            aria-current={isCustomers ? 'page' : undefined}
            onClick={() => {
              if (!isCustomers && onNavigateCustomers) {
                onNavigateCustomers();
                onCloseMobile();
              } else {
                handleLinkClick('recent-orders', 'Customers');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isCustomers
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              group
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">Customers</span>
            )}
          </button>

          {/* Payments */}
          <button
            type="button"
            aria-current={isPayments ? 'page' : undefined}
            onClick={() => {
              if (!isPayments && onNavigatePayments) {
                onNavigatePayments();
                onCloseMobile();
              } else {
                handleLinkClick('recent-orders', 'Payments');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isPayments
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              payments
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">Payments</span>
            )}
          </button>

          {/* Shipping */}
          <button
            type="button"
            aria-current={isShipping ? 'page' : undefined}
            onClick={() => {
              if (!isShipping && onNavigateShipping) {
                onNavigateShipping();
                onCloseMobile();
              } else {
                handleLinkClick('recent-orders', 'Shipping');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isShipping
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              local_shipping
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">Shipping</span>
            )}
          </button>

          {/* Marketing */}
          <button
            type="button"
            aria-current={isMarketing ? 'page' : undefined}
            onClick={() => {
              if (!isMarketing && onNavigateMarketing) {
                onNavigateMarketing();
                onCloseMobile();
              } else {
                handleLinkClick('ai-insights', 'Marketing');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isMarketing
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              campaign
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">Marketing</span>
            )}
          </button>

          {/* AI Assistant */}
          <button
            type="button"
            aria-current={isAiAssistant ? 'page' : undefined}
            onClick={() => {
              if (!isAiAssistant && onNavigateAiAssistant) {
                onNavigateAiAssistant();
                onCloseMobile();
              } else {
                handleLinkClick('ai-insights', 'AI Assistant');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isAiAssistant
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-accent hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              auto_awesome
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">
                AI Assistant
              </span>
            )}
          </button>

          {/* Analytics & Reports */}
          <button
            type="button"
            aria-current={isAnalytics ? 'page' : undefined}
            onClick={() => {
              if (!isAnalytics && onNavigateAnalytics) {
                onNavigateAnalytics();
                onCloseMobile();
              } else {
                handleLinkClick('sales-overview', 'Analytics & Reports');
              }
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isAnalytics
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              monitoring
            </span>
            {!isCollapsed && (
              <span className="font-label text-label-md flex-1 text-left truncate">
                Analytics &amp; Reports
              </span>
            )}
          </button>

          {/* Notifications */}
          <button
            type="button"
            aria-current={isNotifications ? 'page' : undefined}
            onClick={() => {
              if (onNavigateNotifications) {
                onNavigateNotifications();
              } else {
                window.location.hash = 'notifications';
              }
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
              isNotifications
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
            }`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              notifications
            </span>
            {!isCollapsed && (
              <>
                <span className="font-label text-label-md flex-1 text-left truncate">
                  Notifications
                </span>
                {unreadNotificationsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                )}
              </>
            )}
          </button>

          {/* Settings Expandable Group */}
          <div className="pt-2 mt-1 border-t border-dark-navy flex flex-col gap-1">
            <button
              type="button"
              aria-expanded={openGroups.settings}
              onClick={() => {
                if (isCollapsed) {
                  if (onNavigateSettings) {
                    onNavigateSettings('general');
                  } else {
                    window.location.hash = 'settings';
                  }
                  onCloseMobile();
                } else {
                  toggleGroup('settings');
                }
              }}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded cursor-pointer ${
                isSettingsGroupActive
                  ? 'text-on-dark-navy bg-dark-navy'
                  : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                settings
              </span>
              {!isCollapsed && (
                <>
                  <span className="font-label text-label-md flex-1 text-left truncate">
                    Settings
                  </span>
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    {openGroups.settings ? 'expand_less' : 'expand_more'}
                  </span>
                </>
              )}
            </button>

            {!isCollapsed && openGroups.settings && (
              <div className="pl-7 flex flex-col gap-1">
                <button
                  type="button"
                  aria-current={isSettings ? 'page' : undefined}
                  onClick={() => {
                    if (onNavigateSettings) {
                      onNavigateSettings('general');
                    } else {
                      window.location.hash = 'settings';
                    }
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                    isSettings
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
                  }`}
                >
                  Workspace Profile
                </button>
                <button
                  type="button"
                  aria-current={isUsers ? 'page' : undefined}
                  onClick={() => {
                    if (onNavigateUsers) {
                      onNavigateUsers('members');
                    } else {
                      window.location.hash = 'users';
                    }
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                    isUsers
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
                  }`}
                >
                  Team &amp; Users
                </button>
                <button
                  type="button"
                  aria-current={isRoles ? 'page' : undefined}
                  onClick={() => {
                    if (onNavigateUsers) {
                      onNavigateUsers('roles');
                    } else {
                      window.location.hash = 'roles';
                    }
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                    isRoles
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-muted-text hover:text-on-dark-navy hover:bg-dark-navy'
                  }`}
                >
                  Roles &amp; Permissions
                </button>
              </div>
            )}
          </div>
        </nav>
      </aside>
    </>
  );
};
