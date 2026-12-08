import React, { useEffect, useState } from 'react';
import { getCustomerInitials, getCustomerStatusBadgeClass } from '../../data/customersData';
import type { CustomerRecord } from '../../types';

interface CustomerProfileDrawerProps {
  customer: CustomerRecord | null;
  initialTab?: 'activity' | 'notes';
  onClose: () => void;
  onEditCustomer: (customer: CustomerRecord) => void;
  onAddTag: (customer: CustomerRecord) => void;
  onAddNote: (customerId: string, text: string) => void;
  onViewFullProfile: (customer: CustomerRecord) => void;
}

export const CustomerProfileDrawer: React.FC<CustomerProfileDrawerProps> = ({
  customer,
  initialTab = 'activity',
  onClose,
  onEditCustomer,
  onAddTag,
  onAddNote,
  onViewFullProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'notes'>(initialTab);
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, customer?.id]);

  useEffect(() => {
    if (!customer) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [customer, onClose]);

  if (!customer) return null;

  const handleSaveNote = () => {
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddNote(customer.id, trimmed);
    setNoteInput('');
    setActiveTab('notes');
  };

  return (
    <div
      id="profile-drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-customer-name"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-dark-navy/60 flex justify-end"
    >
      <div className="bg-surface w-full max-w-md min-h-screen border-l border-border shadow-xl flex flex-col overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2 sticky top-0 bg-surface z-10">
          <div className="flex items-center gap-2 min-w-0">
            <div
              id="drawer-avatar"
              className="w-10 h-10 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-lg inline-flex items-center justify-center shrink-0"
            >
              {getCustomerInitials(customer)}
            </div>
            <div className="min-w-0">
              <h2
                id="drawer-customer-name"
                className="font-title text-title-md text-dark-navy truncate"
              >
                {customer.firstName} {customer.lastName}
              </h2>
              <p id="drawer-customer-id" className="font-mono text-mono-sm text-secondary-text">
                {customer.id}
              </p>
            </div>
          </div>
          <button
            id="close-drawer-btn"
            type="button"
            onClick={onClose}
            aria-label="Close customer preview"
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
              className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${getCustomerStatusBadgeClass(
                customer.status,
              )}`}
            >
              {customer.status}
            </span>
            <span
              id="drawer-reg-date"
              className="font-body text-body-sm text-secondary-text tabular-nums"
            >
              Member since {customer.sinceLabel}
            </span>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-slate-warm">Orders</span>
              <span
                id="drawer-orders"
                className="font-title text-title-md text-dark-navy tabular-nums"
              >
                {customer.orders}
              </span>
            </div>
            <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-slate-warm">Total Spent</span>
              <span
                id="drawer-spent"
                className="font-title text-title-md text-dark-navy tabular-nums"
              >
                ${customer.spent.toFixed(2)}
              </span>
            </div>
            <div className="bg-background border border-border rounded p-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-slate-warm">Last Order</span>
              <span
                id="drawer-last-order"
                className="font-label text-label-md text-dark-navy tabular-nums"
              >
                {customer.lastOrderLabel}
              </span>
            </div>
          </div>

          {/* Contact & Addresses */}
          <div className="border border-border rounded-md p-4 flex flex-col gap-2">
            <h3 className="font-label text-label-md text-dark-navy">Contact &amp; Store</h3>
            <div className="text-body-sm flex flex-col gap-1">
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Email</span>
                <span id="drawer-email" className="text-on-surface truncate">
                  {customer.email}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Phone</span>
                <span id="drawer-phone" className="text-on-surface tabular-nums">
                  {customer.phone}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Primary Store</span>
                <span id="drawer-store" className="text-on-surface">
                  {customer.store}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-secondary-text">Shipping</span>
                <span id="drawer-address" className="text-on-surface text-right">
                  {customer.address}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <h3 className="font-label text-label-md text-dark-navy">Customer Tags</h3>
              <button
                id="drawer-add-tag-btn"
                type="button"
                onClick={() => onAddTag(customer)}
                className="font-label text-label-sm text-primary hover:underline cursor-pointer"
              >
                + Add Tag
              </button>
            </div>
            <div id="drawer-tags" className="flex flex-wrap gap-1">
              {customer.tags.length > 0 ? (
                customer.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="font-body text-body-sm text-secondary-text">
                  No tags assigned
                </span>
              )}
            </div>
          </div>

          {/* Customer Activity vs Internal Notes Tabs */}
          <div className="border-t border-border pt-4 flex flex-col gap-2">
            <div className="flex items-center gap-1 border-b border-border" role="tablist">
              <button
                id="tab-activity-btn"
                type="button"
                role="tab"
                aria-selected={activeTab === 'activity'}
                onClick={() => setActiveTab('activity')}
                className={`px-2 py-1 border-b-2 font-label text-label-md cursor-pointer ${
                  activeTab === 'activity'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-secondary-text hover:text-dark-navy'
                }`}
              >
                Customer Activity
              </button>
              <button
                id="tab-notes-btn"
                type="button"
                role="tab"
                aria-selected={activeTab === 'notes'}
                onClick={() => setActiveTab('notes')}
                className={`px-2 py-1 border-b-2 font-label text-label-md cursor-pointer ${
                  activeTab === 'notes'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-secondary-text hover:text-dark-navy'
                }`}
              >
                Internal Notes
              </button>
            </div>

            {activeTab === 'activity' ? (
              <ol id="drawer-activity-list" className="flex flex-col gap-2">
                {customer.activity.map((act, idx) => (
                  <li
                    key={`${act.type}-${idx}`}
                    className="bg-background border border-border rounded p-2 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-label text-label-sm text-dark-navy">{act.type}</span>
                      <span className="font-mono text-mono-sm text-slate-warm tabular-nums">
                        {act.time}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-slate-warm">{act.desc}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <div id="drawer-notes-panel" className="flex flex-col gap-2">
                <div id="drawer-notes-list" className="flex flex-col gap-1">
                  {customer.notes.length > 0 ? (
                    customer.notes.map((n, idx) => (
                      <div
                        key={`${n.time}-${idx}`}
                        className="bg-background border border-border rounded p-2 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-label text-label-sm text-dark-navy">
                            {n.author}
                          </span>
                          <span className="font-mono text-mono-sm text-slate-warm tabular-nums">
                            {n.time}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface">{n.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-body-sm text-secondary-text">
                      No internal notes yet.
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <input
                    id="drawer-note-input"
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveNote();
                      }
                    }}
                    placeholder="Add a private team note..."
                    className="flex-1 px-2 py-1 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                  <button
                    id="drawer-save-note-btn"
                    type="button"
                    onClick={handleSaveNote}
                    className="px-3 py-1 rounded bg-dark-navy text-on-dark-navy hover:bg-dark-navy-muted font-label text-label-sm cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border bg-background flex items-center justify-between gap-2 sticky bottom-0">
          <button
            id="drawer-edit-btn"
            type="button"
            onClick={() => onEditCustomer(customer)}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
          >
            Edit Customer
          </button>
          <button
            id="drawer-full-profile-btn"
            type="button"
            onClick={() => onViewFullProfile(customer)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
          >
            View Full Profile
          </button>
        </div>
      </div>
    </div>
  );
};
