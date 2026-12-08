import React, { useState } from 'react';
import type { ProductMediaItem, ProductTypeOption, ProductVariantItem } from '../../types';

interface ProductEditorMainColumnProps {
  name: string;
  onNameChange: (val: string) => void;
  nameError: boolean;
  description: string;
  onDescriptionChange: (val: string) => void;
  shortDescription: string;
  onShortDescriptionChange: (val: string) => void;
  productType: ProductTypeOption;
  onProductTypeChange: (val: ProductTypeOption) => void;
  images: ProductMediaItem[];
  onAddImage: () => void;
  onSetPrimaryImage: (index: number) => void;
  onRemoveImage: (index: number) => void;
  sellingPrice: string;
  onSellingPriceChange: (val: string) => void;
  priceError: boolean;
  comparePrice: string;
  onComparePriceChange: (val: string) => void;
  costPerItem: string;
  onCostPerItemChange: (val: string) => void;
  taxable: boolean;
  onTaxableChange: (val: boolean) => void;
  sku: string;
  onSkuChange: (val: string) => void;
  barcode: string;
  onBarcodeChange: (val: string) => void;
  trackInventory: boolean;
  onTrackInventoryChange: (val: boolean) => void;
  allowBackorder: boolean;
  onAllowBackorderChange: (val: boolean) => void;
  availableQty: string;
  onAvailableQtyChange: (val: string) => void;
  lowStockThreshold: string;
  onLowStockThresholdChange: (val: string) => void;
  variantsEnabled: boolean;
  onVariantsEnabledChange: (val: boolean) => void;
  variants: ProductVariantItem[];
  onAddVariant: () => void;
  onUpdateVariant: (index: number, field: keyof ProductVariantItem, value: string) => void;
  onRemoveVariant: (index: number) => void;
  requiresShipping: boolean;
  onRequiresShippingChange: (val: boolean) => void;
  shipWeight: string;
  onShipWeightChange: (val: string) => void;
  shipLength: string;
  onShipLengthChange: (val: string) => void;
  shipWidth: string;
  onShipWidthChange: (val: string) => void;
  shipHeight: string;
  onShipHeightChange: (val: string) => void;
  seoTitle: string;
  onSeoTitleChange: (val: string) => void;
  seoSlug: string;
  onSeoSlugChange: (val: string) => void;
  seoMeta: string;
  onSeoMetaChange: (val: string) => void;
}

