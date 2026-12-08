import React, { useEffect, useState } from 'react';
import type { AiAssistTask, CatalogProduct } from '../../types';

interface AiProductAssistModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onApply: (product: CatalogProduct, task: AiAssistTask, suggestionText: string) => void;
}

const getDefaultSuggestion = (product: CatalogProduct, task: AiAssistTask): string => {
  if (task === 'description') {
    return `${product.name} is engineered for reliable everyday performance in the ${product.category} category. Built with durable materials and clean industrial design.`;
  }
  if (task === 'tags') {
    return `${product.category.toLowerCase()}, matjarix-catalog, ${product.sku.toLowerCase()}, featured`;
  }
  return `${product.name} | Buy ${product.category} Online — Velnix Retail`;
};

export const AiProductAssistModal: React.FC<AiProductAssistModalProps> = ({
  product,
  onClose,
  onApply,
}) => {
  const [activeTask, setActiveTask] = useState<AiAssistTask>('description');
  const [suggestionText, setSuggestionText] = useState('');

  useEffect(() => {
    if (!product) return;
    setActiveTask('description');
    setSuggestionText(getDefaultSuggestion(product, 'description'));
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleSelectTask = (task: AiAssistTask) => {
    setActiveTask(task);
    setSuggestionText(getDefaultSuggestion(product, task));
  };

  return (
    <div
      id="ai-assist-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-assist-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-navy/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-lg shadow-xl w-full max-w-lg p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-accent text-on-accent shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
            </span>
            <div>
              <h2 id="ai-assist-title" className="font-title text-title-lg text-dark-navy">
                AI Product Assistance
              </h2>
              <p id="ai-assist-subtitle" className="font-body text-body-sm text-secondary-text">
                {product.name} ({product.sku})
              </p>
            </div>
          </div>
          <button
            id="close-ai-modal-btn"
            type="button"
            onClick={onClose}
            aria-label="Close AI assistance"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => handleSelectTask('description')}
            className={`px-2 py-1 rounded font-label text-label-sm cursor-pointer ${
              activeTask === 'description'
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
            }`}
          >
            Generate Description
          </button>
          <button
            type="button"
            onClick={() => handleSelectTask('tags')}
            className={`px-2 py-1 rounded font-label text-label-sm cursor-pointer ${
              activeTask === 'tags'
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
            }`}
          >
            Suggest Tags
          </button>
          <button
            type="button"
            onClick={() => handleSelectTask('seo')}
            className={`px-2 py-1 rounded font-label text-label-sm cursor-pointer ${
              activeTask === 'seo'
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
            }`}
          >
            Generate SEO Metadata
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ai-suggestion-text"
              className="font-label text-label-sm text-secondary-text uppercase"
            >
              AI Suggestion (Unsaved — Edit Before Applying)
            </label>
          </div>
          <textarea
            id="ai-suggestion-text"
            rows={4}
            value={suggestionText}
            onChange={(e) => setSuggestionText(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            id="ai-cancel-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="ai-apply-btn"
            type="button"
            onClick={() => onApply(product, activeTask, suggestionText.trim())}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            Apply Suggestion
          </button>
        </div>
      </div>
    </div>
  );
};
