import React, { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_RBAC_AUDIT_LOG,
  INITIAL_RBAC_MEMBERS,
  INITIAL_RBAC_ROLES,
  ROLE_FILTER_OPTIONS,
} from '../../data/userRoleData';
import type {
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
  RbacAuditEvent,
  RbacMainTab,
  RbacMemberStatus,
  RbacPermissionAction,
  RbacPreviewState,
  RbacRoleDefinition,
  RbacTeamMember,
  SettingsTabKey,
} from '../../types';
import {
  canDeactivateMember,
  computeTeamOverviewStats,
  countEnabledPermissions,
  createCustomRole,
  createInvitedMember,
  filterTeamMembers,
  toggleMemberActivation,
  toggleRolePermission,
  updateMemberRoleAndScope,
} from '../../utils/userRoleLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  CreateCustomRoleModal,
  DeactivateMemberModal,
  EditMemberAccessModal,
  InviteMemberModal,
} from './UserRoleModals';

interface UserRoleManagementPageProps {
  initialTab?: RbacMainTab;
  unreadNotificationsCount?: number;
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments: () => void;
  onNavigateShipping: () => void;
  onNavigateMarketing: () => void;
  onNavigateAiAssistant: () => void;
  onNavigateAnalytics: () => void;
  onNavigateNotifications: () => void;
  onNavigateSettings: (tab?: SettingsTabKey) => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

function getStatusBadgeClasses(status: RbacMemberStatus): string {
  if (status === 'Active') return 'bg-success-container text-on-success-container';
  if (status === 'Pending') return 'bg-warning-container text-on-warning-container';
  return 'bg-surface-subtle text-slate-warm';
}

export const UserRoleManagementPage: React.FC<UserRoleManagementPageProps> = ({
  initialTab = 'members',
  unreadNotificationsCount = 3,
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateShipping,
  onNavigateMarketing,
  onNavigateAiAssistant,
  onNavigateAnalytics,
  onNavigateNotifications,
  onNavigateSettings,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const [mainTab, setMainTab] = useState<RbacMainTab>(initialTab);
  const [previewState, setPreviewState] = useState<RbacPreviewState>('live');

  const [members, setMembers] = useState<RbacTeamMember[]>(INITIAL_RBAC_MEMBERS);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    INITIAL_RBAC_MEMBERS[0].id,
  );
  const [memberSearch, setMemberSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RbacMemberStatus>('all');

  const [roles, setRoles] = useState<RbacRoleDefinition[]>(INITIAL_RBAC_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    INITIAL_RBAC_ROLES[0].id,
  );
  const [auditLog, setAuditLog] = useState<RbacAuditEvent[]>(
    INITIAL_RBAC_AUDIT_LOG,
  );

  // Modals & Toast
  const [inviteOpen, setInviteOpen] = useState(false);
  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<RbacTeamMember | null>(null);
  const [deactivatingMember, setDeactivatingMember] =
    useState<RbacTeamMember | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setMainTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const combinedSearch = (memberSearch || globalSearch).trim();

  const overviewStats = useMemo(
    () => computeTeamOverviewStats(members),
    [members],
  );

  const filteredMembers = useMemo(
    () => filterTeamMembers(members, combinedSearch, roleFilter, statusFilter),
    [members, combinedSearch, roleFilter, statusFilter],
  );

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? members[0],
    [members, selectedMemberId],
  );

  const activeRoleDefinition = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0],
    [roles, selectedRoleId],
  );

  const customRoleNames = useMemo(
    () => roles.filter((r) => r.kind === 'Custom Role').map((r) => r.name),
    [roles],
  );

  const allRoleFilterOptions = useMemo(
    () => Array.from(new Set([...ROLE_FILTER_OPTIONS, ...customRoleNames])),
    [customRoleNames],
  );

  const handleInviteSubmit = (
    name: string,
    email: string,
    role: string,
    stores: string,
  ) => {
    const { member, auditEvent } = createInvitedMember(
      name,
      email,
      role,
      stores,
    );
    setMembers((prev) => [member, ...prev]);
    setSelectedMemberId(member.id);
    setAuditLog((prev) => [auditEvent, ...prev]);
    setInviteOpen(false);
    setPreviewState('live');
    setMainTab('members');
    setToastMessage(`Invitation sent to ${member.email}`);
  };

  const handleSaveMemberAccess = (
    memberId: string,
    nextRole: string,
    nextStores: string,
  ) => {
    const res = updateMemberRoleAndScope(members, memberId, nextRole, nextStores);
    if (!res) return;
    setMembers(res.members);
    setAuditLog((prev) => [res.auditEvent, ...prev]);
    setEditingMember(null);
    setToastMessage(`Updated role & store access for ${selectedMember.name}`);
  };

  const handleRequestToggleStatus = (member: RbacTeamMember) => {
    if (member.status === 'Inactive') {
      const res = toggleMemberActivation(members, member.id);
      if (!res) return;
      setMembers(res.members);
      setAuditLog((prev) => [res.auditEvent, ...prev]);
      setToastMessage(`${member.name} reactivated`);
      return;
    }
    const blocker = canDeactivateMember(member, members);
    if (blocker) {
      setToastMessage(blocker);
      return;
    }
    setDeactivatingMember(member);
  };

  const handleConfirmDeactivate = () => {
    if (!deactivatingMember) return;
    const res = toggleMemberActivation(members, deactivatingMember.id);
    if (res) {
      setMembers(res.members);
      setAuditLog((prev) => [res.auditEvent, ...prev]);
      setToastMessage(`Account deactivated for ${deactivatingMember.name}`);
    }
    setDeactivatingMember(null);
  };

  const handleCreateCustomRole = (
    name: string,
    description: string,
    templateRoleId: string,
  ) => {
    const template =
      roles.find((r) => r.id === templateRoleId) ?? roles[0];
    const { role, auditEvent } = createCustomRole(
      name,
      description,
      template.permissions,
    );
    setRoles((prev) => [...prev, role]);
    setSelectedRoleId(role.id);
    setAuditLog((prev) => [auditEvent, ...prev]);
    setCreateRoleOpen(false);
    setToastMessage(`Custom role "${role.name}" saved`);
  };

  const handleTogglePermission = (
    moduleId: string,
    action: RbacPermissionAction,
  ) => {
    setRoles((prev) =>
      toggleRolePermission(prev, activeRoleDefinition.id, moduleId, action),
    );
  };

  const handleSaveRoleMatrix = () => {
    const enabledCount = countEnabledPermissions(
      activeRoleDefinition.permissions,
    );
    const event: RbacAuditEvent = {
      id: `aud-${Date.now()}`,
      title: `Permissions updated for ${activeRoleDefinition.name}`,
      detail: `Actor: Layla Al-Rashid · ${enabledCount} module permissions active`,
      timestamp: 'Dec 8, 2026 · Just now',
    };
    setAuditLog((prev) => [event, ...prev]);
    setToastMessage(`Role permissions updated for ${activeRoleDefinition.name}`);
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <DashboardSidebar
        activePage={mainTab === 'roles' ? 'roles' : 'users'}
        unreadNotificationsCount={unreadNotificationsCount}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAiAssistant={onNavigateAiAssistant}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateNotifications={onNavigateNotifications}
        onNavigateSettings={onNavigateSettings}
        onNavigateUsers={(tab) => {
          setPreviewState('live');
          setMainTab(tab ?? 'members');
        }}
        onNavigateSection={(_id, label) => setToastMessage(`${label} section active.`)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          unreadCount={unreadNotificationsCount}
          onNavigateNotifications={onNavigateNotifications}
          onNavigateSettings={() => onNavigateSettings('general')}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={setToastMessage}
          onSignOut={onSignOut}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-md p-4 border border-primary bg-accent text-on-accent flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-md">{toastMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Dismiss notification"
                className="text-on-accent hover:opacity-75 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                User &amp; Role Management
              </h1>
              <p className="font-body text-body-sm text-slate-warm text-pretty">
                Manage your team, assign responsibilities, and control access to your commerce operations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPreviewState('live');
                  setMainTab('roles');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Manage Roles</span>
              </button>

              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  person_add
                </span>
                <span>Invite Team Member</span>
              </button>
            </div>
          </section>

          {/* Team Overview KPI Cards */}
          <section
            aria-label="Team Overview"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
          >
            <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-subtle text-dark-navy shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    groups
                  </span>
                </span>
                <span className="font-label text-label-sm text-slate-warm whitespace-nowrap">
                  Workspace
                </span>
              </div>
              <div>
                <h2 className="font-label text-label-md text-slate-warm">
                  Total Members
                </h2>
                <p className="font-headline text-headline-sm text-dark-navy tabular-nums mt-1">
                  {overviewStats.total}
                </p>
              </div>
            </article>

            <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-success-container text-on-success-container shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    verified_user
                  </span>
                </span>
                <span className="font-label text-label-sm text-success whitespace-nowrap">
                  Valid Access
                </span>
              </div>
              <div>
                <h2 className="font-label text-label-md text-slate-warm">
                  Active Members
                </h2>
                <p className="font-headline text-headline-sm text-success tabular-nums mt-1">
                  {overviewStats.active}
                </p>
              </div>
            </article>

            <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-warning-container text-on-warning-container shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    mail
                  </span>
                </span>
                <span className="font-label text-label-sm text-warning whitespace-nowrap">
                  Awaiting
                </span>
              </div>
              <div>
                <h2 className="font-label text-label-md text-slate-warm">
                  Pending Invitations
                </h2>
                <p className="font-headline text-headline-sm text-warning tabular-nums mt-1">
                  {overviewStats.pending}
                </p>
              </div>
            </article>

            <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2 h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-subtle text-slate-warm shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person_off
                  </span>
                </span>
                <span className="font-label text-label-sm text-slate-warm whitespace-nowrap">
                  Disabled
                </span>
              </div>
              <div>
                <h2 className="font-label text-label-md text-slate-warm">
                  Inactive Members
                </h2>
                <p className="font-headline text-headline-sm text-dark-navy tabular-nums mt-1">
                  {overviewStats.inactive}
                </p>
              </div>
            </article>
          </section>

          {/* Primary Navigation Tabs & Preview State Switcher */}
          <section className="bg-surface border border-border rounded-md p-2 flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1"
              role="tablist"
              aria-label="User and Role sections"
            >
              {(
                [
                  { key: 'members', label: 'Team Members' },
                  { key: 'roles', label: 'Roles & Permissions' },
                  { key: 'audit', label: 'Audit History' },
                ] as const
              ).map((tab) => {
                const active = mainTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setPreviewState('live');
                      setMainTab(tab.key);
                    }}
                    className={`px-4 py-1.5 rounded font-label text-label-md cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-dark-navy text-on-dark-navy'
                        : 'text-slate-warm hover:bg-surface-subtle'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <span className="font-label text-label-sm text-slate-warm uppercase mr-1">
                State:
              </span>
              {(
                [
                  { key: 'live', label: 'Live' },
                  { key: 'loading', label: 'Loading' },
                  { key: 'empty', label: 'Empty Team' },
                  { key: 'unauthorized', label: 'Unauthorized' },
                  { key: 'error', label: 'Error' },
                ] as const
              ).map((st) => {
                const active = previewState === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setPreviewState(st.key)}
                    className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-background text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Special States */}
          {previewState === 'loading' && (
            <section
              aria-label="Loading directory"
              className="bg-surface border border-border rounded-md p-6 flex flex-col gap-3 animate-pulse"
            >
              <div className="h-5 w-48 rounded bg-surface-subtle" />
              <div className="h-12 w-full rounded bg-surface-subtle" />
              <div className="h-12 w-full rounded bg-surface-subtle" />
              <div className="h-12 w-full rounded bg-surface-subtle" />
            </section>
          )}

          {previewState === 'empty' && (
            <section className="bg-surface border border-border rounded-md p-12 flex flex-col items-center justify-center text-center gap-3">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent text-on-accent">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  group_add
                </span>
              </span>
              <h2 className="font-headline text-title-lg text-dark-navy">
                Build Your Team
              </h2>
              <p className="font-body text-body-sm text-slate-warm max-w-md">
                Invite your team members and assign roles to manage your store operations securely.
              </p>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
              >
                Invite Team Member
              </button>
            </section>
          )}

          {previewState === 'unauthorized' && (
            <section className="bg-warning-container border border-warning rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-title-lg text-warning shrink-0" aria-hidden="true">
                  lock
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-warning-container">
                    Administrator Access Required
                  </h2>
                  <p className="font-body text-body-sm text-on-warning-container">
                    Only Store Owners and Store Administrators can invite users or modify role permissions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewState('live')}
                className="px-4 py-2 rounded bg-surface border border-border text-on-surface font-label text-label-md cursor-pointer shrink-0 whitespace-nowrap"
              >
                Back to Live View
              </button>
            </section>
          )}

          {previewState === 'error' && (
            <section className="bg-error-container border border-error rounded-md p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-title-lg text-error shrink-0" aria-hidden="true">
                  error
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-on-error-container">
                    Unable to load team directory
                  </h2>
                  <p className="font-body text-body-sm text-on-error-container">
                    Network timeout while fetching workspace members. Please retry.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewState('live')}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md cursor-pointer shrink-0 whitespace-nowrap"
              >
                Retry
              </button>
            </section>
          )}

          {/* LIVE WORKSPACE */}
          {previewState === 'live' && (
            <div className="flex flex-col gap-6">
              {/* TAB 1: Team Members + Right-Side Member Detail Panel */}
              {mainTab === 'members' && (
                <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
                  {/* Left: Filters + Table / Mobile Cards */}
                  <div className="bg-surface border border-border rounded-md overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      <div className="relative sm:col-span-2 lg:col-span-2">
                        <span
                          className="material-symbols-outlined text-title-md text-slate-warm absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        >
                          search
                        </span>
                        <input
                          type="search"
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          aria-label="Search members by name or email"
                          placeholder="Search name or email..."
                          className="w-full pl-10 pr-4 py-1.5 rounded border border-border bg-background text-on-surface placeholder:text-slate-warm font-body text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                      </div>

                      <select
                        aria-label="Filter by role"
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-3 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Roles</option>
                        {allRoleFilterOptions.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value as 'all' | RbacMemberStatus)
                        }
                        className="px-3 py-1.5 rounded border border-border bg-background text-on-surface font-body text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>

                    {filteredMembers.length === 0 ? (
                      <div className="p-10 text-center flex flex-col items-center gap-2">
                        <p className="font-title text-title-md text-dark-navy">
                          No matching team members
                        </p>
                        <p className="font-body text-body-sm text-slate-warm">
                          Adjust your search query or clear filters to view all workspace members.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberSearch('');
                            setGlobalSearch('');
                            setRoleFilter('all');
                            setStatusFilter('all');
                          }}
                          className="mt-1 px-3 py-1.5 rounded border border-border hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-border bg-background">
                                <th className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                  Member
                                </th>
                                <th className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                  Role
                                </th>
                                <th className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                  Store Access
                                </th>
                                <th className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                  Status
                                </th>
                                <th className="hidden xl:table-cell px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                  Last Active
                                </th>
                                <th className="px-3 py-2.5 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border font-body text-body-sm">
                              {filteredMembers.map((member) => {
                                const isSel = member.id === selectedMember.id;
                                return (
                                  <tr
                                    key={member.id}
                                    onClick={() => setSelectedMemberId(member.id)}
                                    className={`cursor-pointer ${
                                      isSel ? 'bg-accent-subtle' : 'hover:bg-background'
                                    }`}
                                  >
                                    <td className="px-3 py-2.5">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-sm shrink-0">
                                          {member.initials}
                                        </span>
                                        <div className="min-w-0">
                                          <p className="font-label text-label-md text-dark-navy truncate max-w-[145px]">
                                            {member.name}
                                          </p>
                                          <p className="font-body text-body-sm text-slate-warm truncate max-w-[145px]">
                                            {member.email}
                                          </p>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap font-label text-label-md text-dark-navy">
                                      {member.role}
                                    </td>
                                    <td
                                      className="px-3 py-2.5 text-slate-warm max-w-[140px] truncate"
                                      title={member.stores}
                                    >
                                      {member.stores}
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap">
                                      <span
                                        className={`px-2 py-0.5 rounded font-label text-label-sm ${getStatusBadgeClasses(
                                          member.status,
                                        )}`}
                                      >
                                        {member.status}
                                      </span>
                                    </td>
                                    <td className="hidden xl:table-cell px-3 py-2.5 whitespace-nowrap tabular-nums text-slate-warm">
                                      {member.lastActive}
                                    </td>
                                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedMemberId(member.id);
                                        }}
                                        aria-label={`View details for ${member.name}`}
                                        className="px-2.5 py-1 rounded border border-border bg-surface hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer"
                                      >
                                        View
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="md:hidden divide-y divide-border">
                          {filteredMembers.map((member) => {
                            const isSel = member.id === selectedMember.id;
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => setSelectedMemberId(member.id)}
                                className={`w-full text-left p-4 flex flex-col gap-1.5 cursor-pointer ${
                                  isSel ? 'bg-accent-subtle' : 'hover:bg-background'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 w-full">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-sm shrink-0">
                                      {member.initials}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="font-label text-label-md text-dark-navy truncate">
                                        {member.name}
                                      </p>
                                      <p className="font-body text-body-sm text-slate-warm truncate">
                                        {member.email}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded font-label text-label-sm shrink-0 ${getStatusBadgeClasses(
                                      member.status,
                                    )}`}
                                  >
                                    {member.status}
                                  </span>
                                </div>
                                <p className="font-body text-body-sm text-slate-warm">
                                  {member.role} · {member.stores}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right: Member Detail Panel */}
                  <aside
                    aria-label="Member Details"
                    className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4 lg:sticky lg:top-24"
                  >
                    <div className="flex items-center gap-3 pb-3 border-b border-border">
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-dark-navy text-on-dark-navy font-label text-label-md shrink-0">
                        {selectedMember.initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-headline text-title-md text-dark-navy truncate">
                          {selectedMember.name}
                        </h2>
                        <p className="font-body text-body-sm text-slate-warm truncate">
                          {selectedMember.email}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-label text-label-sm whitespace-nowrap ${getStatusBadgeClasses(
                          selectedMember.status,
                        )}`}
                      >
                        {selectedMember.status}
                      </span>
                    </div>

                    <dl className="rounded border border-border bg-background p-3 flex flex-col gap-2 font-body text-body-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-warm">Assigned Role</dt>
                        <dd className="font-label text-dark-navy text-right">
                          {selectedMember.role}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-warm">Store Access</dt>
                        <dd className="font-label text-on-surface text-right">
                          {selectedMember.stores}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-warm">Last Active</dt>
                        <dd className="tabular-nums text-on-surface text-right">
                          {selectedMember.lastActive}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-warm">Date Added</dt>
                        <dd className="tabular-nums text-on-surface text-right">
                          {selectedMember.dateAdded}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-slate-warm uppercase">
                        Permission Summary
                      </span>
                      <p className="font-body text-body-sm text-on-surface bg-accent-subtle border border-border rounded p-3">
                        {selectedMember.permissionSummary}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingMember(selectedMember)}
                        className="w-full px-4 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                      >
                        Change Role &amp; Store Access
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestToggleStatus(selectedMember)}
                        className="w-full px-4 py-2 rounded border border-error bg-error-container text-on-error-container hover:bg-error hover:text-on-error font-label text-label-md cursor-pointer"
                      >
                        {selectedMember.status === 'Inactive'
                          ? 'Reactivate Account'
                          : 'Deactivate Account'}
                      </button>
                    </div>
                  </aside>
                </section>
              )}

              {/* TAB 2: Roles & Permissions */}
              {mainTab === 'roles' && (
                <section className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Roles &amp; Permission Matrix
                      </h2>
                      <p className="font-body text-body-sm text-slate-warm">
                        Configure module-level permissions for system and custom roles.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCreateRoleOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add_moderator
                      </span>
                      <span>Create Custom Role</span>
                    </button>
                  </div>

                  {/* Selectable Role Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roles.map((roleDef) => {
                      const isSelected = roleDef.id === activeRoleDefinition.id;
                      const assignedCount = members.filter(
                        (m) => m.role === roleDef.name,
                      ).length;
                      const permCount = countEnabledPermissions(
                        roleDef.permissions,
                      );

                      return (
                        <button
                          key={roleDef.id}
                          type="button"
                          onClick={() => setSelectedRoleId(roleDef.id)}
                          aria-pressed={isSelected}
                          className={`text-left bg-surface rounded-md p-4 flex flex-col justify-between gap-2 cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-2 border-primary bg-accent-subtle/40'
                              : 'border border-border hover:border-primary/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 w-full">
                            <h3 className="font-headline text-title-md text-dark-navy">
                              {roleDef.name}
                            </h3>
                            <span
                              className={`font-label text-label-sm ${
                                roleDef.kind === 'System Role'
                                  ? 'text-primary'
                                  : 'text-slate-warm'
                              }`}
                            >
                              {roleDef.kind}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-slate-warm">
                            {roleDef.description}
                          </p>
                          <p className="font-label text-label-sm text-dark-navy mt-1 tabular-nums">
                            {assignedCount}{' '}
                            {assignedCount === 1
                              ? 'assigned member'
                              : 'assigned members'}{' '}
                            · {permCount} permissions
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Permission Matrix */}
                  <article className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-headline text-title-md text-dark-navy">
                          Editing Permissions: {activeRoleDefinition.name}
                        </h3>
                        <p className="font-body text-body-sm text-slate-warm">
                          Sensitive operations (Delete, Export) are highlighted separately.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveRoleMatrix}
                        className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Save Role Permissions
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-border bg-background">
                            <th className="px-4 py-3 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                              Module
                            </th>
                            <th className="px-4 py-3 font-label text-label-sm text-slate-warm uppercase text-center whitespace-nowrap">
                              View
                            </th>
                            <th className="px-4 py-3 font-label text-label-sm text-slate-warm uppercase text-center whitespace-nowrap">
                              Create / Edit
                            </th>
                            <th className="px-4 py-3 font-label text-label-sm text-slate-warm uppercase text-center whitespace-nowrap">
                              Publish / Approve
                            </th>
                            <th className="px-4 py-3 font-label text-label-sm text-error uppercase text-center whitespace-nowrap">
                              Delete / Export
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border font-body text-body-sm">
                          {activeRoleDefinition.permissions.map((perm) => (
                            <tr key={perm.moduleId} className="hover:bg-background/60">
                              <td className="px-4 py-3 font-label text-dark-navy">
                                {perm.moduleName}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${perm.moduleName} View`}
                                  checked={perm.view}
                                  onChange={() =>
                                    handleTogglePermission(perm.moduleId, 'view')
                                  }
                                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${perm.moduleName} Create or Edit`}
                                  checked={perm.edit}
                                  onChange={() =>
                                    handleTogglePermission(perm.moduleId, 'edit')
                                  }
                                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${perm.moduleName} Publish or Approve`}
                                  checked={perm.approve}
                                  onChange={() =>
                                    handleTogglePermission(
                                      perm.moduleId,
                                      'approve',
                                    )
                                  }
                                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${perm.moduleName} Delete or Export`}
                                  checked={perm.delete}
                                  onChange={() =>
                                    handleTogglePermission(perm.moduleId, 'delete')
                                  }
                                  className="w-4 h-4 rounded border-border text-error focus:ring-error cursor-pointer"
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </article>
                </section>
              )}

              {/* TAB 3: Audit History */}
              {mainTab === 'audit' && (
                <section className="flex flex-col gap-4">
                  <article className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-border">
                      <h2 className="font-headline text-title-lg text-dark-navy">
                        Administrative Audit History
                      </h2>
                      <p className="font-body text-body-sm text-slate-warm">
                        Immutable log of invitations, role changes, store access updates, and account status changes.
                      </p>
                    </div>
                    <ul className="divide-y divide-border font-body text-body-sm">
                      {auditLog.map((entry) => (
                        <li
                          key={entry.id}
                          className="px-6 py-4 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-label text-dark-navy">
                              {entry.title}
                            </p>
                            <p className="text-slate-warm">{entry.detail}</p>
                          </div>
                          <span className="font-label text-label-sm text-slate-warm tabular-nums">
                            {entry.timestamp}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      <InviteMemberModal
        open={inviteOpen}
        existingMembers={members}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInviteSubmit}
      />

      <EditMemberAccessModal
        member={editingMember}
        customRoleNames={customRoleNames}
        onClose={() => setEditingMember(null)}
        onSave={handleSaveMemberAccess}
        onOpenRoleMatrix={() => setMainTab('roles')}
      />

      <CreateCustomRoleModal
        open={createRoleOpen}
        existingRoles={roles}
        onClose={() => setCreateRoleOpen(false)}
        onCreateRole={handleCreateCustomRole}
      />

      <DeactivateMemberModal
        member={deactivatingMember}
        onClose={() => setDeactivatingMember(null)}
        onConfirm={handleConfirmDeactivate}
      />
    </div>
  );
};
