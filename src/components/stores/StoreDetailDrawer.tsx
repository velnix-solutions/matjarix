import React, { useEffect } from 'react';
import type { ManagedStore } from '../../types';

interface StoreDetailDrawerProps {
  store: ManagedStore | null;
  onClose: () => void;
  onNavigateDashboard: () => void;
  onNavigateProducts?: () => void;
  onSelectShortcut: (label: string) => void;
}

export const StoreDetailDrawer: React.FC<StoreDetailDrawerProps> = ({
  store,
  onClose,
  onNavigateDashboard,
  onNavigateProducts,
  onSelectShortcut,
}) => {
  useEffect(() => {
    if (!store) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [store, onClose]);

  if (!store) return null;

  const shortcuts = [
    'Manage Products',
    'Manage Orders',
    'Manage Inventory',
    'Open Store Settings',
  ];

  return (
    <div
      id="store-detail-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-store-name"
      className="fixed inset-0 z-50 flex justify-end bg-dark-navy/60"
      onClick={onClose}
    >
      <div
        className="bg-surface border-l border-border w-full max-w-md min-h-screen overflow-y-auto p-6 flex flex-col justify-between gap-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-dark-navy text-on-dark-navy font-headline text-title-md shrink-0">
                {store.abbr}
              </span>
              <div className="min-w-0">
                <h2 id="detail-store-name" className="font-title text-title-lg text-dark-navy truncate">
                  {store.name}
                </h2>
                <p className="font-mono text-mono-sm text-secondary-text truncate">
                  {store.domain}
                </p>
              </div>
            </div>
            <button
              id="close-detail-btn"
              type="button"
              onClick={onClose}
              aria-label="Close store details"
              className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-background border border-border rounded-md p-2">
              <p className="font-label text-label-sm text-secondary-text">Products</p>
              <p className="font-headline text-title-lg text-dark-navy tabular-nums">
                {store.products.toLocaleString()}
              </p>
            </div>
            <div className="bg-background border border-border rounded-md p-2">
              <p className="font-label text-label-sm text-secondary-text">Orders</p>
              <p className="font-headline text-title-lg text-dark-navy tabular-nums">
                {store.orders.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-b border-border pb-4">
            <div className="flex justify-between text-body-sm">
              <span className="text-secondary-text">Category</span>
              <span className="font-label text-label-md text-on-surface">{store.type}</span>
            </div>
            <div className="flex justify-between text-body-sm">
              <span className="text-secondary-text">Created</span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {store.created}
              </span>
            </div>
            <div className="flex justify-between text-body-sm">
              <span className="text-secondary-text">Status</span>
              <span className="font-label text-label-md text-on-surface">{store.status}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm text-secondary-text uppercase">
              Store Shortcuts
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateDashboard();
              }}
              className="flex items-center justify-between px-4 py-2 rounded border border-border hover:border-primary hover:bg-accent-subtle font-label text-label-md text-on-surface cursor-pointer text-left"
            >
              <span>View Dashboard</span>
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                arrow_forward
              </span>
            </button>

            {shortcuts.map((shortcut) => (
              <button
                key={shortcut}
                type="button"
                  onClick={() => {
                    onClose();
                    if (shortcut === 'Manage Products' && onNavigateProducts) {
                      onNavigateProducts();
                    } else if (shortcut === 'Open Store Settings') {
                      window.location.hash = 'store-settings';
                    } else {
                      onSelectShortcut(`${shortcut} opened for ${store.name}.`);
                    }
                  }}
                className="flex items-center justify-between px-4 py-2 rounded border border-border hover:border-primary hover:bg-accent-subtle font-label text-label-md text-on-surface cursor-pointer text-left"
              >
                <span>{shortcut}</span>
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