export const ProductEditorMainColumn: React.FC<ProductEditorMainColumnProps> = ({
  name,
  onNameChange,
  nameError,
  description,
  onDescriptionChange,
  shortDescription,
  onShortDescriptionChange,
  productType,
  onProductTypeChange,
  images,
  onAddImage,
  onSetPrimaryImage,
  onRemoveImage,
  sellingPrice,
  onSellingPriceChange,
  priceError,
  comparePrice,
  onComparePriceChange,
  costPerItem,
  onCostPerItemChange,
  taxable,
  onTaxableChange,
  sku,
  onSkuChange,
  barcode,
  onBarcodeChange,
  trackInventory,
  onTrackInventoryChange,
  allowBackorder,
  onAllowBackorderChange,
  availableQty,
  onAvailableQtyChange,
  lowStockThreshold,
  onLowStockThresholdChange,
  variantsEnabled,
  onVariantsEnabledChange,
  variants,
  onAddVariant,
  onUpdateVariant,
  onRemoveVariant,
  requiresShipping,
  onRequiresShippingChange,
  shipWeight,
  onShipWeightChange,
  shipLength,
  onShipLengthChange,
  shipWidth,
  onShipWidthChange,
  shipHeight,
  onShipHeightChange,
  seoTitle,
  onSeoTitleChange,
  seoSlug,
  onSeoSlugChange,
  seoMeta,
  onSeoMetaChange,
}) => {
  const [seoExpanded, setSeoExpanded] = useState(true);

  const sellNum = Number.parseFloat(sellingPrice);
  const costNum = Number.parseFloat(costPerItem);
  const hasMarginData = !Number.isNaN(sellNum) && !Number.isNaN(costNum) && sellNum > 0;
  const estProfit = hasMarginData ? `$${(sellNum - costNum).toFixed(2)}` : '—';
  const estMargin = hasMarginData ? `${(((sellNum - costNum) / sellNum) * 100).toFixed(1)}%` : '—';

  const qtyNum = Number.parseInt(availableQty || '0', 10);
  const thresholdNum = Number.parseInt(lowStockThreshold || '0', 10);

  let stockPillClass =
    'inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm';
  let stockPillLabel = 'In Stock';
  if (qtyNum <= 0) {
    stockPillClass =
      'inline-flex items-center gap-1 px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm';
    stockPillLabel = 'Out of Stock';
  } else if (qtyNum <= thresholdNum) {
    stockPillClass =
      'inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm';
    stockPillLabel = 'Low Stock';
  }

  const computedSlug =
    seoSlug.trim() ||
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') ||
    'new-product';

  const applyFormatSnippet = (fmt: 'bold' | 'italic' | 'list' | 'heading') => {
    const snippets: Record<typeof fmt, string> = {
      bold: '**bold text**',
      italic: '_italic text_',
      list: '\n- Key feature',
      heading: '\n## Overview\n',
    };
    onDescriptionChange(description ? `${description}${description.endsWith(' ') || description.endsWith('\n') ? '' : ' '}${snippets[fmt]}` : snippets[fmt].trimStart());
  };

  return (
    <div className="lg:col-span-8 min-w-0 flex flex-col gap-6">
      {/* 7. Basic Information */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-dark-navy">Basic Information</h2>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-name" className="font-label text-label-md text-on-surface">
            Product Name <span className="text-error">*</span>
          </label>
          <input
            id="product-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Enter product name"
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          <div className="flex items-center justify-between gap-2">
            {nameError && (
              <p id="err-product-name" className="font-body text-body-sm text-error">
                Product name is required.
              </p>
            )}
            <span
              id="name-char-count"
              className="font-body text-body-sm text-secondary-text ml-auto tabular-nums"
            >
              {name.length} / 120
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-description" className="font-label text-label-md text-on-surface">
            Product Description
          </label>
          <div className="border border-border rounded overflow-hidden">
            <div className="px-2 py-1 bg-background border-b border-border flex items-center gap-1">
              <button
                type="button"
                aria-label="Bold"
                onClick={() => applyFormatSnippet('bold')}
                className="px-1.5 py-0.5 rounded hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer"
              >
                B
              </button>
              <button
                type="button"
                aria-label="Italic"
                onClick={() => applyFormatSnippet('italic')}
                className="px-1.5 py-0.5 rounded hover:bg-surface-subtle font-label text-label-sm text-on-surface italic cursor-pointer"
              >
                I
              </button>
              <button
                type="button"
                aria-label="Bullet list"
                onClick={() => applyFormatSnippet('list')}
                className="px-1.5 py-0.5 rounded hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer"
              >
                List
              </button>
              <button
                type="button"
                aria-label="Heading"
                onClick={() => applyFormatSnippet('heading')}
                className="px-1.5 py-0.5 rounded hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer"
              >
                H2
              </button>
            </div>
            <textarea
              id="product-description"
              rows={4}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="Describe features, materials, and specifications..."
              className="w-full px-4 py-2 border-0 bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="product-short-desc" className="font-label text-label-md text-on-surface">
              Short Description
            </label>
            <textarea
              id="product-short-desc"
              rows={2}
              value={shortDescription}
              onChange={(e) => onShortDescriptionChange(e.target.value)}
              placeholder="Optional concise summary for listing previews"
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="product-type" className="font-label text-label-md text-on-surface">
              Product Type
            </label>
            <select
              id="product-type"
              value={productType}
              onChange={(e) => onProductTypeChange(e.target.value as ProductTypeOption)}
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="Physical Product">Physical Product</option>
              <option value="Digital Product">Digital Product</option>
              <option value="Service">Service</option>
            </select>
          </div>
        </div>
      </section>

      {/* 8. Product Media & Images */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-dark-navy">Product Media</h2>
            <p className="font-body text-body-sm text-secondary-text">
              Accepted formats: PNG, JPG, WebP up to 5 MB
            </p>
          </div>
          <button
            id="add-sample-image-btn"
            type="button"
            onClick={onAddImage}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              upload
            </span>
            <span>Browse Files</span>
          </button>
        </div>

        <div
          id="media-dropzone"
          role="button"
          tabIndex={0}
          onClick={onAddImage}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onAddImage();
            }
          }}
          className="border-2 border-dashed border-border rounded-md p-6 bg-background flex flex-col items-center justify-center text-center gap-1 cursor-pointer hover:border-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-headline-sm text-primary" aria-hidden="true">
            add_photo_alternate
          </span>
          <p className="font-label text-label-md text-dark-navy">
            Drag and drop product images here
          </p>
          <p className="font-body text-body-sm text-slate-warm">
            Or click Browse Files to add to your product gallery
          </p>
        </div>

        {images.length > 0 && (
          <div id="media-gallery" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {images.map((img, idx) => (
              <div
                key={`${img.icon}-${idx}`}
                className="border border-border rounded-md p-1 bg-background flex flex-col gap-1"
              >
                <div className="h-20 rounded bg-surface border border-border flex items-center justify-center text-dark-navy relative">
                  <span
                    className="material-symbols-outlined text-headline-sm"
                    aria-hidden="true"
                  >
                    {img.icon}
                  </span>
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-primary text-on-primary font-label text-label-sm">
                      Primary
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1">
                  {idx !== 0 ? (
                    <button
                      type="button"
                      onClick={() => onSetPrimaryImage(idx)}
                      className="font-label text-label-sm text-primary cursor-pointer"
                    >
                      Set Primary
                    </button>
                  ) : (
                    <span className="font-label text-label-sm text-slate-warm">Main</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveImage(idx)}
                    aria-label="Remove image"
                    className="text-error font-label text-label-sm cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 9. Pricing Configuration */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-dark-navy">Pricing</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="selling-price" className="font-label text-label-md text-on-surface">
              Selling Price (USD) <span className="text-error">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-mono-sm text-secondary-text">
                $
              </span>
              <input
                id="selling-price"
                type="number"
                step="0.01"
                min="0"
                value={sellingPrice}
                onChange={(e) => onSellingPriceChange(e.target.value)}
                placeholder="0.00"
                className="w-full pl-7 pr-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            {priceError && (
              <p id="err-selling-price" className="font-body text-body-sm text-error">
                Enter a valid selling price.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="compare-price" className="font-label text-label-md text-on-surface">
              Compare-at Price
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-mono-sm text-secondary-text">
                $
              </span>
              <input
                id="compare-price"
                type="number"
                step="0.01"
                min="0"
                value={comparePrice}
                onChange={(e) => onComparePriceChange(e.target.value)}
                placeholder="0.00"
                className="w-full pl-7 pr-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cost-per-item" className="font-label text-label-md text-on-surface">
              Cost Per Item
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-mono-sm text-secondary-text">
                $
              </span>
              <input
                id="cost-per-item"
                type="number"
                step="0.01"
                min="0"
                value={costPerItem}
                onChange={(e) => onCostPerItemChange(e.target.value)}
                placeholder="0.00"
                className="w-full pl-7 pr-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Estimated Profit & Tax */}
        <div className="bg-background border border-border rounded p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-6">
            <div>
              <p className="font-label text-label-sm text-slate-warm">Estimated Profit</p>
              <p id="est-profit" className="font-label text-label-lg text-dark-navy tabular-nums">
                {estProfit}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-slate-warm">Estimated Margin</p>
              <p id="est-margin" className="font-label text-label-lg text-dark-navy tabular-nums">
                {estMargin}
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              id="taxable-toggle"
              type="checkbox"
              checked={taxable}
              onChange={(e) => onTaxableChange(e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
            <span className="font-label text-label-md text-on-surface">
              Charge tax on this product
            </span>
          </label>
        </div>
      </section>

      {/* 10. Inventory Management */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-dark-navy">Inventory</h2>
          <span id="inventory-status-pill" className={stockPillClass}>
            {stockPillLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="product-sku" className="font-label text-label-md text-on-surface">
              SKU
            </label>
            <input
              id="product-sku"
              type="text"
              value={sku}
              onChange={(e) => onSkuChange(e.target.value)}
              placeholder="e.g. AUD-ANC-401"
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-mono text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="product-barcode" className="font-label text-label-md text-on-surface">
              Barcode (ISBN, UPC, GTIN)
            </label>
            <input
              id="product-barcode"
              type="text"
              value={barcode}
              onChange={(e) => onBarcodeChange(e.target.value)}
              placeholder="Optional barcode"
              className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-mono text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              id="track-inventory-toggle"
              type="checkbox"
              checked={trackInventory}
              onChange={(e) => onTrackInventoryChange(e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
            <span className="font-label text-label-md text-on-surface">
              Track inventory quantity
            </span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              id="allow-backorder-toggle"
              type="checkbox"
              checked={allowBackorder}
              onChange={(e) => onAllowBackorderChange(e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
            <span className="font-body text-body-sm text-secondary-text">
              Allow backorders when out of stock
            </span>
          </label>
        </div>

        {trackInventory && (
          <div id="inventory-qty-fields" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="available-qty" className="font-label text-label-md text-on-surface">
                Available Quantity
              </label>
              <input
                id="available-qty"
                type="number"
                min="0"
                value={availableQty}
                onChange={(e) => onAvailableQtyChange(e.target.value)}
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="low-stock-threshold"
                className="font-label text-label-md text-on-surface"
              >
                Low Stock Threshold
              </label>
              <input
                id="low-stock-threshold"
                type="number"
                min="0"
                value={lowStockThreshold}
                onChange={(e) => onLowStockThresholdChange(e.target.value)}
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        )}
      </section>

      {/* 12. Product Variants */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-dark-navy">Product Variants</h2>
            <p className="font-body text-body-sm text-secondary-text text-balance">
              Manage options like Size and Color
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
            <input
              id="enable-variants-toggle"
              type="checkbox"
              checked={variantsEnabled}
              onChange={(e) => onVariantsEnabledChange(e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
            <span className="font-label text-label-md text-on-surface whitespace-nowrap">
              Enable Variants
            </span>
          </label>
        </div>

        {variantsEnabled && (
          <div id="variants-panel" className="flex flex-col gap-4 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-body text-body-sm text-secondary-text">
                Attributes: Size (S, M, L) · Color (Black, White)
              </span>
              <button
                id="add-variant-btn"
                type="button"
                onClick={onAddVariant}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  add
                </span>
                <span>Add Variant</span>
              </button>
            </div>

            <div className="w-full overflow-x-auto border border-border rounded">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-border">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-1 font-label text-label-sm text-on-surface uppercase"
                    >
                      Variant
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-1 font-label text-label-sm text-on-surface uppercase"
                    >
                      SKU
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-1 font-label text-label-sm text-on-surface uppercase"
                    >
                      Price
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-1 font-label text-label-sm text-on-surface uppercase"
                    >
                      Stock
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-1 font-label text-label-sm text-on-surface uppercase text-right"
                    >
                      Remove
                    </th>
                  </tr>
                </thead>
                <tbody id="variants-tbody" className="divide-y divide-border">
                  {variants.map((variant, idx) => (
                    <tr key={`${variant.name}-${idx}`}>
                      <td className="px-2 py-1 font-label text-label-sm text-dark-navy">
                        {variant.name}
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="text"
                          value={variant.sku}
                          onChange={(e) => onUpdateVariant(idx, 'sku', e.target.value)}
                          aria-label={`SKU for ${variant.name}`}
                          className="w-28 px-1 py-1 rounded border border-border font-mono text-mono-sm"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.01"
                          value={variant.price}
                          onChange={(e) => onUpdateVariant(idx, 'price', e.target.value)}
                          aria-label={`Price for ${variant.name}`}
                          className="w-20 px-1 py-1 rounded border border-border font-body text-body-sm tabular-nums"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          value={variant.stock}
                          onChange={(e) => onUpdateVariant(idx, 'stock', e.target.value)}
                          aria-label={`Stock for ${variant.name}`}
                          className="w-16 px-1 py-1 rounded border border-border font-body text-body-sm tabular-nums"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveVariant(idx)}
                          className="text-error font-label text-label-sm cursor-pointer"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 13. Shipping Configuration (Physical Products Only) */}
      {productType === 'Physical Product' && (
        <section
          id="shipping-section"
          className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-dark-navy">Shipping</h2>
            <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
              <input
                id="requires-shipping-toggle"
                type="checkbox"
                checked={requiresShipping}
                onChange={(e) => onRequiresShippingChange(e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
              />
              <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                Physical item requiring shipping
              </span>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="ship-weight" className="font-label text-label-sm text-secondary-text">
                Weight (kg)
              </label>
              <input
                id="ship-weight"
                type="number"
                step="0.1"
                min="0"
                value={shipWeight}
                onChange={(e) => onShipWeightChange(e.target.value)}
                placeholder="0.5"
                className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ship-length" className="font-label text-label-sm text-secondary-text">
                Length (cm)
              </label>
              <input
                id="ship-length"
                type="number"
                min="0"
                value={shipLength}
                onChange={(e) => onShipLengthChange(e.target.value)}
                placeholder="20"
                className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ship-width" className="font-label text-label-sm text-secondary-text">
                Width (cm)
              </label>
              <input
                id="ship-width"
                type="number"
                min="0"
                value={shipWidth}
                onChange={(e) => onShipWidthChange(e.target.value)}
                placeholder="15"
                className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ship-height" className="font-label text-label-sm text-secondary-text">
                Height (cm)
              </label>
              <input
                id="ship-height"
                type="number"
                min="0"
                value={shipHeight}
                onChange={(e) => onShipHeightChange(e.target.value)}
                placeholder="8"
                className="w-full px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </section>
      )}

      {/* 14. SEO Configuration (Collapsible) */}
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4">
        <button
          id="seo-toggle-btn"
          type="button"
          aria-expanded={seoExpanded}
          onClick={() => setSeoExpanded((prev) => !prev)}
          className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
        >
          <h2 className="font-title text-title-lg text-dark-navy truncate">
            Search Engine Optimization
          </h2>
          <span
            id="seo-chevron"
            className="material-symbols-outlined text-title-lg text-secondary-text shrink-0"
            aria-hidden="true"
          >
            {seoExpanded ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {seoExpanded && (
          <div id="seo-content" className="flex flex-col gap-4 border-t border-border pt-4">
            <div className="bg-background border border-border rounded p-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Search Result Preview
              </span>
              <p id="seo-preview-title" className="font-title text-title-md text-primary">
                {seoTitle.trim() || name.trim() || 'Product Title'} — Velnix Retail
              </p>
              <p id="seo-preview-url" className="font-mono text-mono-sm text-success">
                https://northside.matjarix.store/products/{computedSlug}
              </p>
              <p id="seo-preview-desc" className="font-body text-body-sm text-slate-warm">
                {seoMeta.trim() ||
                  'Add a meta description to preview how this product appears in search engines.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="seo-title" className="font-label text-label-md text-on-surface">
                  SEO Page Title
                </label>
                <input
                  id="seo-title"
                  type="text"
                  value={seoTitle}
                  onChange={(e) => onSeoTitleChange(e.target.value)}
                  placeholder="Page title for search engines"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="seo-slug" className="font-label text-label-md text-on-surface">
                  URL Slug
                </label>
                <input
                  id="seo-slug"
                  type="text"
                  value={seoSlug}
                  onChange={(e) => onSeoSlugChange(e.target.value)}
                  placeholder="product-url-slug"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-mono text-mono-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="seo-meta" className="font-label text-label-md text-on-surface">
                Meta Description
              </label>
              <textarea
                id="seo-meta"
                rows={2}
                value={seoMeta}
                onChange={(e) => onSeoMetaChange(e.target.value)}
                placeholder="Concise summary for search results (recommended 120–160 chars)"
                className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
