import React, { useEffect, useState } from 'react';
import type {
  AiAssistantPreferences,
  AiContentTone,
  AiProposedAction,
  AiResponseLanguage,
  AiResponseStyle,
} from '../../types';
import { generateProductCopy, validateContentGenInput } from '../../utils/aiAssistantLogic';

interface ActionConfirmModalProps {
  open: boolean;
  proposal: AiProposedAction | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const ActionConfirmModal: React.FC<ActionConfirmModalProps> = ({
  open,
  proposal,
  onClose,
  onConfirm,
}) => {
  if (!open || !proposal) return null;

  return (
    <div
      id="action-confirm-modal"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-accent text-on-accent shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                fact_check
              </span>
            </span>
            <div className="min-w-0">
              <h2 id="confirm-modal-title" className="font-headline text-title-lg text-dark-navy">
                Confirm Draft Purchase Order
              </h2>
              <p className="font-body text-body-sm text-slate-warm">
                Review details before creating this draft in Inventory.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="rounded border border-border bg-background p-4 flex flex-col gap-2 font-body text-body-sm">
          <div className="flex justify-between gap-2">
            <span className="text-slate-warm">Target Store</span>
            <span className="font-label text-on-surface">{proposal.targetStoreLabel}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-warm">Included SKUs</span>
            <span className="font-label text-on-surface tabular-nums">{proposal.summaryText}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-warm">Draft Status</span>
            <span className="font-label text-primary">Pending Manager Approval</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-draft-action-btn"
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Confirm &amp; Create Draft
          </button>
        </div>
      </div>
    </div>
  );
};

interface ContentGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onRegenerateToast: () => void;
  onSaveDraft: (draft: { productName: string; seoTitle: string; description: string }) => void;
}

const DEFAULT_GEN_NAME = 'AeroSound Pro Wireless Earbuds';
const DEFAULT_GEN_TITLE =
  'AeroSound Pro Wireless Earbuds — Active Noise Cancelling, 36h Battery';
const DEFAULT_GEN_DESC =
  'Engineered for focused listening on the move, AeroSound Pro pairs adaptive noise cancellation with custom 11mm drivers and 36 hours of total battery life. Sweat-resistant IPX5 sealing and multipoint Bluetooth 5.3 keep calls crisp from desk to commute.';

export const ContentGeneratorModal: React.FC<ContentGeneratorModalProps> = ({
  open,
  onClose,
  onRegenerateToast,
  onSaveDraft,
}) => {
  const [productName, setProductName] = useState(DEFAULT_GEN_NAME);
  const [tone, setTone] = useState<AiContentTone>('clean');
  const [seoTitle, setSeoTitle] = useState(DEFAULT_GEN_TITLE);
  const [description, setDescription] = useState(DEFAULT_GEN_DESC);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setFormError('');
    }
  }, [open]);

  if (!open) return null;

  const handleRegenerate = () => {
    if (!productName.trim()) {
      setFormError('Enter a product name to generate tailored copy.');
      return;
    }
    setFormError('');
    const nextCopy = generateProductCopy(productName, tone);
    setSeoTitle(nextCopy.seoTitle);
    setDescription(nextCopy.description);
    onRegenerateToast();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateContentGenInput(productName, seoTitle);
    if (!check.valid) {
      setFormError(check.error ?? 'Please fill in all required fields.');
      return;
    }
    setFormError('');
    onSaveDraft({
      productName: productName.trim(),
      seoTitle: seoTitle.trim(),
      description: description.trim(),
    });
  };

  return (
    <div
      id="content-gen-modal"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-gen-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-surface border border-border rounded-md shadow-xl max-w-2xl w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="content-gen-title" className="font-headline text-title-lg text-dark-navy">
              Product Content Generator
            </h2>
            <p className="font-body text-body-sm text-slate-warm">
              Generate, edit, and save AI-drafted product copy to your catalog.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product content generator"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="gen-product-name" className="font-label text-label-md text-on-surface">
              Product Name
            </label>
            <input
              id="gen-product-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="gen-tone" className="font-label text-label-md text-on-surface">
              Brand Tone
            </label>
            <select
              id="gen-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as AiContentTone)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="clean">Clean &amp; Technical</option>
              <option value="warm">Warm Lifestyle</option>
              <option value="concise">Concise Marketplace</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="gen-seo-title" className="font-label text-label-md text-on-surface">
            Generated SEO Title (Editable)
          </label>
          <input
            id="gen-seo-title"
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="gen-description" className="font-label text-label-md text-on-surface">
            Generated Description (Editable)
          </label>
          <textarea
            id="gen-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {formError && (
          <p role="alert" className="font-label text-label-sm text-error">
            {formError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
          <button
            id="regenerate-copy-btn"
            type="button"
            onClick={handleRegenerate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>Regenerate Copy</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
            >
              Close
            </button>
            <button
              id="save-product-draft-btn"
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
            >
              Save to Product Draft
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

interface AiSettingsModalProps {
  open: boolean;
  preferences: AiAssistantPreferences;
  onClose: () => void;
  onSave: (next: AiAssistantPreferences) => void;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  open,
  preferences,
  onClose,
  onSave,
}) => {
  const [language, setLanguage] = useState<AiResponseLanguage>(preferences.language);
  const [style, setStyle] = useState<AiResponseStyle>(preferences.style);
  const [requireConfirmation, setRequireConfirmation] = useState<boolean>(
    preferences.requireConfirmation,
  );

  useEffect(() => {
    if (open) {
      setLanguage(preferences.language);
      setStyle(preferences.style);
      setRequireConfirmation(preferences.requireConfirmation);
    }
  }, [open, preferences]);

  if (!open) return null;

  return (
    <div
      id="ai-settings-modal"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="ai-settings-title" className="font-headline text-title-lg text-dark-navy">
              AI Assistant Settings
            </h2>
            <p className="font-body text-body-sm text-slate-warm">
              Configure response style, language, and authorized store context.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="setting-language" className="font-label text-label-md text-on-surface">
              Response Language
            </label>
            <select
              id="setting-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as AiResponseLanguage)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="English">English</option>
              <option value="Arabic">Arabic</option>
              <option value="French">French</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="setting-style" className="font-label text-label-md text-on-surface">
              Response Style
            </label>
            <select
              id="setting-style"
              value={style}
              onChange={(e) => setStyle(e.target.value as AiResponseStyle)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="executive">Executive Concise (Metrics + Tables)</option>
              <option value="detailed">Detailed Analytical</option>
              <option value="operational">Operational Step-by-Step</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-3 p-3 rounded border border-border bg-background cursor-pointer">
            <span className="font-body text-body-sm text-on-surface">
              Require explicit confirmation before creating drafts
            </span>
            <input
              id="setting-require-confirmation"
              type="checkbox"
              checked={requireConfirmation}
              onChange={(e) => setRequireConfirmation(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="save-ai-settings-btn"
            type="button"
            onClick={() => onSave({ language, style, requireConfirmation })}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
