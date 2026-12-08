import { ROLE_PERMISSION_SUMMARIES } from '../data/userRoleData';
import type {
  RbacAuditEvent,
  RbacMemberStatus,
  RbacModulePermission,
  RbacPermissionAction,
  RbacRoleDefinition,
  RbacTeamMember,
} from '../types';

export interface TeamOverviewStats {
  total: number;
  active: number;
  pending: number;
  inactive: number;
}

export function computeTeamOverviewStats(
  members: RbacTeamMember[],
): TeamOverviewStats {
  return {
    total: members.length,
    active: members.filter((m) => m.status === 'Active').length,
    pending: members.filter((m) => m.status === 'Pending').length,
    inactive: members.filter((m) => m.status === 'Inactive').length,
  };
}

export function filterTeamMembers(
  members: RbacTeamMember[],
  searchQuery: string,
  roleFilter: string,
  statusFilter: 'all' | RbacMemberStatus,
): RbacTeamMember[] {
  const q = searchQuery.trim().toLowerCase();
  return members.filter((m) => {
    if (roleFilter !== 'all' && m.role !== roleFilter) return false;
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.stores.toLowerCase().includes(q)
    );
  });
}

export function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  return parts
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function validateInviteMemberInput(
  name: string,
  email: string,
  existingMembers: RbacTeamMember[],
): { nameError?: string; emailError?: string } | null {
  const errors: { nameError?: string; emailError?: string } = {};
  if (!name.trim()) {
    errors.nameError = 'Full name is required.';
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.emailError = 'Enter a valid business email address.';
  } else if (existingMembers.some((m) => m.email.toLowerCase() === cleanEmail)) {
    errors.emailError = `An active or pending invitation already exists for ${cleanEmail}.`;
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

export function createInvitedMember(
  name: string,
  email: string,
  role: string,
  stores: string,
): { member: RbacTeamMember; auditEvent: RbacAuditEvent } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const id = `m-${Date.now()}`;
  const summary =
    ROLE_PERMISSION_SUMMARIES[role] ??
    `Custom permissions scoped to ${stores}.`;

  const member: RbacTeamMember = {
    id,
    initials: getMemberInitials(cleanName),
    name: cleanName,
    email: cleanEmail,
    role,
    stores,
    status: 'Pending',
    lastActive: 'Invited Just now',
    dateAdded: 'Dec 8, 2026',
    permissionSummary: `${summary} (Pending invitation acceptance.)`,
  };

  const auditEvent: RbacAuditEvent = {
    id: `aud-${Date.now()}`,
    title: `New team member invited: ${cleanName} (${role})`,
    detail: `Actor: Layla Al-Rashid · Scope: ${stores}`,
    timestamp: 'Dec 8, 2026 · Just now',
  };

  return { member, auditEvent };
}

export function canDeactivateMember(
  member: RbacTeamMember,
  allMembers: RbacTeamMember[],
): string | null {
  if (member.role === 'Store Owner') {
    const activeOwners = allMembers.filter(
      (m) => m.role === 'Store Owner' && m.status === 'Active',
    );
    if (activeOwners.length <= 1) {
      return 'Cannot deactivate the last active Store Owner.';
    }
  }
  return null;
}

export function toggleMemberActivation(
  members: RbacTeamMember[],
  memberId: string,
): { members: RbacTeamMember[]; nextStatus: RbacMemberStatus; auditEvent: RbacAuditEvent } | null {
  const target = members.find((m) => m.id === memberId);
  if (!target) return null;

  const nextStatus: RbacMemberStatus =
    target.status === 'Inactive' ? 'Active' : 'Inactive';

  const updated = members.map((m) =>
    m.id === memberId ? { ...m, status: nextStatus } : m,
  );

  const auditEvent: RbacAuditEvent = {
    id: `aud-${Date.now()}`,
    title:
      nextStatus === 'Inactive'
        ? `Account deactivated: ${target.name}`
        : `Account reactivated: ${target.name}`,
    detail:
      nextStatus === 'Inactive'
        ? 'Actor: Layla Al-Rashid · Audit history preserved'
        : `Actor: Layla Al-Rashid · Restored ${target.role} access`,
    timestamp: 'Dec 8, 2026 · Just now',
  };

  return { members: updated, nextStatus, auditEvent };
}

export function updateMemberRoleAndScope(
  members: RbacTeamMember[],
  memberId: string,
  nextRole: string,
  nextStores: string,
): { members: RbacTeamMember[]; auditEvent: RbacAuditEvent } | null {
  const target = members.find((m) => m.id === memberId);
  if (!target) return null;

  const summary =
    ROLE_PERMISSION_SUMMARIES[nextRole] ??
    `Manage permissions assigned to ${nextRole}.`;

  const updated = members.map((m) =>
    m.id === memberId
      ? {
          ...m,
          role: nextRole,
          stores: nextStores,
          permissionSummary: summary,
        }
      : m,
  );

  const auditEvent: RbacAuditEvent = {
    id: `aud-${Date.now()}`,
    title: `Role & store access updated for ${target.name}`,
    detail: `Actor: Layla Al-Rashid · Assigned ${nextRole} (${nextStores})`,
    timestamp: 'Dec 8, 2026 · Just now',
  };

  return { members: updated, auditEvent };
}

export function countEnabledPermissions(permissions: RbacModulePermission[]): number {
  return permissions.reduce((sum, row) => {
    return (
      sum +
      (row.view ? 1 : 0) +
      (row.edit ? 1 : 0) +
      (row.approve ? 1 : 0) +
      (row.delete ? 1 : 0)
    );
  }, 0);
}

export function validateCustomRoleInput(
  name: string,
  description: string,
  existingRoles: RbacRoleDefinition[],
): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Role name is required.';
  if (
    existingRoles.some((r) => r.name.toLowerCase() === trimmed.toLowerCase())
  ) {
    return `A role named "${trimmed}" already exists.`;
  }
  if (!description.trim()) {
    return 'Provide a short description of role responsibilities.';
  }
  return null;
}

export function createCustomRole(
  name: string,
  description: string,
  templatePermissions: RbacModulePermission[],
): { role: RbacRoleDefinition; auditEvent: RbacAuditEvent } {
  const cleanName = name.trim();
  const role: RbacRoleDefinition = {
    id: `role-${Date.now()}`,
    name: cleanName,
    kind: 'Custom Role',
    description: description.trim(),
    permissions: templatePermissions.map((p) => ({ ...p })),
  };

  const auditEvent: RbacAuditEvent = {
    id: `aud-${Date.now()}`,
    title: `Custom role created: ${cleanName}`,
    detail: `Actor: Layla Al-Rashid · ${countEnabledPermissions(role.permissions)} permissions configured`,
    timestamp: 'Dec 8, 2026 · Just now',
  };

  return { role, auditEvent };
}

export function toggleRolePermission(
  roles: RbacRoleDefinition[],
  roleId: string,
  moduleId: string,
  action: RbacPermissionAction,
): RbacRoleDefinition[] {
  return roles.map((r) => {
    if (r.id !== roleId) return r;
    return {
      ...r,
      permissions: r.permissions.map((p) =>
        p.moduleId === moduleId ? { ...p, [action]: !p[action] } : p,
      ),
    };
  });
}
