import React, { useEffect, useState } from 'react';
import type { CatalogCategory, CategoryStatus, CategoryVisibility } from '../../types';

export interface CategoryFormState {
  mode: 'add' | 'edit' | 'add-sub';
  targetId?: string;
}

interface CategoryFormDrawerProps {
  formState: CategoryFormState | null;
  categories: CatalogCategory[];
  onClose: () => void;
  onSave: (
    payload: Omit<CatalogCategory, 'id' | 'products' | 'updated' | 'updatedTs'>,
    existingId?: string,
    asDraft?: boolean,
  ) => void;
}

const slugify = (str: string): string =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'category-slug';

export const CategoryFormDrawer: React.FC<CategoryFormDrawerProps> = ({
  formState,
  categories,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [status, setStatus] = useState<CategoryStatus>('Active');
  const [visibility, setVisibility] = useState<CategoryVisibility>('Visible');
  const [icon, setIcon] = useState('category');
  const [hasImage, setHasImage] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoSlug, setSeoSlug] = useState('');
  const [seoMeta, setSeoMeta] = useState('');
  const [nameError, setNameError] = useState(false);

  const editingCategory =
    formState?.mode === 'edit' && formState.targetId
      ? categories.find((c) => c.id === formState.targetId) ?? null
      : null;

  const hasChildren = Boolean(
    editingCategory && categories.some((c) => c.parentId === editingCategory.id),
  );

  useEffect(() => {
    if (!formState) return;
    setNameError(false);

    if (formState.mode === 'edit' && formState.targetId) {
      const cat = categories.find((c) => c.id === formState.targetId);
      if (cat) {
        setName(cat.name);
        setDescription(cat.description);
        setParentId(cat.parentId || '');
        setStatus(cat.status);
        setVisibility(cat.visibility);
        setIcon(cat.icon);
        setHasImage(cat.hasImage);
        setSeoTitle(cat.seoTitle);
        setSeoSlug(cat.slug);
        setSeoMeta(cat.seoMeta);
      }
    } else {
      setName('');
      setDescription('');
      setParentId(formState.mode === 'add-sub' && formState.targetId ? formState.targetId : '');
      setStatus('Active');
      setVisibility('Visible');
      setIcon('category');
      setHasImage(false);
      setSeoTitle('');
      setSeoSlug('');
      setSeoMeta('');
    }
  }, [formState, categories]);

  useEffect(() => {
    if (!formState) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [formState, onClose]);

  if (!formState) return null;

  const rootParents = categories.filter(
    (c) => !c.parentId && c.id !== editingCategory?.id,
  );

  const previewTitle = seoTitle.trim() || `${name.trim() || 'Category Name'} — Velnix Retail`;
  const previewSlug = seoSlug.trim() || slugify(name.trim() || 'category-slug');
  const previewMeta =
    seoMeta.trim() ||
    'Add a meta description to preview how this category appears in search engines.';

  const submitForm = (asDraft: boolean) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(true);
      return;
    }
    setNameError(false);
    onSave(
      {
        name: trimmedName,
        description: description.trim(),
        parentId: parentId || null,
        status: asDraft ? 'Draft' : status,
        visibility,
        icon,
        hasImage,
        slug: seoSlug.trim() || slugify(trimmedName),
        seoTitle: seoTitle.trim() || `${trimmedName} — Velnix Retail`,
        seoMeta: seoMeta.trim(),
      },
      editingCategory?.id,
      asDraft,
    );
  };

  return (
    <>
      <div
        id="form-drawer-backdrop"
        className="fixed inset-0 z-40 bg-dark-navy/50"
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        id="form-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-xl bg-surface border-l border-border shadow-xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 id="form-drawer-title" className="font-title text-title-lg text-dark-navy">
              {editingCategory
                ? 'Edit Category'
                : formState.mode === 'add-sub'
                  ? 'Add Subcategory'
                  : 'Add Category'}
            </h2>
            <p id="form-drawer-subtitle" className="font-body text-body-sm text-secondary-text">
              {editingCategory
                ? `Updating "${editingCategory.name}" configuration and hierarchy.`
                : 'Create a new parent category or nested subcategory.'}
            </p>
          </div>
          <button
            id="form-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close category form"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form
          id="category-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitForm(false);
          }}
          className="flex-1 overflow-y-auto p-6 flex flex-col gap-6"
        >
          {/* A. Basic Information */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-title-md text-dark-navy border-b border-border pb-1">
              Basic Information
            </h3>

            <div className="flex flex-col gap-1">
              <label htmlFor="cat-name" className="font-label text-label-md text-on-surface">
                Category Name <span className="text-error">*</span>
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!editingCategory) {
                    setSeoSlug(slugify(val));
                  }
                }}
                placeholder="Enter category name"
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
              {nameError && (
                <p id="err-cat-name" className="font-body text-body-sm text-error">
                  Category name is required.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cat-desc" className="font-label text-label-md text-on-surface">
                Description
              </label>
              <textarea
                id="cat-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short explanation of the category and the products it contains"
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Category Image</span>
                <div className="border border-dashed border-border rounded p-2 bg-background flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      id="cat-img-preview"
                      className="inline-flex items-center justify-center w-10 h-10 rounded bg-accent text-on-accent shrink-0"
                    >
                      <span
                        id="cat-img-icon"
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        {hasImage ? icon : 'image'}
                      </span>
                    </span>
                    <span id="cat-img-label" className="font-body text-body-sm text-slate-warm truncate">
                      {hasImage ? 'category-cover.webp' : 'No image uploaded'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      id="cat-img-upload-btn"
                      type="button"
                      onClick={() => setHasImage(true)}
                      className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                    >
                      Upload
                    </button>
                    {hasImage && (
                      <button
                        id="cat-img-remove-btn"
                        type="button"
                        onClick={() => setHasImage(false)}
                        className="px-2 py-1 rounded border border-border bg-surface text-error hover:bg-error-container font-label text-label-sm cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="cat-icon-select" className="font-label text-label-md text-on-surface">
                  Category Icon
                </label>
                <select
                  id="cat-icon-select"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="category">Default Category</option>
                  <option value="devices">Electronics &amp; Tech</option>
                  <option value="checkroom">Fashion &amp; Apparel</option>
                  <option value="chair">Home &amp; Living</option>
                  <option value="spa">Beauty &amp; Care</option>
                  <option value="smartphone">Mobile Phones</option>
                  <option value="laptop_mac">Laptops &amp; Computing</option>
                  <option value="headphones">Accessories &amp; Audio</option>
                </select>
              </div>
            </div>
          </div>

          {/* B. Category Structure */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-title-md text-dark-navy border-b border-border pb-1">
              Category Structure
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cat-parent" className="font-label text-label-md text-on-surface">
                  Parent Category
                </label>
                <select
                  id="cat-parent"
                  value={parentId}
                  disabled={hasChildren}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer disabled:opacity-60"
                >
                  <option value="">None / Root Category</option>
                  {rootParents.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Category Level</span>
                <div className="px-4 py-2 rounded border border-border bg-background flex items-center justify-between">
                  <span id="cat-level-badge" className="font-label text-label-md text-dark-navy">
                    {parentId ? 'Level 2 — Subcategory' : 'Level 1 — Root Category'}
                  </span>
                </div>
              </div>
            </div>

            {hasChildren && (
              <div
                id="parent-impact-note"
                className="rounded p-2 bg-warning-container text-on-warning-container font-body text-body-sm"
              >
                This category currently has subcategories. Moving it under another parent is disabled
                to preserve supported 2-level hierarchy depth.
              </div>
            )}
          </div>

          {/* C. Category Visibility & Status */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-title-md text-dark-navy border-b border-border pb-1">
              Status &amp; Visibility
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cat-status" className="font-label text-label-md text-on-surface">
                  Category Status
                </label>
                <select
                  id="cat-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CategoryStatus)}
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="cat-visibility"
                  className="font-label text-label-md text-on-surface"
                >
                  Storefront Visibility
                </label>
                <select
                  id="cat-visibility"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as CategoryVisibility)}
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="Visible">Visible in Navigation</option>
                  <option value="Hidden">Hidden from Storefront</option>
                </select>
              </div>
            </div>
          </div>

          {/* D. SEO Settings */}
          <div className="flex flex-col gap-4">
            <h3 className="font-title text-title-md text-dark-navy border-b border-border pb-1">
              SEO Settings
            </h3>

            <div className="bg-background border border-border rounded p-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Search Result Preview
              </span>
              <p id="form-seo-preview-title" className="font-title text-title-md text-primary">
                {previewTitle}
              </p>
              <p id="form-seo-preview-url" className="font-mono text-mono-sm text-success">
                https://northside.matjarix.store/categories/{previewSlug}
              </p>
              <p id="form-seo-preview-desc" className="font-body text-body-sm text-slate-warm">
                {previewMeta}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cat-seo-title" className="font-label text-label-md text-on-surface">
                  SEO Page Title
                </label>
                <input
                  id="cat-seo-title"
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Category SEO title"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="cat-seo-slug" className="font-label text-label-md text-on-surface">
                  URL Slug
                </label>
                <input
                  id="cat-seo-slug"
                  type="text"
                  value={seoSlug}
                  onChange={(e) => setSeoSlug(e.target.value)}
                  placeholder="category-url-slug"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-mono text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cat-seo-meta" className="font-label text-label-md text-on-surface">
                Meta Description
              </label>
              <textarea
                id="cat-seo-meta"
                rows={2}
                value={seoMeta}
                onChange={(e) => setSeoMeta(e.target.value)}
                placeholder="Concise summary for search results"
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </form>

        {/* E. Form Actions */}
        <div className="px-6 py-4 border-t border-border bg-surface flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            id="form-cancel-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            <button
              id="form-draft-btn"
              type="button"
              onClick={() => submitForm(true)}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              id="form-submit-btn"
              type="submit"
              form="category-form"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer shadow-sm"
            >
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
