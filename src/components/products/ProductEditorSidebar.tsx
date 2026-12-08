import React, { useState } from 'react';
import { PRODUCT_CATEGORIES } from '../../data/productsData';
import type { ProductAiSideAction, ProductStatus } from '../../types';

interface ProductEditorSidebarProps {
  status: ProductStatus;
  onStatusChange: (val: ProductStatus) => void;
  storeAvailability: string;
  onStoreAvailabilityChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  categoryError: boolean;
  brand: string;
  onBrandChange: (val: string) => void;
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (index: number) => void;
  onManageCategories: () => void;
  productName: string;
  sellingPrice: string;
  imageCount: number;
  variantCount: number;
  onApplyAiSuggestion: (action: ProductAiSideAction, value: string) => void;
}

export const ProductEditorSidebar: React.FC<ProductEditorSidebarProps> = ({
  status,
  onStatusChange,
  storeAvailability,
  onStoreAvailabilityChange,
  category,
  onCategoryChange,
  categoryError,
  brand,
  onBrandChange,
  tags,
  onAddTag,
  onRemoveTag,
  onManageCategories,
  productName,
  sellingPrice,
  imageCount,
  variantCount,
  onApplyAiSuggestion,
}) => {
  const [tagInput, setTagInput] = useState('');
  const [pendingAiAction, setPendingAiAction] = useState<ProductAiSideAction | null>(null);
  const [aiPreviewText, setAiPreviewText] = useState('');

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    onAddTag(trimmed);
    setTagInput('');
  };

  const handleGenerateAi = (action: ProductAiSideAction) => {
    const pName = productName.trim() || 'Studio ANC Headphones';
    setPendingAiAction(action);
    if (action === 'desc') {
      setAiPreviewText(
        `${pName} combines precision acoustics with all-day comfort and multi-device wireless connectivity.`,
      );
    } else if (action === 'title') {
      setAiPreviewText(`${pName} — Wireless Noise-Canceling Edition`);
    } else if (action === 'tags') {
      setAiPreviewText('wireless, noise-canceling, electronics, matjarix-featured');
    } else {
      setAiPreviewText(`${pName} | Shop Online at Velnix Retail`);
    }
  };

  const parsedPrice = Number.parseFloat(sellingPrice || '0');
  const formattedPrice = Number.isNaN(parsedPrice) ? '0.00' : parsedPrice.toFixed(2);

  return (
    <aside className="lg:col-span-4 min-w-0 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* A & B. Product Status & Publishing */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-dark-navy">Publishing</h2>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-status" className="font-label text-label-md text-on-surface">
            Product Status
          </label>
          <select
            id="product-status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as ProductStatus)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="store-availability" className="font-label text-label-md text-on-surface">
            Store Availability
          </label>
          <select
            id="store-availability"
            value={storeAvailability}
            onChange={(e) => onStoreAvailabilityChange(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="All Stores (4)">All Stores (4)</option>
            <option value="Northside Flagship">Northside Flagship</option>
            <option value="GCC Online Store">GCC Online Store</option>
          </select>
        </div>
      </section>

      {/* 11. Product Organization */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-dark-navy">Organization</h2>
          <button
            type="button"
            onClick={onManageCategories}
            className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
          >
            Categories
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-category" className="font-label text-label-md text-on-surface">
            Category <span className="text-error">*</span>
          </label>
          <select
            id="product-category"
            required
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="">Select category</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {categoryError && (
            <p id="err-product-category" className="font-body text-body-sm text-error">
              Select a product category.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-brand" className="font-label text-label-md text-on-surface">
            Brand
          </label>
          <input
            id="product-brand"
            type="text"
            value={brand}
            onChange={(e) => onBrandChange(e.target.value)}
            placeholder="Optional brand name"
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="tag-input" className="font-label text-label-md text-on-surface">
            Product Tags
          </label>
          <div className="flex gap-1">
            <input
              id="tag-input"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Add tag..."
              className="flex-1 min-w-0 px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
            <button
              id="add-tag-btn"
              type="button"
              onClick={handleAddTag}
              className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
            >
              Add
            </button>
          </div>
          <div id="tags-list" className="flex flex-wrap gap-1 pt-1">
            {tags.map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-background border border-border font-label text-label-sm text-on-surface"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => onRemoveTag(idx)}
                  aria-label={`Remove tag ${tag}`}
                  className="text-slate-warm hover:text-error cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 15. AI Product Assistant (Soft Mint Card) */}
      <section className="bg-accent-subtle border border-primary rounded-md p-6 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-md text-dark-navy">AI Product Assistant</h2>
            <p className="font-body text-body-sm text-on-accent">
              Improve product content with AI-powered suggestions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1">
          <button
            type="button"
            onClick={() => handleGenerateAi('desc')}
            className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:border-primary font-label text-label-sm text-left whitespace-nowrap cursor-pointer"
          >
            Generate Description
          </button>
          <button
            type="button"
            onClick={() => handleGenerateAi('title')}
            className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:border-primary font-label text-label-sm text-left whitespace-nowrap cursor-pointer"
          >
            Improve Title
          </button>
          <button
            type="button"
            onClick={() => handleGenerateAi('tags')}
            className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:border-primary font-label text-label-sm text-left whitespace-nowrap cursor-pointer"
          >
            Suggest Tags
          </button>
          <button
            type="button"
            onClick={() => handleGenerateAi('seo')}
            className="px-2 py-1 rounded bg-surface border border-border text-on-surface hover:border-primary font-label text-label-sm text-left whitespace-nowrap cursor-pointer"
          >
            Generate SEO
          </button>
        </div>

        {pendingAiAction && (
          <div
            id="ai-side-preview-box"
            className="flex flex-col gap-1 bg-surface border border-border rounded p-2"
          >
            <span className="font-label text-label-sm text-on-accent uppercase">
              AI Suggestion (Unsaved)
            </span>
            <textarea
              id="ai-side-text"
              rows={3}
              value={aiPreviewText}
              onChange={(e) => setAiPreviewText(e.target.value)}
              className="w-full px-2 py-1 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
            <div className="flex items-center justify-end gap-1">
              <button
                id="ai-side-discard"
                type="button"
                onClick={() => setPendingAiAction(null)}
                className="px-2 py-1 rounded border border-border text-secondary-text hover:text-on-surface font-label text-label-sm cursor-pointer"
              >
                Discard
              </button>
              <button
                id="ai-side-apply"
                type="button"
                onClick={() => {
                  onApplyAiSuggestion(pendingAiAction, aiPreviewText);
                  setPendingAiAction(null);
                }}
                className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </section>

      {/* D. Product Summary & Preview */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
        <h2 className="font-title text-title-md text-dark-navy">Summary</h2>
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-background border border-border text-dark-navy shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              inventory_2
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p id="summary-title" className="font-label text-label-md text-dark-navy truncate">
              {productName.trim() || 'Untitled Product'}
            </p>
            <p id="summary-price" className="font-body text-body-sm text-secondary-text tabular-nums">
              ${formattedPrice} · {status}
            </p>
          </div>
        </div>
        <div className="flex justify-between text-body-sm">
          <span className="text-secondary-text">Images</span>
          <span id="summary-images" className="font-label text-label-md text-on-surface tabular-nums">
            {imageCount}
          </span>
        </div>
        <div className="flex justify-between text-body-sm">
          <span className="text-secondary-text">Variants</span>
          <span
            id="summary-variants"
            className="font-label text-label-md text-on-surface tabular-nums"
          >
            {variantCount}
          </span>
        </div>
      </section>
    </aside>
  );
};
