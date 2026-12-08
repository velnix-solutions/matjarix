import React, { useState } from 'react';
import {
  DASHBOARD_INVENTORY_ALERTS,
  DASHBOARD_ORDERS,
  DASHBOARD_RECENT_ACTIVITY,
  DASHBOARD_TOP_PRODUCTS,
} from '../../data/dashboardData';
import type { DashboardOrder, PaymentFilter } from '../../types';

interface DashboardOperationsRowProps {
  searchQuery: string;
  onJumpToSection: (sectionId: string) => void;
  onNavigateProducts?: () => void;
  onShowToast: (message: string) => void;
}

function getPaymentBadgeClasses(payment: DashboardOrder['payment']) {
  if (payment === 'Paid') {
    return {
      container: 'bg-success-container text-on-success-container',
      dot: 'bg-success',
    };
  }
  if (payment === 'Pending') {
    return {
      container: 'bg-warning-container text-on-warning-container',
      dot: 'bg-warning',
    };
  }
  return {
    container: 'bg-error-container text-on-error-container',
    dot: 'bg-error',
  };
}

function getFulfillmentBadgeClasses(fulfillment: DashboardOrder['fulfillment']) {
  if (fulfillment === 'Shipped') return 'bg-accent text-on-accent';
  if (fulfillment === 'Delivered') return 'bg-success-container text-on-success-container';
  if (fulfillment === 'Processing') return 'bg-surface-subtle text-on-surface';
  return 'bg-error-container text-on-error-container';
}

