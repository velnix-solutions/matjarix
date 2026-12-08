import React, { useEffect, useState } from 'react';
import type {
  EligibleOrderForShipment,
  ShipmentRecord,
  ShippingProviderName,
  ShippingProviderProfile,
} from '../../types';
import { validateCreateShipmentWeight } from '../../utils/shippingLogic';

interface CreateShipmentModalProps {
  open: boolean;
  eligibleOrders: EligibleOrderForShipment[];
  onClose: () => void;
  onCreate: (payload: {
    order: EligibleOrderForShipment;
    weightKg: number;
    carrier: ShippingProviderName;
  }) => void;
}

export const CreateShipmentModal: React.FC<CreateShipmentModalProps> = ({
  open,
  eligibleOrders,
  onClose,
  onCreate,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState(
    eligibleOrders[0]?.orderId ?? 'ORD-88419',
  );
  const [weightInput, setWeightInput] = useState('1.4');
  const [carrier, setCarrier] = useState<ShippingProviderName>('DHL Express');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedOrderId(eligibleOrders[0]?.orderId ?? 'ORD-88419');
    setWeightInput('1.4');
    setCarrier('DHL Express');
    setErrorMsg(null);
  }, [open, eligibleOrders]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedOrder =
    eligibleOrders.find((o) => o.orderId === selectedOrderId) ?? eligibleOrders[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericWeight = Number(weightInput);
    const validationError = validateCreateShipmentWeight(numericWeight);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    if (!selectedOrder) return;
    onCreate({
      order: selectedOrder,
      weightKg: numericWeight,
      carrier,
    });
  };

  return (
    <div
      id="create-shipment-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ship-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="create-ship-title" className="font-title text-title-lg text-dark-navy">
            Create Shipment
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1 font-label text-label-sm flex-wrap">
          <span className="px-2 py-1 rounded bg-accent text-on-accent">1. Order</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">2. Address</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">3. Package</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">4. Carrier</span>
        </div>

        <form
          id="create-shipment-form"
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="cs-order" className="font-label text-label-sm text-dark-navy">
              Eligible Order
            </label>
            <select
              id="cs-order"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
            >
              {eligibleOrders.map((ord) => (
                <option key={ord.orderId} value={ord.orderId}>
                  {ord.summary}
                </option>
              ))}
            </select>
            {selectedOrder && (
              <p className="font-body text-body-sm text-secondary-text">
                Destination: <span className="text-on-surface">{selectedOrder.dest}</span> · Store:{' '}
                <span className="text-on-surface">{selectedOrder.store}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cs-weight" className="font-label text-label-sm text-dark-navy">
                Package Weight (kg)
              </label>
              <input
                id="cs-weight"
                type="number"
                step="0.1"
                value={weightInput}
                aria-invalid={Boolean(errorMsg)}
                onChange={(e) => {
                  setWeightInput(e.target.value);
                  setErrorMsg(null);
                }}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cs-carrier" className="font-label text-label-sm text-dark-navy">
                Carrier &amp; Service
              </label>
              <select
                id="cs-carrier"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value as ShippingProviderName)}
                className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="DHL Express">DHL Express Worldwide</option>
                <option value="Aramex">Aramex Priority</option>
                <option value="FedEx">FedEx International</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <p className="font-body text-body-sm text-error" role="alert">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-create-shipment-btn"
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Confirm &amp; Create Shipment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface LabelPreviewModalProps {
  shipment: ShipmentRecord | null;
  onClose: () => void;
  onDownload: (shipment: ShipmentRecord) => void;
}

export const LabelPreviewModal: React.FC<LabelPreviewModalProps> = ({
  shipment,
  onClose,
  onDownload,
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

  return (
    <div
      id="label-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="label-preview-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="label-preview-title" className="font-title text-title-lg text-dark-navy">
            Shipping Label Preview
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close label preview"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="border-2 border-dark-navy rounded p-4 flex flex-col gap-3 bg-surface">
          <div className="flex items-center justify-between border-b border-dark-navy pb-2">
            <span id="lp-carrier" className="font-headline text-title-md text-dark-navy">
              {shipment.provider.toUpperCase()}
            </span>
            <span id="lp-ship-id" className="font-mono text-mono-sm text-dark-navy">
              {shipment.id}
            </span>
          </div>

          <div className="text-body-sm flex flex-col gap-0.5">
            <p className="font-label text-label-sm text-secondary-text uppercase">Ship To:</p>
            <p id="lp-recipient" className="font-label text-dark-navy">
              {shipment.customer}
            </p>
            <p id="lp-dest" className="text-on-surface">
              {shipment.dest}
            </p>
            <p className="font-body text-body-sm text-secondary-text pt-1">
              Order #{shipment.orderId} · {shipment.method}
            </p>
          </div>

          <div className="bg-background border border-border rounded p-3 text-center">
            <p
              id="lp-tracking"
              className="font-mono text-title-md text-dark-navy tracking-widest"
            >
              {shipment.tracking}
            </p>
            <p className="font-label text-label-sm text-slate-warm">
              Carrier-verified tracking reference
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Close
          </button>
          <button
            id="lp-download-btn"
            type="button"
            onClick={() => onDownload(shipment)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Download Label PDF
          </button>
        </div>
      </div>
    </div>
  );
};

interface CarrierSettingsModalProps {
  provider: ShippingProviderProfile | null;
  onClose: () => void;
  onSave: (providerId: string, autoCreateLabels: boolean, webhookActive: boolean) => void;
}

export const CarrierSettingsModal: React.FC<CarrierSettingsModalProps> = ({
  provider,
  onClose,
  onSave,
}) => {
  const [autoLabels, setAutoLabels] = useState(provider?.autoCreateLabels ?? true);
  const [webhookActive, setWebhookActive] = useState(provider?.webhookActive ?? true);

  useEffect(() => {
    if (!provider) return;
    setAutoLabels(provider.autoCreateLabels);
    setWebhookActive(provider.webhookActive);
  }, [provider]);

  useEffect(() => {
    if (!provider) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [provider, onClose]);

  if (!provider) return null;

  return (
    <div
      id="carrier-settings-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="carrier-settings-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="carrier-settings-title" className="font-title text-title-lg text-dark-navy">
              {provider.name} Settings
            </h2>
            <p className="font-body text-body-sm text-secondary-text">
              {provider.serviceSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close carrier settings"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3 border-y border-border py-3">
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-dark-navy">
                Auto-generate shipping labels
              </p>
              <p className="font-body text-body-sm text-secondary-text">
                Automatically request PDF labels once orders move to Ready to Ship.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoLabels}
              onChange={(e) => setAutoLabels(e.target.checked)}
              className="mt-1 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-label text-label-md text-dark-navy">
                Live carrier webhook sync
              </p>
              <p className="font-body text-body-sm text-secondary-text">
                Stream real-time transit checkpoints and exception alerts.
              </p>
            </div>
            <input
              type="checkbox"
              checked={webhookActive}
              onChange={(e) => setWebhookActive(e.target.checked)}
              className="mt-1 rounded border-border-strong text-primary focus:ring-primary cursor-pointer"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="save-carrier-settings-btn"
            type="button"
            onClick={() => onSave(provider.id, autoLabels, webhookActive)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
