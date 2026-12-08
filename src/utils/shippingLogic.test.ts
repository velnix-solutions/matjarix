import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ELIGIBLE_ORDERS_FOR_SHIPMENT,
  INITIAL_SHIPMENTS,
} from '../data/shippingData';
import {
  computeShippingTabCounts,
  createShipmentRecord,
  filterAndSortShipments,
  generateShipmentsCsv,
  validateCreateShipmentWeight,
} from './shippingLogic';

test('filterAndSortShipments filters by tab, provider, and search query', () => {
  const inTransit = filterAndSortShipments(INITIAL_SHIPMENTS, {
    tab: 'In Transit',
    search: '',
    status: 'all',
    provider: 'all',
    store: 'all',
    sort: 'newest',
  });
  assert.equal(inTransit.length, 3); // 2 In Transit + 1 Out for Delivery

  const aramexMatch = filterAndSortShipments(INITIAL_SHIPMENTS, {
    tab: 'all',
    search: 'ARX-55019283',
    status: 'all',
    provider: 'Aramex',
    store: 'all',
    sort: 'newest',
  });
  assert.equal(aramexMatch.length, 1);
  assert.equal(aramexMatch[0].id, 'SHP-44909');
});

test('filterAndSortShipments sorts by ETA ascending', () => {
  const sorted = filterAndSortShipments(INITIAL_SHIPMENTS, {
    tab: 'all',
    search: '',
    status: 'all',
    provider: 'all',
    store: 'all',
    sort: 'eta',
  });
  assert.equal(sorted[0].etaSort, '2026-03-27');
  assert.equal(sorted[sorted.length - 1].etaSort, '2026-04-04');
});

test('computeShippingTabCounts tallies each workflow category accurately', () => {
  const counts = computeShippingTabCounts(INITIAL_SHIPMENTS);
  assert.deepEqual(counts, {
    all: 6,
    readyToShip: 1,
    inTransit: 3,
    delivered: 1,
    exceptions: 1,
  });
});

test('createShipmentRecord and validateCreateShipmentWeight behave deterministically', () => {
  assert.notEqual(validateCreateShipmentWeight(0), null);
  assert.equal(validateCreateShipmentWeight(1.4), null);

  const created = createShipmentRecord(INITIAL_SHIPMENTS, {
    order: ELIGIBLE_ORDERS_FOR_SHIPMENT[0],
    carrier: 'DHL Express',
    weightKg: 1.4,
  });
  assert.equal(created.id, 'SHP-44911');
  assert.equal(created.orderId, 'ORD-88419');
  assert.equal(created.status, 'Ready to Ship');
  assert.equal(created.tracking, 'PENDING-LABEL');
});

test('generateShipmentsCsv escapes commas cleanly', () => {
  const csv = generateShipmentsCsv([INITIAL_SHIPMENTS[0]]);
  assert.match(csv, /^Shipment ID,Order ID,Customer,Destination/);
  assert.match(csv, /SHP-44910,#ORD-88413,Elena Rostova,"Stockholm, Sweden"/);
});
