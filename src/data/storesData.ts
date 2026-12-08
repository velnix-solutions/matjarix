import type { ManagedStore } from '../types';

export const INITIAL_MANAGED_STORES: ManagedStore[] = [
  {
    id: 's1',
    abbr: 'NF',
    name: 'Northside Flagship',
    domain: 'northside.matjarix.store',
    type: 'Electronics',
    status: 'Active',
    products: 428,
    orders: 1240,
    created: 'Jan 14, 2025',
    activity: '12m ago',
    sortOrder: 1,
  },
  {
    id: 's2',
    abbr: 'GC',
    name: 'GCC Online Store',
    domain: 'gcc.matjarix.store',
    type: 'Fashion & Apparel',
    status: 'Active',
    products: 312,
    orders: 984,
    created: 'Mar 02, 2025',
    activity: '34m ago',
    sortOrder: 2,
  },
  {
    id: 's3',
    abbr: 'EU',
    name: 'EU Direct',
    domain: 'eu.matjarix.store',
    type: 'Home & Lifestyle',
    status: 'Pending Setup',
    products: 64,
    orders: 0,
    created: 'Nov 18, 2025',
    activity: '2h ago',
    sortOrder: 3,
  },
  {
    id: 's4',
    abbr: 'VO',
    name: 'Velnix Outlet',
    domain: 'outlet.matjarix.store',
    type: 'Beauty & Personal Care',
    status: 'Inactive',
    products: 156,
    orders: 622,
    created: 'Jun 09, 2024',
    activity: '14d ago',
    sortOrder: 4,
  },
];

export const STORE_BUSINESS_TYPES = [
  'Retail',
  'Fashion & Apparel',
  'Electronics',
  'Grocery',
  'Beauty & Personal Care',
  'Home & Lifestyle',
  'Wholesale',
  'Other',
] as const;

export const STORE_FILTER_TYPES = [
  'Electronics',
  'Fashion & Apparel',
  'Home & Lifestyle',
  'Beauty & Personal Care',
  'Retail',
] as const;

export const STORE_COUNTRIES = [
  'United States',
  'United Arab Emirates',
  'Saudi Arabia',
  'United Kingdom',
  'Germany',
] as const;

export const STORE_CURRENCIES = [
  'USD ($)',
  'AED (د.إ)',
  'SAR (﷼)',
  'EUR (€)',
  'GBP (£)',
] as const;

export const STORE_TIMEZONES = [
  'UTC-05:00 Eastern',
  'UTC+04:00 Gulf',
  'UTC+00:00 London',
  'UTC+01:00 Central Europe',
] as const;

export const STORE_LANGUAGES = ['English', 'Arabic', 'French', 'German'] as const;
