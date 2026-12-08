import React, { useEffect } from 'react';

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onStayEditing: () => void;
  onDiscardAndLeave: () => void;
}

export const UnsavedChangesModal: React.FC<UnsavedChangesModalProps> = ({
  isOpen,
  onStayEditing,
  onDiscardAndLeave,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStayEditing();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onStayEditing]);

  if (!isOpen) return null;

  return (
    <div
      id="unsaved-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-navy/60 p-4"
      onClick={onStayEditing}
    >
      <div
        className="bg-surface border border-border rounded-lg shadow-xl w-full max-w-md p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warning-container text-warning shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              warning
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="unsaved-title" className="font-title text-title-lg text-dark-navy">
              Discard Unsaved Changes?
            </h2>
            <p className="font-body text-body-sm text-secondary-text">
              You have unsaved product changes. Leaving now will discard them.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            id="stay-editing-btn"
            type="button"
            onClick={onStayEditing}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Keep Editing
          </button>
          <button
            type="button"
            onClick={onDiscardAndLeave}
            className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-md cursor-pointer"
          >
            Discard &amp; Leave
          </button>
        </div>
      </div>
    </div>
  );
};
