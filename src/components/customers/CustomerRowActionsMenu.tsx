import React, { useEffect } from 'react';
import type { CustomerRecord } from '../../types';

export type CustomerRowActionType =
  | 'view'
  | 'edit'
  | 'orders'
  | 'note'
  | 'tag'
  | 'export'
  | 'delete';

interface CustomerRowActionsMenuProps {
  customer: CustomerRecord | null;
  position: { top: number; left: number } | null;
  onClose: () => void;
  onAction: (action: CustomerRowActionType, customer: CustomerRecord) => void;
}

export const CustomerRowActionsMenu: React.FC<CustomerRowActionsMenuProps> = ({
  customer,
  position,
  onClose,
  onAction,
}) => {
  useEffect(() => {
    if (!customer || !position) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#row-action-menu') && !target.closest('[data-cust-menu]')) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [customer, position, onClose]);

  if (!customer || !position) return null;

  return (
    <div
      id="row-action-menu"
      role="menu"
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 w-52 bg-surface border border-border rounded-md shadow-lg py-1"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('view', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          visibility
        </span>
        View Customer Profile
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('edit', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          edit
        </span>
        Edit Customer
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('orders', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          shopping_bag
        </span>
        View Orders
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('note', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          sticky_note_2
        </span>
        Add Internal Note
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('tag', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          label
        </span>
        Add Customer Tag
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('export', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md text-secondary-text" aria-hidden="true">
          download
        </span>
        Export Customer Data
      </button>

      <div className="my-1 border-t border-border" />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('delete', customer);
        }}
        className="w-full text-left px-4 py-1.5 font-body text-body-sm text-error hover:bg-error-container flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          person_remove
        </span>
        Deactivate / Delete
      </button>
    </div>
  );
};
