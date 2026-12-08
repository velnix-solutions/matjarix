import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_RBAC_MEMBERS,
  INITIAL_RBAC_ROLES,
} from '../data/userRoleData';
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
  validateCustomRoleInput,
  validateInviteMemberInput,
} from './userRoleLogic';

test('computeTeamOverviewStats counts active, pending, and inactive members accurately', () => {
  const stats = computeTeamOverviewStats(INITIAL_RBAC_MEMBERS);
  assert.deepEqual(stats, {
    total: 7,
    active: 5,
    pending: 1,
    inactive: 1,
  });
});

test('filterTeamMembers filters by query, role, and status', () => {
  const byQuery = filterTeamMembers(INITIAL_RBAC_MEMBERS, 'sara.k', 'all', 'all');
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].name, 'Sara Khalid');

  const byRoleAndStatus = filterTeamMembers(
    INITIAL_RBAC_MEMBERS,
    '',
    'Order Manager',
    'Pending',
  );
  assert.equal(byRoleAndStatus.length, 1);
  assert.equal(byRoleAndStatus[0].id, 'm6');
});

test('validateInviteMemberInput rejects blank inputs, bad emails, and duplicates', () => {
  const emptyErr = validateInviteMemberInput('   ', 'bad-email', INITIAL_RBAC_MEMBERS);
  assert.ok(emptyErr?.nameError);
  assert.ok(emptyErr?.emailError);

  const dupErr = validateInviteMemberInput(
    'Sara Duplicate',
    'SARA.K@velnix.com',
    INITIAL_RBAC_MEMBERS,
  );
  assert.equal(dupErr?.nameError, undefined);
  assert.match(dupErr?.emailError ?? '', /already exists/i);

  const valid = validateInviteMemberInput(
    'Nadia Al-Mansoor',
    'nadia@velnix.com',
    INITIAL_RBAC_MEMBERS,
  );
  assert.equal(valid, null);
});

test('createInvitedMember normalizes fields and emits audit log event', () => {
  const { member, auditEvent } = createInvitedMember(
    '  Nadia Al-Mansoor ',
    ' NADIA@velnix.com ',
    'Order Manager',
    'GCC Online Store',
  );
  assert.equal(member.initials, 'NA');
  assert.equal(member.email, 'nadia@velnix.com');
  assert.equal(member.status, 'Pending');
  assert.match(auditEvent.title, /Nadia Al-Mansoor/);
});

test('canDeactivateMember blocks deactivating last active Store Owner', () => {
  const owner = INITIAL_RBAC_MEMBERS.find((m) => m.id === 'm1')!;
  const manager = INITIAL_RBAC_MEMBERS.find((m) => m.id === 'm3')!;

  assert.ok(canDeactivateMember(owner, INITIAL_RBAC_MEMBERS));
  assert.equal(canDeactivateMember(manager, INITIAL_RBAC_MEMBERS), null);
});

test('toggleMemberActivation and updateMemberRoleAndScope mutate state cleanly with audit trails', () => {
  const toggled = toggleMemberActivation(INITIAL_RBAC_MEMBERS, 'm3');
  assert.ok(toggled);
  assert.equal(toggled.nextStatus, 'Inactive');
  assert.equal(
    toggled.members.find((m) => m.id === 'm3')?.status,
    'Inactive',
  );

  const updated = updateMemberRoleAndScope(
    toggled.members,
    'm3',
    'Store Administrator',
    'All Stores (4)',
  );
  assert.ok(updated);
  const tariq = updated.members.find((m) => m.id === 'm3');
  assert.equal(tariq?.role, 'Store Administrator');
  assert.equal(tariq?.stores, 'All Stores (4)');
  assert.match(updated.auditEvent.detail, /Store Administrator/);
});

test('custom role creation and permission matrix toggling update counts accurately', () => {
  const dupErr = validateCustomRoleInput(
    'Store Manager',
    'Desc',
    INITIAL_RBAC_ROLES,
  );
  assert.match(dupErr ?? '', /already exists/i);

  const { role } = createCustomRole(
    'Fulfillment Supervisor',
    'Handles daily carrier handoffs',
    INITIAL_RBAC_ROLES[0].permissions,
  );
  const initialCount = countEnabledPermissions(role.permissions);
  const nextRoles = toggleRolePermission(
    [...INITIAL_RBAC_ROLES, role],
    role.id,
    'products',
    'delete',
  );
  const updatedRole = nextRoles.find((r) => r.id === role.id)!;
  assert.equal(countEnabledPermissions(updatedRole.permissions), initialCount + 1);
});
