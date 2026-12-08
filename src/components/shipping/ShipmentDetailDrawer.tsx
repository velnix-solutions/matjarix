import React, { useEffect } from 'react';
import type { ShipmentRecord } from '../../types';
import { getShipmentBadgeClass } from '../../utils/shippingLogic';

interface ShipmentDetailDrawerProps {
  shipment: ShipmentRecord | null;
  onClose: () => void;
  onOpenOrderDetails: (orderId: string) => void;
  onPreviewLabel: (shipment: ShipmentRecord) => void;
  onDownloadLabel: (shipment: ShipmentRecord) => void;
  onSyncTracking: (shipment: ShipmentRecord) => void;
}

export const ShipmentDetailDrawer: React.FC<ShipmentDetailDrawerProps> = ({
  shipment,
  onClose,
  onOpenOrderDetails,
  onPreviewLabel,
  onDownloadLabel,
  onSyncTracking,
}) => {
  useEffect(() => {
    if (!shipment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shipment, onClose]);

  if (!shipment) return null;

  const isLabelGenerated = shipment.labelGenerated ?? shipment.tracking !== 'PENDING-LABEL';

  return (
    <div
      id="ship-drawer-overlay"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-ship-id"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface w-full max-w-md min-h-screen border-l border-border shadow-xl flex flex-col overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 sticky top-0 bg-surface z-10">
          <div className="min-w-0">
            <h2
              id="drawer-ship-id"
              className="font-mono text-title-md text-dark-navy truncate"
            >
              {shipment.id}
            </h2>
            <p
              id="drawer-ship-date"
              className="font-body text-body-sm text-secondary-text tabular-nums"
            >
              Created {shipment.shipDate}
            </p>
          </div>
          <button
            id="close-drawer-btn"
            type="button"
            onClick={onClose}
            aria-label="Close shipment details"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span
              id="drawer-status-badge"
              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${getShipmentBadgeClass(
                shipment.status,
              )}`}
            >
              {shipment.status}
            </span>
            <button
              id="drawer-order-link"
              type="button"
              onClick={() => onOpenOrderDetails(shipment.orderId)}
              className="font-mono text-mono-sm text-primary hover:underline cursor-pointer"
            >
              #{shipment.orderId} →
            </button>
          </div>

          <div className="border border-border rounded-md p-4 flex flex-col gap-2 text-body-sm">
            <h3 className="font-label text-label-md text-dark-navy pb-1 border-b border-border">
              Recipient &amp; Carrier
            </h3>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Recipient</span>
              <span id="drawer-customer" className="font-label text-on-surface text-right">
                {shipment.customer}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Destination</span>
              <span id="drawer-dest" className="text-on-surface text-right">
                {shipment.dest}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Store</span>
              <span className="text-on-surface text-right">{shipment.store}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Carrier</span>
              <span id="drawer-provider" className="text-on-surface text-right">
                {shipment.provider} · {shipment.method}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Tracking #</span>
              <span id="drawer-tracking" className="font-mono text-mono-sm text-primary text-right">
                {shipment.tracking}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-secondary-text">Est. Delivery</span>
              <span id="drawer-eta" className="text-on-surface tabular-nums text-right">
                {shipment.eta}
              </span>
            </div>
          </div>

          {/* Label Management */}
          <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-label text-label-md text-dark-navy">Shipping Label</h3>
              <span
                id="drawer-label-state"
                className={`font-label text-label-sm ${
                  isLabelGenerated ? 'text-success' : 'text-warning'
                }`}
              >
                {isLabelGenerated ? 'Generated' : 'Pending Label'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                id="preview-label-btn"
                type="button"
                onClick={() => onPreviewLabel(shipment)}
                className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
              >
                Preview Label
              </button>
              <button
                id="download-label-btn"
                type="button"
                onClick={() => onDownloadLabel(shipment)}
                className="px-2 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
              >
                Download PDF
              </button>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-md text-dark-navy">Tracking Timeline</h3>
            <ol
              id="drawer-tracking-timeline"
              className="flex flex-col gap-3 border-l-2 border-border pl-4 ml-2"
            >
              {shipment.events.map((ev, idx) => (
                <li key={`${ev.title}-${idx}`} className="relative pl-2">
                  <span
                    className={`absolute -left-[23px] top-1 w-3 h-3 rounded-full border-2 border-surface ${
                      idx === 0 ? 'bg-primary' : 'bg-border-strong'
                    }`}
                    aria-hidden="true"
                  />
                  <p className="font-label text-label-md text-dark-navy">{ev.title}</p>
                  <p className="font-mono text-mono-sm text-secondary-text tabular-nums">
                    {ev.time} · {ev.loc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border bg-background flex items-center justify-between gap-2 sticky bottom-0">
          <button
            type="button"
            onClick={() => onOpenOrderDetails(shipment.orderId)}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            View Full Order
          </button>
          <button
            id="drawer-update-tracking-btn"
            type="button"
            onClick={() => onSyncTracking(shipment)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Sync Tracking
          </button>
        </div>
      </div>
    </div>
  );
};
