import { SHIPPING_BASELINE_METRICS } from '../data/shippingData';
import type {
  EligibleOrderForShipment,
  ShipmentRecord,
  ShipmentStatus,
  ShippingMainTab,
  ShippingProviderName,
  ShippingSortBy,
} from '../types';

export function getShipmentBadgeClass(status: ShipmentStatus): string {
  if (status === 'Delivered') {
    return 'bg-success-container text-on-success-container';
  }
  if (status === 'In Transit' || status === 'Out for Delivery') {
    return 'bg-accent text-on-accent';
  }
  if (status === 'Ready to Ship' || status === 'Label Created') {
    return 'bg-warning-container text-on-warning-container';
  }
  if (status === 'Delivery Failed' || status === 'Returned') {
    return 'bg-error-container text-on-error-container';
  }
  return 'bg-background border border-border text-slate-warm';
}

export interface ShipmentFilterOptions {
  tab: ShippingMainTab;
  search: string;
  status: 'all' | ShipmentStatus;
  provider: 'all' | ShippingProviderName;
  store: string;
  sort: ShippingSortBy;
}

export function filterAndSortShipments(
  shipments: ShipmentRecord[],
  options: ShipmentFilterOptions,
): ShipmentRecord[] {
  const q = options.search.trim().toLowerCase();

  const filtered = shipments.filter((s) => {
    if (options.tab === 'Ready to Ship' && s.status !== 'Ready to Ship') return false;
    if (
      options.tab === 'In Transit' &&
      s.status !== 'In Transit' &&
      s.status !== 'Out for Delivery'
    ) {
      return false;
    }
    if (options.tab === 'Delivered' && s.status !== 'Delivered') return false;
    if (
      options.tab === 'exceptions' &&
      s.status !== 'Delivery Failed' &&
      s.status !== 'Returned'
    ) {
      return false;
    }

    if (q) {
      const hay = `${s.id} ${s.orderId} ${s.tracking} ${s.customer} ${s.email} ${s.dest}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (options.status !== 'all' && s.status !== options.status) return false;
    if (options.provider !== 'all' && s.provider !== options.provider) return false;
    if (options.store !== 'all' && s.store !== options.store) return false;
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (options.sort === 'newest') return b.shipDate.localeCompare(a.shipDate);
    if (options.sort === 'oldest') return a.shipDate.localeCompare(b.shipDate);
    if (options.sort === 'eta') return a.etaSort.localeCompare(b.etaSort);
    return 0;
  });

  return sorted;
}

export interface ShippingTabCounts {
  all: number;
  readyToShip: number;
  inTransit: number;
  delivered: number;
  exceptions: number;
}

export function computeShippingTabCounts(shipments: ShipmentRecord[]): ShippingTabCounts {
  return {
    all: shipments.length,
    readyToShip: shipments.filter((s) => s.status === 'Ready to Ship').length,
    inTransit: shipments.filter(
      (s) => s.status === 'In Transit' || s.status === 'Out for Delivery',
    ).length,
    delivered: shipments.filter((s) => s.status === 'Delivered').length,
    exceptions: shipments.filter(
      (s) => s.status === 'Delivery Failed' || s.status === 'Returned',
    ).length,
  };
}

export function computeLiveShippingSummary(
  shipments: ShipmentRecord[],
  initialCount: number,
) {
  const addedCount = Math.max(0, shipments.length - initialCount);
  const addedReady = shipments
    .slice(0, addedCount)
    .filter((s) => s.status === 'Ready to Ship').length;

  return {
    totalShipments: SHIPPING_BASELINE_METRICS.totalShipments + addedCount,
    readyToShip: SHIPPING_BASELINE_METRICS.readyToShip + addedReady,
    inTransit: SHIPPING_BASELINE_METRICS.inTransit,
    delivered: SHIPPING_BASELINE_METRICS.delivered,
    exceptions: SHIPPING_BASELINE_METRICS.exceptions,
  };
}

export interface CreateShipmentInput {
  order: EligibleOrderForShipment;
  carrier: ShippingProviderName;
  weightKg: number;
}

export function validateCreateShipmentWeight(weightKg: number): string | null {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    return 'Enter a package weight greater than 0 kg.';
  }
  if (weightKg > 150) {
    return 'Single parcel weight cannot exceed 150 kg.';
  }
  return null;
}

export function createShipmentRecord(
  existingShipments: ShipmentRecord[],
  input: CreateShipmentInput,
): ShipmentRecord {
  const maxNum = existingShipments.reduce((max, item) => {
    const parsed = Number(item.id.replace(/\D/g, '')) || 44910;
    return Math.max(max, parsed);
  }, 44910);
  const nextId = `SHP-${maxNum + 1}`;
  const serviceName =
    input.carrier === 'DHL Express'
      ? 'Express Worldwide'
      : input.carrier === 'Aramex'
        ? 'Priority Parcel'
        : 'International Priority';

  return {
    id: nextId,
    orderId: input.order.orderId,
    customer: input.order.customer,
    email: input.order.email,
    dest: input.order.dest,
    provider: input.carrier,
    tracking: 'PENDING-LABEL',
    method: serviceName,
    shipDate: '2026-03-30',
    eta: 'Apr 3, 2026',
    etaSort: '2026-04-03',
    status: 'Ready to Ship',
    store: input.order.store,
    weightKg: Number(input.weightKg.toFixed(1)),
    labelGenerated: false,
    events: [
      {
        title: `Shipment Created (${input.weightKg.toFixed(1)} kg)`,
        time: 'Mar 30, 2026 · Just now',
        loc: 'MATJARIX Dispatch',
        source: 'System',
      },
    ],
  };
}

function csvCell(val: string | number): string {
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateShipmentsCsv(shipments: ShipmentRecord[]): string {
  const headers = [
    'Shipment ID',
    'Order ID',
    'Customer',
    'Destination',
    'Store',
    'Carrier',
    'Tracking Number',
    'Est. Delivery',
    'Status',
  ];
  const rows = shipments.map((s) =>
    [
      s.id,
      `#${s.orderId}`,
      s.customer,
      s.dest,
      s.store,
      s.provider,
      s.tracking,
      s.eta,
      s.status,
    ]
      .map(csvCell)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}

export function generateTrackingReportCsv(shipments: ShipmentRecord[]): string {
  const headers = [
    'Shipment ID',
    'Tracking Number',
    'Carrier',
    'Status',
    'Latest Event',
    'Latest Timestamp',
  ];
  const rows = shipments.map((s) => {
    const latest = s.events[0];
    return [
      s.id,
      s.tracking,
      s.provider,
      s.status,
      latest ? `${latest.title} (${latest.loc})` : 'Pending',
      latest ? latest.time : s.shipDate,
    ]
      .map(csvCell)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}
