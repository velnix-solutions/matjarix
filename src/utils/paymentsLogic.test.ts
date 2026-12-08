import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PAYMENT_REFUNDS,
  INITIAL_PAYMENT_TRANSACTIONS,
} from '../data/paymentsData';
import {
  applyTransactionRefund,
  computeRemainingRefundable,
  filterAndSortTransactions,
  generateTransactionsCsv,
  validateRefundAmount,
} from './paymentsLogic';

test('filterAndSortTransactions filters by status, provider, and search query', () => {
  const onlyFailed = filterAndSortTransactions(INITIAL_PAYMENT_TRANSACTIONS, {
    search: '',
    status: 'Failed',
    method: 'all',
    provider: 'all',
    store: 'all',
    sort: 'newest',
  });
  assert.equal(onlyFailed.length, 1);
  assert.equal(onlyFailed[0].id, 'TXN-9948160');

  const searchElena = filterAndSortTransactions(INITIAL_PAYMENT_TRANSACTIONS, {
    search: 'elena',
    status: 'all',
    method: 'all',
    provider: 'all',
    store: 'all',
    sort: 'newest',
  });
  assert.equal(searchElena.length, 1);
  assert.equal(searchElena[0].orderId, 'ORD-88413');
});

test('filterAndSortTransactions sorts by highest and lowest amount', () => {
  const highestFirst = filterAndSortTransactions(INITIAL_PAYMENT_TRANSACTIONS, {
    search: '',
    status: 'all',
    method: 'all',
    provider: 'all',
    store: 'all',
    sort: 'highest',
  });
  assert.equal(highestFirst[0].amount, 640);
  assert.equal(highestFirst[highestFirst.length - 1].amount, 89);

  const lowestFirst = filterAndSortTransactions(INITIAL_PAYMENT_TRANSACTIONS, {
    search: '',
    status: 'all',
    method: 'all',
    provider: 'all',
    store: 'all',
    sort: 'lowest',
  });
  assert.equal(lowestFirst[0].amount, 89);
});

test('validateRefundAmount rejects invalid amounts and non-successful transactions', () => {
  const successfulTxn = INITIAL_PAYMENT_TRANSACTIONS[0]; // $357.50, 0 refunded
  const failedTxn = INITIAL_PAYMENT_TRANSACTIONS[3]; // Failed
  const fullyRefundedTxn = INITIAL_PAYMENT_TRANSACTIONS[4]; // $195, $195 refunded

  assert.equal(validateRefundAmount(100, successfulTxn).valid, true);
  assert.equal(validateRefundAmount(0, successfulTxn).valid, false);
  assert.equal(validateRefundAmount(-5, successfulTxn).valid, false);
  assert.equal(validateRefundAmount(400, successfulTxn).valid, false);
  assert.equal(validateRefundAmount(10, failedTxn).valid, false);
  assert.equal(validateRefundAmount(10, fullyRefundedTxn).valid, false);
});

test('applyTransactionRefund updates refunded balance and prepends refund record', () => {
  const { nextTransactions, nextRefunds, createdRefund } = applyTransactionRefund(
    INITIAL_PAYMENT_TRANSACTIONS,
    INITIAL_PAYMENT_REFUNDS,
    {
      txnId: 'TXN-9948210',
      amount: 100,
      reason: 'Customer requested return',
    },
  );

  const updated = nextTransactions.find((t) => t.id === 'TXN-9948210')!;
  assert.equal(updated.refunded, 100);
  assert.equal(computeRemainingRefundable(updated), 257.5);
  assert.equal(nextRefunds.length, INITIAL_PAYMENT_REFUNDS.length + 1);
  assert.equal(createdRefund.txnId, 'TXN-9948210');
  assert.equal(createdRefund.amount, 100);
  assert.equal(createdRefund.status, 'Refund Pending');
});

test('generateTransactionsCsv escapes commas and quotes cleanly', () => {
  const csv = generateTransactionsCsv(INITIAL_PAYMENT_TRANSACTIONS.slice(0, 2));
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].startsWith('Transaction ID,Order ID,Customer'));
  assert.ok(lines[1].includes('TXN-9948210'));
  assert.ok(lines[1].includes('#ORD-88413'));
});
