import type {
  PaymentMethodType,
  PaymentProviderName,
  PaymentRefundRecord,
  PaymentRefundStatus,
  PaymentSortBy,
  PaymentTransaction,
  PaymentTransactionStatus,
  ReconciliationStatus,
} from '../types';

export interface PaymentFilterCriteria {
  search: string;
  status: 'all' | PaymentTransactionStatus;
  method: 'all' | PaymentMethodType;
  provider: 'all' | PaymentProviderName;
  store: string;
  sort: PaymentSortBy;
}

export function getPaymentBadgeClass(
  status: PaymentTransactionStatus | PaymentRefundStatus | ReconciliationStatus,
): string {
  if (status === 'Successful' || status === 'Refunded' || status === 'Matched') {
    return 'bg-success-container text-on-success-container';
  }
  if (status === 'Pending' || status === 'Processing' || status === 'Refund Pending') {
    return 'bg-warning-container text-on-warning-container';
  }
  if (
    status === 'Failed' ||
    status === 'Discrepancy Detected' ||
    status === 'Refund Failed'
  ) {
    return 'bg-error-container text-on-error-container';
  }
  return 'bg-background border border-border text-slate-warm';
}

export function filterAndSortTransactions(
  transactions: PaymentTransaction[],
  filters: PaymentFilterCriteria,
): PaymentTransaction[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((t) => {
    if (q) {
      const matchesQuery =
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.ref.toLowerCase().includes(q);
      if (!matchesQuery) return false;
    }
    if (filters.status !== 'all' && t.status !== filters.status) return false;
    if (filters.method !== 'all' && t.methodType !== filters.method) return false;
    if (filters.provider !== 'all' && t.provider !== filters.provider) return false;
    if (filters.store !== 'all' && t.store !== filters.store) return false;
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (filters.sort === 'newest') return b.date.localeCompare(a.date);
    if (filters.sort === 'oldest') return a.date.localeCompare(b.date);
    if (filters.sort === 'highest') return b.amount - a.amount;
    if (filters.sort === 'lowest') return a.amount - b.amount;
    return 0;
  });

  return sorted;
}

export function computeRemainingRefundable(txn: PaymentTransaction): number {
  return Number(Math.max(0, txn.amount - txn.refunded).toFixed(2));
}

export function validateRefundAmount(
  amount: number,
  txn: PaymentTransaction,
): { valid: boolean; error?: string } {
  if (txn.status !== 'Successful') {
    return {
      valid: false,
      error: 'Only successful captured transactions can be refunded.',
    };
  }
  const remaining = computeRemainingRefundable(txn);
  if (remaining <= 0) {
    return { valid: false, error: 'This transaction has already been fully refunded.' };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { valid: false, error: 'Enter a refund amount greater than $0.00.' };
  }
  if (amount > remaining + 0.001) {
    return {
      valid: false,
      error: `Refund amount cannot exceed the remaining balance of $${remaining.toFixed(2)}.`,
    };
  }
  return { valid: true };
}

export function applyTransactionRefund(
  transactions: PaymentTransaction[],
  refunds: PaymentRefundRecord[],
  payload: {
    txnId: string;
    amount: number;
    reason: string;
    dateLabel?: string;
  },
): {
  nextTransactions: PaymentTransaction[];
  nextRefunds: PaymentRefundRecord[];
  createdRefund: PaymentRefundRecord;
} {
  const target = transactions.find((t) => t.id === payload.txnId);
  if (!target) {
    throw new Error(`Transaction ${payload.txnId} not found`);
  }
  const check = validateRefundAmount(payload.amount, target);
  if (!check.valid) {
    throw new Error(check.error ?? 'Invalid refund request');
  }

  const roundedAmount = Number(payload.amount.toFixed(2));
  const nextTransactions = transactions.map((t) =>
    t.id === target.id
      ? {
          ...t,
          refunded: Number(Math.min(t.amount, t.refunded + roundedAmount).toFixed(2)),
        }
      : t,
  );

  const createdRefund: PaymentRefundRecord = {
    id: `REF-${1043 + refunds.length}`,
    txnId: target.id,
    orderId: target.orderId,
    customer: target.customer,
    date: payload.dateLabel ?? 'Mar 30, 2026',
    amount: roundedAmount,
    reason: payload.reason,
    status: 'Refund Pending',
  };

  return {
    nextTransactions,
    nextRefunds: [createdRefund, ...refunds],
    createdRefund,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateTransactionsCsv(transactions: PaymentTransaction[]): string {
  const headers = [
    'Transaction ID',
    'Order ID',
    'Customer',
    'Email',
    'Date',
    'Method',
    'Provider',
    'Store',
    'Amount',
    'Fees',
    'Refunded',
    'Currency',
    'Status',
    'Provider Ref',
  ];

  const rows = transactions.map((t) =>
    [
      t.id,
      `#${t.orderId}`,
      t.customer,
      t.email,
      t.dateLabel,
      t.methodDisplay,
      t.provider,
      t.store,
      t.amount.toFixed(2),
      t.fees.toFixed(2),
      t.refunded.toFixed(2),
      t.currency,
      t.status,
      t.ref,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.join(','), ...rows].join('\n');
}
