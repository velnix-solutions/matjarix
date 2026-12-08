import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_ACCOUNT_PROFILE,
  INITIAL_ACTIVE_SESSIONS,
  INITIAL_APP_PREFERENCES,
  INITIAL_BILLING_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_STORE_CONFIGS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_WORKSPACE_SETTINGS,
  SETTINGS_CATEGORIES,
} from '../data/settingsNotificationsData';
import {
  archiveNotification,
  buildWorkspaceArchivePayload,
  countUnreadNotifications,
  createTeamMemberInvite,
  filterNotifications,
  filterSettingsCategories,
  formatInvoiceDownloadContent,
  markAllNotificationsRead,
  markNotificationRead,
  revokeActiveSession,
  revokeAllOtherSessions,
  validateAccountProfile,
  validateStoreConfig,
  validateTeamInvite,
  validateWebhookUrl,
  validateWorkspaceGeneralSettings,
} from './settingsNotificationsLogic';

test('filterNotifications filters by unread, category, and search query', () => {
  const unread = filterNotifications(INITIAL_NOTIFICATIONS, 'unread', '');
  assert.equal(unread.length, 3);
  assert.ok(unread.every((n) => !n.read));

  const inventory = filterNotifications(INITIAL_NOTIFICATIONS, 'inventory', 'riyadh');
  assert.equal(inventory.length, 1);
  assert.equal(inventory[0].id, 'notif-1');
});

test('marking notifications read and archiving updates unread count accurately', () => {
  assert.equal(countUnreadNotifications(INITIAL_NOTIFICATIONS), 3);

  const afterOne = markNotificationRead(INITIAL_NOTIFICATIONS, 'notif-1', true);
  assert.equal(countUnreadNotifications(afterOne), 2);

  const afterArchive = archiveNotification(afterOne, 'notif-2');
  assert.equal(countUnreadNotifications(afterArchive), 1);

  const afterAll = markAllNotificationsRead(afterArchive);
  assert.equal(countUnreadNotifications(afterAll), 0);
});

test('validateWorkspaceGeneralSettings rejects empty name, invalid email, and invalid website', () => {
  const invalid = validateWorkspaceGeneralSettings({
    ...INITIAL_WORKSPACE_SETTINGS,
    workspaceName: '  ',
    supportEmail: 'not-an-email',
    website: 'ftp://invalid',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.workspaceName);
  assert.ok(invalid.errors.supportEmail);
  assert.ok(invalid.errors.website);

  const valid = validateWorkspaceGeneralSettings(INITIAL_WORKSPACE_SETTINGS);
  assert.equal(valid.valid, true);
});

test('validateAccountProfile and validateStoreConfig catch invalid inputs', () => {
  const badProfile = validateAccountProfile({
    ...INITIAL_ACCOUNT_PROFILE,
    fullName: '',
    email: 'bad',
  });
  assert.equal(badProfile.valid, false);
  assert.ok(badProfile.errors.fullName);
  assert.ok(badProfile.errors.email);

  const goodProfile = validateAccountProfile(INITIAL_ACCOUNT_PROFILE);
  assert.equal(goodProfile.valid, true);

  const badStore = validateStoreConfig({
    ...INITIAL_STORE_CONFIGS[0],
    storeName: '',
    domain: 'invalid_domain',
  });
  assert.equal(badStore.valid, false);
  assert.ok(badStore.errors.storeName);
  assert.ok(badStore.errors.domain);
});

test('filterSettingsCategories matches labels and keywords cleanly', () => {
  assert.equal(filterSettingsCategories(SETTINGS_CATEGORIES, '').length, 9);
  const webhookMatches = filterSettingsCategories(SETTINGS_CATEGORIES, 'webhook');
  assert.ok(webhookMatches.some((c) => c.key === 'integrations'));
  assert.ok(webhookMatches.some((c) => c.key === 'notifications'));
});

test('revokeActiveSession preserves current session and removes target sessions', () => {
  const afterSingle = revokeActiveSession(INITIAL_ACTIVE_SESSIONS, 'sess-ios');
  assert.equal(afterSingle.length, 2);
  assert.ok(afterSingle.some((s) => s.isCurrent));

  // Attempting to revoke the current session is a no-op
  const currentId = INITIAL_ACTIVE_SESSIONS.find((s) => s.isCurrent)!.id;
  const keepCurrent = revokeActiveSession(afterSingle, currentId);
  assert.equal(keepCurrent.length, 2);

  const onlyCurrent = revokeAllOtherSessions(INITIAL_ACTIVE_SESSIONS);
  assert.equal(onlyCurrent.length, 1);
  assert.equal(onlyCurrent[0].isCurrent, true);
});

test('buildWorkspaceArchivePayload and formatInvoiceDownloadContent return formatted exports', () => {
  const jsonArchive = buildWorkspaceArchivePayload({
    general: INITIAL_WORKSPACE_SETTINGS,
    stores: INITIAL_STORE_CONFIGS,
    account: INITIAL_ACCOUNT_PROFILE,
    preferences: INITIAL_APP_PREFERENCES,
    format: 'JSON',
  });
  assert.match(jsonArchive.filename, /\.json$/);
  const parsed = JSON.parse(jsonArchive.content);
  assert.equal(parsed.workspace.workspaceName, 'Velnix Retail Group');
  assert.equal(parsed.stores.length, INITIAL_STORE_CONFIGS.length);

  const csvArchive = buildWorkspaceArchivePayload({
    general: INITIAL_WORKSPACE_SETTINGS,
    stores: INITIAL_STORE_CONFIGS,
    account: INITIAL_ACCOUNT_PROFILE,
    preferences: INITIAL_APP_PREFERENCES,
    format: 'CSV',
  });
  assert.match(csvArchive.filename, /\.csv$/);
  assert.match(csvArchive.content, /Northside Flagship/);

  const invoiceText = formatInvoiceDownloadContent(
    INITIAL_BILLING_INVOICES[0],
    INITIAL_WORKSPACE_SETTINGS.workspaceName,
    INITIAL_WORKSPACE_SETTINGS.legalEntity,
  );
  assert.match(invoiceText, /INV-2026-12/);
  assert.match(invoiceText, /\$1,428\.00/);
});

test('validateTeamInvite catches duplicates and creates normalized invite record', () => {
  const dupErr = validateTeamInvite('Layla', 'layla@velnixretail.com', INITIAL_TEAM_MEMBERS);
  assert.match(dupErr ?? '', /already exists/);

  const okErr = validateTeamInvite('Sami Al-Harbi', 'Sami@VelnixRetail.com', INITIAL_TEAM_MEMBERS);
  assert.equal(okErr, null);

  const member = createTeamMemberInvite('Sami Al-Harbi', 'Sami@VelnixRetail.com', 'Operations Manager');
  assert.equal(member.email, 'sami@velnixretail.com');
  assert.equal(member.status, 'Pending Invite');
});

test('validateWebhookUrl requires https scheme', () => {
  assert.match(validateWebhookUrl('http://example.com/hook') ?? '', /HTTPS/);
  assert.equal(validateWebhookUrl('https://hooks.velnixretail.com/matjarix'), null);
});
