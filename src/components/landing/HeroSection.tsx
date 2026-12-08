import React, { useState, useRef, useEffect } from 'react';
import {
  CHANNEL_METRICS,
  CHANNEL_OPTIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  SIDEBAR_ITEMS,
  WORKSPACE_CUSTOMERS,
  WORKSPACE_STORES,
} from '../../data/matjarixData';
import type {
  ChannelKey,
  WorkspaceOrder,
  WorkspaceProduct,
  WorkspaceTabKey,
} from '../../types';

interface HeroSectionProps {
  activeTab: WorkspaceTabKey;
  onChangeTab: (tab: WorkspaceTabKey) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ activeTab, onChangeTab }) => {
  const [channel, setChannel] = useState<ChannelKey>('all');
  const [channelMenuOpen, setChannelMenuOpen] = useState(false);
  const channelMenuRef = useRef<HTMLDivElement | null>(null);
  const [products, setProducts] = useState<WorkspaceProduct[]>(INITIAL_PRODUCTS);
  const [orders] = useState<WorkspaceOrder[]>(INITIAL_ORDERS);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('Brewing Equipment');
  const [newProductStock, setNewProductStock] = useState('45');
  const [restockApplied, setRestockApplied] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (channelMenuRef.current && !channelMenuRef.current.contains(e.target as Node)) {
        setChannelMenuOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const metrics = CHANNEL_METRICS[channel];

  const filteredOrders =
    channel === 'all' ? orders.slice(0, 3) : orders.filter((o) => o.channel === channel);

  const allFilteredOrders =
    channel === 'all' ? orders : orders.filter((o) => o.channel === channel);

  const filteredProducts =
    channel === 'all' ? products : products.filter((p) => p.channel === channel);

  const xCoords = [10, 85, 160, 235, 310, 385, 460, 510];
  const linePath = metrics.chartPoints
    .map((y, idx) => `${idx === 0 ? 'M' : 'L'} ${xCoords[idx]} ${y}`)
    .join(' ');
  const areaPath = `${linePath} L 510 120 L 10 120 Z`;

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName.trim()) return;
    const stockNum = Math.max(1, parseInt(newProductStock, 10) || 25);
    const nextSku = `SKU-${Math.floor(4000 + products.length * 137)}`;
    const created: WorkspaceProduct = {
      sku: nextSku,
      name: newProductName.trim(),
      category: newProductCategory,
      sold: 0,
      revenue: '$0',
      stock: stockNum,
      channel: channel === 'all' ? 'eu' : channel,
    };
    setProducts((prev) => [created, ...prev]);
    setNewProductName('');
    setNewProductStock('45');
    setShowAddProduct(false);
    onChangeTab('products');
  };

  const handleApplyRestock = (sku: string) => {
    setRestockApplied((prev) => ({ ...prev, [sku]: true }));
    setProducts((prev) =>
      prev.map((item) =>
        item.sku === sku ? { ...item, stock: item.stock + 100 } : item
      )
    );
  };

  return (
    <section className="pt-12 pb-16 lg:pt-16 lg:pb-24 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
          {/* Eyebrow */}
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            AI-Powered Commerce Management Platform
          </p>

          {/* Headline */}
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-dark-navy text-balance">
            Everything Your Commerce Business Needs. One Intelligent Platform.
          </h1>

          {/* Supporting Description */}
          <p className="font-body text-body-md lg:text-body-lg text-slate-warm max-w-2xl text-pretty">
            Manage your stores, products, inventory, orders, customers, and business operations from one centralized platform — powered by intelligent automation and AI.
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full sm:w-auto pt-1">
            <a
              href="#pricing"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change shadow-sm"
            >
              <span className="font-label text-label-lg">Get Started</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </a>

            <a
              href="#platform"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-surface text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Explore Platform</span>
            </a>
          </div>

          {/* Trust Statement */}
          <p className="font-label text-label-md text-slate-warm flex items-center justify-center gap-2 pt-1">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              verified
            </span>
            <span>One platform. Smarter operations. Better business visibility.</span>
          </p>
        </div>

        {/* Hero Product Dashboard Mockup */}
        <div className="mt-12 lg:mt-14 flex flex-col gap-4">
          {/* Non-overlapping Operational Status Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto w-full">
            <div className="flex items-center gap-3 bg-surface border border-border rounded-md px-4 py-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-success-container text-on-success-container shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  sync_alt
                </span>
              </span>
              <div className="min-w-0">
                <div className="font-label text-label-md text-on-surface">Multi-Store Sync Active</div>
                <div className="font-body text-body-sm text-slate-warm tabular-nums">
                  4 storefronts updated 2m ago
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-surface border border-border rounded-md px-4 py-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-accent text-on-accent shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div className="min-w-0">
                <div className="font-label text-label-md text-on-surface">AI Restock Suggestion</div>
                <div className="font-body text-body-sm text-slate-warm tabular-nums">
                  3 SKUs flagged for reorder
                </div>
              </div>
            </div>
          </div>

          {/* Browser Frame */}
          <div className="bg-surface border border-border rounded-lg shadow-xl overflow-hidden">
            {/* Browser Top Chrome */}
            <div className="bg-surface-subtle border-b border-border px-4 py-2 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
              </div>
              <div className="bg-surface border border-border rounded px-4 py-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-body-sm text-slate-warm" aria-hidden="true">
                  lock
                </span>
                <span className="font-mono text-mono-sm text-slate-warm">
                  workspace.matjarix.com/{activeTab}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                  Live Workspace
                </span>
              </div>
            </div>

            {/* Dashboard Shell */}
            <div className="grid grid-cols-1 lg:grid-cols-12 bg-background">
              {/* App Sidebar (Desktop) */}
              <aside className="hidden lg:flex lg:col-span-2 bg-surface border-r border-border p-4 flex-col justify-between gap-6">
                <div className="flex flex-col gap-1">
                  <div className="px-2 py-1 font-label text-label-sm text-slate-warm uppercase">
                    Workspace
                  </div>
                  {SIDEBAR_ITEMS.map((item) => {
                    const isActive = activeTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onChangeTab(item.key)}
                        className={`w-full text-left flex items-center gap-2 px-2 py-2 rounded transition-colors duration-state-change cursor-pointer ${
                          isActive
                            ? 'bg-accent text-on-accent'
                            : 'text-slate-warm hover:bg-surface-subtle hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="font-label text-label-md">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => onChangeTab('stores')}
                  className="text-left p-2 rounded bg-surface-subtle border border-border hover:border-primary transition-colors cursor-pointer"
                >
                  <div className="font-label text-label-sm text-on-surface">Active Stores</div>
                  <div className="font-body text-body-sm text-on-surface tabular-nums">
                    4 Connected
                  </div>
                </button>
              </aside>

              {/* Main Dashboard Content */}
              <div className="lg:col-span-10 p-4 sm:p-6 flex flex-col gap-6">
                {/* Dashboard Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">
                      {activeTab === 'overview' && 'Commerce Operations Overview'}
                      {activeTab === 'stores' && 'Connected Storefronts'}
                      {activeTab === 'products' && 'Product Catalog & Inventory'}
                      {activeTab === 'orders' && 'Order Lifecycle & Fulfillment'}
                      {activeTab === 'customers' && 'Customer Directory'}
                      {activeTab === 'ai' && 'AI Commerce Assistant Workspace'}
                    </h2>
                    <p className="font-body text-body-sm text-slate-warm">{metrics.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative" ref={channelMenuRef}>
                      <button
                        type="button"
                        aria-expanded={channelMenuOpen}
                        aria-haspopup="listbox"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChannelMenuOpen((prev) => !prev);
                        }}
                        className="px-2 py-1 rounded bg-surface border border-border font-label text-label-sm text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer"
                      >
                        {metrics.label}
                      </button>
                      {channelMenuOpen && (
                        <div
                          role="listbox"
                          className="absolute right-0 top-full mt-1 w-40 bg-surface border border-border rounded-md shadow-lg p-1 z-30"
                        >
                          {CHANNEL_OPTIONS.map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              role="option"
                              aria-selected={channel === opt.key}
                              onClick={() => {
                                setChannel(opt.key);
                                setChannelMenuOpen(false);
                              }}
                              className={`w-full text-left px-2 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                                channel === opt.key
                                  ? 'bg-accent text-on-accent'
                                  : 'text-on-surface hover:bg-surface-subtle'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddProduct((prev) => !prev)}
                      className="px-2 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors cursor-pointer"
                    >
                      + Add Product
                    </button>
                  </div>
                </div>

                {/* Inline Quick Add Product Drawer */}
                {showAddProduct && (
                  <form
                    onSubmit={handleAddProduct}
                    className="bg-surface border border-primary rounded-md p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end"
                  >
                    <div className="sm:col-span-2">
                      <label htmlFor="quick-prod-name" className="block font-label text-label-sm text-on-surface mb-1">
                        Product Name
                      </label>
                      <input
                        id="quick-prod-name"
                        type="text"
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        placeholder="e.g., Stoneware Carafe Set"
                        required
                        className="w-full px-2 py-1 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="quick-prod-cat" className="block font-label text-label-sm text-on-surface mb-1">
                        Category
                      </label>
                      <select
                        id="quick-prod-cat"
                        value={newProductCategory}
                        onChange={(e) => setNewProductCategory(e.target.value)}
                        className="w-full px-2 py-1 rounded bg-background border border-border text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                      >
                        <option value="Brewing Equipment">Brewing Equipment</option>
                        <option value="Apparel">Apparel</option>
                        <option value="Accessories">Accessories</option>
                      </select>
                    </div>
                    <div className="flex items-end gap-1">
                      <div className="w-20">
                        <label htmlFor="quick-prod-stock" className="block font-label text-label-sm text-on-surface mb-1">
                          Stock
                        </label>
                        <input
                          id="quick-prod-stock"
                          type="number"
                          min="1"
                          value={newProductStock}
                          onChange={(e) => setNewProductStock(e.target.value)}
                          className="w-full px-2 py-1 rounded bg-background border border-border text-on-surface font-body text-body-sm tabular-nums focus:outline-none focus:border-primary"
                        />
                      </div>
                      <button
                        type="submit"
                        className="flex-1 px-4 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer whitespace-nowrap"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}

                {activeTab === 'overview' && (
                  <>
                    {/* KPI Row + AI Insight Card */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Total Sales Metric */}
                      <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-slate-warm">Total Sales</span>
                          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                            payments
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                            {metrics.totalSales}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                            {metrics.salesDelta}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-slate-warm tabular-nums">
                          {metrics.prevSales}
                        </span>
                      </div>

                      {/* Total Orders Metric */}
                      <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-slate-warm">Total Orders</span>
                          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                            local_shipping
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-headline text-headline-sm text-dark-navy tabular-nums">
                            {metrics.totalOrders}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                            {metrics.ordersDelta}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-slate-warm tabular-nums">
                          {metrics.fulfillmentRate}
                        </span>
                      </div>

                      {/* AI-Generated Business Insight */}
                      <div className="bg-surface border border-primary rounded-md p-4 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              auto_awesome
                            </span>
                            <span>AI Business Insight</span>
                          </span>
                          <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                            Ready
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface">{metrics.insight}</p>
                      </div>
                    </div>

                    {/* Chart & Product Performance + Inventory Alerts */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Revenue Performance Chart */}
                      <div className="lg:col-span-7 bg-surface border border-border rounded-md p-4 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-title text-title-md text-on-surface">
                              Revenue Performance
                            </h3>
                            <p className="font-body text-body-sm text-slate-warm">
                              Gross merchandise value across connected stores
                            </p>
                          </div>
                          <span className="font-mono text-mono-sm text-primary tabular-nums">
                            {metrics.momDelta}
                          </span>
                        </div>
                        <div className="w-full h-44">
                          <svg
                            viewBox="0 0 520 150"
                            className="w-full h-full"
                            role="img"
                            aria-label="Revenue performance area chart showing steady upward growth"
                          >
                            <defs>
                              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#087F6A" stopOpacity="0.22" />
                                <stop offset="100%" stopColor="#087F6A" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <line x1="0" y1="30" x2="520" y2="30" stroke="#E5E9E7" strokeDasharray="4 4" />
                            <line x1="0" y1="75" x2="520" y2="75" stroke="#E5E9E7" strokeDasharray="4 4" />
                            <line x1="0" y1="120" x2="520" y2="120" stroke="#E5E9E7" />
                            <path d={areaPath} fill="url(#revGrad)" />
                            <path
                              d={linePath}
                              fill="none"
                              stroke="#087F6A"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <circle cx="385" cy={metrics.chartPoints[5]} r="4" fill="#087F6A" />
                            <circle
                              cx="510"
                              cy={metrics.chartPoints[7]}
                              r="4.5"
                              fill="#087F6A"
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                            <text x="10" y="142" fill="#64748B" fontSize="11" fontFamily="Inter, sans-serif">
                              Week 1
                            </text>
                            <text x="160" y="142" fill="#64748B" fontSize="11" fontFamily="Inter, sans-serif">
                              Week 2
                            </text>
                            <text x="310" y="142" fill="#64748B" fontSize="11" fontFamily="Inter, sans-serif">
                              Week 3
                            </text>
                            <text x="465" y="142" fill="#64748B" fontSize="11" fontFamily="Inter, sans-serif">
                              Week 4
                            </text>
                          </svg>
                        </div>
                      </div>

                      {/* Product Performance & Inventory Alerts */}
                      <div className="lg:col-span-5 flex flex-col gap-4">
                        {/* Product Performance */}
                        <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2">
                          <h3 className="font-title text-title-md text-on-surface">
                            Top Product Performance
                          </h3>
                          <div className="flex flex-col gap-1">
                            {products.slice(0, 2).map((prod, idx) => (
                              <div
                                key={prod.sku}
                                className={`flex items-center justify-between py-1 ${
                                  idx === 0 ? 'border-b border-border' : ''
                                }`}
                              >
                                <span className="font-body text-body-sm text-on-surface">
                                  {prod.name}
                                </span>
                                <span className="font-label text-label-sm text-on-surface tabular-nums">
                                  {prod.sold} sold · {prod.revenue}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Inventory Alerts */}
                        <div className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-title text-title-md text-on-surface">
                              Inventory Alerts
                            </h3>
                            <span className="px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
                              {products.filter((p) => p.stock < 20).length} Alerts
                            </span>
                          </div>
                          <div className="flex flex-col gap-1">
                            {products
                              .filter((p) => p.stock < 20 || restockApplied[p.sku])
                              .slice(0, 2)
                              .map((alertProd) => (
                                <div key={alertProd.sku} className="flex items-center justify-between">
                                  <span className="font-mono text-mono-sm text-slate-warm tabular-nums">
                                    {alertProd.sku === 'SKU-2041'
                                      ? 'SKU-2041 · Pour-Over Kit'
                                      : `${alertProd.sku} · ${alertProd.name}`}
                                  </span>
                                  {restockApplied[alertProd.sku] ? (
                                    <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                                      {alertProd.stock} units
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleApplyRestock(alertProd.sku)}
                                      title="Click to apply AI restock order (+100)"
                                      className={`px-2 py-1 rounded-full font-label text-label-sm tabular-nums cursor-pointer transition-opacity hover:opacity-85 ${
                                        alertProd.stock <= 5
                                          ? 'bg-error-container text-on-error-container'
                                          : 'bg-warning-container text-on-warning-container'
                                      }`}
                                    >
                                      {alertProd.stock} left
                                    </button>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Orders Table */}
                    <div className="bg-surface border border-border rounded-md overflow-hidden">
                      <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                        <h3 className="font-title text-title-md text-on-surface">Recent Orders</h3>
                        <button
                          type="button"
                          onClick={() => onChangeTab('orders')}
                          className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                        >
                          View all orders
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-surface-subtle border-b border-border">
                            <tr>
                              <th scope="col" className="px-4 py-2">
                                <span className="font-label text-label-sm text-on-surface uppercase">
                                  Order ID
                                </span>
                              </th>
                              <th scope="col" className="px-4 py-2">
                                <span className="font-label text-label-sm text-on-surface uppercase">
                                  Customer
                                </span>
                              </th>
                              <th scope="col" className="px-4 py-2">
                                <span className="font-label text-label-sm text-on-surface uppercase">
                                  Store
                                </span>
                              </th>
                              <th scope="col" className="px-4 py-2">
                                <span className="font-label text-label-sm text-on-surface uppercase">
                                  Status
                                </span>
                              </th>
                              <th scope="col" className="px-4 py-2 text-right">
                                <span className="font-label text-label-sm text-on-surface uppercase">
                                  Total
                                </span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {filteredOrders.map((order) => (
                              <tr
                                key={order.id}
                                className="hover:bg-surface-subtle transition-colors duration-state-change"
                              >
                                <td className="px-4 py-2">
                                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                                    {order.id}
                                  </span>
                                </td>
                                <td className="px-4 py-2">
                                  <span className="font-body text-body-sm text-on-surface">
                                    {order.customer}
                                  </span>
                                </td>
                                <td className="px-4 py-2">
                                  <span className="font-body text-body-sm text-slate-warm">
                                    {order.store}
                                  </span>
                                </td>
                                <td className="px-4 py-2">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${
                                      order.status === 'Fulfilled'
                                        ? 'bg-success-container text-on-success-container'
                                        : order.status === 'Processing'
                                        ? 'bg-accent text-on-accent'
                                        : 'bg-warning-container text-on-warning-container'
                                    }`}
                                  >
                                    {order.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2 text-right">
                                  <span className="font-label text-label-md text-on-surface tabular-nums">
                                    {order.total}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'stores' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {WORKSPACE_STORES.map((store) => (
                      <div
                        key={store.id}
                        className="bg-surface border border-border rounded-md p-4 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-title text-title-md text-on-surface">{store.name}</div>
                            <div className="font-body text-body-sm text-slate-warm">{store.region}</div>
                          </div>
                          <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            {store.syncStatus}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-border flex items-center justify-between text-body-sm">
                          <span className="text-slate-warm tabular-nums">
                            {store.ordersCount.toLocaleString()} orders · {store.currency}
                          </span>
                          <span className="font-label text-label-md text-dark-navy tabular-nums">
                            {store.revenue}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'products' && (
                  <div className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                      <h3 className="font-title text-title-md text-on-surface">
                        Catalog ({filteredProducts.length} SKUs)
                      </h3>
                      <button
                        type="button"
                        onClick={() => onChangeTab('overview')}
                        className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Back to Overview
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-subtle border-b border-border">
                          <tr>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">SKU</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Product</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Category</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Stock</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase text-right">
                              Revenue
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredProducts.map((p) => (
                            <tr key={p.sku} className="hover:bg-surface-subtle">
                              <td className="px-4 py-2 font-mono text-mono-sm tabular-nums">{p.sku}</td>
                              <td className="px-4 py-2 font-body text-body-sm text-on-surface">{p.name}</td>
                              <td className="px-4 py-2 font-body text-body-sm text-slate-warm">{p.category}</td>
                              <td className="px-4 py-2">
                                {p.stock < 20 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleApplyRestock(p.sku)}
                                    className="px-2 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums cursor-pointer"
                                  >
                                    {p.stock} left · +Restock
                                  </button>
                                ) : (
                                  <span className="px-2 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                                    {p.stock} in stock
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-2 text-right font-label text-label-md tabular-nums">
                                {p.revenue}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                      <h3 className="font-title text-title-md text-on-surface">
                        All Recent Orders ({allFilteredOrders.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => onChangeTab('overview')}
                        className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Back to Overview
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-subtle border-b border-border">
                          <tr>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Order ID</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Customer</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Store</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Status</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {allFilteredOrders.map((order) => (
                            <tr key={order.id} className="hover:bg-surface-subtle">
                              <td className="px-4 py-2 font-mono text-mono-sm tabular-nums">{order.id}</td>
                              <td className="px-4 py-2 font-body text-body-sm">{order.customer}</td>
                              <td className="px-4 py-2 font-body text-body-sm text-slate-warm">{order.store}</td>
                              <td className="px-4 py-2">
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full font-label text-label-sm ${
                                    order.status === 'Fulfilled'
                                      ? 'bg-success-container text-on-success-container'
                                      : order.status === 'Processing'
                                      ? 'bg-accent text-on-accent'
                                      : 'bg-warning-container text-on-warning-container'
                                  }`}
                                >
                                  {order.status}
                                </span>
                              </td>
                              <td className="px-4 py-2 text-right font-label text-label-md tabular-nums">
                                {order.total}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'customers' && (
                  <div className="bg-surface border border-border rounded-md overflow-hidden">
                    <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                      <h3 className="font-title text-title-md text-on-surface">
                        Customer Activity
                      </h3>
                      <button
                        type="button"
                        onClick={() => onChangeTab('overview')}
                        className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Back to Overview
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-subtle border-b border-border">
                          <tr>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Customer</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Email</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Primary Store</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase">Orders</th>
                            <th className="px-4 py-2 font-label text-label-sm uppercase text-right">
                              Lifetime Spend
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {WORKSPACE_CUSTOMERS.map((c) => (
                            <tr key={c.email} className="hover:bg-surface-subtle">
                              <td className="px-4 py-2 font-body text-body-sm text-on-surface">{c.name}</td>
                              <td className="px-4 py-2 font-mono text-mono-sm text-slate-warm">{c.email}</td>
                              <td className="px-4 py-2 font-body text-body-sm text-slate-warm">{c.store}</td>
                              <td className="px-4 py-2 font-label text-label-sm tabular-nums">{c.orders}</td>
                              <td className="px-4 py-2 text-right font-label text-label-md tabular-nums">
                                {c.lifetimeSpend}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'ai' && (
                  <div className="bg-surface border border-primary rounded-md p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            auto_awesome
                          </span>
                        </span>
                        <div>
                          <div className="font-title text-title-md text-on-surface">
                            Workspace AI Recommendations
                          </div>
                          <div className="font-body text-body-sm text-slate-warm">
                            Human-reviewed insights ready for {metrics.label}
                          </div>
                        </div>
                      </div>
                      <a
                        href="#ai-intelligence"
                        className="px-4 py-1 rounded bg-accent text-on-accent font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        Open AI Studio
                      </a>
                    </div>
                    <p className="font-body text-body-sm text-on-surface">{metrics.insight}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyRestock('SKU-2041')}
                        className="px-4 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm cursor-pointer"
                      >
                        {restockApplied['SKU-2041'] ? 'Restock Queued (+100)' : 'Approve SKU-2041 Restock'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTab('products')}
                        className="px-4 py-1 rounded bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                      >
                        Inspect Catalog SKUs
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
