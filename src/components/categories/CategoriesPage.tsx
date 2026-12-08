import React, { useEffect, useMemo, useState } from 'react';
import { INITIAL_CATALOG_CATEGORIES } from '../../data/categoriesData';
import type {
  CatalogCategory,
  CategorySortBy,
  CategoryStatus,
  CategoryViewMode,
  CategoryVisibility,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { CategoryDetailDrawer } from './CategoryDetailDrawer';
import { CategoryFormDrawer, type CategoryFormState } from './CategoryFormDrawer';
import { DeleteCategoryModal } from './DeleteCategoryModal';

interface CategoriesPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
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

const renderStatusBadge = (status: CategoryStatus) => {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        Active
      </span>
    );
  }
  if (status === 'Draft') {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
      Inactive
    </span>
  );
};

const renderVisibilityBadge = (visibility: CategoryVisibility) => {
  if (visibility === 'Visible') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          visibility
        </span>
        Visible
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        visibility_off
      </span>
      Hidden
    </span>
  );
};

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');

  const [categories, setCategories] = useState<CatalogCategory[]>(INITIAL_CATALOG_CATEGORIES);
  const [uncategorizedCount, setUncategorizedCount] = useState(7);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['cat-1', 'cat-5']));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [viewMode, setViewMode] = useState<CategoryViewMode>('hierarchy');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CategoryStatus>('all');
  const [parentFilter, setParentFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'parent' | 'subcategory'>('all');
  const [sortBy, setSortBy] = useState<CategorySortBy>('name');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [detailCategory, setDetailCategory] = useState<CatalogCategory | null>(null);
  const [formState, setFormState] = useState<CategoryFormState | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);

  const [rowMenuState, setRowMenuState] = useState<{
    categoryId: string;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!rowMenuState) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#row-actions-menu') && !target.closest('[data-open-menu]')) {
        setRowMenuState(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRowMenuState(null);
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [rowMenuState]);

  const showToast = (msg: string) => setToastMessage(msg);

  const getParentName = (parentId: string | null) => {
    if (!parentId) return 'Root Category';
    return categories.find((c) => c.id === parentId)?.name ?? 'Root Category';
  };

  const rootCategories = useMemo(
    () => categories.filter((c) => c.parentId === null),
    [categories],
  );

  const kpis = useMemo(
    () => ({
      total: categories.length,
      active: categories.filter((c) => c.status === 'Active').length,
      subcategories: categories.filter((c) => c.parentId !== null).length,
      uncategorized: uncategorizedCount,
    }),
    [categories, uncategorizedCount],
  );

  const combinedSearch = (searchQuery || globalSearch).trim().toLowerCase();
  const isSearchingOrFiltering =
    combinedSearch !== '' ||
    statusFilter !== 'all' ||
    parentFilter !== 'all' ||
    typeFilter !== 'all';

  const filteredCategories = useMemo(() => {
    const list = categories.filter((c) => {
      if (
        combinedSearch &&
        !c.name.toLowerCase().includes(combinedSearch) &&
        !c.description.toLowerCase().includes(combinedSearch)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (parentFilter === 'root' && c.parentId !== null) return false;
      if (
        parentFilter !== 'all' &&
        parentFilter !== 'root' &&
        c.parentId !== parentFilter &&
        c.id !== parentFilter
      ) {
        return false;
      }
      if (typeFilter === 'parent' && c.parentId !== null) return false;
      if (typeFilter === 'subcategory' && c.parentId === null) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'newest') return b.updatedTs - a.updatedTs;
      if (sortBy === 'oldest') return a.updatedTs - b.updatedTs;
      if (sortBy === 'products') return b.products - a.products;
      return 0;
    });
  }, [categories, combinedSearch, statusFilter, parentFilter, typeFilter, sortBy]);

  const hierarchyRows = useMemo(() => {
    const filteredIds = new Set(filteredCategories.map((c) => c.id));
    const rootsToShow = categories.filter(
      (c) =>
        !c.parentId &&
        (filteredIds.has(c.id) ||
          categories.some((ch) => ch.parentId === c.id && filteredIds.has(ch.id))),
    );

    rootsToShow.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'newest') return b.updatedTs - a.updatedTs;
      if (sortBy === 'oldest') return a.updatedTs - b.updatedTs;
      if (sortBy === 'products') return b.products - a.products;
      return 0;
    });

    return rootsToShow.map((root) => {
      const children = categories.filter(
        (ch) =>
          ch.parentId === root.id &&
          (!isSearchingOrFiltering || filteredIds.has(ch.id) || filteredIds.has(root.id)),
      );
      const totalChildCount = categories.filter((ch) => ch.parentId === root.id).length;
      const expanded = isSearchingOrFiltering || expandedIds.has(root.id);
      return { root, children, totalChildCount, expanded };
    });
  }, [categories, filteredCategories, sortBy, isSearchingOrFiltering, expandedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * pageSize;
  const paginatedCategories = filteredCategories.slice(pageStart, pageStart + pageSize);

  const allFilteredSelected =
    filteredCategories.length > 0 && filteredCategories.every((c) => selectedIds.has(c.id));

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredCategories.map((c) => c.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setGlobalSearch('');
    setStatusFilter('all');
    setParentFilter('all');
    setTypeFilter('all');
    setSortBy('name');
    setCurrentPage(1);
  };

  const handleOpenRowMenu = (e: React.MouseEvent<HTMLButtonElement>, catId: string) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setRowMenuState({
      categoryId: catId,
      top: Math.min(window.innerHeight - 260, rect.bottom + 6),
      left: Math.max(12, rect.right - 192),
    });
  };

  const handleSaveCategory = (
    payload: Omit<CatalogCategory, 'id' | 'products' | 'updated' | 'updatedTs'>,
    existingId?: string,
    asDraft?: boolean,
  ) => {
    const formattedDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());

    if (existingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === existingId
            ? {
                ...c,
                ...payload,
                updated: formattedDate,
                updatedTs: Date.now(),
              }
            : c,
        ),
      );
      showToast(`Updated category "${payload.name}".`);
    } else {
      const newCat: CatalogCategory = {
        id: `cat-${Date.now()}`,
        products: 0,
        updated: formattedDate,
        updatedTs: Date.now(),
        ...payload,
      };
      setCategories((prev) => [newCat, ...prev]);
      if (newCat.parentId) {
        setExpandedIds((prev) => new Set(prev).add(newCat.parentId!));
      }
      showToast(`Created ${asDraft ? 'draft ' : ''}category "${payload.name}".`);
    }
    setFormState(null);
  };

  const handleConfirmDelete = (reassignTargetId: string) => {
    const prodSum = categories
      .filter((c) => pendingDeleteIds.includes(c.id))
      .reduce((sum, c) => sum + c.products, 0);

    if (reassignTargetId === 'uncategorized') {
      setUncategorizedCount((prev) => prev + prodSum);
    } else {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === reassignTargetId ? { ...c, products: c.products + prodSum } : c,
        ),
      );
    }

    setCategories((prev) =>
      prev.filter(
        (c) =>
          !pendingDeleteIds.includes(c.id) &&
          !(c.parentId && pendingDeleteIds.includes(c.parentId)),
      ),
    );
    setSelectedIds((prev) => {
      const next = new Set(prev);
      pendingDeleteIds.forEach((id) => next.delete(id));
      return next;
    });
    setPendingDeleteIds([]);
    showToast('Selected categories deleted and products safely reassigned.');
  };

  const handleBulkAction = (
    action: 'activate' | 'deactivate' | 'visibility' | 'archive' | 'delete',
  ) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    if (action === 'delete') {
      setPendingDeleteIds(ids);
      return;
    }

    setCategories((prev) =>
      prev.map((c) => {
        if (!selectedIds.has(c.id)) return c;
        if (action === 'activate') return { ...c, status: 'Active' };
        if (action === 'deactivate') return { ...c, status: 'Inactive' };
        if (action === 'visibility') {
          return { ...c, visibility: c.visibility === 'Visible' ? 'Hidden' : 'Visible' };
        }
        return { ...c, status: 'Inactive', visibility: 'Hidden' };
      }),
    );
    showToast(
      `Updated ${ids.length} selected ${ids.length === 1 ? 'category' : 'categories'}.`,
    );
  };

  const activeMenuCategory = rowMenuState
    ? categories.find((c) => c.id === rowMenuState.categoryId) ?? null
    : null;

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="categories"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={(_id, label) => showToast(`Viewing ${label}.`)}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          contextMode="products"
          searchQuery={globalSearch}
          onSearchChange={(val) => {
            setGlobalSearch(val);
            setCurrentPage(1);
          }}
          selectedStore={selectedStore}
          onStoreChange={(store) => {
            setSelectedStore(store);
            showToast(`Category display scoped to ${store}.`);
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
              id="category-toast"
              role="status"
              aria-live="polite"
              className="flex rounded-md p-4 border border-primary bg-accent text-on-accent items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <p id="category-toast-text" className="font-label text-label-md">
                  {toastMessage}
                </p>
              </div>
              <button
                id="category-toast-close"
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="text-on-accent hover:text-dark-navy cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Main Page Header */}
          <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 font-label text-label-sm text-slate-warm"
              >
                <button
                  type="button"
                  onClick={onNavigateProducts}
                  className="hover:text-primary cursor-pointer"
                >
                  Products
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-on-background">Categories</span>
              </nav>
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-navy text-balance">
                Categories
              </h1>
              <p className="font-body text-body-sm sm:text-body-md text-slate-warm text-pretty">
                Organize your product catalog with structured categories and subcategories to make
                products easier to manage and discover.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="manage-display-btn"
                type="button"
                onClick={() =>
                  showToast(
                    'Storefront category display order is synced with your active hierarchy.',
                  )
                }
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  tune
                </span>
                <span>Manage Category Display</span>
              </button>
              <button
                id="add-category-btn"
                type="button"
                onClick={() => setFormState({ mode: 'add' })}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg whitespace-nowrap cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Add Category</span>
              </button>
            </div>
          </section>

          {/* Category Overview KPI Cards */}
          <section
            aria-label="Category overview metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
          >
            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Total Categories
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-background text-dark-navy shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    category
                  </span>
                </span>
              </div>
              <div>
                <p id="kpi-total" className="font-headline text-headline-sm text-dark-navy tabular-nums">
                  {kpis.total}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  All registered categories
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Active Categories
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                  Active
                </span>
              </div>
              <div>
                <p
                  id="kpi-active"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.active}
                </p>
                <p className="font-body text-body-sm text-secondary-text">
                  Live across storefront navigation
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Subcategories
                </span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    account_tree
                  </span>
                </span>
              </div>
              <div>
                <p
                  id="kpi-subcategories"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.subcategories}
                </p>
                <p className="font-body text-body-sm text-secondary-text">Nested categories</p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-md p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-secondary-text truncate">
                  Uncategorized Products
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                  Review
                </span>
              </div>
              <div>
                <p
                  id="kpi-uncategorized"
                  className="font-headline text-headline-sm text-dark-navy tabular-nums"
                >
                  {kpis.uncategorized}
                </p>
                <button
                  type="button"
                  onClick={onNavigateProducts}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                >
                  <span>Assign in Product Listing</span>
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Category Management Toolbar */}
          <section className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col gap-4">
              {/* Row 1: Search Input + View Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="relative flex-1 min-w-0">
                  <span
                    className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    id="category-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Search categories by name or description"
                    placeholder="Search categories by name or description"
                    className="w-full pl-10 pr-10 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                  {searchQuery.trim() !== '' && (
                    <button
                      id="clear-search-btn"
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCurrentPage(1);
                      }}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-text hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                </div>

                {/* View Toggle */}
                <div
                  role="group"
                  aria-label="Category view mode"
                  className="inline-flex items-center self-start sm:self-auto p-1 rounded border border-border bg-background shrink-0"
                >
                  <button
                    id="view-hierarchy-btn"
                    type="button"
                    aria-pressed={viewMode === 'hierarchy'}
                    onClick={() => setViewMode('hierarchy')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm whitespace-nowrap cursor-pointer ${
                      viewMode === 'hierarchy'
                        ? 'bg-dark-navy text-on-dark-navy'
                        : 'text-slate-warm hover:text-on-background'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      account_tree
                    </span>
                    <span>Hierarchy</span>
                  </button>
                  <button
                    id="view-table-btn"
                    type="button"
                    aria-pressed={viewMode === 'table'}
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded font-label text-label-sm whitespace-nowrap cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-dark-navy text-on-dark-navy'
                        : 'text-slate-warm hover:text-on-background'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      table_rows
                    </span>
                    <span>Table</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Filters, Sort, Clear */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  id="filter-status"
                  aria-label="Filter by category status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'all' | CategoryStatus);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </select>

                <select
                  id="filter-parent"
                  aria-label="Filter by parent category"
                  value={parentFilter}
                  onChange={(e) => {
                    setParentFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Parents</option>
                  <option value="root">Root Categories Only</option>
                  {rootCategories.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>

                <select
                  id="filter-type"
                  aria-label="Filter by category type"
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as 'all' | 'parent' | 'subcategory');
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="all">All Types</option>
                  <option value="parent">Parent Category</option>
                  <option value="subcategory">Subcategory</option>
                </select>

                <select
                  id="sort-categories"
                  aria-label="Sort categories"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as CategorySortBy);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="name">Sort: Category Name</option>
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="products">Sort: Most Products</option>
                </select>

                <button
                  id="clear-filters-btn"
                  type="button"
                  onClick={clearAllFilters}
                  className="px-2 py-2 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Contextual Bulk Action Toolbar */}
            {selectedIds.size > 0 && (
              <div
                id="bulk-action-bar"
                className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border"
              >
                <div className="flex items-center gap-2">
                  <span
                    id="bulk-selected-count"
                    className="px-2 py-1 rounded bg-accent text-on-accent font-label text-label-sm tabular-nums"
                  >
                    {selectedIds.size} {selectedIds.size === 1 ? 'category' : 'categories'} selected
                  </span>
                  <button
                    id="bulk-clear-btn"
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="font-label text-label-sm text-secondary-text hover:text-on-surface cursor-pointer"
                  >
                    Clear selection
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleBulkAction('activate')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Activate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('deactivate')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Deactivate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('visibility')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Toggle Visibility
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('archive')}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction('delete')}
                    className="px-2 py-1 rounded border border-error bg-error-container text-on-error-container hover:bg-error hover:text-on-error font-label text-label-sm whitespace-nowrap cursor-pointer"
                  >
                    Delete Selected
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Empty State or Active Views */}
          {categories.length === 0 || filteredCategories.length === 0 ? (
            <section
              id="empty-state-section"
              className="bg-surface border border-border rounded-md p-12 text-center flex flex-col items-center justify-center gap-4"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  category
                </span>
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 id="empty-state-title" className="font-title text-title-lg text-dark-navy">
                  {categories.length === 0
                    ? 'No Categories Yet'
                    : 'No categories match your search.'}
                </h2>
                <p id="empty-state-desc" className="font-body text-body-sm text-secondary-text">
                  {categories.length === 0
                    ? 'Create categories to organize your products and make your store catalog easier to navigate.'
                    : 'Try adjusting your search query or clearing active filters.'}
                </p>
              </div>
              <button
                id="empty-state-cta"
                type="button"
                onClick={() => {
                  if (categories.length === 0) setFormState({ mode: 'add' });
                  else clearAllFilters();
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span id="empty-state-cta-text">
                  {categories.length === 0 ? 'Create Your First Category' : 'Clear Search'}
                </span>
              </button>
            </section>
          ) : viewMode === 'hierarchy' ? (
            /* Category Hierarchy View */
            <section
              id="hierarchy-view-section"
              className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
            >
              <div className="px-4 sm:px-6 py-2 border-b border-border bg-surface-subtle flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    id="hierarchy-select-all"
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    aria-label="Select all visible categories"
                    className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                  />
                  <span className="font-label text-label-sm text-on-surface uppercase">
                    Category Hierarchy
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="expand-all-btn"
                    type="button"
                    onClick={() => setExpandedIds(new Set(rootCategories.map((c) => c.id)))}
                    className="font-label text-label-sm text-primary-hover hover:text-dark-navy whitespace-nowrap cursor-pointer"
                  >
                    Expand All
                  </button>
                  <span className="text-border-strong" aria-hidden="true">
                    |
                  </span>
                  <button
                    id="collapse-all-btn"
                    type="button"
                    onClick={() => setExpandedIds(new Set())}
                    className="font-label text-label-sm text-on-surface hover:text-primary-hover whitespace-nowrap cursor-pointer"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              <div id="hierarchy-list" className="divide-y divide-border">
                {hierarchyRows.map(({ root, children, totalChildCount, expanded }) => (
                  <React.Fragment key={root.id}>
                    <div
                      onClick={() => setDetailCategory(root)}
                      className="px-4 sm:px-6 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2 hover:bg-background/60 transition-colors duration-state-change cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0 w-full lg:w-auto lg:flex-1">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(root.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => toggleSelectOne(root.id, e.target.checked)}
                          aria-label={`Select ${root.name}`}
                          className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer shrink-0"
                        />
                        {totalChildCount > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(root.id);
                            }}
                            aria-label={`${expanded ? 'Collapse' : 'Expand'} ${root.name}`}
                            className="inline-flex items-center justify-center w-7 h-7 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer shrink-0"
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
                              {expanded ? 'expand_more' : 'chevron_right'}
                            </span>
                          </button>
                        ) : (
                          <span className="w-7 h-7 shrink-0 inline-flex items-center justify-center text-border-strong" />
                        )}
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-accent text-on-accent shrink-0">
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            {root.icon}
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span className="font-label text-label-lg text-dark-navy truncate">
                              {root.name}
                            </span>
                            {totalChildCount > 0 && (
                              <span className="px-1 py-0.5 rounded bg-surface-subtle text-on-surface font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
                                {totalChildCount} sub
                              </span>
                            )}
                          </div>
                          <p className="font-body text-body-sm text-secondary-text truncate">
                            {root.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 shrink-0 pl-10 lg:pl-0">
                        <span className="font-label text-label-md text-dark-navy tabular-nums whitespace-nowrap">
                          {root.products} products
                        </span>
                        {renderVisibilityBadge(root.visibility)}
                        {renderStatusBadge(root.status)}
                        <span className="hidden xl:inline font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                          {root.updated}
                        </span>
                        <button
                          type="button"
                          data-open-menu={root.id}
                          onClick={(e) => handleOpenRowMenu(e, root.id)}
                          aria-label={`Actions for ${root.name}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer shrink-0"
                        >
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            more_vert
                          </span>
                        </button>
                      </div>
                    </div>

                    {expanded &&
                      children.map((child) => (
                        <div
                          key={child.id}
                          onClick={() => setDetailCategory(child)}
                          className="px-4 sm:px-6 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2 hover:bg-background/60 transition-colors duration-state-change cursor-pointer pl-8 sm:pl-14 bg-background/30"
                        >
                          <div className="flex items-center gap-2 min-w-0 w-full lg:w-auto lg:flex-1">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(child.id)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => toggleSelectOne(child.id, e.target.checked)}
                              aria-label={`Select ${child.name}`}
                              className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer shrink-0"
                            />
                            <span className="w-7 h-7 shrink-0 inline-flex items-center justify-center text-border-strong">
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                subdirectory_arrow_right
                              </span>
                            </span>
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface border border-border text-dark-navy shrink-0">
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                {child.icon}
                              </span>
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1">
                                <span className="font-label text-label-lg text-dark-navy truncate">
                                  {child.name}
                                </span>
                              </div>
                              <p className="font-body text-body-sm text-secondary-text truncate">
                                Parent: {getParentName(child.parentId)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 shrink-0 pl-10 lg:pl-0">
                            <span className="font-label text-label-md text-dark-navy tabular-nums whitespace-nowrap">
                              {child.products} products
                            </span>
                            {renderVisibilityBadge(child.visibility)}
                            {renderStatusBadge(child.status)}
                            <span className="hidden xl:inline font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                              {child.updated}
                            </span>
                            <button
                              type="button"
                              data-open-menu={child.id}
                              onClick={(e) => handleOpenRowMenu(e, child.id)}
                              aria-label={`Actions for ${child.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer shrink-0"
                            >
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                more_vert
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </React.Fragment>
                ))}
              </div>
            </section>
          ) : (
            /* Category Table View */
            <section
              id="table-view-section"
              className="bg-surface border border-border rounded-md shadow-sm overflow-hidden"
            >
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-subtle border-b border-border">
                    <tr>
                      <th scope="col" className="px-4 py-2 w-10">
                        <input
                          id="table-select-all"
                          type="checkbox"
                          checked={allFilteredSelected}
                          onChange={(e) => toggleSelectAll(e.target.checked)}
                          aria-label="Select all categories in table"
                          className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                        />
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                      >
                        Category
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                      >
                        Parent Category
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                      >
                        Products
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                      >
                        Visibility
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                      >
                        Updated
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody id="categories-tbody" className="divide-y divide-border">
                    {paginatedCategories.map((cat) => (
                      <tr
                        key={cat.id}
                        onClick={() => setDetailCategory(cat)}
                        className="hover:bg-background/60 transition-colors duration-state-change cursor-pointer"
                      >
                        <td className="px-4 py-2">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(cat.id)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => toggleSelectOne(cat.id, e.target.checked)}
                            aria-label={`Select ${cat.name}`}
                            className="w-4 h-4 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center justify-center w-8 h-8 rounded shrink-0 ${
                                cat.parentId
                                  ? 'bg-surface border border-border text-dark-navy'
                                  : 'bg-accent text-on-accent'
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-title-md"
                                aria-hidden="true"
                              >
                                {cat.icon}
                              </span>
                            </span>
                            <span className="font-label text-label-md text-dark-navy whitespace-nowrap">
                              {cat.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap">
                          {getParentName(cat.parentId)}
                        </td>
                        <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                          {cat.products}
                        </td>
                        <td className="px-4 py-2">{renderVisibilityBadge(cat.visibility)}</td>
                        <td className="px-4 py-2">{renderStatusBadge(cat.status)}</td>
                        <td className="px-4 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                          {cat.updated}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            data-open-menu={cat.id}
                            onClick={(e) => handleOpenRowMenu(e, cat.id)}
                            aria-label={`Actions for ${cat.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border bg-surface text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
                              more_vert
                            </span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 sm:px-6 py-2 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <p
                    id="pagination-info"
                    className="font-body text-body-sm text-secondary-text tabular-nums"
                  >
                    Showing {pageStart + 1}–
                    {Math.min(pageStart + pageSize, filteredCategories.length)} of{' '}
                    {filteredCategories.length} categories
                  </p>
                  <select
                    id="page-size-select"
                    aria-label="Rows per page"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    id="prev-page-btn"
                    type="button"
                    disabled={safeCurrentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:opacity-50 font-label text-label-sm cursor-pointer"
                  >
                    Previous
                  </button>
                  <span
                    id="page-indicator"
                    className="px-2 py-1 font-label text-label-sm text-on-surface tabular-nums"
                  >
                    Page {safeCurrentPage} of {totalPages}
                  </span>
                  <button
                    id="next-page-btn"
                    type="button"
                    disabled={safeCurrentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle disabled:opacity-50 font-label text-label-sm cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Category Details Slide-Over Panel */}
      <CategoryDetailDrawer
        category={detailCategory}
        categories={categories}
        onClose={() => setDetailCategory(null)}
        onSelectCategory={(cat) => setDetailCategory(cat)}
        onEdit={(cat) => setFormState({ mode: 'edit', targetId: cat.id })}
        onAddSubcategory={(cat) => setFormState({ mode: 'add-sub', targetId: cat.id })}
        onNavigateProducts={onNavigateProducts}
      />

      {/* Add / Edit Category Slide-Over Form Drawer */}
      <CategoryFormDrawer
        formState={formState}
        categories={categories}
        onClose={() => setFormState(null)}
        onSave={handleSaveCategory}
      />

      {/* Safe Delete Confirmation Modal */}
      <DeleteCategoryModal
        pendingIds={pendingDeleteIds}
        categories={categories}
        onCancel={() => setPendingDeleteIds([])}
        onConfirm={handleConfirmDelete}
      />

      {/* Contextual Row Actions Popover */}
      {rowMenuState && activeMenuCategory && (
        <div
          id="row-actions-menu"
          style={{ top: `${rowMenuState.top}px`, left: `${rowMenuState.left}px` }}
          className="fixed z-50 w-48 bg-surface border border-border rounded-md shadow-lg py-1"
        >
          <button
            type="button"
            onClick={() => {
              setDetailCategory(activeMenuCategory);
              setRowMenuState(null);
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
              visibility
            </span>
            <span>View Category</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFormState({ mode: 'edit', targetId: activeMenuCategory.id });
              setRowMenuState(null);
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
              edit
            </span>
            <span>Edit Category</span>
          </button>
          {!activeMenuCategory.parentId && (
            <button
              id="menu-add-sub-btn"
              type="button"
              onClick={() => {
                setFormState({ mode: 'add-sub', targetId: activeMenuCategory.id });
                setRowMenuState(null);
              }}
              className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-body-md text-secondary-text"
                aria-hidden="true"
              >
                subdirectory_arrow_right
              </span>
              <span>Add Subcategory</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setRowMenuState(null);
              onNavigateProducts();
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
              inventory_2
            </span>
            <span>View Products</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const nextVis: CategoryVisibility =
                activeMenuCategory.visibility === 'Visible' ? 'Hidden' : 'Visible';
              setCategories((prev) =>
                prev.map((c) =>
                  c.id === activeMenuCategory.id ? { ...c, visibility: nextVis } : c,
                ),
              );
              showToast(
                `"${activeMenuCategory.name}" is now ${nextVis.toLowerCase()} in storefront navigation.`,
              );
              setRowMenuState(null);
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
              visibility_off
            </span>
            <span>Change Visibility</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCategories((prev) =>
                prev.map((c) =>
                  c.id === activeMenuCategory.id
                    ? { ...c, status: 'Inactive', visibility: 'Hidden' }
                    : c,
                ),
              );
              showToast(`"${activeMenuCategory.name}" archived.`);
              setRowMenuState(null);
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
              archive
            </span>
            <span>Archive Category</span>
          </button>
          <div className="border-t border-border my-1" />
          <button
            type="button"
            onClick={() => {
              setPendingDeleteIds([activeMenuCategory.id]);
              setRowMenuState(null);
            }}
            className="w-full text-left px-4 py-1 font-body text-body-sm text-error hover:bg-error-container flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              delete
            </span>
            <span>Delete Category</span>
          </button>
        </div>
      )}
    </div>
  );
};
