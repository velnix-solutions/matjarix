import type {
  RbacAuditEvent,
  RbacRoleDefinition,
  RbacTeamMember,
} from '../types';

export const ROLE_PERMISSION_SUMMARIES: Record<string, string> = {
  'Store Owner':
    'Full workspace control across all stores, billing, and role administration.',
  'Store Administrator':
    'Store configuration, team invitations, and operational oversight.',
  'Store Manager':
    'Day-to-day catalog, order, and inventory operations for assigned storefronts.',
  'Product Manager':
    'Create, edit, organize, and publish catalog products and category hierarchies.',
  'Inventory Manager':
    'Adjust stock, manage warehouse transfers, and review low-stock alerts.',
  'Order Manager':
    'Process orders, generate shipping labels, and manage fulfillment returns.',
  'Marketing Manager':
    'Create campaigns, manage discount coupons, and view marketing attribution.',
  Analyst:
    'Read-only access to Analytics & Reports, export CSVs, and operational KPIs.',
};

export const INITIAL_RBAC_MEMBERS: RbacTeamMember[] = [
  {
    id: 'm1',
    initials: 'LA',
    name: 'Layla Al-Rashid',
    email: 'layla@velnix.com',
    role: 'Store Owner',
    stores: 'All Stores (4)',
    status: 'Active',
    lastActive: 'Today, 04:48 AM',
    dateAdded: 'Jan 12, 2025',
    permissionSummary: ROLE_PERMISSION_SUMMARIES['Store Owner'],
  },
  {
    id: 'm2',
    initials: 'SK',
    name: 'Sara Khalid',
    email: 'sara.k@velnix.com',
    role: 'Store Administrator',
    stores: 'All Stores (4)',
    status: 'Active',
    lastActive: 'Today, 03:15 AM',
    dateAdded: 'Feb 04, 2025',
    permissionSummary: ROLE_PERMISSION_SUMMARIES['Store Administrator'],
  },
  {
    id: 'm3',
    initials: 'TM',
    name: 'Tariq Mansoor',
    email: 'tariq@velnix.com',
    role: 'Store Manager',
    stores: 'Northside Flagship',
    status: 'Active',
    lastActive: 'Yesterday',
    dateAdded: 'Apr 19, 2025',
    permissionSummary:
      'Manage products, orders, and inventory for Northside Flagship.',
  },
  {
    id: 'm4',
    initials: 'FA',
    name: 'Fatima Al-Zahrani',
    email: 'fatima@velnix.com',
    role: 'Inventory Manager',
    stores: 'Northside Flagship, GCC Online Store',
    status: 'Active',
    lastActive: 'Dec 6, 2026',
    dateAdded: 'Jun 11, 2025',
    permissionSummary: ROLE_PERMISSION_SUMMARIES['Inventory Manager'],
  },
  {
    id: 'm5',
    initials: 'DK',
    name: 'Daniel Klein',
    email: 'daniel.k@velnix.com',
    role: 'Marketing Manager',
    stores: 'EU Direct',
    status: 'Active',
    lastActive: 'Dec 5, 2026',
    dateAdded: 'Sep 02, 2025',
    permissionSummary: ROLE_PERMISSION_SUMMARIES['Marketing Manager'],
  },
  {
    id: 'm6',
    initials: 'OH',
    name: 'Omar Haddad',
    email: 'omar.h@velnix.com',
    role: 'Order Manager',
    stores: 'GCC Online Store',
    status: 'Pending',
    lastActive: 'Invited Dec 7',
    dateAdded: 'Dec 7, 2026',
    permissionSummary: ROLE_PERMISSION_SUMMARIES['Order Manager'],
  },
  {
    id: 'm7',
    initials: 'RY',
    name: 'Rami Youssef',
    email: 'rami.y@velnix.com',
    role: 'Analyst',
    stores: 'All Stores (4)',
    status: 'Inactive',
    lastActive: 'Nov 28, 2026',
    dateAdded: 'Mar 15, 2025',
    permissionSummary:
      'Read-only access to Analytics & Reports (account deactivated).',
  },
];

