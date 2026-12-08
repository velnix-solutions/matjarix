import React, { useState } from 'react';
import {
  CHART_SERIES_BY_TIMEFRAME,
  DATE_MULTIPLIERS,
  STORE_MULTIPLIERS,
} from '../../data/dashboardData';
import type { ChartTimeframe, DashboardDateRange, DashboardStoreId } from '../../types';

interface DashboardAnalyticsRowProps {
  selectedStore: DashboardStoreId;
  dateRange: DashboardDateRange;
  onJumpToSection: (sectionId: string) => void;
  onShowToast: (message: string) => void;
}

export const DashboardAnalyticsRow: React.FC<DashboardAnalyticsRowProps> = ({
  selectedStore,
  dateRange,
  onJumpToSection,
  onShowToast,
}) => {
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('weekly');
  const [hoveredPointLabel, setHoveredPointLabel] = useState<string | null>(null);

  const storeMult = STORE_MULTIPLIERS[selectedStore];
  const dateMult = DATE_MULTIPLIERS[dateRange];
  const combinedMult = storeMult * dateMult;

  const salesFormatted = `$${Math.round(148920 * combinedMult).toLocaleString()}`;
  const ordersFormatted = Math.round(2846 * combinedMult).toLocaleString();
  const aovFormatted = `$${(52.33 * (0.96 + storeMult * 0.04)).toFixed(2)}`;
  const convFormatted = `${(3.42 * (0.97 + storeMult * 0.03)).toFixed(2)}%`;

  const chartData = CHART_SERIES_BY_TIMEFRAME[timeframe];
  const readoutText = hoveredPointLabel ?? chartData.defaultReadout;

  return (
    <>
      {/* B. KPI Cards (4-column grid) */}
      <section
        id="overview"
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {/* KPI 1: Total Sales */}
        <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-secondary-text">Total Sales</span>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                payments
              </span>
            </span>
          </div>
          <div id="kpi-sales-value" className="font-headline text-headline-md text-dark-navy tabular-nums">
            {salesFormatted}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-success tabular-nums">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                trending_up
              </span>
              <span>+18.4% vs prev. period</span>
            </span>
          </div>
        </article>

        {/* KPI 2: Total Orders */}
        <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-secondary-text">Total Orders</span>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
            </span>
          </div>
          <div id="kpi-orders-value" className="font-headline text-headline-md text-dark-navy tabular-nums">
            {ordersFormatted}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-success tabular-nums">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                trending_up
              </span>
              <span>+12.1% vs prev. period</span>
            </span>
          </div>
        </article>

        {/* KPI 3: Average Order Value */}
        <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-secondary-text">
              Average Order Value
            </span>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                receipt_long
              </span>
            </span>
          </div>
          <div id="kpi-aov-value" className="font-headline text-headline-md text-dark-navy tabular-nums">
            {aovFormatted}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-success tabular-nums">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                trending_up
              </span>
              <span>+5.6% per order</span>
            </span>
          </div>
        </article>

        {/* KPI 4: Conversion Rate */}
        <article className="bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-secondary-text">Conversion Rate</span>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-subtle text-on-surface">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                ads_click
              </span>
            </span>
          </div>
          <div id="kpi-conv-value" className="font-headline text-headline-md text-dark-navy tabular-nums">
            {convFormatted}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-warning tabular-nums">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                trending_down
              </span>
              <span>-0.18% checkout rate</span>
            </span>
          </div>
        </article>
      </section>

      {/* C. Sales Performance Chart & D. Order Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sales Overview Chart */}
        <article
          id="sales-overview"
          className="lg:col-span-8 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-dark-navy">Sales Overview</h2>
              <p className="font-body text-body-sm text-secondary-text">
                Revenue performance compared with previous period
              </p>
            </div>
            <div className="flex items-center gap-1" role="tablist" aria-label="Chart timeframe">
              {(['daily', 'weekly', 'monthly', 'yearly'] as ChartTimeframe[]).map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTimeframe(tf);
                      setHoveredPointLabel(null);
                    }}
                    className={`px-2 py-1 rounded font-label text-label-sm capitalize cursor-pointer transition-colors duration-state-change ${
                      active
                        ? 'bg-accent text-on-accent'
                        : 'text-secondary-text hover:text-on-surface'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legend & Hover Tooltip Readout */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface">
                <span className="w-3 h-1 rounded-full bg-primary" aria-hidden="true" />
                <span>Current Period</span>
              </span>
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-secondary-text">
                <span className="w-3 h-1 rounded-full bg-secondary-text" aria-hidden="true" />
                <span>Previous Period</span>
              </span>
            </div>
            <div id="chart-tooltip-readout" className="font-mono text-mono-sm text-dark-navy tabular-nums">
              {readoutText}
            </div>
          </div>

          {/* SVG Revenue Line Chart */}
          <div className="w-full">
            <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Sales performance line chart">
              {/* Horizontal Gridlines & Y-Axis */}
              <line x1="56" y1="20" x2="620" y2="20" stroke="#E5E9E7" strokeWidth="1" />
              <text x="8" y="24" fill="#64748B" fontSize="11" fontFamily="Inter">
                $50k
              </text>

              <line x1="56" y1="68" x2="620" y2="68" stroke="#E5E9E7" strokeWidth="1" />
              <text x="8" y="72" fill="#64748B" fontSize="11" fontFamily="Inter">
                $35k
              </text>

              <line x1="56" y1="116" x2="620" y2="116" stroke="#E5E9E7" strokeWidth="1" />
              <text x="8" y="120" fill="#64748B" fontSize="11" fontFamily="Inter">
                $20k
              </text>

              <line x1="56" y1="164" x2="620" y2="164" stroke="#E5E9E7" strokeWidth="1" />
              <text x="8" y="168" fill="#64748B" fontSize="11" fontFamily="Inter">
                $5k
              </text>

              {/* Previous Period Series */}
              <path
                id="chart-prev-path"
                d={chartData.prevPath}
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Current Period Series (Emerald) */}
              <path
                id="chart-curr-path"
                d={chartData.currPath}
                fill="none"
                stroke="#087F6A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Data Points */}
              <g id="chart-points">
                {chartData.points.map((pt) => (
                  <circle
                    key={pt.label}
                    cx={pt.x}
                    cy={pt.y}
                    r={5}
                    fill={pt.active ? '#087F6A' : '#FFFFFF'}
                    stroke={pt.active ? '#FFFFFF' : '#087F6A'}
                    strokeWidth={pt.active ? 2 : 2.5}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPointLabel(pt.label)}
                    onClick={() => setHoveredPointLabel(pt.label)}
                  />
                ))}
              </g>

              {/* X-Axis Labels */}
              {chartData.xLabels.map((label, idx) => {
                const xPositions = [56, 162, 268, 374, 480, 582];
                return (
                  <text
                    key={label}
                    x={xPositions[idx]}
                    y={194}
                    fill="#64748B"
                    fontSize="11"
                    fontFamily="Inter"
                  >
                    {label}
                  </text>
                );
              })}
            </svg>
          </div>
        </article>

        {/* Order Overview Donut Card */}
        <article className="lg:col-span-4 bg-surface border border-border rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-title text-title-lg text-dark-navy">Order Overview</h2>
            <p className="font-body text-body-sm text-secondary-text">
              Distribution by fulfillment status
            </p>
          </div>

          {/* Donut Chart */}
          <div className="flex items-center justify-center py-1">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="w-36 h-36 -rotate-90"
                role="img"
                aria-label="Order status distribution donut chart"
              >
                <circle cx="60" cy="60" r="46" fill="none" stroke="#E5E9E7" strokeWidth="14" />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#087F6A"
                  strokeWidth="14"
                  strokeDasharray="201 289"
                  strokeDashoffset="0"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#172A3D"
                  strokeWidth="14"
                  strokeDasharray="52 289"
                  strokeDashoffset="-201"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="14"
                  strokeDasharray="25 289"
                  strokeDashoffset="-253"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="#BA1A1A"
                  strokeWidth="14"
                  strokeDasharray="11 289"
                  strokeDashoffset="-278"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-title-lg text-dark-navy tabular-nums">
                  {ordersFormatted}
                </span>
                <span className="font-label text-label-sm text-secondary-text">Orders</span>
              </div>
            </div>
          </div>

          {/* Status Legend */}
          <ul className="flex flex-col gap-1 border-t border-border pt-2">
            <li className="flex items-center justify-between text-body-sm">
              <span className="inline-flex items-center gap-1 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
                <span>Completed</span>
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                1,980 (69.6%)
              </span>
            </li>
            <li className="flex items-center justify-between text-body-sm">
              <span className="inline-flex items-center gap-1 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-dark-navy-muted" aria-hidden="true" />
                <span>Processing</span>
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                512 (18.0%)
              </span>
            </li>
            <li className="flex items-center justify-between text-body-sm">
              <span className="inline-flex items-center gap-1 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-warning" aria-hidden="true" />
                <span>Pending</span>
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                248 (8.7%)
              </span>
            </li>
            <li className="flex items-center justify-between text-body-sm">
              <span className="inline-flex items-center gap-1 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-error" aria-hidden="true" />
                <span>Cancelled</span>
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                106 (3.7%)
              </span>
            </li>
          </ul>
        </article>
      </section>

      {/* H. AI Commerce Insights (Soft Mint Widget) */}
      <section
        id="ai-insights"
        aria-labelledby="ai-insights-heading"
        className="bg-accent-subtle border border-primary rounded-md p-6 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="ai-insights-heading" className="font-title text-title-lg text-dark-navy">
                  AI Commerce Insights
                </h2>
                <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                  Demo Insights
                </span>
              </div>
              <p className="font-body text-body-sm text-on-accent">
                Illustrative operational observations — review before taking action.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onShowToast(
                'AI Assistant ready: Ask for product copy drafts or low-stock restock recommendations.'
              )
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              chat
            </span>
            <span className="font-label text-label-lg">Ask AI Assistant</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Insight 1 */}
          <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-warning uppercase">
                  Inventory Recommendation
                </span>
                <span className="material-symbols-outlined text-title-md text-warning" aria-hidden="true">
                  inventory
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface">
                Several products are approaching their low-stock thresholds across 2 warehouses.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToSection('inventory-alerts')}
              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-primary-hover cursor-pointer w-fit"
            >
              <span>Review Inventory</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </article>

          {/* Insight 2 */}
          <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-primary uppercase">
                  Sales Performance
                </span>
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  trending_up
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface">
                Sales performance has changed (+18.4%) compared with the previous reporting period.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToSection('sales-overview')}
              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-primary-hover cursor-pointer w-fit"
            >
              <span>Explore Sales Analytics</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </article>

          {/* Insight 3 */}
          <article className="bg-surface border border-border rounded-md p-4 flex flex-col justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-primary uppercase">
                  Product Performance
                </span>
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  star
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface">
                Some products are receiving more orders than others in your Electronics category.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToSection('top-products')}
              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-primary-hover cursor-pointer w-fit"
            >
              <span>Review Product Performance</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </article>
        </div>
      </section>
    </>
  );
};
