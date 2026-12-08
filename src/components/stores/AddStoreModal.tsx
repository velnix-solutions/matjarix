import React, { useEffect, useState } from 'react';
import {
  STORE_BUSINESS_TYPES,
  STORE_COUNTRIES,
  STORE_CURRENCIES,
  STORE_LANGUAGES,
  STORE_TIMEZONES,
} from '../../data/storesData';
import type { ManagedStore } from '../../types';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateStore: (newStore: ManagedStore) => void;
}

const STEP_LABELS = [
  'Step 1 of 3 · Basic Store Information',
  'Step 2 of 3 · Store Configuration',
  'Step 3 of 3 · Review & Create',
];

export const AddStoreModal: React.FC<AddStoreModalProps> = ({
  isOpen,
  onClose,
  onCreateStore,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [type, setType] = useState<string>('Retail');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState<string>('United States');
  const [currency, setCurrency] = useState<string>('USD ($)');
  const [timezone, setTimezone] = useState<string>('UTC-05:00 Eastern');
  const [language, setLanguage] = useState<string>('English');
  const [address, setAddress] = useState('');
  const [nameError, setNameError] = useState(false);
  const [domainError, setDomainError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setName('');
    setDomain('');
    setType('Retail');
    setDescription('');
    setCountry('United States');
    setCurrency('USD ($)');
    setTimezone('UTC-05:00 Eastern');
    setLanguage('English');
    setAddress('');
    setNameError(false);
    setDomainError(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1) {
      const validName = Boolean(name.trim());
      const validDomain = Boolean(domain.trim());
      setNameError(!validName);
      setDomainError(!validDomain);
      if (!validName || !validDomain) return;
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }

    const trimmedName = name.trim();
    const trimmedDomain = domain.trim().toLowerCase().replace(/\.matjarix\.store$/i, '');
    const abbr =
      trimmedName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'ST';

    onCreateStore({
      id: `s-${Date.now()}`,
      abbr,
      name: trimmedName,
      domain: `${trimmedDomain}.matjarix.store`,
      type,
      status: 'Pending Setup',
      products: 0,
      orders: 0,
      created: 'Dec 08, 2025',
      activity: 'Just now',
      sortOrder: 0,
    });
  };

  return (
    <div
      id="add-store-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-store-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-navy/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2">
          <div>
            <h2 id="add-store-title" className="font-title text-title-lg text-dark-navy">
              Add New Store
            </h2>
            <p id="add-store-step-label" className="font-body text-body-sm text-secondary-text">
              {STEP_LABELS[step - 1]}
            </p>
          </div>
          <button
            id="close-add-store-btn"
            type="button"
            onClick={onClose}
            aria-label="Close add store modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-4 grid grid-cols-3 gap-1">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full ${idx <= step ? 'bg-primary' : 'bg-border'}`}
            />
          ))}
        </div>

        <form id="add-store-form" onSubmit={handleSubmit} noValidate className="p-6 flex flex-col gap-4">
          {step === 1 && (
            <div id="add-step-1" className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="new-store-name" className="font-label text-label-md text-on-surface">
                  Store Name
                </label>
                <input
                  id="new-store-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError(false);
                  }}
                  placeholder="e.g. Horizon Lifestyle Store"
                  className={`w-full px-4 py-2 rounded border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary ${
                    nameError ? 'border-error' : 'border-border'
                  }`}
                />
                {nameError && (
                  <p className="font-body text-body-sm text-error">Store name is required.</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="new-store-domain" className="font-label text-label-md text-on-surface">
                  Preferred Subdomain
                </label>
                <div className="flex items-stretch">
                  <input
                    id="new-store-domain"
                    type="text"
                    required
                    value={domain}
                    onChange={(e) => {
                      setDomain(e.target.value);
                      setDomainError(false);
                    }}
                    placeholder="horizon"
                    className={`flex-1 min-w-0 px-4 py-2 rounded-l border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary ${
                      domainError ? 'border-error' : 'border-border'
                    }`}
                  />
                  <span className="px-2 py-2 rounded-r border border-l-0 border-border bg-background font-mono text-mono-sm text-secondary-text flex items-center">
                    .matjarix.store
                  </span>
                </div>
                {domainError && (
                  <p className="font-body text-body-sm text-error">
                    Preferred subdomain is required.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="new-store-type" className="font-label text-label-md text-on-surface">
                  Business Type
                </label>
                <select
                  id="new-store-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  {STORE_BUSINESS_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="new-store-desc" className="font-label text-label-md text-on-surface">
                  Store Description
                </label>
                <textarea
                  id="new-store-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of what this store sells"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div id="add-step-2" className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-store-country" className="font-label text-label-md text-on-surface">
                    Country
                  </label>
                  <select
                    id="new-store-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {STORE_COUNTRIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="new-store-currency" className="font-label text-label-md text-on-surface">
                    Currency
                  </label>
                  <select
                    id="new-store-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {STORE_CURRENCIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-store-timezone" className="font-label text-label-md text-on-surface">
                    Time Zone
                  </label>
                  <select
                    id="new-store-timezone"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {STORE_TIMEZONES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="new-store-lang" className="font-label text-label-md text-on-surface">
                    Default Language
                  </label>
                  <select
                    id="new-store-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {STORE_LANGUAGES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="new-store-address" className="font-label text-label-md text-on-surface">
                  Business Address
                </label>
                <input
                  id="new-store-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, city, postal code"
                  className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div id="add-step-3" className="flex flex-col gap-4">
              <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-2">
                <div className="flex justify-between gap-2">
                  <span className="font-label text-label-sm text-secondary-text">Store Name</span>
                  <span className="font-label text-label-md text-dark-navy">
                    {name.trim() || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-label text-label-sm text-secondary-text">Domain</span>
                  <span className="font-mono text-mono-sm text-dark-navy">
                    {domain.trim()
                      ? `${domain.trim().toLowerCase().replace(/\.matjarix\.store$/i, '')}.matjarix.store`
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-label text-label-sm text-secondary-text">
                    Business Type
                  </span>
                  <span className="font-body text-body-sm text-on-surface">{type}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-label text-label-sm text-secondary-text">
                    Region &amp; Currency
                  </span>
                  <span className="font-body text-body-sm text-on-surface">
                    {country} · {currency}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-secondary-text">
                Payment gateways and shipping providers can be connected after store creation in Store Settings.
              </p>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-border flex items-center justify-between gap-2">
            <button
              id="add-cancel-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button
                  id="add-back-btn"
                  type="button"
                  onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                  className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                >
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  id="add-next-btn"
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                >
                  Continue
                </button>
              ) : (
                <button
                  id="add-create-btn"
                  type="submit"
                  className="px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                >
                  Create Store
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
