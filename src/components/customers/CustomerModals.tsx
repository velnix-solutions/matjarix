import React, { useEffect, useState } from 'react';
import { CUSTOMER_STORES } from '../../data/customersData';
import type { CustomerAccountStatus, CustomerRecord } from '../../types';

// --- 1. Add / Edit Customer Modal ---
interface CustomerFormModalProps {
  isOpen: boolean;
  customer: CustomerRecord | null;
  onClose: () => void;
  onSave: (
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      status: CustomerAccountStatus;
      store: string;
      address: string;
      tags: string[];
    },
    existingId?: string,
  ) => void;
}

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  customer,
  onClose,
  onSave,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<CustomerAccountStatus>('Active');
  const [store, setStore] = useState<string>(CUSTOMER_STORES[0]);
  const [address, setAddress] = useState('');
  const [tagsText, setTagsText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFirstName(customer?.firstName ?? '');
    setLastName(customer?.lastName ?? '');
    setEmail(customer?.email ?? '');
    setPhone(customer?.phone ?? '');
    setStatus(customer?.status ?? 'Active');
    setStore(customer?.store ?? CUSTOMER_STORES[0]);
    setAddress(customer?.address ?? '');
    setTagsText(customer ? customer.tags.join(', ') : '');
  }, [isOpen, customer]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim() || '—',
        status,
        store,
        address: address.trim() || '—',
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      },
      customer?.id,
    );
  };

  return (
    <div
      id="customer-form-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 max-h-screen overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 id="customer-form-title" className="font-title text-title-lg text-dark-navy">
            {customer ? 'Edit Customer' : 'Add Customer'}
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

        <form id="customer-form" onSubmit={handleSubmit} className="flex flex-col gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="form-first-name" className="font-label text-label-sm text-dark-navy">
                First Name
              </label>
              <input
                id="form-first-name"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="form-last-name" className="font-label text-label-sm text-dark-navy">
                Last Name
              </label>
              <input
                id="form-last-name"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="form-email" className="font-label text-label-sm text-dark-navy">
                Email Address
              </label>
              <input
                id="form-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="form-phone" className="font-label text-label-sm text-dark-navy">
                Phone Number
              </label>
              <input
                id="form-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="form-status" className="font-label text-label-sm text-dark-navy">
                Account Status
              </label>
              <select
                id="form-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CustomerAccountStatus)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Restricted">Restricted</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="form-store" className="font-label text-label-sm text-dark-navy">
                Primary Store
              </label>
              <select
                id="form-store"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              >
                {CUSTOMER_STORES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="form-shipping-address"
              className="font-label text-label-sm text-dark-navy"
            >
              Shipping Address
            </label>
            <input
              id="form-shipping-address"
              type="text"
              placeholder="Street, City, Postal Code, Country"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="form-tags" className="font-label text-label-sm text-dark-navy">
              Customer Tags (comma separated)
            </label>
            <input
              id="form-tags"
              type="text"
              placeholder="VIP, Corporate, Wholesale"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Save Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 2. Import Customers Modal ---
interface CustomerImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadErrors: () => void;
  onConfirm: () => void;
}

export const CustomerImportModal: React.FC<CustomerImportModalProps> = ({
  isOpen,
  onClose,
  onDownloadErrors,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="import-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="import-modal-title" className="font-title text-title-lg text-dark-navy">
            Import Customers (CSV)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 font-label text-label-sm">
          <span className="px-2 py-1 rounded bg-accent text-on-accent">1. Upload</span>
          <span className="text-secondary-text">→</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">2. Map</span>
          <span className="text-secondary-text">→</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">3. Validate</span>
          <span className="text-secondary-text">→</span>
          <span className="px-2 py-1 rounded bg-background text-slate-warm">4. Results</span>
        </div>

        <div className="border-2 border-dashed border-border-strong rounded-md p-6 text-center flex flex-col items-center gap-2 bg-background">
          <span className="material-symbols-outlined text-headline-sm text-primary" aria-hidden="true">
            upload_file
          </span>
          <p className="font-body text-body-sm text-on-surface">
            Drop a <strong>.csv</strong> file here or select from your computer (max 10 MB).
          </p>
          <input
            id="import-file-input"
            type="file"
            accept=".csv"
            className="text-body-sm text-slate-warm"
          />
        </div>

        <div
          id="import-validation-box"
          className="bg-warning-container/60 border border-warning/30 rounded p-2 flex flex-col gap-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-on-warning-container">
              Pre-flight Validation Preview
            </span>
            <span className="font-mono text-mono-sm text-on-warning-container">
              24 valid · 2 duplicates
            </span>
          </div>
          <p className="font-body text-body-sm text-on-warning-container">
            Duplicate emails will be skipped to preserve existing order history.
          </p>
          <button
            id="download-import-errors-btn"
            type="button"
            onClick={onDownloadErrors}
            className="self-start font-label text-label-sm text-on-warning-container underline cursor-pointer"
          >
            Download Error Report (CSV)
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-import-btn"
            type="button"
            onClick={onConfirm}
            className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Confirm Import
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 3. Export Customers Modal ---
interface CustomerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (format: 'csv' | 'json') => void;
}

export const CustomerExportModal: React.FC<CustomerExportModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [scope, setScope] = useState<'filtered' | 'selected'>('filtered');
  const [format, setFormat] = useState<'csv' | 'json'>('csv');

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="export-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="export-modal-title" className="font-title text-title-lg text-dark-navy">
            Export Customers
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="export-scope" className="font-label text-label-sm text-dark-navy">
              Export Scope
            </label>
            <select
              id="export-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as 'filtered' | 'selected')}
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
            >
              <option value="filtered">Current filtered results</option>
              <option value="selected">Selected customers only</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="export-format" className="font-label text-label-sm text-dark-navy">
              File Format
            </label>
            <select
              id="export-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'csv' | 'json')}
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm cursor-pointer"
            >
              <option value="csv">CSV (Comma-separated)</option>
              <option value="json">JSON (Structured)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-dark-navy">Included Fields</span>
            <div className="grid grid-cols-2 gap-1 font-body text-body-sm text-on-surface">
              <label className="inline-flex items-center gap-1">
                <input type="checkbox" defaultChecked className="rounded text-primary" /> Name &amp; ID
              </label>
              <label className="inline-flex items-center gap-1">
                <input type="checkbox" defaultChecked className="rounded text-primary" /> Email &amp; Phone
              </label>
              <label className="inline-flex items-center gap-1">
                <input type="checkbox" defaultChecked className="rounded text-primary" /> Orders &amp; Spend
              </label>
              <label className="inline-flex items-center gap-1">
                <input type="checkbox" className="rounded text-primary" /> Shipping Address
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-export-btn"
            type="button"
            onClick={() => onConfirm(format)}
            className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Confirm Export
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 4. Create Segment Modal ---
interface CreateSegmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (segment: {
    label: string;
    description: string;
    minOrders: number;
    minSpent: number;
  }) => void;
}

export const CreateSegmentModal: React.FC<CreateSegmentModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [minOrders, setMinOrders] = useState('2');
  const [minSpent, setMinSpent] = useState('250');

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setDesc('');
    setMinOrders('2');
    setMinSpent('250');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate({
      label: trimmed,
      description: desc.trim(),
      minOrders: Number(minOrders || 0),
      minSpent: Number(minSpent || 0),
    });
  };

  return (
    <div
      id="segment-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="segment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="segment-modal-title" className="font-title text-title-lg text-dark-navy">
            Create Customer Segment
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close segment modal"
            className="w-8 h-8 rounded border border-border text-secondary-text hover:text-dark-navy inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form id="segment-form" onSubmit={handleSubmit} className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="segment-name-input" className="font-label text-label-sm text-dark-navy">
              Segment Name
            </label>
            <input
              id="segment-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Repeat EU Buyers"
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="segment-desc-input" className="font-label text-label-sm text-dark-navy">
              Description
            </label>
            <input
              id="segment-desc-input"
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Customers with 2+ orders in EU Direct"
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="segment-min-orders" className="font-label text-label-sm text-dark-navy">
                Min Orders
              </label>
              <input
                id="segment-min-orders"
                type="number"
                min={0}
                value={minOrders}
                onChange={(e) => setMinOrders(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="segment-min-spent" className="font-label text-label-sm text-dark-navy">
                Min Spent ($)
              </label>
              <input
                id="segment-min-spent"
                type="number"
                min={0}
                value={minSpent}
                onChange={(e) => setMinSpent(e.target.value)}
                className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Save Segment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 5. Generic Confirmation Modal (with optional text input) ---
interface CustomerConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  inputLabel?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: (value: string) => void;
}

export const CustomerConfirmModal: React.FC<CustomerConfirmModalProps> = ({
  isOpen,
  title,
  description,
  inputLabel,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}) => {
  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    if (isOpen) setInputVal('');
  }, [isOpen, title]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      id="confirm-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <div className="flex items-start gap-2">
          <span className="w-10 h-10 rounded-full bg-warning-container text-on-warning-container inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              warning
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="confirm-modal-title" className="font-title text-title-lg text-dark-navy">
              {title}
            </h2>
            <p id="confirm-modal-desc" className="font-body text-body-sm text-secondary-text text-pretty">
              {description}
            </p>
          </div>
        </div>

        {inputLabel && (
          <div id="confirm-input-wrap" className="flex flex-col gap-1">
            <label htmlFor="confirm-input-field" className="font-label text-label-sm text-dark-navy">
              {inputLabel}
            </label>
            <input
              id="confirm-input-field"
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onConfirm(inputVal.trim());
                }
              }}
              className="px-2 py-1.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-action-btn"
            type="button"
            onClick={() => onConfirm(inputVal.trim())}
            className="px-4 py-1.5 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-md cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
