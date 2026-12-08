import React, { useEffect, useRef } from 'react';
import type { OrderRecord } from '../../types';

export type OrderRowActionType =
  | 'details'
  | 'advance-status'
  | 'advance-fulfillment'
  | 'invoice'
  | 'refund'
  | 'cancel';

interface OrderRowActionsMenuProps {
  order: OrderRecord | null;
  position: { top: number; left: number } | null;
  onClose: () => void;
  onAction: (action: OrderRowActionType, order: OrderRecord) => void;
}

export const OrderRowActionsMenu: React.FC<OrderRowActionsMenuProps> = ({
  order,
  position,
  onClose,
  onAction,
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!order) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !target?.closest('[data-ord-menu]')
      ) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('click', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('click', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [order, onClose]);

  if (!order || !position) return null;

  return (
    <div
      id="ord-actions-menu"
      ref={menuRef}
      role="menu"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
      className="fixed z-50 w-52 bg-surface border border-border rounded-md shadow-lg py-1"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('details', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
          visibility
        </span>
        <span>View Order Details</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('advance-status', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
          sync
        </span>
        <span>Update Order Status</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('advance-fulfillment', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
          local_shipping
        </span>
        <span>Update Fulfillment</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('invoice', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-on-surface hover:bg-surface-subtle flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md text-secondary-text" aria-hidden="true">
          receipt_long
        </span>
        <span>Print Invoice</span>
      </button>
      <div className="border-t border-border my-1" />
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('refund', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-warning hover:bg-warning-container flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          currency_exchange
        </span>
        <span>Process Refund</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => onAction('cancel', order)}
        className="w-full text-left px-4 py-1 font-body text-body-sm text-error hover:bg-error-container flex items-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          cancel
        </span>
        <span>Cancel Order</span>
      </button>
    </div>
  );
};
