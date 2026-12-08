/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { ActionModal } from './components/auth/ActionModal';
import { AiAssistantPage } from './components/ai-assistant/AiAssistantPage';
import { AnalyticsPage } from './components/analytics/AnalyticsPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { CategoriesPage } from './components/categories/CategoriesPage';
import { CustomersPage } from './components/customers/CustomersPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { InventoryPage } from './components/inventory/InventoryPage';
import { MarketingPage } from './components/marketing/MarketingPage';
import { NotificationsPage } from './components/notifications/NotificationsPage';
import { OrderDetailsPage } from './components/orders/OrderDetailsPage';
import { OrdersPage } from './components/orders/OrdersPage';
import { PaymentsPage } from './components/payments/PaymentsPage';
import { ProductEditorPage } from './components/products/ProductEditorPage';
import { ProductsPage } from './components/products/ProductsPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { ShippingPage } from './components/shipping/ShippingPage';
import { StoreManagementPage } from './components/stores/StoreManagementPage';
import { UserRoleManagementPage } from './components/users/UserRoleManagementPage';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/landing/HeroSection';
import { PlatformAndAISections } from './components/landing/PlatformAndAISections';
import { PricingFaqFooter } from './components/landing/PricingFaqFooter';
import { WorkflowBenefitsIntegrations } from './components/landing/WorkflowBenefitsIntegrations';
import { INITIAL_ORDERS_DATA } from './data/ordersData';
import { INITIAL_CATALOG_PRODUCTS } from './data/productsData';
import {
  INITIAL_NOTIFICATION_CHANNELS,
  INITIAL_NOTIFICATIONS,
} from './data/settingsNotificationsData';
import type {
  AppView,
  CatalogProduct,
  InventoryTabKey,
  ModalState,
  ModalType,
  NotificationChannelPreference,
  OrderRecord,
  OrderWorkflowStatus,
  RbacMainTab,
  SettingsTabKey,
  WorkspaceNotification,
  WorkspaceTabKey,
} from './types';