export const INITIAL_RBAC_ROLES: RbacRoleDefinition[] = [
  {
    id: 'role-store-manager',
    name: 'Store Manager',
    kind: 'System Role',
    description: 'Day-to-day store operations across assigned storefronts.',
    permissions: [
      {
        moduleId: 'products',
        moduleName: 'Products & Categories',
        view: true,
        edit: true,
        approve: true,
        delete: false,
      },
      {
        moduleId: 'inventory',
        moduleName: 'Inventory & Stock',
        view: true,
        edit: true,
        approve: true,
        delete: false,
      },
      {
        moduleId: 'orders',
        moduleName: 'Orders & Shipping',
        view: true,
        edit: true,
        approve: true,
        delete: true,
      },
      {
        moduleId: 'payments',
        moduleName: 'Payments & Refunds',
        view: true,
        edit: true,
        approve: true,
        delete: false,
      },
      {
        moduleId: 'analytics',
        moduleName: 'Analytics & AI Assistant',
        view: true,
        edit: true,
        approve: true,
        delete: false,
      },
    ],
  },
  {
    id: 'role-inventory-manager',
    name: 'Inventory Manager',
    kind: 'System Role',
    description: 'Stock levels, warehouse adjustments, and reorder workflows.',
    permissions: [
      {
        moduleId: 'products',
        moduleName: 'Products & Categories',
        view: true,
        edit: false,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'inventory',
        moduleName: 'Inventory & Stock',
        view: true,
        edit: true,
        approve: true,
        delete: true,
      },
      {
        moduleId: 'orders',
        moduleName: 'Orders & Shipping',
        view: true,
        edit: false,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'payments',
        moduleName: 'Payments & Refunds',
        view: false,
        edit: false,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'analytics',
        moduleName: 'Analytics & AI Assistant',
        view: true,
        edit: false,
        approve: false,
        delete: false,
      },
    ],
  },
  {
    id: 'role-gcc-lead',
    name: 'GCC Operations Lead',
    kind: 'Custom Role',
    description:
      'Orders, shipping, and customer support scoped to GCC Online Store.',
    permissions: [
      {
        moduleId: 'products',
        moduleName: 'Products & Categories',
        view: true,
        edit: true,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'inventory',
        moduleName: 'Inventory & Stock',
        view: true,
        edit: true,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'orders',
        moduleName: 'Orders & Shipping',
        view: true,
        edit: true,
        approve: true,
        delete: false,
      },
      {
        moduleId: 'payments',
        moduleName: 'Payments & Refunds',
        view: true,
        edit: false,
        approve: false,
        delete: false,
      },
      {
        moduleId: 'analytics',
        moduleName: 'Analytics & AI Assistant',
        view: true,
        edit: true,
        approve: false,
        delete: false,
      },
    ],
  },
];

export const INITIAL_RBAC_AUDIT_LOG: RbacAuditEvent[] = [
  {
    id: 'aud-1',
    title: 'New team member invited: Omar Haddad (Order Manager)',
    detail: 'Actor: Layla Al-Rashid · Scope: GCC Online Store',
    timestamp: 'Dec 7, 2026 · 02:14 PM',
  },
  {
    id: 'aud-2',
    title: 'Store access updated for Sara Khalid',
    detail: 'Actor: Layla Al-Rashid · Added EU Direct (Read-only)',
    timestamp: 'Dec 4, 2026 · 11:05 AM',
  },
  {
    id: 'aud-3',
    title: 'Account deactivated: Rami Youssef',
    detail: 'Actor: Layla Al-Rashid · Audit history preserved',
    timestamp: 'Nov 28, 2026 · 05:40 PM',
  },
];

export const ROLE_FILTER_OPTIONS = [
  'Store Owner',
  'Store Administrator',
  'Store Manager',
  'Product Manager',
  'Inventory Manager',
  'Order Manager',
  'Marketing Manager',
  'Analyst',
];

export const STORE_SCOPE_OPTIONS = [
  'All Stores (4)',
  'Northside Flagship',
  'GCC Online Store',
  'EU Direct',
];