export const DashboardOperationsRow: React.FC<DashboardOperationsRowProps> = ({
  searchQuery,
  onJumpToSection,
  onNavigateProducts,
  onShowToast,
}) => {
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const query = searchQuery.trim().toLowerCase();
  const filteredOrders = DASHBOARD_ORDERS.filter((order) => {
    const matchesStatus = paymentFilter === 'all' || order.payment === paymentFilter;
    const matchesSearch =
      !query ||
      order.id.toLowerCase().includes(query) ||
      order.customer.toLowerCase().includes(query) ||
      order.payment.toLowerCase().includes(query) ||
      order.fulfillment.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      {/* E. Recent Orders & F. Top-Selling Products */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Recent Orders Table */}
        <article
          id="recent-orders"
          className="xl:col-span-8 min-w-0 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-dark-navy">Recent Orders</h2>
              <p className="font-body text-body-sm text-secondary-text">
                Latest transactions across connected storefronts
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                id="order-status-filter"
                aria-label="Filter orders by payment status"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value as PaymentFilter)}
                className="px-2 py-1 rounded border border-border bg-surface text-on-surface font-label text-label-sm focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setPaymentFilter('all');
                  onShowToast('Showing all recent storefront orders.');
                }}
                className="font-label text-label-md text-primary hover:text-primary-hover shrink-0 cursor-pointer"
              >
                View All
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="border border-border rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-border">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                    >
                      Order ID
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                    >
                      Customer
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                    >
                      Total
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                    >
                      Payment
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase"
                    >
                      Fulfillment
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-2 whitespace-nowrap font-label text-label-sm text-on-surface uppercase text-right"
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody id="orders-tbody" className="divide-y divide-border">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-6 text-center font-body text-body-sm text-secondary-text"
                      >
                        No orders match the current filter or search query.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const paymentBadge = getPaymentBadgeClasses(order.payment);
                      const fulfillmentClass = getFulfillmentBadgeClasses(order.fulfillment);
                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-surface-subtle transition-colors duration-state-change"
                        >
                          <td className="px-2 py-2 whitespace-nowrap font-mono text-mono-sm text-dark-navy tabular-nums">
                            {order.id}
                          </td>
                          <td className="px-2 py-2 font-body text-body-sm text-on-surface">
                            {order.customer}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap font-body text-body-sm text-secondary-text tabular-nums">
                            {order.date}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                            {order.total}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm ${paymentBadge.container}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${paymentBadge.dot}`}
                                aria-hidden="true"
                              />
                              <span>{order.payment}</span>
                            </span>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm ${fulfillmentClass}`}
                            >
                              {order.fulfillment}
                            </span>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onShowToast(
                                  `Viewing order ${order.id} for ${order.customer} (${order.total} · ${order.fulfillment}).`
                                )
                              }
                              className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </article>

        {/* F. Top-Selling Products */}
        <article
          id="top-products"
          className="xl:col-span-4 min-w-0 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-dark-navy">Top Products</h2>
            <button
              type="button"
              onClick={() => {
                if (onNavigateProducts) {
                  onNavigateProducts();
                } else {
                  onShowToast('Product catalog breakdown filtered by top-performing SKUs.');
                }
              }}
              className="font-label text-label-md text-primary hover:text-primary-hover shrink-0 cursor-pointer"
            >
              View All Products
            </button>
          </div>

          <ul className="flex flex-col divide-y divide-border">
            {DASHBOARD_TOP_PRODUCTS.map((product) => (
              <li key={product.name} className="py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-background border border-border text-dark-navy shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {product.icon}
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">
                      {product.name}
                    </p>
                    <p className="font-body text-body-sm text-secondary-text tabular-nums">
                      {product.soldLabel}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-label text-label-md text-dark-navy tabular-nums">
                    {product.revenue}
                  </p>
                  <p className="font-label text-label-sm text-success tabular-nums">
                    {product.growth}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* G. Inventory Alerts, I. Quick Actions & J. Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Inventory Alerts */}
        <article
          id="inventory-alerts"
          className="lg:col-span-6 min-w-0 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-dark-navy">Inventory Alerts</h2>
              <p className="font-body text-body-sm text-secondary-text">
                SKUs below minimum stock threshold
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onShowToast('3 SKUs require restock attention across connected warehouses.')
              }
              className="font-label text-label-md text-primary hover:text-primary-hover shrink-0 cursor-pointer"
            >
              View Inventory
            </button>
          </div>

          <ul className="flex flex-col divide-y divide-border">
            {DASHBOARD_INVENTORY_ALERTS.map((alert) => {
              const isWarning = alert.severity === 'warning';
              return (
                <li key={alert.name} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">{alert.name}</p>
                    <p className="font-body text-body-sm text-secondary-text tabular-nums">
                      {alert.detail}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-sm shrink-0 ${
                      isWarning
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isWarning ? 'bg-warning' : 'bg-error'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{alert.status}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </article>

        {/* Quick Actions & Recent Activity */}
        <div className="lg:col-span-6 min-w-0 flex flex-col gap-4">
          {/* I. Quick Actions */}
          <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-title-lg text-dark-navy">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onShowToast('Ready to add a new product SKU to your catalog.')}
                className="flex items-center gap-2 px-4 py-2 rounded border border-border bg-background hover:border-primary hover:bg-accent-subtle transition-colors duration-state-change cursor-pointer text-left"
              >
                <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
                  add_box
                </span>
                <span className="font-label text-label-md text-on-surface">Add Product</span>
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Draft order workflow opened for manual order entry.')}
                className="flex items-center gap-2 px-4 py-2 rounded border border-border bg-background hover:border-primary hover:bg-accent-subtle transition-colors duration-state-change cursor-pointer text-left"
              >
                <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
                  add_shopping_cart
                </span>
                <span className="font-label text-label-md text-on-surface">Create Order</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('inventory-alerts')}
                className="flex items-center gap-2 px-4 py-2 rounded border border-border bg-background hover:border-primary hover:bg-accent-subtle transition-colors duration-state-change cursor-pointer text-left"
              >
                <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
                  inventory
                </span>
                <span className="font-label text-label-md text-on-surface">Manage Inventory</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('sales-overview')}
                className="flex items-center gap-2 px-4 py-2 rounded border border-border bg-background hover:border-primary hover:bg-accent-subtle transition-colors duration-state-change cursor-pointer text-left"
              >
                <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
                  assessment
                </span>
                <span className="font-label text-label-md text-on-surface">View Reports</span>
              </button>
            </div>
          </article>

          {/* J. Recent Activity */}
          <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-title-lg text-dark-navy">Recent Activity</h2>
            <ul className="flex flex-col divide-y divide-border">
              {DASHBOARD_RECENT_ACTIVITY.map((item) => (
                <li key={item.text} className="py-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 ${item.iconColorClass}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {item.text}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-secondary-text shrink-0 tabular-nums">
                    {item.timeAgo}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </>
  );
};
