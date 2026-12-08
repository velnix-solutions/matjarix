import React, { useEffect, useState } from 'react';
import type {
  CatalogProduct,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  ProductAiSideAction,
  ProductMediaItem,
  ProductStatus,
  ProductStockState,
  ProductTypeOption,
  ProductVariantItem,
} from '../../types';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import { ProductEditorMainColumn } from './ProductEditorMainColumn';
import { ProductEditorSidebar } from './ProductEditorSidebar';
import { UnsavedChangesModal } from './UnsavedChangesModal';

interface ProductEditorPageProps {
  initialProduct: CatalogProduct | null;
  onSaveProduct: (
    productData: Omit<CatalogProduct, 'id' | 'updated'>,
    existingId?: string,
  ) => CatalogProduct;
  onBackToProducts: () => void;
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

const DEFAULT_VARIANTS: ProductVariantItem[] = [
  { name: 'Black / Standard', sku: 'AUD-ANC-BLK', price: '118.00', stock: '34' },
  { name: 'White / Standard', sku: 'AUD-ANC-WHT', price: '118.00', stock: '30' },
];

const deriveStockState = (qty: number, threshold: number): ProductStockState => {
  if (qty <= 0) return 'Out of Stock';
  if (qty <= threshold) return 'Low Stock';
  return 'In Stock';
};

export const ProductEditorPage: React.FC<ProductEditorPageProps> = ({
  initialProduct,
  onSaveProduct,
  onBackToProducts,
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('all');

  const [mode, setMode] = useState<'add' | 'edit'>(initialProduct ? 'edit' : 'add');
  const [editingId, setEditingId] = useState<string | undefined>(initialProduct?.id);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [unsavedModalOpen, setUnsavedModalOpen] = useState(false);

  // Validation flags
  const [nameError, setNameError] = useState(false);
  const [priceError, setPriceError] = useState(false);
  const [categoryError, setCategoryError] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [productType, setProductType] = useState<ProductTypeOption>('Physical Product');
  const [images, setImages] = useState<ProductMediaItem[]>([]);
  const [sellingPrice, setSellingPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [costPerItem, setCostPerItem] = useState('');
  const [taxable, setTaxable] = useState(true);
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [trackInventory, setTrackInventory] = useState(true);
  const [allowBackorder, setAllowBackorder] = useState(false);
  const [availableQty, setAvailableQty] = useState('25');
  const [lowStockThreshold, setLowStockThreshold] = useState('10');
  const [variantsEnabled, setVariantsEnabled] = useState(false);
  const [variants, setVariants] = useState<ProductVariantItem[]>(DEFAULT_VARIANTS);
  const [requiresShipping, setRequiresShipping] = useState(true);
  const [shipWeight, setShipWeight] = useState('');
  const [shipLength, setShipLength] = useState('');
  const [shipWidth, setShipWidth] = useState('');
  const [shipHeight, setShipHeight] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoSlug, setSeoSlug] = useState('');
  const [seoMeta, setSeoMeta] = useState('');
  const [status, setStatus] = useState<ProductStatus>('Draft');
  const [storeAvailability, setStoreAvailability] = useState('All Stores (4)');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [tags, setTags] = useState<string[]>(['wireless', 'audio']);

  const hydrateEditSample = (prod: CatalogProduct | null) => {
    setMode('edit');
    setEditingId(prod?.id ?? 'PRD-101');
    setName(prod?.name ?? 'Studio ANC Headphones');
    setDescription(
      prod?.description ??
        'Active noise-canceling wireless headphones with 40-hour battery life and USB-C fast charging.',
    );
    setShortDescription(prod?.shortDescription ?? '');
    setProductType(prod?.productType ?? 'Physical Product');
    setSellingPrice(prod ? prod.price.toFixed(2) : '118.00');
    setComparePrice(prod?.compareAtPrice ?? '149.00');
    setCostPerItem(prod?.costPerItem ?? '54.00');
    setTaxable(prod?.taxable ?? true);
    setSku(prod?.sku ?? 'AUD-ANC-401');
    setBarcode(prod?.barcode ?? '');
    setTrackInventory(prod?.trackInventory ?? true);
    setAllowBackorder(prod?.allowBackorder ?? false);
    setAvailableQty(String(prod?.stock ?? 64));
    setLowStockThreshold(String(prod?.lowStockThreshold ?? 10));
    setStatus(prod?.status ?? 'Active');
    setStoreAvailability(prod?.storeAvailability ?? 'All Stores (4)');
    setCategory(prod?.category ?? 'Electronics');
    setBrand(prod?.brand ?? '');
    setTags(prod?.tags ?? ['wireless', 'audio']);
    setSeoTitle(prod?.seoTitle ?? '');
    setSeoSlug(prod?.seoSlug ?? '');
    setSeoMeta(prod?.seoMeta ?? '');
    setImages(
      prod?.images ?? [{ icon: prod?.icon ?? 'headphones' }, { icon: 'speaker' }],
    );
    setVariantsEnabled(prod?.variantsEnabled ?? true);
    setVariants(prod?.variants ?? DEFAULT_VARIANTS);
    setNameError(false);
    setPriceError(false);
    setCategoryError(false);
    setIsDirty(false);
  };

  const resetAddMode = () => {
    setMode('add');
    setEditingId(undefined);
    setName('');
    setDescription('');
    setShortDescription('');
    setProductType('Physical Product');
    setImages([]);
    setSellingPrice('');
    setComparePrice('');
    setCostPerItem('');
    setTaxable(true);
    setSku('');
    setBarcode('');
    setTrackInventory(true);
    setAllowBackorder(false);
    setAvailableQty('25');
    setLowStockThreshold('10');
    setVariantsEnabled(false);
    setVariants(DEFAULT_VARIANTS);
    setRequiresShipping(true);
    setShipWeight('');
    setShipLength('');
    setShipWidth('');
    setShipHeight('');
    setSeoTitle('');
    setSeoSlug('');
    setSeoMeta('');
    setStatus('Draft');
    setStoreAvailability('All Stores (4)');
    setCategory('');
    setBrand('');
    setTags(['wireless', 'audio']);
    setNameError(false);
    setPriceError(false);
    setCategoryError(false);
    setIsDirty(false);
  };

  useEffect(() => {
    if (initialProduct) {
      hydrateEditSample(initialProduct);
    } else {
      resetAddMode();
    }
  }, [initialProduct]);

  const handleModeSwitch = (targetMode: 'add' | 'edit') => {
    if (targetMode === 'edit') {
      hydrateEditSample(initialProduct);
    } else {
      resetAddMode();
    }
  };

  const handleAddSampleImage = () => {
    const icons = ['headphones', 'speaker', 'dock', 'watch'];
    setImages((prev) => [...prev, { icon: icons[prev.length % icons.length] }]);
    setIsDirty(true);
  };

  const handleSetPrimaryImage = (idx: number) => {
    setImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(idx, 1);
      return [chosen, ...next];
    });
    setIsDirty(true);
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setIsDirty(true);
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        name: 'Blue / Large',
        sku: 'AUD-ANC-BLU',
        price: sellingPrice || '118.00',
        stock: '15',
      },
    ]);
    setIsDirty(true);
  };

  const handleUpdateVariant = (
    idx: number,
    field: keyof ProductVariantItem,
    value: string,
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    );
    setIsDirty(true);
  };

  const handleRemoveVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
    setIsDirty(true);
  };

  const handleApplyAiSuggestion = (action: ProductAiSideAction, val: string) => {
    if (action === 'desc') setDescription(val);
    else if (action === 'title') setName(val);
    else if (action === 'tags') {
      setTags(
        val
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      );
    } else if (action === 'seo') {
      setSeoTitle(val);
    }
    setIsDirty(true);
  };

  const validateAndSave = (asDraft: boolean) => {
    const trimmedName = name.trim();
    const priceNum = Number.parseFloat(sellingPrice);
    const hasName = Boolean(trimmedName);
    const hasPrice = !Number.isNaN(priceNum) && priceNum >= 0;
    const hasCat = Boolean(category);

    setNameError(!hasName);
    setPriceError(!hasPrice);
    setCategoryError(!hasCat);

    if (!hasName || !hasPrice || !hasCat) return;

    setIsSaving(true);

    window.setTimeout(() => {
      const qtyNum = Number.parseInt(availableQty || '0', 10);
      const safeQty = Number.isNaN(qtyNum) || qtyNum < 0 ? 0 : qtyNum;
      const threshNum = Number.parseInt(lowStockThreshold || '10', 10);
      const safeThresh = Number.isNaN(threshNum) || threshNum < 0 ? 10 : threshNum;
      const finalStatus: ProductStatus = asDraft ? 'Draft' : status === 'Draft' ? 'Active' : status;

      const saved = onSaveProduct(
        {
          name: trimmedName,
          sku: sku.trim().toUpperCase() || `PRD-${Math.floor(100 + Math.random() * 900)}`,
          category,
          price: priceNum,
          stock: safeQty,
          stockState: deriveStockState(safeQty, safeThresh),
          status: finalStatus,
          icon: images[0]?.icon ?? initialProduct?.icon ?? 'inventory_2',
          description,
          shortDescription,
          productType,
          compareAtPrice: comparePrice,
          costPerItem,
          taxable,
          barcode,
          trackInventory,
          allowBackorder,
          lowStockThreshold: safeThresh,
          brand,
          tags,
          seoTitle,
          seoSlug,
          seoMeta,
          storeAvailability,
          variantsEnabled,
          variants,
          images,
        },
        editingId,
      );

      setEditingId(saved.id);
      if (asDraft) {
        setStatus('Draft');
      } else if (status === 'Draft') {
        setStatus('Active');
      }
      setIsSaving(false);
      setIsDirty(false);
      setToastMessage(
        asDraft
          ? 'Product saved as Draft.'
          : mode === 'edit'
            ? 'Product changes saved.'
            : 'Product published to your catalog.',
      );
    }, 500);
  };

  const handleCancel = () => {
    if (isDirty) {
      setUnsavedModalOpen(true);
    } else {
      onBackToProducts();
    }
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Left Sidebar Navigation (Shared Shell) */}
      <DashboardSidebar
        activePage="products"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onBackToProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={(_id, label) => setToastMessage(`Switched to ${label} view.`)}
      />

      {/* Main Application Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          contextMode="products"
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          selectedStore={selectedStore}
          onStoreChange={(store) => {
            setSelectedStore(store);
            setToastMessage(`Store context switched to ${store}.`);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        {/* Main Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Save / Validation Toast */}
          {toastMessage && (
            <div
              id="editor-toast"
              role="status"
              aria-live="polite"
              className="flex rounded-md p-4 border border-primary bg-accent text-on-accent items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span id="editor-toast-text" className="font-label text-label-md">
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

          {/* Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 font-label text-label-sm text-slate-warm"
              >
                <button
                  type="button"
                  onClick={handleCancel}
                  className="hover:text-dark-navy cursor-pointer"
                >
                  Products
                </button>
                <span aria-hidden="true">/</span>
                <span id="breadcrumb-current" className="text-dark-navy">
                  {mode === 'edit' ? 'Edit Product' : 'Add Product'}
                </span>
              </nav>
              <h1 id="page-title" className="font-headline text-headline-md text-dark-navy">
                {mode === 'edit' ? 'Edit Product' : 'Add Product'}
              </h1>
              <p id="page-description" className="font-body text-body-md text-slate-warm">
                {mode === 'edit'
                  ? 'Update product information, pricing, inventory, and publishing settings.'
                  : 'Create a new product and configure its details, pricing, inventory, and availability.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mode Switcher (Add / Edit) */}
              <div
                className="inline-flex rounded border border-border bg-surface p-0.5"
                role="group"
                aria-label="Product editor mode"
              >
                <button
                  type="button"
                  onClick={() => handleModeSwitch('add')}
                  className={`px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                    mode === 'add'
                      ? 'bg-dark-navy text-on-dark-navy'
                      : 'text-secondary-text hover:text-on-surface'
                  }`}
                >
                  Add Mode
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('edit')}
                  className={`px-2 py-1 rounded-sm font-label text-label-sm cursor-pointer ${
                    mode === 'edit'
                      ? 'bg-dark-navy text-on-dark-navy'
                      : 'text-secondary-text hover:text-on-surface'
                  }`}
                >
                  Edit Mode
                </button>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-1 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Products</span>
              </button>
            </div>
          </section>

          {/* Two-Column Form Layout (~70% Main / ~30% Sidebar) */}
          <form
            id="product-editor-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              validateAndSave(false);
            }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <ProductEditorMainColumn
              name={name}
              onNameChange={(val) => {
                setName(val);
                setIsDirty(true);
              }}
              nameError={nameError}
              description={description}
              onDescriptionChange={(val) => {
                setDescription(val);
                setIsDirty(true);
              }}
              shortDescription={shortDescription}
              onShortDescriptionChange={(val) => {
                setShortDescription(val);
                setIsDirty(true);
              }}
              productType={productType}
              onProductTypeChange={(val) => {
                setProductType(val);
                setIsDirty(true);
              }}
              images={images}
              onAddImage={handleAddSampleImage}
              onSetPrimaryImage={handleSetPrimaryImage}
              onRemoveImage={handleRemoveImage}
              sellingPrice={sellingPrice}
              onSellingPriceChange={(val) => {
                setSellingPrice(val);
                setIsDirty(true);
              }}
              priceError={priceError}
              comparePrice={comparePrice}
              onComparePriceChange={(val) => {
                setComparePrice(val);
                setIsDirty(true);
              }}
              costPerItem={costPerItem}
              onCostPerItemChange={(val) => {
                setCostPerItem(val);
                setIsDirty(true);
              }}
              taxable={taxable}
              onTaxableChange={(val) => {
                setTaxable(val);
                setIsDirty(true);
              }}
              sku={sku}
              onSkuChange={(val) => {
                setSku(val);
                setIsDirty(true);
              }}
              barcode={barcode}
              onBarcodeChange={(val) => {
                setBarcode(val);
                setIsDirty(true);
              }}
              trackInventory={trackInventory}
              onTrackInventoryChange={(val) => {
                setTrackInventory(val);
                setIsDirty(true);
              }}
              allowBackorder={allowBackorder}
              onAllowBackorderChange={(val) => {
                setAllowBackorder(val);
                setIsDirty(true);
              }}
              availableQty={availableQty}
              onAvailableQtyChange={(val) => {
                setAvailableQty(val);
                setIsDirty(true);
              }}
              lowStockThreshold={lowStockThreshold}
              onLowStockThresholdChange={(val) => {
                setLowStockThreshold(val);
                setIsDirty(true);
              }}
              variantsEnabled={variantsEnabled}
              onVariantsEnabledChange={(val) => {
                setVariantsEnabled(val);
                setIsDirty(true);
              }}
              variants={variants}
              onAddVariant={handleAddVariant}
              onUpdateVariant={handleUpdateVariant}
              onRemoveVariant={handleRemoveVariant}
              requiresShipping={requiresShipping}
              onRequiresShippingChange={(val) => {
                setRequiresShipping(val);
                setIsDirty(true);
              }}
              shipWeight={shipWeight}
              onShipWeightChange={(val) => {
                setShipWeight(val);
                setIsDirty(true);
              }}
              shipLength={shipLength}
              onShipLengthChange={(val) => {
                setShipLength(val);
                setIsDirty(true);
              }}
              shipWidth={shipWidth}
              onShipWidthChange={(val) => {
                setShipWidth(val);
                setIsDirty(true);
              }}
              shipHeight={shipHeight}
              onShipHeightChange={(val) => {
                setShipHeight(val);
                setIsDirty(true);
              }}
              seoTitle={seoTitle}
              onSeoTitleChange={(val) => {
                setSeoTitle(val);
                setIsDirty(true);
              }}
              seoSlug={seoSlug}
              onSeoSlugChange={(val) => {
                setSeoSlug(val);
                setIsDirty(true);
              }}
              seoMeta={seoMeta}
              onSeoMetaChange={(val) => {
                setSeoMeta(val);
                setIsDirty(true);
              }}
            />

            <ProductEditorSidebar
              status={status}
              onStatusChange={(val) => {
                setStatus(val);
                setIsDirty(true);
              }}
              storeAvailability={storeAvailability}
              onStoreAvailabilityChange={(val) => {
                setStoreAvailability(val);
                setIsDirty(true);
              }}
              category={category}
              onCategoryChange={(val) => {
                setCategory(val);
                setIsDirty(true);
              }}
              categoryError={categoryError}
              brand={brand}
              onBrandChange={(val) => {
                setBrand(val);
                setIsDirty(true);
              }}
              tags={tags}
              onAddTag={(newTag) => {
                if (!tags.includes(newTag)) {
                  setTags((prev) => [...prev, newTag]);
                  setIsDirty(true);
                }
              }}
              onRemoveTag={(idx) => {
                setTags((prev) => prev.filter((_, i) => i !== idx));
                setIsDirty(true);
              }}
              onManageCategories={onNavigateCategories}
              productName={name}
              sellingPrice={sellingPrice}
              imageCount={images.length}
              variantCount={variantsEnabled ? variants.length : 0}
              onApplyAiSuggestion={handleApplyAiSuggestion}
            />

            {/* Bottom Form Actions */}
            <div className="lg:col-span-12 bg-surface border border-border rounded-md p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-sm">
              <button
                id="cancel-editor-btn"
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
              >
                Cancel
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="save-draft-btn"
                  type="button"
                  disabled={isSaving}
                  onClick={() => validateAndSave(true)}
                  className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer disabled:opacity-50"
                >
                  Save as Draft
                </button>
                <button
                  id="publish-product-btn"
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isSaving && (
                    <span
                      id="publish-spinner"
                      className="material-symbols-outlined text-title-md animate-spin-slow"
                      aria-hidden="true"
                    >
                      progress_activity
                    </span>
                  )}
                  <span id="publish-label" className="font-label text-label-lg">
                    {mode === 'edit' ? 'Save Changes' : 'Publish Product'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </main>
      </div>

      {/* Unsaved Changes Confirmation Dialog */}
      <UnsavedChangesModal
        isOpen={unsavedModalOpen}
        onStayEditing={() => setUnsavedModalOpen(false)}
        onDiscardAndLeave={() => {
          setUnsavedModalOpen(false);
          onBackToProducts();
        }}
      />
    </div>
  );
};
