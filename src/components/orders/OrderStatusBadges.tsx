import React from 'react';
import type {
  OrderFulfillmentStatus,
  OrderPaymentStatus,
  OrderWorkflowStatus,
} from '../../types';

export const PaymentStatusBadge: React.FC<{ value: OrderPaymentStatus }> = ({ value }) => {
  if (value === 'Paid') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          check_circle
        </span>
        Paid
      </span>
    );
  }
  if (value === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          schedule
        </span>
        Pending
      </span>
    );
  }
  if (value === 'Failed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          error
        </span>
        Failed
      </span>
    );
  }
  if (value === 'Partially Refunded') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          replay
        </span>
        Part. Refunded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        undo
      </span>
      Refunded
    </span>
  );
};

export const OrderStatusBadge: React.FC<{ value: OrderWorkflowStatus }> = ({ value }) => {
  if (value === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          task_alt
        </span>
        Completed
      </span>
    );
  }
  if (value === 'Processing') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          autorenew
        </span>
        Processing
      </span>
    );
  }
  if (value === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          verified
        </span>
        Confirmed
      </span>
    );
  }
  if (value === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          hourglass_top
        </span>
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        cancel
      </span>
      Cancelled
    </span>
  );
};

export const FulfillmentStatusBadge: React.FC<{ value: OrderFulfillmentStatus }> = ({ value }) => {
  if (value === 'Delivered') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          inventory
        </span>
        Delivered
      </span>
    );
  }
  if (value === 'Shipped') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          local_shipping
        </span>
        Shipped
      </span>
    );
  }
  if (value === 'Fulfilled') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          package_2
        </span>
        Fulfilled
      </span>
    );
  }
  if (value === 'Partially Fulfilled') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          pending_actions
        </span>
        Part. Fulfilled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-surface-subtle text-on-surface font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        inbox
      </span>
      Unfulfilled
    </span>
  );
};
