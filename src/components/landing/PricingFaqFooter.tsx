import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { FAQ_ITEMS, PRICING_TIERS } from '../../data/matjarixData';
import type { ModalType } from '../../types';
import { getTierPricingDisplay, type BillingCycle } from '../../utils/pricingLogic';

interface PricingFaqFooterProps {
  onOpenModal: (type: ModalType, planName?: string) => void;
}

export const PricingFaqFooter: React.FC<PricingFaqFooterProps> = ({ onOpenModal }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');

  return (
    <>
      {/* 10. Pricing Section */}
      <section id="pricing" className="py-12 lg:py-24 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10 flex flex-col items-center gap-4">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance">
              Plans That Grow With Your Business.
            </h2>
            <p className="font-body text-body-md text-slate-warm">
              Transparent tiers structured for emerging merchants, multi-store brands, and enterprise commerce teams.
            </p>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-md bg-background border border-border"
              role="group"
              aria-label="Billing cycle"
            >
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                aria-pressed={billingCycle === 'monthly'}
                className={`px-4 py-1.5 rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-surface text-dark-navy shadow-sm'
                    : 'text-slate-warm hover:text-on-surface'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                aria-pressed={billingCycle === 'annual'}
                className={`px-4 py-1.5 rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-surface text-dark-navy shadow-sm'
                    : 'text-slate-warm hover:text-on-surface'
                }`}
              >
                Annual · Save 20%
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier) => {
              const display = getTierPricingDisplay(tier.id, billingCycle);
              return (
                <article
                  key={tier.id}
                  className={`h-full rounded-lg p-8 flex flex-col justify-between gap-6 ${
                    tier.featured
                      ? 'bg-surface border-2 border-primary shadow-md'
                      : 'bg-background border border-border shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-title-lg text-on-surface">{tier.name}</h3>
                        {tier.featured && (
                          <span className="font-label text-label-sm text-primary uppercase">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p
                        className={`font-body text-body-sm mt-1 ${
                          tier.id === 'enterprise' ? 'text-on-surface' : 'text-slate-warm'
                        }`}
                      >
                        {tier.description}
                      </p>
                    </div>

                    <div className="py-4 border-y border-border">
                      <div className="font-headline text-headline-md text-dark-navy tabular-nums">
                        {display.priceText}{' '}
                        {display.priceUnit && (
                          <span className="font-body text-body-sm text-slate-warm">
                            {display.priceUnit}
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-label text-label-sm mt-1 tabular-nums ${
                          tier.id === 'enterprise' ? 'text-on-surface' : 'text-slate-warm'
                        }`}
                      >
                        {display.priceNote}
                      </div>
                    </div>

                    <ul className="flex flex-col gap-2">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 font-body text-body-sm text-on-surface"
                        >
                          <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
                            check_circle
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <footer>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal(
                          tier.id === 'enterprise' ? 'contact-sales' : 'get-started',
                          tier.name,
                        )
                      }
                      className={`w-full inline-flex items-center justify-center px-6 py-4 rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                        tier.featured
                          ? 'bg-primary text-on-primary hover:bg-primary-hover shadow-sm'
                          : 'bg-surface text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong'
                      }`}
                    >
                      {tier.id === 'enterprise' ? 'Contact Sales' : 'Get Started'}
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. FAQ Section */}
      <section id="faq" className="py-12 lg:py-24 bg-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance mb-2">
              Frequently Asked Questions
            </h2>
            <p className="font-body text-body-md text-on-surface">
              Clear answers about MATJARIX capabilities, multi-store operations, and getting started.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`bg-surface border rounded-md overflow-hidden transition-colors duration-state-change ${
                    isOpen ? 'border-primary' : 'border-border'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left flex items-center justify-between gap-4 p-6 cursor-pointer select-none hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                  >
                    <span className="font-title text-title-md text-on-surface">{faq.question}</span>
                    <span
                      className={`material-symbols-outlined transition-transform duration-surface-enter shrink-0 ${
                        isOpen ? 'text-primary rotate-180' : 'text-slate-warm'
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-border bg-surface">
                      <p className="font-body text-body-md text-slate-warm">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. Final Conversion Section */}
      <section id="cta-final" className="py-12 lg:py-24 bg-dark-navy text-on-dark-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-navy text-balance">
                Bring Your Commerce Operations Together.
              </h2>
              <p className="font-body text-body-md lg:text-body-lg text-accent max-w-xl text-pretty">
                Build a more organized, intelligent, and efficient way to manage your e-commerce business with MATJARIX.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenModal('get-started', 'Professional')}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-label text-label-lg">Get Started</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('contact-sales')}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-dark-navy-muted text-on-dark-navy border border-secondary-text hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-label text-label-lg">Contact Sales</span>
                </button>
              </div>
            </div>

            {/* Polished Product-Focused Visual */}
            <div className="lg:col-span-5">
              <div className="bg-dark-navy-muted border border-secondary-text rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-secondary-text pb-2">
                  <span className="font-label text-label-md text-on-dark-navy">
                    MATJARIX Workspace Readiness
                  </span>
                  <span className="px-2 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm">
                    Enterprise Ready
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-dark-navy rounded p-4">
                    <div className="font-label text-label-sm text-muted-text">Catalog Sync</div>
                    <div className="font-title text-title-lg text-on-dark-navy mt-1 tabular-nums">
                      Unified
                    </div>
                  </div>
                  <div className="bg-dark-navy rounded p-4">
                    <div className="font-label text-label-sm text-muted-text">Order Lifecycle</div>
                    <div className="font-title text-title-lg text-on-dark-navy mt-1 tabular-nums">
                      Real-Time
                    </div>
                  </div>
                  <div className="bg-dark-navy rounded p-4">
                    <div className="font-label text-label-sm text-muted-text">Inventory Control</div>
                    <div className="font-title text-title-lg text-on-dark-navy mt-1 tabular-nums">
                      Tracked
                    </div>
                  </div>
                  <div className="bg-dark-navy rounded p-4">
                    <div className="font-label text-label-sm text-muted-text">AI Assistant</div>
                    <div className="font-title text-title-lg text-on-dark-navy mt-1 tabular-nums">
                      Built-In
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. Footer */}
      <footer
        id="footer"
        className="bg-dark-navy-muted text-on-dark-navy border-t border-secondary-text pt-12 pb-8"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 pb-12 border-b border-secondary-text">
            {/* Brand Column */}
            <div className="sm:col-span-2 flex flex-col gap-4">
              <a href="#top" className="inline-flex items-center gap-2">
                <BrandLogo size={28} variant="primary" />
                <span className="font-headline text-title-lg text-on-dark-navy">MATJARIX</span>
              </a>
              <p className="font-body text-body-sm text-muted-text max-w-xs">
                An intelligent platform for modern commerce management.
              </p>
            </div>

            {/* Platform */}
            <div className="flex flex-col gap-2">
              <h3 className="font-label text-label-sm text-on-dark-navy uppercase">Platform</h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <a
                    href="#platform"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Overview
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#ai-intelligence"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    AI Assistant
                  </a>
                </li>
                <li>
                  <a
                    href="#integrations"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Integrations
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Pricing
                  </a>
                </li>
              </ul>
            </div>

            {/* Solutions */}
            <div className="flex flex-col gap-2">
              <h3 className="font-label text-label-sm text-on-dark-navy uppercase">Solutions</h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <a
                    href="#platform"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Store Management
                  </a>
                </li>
                <li>
                  <a
                    href="#platform"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Product Management
                  </a>
                </li>
                <li>
                  <a
                    href="#platform"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Inventory Management
                  </a>
                </li>
                <li>
                  <a
                    href="#platform"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Order Management
                  </a>
                </li>
                <li>
                  <a
                    href="#benefits"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Business Analytics
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div className="flex flex-col gap-2">
              <h3 className="font-label text-label-sm text-on-dark-navy uppercase">Resources</h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('documentation')}
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors cursor-pointer"
                  >
                    Documentation
                  </button>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    Help Center
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('contact-sales')}
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors"
                  >
                    FAQs
                  </a>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div className="flex flex-col gap-2">
              <h3 className="font-label text-label-sm text-on-dark-navy uppercase">Company</h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('about')}
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors cursor-pointer"
                  >
                    About Velnix Solutions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('privacy')}
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('terms')}
                    className="font-body text-body-sm text-muted-text hover:text-accent transition-colors cursor-pointer"
                  >
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-body text-body-sm text-muted-text text-center sm:text-left">
              © 2026 MATJARIX. Developed by Velnix Solutions. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};
