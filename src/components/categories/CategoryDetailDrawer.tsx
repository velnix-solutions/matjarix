import React, { useEffect } from 'react';
import type { CatalogCategory } from '../../types';

interface CategoryDetailDrawerProps {
  category: CatalogCategory | null;
  categories: CatalogCategory[];
  onClose: () => void;
  onSelectCategory: (category: CatalogCategory) => void;
  onEdit: (category: CatalogCategory) => void;
  onAddSubcategory: (parentCategory: CatalogCategory) => void;
  onNavigateProducts: () => void;
}

export const CategoryDetailDrawer: React.FC<CategoryDetailDrawerProps> = ({
  category,
  categories,
  onClose,
  onSelectCategory,
  onEdit,
  onAddSubcategory,
  onNavigateProducts,
}) => {
  useEffect(() => {
    if (!category) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [category, onClose]);

  if (!category) return null;

  const parentCat = category.parentId
    ? categories.find((c) => c.id === category.parentId) ?? null
    : null;
  const children = categories.filter((c) => c.parentId === category.id);

  const statusBadgeClass =
    category.status === 'Active'
      ? 'bg-success-container text-on-success-container'
      : category.status === 'Draft'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-surface-subtle text-on-surface';

  const visibilityBadgeClass =
    category.visibility === 'Visible'
      ? 'bg-accent text-on-accent'
      : 'bg-surface-subtle text-on-surface';

  return (
    <>
      <div
        id="detail-drawer-backdrop"
        className="fixed inset-0 z-40 bg-dark-navy/50"
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        id="detail-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-lg bg-surface border-l border-border shadow-xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              id="detail-icon-box"
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-accent text-on-accent shrink-0"
            >
              <span id="detail-icon" className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {category.icon}
              </span>
            </span>
            <div className="min-w-0">
              <h2 id="detail-drawer-title" className="font-title text-title-lg text-dark-navy truncate">
                {category.name}
              </h2>
              <p id="detail-path" className="font-mono text-mono-sm text-secondary-text truncate">
                {parentCat ? `Home / ${parentCat.name} / ${category.name}` : `Home / ${category.name}`}
              </p>
            </div>
          </div>
          <button
            id="detail-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close category details"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* Status & Visibility */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              id="detail-status-badge"
              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${statusBadgeClass}`}
            >
              {category.status}
            </span>
            <span
              id="detail-visibility-badge"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm ${visibilityBadgeClass}`}
            >
              {category.visibility === 'Visible' ? 'Visible in Storefront' : 'Hidden from Storefront'}
            </span>
            <span
              id="detail-updated"
              className="font-body text-body-sm text-secondary-text ml-auto tabular-nums"
            >
              Updated {category.updated}
            </span>
          </div>

          <p id="detail-description" className="font-body text-body-sm text-on-surface">
            {category.description || 'No description provided.'}
          </p>

          {/* Hierarchy Info */}
          <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-2">
            <h3 className="font-label text-label-md text-dark-navy">Hierarchy Information</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="font-label text-label-sm text-slate-warm">Parent Category</p>
                <p id="detail-parent" className="font-label text-label-md text-dark-navy">
                  {parentCat ? parentCat.name : 'None (Root Category)'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-slate-warm">Hierarchy Level</p>
                <p id="detail-level" className="font-label text-label-md text-dark-navy">
                  {category.parentId ? 'Level 2 · Subcategory' : 'Level 1 · Root'}
                </p>
              </div>
            </div>
            {children.length > 0 && (
              <div id="detail-children-wrap" className="pt-1 border-t border-border">
                <p className="font-label text-label-sm text-slate-warm mb-1">Subcategories</p>
                <div id="detail-children-list" className="flex flex-wrap gap-1">
                  {children.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => onSelectCategory(ch)}
                      className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:border-primary font-label text-label-sm cursor-pointer"
                    >
                      {ch.name} ({ch.products})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-label text-label-md text-dark-navy">Assigned Products</h3>
              <span
                id="detail-product-count"
                className="font-label text-label-md text-primary tabular-nums"
              >
                {category.products} products
              </span>
            </div>
            <div id="detail-sample-products" className="divide-y divide-border">
              <div className="py-1 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface truncate">
                  AeroPulse Pro {category.name} Edition
                </span>
                <span className="font-mono text-mono-sm text-secondary-text shrink-0">
                  In Stock
                </span>
              </div>
              <div className="py-1 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface truncate">
                  Velnix Essential {category.name} Kit
                </span>
                <span className="font-mono text-mono-sm text-secondary-text shrink-0">
                  In Stock
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateProducts();
              }}
              className="inline-flex items-center justify-center gap-1 px-4 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                inventory_2
              </span>
              <span>View Products in Catalog</span>
            </button>
          </div>

          {/* SEO Info */}
          <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-1">
            <h3 className="font-label text-label-md text-dark-navy">SEO Metadata</h3>
            <p id="detail-seo-title" className="font-label text-label-md text-primary">
              {category.seoTitle || `${category.name} — Velnix Retail`}
            </p>
            <p id="detail-seo-slug" className="font-mono text-mono-sm text-success">
              /categories/{category.slug}
            </p>
            <p id="detail-seo-meta" className="font-body text-body-sm text-slate-warm">
              {category.seoMeta || 'No meta description configured.'}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border bg-surface flex flex-wrap items-center justify-between gap-2 shrink-0">
          {!category.parentId ? (
            <button
              id="detail-add-sub-btn"
              type="button"
              onClick={() => {
                onClose();
                onAddSubcategory(category);
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add Subcategory</span>
            </button>
          ) : (
            <span />
          )}
          <button
            id="detail-edit-btn"
            type="button"
            onClick={() => {
              onClose();
              onEdit(category);
            }}
            className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              edit
            </span>
            <span>Edit Category</span>
          </button>
        </div>
      </aside>
    </>
  );
};
