import type {
  BillingInvoiceRecord,
  NotificationFilterTab,
  StoreOperationalConfig,
  TeamMemberRole,
  WorkspaceAccountProfile,
  WorkspaceActiveSession,
  WorkspaceAppPreferences,
  WorkspaceGeneralSettings,
  WorkspaceNotification,
  WorkspaceTeamMember,
} from '../types';
import type { SettingsCategoryNavItem } from '../data/settingsNotificationsData';

export function filterNotifications(
  notifications: WorkspaceNotification[],
  activeTab: NotificationFilterTab,
  searchQuery: string,
): WorkspaceNotification[] {
  const q = searchQuery.trim().toLowerCase();
  return notifications.filter((item) => {
    if (item.archived) return false;
    if (activeTab === 'unread' && item.read) return false;
    if (
      activeTab !== 'all' &&
      activeTab !== 'unread' &&
      item.category !== activeTab
    ) {
      return false;
    }
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q) ||
      item.storeName.toLowerCase().includes(q)
    );
  });
}

export function countUnreadNotifications(notifications: WorkspaceNotification[]): number {
  return notifications.filter((n) => !n.archived && !n.read).length;
}

export function markNotificationRead(
  notifications: WorkspaceNotification[],
  id: string,
  read = true,
): WorkspaceNotification[] {
  return notifications.map((n) => (n.id === id ? { ...n, read } : n));
}

export function markAllNotificationsRead(
  notifications: WorkspaceNotification[],
): WorkspaceNotification[] {
  return notifications.map((n) => (n.archived ? n : { ...n, read: true }));
}

export function archiveNotification(
  notifications: WorkspaceNotification[],
  id: string,
): WorkspaceNotification[] {
  return notifications.map((n) => (n.id === id ? { ...n, archived: true } : n));
}

export function validateWorkspaceGeneralSettings(
  settings: WorkspaceGeneralSettings,
): { valid: boolean; errors: Partial<Record<keyof WorkspaceGeneralSettings, string>> } {
  const errors: Partial<Record<keyof WorkspaceGeneralSettings, string>> = {};
  if (!settings.workspaceName.trim()) {
    errors.workspaceName = 'Workspace name is required.';
  }
  if (!settings.legalEntity.trim()) {
    errors.legalEntity = 'Legal business name is required.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(settings.supportEmail.trim())) {
    errors.supportEmail = 'Enter a valid business email address.';
  }
  if (
    settings.website &&
    settings.website.trim() &&
    !/^https?:\/\/[a-zA-Z0-9.-]+/.test(settings.website.trim())
  ) {
    errors.website = 'Website URL must start with http:// or https://.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAccountProfile(
  profile: WorkspaceAccountProfile,
): { valid: boolean; errors: Partial<Record<keyof WorkspaceAccountProfile, string>> } {
  const errors: Partial<Record<keyof WorkspaceAccountProfile, string>> = {};
  if (!profile.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!profile.jobTitle.trim()) {
    errors.jobTitle = 'Job title is required.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStoreConfig(
  store: StoreOperationalConfig,
): { valid: boolean; errors: Partial<Record<'storeName' | 'domain', string>> } {
  const errors: Partial<Record<'storeName' | 'domain', string>> = {};
  if (!store.storeName.trim()) {
    errors.storeName = 'Store name is required.';
  }
  if (!store.domain.trim() || !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(store.domain.trim())) {
    errors.domain = 'Enter a valid storefront domain (e.g., northside.velnix.com).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterSettingsCategories(
  categories: SettingsCategoryNavItem[],
  searchQuery: string,
): SettingsCategoryNavItem[] {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return categories;
  return categories.filter(
    (cat) =>
      cat.label.toLowerCase().includes(q) ||
      cat.keywords.toLowerCase().includes(q),
  );
}

export function revokeActiveSession(
  sessions: WorkspaceActiveSession[],
  sessionId: string,
): WorkspaceActiveSession[] {
  return sessions.filter((s) => s.id !== sessionId || s.isCurrent);
}

export function revokeAllOtherSessions(
  sessions: WorkspaceActiveSession[],
): WorkspaceActiveSession[] {
  return sessions.filter((s) => s.isCurrent);
}

export function validateTeamInvite(
  name: string,
  email: string,
  existingMembers: WorkspaceTeamMember[],
): string | null {
  if (!name.trim()) return 'Full name is required.';
  const trimmedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return 'Enter a valid work email address.';
  }
  if (existingMembers.some((m) => m.email.toLowerCase() === trimmedEmail)) {
    return 'A team member with this email already exists.';
  }
  return null;
}

export function createTeamMemberInvite(
  name: string,
  email: string,
  role: TeamMemberRole,
): WorkspaceTeamMember {
  return {
    id: `tm-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    status: 'Pending Invite',
    lastActive: 'Invite sent just now',
  };
}

export function validateWebhookUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return 'Webhook endpoint URL is required.';
  if (!/^https:\/\/[a-zA-Z0-9.-]+/.test(trimmed)) {
    return 'Webhook endpoint must use HTTPS with a valid domain.';
  }
  return null;
}

export function formatInvoiceDownloadContent(
  invoice: BillingInvoiceRecord,
  workspaceName: string,
  legalEntity: string,
): string {
  return [
    'MATJARIX COMMERCE WORKSPACE — BILLING INVOICE',
    '===========================================',
    `Invoice ID:      ${invoice.id}`,
    `Issued Date:     ${invoice.date}`,
    `Workspace:       ${workspaceName}`,
    `Legal Entity:    ${legalEntity}`,
    `Description:     ${invoice.description}`,
    `Amount:          ${invoice.amount}`,
    `Payment Status:  ${invoice.status}`,
    'Payment Method:  Visa •••• 4242',
    '===========================================',
  ].join('\n');
}

export function buildWorkspaceArchivePayload(params: {
  general: WorkspaceGeneralSettings;
  stores: StoreOperationalConfig[];
  account: WorkspaceAccountProfile;
  preferences: WorkspaceAppPreferences;
  format: 'JSON' | 'CSV';
}): { content: string; mimeType: string; filename: string } {
  const stamp = new Date().toISOString().slice(0, 10);
  if (params.format === 'CSV') {
    const header = 'Store ID,Store Name,Domain,Currency,Fulfillment Hub,Checkout Active';
    const rows = params.stores.map(
      (s) =>
        `"${s.storeId}","${s.storeName.replace(/"/g, '""')}","${s.domain}","${s.currency ?? params.general.defaultCurrency}","${s.fulfillmentHub}","${s.checkoutActive ? 'Active' : 'Pending'}"`,
    );
    return {
      content: [header, ...rows].join('\n'),
      mimeType: 'text/csv;charset=utf-8',
      filename: `matjarix-workspace-archive-${stamp}.csv`,
    };
  }
  return {
    content: JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        workspace: params.general,
        accountOwner: params.account,
        stores: params.stores,
        preferences: params.preferences,
      },
      null,
      2,
    ),
    mimeType: 'application/json;charset=utf-8',
    filename: `matjarix-workspace-archive-${stamp}.json`,
  };
}
