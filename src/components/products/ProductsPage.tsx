import React, { useMemo, useState } from 'react';
import { PRODUCT_CATEGORIES } from '../../data/productsData';
import type {
  AiAssistTask,
  CatalogProduct,
  DashboardStoreId,
  DashboardViewState,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  ProductDisplayMode,
  ProductSortBy,
  ProductStatus,
  ProductStockState,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { ConfirmStoreActionModal } from '../stores/ConfirmStoreActionModal';
import { AiProductAssistModal } from './AiProductAssistModal';

interface ProductsPageProps {
  products: CatalogProduct[];
  onUpdateProducts: React.Dispatch<React.SetStateAction<CatalogProduct[]>>;
  onOpenAddProduct: () => void;
  onOpenEditProduct: (product: CatalogProduct) => void;
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments?: () => void;
  onNavigateShipping?: () => void;
  onNavigateMarketing?: () => void;
  onNavigateAiAssistant?: () => void;
  onNavigateAnalytics?: () => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

const getStatusBadge = (status: ProductStatus) => {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
        <span>Active</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-secondary-text" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

const getStockBadge = (product: CatalogProduct) => {
  if (product.stockState === 'Out of Stock') {
    return (
      <span className="inline-flex items-center gap-1 font-label text-label-sm text-error whitespace-nowrap tabular-nums">
        0 · Out of Stock
      </span>
    );
  }
  if (product.stockState === 'Low Stock') {
    return (
      <span className="inline-flex items-center gap-1 font-label text-label-sm text-warning whitespace-nowrap tabular-nums">
        {product.stock} · Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-label text-label-sm text-success whitespace-nowrap tabular-nums">
      {product.stock} · In Stock
    </span>
  );
};

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  onUpdateProducts,
  onOpenAddProduct,
  onOpenEditProduct,
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateShipping,
  onNavigateMarketing,
  onNavigateAiAssistant,
  onNavigateAnalytics,
  onSignOut,
  onOpenModal,
}) => {
  const [viewState, setViewState] = useState<DashboardViewState>('live');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | ProductStockState>('all');
  const [sortBy, setSortBy] = useState<ProductSortBy>('newest');
  const [displayMode, setDisplayMode] = useState<ProductDisplayMode>('table');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [aiProduct, setAiProduct] = useState<CatalogProduct | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const kpis = useMemo(() => {
    return {
      total: products.length,
      active: products.filter((p) => p.status === 'Active').length,
      draft: products.filter((p) => p.status === 'Draft').length,
      lowStock: products.filter(
        (p) => p.stockState === 'Low Stock' || p.stockState === 'Out of Stock',
      ).length,
    };
  }, [products]);

  const combinedSearch = (productSearch || globalSearch).trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const matchQuery =
        !combinedSearch ||
        p.name.toLowerCase().includes(combinedSearch) ||
        p.sku.toLowerCase().includes(combinedSearch) ||
        p.id.toLowerCase().includes(combinedSearch);
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchStock = stockFilter === 'all' || p.stockState === stockFilter;
      return matchQuery && matchStatus && matchCategory && matchStock;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, combinedSearch, statusFilter, categoryFilter, stockFilter, sortBy]);

  const allFilteredSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.has(p.id));

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredProducts.map((p) => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleSelectRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const resetAllFilters = () => {
    setGlobalSearch('');
    setProductSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setStockFilter('all');
    setSortBy('newest');
  };

  const handleBulkAction = (action: 'activate' | 'archive' | 'export' | 'delete') => {
    const count = selectedIds.size;
    if (count === 0) return;

    if (action === 'activate') {
      onUpdateProducts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, status: 'Active' } : p)),
      );
      setSelectedIds(new Set());
      showToast(`${count} product(s) activated.`);
    } else if (action === 'archive') {
      onUpdateProducts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, status: 'Archived' } : p)),
      );
      setSelectedIds(new Set());
      showToast(`${count} product(s) archived.`);
    } else if (action === 'export') {
      showToast(`Prepared export for ${count} selected product(s).`);
    } else if (action === 'delete') {
      setConfirmDeleteOpen(true);
    }
  };

  const handleConfirmBulkDelete = () => {
    const count = selectedIds.size;
    onUpdateProducts((prev) => prev.filter((p) => !selectedIds.has(p.id)));
    setSelectedIds(new Set());
    setConfirmDeleteOpen(false);
    showToast(`${count} product(s) deleted.`);
  };

  const handleOpenCreateModal = () => {
    onOpenAddProduct();
  };

  const handleOpenEditModal = (product: CatalogProduct) => {
    onOpenEditProduct(product);
  };

  const handleApplyAiSuggestion = (
    product: CatalogProduct,
    _task: AiAssistTask,
    suggestionText: string,
  ) => {
    if (suggestionText) {
      onUpdateProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, description: suggestionText } : p)),
      );
    }
    setAiProduct(null);
    showToast(`AI suggestion saved for ${product.name}.`);
  };

  const handleNavigateSection = (sectionId: string, label: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showToast(`Viewing ${label}.`);
  };

  const handleManageCategories = () => {
    onNavigateCategories();
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="products"
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={handleNavigateSection}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <DashboardTopbar
          contextMode="products"
          searchQuery={globalSearch}
          onSearchChange={(val) => setGlobalSearch(val)}
          selectedStore={selectedStore}
          onStoreChange={(store) => {
            setSelectedStore(store);
            const labelMap: Record<DashboardStoreId, string> = {
              all: 'All Stores (4)',
              northside: 'Northside Flagship',
              gcc: 'GCC Online Store',
              eu: 'EU Direct',
            };
            showToast(`Catalog scoped to ${labelMap[store]}.`);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        {/* Main Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Toast Notification */}
          {toastMessage && (
            <div
              id="product-toast"
              role="status"
              aria-live="polite"
              className="flex rounded-md p-4 border border-primary bg-accent text-on-accent items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span id="product-toast-text" className="font-label text-label-md">
                  {toastMessage}
                </span>
              </div>
              <button
                id="dismiss-toast-btn"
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

          {/* Main Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-md text-dark-navy">Products</h1>
              <p className="font-body text-body-md text-slate-warm">
                Manage your product catalog, update product information, monitor availability, and
                organize your store inventory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* State Switcher (Live / Loading / Empty) */}
              <div
                className="inline-flex rounded border border-border bg-surface p-0.5"
                role="group"
                aria-label="Product catalog state preview"
              >
                {(['live', 'loading', 'empty'] as DashboardViewState[]).map((stateKey) => {
                  const isActive = viewState === stateKey;
                  const label =
                    stateKey === 'live' ? 'Live' : stateKey === 'loading' ? 'Loading' : 'Empty';
                  return (
                    <button
                      key={stateKey}
                      type="button"
                      onClick={() => setViewState(stateKey)}
                      className={`px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                        isActive
                          ? 'bg-dark-navy text-on-dark-navy'
                          : 'text-secondary-text hover:text-on-surface'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleManageCategories}
                className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                Manage Categories
              </button>

              <button
                id="export-products-btn"
                type="button"
                onClick={() =>
                  showToast(`Catalog export prepared for ${filteredProducts.length} products.`)
                }
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Export</span>
              </button>

              <button
                id="add-product-btn"
                type="button"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-lg">Add Product</span>
              </button>
            </div>
          </section>

          {/* LOADING STATE SKELETON */}
          {viewState === 'loading' && (
            <section
              id="products-skeleton-state"
              className="flex flex-col gap-6"
              aria-label="Loading products"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-surface border border-border rounded-md p-6 h-28 animate-skeleton" />
                <div className="bg-surface border border-border rounded-md p-6 h-28 animate-skeleton" />
                <div className="bg-surface border border-border rounded-md p-6 h-28 animate-skeleton" />
                <div className="bg-surface border border-border rounded-md p-6 h-28 animate-skeleton" />
              </div>
              <div className="bg-surface border border-border rounded-md p-6 h-72 animate-skeleton" />
            </section>
          )}

          {/* EMPTY CATALOG STATE */}
          {viewState === 'empty' && (
            <section
              id="products-empty-state"
              className="bg-surface border border-border rounded-md p-12 flex flex-col items-center justify-center text-center gap-4"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  inventory_2
                </span>
              </div>
              <div className="max-w-md flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-dark-navy">No Products Yet</h2>
                <p className="font-body text-body-md text-secondary-text">
                  Your product catalog is empty. Add your first product to start building your
                  store.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-2 px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                <span>Add Your First Product</span>
              </button>
            </section>
          )}

          {/* LIVE PRODUCT CATALOG CONTENT */}
          {viewState === 'live' && (
            <div id="products-live-content" className="flex flex-col gap-6">
              {/* Product Overview KPI Cards */}
              <section
                aria-label="Product Overview Metrics"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
              >
                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Total Products
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        inventory_2
                      </span>
                    </span>
                  </div>
                  <div
                    id="kpi-total-products"
                    className="font-headline text-headline-md text-dark-navy tabular-nums"
                  >
                    {kpis.total}
                  </div>
                  <span className="font-body text-body-sm text-secondary-text">
                    All catalog products
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Active Products
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-success-container text-on-success-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        check_circle
                      </span>
                    </span>
                  </div>
                  <div
                    id="kpi-active-products"
                    className="font-headline text-headline-md text-dark-navy tabular-nums"
                  >
                    {kpis.active}
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                    <span>Available for sale</span>
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Draft Products
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-subtle text-on-surface">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        edit_note
                      </span>
                    </span>
                  </div>
                  <div
                    id="kpi-draft-products"
                    className="font-headline text-headline-md text-dark-navy tabular-nums"
                  >
                    {kpis.draft}
                  </div>
                  <span className="font-body text-body-sm text-secondary-text">
                    Saved, not published
                  </span>
                </article>

                <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-secondary-text">
                      Low Stock Products
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-warning-container text-on-warning-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        warning
                      </span>
                    </span>
                  </div>
                  <div
                    id="kpi-lowstock-products"
                    className="font-headline text-headline-md text-dark-navy tabular-nums"
                  >
                    {kpis.lowStock}
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-warning">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                    <span>Approaching threshold</span>
                  </span>
                </article>
              </section>

              {/* Product Listing Toolbar & Views */}
              <section
                id="products-section"
                aria-label="Product Catalog"
                className="flex flex-col gap-4"
              >
                <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                    {/* Search */}
                    <div className="relative flex-1 min-w-0">
                      <span
                        className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      >
                        search
                      </span>
                      <input
                        id="product-search-input"
                        type="search"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        aria-label="Search products by name, SKU, or product ID"
                        placeholder="Search products by name, SKU, or product ID..."
                        className="w-full pl-10 pr-4 py-1 rounded border border-border bg-background text-on-surface placeholder:text-slate-warm font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Filters, Sort & View Toggle */}
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        id="filter-status"
                        aria-label="Filter by product status"
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value as 'all' | ProductStatus)
                        }
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Archived">Archived</option>
                      </select>

                      <select
                        id="filter-category"
                        aria-label="Filter by category"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Categories</option>
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <select
                        id="filter-stock"
                        aria-label="Filter by stock availability"
                        value={stockFilter}
                        onChange={(e) =>
                          setStockFilter(e.target.value as 'all' | ProductStockState)
                        }
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Stock</option>
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>

                      <select
                        id="sort-products"
                        aria-label="Sort products"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as ProductSortBy)}
                        className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="newest">Sort: Newest First</option>
                        <option value="name">Sort: Product Name</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                      </select>

                      <button
                        id="reset-filters-btn"
                        type="button"
                        onClick={resetAllFilters}
                        className="px-2 py-1 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                      >
                        Reset
                      </button>

                      {/* Table / Grid Toggle */}
                      <div
                        className="inline-flex rounded border border-border bg-background p-0.5"
                        role="group"
                        aria-label="Product display mode"
                      >
                        <button
                          id="view-table-btn"
                          type="button"
                          onClick={() => setDisplayMode('table')}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                            displayMode === 'table'
                              ? 'bg-primary text-on-primary'
                              : 'text-slate-warm hover:text-on-surface'
                          }`}
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            table_rows
                          </span>
                          <span>Table</span>
                        </button>
                        <button
                          id="view-grid-btn"
                          type="button"
                          onClick={() => setDisplayMode('grid')}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                            displayMode === 'grid'
                              ? 'bg-primary text-on-primary'
                              : 'text-slate-warm hover:text-on-surface'
                          }`}
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            grid_view
                          </span>
                          <span>Grid</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Contextual Bulk Action Toolbar */}
                  {selectedIds.size > 0 && (
                    <div
                      id="bulk-action-bar"
                      className="flex rounded border border-primary bg-accent-subtle px-4 py-2 flex-wrap items-center justify-between gap-2"
                    >
                      <span
                        id="bulk-selected-count"
                        className="font-label text-label-md text-dark-navy tabular-nums"
                      >
                        {selectedIds.size} selected
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleBulkAction('activate')}
                          className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Activate
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('archive')}
                          className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Archive
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('export')}
                          className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Export Selected
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('delete')}
                          className="px-2 py-1 rounded bg-error text-on-error hover:opacity-90 font-label text-label-sm cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search / Filter Empty State */}
                {filteredProducts.length === 0 ? (
                  <div
                    id="products-filter-empty"
                    className="bg-surface border border-border rounded-md p-8 flex flex-col items-center justify-center text-center gap-2"
                  >
                    <span
                      className="material-symbols-outlined text-headline-sm text-secondary-text"
                      aria-hidden="true"
                    >
                      search_off
                    </span>
                    <p id="filter-empty-message" className="font-title text-title-md text-dark-navy">
                      {combinedSearch
                        ? 'No products match your search.'
                        : 'No products match the selected filters.'}
                    </p>
                    <button
                      id="empty-reset-filters-btn"
                      type="button"
                      onClick={resetAllFilters}
                      className="px-4 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : displayMode === 'table' ? (
                  /* Product Data Table */
                  <div
                    id="product-table-view"
                    className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
                  >
                    <div className="w-full overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-subtle border-b border-border">
                          <tr>
                            <th scope="col" className="px-2 py-2 w-10">
                              <input
                                id="select-all-checkbox"
                                type="checkbox"
                                checked={allFilteredSelected}
                                onChange={(e) => toggleSelectAll(e.target.checked)}
                                aria-label="Select all products"
                                className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                              />
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Product
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Category
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                            >
                              Price
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Stock
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Status
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                            >
                              Updated
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                            >
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody id="products-tbody" className="divide-y divide-border">
                          {filteredProducts.map((product) => (
                            <tr
                              key={product.id}
                              className="hover:bg-surface-subtle transition-colors duration-state-change"
                            >
                              <td className="px-2 py-2">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.has(product.id)}
                                  onChange={(e) => toggleSelectRow(product.id, e.target.checked)}
                                  aria-label={`Select ${product.name}`}
                                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                                />
                              </td>
                              <td className="px-2 py-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-background border border-border text-dark-navy shrink-0">
                                    <span
                                      className="material-symbols-outlined text-title-md"
                                      aria-hidden="true"
                                    >
                                      {product.icon}
                                    </span>
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-label text-label-md text-dark-navy truncate">
                                      {product.name}
                                    </p>
                                    <p className="font-mono text-mono-sm text-secondary-text">
                                      {product.sku}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-on-surface">
                                {product.category}
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap text-right font-label text-label-md text-dark-navy tabular-nums">
                                ${product.price.toFixed(2)}
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap">
                                {getStockBadge(product)}
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap">
                                {getStatusBadge(product.status)}
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-secondary-text tabular-nums">
                                {product.updated}
                              </td>
                              <td className="px-2 py-2 whitespace-nowrap text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => setAiProduct(product)}
                                    title="AI Product Assistance"
                                    className="px-1.5 py-1 rounded bg-accent text-on-accent hover:opacity-90 font-label text-label-sm cursor-pointer"
                                  >
                                    AI
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditModal(product)}
                                    className="px-2 py-1 rounded border border-border text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Footer */}
                    <div className="px-4 py-2 border-t border-border bg-surface flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <span
                        id="pagination-info"
                        className="font-body text-body-sm text-secondary-text tabular-nums"
                      >
                        Showing 1–{filteredProducts.length} of {filteredProducts.length} products
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled
                          className="px-2 py-1 rounded border border-border bg-background text-slate-warm font-label text-label-sm cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <span className="px-2 py-1 rounded bg-primary text-on-primary font-label text-label-sm tabular-nums">
                          1
                        </span>
                        <button
                          type="button"
                          disabled
                          className="px-2 py-1 rounded border border-border bg-background text-slate-warm font-label text-label-sm cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Product Grid View */
                  <div
                    id="product-grid-view"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  >
                    {filteredProducts.map((product) => (
                      <article
                        key={product.id}
                        className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-background border border-border text-dark-navy shrink-0">
                              <span
                                className="material-symbols-outlined text-title-lg"
                                aria-hidden="true"
                              >
                                {product.icon}
                              </span>
                            </span>
                            {getStatusBadge(product.status)}
                          </div>
                          <div>
                            <h3 className="font-title text-title-md text-dark-navy truncate">
                              {product.name}
                            </h3>
                            <p className="font-mono text-mono-sm text-secondary-text">
                              {product.sku} · {product.category}
                            </p>
                          </div>
                          <div className="flex items-center justify-between border-t border-border pt-2">
                            <span className="font-headline text-title-lg text-dark-navy tabular-nums">
                              ${product.price.toFixed(2)}
                            </span>
                            {getStockBadge(product)}
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-border">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(product)}
                            className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
                          >
                            Edit Product
                          </button>
                          <button
                            type="button"
                            onClick={() => setAiProduct(product)}
                            className="px-2 py-1 rounded bg-accent text-on-accent font-label text-label-sm cursor-pointer"
                          >
                            AI Assist
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      {/* AI Product Assistance Modal */}
      <AiProductAssistModal
        product={aiProduct}
        onClose={() => setAiProduct(null)}
        onApply={handleApplyAiSuggestion}
      />

      {/* Confirmation Dialog for Bulk Delete */}
      <ConfirmStoreActionModal
        isOpen={confirmDeleteOpen}
        title="Delete Selected Products"
        message={`Deleting ${selectedIds.size} selected product(s) will permanently remove them from your catalog and cannot be undone.`}
        confirmLabel="Confirm"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
};