function getViewFromHash(hash: string): AppView {
  if (hash === '#signin') return 'login';
  if (hash === '#signup') return 'register';
  if (hash === '#forgot-password') return 'forgot-password';
  if (hash === '#dashboard') return 'dashboard';
  if (hash === '#stores') return 'stores';
  if (hash === '#products') return 'products';
  if (hash === '#product-editor') return 'product-editor';
  if (hash === '#categories') return 'categories';
  if (hash === '#inventory') return 'inventory';
  if (hash === '#orders') return 'orders';
  if (hash === '#order-details') return 'order-details';
  if (hash === '#customers') return 'customers';
  if (hash === '#payments') return 'payments';
  if (hash === '#shipping') return 'shipping';
  if (hash === '#marketing') return 'marketing';
  if (hash === '#ai-assistant') return 'ai-assistant';
  if (hash === '#analytics') return 'analytics';
  if (hash === '#notifications') return 'notifications';
  if (
    hash === '#settings' ||
    hash === '#store-settings' ||
    hash.startsWith('#settings-')
  ) {
    return 'settings';
  }
  if (hash === '#users' || hash === '#roles') return 'users';
  return 'landing';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => getViewFromHash(window.location.hash));
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTabKey>('overview');
  const [modalState, setModalState] = useState<ModalState>({ type: null });
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>(INITIAL_CATALOG_PRODUCTS);
  const [editingCatalogProduct, setEditingCatalogProduct] = useState<CatalogProduct | null>(null);
  const [inventoryInitialTab, setInventoryInitialTab] = useState<InventoryTabKey>('stock-levels');
  const [orderInitialFilter, setOrderInitialFilter] = useState<'all' | OrderWorkflowStatus>('all');
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS_DATA);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('ORD-88413');
  const [notifications, setNotifications] =
    useState<WorkspaceNotification[]>(INITIAL_NOTIFICATIONS);
  const [channelPrefs, setChannelPrefs] = useState<NotificationChannelPreference[]>(
    INITIAL_NOTIFICATION_CHANNELS,
  );
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTabKey>(() =>
    window.location.hash === '#store-settings' ? 'stores' : 'general',
  );
  const [usersInitialTab, setUsersInitialTab] = useState<RbacMainTab>(() =>
    window.location.hash === '#roles' ? 'roles' : 'members',
  );

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ??
    orders.find((o) => o.id === 'ORD-88413') ??
    orders[0];

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === '#store-settings') {
        setSettingsInitialTab('stores');
      } else if (window.location.hash === '#settings-notifications') {
        setSettingsInitialTab('notifications');
      } else if (window.location.hash === '#settings') {
        setSettingsInitialTab('general');
      } else if (window.location.hash === '#roles') {
        setUsersInitialTab('roles');
      } else if (window.location.hash === '#users') {
        setUsersInitialTab('members');
      }
      setView(getViewFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (view === 'login') {
      document.title = 'Sign In — MATJARIX | Velnix Solutions';
    } else if (view === 'register') {
      document.title = 'Create Account — MATJARIX | Velnix Solutions';
    } else if (view === 'forgot-password') {
      document.title = 'Forgot Password — MATJARIX | Velnix Solutions';
    } else if (view === 'dashboard') {
      document.title = 'Dashboard — MATJARIX | Velnix Solutions';
    } else if (view === 'stores') {
      document.title = 'Store Management — MATJARIX | Velnix Solutions';
    } else if (view === 'products') {
      document.title = 'Products — MATJARIX | Velnix Solutions';
    } else if (view === 'product-editor') {
      document.title = 'Add / Edit Product — MATJARIX | Velnix Solutions';
    } else if (view === 'categories') {
      document.title = 'Categories — MATJARIX | Velnix Solutions';
    } else if (view === 'inventory') {
      document.title = 'Inventory Management — MATJARIX | Velnix Solutions';
    } else if (view === 'orders') {
      document.title = 'Orders — MATJARIX | Velnix Solutions';
    } else if (view === 'order-details') {
      document.title = `Order #${selectedOrder.id} — MATJARIX | Velnix Solutions`;
    } else if (view === 'customers') {
      document.title = 'Customers — MATJARIX | Velnix Solutions';
    } else if (view === 'payments') {
      document.title = 'Payments — MATJARIX | Velnix Solutions';
    } else if (view === 'shipping') {
      document.title = 'Shipping & Fulfillment — MATJARIX | Velnix Solutions';
    } else if (view === 'marketing') {
      document.title = 'Marketing — MATJARIX | Velnix Solutions';
    } else if (view === 'ai-assistant') {
      document.title = 'AI Commerce Assistant — MATJARIX | Velnix Solutions';
    } else if (view === 'analytics') {
      document.title = 'Analytics & Reports — MATJARIX | Velnix Solutions';
    } else if (view === 'notifications') {
      document.title = 'Notification Center — MATJARIX | Velnix Solutions';
    } else if (view === 'settings') {
      document.title = 'Workspace Settings — MATJARIX | Velnix Solutions';
    } else if (view === 'users') {
      document.title = 'User & Role Management — MATJARIX | Velnix Solutions';
    } else {
      document.title = 'MATJARIX — AI-Powered Commerce Management Platform | Velnix Solutions';
    }
  }, [view, selectedOrder.id]);

  const navigateToLogin = () => {
    window.location.hash = 'signin';
    setView('login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToRegister = () => {
    window.location.hash = 'signup';
    setView('register');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToForgotPassword = () => {
    window.location.hash = 'forgot-password';
    setView('forgot-password');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToDashboard = () => {
    window.location.hash = 'dashboard';
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToStores = () => {
    window.location.hash = 'stores';
    setView('stores');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToProducts = () => {
    window.location.hash = 'products';
    setView('products');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToProductEditor = (product: CatalogProduct | null) => {
    setEditingCatalogProduct(product);
    window.location.hash = 'product-editor';
    setView('product-editor');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToCategories = () => {
    window.location.hash = 'categories';
    setView('categories');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToInventory = (tab: InventoryTabKey = 'stock-levels') => {
    setInventoryInitialTab(tab);
    window.location.hash = 'inventory';
    setView('inventory');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToOrders = (filter: 'all' | OrderWorkflowStatus = 'all') => {
    setOrderInitialFilter(filter);
    window.location.hash = 'orders';
    setView('orders');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToOrderDetails = (orderId = 'ORD-88413') => {
    setSelectedOrderId(orderId);
    window.location.hash = 'order-details';
    setView('order-details');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToCustomers = () => {
    window.location.hash = 'customers';
    setView('customers');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToPayments = () => {
    window.location.hash = 'payments';
    setView('payments');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToShipping = () => {
    window.location.hash = 'shipping';
    setView('shipping');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToMarketing = () => {
    window.location.hash = 'marketing';
    setView('marketing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToAiAssistant = () => {
    window.location.hash = 'ai-assistant';
    setView('ai-assistant');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToAnalytics = () => {
    window.location.hash = 'analytics';
    setView('analytics');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToNotifications = () => {
    window.location.hash = 'notifications';
    setView('notifications');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToSettings = (tab: SettingsTabKey = 'general') => {
    setSettingsInitialTab(tab);
    window.location.hash =
      tab === 'stores'
        ? 'store-settings'
        : tab === 'notifications'
          ? 'settings-notifications'
          : 'settings';
    setView('settings');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToUsers = (tab: RbacMainTab = 'members') => {
    setUsersInitialTab(tab);
    window.location.hash = tab === 'roles' ? 'roles' : 'users';
    setView('users');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateOrder = (updated: OrderRecord) => {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleDuplicateOrder = (source: OrderRecord): string => {
    const nextNum =
      Math.max(...orders.map((o) => Number(o.id.replace(/\D/g, '')) || 88400)) + 1;
    const newId = `ORD-${nextNum}`;
    const duplicate: OrderRecord = {
      ...source,
      id: newId,
      date: 'Mar 29, 2026 · Just now',
      ts: Date.now(),
      status: 'Pending',
      fulfillment: 'Unfulfilled',
      payment: 'Pending',
    };
    setOrders((prev) => [duplicate, ...prev]);
    return newId;
  };

  const handleSaveCatalogProduct = (
    productData: Omit<CatalogProduct, 'id' | 'updated'>,
    existingId?: string,
  ): CatalogProduct => {
    const formattedDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date());

    if (existingId) {
      let updatedProduct: CatalogProduct = {
        id: existingId,
        ...productData,
        updated: formattedDate,
      };
      setCatalogProducts((prev) =>
        prev.map((p) => {
          if (p.id === existingId) {
            updatedProduct = { ...p, ...productData, updated: formattedDate };
            return updatedProduct;
          }
          return p;
        }),
      );
      return updatedProduct;
    }

    const nextNum = 101 + catalogProducts.length;
    const newProduct: CatalogProduct = {
      id: `PRD-${nextNum}`,
      ...productData,
      updated: formattedDate,
    };
    setCatalogProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const navigateToLanding = () => {
    if (
      window.location.hash === '#signin' ||
      window.location.hash === '#signup' ||
      window.location.hash === '#forgot-password' ||
      window.location.hash === '#dashboard' ||
      window.location.hash === '#stores' ||
      window.location.hash === '#products' ||
      window.location.hash === '#product-editor' ||
      window.location.hash === '#categories' ||
      window.location.hash === '#inventory' ||
      window.location.hash === '#orders' ||
      window.location.hash === '#order-details' ||
      window.location.hash === '#customers' ||
      window.location.hash === '#payments' ||
      window.location.hash === '#shipping' ||
      window.location.hash === '#marketing' ||
      window.location.hash === '#ai-assistant' ||
      window.location.hash === '#analytics' ||
      window.location.hash === '#notifications' ||
      window.location.hash === '#settings' ||
      window.location.hash === '#store-settings' ||
      window.location.hash === '#users' ||
      window.location.hash === '#roles'
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openModal = (type: ModalType, planName?: string) => {
    setModalState({ type, plan: planName });
  };

  const closeModal = () => {
    setModalState({ type: null });
  };

  return (
    <>
      {view === 'login' ? (
        <LoginPage
          onBackToLanding={navigateToLanding}
          onSignedIn={navigateToDashboard}
          onNavigateRegister={navigateToRegister}
          onNavigateForgotPassword={navigateToForgotPassword}
        />
      ) : view === 'register' ? (
        <RegisterPage
          onBackToLanding={navigateToLanding}
          onNavigateLogin={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'forgot-password' ? (
        <ForgotPasswordPage
          onBackToLanding={navigateToLanding}
          onNavigateLogin={navigateToLogin}
        />
      ) : view === 'dashboard' ? (
        <DashboardPage
          onBackToLanding={navigateToLanding}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'stores' ? (
        <StoreManagementPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'products' ? (
        <ProductsPage
          products={catalogProducts}
          onUpdateProducts={setCatalogProducts}
          onOpenAddProduct={() => navigateToProductEditor(null)}
          onOpenEditProduct={(product) => navigateToProductEditor(product)}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'product-editor' ? (
        <ProductEditorPage
          initialProduct={editingCatalogProduct}
          onSaveProduct={handleSaveCatalogProduct}
          onBackToProducts={navigateToProducts}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'categories' ? (
        <CategoriesPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'inventory' ? (
        <InventoryPage
          initialTab={inventoryInitialTab}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'orders' ? (
        <OrdersPage
          orders={orders}
          onUpdateOrders={setOrders}
          initialStatusFilter={orderInitialFilter}
          onOpenOrderDetails={navigateToOrderDetails}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'order-details' ? (
        <OrderDetailsPage
          order={selectedOrder}
          onUpdateOrder={handleUpdateOrder}
          onDuplicateOrder={handleDuplicateOrder}
          onBackToOrders={navigateToOrders}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'customers' ? (
        <CustomersPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'payments' ? (
        <PaymentsPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onOpenOrderDetails={navigateToOrderDetails}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'shipping' ? (
        <ShippingPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onOpenOrderDetails={navigateToOrderDetails}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'marketing' ? (
        <MarketingPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'ai-assistant' ? (
        <AiAssistantPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAnalytics={navigateToAnalytics}
          onSaveProductDraft={(draft) => {
            const slug = draft.productName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '');
            handleSaveCatalogProduct({
              name: draft.productName,
              sku: `SKU-AI-${100 + catalogProducts.length}`,
              category: 'Accessories',
              price: 89,
              stock: 25,
              stockState: 'In Stock',
              status: 'Draft',
              icon: 'auto_awesome',
              description: draft.description,
              seoTitle: draft.seoTitle,
              seoSlug: slug,
            });
          }}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'analytics' ? (
        <AnalyticsPage
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'notifications' ? (
        <NotificationsPage
          notifications={notifications}
          onUpdateNotifications={setNotifications}
          channelPrefs={channelPrefs}
          onUpdateChannelPrefs={setChannelPrefs}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onNavigateSettings={(tab) => navigateToSettings(tab ?? 'general')}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'settings' ? (
        <SettingsPage
          initialTab={settingsInitialTab}
          unreadNotificationsCount={
            notifications.filter((n) => !n.archived && !n.read).length
          }
          channelPrefs={channelPrefs}
          onUpdateChannelPrefs={setChannelPrefs}
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onNavigateNotifications={navigateToNotifications}
          onNavigateUsers={navigateToUsers}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : view === 'users' ? (
        <UserRoleManagementPage
          initialTab={usersInitialTab}
          unreadNotificationsCount={
            notifications.filter((n) => !n.archived && !n.read).length
          }
          onBackToLanding={navigateToLanding}
          onNavigateDashboard={navigateToDashboard}
          onNavigateStores={navigateToStores}
          onNavigateProducts={navigateToProducts}
          onNavigateCategories={navigateToCategories}
          onNavigateInventory={navigateToInventory}
          onNavigateOrders={navigateToOrders}
          onNavigateCustomers={navigateToCustomers}
          onNavigatePayments={navigateToPayments}
          onNavigateShipping={navigateToShipping}
          onNavigateMarketing={navigateToMarketing}
          onNavigateAiAssistant={navigateToAiAssistant}
          onNavigateAnalytics={navigateToAnalytics}
          onNavigateNotifications={navigateToNotifications}
          onNavigateSettings={navigateToSettings}
          onSignOut={navigateToLogin}
          onOpenModal={openModal}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-background text-on-background">
          <Navbar onOpenModal={openModal} onNavigateLogin={navigateToLogin} />

          <main id="top" className="flex-1">
            <HeroSection activeTab={workspaceTab} onChangeTab={setWorkspaceTab} />
            <PlatformAndAISections onSelectWorkspaceTab={setWorkspaceTab} />
            <WorkflowBenefitsIntegrations />
            <PricingFaqFooter onOpenModal={openModal} />
          </main>
        </div>
      )}

      <ActionModal
        modalType={modalState.type}
        selectedPlan={modalState.plan}
        onClose={closeModal}
      />
    </>
  );
}
