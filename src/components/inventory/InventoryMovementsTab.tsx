import React from 'react';
import type { InventoryMovement, InventoryMovementType } from '../../types';

interface AdjustmentsTabPanelProps {
  movements: InventoryMovement[];
  onOpenAdjustDrawer: () => void;
}

export const AdjustmentsTabPanel: React.FC<AdjustmentsTabPanelProps> = ({
  movements,
  onOpenAdjustDrawer,
}) => {
  const adjustmentRows = movements.filter(
    (m) => m.type === 'Adjustment' || m.type === 'Stock In',
  );

  return (
    <div id="panel-adjustments" role="tabpanel" className="flex flex-col gap-6">
      <section className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-lg text-dark-navy">Recent Stock Adjustments</h2>
          <p className="font-body text-body-sm text-secondary-text">
            Manual stock increases, decreases, and exact quantity reconciliations.
          </p>
        </div>
        <button
          id="tab-new-adjust-btn"
          type="button"
          onClick={onOpenAdjustDrawer}
          className="inline-flex items-center gap-1 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>New Adjustment</span>
        </button>
      </section>

      <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-border">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Reference
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Product
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Reason
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                >
                  Change
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                >
                  Resulting Stock
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Updated By
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Date
                </th>
              </tr>
            </thead>
            <tbody id="adjustments-tbody" className="divide-y divide-border">
              {adjustmentRows.map((m) => {
                const signQty = m.qty > 0 ? `+${m.qty}` : String(m.qty);
                return (
                  <tr key={m.id} className="hover:bg-background/60">
                    <td className="px-4 py-2 font-mono text-mono-sm text-primary whitespace-nowrap">
                      {m.ref}
                    </td>
                    <td className="px-4 py-2 font-label text-label-md text-dark-navy whitespace-nowrap">
                      {m.product}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-on-surface whitespace-nowrap">
                      {m.reason}
                    </td>
                    <td
                      className={`px-4 py-2 font-mono text-mono-sm ${
                        m.qty > 0 ? 'text-success' : 'text-error'
                      } text-right tabular-nums whitespace-nowrap`}
                    >
                      {signQty}
                    </td>
                    <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                      {m.next}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap">
                      {m.by}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                      {m.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

interface MovementsTabPanelProps {
  movements: InventoryMovement[];
  search: string;
  onSearchChange: (val: string) => void;
  typeFilter: 'all' | InventoryMovementType;
  onTypeFilterChange: (val: 'all' | InventoryMovementType) => void;
  dateFilter: 'all' | '7d' | 'today';
  onDateFilterChange: (val: 'all' | '7d' | 'today') => void;
}

export const MovementsTabPanel: React.FC<MovementsTabPanelProps> = ({
  movements,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  dateFilter,
  onDateFilterChange,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = movements.filter((m) => {
    if (
      q &&
      !m.id.toLowerCase().includes(q) &&
      !m.product.toLowerCase().includes(q) &&
      !m.sku.toLowerCase().includes(q) &&
      !m.ref.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    if (dateFilter === 'today' && m.daysAgo > 0) return false;
    if (dateFilter === '7d' && m.daysAgo > 7) return false;
    return true;
  });

  return (
    <div id="panel-movements" role="tabpanel" className="flex flex-col gap-6">
      <section className="bg-surface border border-border rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-64">
          <span
            className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="mov-search"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search movement ID, product, SKU, or reference"
            placeholder="Search movement ID, product, SKU, or reference"
            className="w-full pl-10 pr-4 py-2 rounded border border-border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="mov-filter-type"
            aria-label="Filter by movement type"
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value as 'all' | InventoryMovementType)}
            className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="all">All Movement Types</option>
            <option value="Stock In">Stock In</option>
            <option value="Stock Out">Stock Out</option>
            <option value="Adjustment">Adjustment</option>
            <option value="Return">Return</option>
          </select>
          <select
            id="mov-filter-date"
            aria-label="Filter by date range"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value as 'all' | '7d' | 'today')}
            className="px-2 py-2 rounded border border-border bg-surface text-on-surface font-label text-label-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value="all">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="today">Today</option>
          </select>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-border">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Movement ID
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Product
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Type
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                >
                  Qty
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                >
                  Prev
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap text-right"
                >
                  New
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Reason
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Reference
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Updated By
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 font-label text-label-sm text-on-surface uppercase whitespace-nowrap"
                >
                  Date
                </th>
              </tr>
            </thead>
            <tbody id="movements-tbody" className="divide-y divide-border">
              {filtered.map((m) => {
                const signQty = m.qty > 0 ? `+${m.qty}` : String(m.qty);
                const qtyColor = m.qty > 0 ? 'text-success' : 'text-error';
                return (
                  <tr key={m.id} className="hover:bg-background/60">
                    <td className="px-4 py-2 font-mono text-mono-sm text-dark-navy whitespace-nowrap">
                      {m.id}
                    </td>
                    <td className="px-4 py-2">
                      <p className="font-label text-label-md text-dark-navy whitespace-nowrap">
                        {m.product}
                      </p>
                      <p className="font-mono text-mono-sm text-secondary-text whitespace-nowrap">
                        {m.sku}
                      </p>
                    </td>
                    <td className="px-4 py-2 font-label text-label-sm text-on-surface whitespace-nowrap">
                      {m.type}
                    </td>
                    <td
                      className={`px-4 py-2 font-mono text-mono-sm ${qtyColor} text-right tabular-nums whitespace-nowrap`}
                    >
                      {signQty}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-secondary-text text-right tabular-nums whitespace-nowrap">
                      {m.prev}
                    </td>
                    <td className="px-4 py-2 font-label text-label-md text-dark-navy text-right tabular-nums whitespace-nowrap">
                      {m.next}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-on-surface whitespace-nowrap">
                      {m.reason}
                    </td>
                    <td className="px-4 py-2 font-mono text-mono-sm text-primary whitespace-nowrap">
                      {m.ref}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-secondary-text whitespace-nowrap">
                      {m.by}
                    </td>
                    <td className="px-4 py-2 font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                      {m.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
