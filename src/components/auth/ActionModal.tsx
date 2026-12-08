import React, { useState, useEffect } from 'react';
import type { ModalType } from '../../types';

interface ActionModalProps {
  modalType: ModalType;
  selectedPlan?: string;
  onClose: () => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  modalType,
  selectedPlan = 'Professional',
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [plan, setPlan] = useState(selectedPlan);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPlan(selectedPlan);
    setError('');
    setSubmitted(false);
  }, [modalType, selectedPlan]);

  useEffect(() => {
    if (!modalType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [modalType, onClose]);

  if (!modalType) return null;

  const isInfoModal =
    modalType === 'documentation' ||
    modalType === 'privacy' ||
    modalType === 'terms' ||
    modalType === 'about';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    if (modalType === 'sign-in' && password.trim().length < 6) {
      setError('Please enter your workspace password (minimum 6 characters).');
      return;
    }

    if (
      (modalType === 'get-started' || modalType === 'contact-sales') &&
      !name.trim()
    ) {
      setError('Please enter your full name.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-navy/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface border border-border rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-background flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {modalType === 'sign-in'
                  ? 'login'
                  : modalType === 'contact-sales'
                  ? 'support_agent'
                  : modalType === 'get-started'
                  ? 'workspaces'
                  : 'menu_book'}
              </span>
            </span>
            <h2 id="modal-title" className="font-title text-title-lg text-dark-navy">
              {modalType === 'sign-in' && 'Sign In to MATJARIX'}
              {modalType === 'get-started' && 'Create Your Workspace'}
              {modalType === 'contact-sales' && 'Contact Velnix Sales'}
              {modalType === 'documentation' && 'MATJARIX Documentation'}
              {modalType === 'privacy' && 'Privacy Policy'}
              {modalType === 'terms' && 'Terms of Service'}
              {modalType === 'about' && 'About Velnix Solutions'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded text-slate-warm hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {isInfoModal ? (
            <div className="flex flex-col gap-4">
              {modalType === 'documentation' && (
                <>
                  <p className="font-body text-body-md text-slate-warm">
                    MATJARIX unifies multi-store management, SKU catalog synchronization, inventory threshold alerts, and AI-assisted content drafting through a single workspace.
                  </p>
                  <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-2">
                    <div className="font-title text-title-md text-on-surface">Quick Onboarding Checklist</div>
                    <ul className="flex flex-col gap-1 font-body text-body-sm text-slate-warm">
                      <li>1. Create your organization workspace and invite team seats.</li>
                      <li>2. Connect storefront channels, payment gateways, and shipping providers.</li>
                      <li>3. Import product SKUs and set low-stock alert thresholds.</li>
                      <li>4. Review AI product copy and restock drafts before applying.</li>
                    </ul>
                  </div>
                </>
              )}
              {modalType === 'about' && (
                <p className="font-body text-body-md text-slate-warm">
                  Velnix Solutions builds intelligent operational software for modern multi-channel commerce teams. MATJARIX is our flagship commerce management platform combining centralized operations with human-reviewed AI workflows.
                </p>
              )}
              {modalType === 'privacy' && (
                <p className="font-body text-body-md text-slate-warm">
                  MATJARIX processes store, order, and catalog records strictly within your workspace boundary. AI assistant drafts are generated on demand for team review and are never shared across merchant workspaces.
                </p>
              )}
              {modalType === 'terms' && (
                <p className="font-body text-body-md text-slate-warm">
                  Access to MATJARIX is governed by your selected workspace plan and Velnix Solutions service terms. All automated stock and catalog recommendations require team confirmation before execution.
                </p>
              )}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : submitted ? (
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-container text-on-success-container">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  check_circle
                </span>
              </span>
              <h3 className="font-title text-title-lg text-dark-navy">
                {modalType === 'sign-in'
                  ? 'Workspace Verification Sent'
                  : modalType === 'get-started'
                  ? 'Workspace Request Received'
                  : 'Inquiry Sent to Velnix Sales'}
              </h3>
              <p className="font-body text-body-sm text-slate-warm max-w-sm">
                {modalType === 'sign-in'
                  ? `We sent a sign-in confirmation link for ${email}.`
                  : modalType === 'get-started'
                  ? `Your ${plan} workspace setup details have been prepared for ${email}.`
                  : `Thank you, ${name}. A Velnix Solutions specialist will reach out to ${email} within one business day.`}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-8 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              {modalType !== 'sign-in' && (
                <div>
                  <label htmlFor="modal-name" className="block font-label text-label-md text-on-surface mb-1">
                    Full Name
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nadia Al-Mansoor"
                    className="w-full px-4 py-2 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              <div>
                <label htmlFor="modal-email" className="block font-label text-label-md text-on-surface mb-1">
                  Work Email
                </label>
                <input
                  id="modal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="team@yourbrand.com"
                  className="w-full px-4 py-2 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {modalType === 'sign-in' && (
                <div>
                  <label htmlFor="modal-password" className="block font-label text-label-md text-on-surface mb-1">
                    Password
                  </label>
                  <input
                    id="modal-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              {modalType !== 'sign-in' && (
                <div>
                  <label htmlFor="modal-company" className="block font-label text-label-md text-on-surface mb-1">
                    Store / Company Name
                  </label>
                  <input
                    id="modal-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Flagship Commerce Group"
                    className="w-full px-4 py-2 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              {modalType === 'get-started' && (
                <div>
                  <label htmlFor="modal-plan" className="block font-label text-label-md text-on-surface mb-1">
                    Selected Plan
                  </label>
                  <select
                    id="modal-plan"
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    className="w-full px-4 py-2 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Professional">Professional (Recommended)</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="px-4 py-2 rounded bg-error-container text-on-error-container font-body text-body-sm"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer shadow-sm"
                >
                  {modalType === 'sign-in'
                    ? 'Sign In'
                    : modalType === 'get-started'
                    ? 'Create Workspace'
                    : 'Request Callback'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
