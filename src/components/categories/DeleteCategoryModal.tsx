import React, { useEffect, useState } from 'react';
import type { CatalogCategory } from '../../types';

interface DeleteCategoryModalProps {
  pendingIds: string[];
  categories: CatalogCategory[];
  onCancel: () => void;
  onConfirm: (targetReassignId: string) => void;
}

export const DeleteCategoryModal: React.FC<DeleteCategoryModalProps> = ({
  pendingIds,
  categories,
  onCancel,
  onConfirm,
}) => {
  const [reassignTarget, setReassignTarget] = useState('uncategorized');

  useEffect(() => {
    if (pendingIds.length === 0) return;
    setReassignTarget('uncategorized');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pendingIds, onCancel]);

  if (pendingIds.length === 0) return null;

  const affected = categories.filter((c) => pendingIds.includes(c.id));
  const prodCount = affected.reduce((sum, c) => sum + c.products, 0);
  const childCount = categories.filter(
    (c) => c.parentId && pendingIds.includes(c.parentId) && !pendingIds.includes(c.id),
  ).length;
  const remainingRoots = categories.filter(
    (c) => !c.parentId && !pendingIds.includes(c.id),
  );

  return (
    <div
      id="delete-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-on-error-container shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              warning
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="delete-modal-title" className="font-title text-title-lg text-dark-navy">
              Delete Category
            </h2>
            <p id="delete-modal-desc" className="font-body text-body-sm text-secondary-text">
              You are about to delete {affected.length}{' '}
              {affected.length === 1 ? 'category' : 'categories'} ({prodCount} assigned products
              {childCount ? `, ${childCount} child categories` : ''}). Products will not be deleted.
            </p>
          </div>
        </div>

        <div id="delete-reassign-wrap" className="flex flex-col gap-1">
          <label
            htmlFor="delete-reassign-select"
            className="font-label text-label-md text-on-surface"
          >
            Reassign Affected Products To
          </label>
          <select
            id="delete-reassign-select"
            value={reassignTarget}
            onChange={(e) => setReassignTarget(e.target.value)}
            className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="uncategorized">Leave Uncategorized</option>
            {remainingRoots.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="delete-cancel-btn"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="delete-confirm-btn"
            type="button"
            onClick={() => onConfirm(reassignTarget)}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg cursor-pointer"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
};
