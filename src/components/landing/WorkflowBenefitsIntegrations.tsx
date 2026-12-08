import React from 'react';
import {
  BUSINESS_BENEFITS,
  HOW_IT_WORKS_STEPS,
  INTEGRATIONS_LIST,
} from '../../data/matjarixData';

export const WorkflowBenefitsIntegrations: React.FC = () => {
  return (
    <>
      {/* 7. How It Works */}
      <section id="how-it-works" className="py-12 lg:py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance">
              From Setup to Smarter Commerce Operations.
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center justify-center px-2 py-1 rounded font-mono text-mono-sm tabular-nums ${
                      item.highlightStep
                        ? 'bg-primary text-on-primary'
                        : 'bg-accent text-on-accent'
                    }`}
                  >
                    {item.step}
                  </span>
                  <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                <p className="font-body text-body-sm text-slate-warm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Business Benefits Section */}
      <section id="benefits" className="py-12 lg:py-24 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance">
              Built to Simplify the Way You Run Commerce.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {BUSINESS_BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="bg-background border border-border rounded-lg p-8 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-lg text-on-surface">{benefit.title}</h3>
                  <p className="font-body text-body-md text-on-surface">{benefit.description}</p>
                </div>
                <div className="bg-surface border border-border rounded-md p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                      {benefit.metricIcon}
                    </span>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {benefit.metricText}
                    </span>
                  </div>
                  {benefit.statusType === 'mono' ? (
                    <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0">
                      {benefit.statusLabel}
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm shrink-0">
                      {benefit.statusLabel}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Integrations Section */}
      <section id="integrations" className="py-12 lg:py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance mb-4">
              Connect Your Commerce Ecosystem.
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-on-surface text-pretty">
              Integrate payment, shipping, storefront, and analytics services into one synchronized MATJARIX operational hub.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {INTEGRATIONS_LIST.map((integration) => (
              <div
                key={integration.title}
                className="bg-surface border border-border rounded-md p-6 flex items-start gap-4"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-accent text-on-accent shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {integration.icon}
                  </span>
                </span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface mb-1">
                    {integration.title}
                  </h3>
                  <p className="font-body text-body-sm text-slate-warm">
                    {integration.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
