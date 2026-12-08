import React, { useEffect, useState } from 'react';
import {
  ROLE_FILTER_OPTIONS,
  STORE_SCOPE_OPTIONS,
} from '../../data/userRoleData';
import type { RbacRoleDefinition, RbacTeamMember } from '../../types';
import {
  validateCustomRoleInput,
  validateInviteMemberInput,
} from '../../utils/userRoleLogic';

interface InviteMemberModalProps {
  open: boolean;
  existingMembers: RbacTeamMember[];
  onClose: () => void;
  onInvite: (name: string, email: string, role: string, stores: string) => void;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  open,
  existingMembers,
  onClose,
  onInvite,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Store Manager');
  const [stores, setStores] = useState('All Stores (4)');
  const [errors, setErrors] = useState<{
    nameError?: string;
    emailError?: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setEmail('');
      setRole('Store Manager');
      setStores('All Stores (4)');
      setErrors(null);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInviteMemberInput(name, email, existingMembers);
    if (validation) {
      setErrors(validation);
      return;
    }
    setErrors(null);
    onInvite(name, email, role, stores);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="invite-modal-title"
              className="font-headline text-title-lg text-dark-navy"
            >
              Invite Team Member
            </h2>
            <p className="font-body text-body-sm text-slate-warm">
              Invitation links expire in 7 days and require email verification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invitation modal"
            className="w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="inv-name"
              className="font-label text-label-md text-on-surface"
            >
              Full Name
            </label>
            <input
              id="inv-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nadia Al-Mansoor"
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors?.nameError && (
              <p role="alert" className="font-body text-body-sm text-error">
                {errors.nameError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="inv-email"
              className="font-label text-label-md text-on-surface"
            >
              Business Email Address
            </label>
            <input
              id="inv-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nadia@velnix.com"
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors?.emailError && (
              <p role="alert" className="font-body text-body-sm text-error">
                {errors.emailError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="inv-role"
              className="font-label text-label-md text-on-surface"
            >
              Assign Role
            </label>
            <select
              id="inv-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <option value="Store Manager">
                Store Manager — Day-to-day store operations
              </option>
              <option value="Store Administrator">
                Store Administrator — Store config &amp; admin
              </option>
              <option value="Product Manager">
                Product Manager — Catalog &amp; categories
              </option>
              <option value="Inventory Manager">
                Inventory Manager — Stock &amp; warehouses
              </option>
              <option value="Order Manager">
                Order Manager — Fulfillment &amp; orders
              </option>
              <option value="Marketing Manager">
                Marketing Manager — Campaigns &amp; coupons
              </option>
              <option value="Analyst">
                Analyst — Read-only analytics &amp; reports
              </option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="inv-store"
              className="font-label text-label-md text-on-surface"
            >
              Store Access Scope
            </label>
            <select
              id="inv-store"
              value={stores}
              onChange={(e) => setStores(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <option value="All Stores (4)">All Stores (Workspace-wide)</option>
              <option value="Northside Flagship">Northside Flagship only</option>
              <option value="GCC Online Store">GCC Online Store only</option>
              <option value="EU Direct">EU Direct only</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Send Invitation
          </button>
        </div>
      </form>
    </div>
  );
};

interface EditMemberAccessModalProps {
  member: RbacTeamMember | null;
  customRoleNames: string[];
  onClose: () => void;
  onSave: (memberId: string, nextRole: string, nextStores: string) => void;
  onOpenRoleMatrix: () => void;
}

export const EditMemberAccessModal: React.FC<EditMemberAccessModalProps> = ({
  member,
  customRoleNames,
  onClose,
  onSave,
  onOpenRoleMatrix,
}) => {
  const [role, setRole] = useState(member?.role ?? 'Store Manager');
  const [stores, setStores] = useState(member?.stores ?? 'All Stores (4)');

  useEffect(() => {
    if (member) {
      setRole(member.role);
      setStores(member.stores);
    }
  }, [member]);

  if (!member) return null;

  const allRoleOptions = Array.from(
    new Set([...ROLE_FILTER_OPTIONS, ...customRoleNames, member.role]),
  );
  const allStoreOptions = Array.from(
    new Set([...STORE_SCOPE_OPTIONS, member.stores]),
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(member.id, role, stores);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-access-title"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="edit-access-title"
              className="font-headline text-title-lg text-dark-navy"
            >
              Change Role &amp; Store Access
            </h2>
            <p className="font-body text-body-sm text-slate-warm">
              Updating permissions for {member.name} ({member.email})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role assignment modal"
            className="w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="edit-member-role"
              className="font-label text-label-md text-on-surface"
            >
              Assigned Role
            </label>
            <select
              id="edit-member-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={member.role === 'Store Owner'}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm disabled:opacity-60 focus:outline-none focus:border-primary"
            >
              {allRoleOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {member.role === 'Store Owner' && (
              <p className="font-body text-body-sm text-secondary-text">
                Primary Store Owner role cannot be reassigned directly.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="edit-member-stores"
              className="font-label text-label-md text-on-surface"
            >
              Store Access Scope
            </label>
            <select
              id="edit-member-stores"
              value={stores}
              onChange={(e) => setStores(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            >
              {allStoreOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRoleMatrix();
            }}
            className="font-label text-label-sm text-primary hover:underline cursor-pointer"
          >
            Edit Permission Matrix
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
            >
              Save Assignment
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

interface CreateCustomRoleModalProps {
  open: boolean;
  existingRoles: RbacRoleDefinition[];
  onClose: () => void;
  onCreateRole: (name: string, description: string, templateRoleId: string) => void;
}

export const CreateCustomRoleModal: React.FC<CreateCustomRoleModalProps> = ({
  open,
  existingRoles,
  onClose,
  onCreateRole,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [templateRoleId, setTemplateRoleId] = useState(
    existingRoles[0]?.id ?? '',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setTemplateRoleId(existingRoles[0]?.id ?? '');
      setError(null);
    }
  }, [open, existingRoles]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateCustomRoleInput(name, description, existingRoles);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onCreateRole(name, description, templateRoleId);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-role-title"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-surface border border-border rounded-md shadow-xl max-w-lg w-full p-6 flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <h2
            id="create-role-title"
            className="font-headline text-title-lg text-dark-navy"
          >
            Create Custom Role
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom role modal"
            className="w-8 h-8 rounded text-slate-warm hover:bg-surface-subtle inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-role-name"
              className="font-label text-label-md text-on-surface"
            >
              Role Name
            </label>
            <input
              id="new-role-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fulfillment Supervisor"
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-role-desc"
              className="font-label text-label-md text-on-surface"
            >
              Role Description
            </label>
            <textarea
              id="new-role-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe responsibilities and store boundaries..."
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-role-template"
              className="font-label text-label-md text-on-surface"
            >
              Copy Base Permissions From
            </label>
            <select
              id="new-role-template"
              value={templateRoleId}
              onChange={(e) => setTemplateRoleId(e.target.value)}
              className="px-3 py-2 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            >
              {existingRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="font-body text-body-sm text-error">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Save Custom Role
          </button>
        </div>
      </form>
    </div>
  );
};

interface DeactivateMemberModalProps {
  member: RbacTeamMember | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeactivateMemberModal: React.FC<DeactivateMemberModalProps> = ({
  member,
  onClose,
  onConfirm,
}) => {
  if (!member) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-navy/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deact-title"
    >
      <div className="bg-surface border border-border rounded-md shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
        <h2 id="deact-title" className="font-headline text-title-lg text-dark-navy">
          Deactivate {member.name}?
        </h2>
        <p className="font-body text-body-sm text-slate-warm">
          This immediately revokes workspace access for {member.email} while preserving
          audit history.
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-error text-on-error hover:bg-dark-navy font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Confirm Deactivation
          </button>
        </div>
      </div>
    </div>
  );
};
