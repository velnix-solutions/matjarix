import React, { useState, useEffect, useRef } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import type { DropdownKey, ModalType } from '../../types';

interface NavbarProps {
  onOpenModal: (type: ModalType, planName?: string) => void;
  onNavigateLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenModal, onNavigateLogin }) => {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleDropdown = (key: Exclude<DropdownKey, null>, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const closeAll = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  return (
    <header
      id="site-header"
      ref={navRef}
      className="sticky top-0 z-50 bg-surface border-b border-border transition-colors duration-state-change"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo & Wordmark */}
        <a
          href="#top"
          onClick={closeAll}
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <BrandLogo size={32} variant="navy" />
          <span className="font-headline text-title-lg text-dark-navy tracking-tight">
            MATJARIX
          </span>
        </a>

        {/* Center Navigation (Desktop) */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {/* Platform Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'platform'}
              aria-haspopup="true"
              onClick={(e) => toggleDropdown('platform', e)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Platform</span>
              <span
                className={`material-symbols-outlined text-body-md text-slate-warm transition-transform duration-state-change ${
                  openDropdown === 'platform' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            {openDropdown === 'platform' && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-surface border border-border rounded-md shadow-lg p-2 z-50">
                <a
                  href="#platform"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    dashboard
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">Unified Workspace</div>
                    <div className="font-body text-body-sm text-slate-warm">Centralized commerce control</div>
                  </div>
                </a>
                <a
                  href="#ai-intelligence"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    auto_awesome
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">AI Commerce Assistant</div>
                    <div className="font-body text-body-sm text-slate-warm">Content &amp; decision support</div>
                  </div>
                </a>
                <a
                  href="#how-it-works"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    route
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">How It Works</div>
                    <div className="font-body text-body-sm text-slate-warm">Four-step onboarding flow</div>
                  </div>
                </a>
              </div>
            )}
          </div>

          <a
            href="#features"
            onClick={closeAll}
            className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Features</span>
          </a>

          {/* Solutions Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'solutions'}
              aria-haspopup="true"
              onClick={(e) => toggleDropdown('solutions', e)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Solutions</span>
              <span
                className={`material-symbols-outlined text-body-md text-slate-warm transition-transform duration-state-change ${
                  openDropdown === 'solutions' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            {openDropdown === 'solutions' && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-surface border border-border rounded-md shadow-lg p-2 z-50">
                <a
                  href="#platform"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    storefront
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">Multi-Store Operations</div>
                    <div className="font-body text-body-sm text-slate-warm">Run multiple storefronts</div>
                  </div>
                </a>
                <a
                  href="#benefits"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    inventory_2
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">Inventory &amp; Fulfillment</div>
                    <div className="font-body text-body-sm text-slate-warm">Real-time stock &amp; orders</div>
                  </div>
                </a>
                <a
                  href="#benefits"
                  onClick={closeAll}
                  className="flex items-start gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                    monitoring
                  </span>
                  <div>
                    <div className="font-label text-label-lg text-on-surface">Business Analytics</div>
                    <div className="font-body text-body-sm text-slate-warm">Revenue &amp; margin visibility</div>
                  </div>
                </a>
              </div>
            )}
          </div>

          <a
            href="#integrations"
            onClick={closeAll}
            className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Integrations</span>
          </a>

          <a
            href="#pricing"
            onClick={closeAll}
            className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Pricing</span>
          </a>

          {/* Resources Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'resources'}
              aria-haspopup="true"
              onClick={(e) => toggleDropdown('resources', e)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Resources</span>
              <span
                className={`material-symbols-outlined text-body-md text-slate-warm transition-transform duration-state-change ${
                  openDropdown === 'resources' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            {openDropdown === 'resources' && (
              <div className="absolute left-0 top-full mt-2 w-56 bg-surface border border-border rounded-md shadow-lg p-2 z-50">
                <a
                  href="#faq"
                  onClick={closeAll}
                  className="flex items-center gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                    help
                  </span>
                  <span className="font-label text-label-lg text-on-surface">FAQs</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    closeAll();
                    onOpenModal('documentation');
                  }}
                  className="w-full text-left flex items-center gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                    menu_book
                  </span>
                  <span className="font-label text-label-lg text-on-surface">Documentation</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAll();
                    onOpenModal('contact-sales');
                  }}
                  className="w-full text-left flex items-center gap-2 p-2 rounded hover:bg-surface-subtle transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                    support_agent
                  </span>
                  <span className="font-label text-label-lg text-on-surface">Help Center &amp; Contact</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right: Auth & CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              closeAll();
              onNavigateLogin();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="font-label text-label-lg">Sign In</span>
          </button>

          <a
            href="#pricing"
            onClick={closeAll}
            className="inline-flex items-center justify-center px-4 sm:px-6 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shadow-sm"
          >
            <span className="font-label text-label-lg">Get Started</span>
          </a>

          <button
            id="mobile-menu-btn"
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-drawer"
          className="lg:hidden bg-surface border-t border-border px-4 py-6 shadow-lg"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <a
              href="#platform"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Platform
            </a>
            <a
              href="#features"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Features
            </a>
            <a
              href="#ai-intelligence"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              AI Assistant
            </a>
            <a
              href="#benefits"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Solutions
            </a>
            <a
              href="#integrations"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Integrations
            </a>
            <a
              href="#pricing"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={closeAll}
              className="px-4 py-2 rounded text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Resources &amp; FAQs
            </a>
            <div className="pt-4 mt-2 border-t border-border flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  onNavigateLogin();
                }}
                className="w-full inline-flex items-center justify-center px-6 py-2 rounded bg-surface text-on-surface border border-border font-label text-label-lg cursor-pointer"
              >
                Sign In
              </button>
              <a
                href="#pricing"
                onClick={closeAll}
                className="w-full inline-flex items-center justify-center px-6 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
              >
                Get Started
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
