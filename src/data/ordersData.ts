import type {
  OrderCommunicationEntry,
  OrderInternalNote,
  OrderLineItem,
  OrderRecord,
  OrderTimelineEvent,
} from '../types';

export const ORDER_STORES = [
  'Northside Flagship',
  'GCC Online Store',
  'EU Direct',
] as const;

export const INITIAL_ORDERS_DATA: OrderRecord[] = [
  {
    id: 'ORD-88415',
    customer: 'Nadia Al-Mansoor',
    email: 'nadia.m@atelier.sa',
    store: 'Northside Flagship',
    date: 'Mar 29, 2026 · 15:10',
    ts: 1774797000000,
    items: 3,
    total: 428.0,
    payment: 'Paid',
    status: 'Pending',
    fulfillment: 'Unfulfilled',
  },
  {
    id: 'ORD-88414',
    customer: 'Tariq Al-Zahrani',
    email: 'tariq.z@velnixclient.ae',
    store: 'GCC Online Store',
    date: 'Mar 29, 2026 · 14:42',
    ts: 1774795320000,
    items: 1,
    total: 249.0,
    payment: 'Paid',
    status: 'Confirmed',
    fulfillment: 'Unfulfilled',
  },
  {
    id: 'ORD-88413',
    customer: 'Elena Rostova',
    email: 'e.rostova@nordictech.eu',
    store: 'EU Direct',
    date: 'Mar 29, 2026 · 12:18',
    ts: 1774786680000,
    items: 2,
    total: 318.5,
    payment: 'Paid',
    status: 'Processing',
    fulfillment: 'Partially Fulfilled',
  },
  {
    id: 'ORD-88412',
    customer: 'Faisal Al-Qahtani',
    email: 'faisal.q@horizon.sa',
    store: 'Northside Flagship',
    date: 'Mar 29, 2026 · 10:05',
    ts: 1774778700000,
    items: 4,
    total: 684.0,
    payment: 'Paid',
    status: 'Processing',
    fulfillment: 'Fulfilled',
  },
  {
    id: 'ORD-88411',
    customer: 'Maya Haddad',
    email: 'maya.haddad@studio.lb',
    store: 'GCC Online Store',
    date: 'Mar 28, 2026 · 19:30',
    ts: 1774726200000,
    items: 1,
    total: 129.0,
    payment: 'Pending',
    status: 'Pending',
    fulfillment: 'Unfulfilled',
  },
  {
    id: 'ORD-88410',
    customer: 'Liam O’Connor',
    email: 'liam.oc@dublinretail.ie',
    store: 'EU Direct',
    date: 'Mar 28, 2026 · 16:50',
    ts: 1774716600000,
    items: 2,
    total: 194.0,
    payment: 'Failed',
    status: 'Pending',
    fulfillment: 'Unfulfilled',
  },
  {
    id: 'ORD-88409',
    customer: 'Sara Al-Suwaidi',
    email: 'sara.s@emiratesbiz.ae',
    store: 'GCC Online Store',
    date: 'Mar 28, 2026 · 11:20',
    ts: 1774696800000,
    items: 5,
    total: 890.0,
    payment: 'Paid',
    status: 'Processing',
    fulfillment: 'Shipped',
  },
  {
    id: 'ORD-88408',
    customer: 'Daniel Weber',
    email: 'd.weber@berlinops.de',
    store: 'EU Direct',
    date: 'Mar 27, 2026 · 17:15',
    ts: 1774631700000,
    items: 2,
    total: 276.0,
    payment: 'Paid',
    status: 'Completed',
    fulfillment: 'Delivered',
  },
  {
    id: 'ORD-88407',
    customer: 'Reem Al-Dosari',
    email: 'reem.d@riyadhco.sa',
    store: 'Northside Flagship',
    date: 'Mar 27, 2026 · 09:40',
    ts: 1774604400000,
    items: 1,
    total: 158.0,
    payment: 'Paid',
    status: 'Completed',
    fulfillment: 'Delivered',
  },
  {
    id: 'ORD-88406',
    customer: 'Karim Benali',
    email: 'karim.b@atlas.ma',
    store: 'GCC Online Store',
    date: 'Mar 26, 2026 · 14:12',
    ts: 1774534320000,
    items: 3,
    total: 342.0,
    payment: 'Partially Refunded',
    status: 'Completed',
    fulfillment: 'Delivered',
  },
  {
    id: 'ORD-88405',
    customer: 'Hannah Lindqvist',
    email: 'hannah@stockholm.se',
    store: 'EU Direct',
    date: 'Mar 25, 2026 · 13:05',
    ts: 1774443900000,
    items: 2,
    total: 210.0,
    payment: 'Refunded',
    status: 'Cancelled',
    fulfillment: 'Unfulfilled',
  },
  {
    id: 'ORD-88404',
    customer: 'Omar Al-Harbi',
    email: 'omar.h@jeddahgroup.sa',
    store: 'Northside Flagship',
    date: 'Mar 24, 2026 · 16:30',
    ts: 1774369800000,
    items: 6,
    total: 1120.0,
    payment: 'Paid',
    status: 'Completed',
    fulfillment: 'Delivered',
  },
];

export interface OrderDetailProfile {
  customerId: string;
  previousOrders: number;
  customerBadge: 'Returning' | 'VIP' | 'New';
  phone: string;
  channel: string;
  shippingMethod: string;
  shippingCost: number;
  taxAmount: number;
  discountAmount: number;
  paymentMethod: string;
  transactionId: string;
  paymentDate: string;
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  billingAddress: {
    name: string;
    line1: string;
    line2: string;
    country: string;
    phone: string;
  };
  shippingAddress: {
    name: string;
    line1: string;
    line2: string;
    country: string;
    phone: string;
  };
  lineItems: OrderLineItem[];
  initialTimeline: OrderTimelineEvent[];
  initialNotes: OrderInternalNote[];
  initialCommunications: OrderCommunicationEntry[];
}

export function getOrderDetailProfile(order: OrderRecord): OrderDetailProfile {
  if (order.id === 'ORD-88413') {
    return {
      customerId: 'CUST-2049',
      previousOrders: 4,
      customerBadge: 'Returning',
      phone: '+46 70 412 8890',
      channel: 'Web Storefront',
      shippingMethod: 'DHL Express',
      shippingCost: 15.0,
      taxAmount: 24.0,
      discountAmount: 0,
      paymentMethod: 'Visa •••• 4821',
      transactionId: 'TXN-9948210',
      paymentDate: 'Mar 29, 12:19',
      carrier: 'DHL Express',
      trackingNumber: 'DHL-774920184',
      estimatedDelivery: 'Apr 2, 2026',
      billingAddress: {
        name: 'Elena Rostova',
        line1: 'Sveavägen 44, Floor 3',
        line2: 'Stockholm, 111 34',
        country: 'Sweden',
        phone: '+46 70 412 8890',
      },
      shippingAddress: {
        name: 'Elena Rostova (NordicTech AB)',
        line1: 'Kungsgatan 18, Suite 402',
        line2: 'Stockholm, 111 35',
        country: 'Sweden',
        phone: '+46 70 412 8890',
      },
      lineItems: [
        {
          id: 'item-1',
          name: 'AeroPulse ANC Headphones',
          sku: 'AUD-ANC-401',
          variant: 'Matte Black',
          icon: 'headphones',
          unitPrice: 249.0,
          qty: 1,
        },
        {
          id: 'item-2',
          name: 'Nomad USB-C Hub 8-in-1',
          sku: 'ACC-HUB-118',
          variant: 'Space Gray',
          icon: 'cable',
          unitPrice: 34.75,
          qty: 2,
        },
      ],
      initialTimeline: [
        {
          id: 'ev-1',
          title: 'Order Processing Started',
          time: 'Mar 29, 2026 · 12:30',
          desc: 'Warehouse team began packing 2 line items at EU Direct.',
          by: 'Layla Al-Rashid',
        },
        {
          id: 'ev-2',
          title: 'Order Confirmed',
          time: 'Mar 29, 2026 · 12:20',
          desc: 'Order automatically confirmed after payment authorization.',
          by: 'System',
        },
        {
          id: 'ev-3',
          title: 'Payment Confirmed',
          time: 'Mar 29, 2026 · 12:19',
          desc: '$357.50 captured via Visa •••• 4821 (TXN-9948210).',
          by: 'Stripe Gateway',
        },
        {
          id: 'ev-4',
          title: 'Order Created',
          time: 'Mar 29, 2026 · 12:18',
          desc: 'Customer Elena Rostova placed order #ORD-88413.',
          by: 'Web Storefront',
        },
      ],
      initialNotes: [
        {
          id: 1,
          author: 'Layla Al-Rashid',
          time: 'Mar 29 · 12:35',
          text: 'Customer requested discreet packaging for corporate gift delivery.',
        },
      ],
      initialCommunications: [
        {
          id: 'comm-1',
          subject: 'Order Confirmation',
          statusLabel: 'Delivered',
          recipientInfo: 'Sent to e.rostova@nordictech.eu · Mar 29, 12:19',
        },
      ],
    };
  }

  const numericSuffix = Number(order.id.replace(/\D/g, '')) || 88400;
  const qtyA = Math.max(1, order.items > 1 ? 1 : order.items);
  const qtyB = Math.max(0, order.items - qtyA);
  const unitPriceA = qtyB > 0 ? Number((order.total * 0.65).toFixed(2)) : order.total;
  const unitPriceB =
    qtyB > 0 ? Number(((order.total - unitPriceA * qtyA) / qtyB).toFixed(2)) : 0;

  const lineItems: OrderLineItem[] = [
    {
      id: `${order.id}-1`,
      name: 'AeroPulse Studio Monitor',
      sku: `PRD-${numericSuffix % 900}-A`,
      variant: 'Graphite',
      icon: 'devices',
      unitPrice: unitPriceA,
      qty: qtyA,
    },
  ];

  if (qtyB > 0) {
    lineItems.push({
      id: `${order.id}-2`,
      name: 'Precision USB-C Desk Dock',
      sku: `ACC-${(numericSuffix % 700) + 100}-B`,
      variant: 'Anodized Silver',
      icon: 'dock',
      unitPrice: unitPriceB,
      qty: qtyB,
    });
  }

  const storeCountry =
    order.store === 'Northside Flagship'
      ? 'Saudi Arabia'
      : order.store === 'GCC Online Store'
        ? 'United Arab Emirates'
        : 'Germany';
  const storeCity =
    order.store === 'Northside Flagship'
      ? 'Riyadh, 12211'
      : order.store === 'GCC Online Store'
        ? 'Dubai, 00000'
        : 'Berlin, 10117';
  const carrier =
    order.store === 'EU Direct' ? 'DHL Express' : 'Aramex Priority';

  return {
    customerId: `CUST-${(numericSuffix % 3000) + 1000}`,
    previousOrders: (numericSuffix % 6) + 1,
    customerBadge: order.total >= 500 ? 'VIP' : 'Returning',
    phone:
      order.store === 'EU Direct' ? '+49 30 555 2190' : '+966 55 318 4402',
    channel: 'Web Storefront',
    shippingMethod: carrier,
    shippingCost: 15.0,
    taxAmount: Number((order.total * 0.08).toFixed(2)),
    discountAmount: 0,
    paymentMethod: order.payment === 'Failed' ? 'Mastercard •••• 1104' : 'Visa •••• 4821',
    transactionId: `TXN-${numericSuffix}10`,
    paymentDate: order.date.replace(', 2026', ''),
    carrier,
    trackingNumber: `${carrier === 'DHL Express' ? 'DHL' : 'ARX'}-${numericSuffix}41`,
    estimatedDelivery: 'Apr 3, 2026',
    billingAddress: {
      name: order.customer,
      line1: 'King Fahd Business District, Suite 210',
      line2: storeCity,
      country: storeCountry,
      phone: order.store === 'EU Direct' ? '+49 30 555 2190' : '+966 55 318 4402',
    },
    shippingAddress: {
      name: order.customer,
      line1: 'King Fahd Business District, Suite 210',
      line2: storeCity,
      country: storeCountry,
      phone: order.store === 'EU Direct' ? '+49 30 555 2190' : '+966 55 318 4402',
    },
    lineItems,
    initialTimeline: [
      {
        id: `${order.id}-ev-1`,
        title: `Order ${order.status}`,
        time: order.date,
        desc: `Current workflow status is ${order.status} (${order.fulfillment}).`,
        by: 'Layla Al-Rashid',
      },
      {
        id: `${order.id}-ev-2`,
        title: `Payment ${order.payment}`,
        time: order.date,
        desc: `$${(order.total + 15 + Number((order.total * 0.08).toFixed(2))).toFixed(2)} processed via Stripe Gateway.`,
        by: 'Stripe Gateway',
      },
      {
        id: `${order.id}-ev-3`,
        title: 'Order Created',
        time: order.date,
        desc: `Customer ${order.customer} placed order #${order.id}.`,
        by: 'Web Storefront',
      },
    ],
    initialNotes: [
      {
        id: 1,
        author: 'Layla Al-Rashid',
        time: 'Mar 29 · 10:15',
        text: `Standard quality check completed for #${order.id} at ${order.store}.`,
      },
    ],
    initialCommunications: [
      {
        id: `${order.id}-comm-1`,
        subject: 'Order Confirmation',
        statusLabel: 'Delivered',
        recipientInfo: `Sent to ${order.email} · ${order.date}`,
      },
    ],
  };
}

