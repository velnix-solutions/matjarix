import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import type {
  AuthToastState,
  BusinessSize,
  BusinessType,
  ModalType,
  PasswordStrengthLevel,
  RegisterFormErrors,
} from '../../types';

interface RegisterPageProps {
  onBackToLanding: () => void;
  onNavigateLogin: () => void;
  onRegistered?: () => void;
  onOpenModal: (type: ModalType, planName?: string) => void;
}

const COUNTRY_CODES = [
  { value: '+1', label: '+1 (US)' },
  { value: '+44', label: '+44 (UK)' },
  { value: '+971', label: '+971 (AE)' },
  { value: '+966', label: '+966 (SA)' },
  { value: '+49', label: '+49 (DE)' },
  { value: '+33', label: '+33 (FR)' },
  { value: '+61', label: '+61 (AU)' },
] as const;

const BUSINESS_TYPES: { value: Exclude<BusinessType, ''>; label: string }[] = [
  { value: 'retail', label: 'Retail' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'wholesale', label: 'Wholesale' },
  { value: 'marketplace', label: 'Marketplace Seller' },
  { value: 'other', label: 'Other' },
];

const BUSINESS_SIZES: { value: Exclude<BusinessSize, ''>; label: string }[] = [
  { value: 'starting', label: 'Just Starting' },
  { value: '1-5', label: '1–5 Employees' },
  { value: '6-20', label: '6–20 Employees' },
  { value: '21-50', label: '21–50 Employees' },
  { value: '50+', label: '50+ Employees' },
];

function evaluatePasswordStrength(value: string): PasswordStrengthLevel {
  if (!value) return 'none';
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value) && /[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score++;

  if (score <= 1) return 'weak';
  if (score === 2) return 'fair';
  return 'strong';
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onBackToLanding,
  onNavigateLogin,
  onRegistered,
  onOpenModal,
}) => {
  const [fullName, setFullName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('');
  const [businessSize, setBusinessSize] = useState<BusinessSize>('');
  const [termsAgree, setTermsAgree] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);

  const strength = evaluatePasswordStrength(password);

  const clearError = (field: keyof RegisterFormErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    const nextErrors: RegisterFormErrors = {};
    const emailVal = businessEmail.trim();
    const digits = phoneNumber.replace(/\D/g, '');

    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }

    if (!emailVal) {
      nextErrors.businessEmail = 'Business email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      nextErrors.businessEmail = 'Please enter a valid business email address.';
    }

    if (digits.length < 7 || digits.length > 15) {
      nextErrors.phoneNumber = 'Please enter a valid phone number (7–15 digits).';
    }

    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!businessName.trim()) {
      nextErrors.businessName = 'Business name is required.';
    }

    if (!businessType) {
      nextErrors.businessType = 'Select a business type.';
    }

    if (!businessSize) {
      nextErrors.businessSize = 'Select a business size.';
    }

    if (!termsAgree) {
      nextErrors.termsAgree = 'You must agree to the Terms of Service and Privacy Policy.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const lowerEmail = emailVal.toLowerCase();
      if (lowerEmail === 'existing@matjarix.com') {
        setToast({
          type: 'error',
          message: 'An account with this email already exists. Try signing in instead.',
        });
      } else if (lowerEmail === 'server@error.com') {
        setToast({
          type: 'error',
          message: 'Unable to reach registration service. Please try again shortly.',
        });
      } else {
        setToast({
          type: 'success',
          message: 'Workspace created! Check your email to verify and start onboarding.',
        });
        if (onRegistered) {
          setTimeout(() => {
            onRegistered();
          }, 1200);
        }
      }
    }, 850);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-background">
      {/* Left Panel: Brand & Product Presentation (~45% on Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 bg-dark-navy text-on-dark-navy p-12 flex-col justify-between lg:sticky lg:top-0 lg:self-start lg:min-h-screen relative overflow-hidden">
        {/* Subtle Decorative Brand Shapes */}
        <div
          className="absolute top-0 right-0 w-64 h-64 rounded-full bg-dark-navy-muted opacity-50 -translate-y-1/3 translate-x-1/3 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-dark-navy-muted opacity-40 translate-y-1/3 -translate-x-1/3 pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Brand Identity */}
        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded cursor-pointer"
          >
            <BrandLogo size={32} variant="primary" />
            <span className="font-headline text-title-lg text-on-dark-navy tracking-tight">
              MATJARIX
            </span>
          </button>
          <span className="px-2 py-1 rounded-full bg-dark-navy-muted border border-secondary-text font-label text-label-sm text-accent">
            Workspace Setup
          </span>
        </div>

        {/* Center Headline + Dashboard Preview */}
        <div className="relative z-10 my-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-md text-on-dark-navy text-balance">
              Start Building a Smarter Commerce Business.
            </h1>
            <p className="font-body text-body-md text-muted-text text-pretty">
              Bring your products, stores, inventory, orders, and business operations together in one intelligent workspace.
            </p>
          </div>

          {/* Product Dashboard Visual Preview */}
          <div className="bg-dark-navy-muted border border-secondary-text rounded-lg p-4 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-secondary-text pb-2">
              <span className="font-label text-label-md text-on-dark-navy">
                MATJARIX Workspace Preview
              </span>
              <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                Live Sync
              </span>
            </div>

            {/* Floating Interface Cards: Product Management & Sales Analytics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-dark-navy border border-secondary-text rounded-md p-2 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-muted-text">Product Catalog</span>
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                    inventory_2
                  </span>
                </div>
                <div className="font-title text-title-lg text-on-dark-navy tabular-nums">
                  1,248 SKUs
                </div>
                <div className="font-body text-body-sm text-muted-text">Across 4 stores</div>
              </div>

              <div className="bg-dark-navy border border-secondary-text rounded-md p-2 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-muted-text">Sales Analytics</span>
                  <span className="font-label text-label-sm text-accent tabular-nums">+18.4%</span>
                </div>
                <div className="font-title text-title-lg text-on-dark-navy tabular-nums">
                  $148,920
                </div>
                <svg
                  viewBox="0 0 140 28"
                  className="w-full h-6"
                  role="img"
                  aria-label="Sales analytics trend"
                >
                  <path
                    d="M 2 24 L 28 20 L 54 21 L 80 14 L 106 10 L 138 3"
                    fill="none"
                    stroke="#087F6A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="138" cy="3" r="2.5" fill="#DDF3EC" />
                </svg>
              </div>
            </div>

            {/* AI Assistance Floating Card */}
            <div className="bg-dark-navy border border-primary rounded-md p-2 flex items-start gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div>
                <div className="font-label text-label-md text-on-dark-navy">
                  AI Commerce Assistant
                </div>
                <p className="font-body text-body-sm text-muted-text">
                  Generate product copy and review inventory insights from day one.
                </p>
              </div>
            </div>
          </div>

          <p className="font-label text-label-md text-accent flex items-center gap-1">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              verified
            </span>
            <span>Everything your business needs, in one place.</span>
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 border-t border-dark-navy-muted pt-4 flex items-center justify-between">
          <p className="font-body text-body-sm text-muted-text">Powered by Velnix Solutions.</p>
          <span className="font-mono text-mono-sm text-muted-text">SOC 2 · TLS 1.3</span>
        </div>
      </aside>

      {/* Right Panel: Registration Form (~55% on Desktop) */}
      <main className="lg:col-span-7 min-w-0 bg-surface flex flex-col justify-between p-6 sm:p-12">
        {/* Compact Mobile/Tablet Brand Header */}
        <div className="lg:hidden flex items-center justify-between pb-6 border-b border-border">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <BrandLogo size={28} variant="navy" />
            <span className="font-headline text-title-lg text-dark-navy">MATJARIX</span>
          </button>
          <button
            type="button"
            onClick={onNavigateLogin}
            className="font-label text-label-lg text-primary hover:text-primary-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Sign In
          </button>
        </div>

        {/* Centered Vertically Structured Registration Form (max-w-md ~ 448px) */}
        <div className="w-full max-w-md mx-auto py-8 flex flex-col gap-6">
          {/* Toast Banner */}
          {toast && (
            <div
              id="reg-toast"
              role="status"
              aria-live="polite"
              className={`rounded-md p-4 border flex items-start gap-2 ${
                toast.type === 'error'
                  ? 'bg-error-container text-on-error-container border-error'
                  : 'bg-success-container text-on-success-container border-success'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                {toast.type === 'error' ? 'error' : 'check_circle'}
              </span>
              <p className="font-body text-body-sm">{toast.message}</p>
            </div>
          )}

          {/* Heading & Supporting Text */}
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-dark-navy">
              Create Your Account
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Set up your MATJARIX account and start managing your commerce operations.
            </p>
          </div>

          <form id="registration-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
            {/* Section A: Personal Information */}
            <fieldset className="min-w-0 flex flex-col gap-4">
              <legend className="font-label text-label-sm text-secondary-text uppercase pb-1 border-b border-border w-full mb-1">
                Personal Information
              </legend>

              {/* Field 01: Full Name */}
              <div className="flex flex-col gap-1">
                <label htmlFor="full-name" className="font-label text-label-lg text-on-surface">
                  Full Name
                </label>
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError('fullName');
                  }}
                  placeholder="Enter your full name"
                  aria-invalid={errors.fullName ? 'true' : undefined}
                  aria-describedby={errors.fullName ? 'full-name-error' : undefined}
                  className={`w-full px-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                    errors.fullName ? 'border-error' : 'border-border'
                  }`}
                />
                {errors.fullName && (
                  <p id="full-name-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Field 02: Work Email */}
              <div className="flex flex-col gap-1">
                <label htmlFor="business-email" className="font-label text-label-lg text-on-surface">
                  Business Email Address
                </label>
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    id="business-email"
                    name="businessEmail"
                    type="email"
                    autoComplete="email"
                    required
                    value={businessEmail}
                    onChange={(e) => {
                      setBusinessEmail(e.target.value);
                      clearError('businessEmail');
                    }}
                    placeholder="Enter your business email"
                    aria-invalid={errors.businessEmail ? 'true' : undefined}
                    aria-describedby={errors.businessEmail ? 'business-email-error' : undefined}
                    className={`w-full pl-10 pr-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                      errors.businessEmail ? 'border-error' : 'border-border'
                    }`}
                  />
                </div>
                {errors.businessEmail && (
                  <p id="business-email-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.businessEmail}</span>
                  </p>
                )}
              </div>

              {/* Field 03: Phone Number with Country Code Selector */}
              <div className="flex flex-col gap-1">
                <label htmlFor="phone-number" className="font-label text-label-lg text-on-surface">
                  Phone Number
                </label>
                <div className="flex items-stretch gap-2">
                  <select
                    id="country-code"
                    name="countryCode"
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-28 shrink-0 px-2 py-2 rounded border border-border bg-surface text-on-surface font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change cursor-pointer"
                  >
                    {COUNTRY_CODES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="phone-number"
                    name="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      clearError('phoneNumber');
                    }}
                    placeholder="Enter your phone number"
                    aria-invalid={errors.phoneNumber ? 'true' : undefined}
                    aria-describedby={errors.phoneNumber ? 'phone-error' : undefined}
                    className={`flex-1 min-w-0 px-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                      errors.phoneNumber ? 'border-error' : 'border-border'
                    }`}
                  />
                </div>
                {errors.phoneNumber && (
                  <p id="phone-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.phoneNumber}</span>
                  </p>
                )}
              </div>
            </fieldset>

            {/* Section B: Account Security */}
            <fieldset className="min-w-0 flex flex-col gap-4">
              <legend className="font-label text-label-sm text-secondary-text uppercase pb-1 border-b border-border w-full mb-1">
                Account Security
              </legend>

              {/* Field 04: Password */}
              <div className="flex flex-col gap-1">
                <label htmlFor="reg-password" className="font-label text-label-lg text-on-surface">
                  Password
                </label>
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearError('password');
                    }}
                    placeholder="Create a password"
                    aria-invalid={errors.password ? 'true' : undefined}
                    aria-describedby={`password-requirements${errors.password ? ' reg-password-error' : ''}`}
                    className={`w-full pl-10 pr-11 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                      errors.password ? 'border-error' : 'border-border'
                    }`}
                  />
                  <button
                    id="toggle-reg-password"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>

                {/* Password Strength Indicator */}
                <div className="flex flex-col gap-1 pt-1">
                  <div className="grid grid-cols-3 gap-1" aria-hidden="true">
                    <span
                      className={`h-1.5 rounded-full transition-colors duration-state-change ${
                        strength === 'weak'
                          ? 'bg-error'
                          : strength === 'fair'
                          ? 'bg-warning'
                          : strength === 'strong'
                          ? 'bg-success'
                          : 'bg-border'
                      }`}
                    />
                    <span
                      className={`h-1.5 rounded-full transition-colors duration-state-change ${
                        strength === 'fair'
                          ? 'bg-warning'
                          : strength === 'strong'
                          ? 'bg-success'
                          : 'bg-border'
                      }`}
                    />
                    <span
                      className={`h-1.5 rounded-full transition-colors duration-state-change ${
                        strength === 'strong' ? 'bg-success' : 'bg-border'
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span id="password-requirements" className="font-body text-body-sm text-secondary-text">
                      Use 8+ chars with uppercase &amp; number.
                    </span>
                    <span
                      id="strength-label"
                      className={`font-label text-label-sm shrink-0 ${
                        strength === 'weak'
                          ? 'text-error'
                          : strength === 'fair'
                          ? 'text-warning'
                          : strength === 'strong'
                          ? 'text-success'
                          : 'text-secondary-text'
                      }`}
                    >
                      {strength === 'none'
                        ? 'Strength: —'
                        : strength === 'weak'
                        ? 'Strength: Weak'
                        : strength === 'fair'
                        ? 'Strength: Fair'
                        : 'Strength: Strong'}
                    </span>
                  </div>
                </div>

                {errors.password && (
                  <p id="reg-password-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Field 05: Confirm Password */}
              <div className="flex flex-col gap-1">
                <label htmlFor="confirm-password" className="font-label text-label-lg text-on-surface">
                  Confirm Password
                </label>
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    aria-invalid={errors.confirmPassword ? 'true' : undefined}
                    aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                    className={`w-full pl-10 pr-11 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                      errors.confirmPassword ? 'border-error' : 'border-border'
                    }`}
                  />
                  <button
                    id="toggle-confirm-password"
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirmPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded text-secondary-text hover:text-on-surface hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showConfirmPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p id="confirm-password-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.confirmPassword}</span>
                  </p>
                )}
              </div>
            </fieldset>

            {/* Section C: Business Information */}
            <fieldset className="min-w-0 flex flex-col gap-4">
              <legend className="font-label text-label-sm text-secondary-text uppercase pb-1 border-b border-border w-full mb-1">
                Business Information
              </legend>

              {/* Field 06: Business Name */}
              <div className="flex flex-col gap-1">
                <label htmlFor="business-name" className="font-label text-label-lg text-on-surface">
                  Business Name
                </label>
                <input
                  id="business-name"
                  name="businessName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={businessName}
                  onChange={(e) => {
                    setBusinessName(e.target.value);
                    clearError('businessName');
                  }}
                  placeholder="Enter your business name"
                  aria-invalid={errors.businessName ? 'true' : undefined}
                  aria-describedby={errors.businessName ? 'business-name-error' : undefined}
                  className={`w-full px-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                    errors.businessName ? 'border-error' : 'border-border'
                  }`}
                />
                {errors.businessName && (
                  <p id="business-name-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                    <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                      error
                    </span>
                    <span>{errors.businessName}</span>
                  </p>
                )}
              </div>

              {/* Field 07 & 08: Business Type & Business Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="business-type" className="font-label text-label-lg text-on-surface">
                    Business Type
                  </label>
                  <select
                    id="business-type"
                    name="businessType"
                    required
                    value={businessType}
                    onChange={(e) => {
                      setBusinessType(e.target.value as BusinessType);
                      clearError('businessType');
                    }}
                    aria-invalid={errors.businessType ? 'true' : undefined}
                    aria-describedby={errors.businessType ? 'business-type-error' : undefined}
                    className={`w-full px-4 py-2 rounded border bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change cursor-pointer ${
                      errors.businessType ? 'border-error' : 'border-border'
                    }`}
                  >
                    <option value="">Select type</option>
                    {BUSINESS_TYPES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  {errors.businessType && (
                    <p id="business-type-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                      <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                        error
                      </span>
                      <span>{errors.businessType}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="business-size" className="font-label text-label-lg text-on-surface">
                    Business Size
                  </label>
                  <select
                    id="business-size"
                    name="businessSize"
                    required
                    value={businessSize}
                    onChange={(e) => {
                      setBusinessSize(e.target.value as BusinessSize);
                      clearError('businessSize');
                    }}
                    aria-invalid={errors.businessSize ? 'true' : undefined}
                    aria-describedby={errors.businessSize ? 'business-size-error' : undefined}
                    className={`w-full px-4 py-2 rounded border bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change cursor-pointer ${
                      errors.businessSize ? 'border-error' : 'border-border'
                    }`}
                  >
                    <option value="">Select size</option>
                    {BUSINESS_SIZES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  {errors.businessSize && (
                    <p id="business-size-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                      <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                        error
                      </span>
                      <span>{errors.businessSize}</span>
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Account Agreement */}
            <div className="flex flex-col gap-1">
              <label htmlFor="terms-agree" className="flex items-start gap-2 cursor-pointer select-none">
                <input
                  id="terms-agree"
                  name="termsAgree"
                  type="checkbox"
                  required
                  checked={termsAgree}
                  onChange={(e) => {
                    setTermsAgree(e.target.checked);
                    clearError('termsAgree');
                  }}
                  aria-invalid={errors.termsAgree ? 'true' : undefined}
                  aria-describedby={errors.termsAgree ? 'terms-error' : undefined}
                  className="w-4 h-4 mt-0.5 rounded border-border text-primary focus:ring-primary focus:ring-2 cursor-pointer shrink-0"
                />
                <span className="font-body text-body-sm text-on-surface">
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenModal('terms');
                    }}
                    className="font-label text-label-md text-primary hover:text-primary-hover underline cursor-pointer"
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenModal('privacy');
                    }}
                    className="font-label text-label-md text-primary hover:text-primary-hover underline cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
              {errors.termsAgree && (
                <p id="terms-error" role="alert" className="flex items-center gap-1 font-body text-body-sm text-error">
                  <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                    error
                  </span>
                  <span>{errors.termsAgree}</span>
                </p>
              )}
            </div>

            {/* Primary CTA: Create Account */}
            <button
              id="reg-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change shadow-sm cursor-pointer"
            >
              {isSubmitting && (
                <span
                  className="material-symbols-outlined text-title-md animate-spin-slow"
                  aria-hidden="true"
                >
                  progress_activity
                </span>
              )}
              <span className="font-label text-label-lg">
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </span>
            </button>
          </form>

          {/* OR Divider */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border" />
            <span className="shrink-0 px-4 font-label text-label-sm text-secondary-text uppercase">
              OR
            </span>
            <div className="flex-grow border-t border-border" />
          </div>

          {/* Alternative Registration: Continue with Google */}
          <button
            id="reg-google-btn"
            type="button"
            onClick={() => {
              setToast({
                type: 'success',
                message: 'Continuing registration with Google Workspace...',
              });
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-surface text-on-surface border border-border hover:bg-background hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span className="font-label text-label-lg">Continue with Google</span>
          </button>

          {/* Existing Account Link */}
          <p className="text-center font-body text-body-sm text-secondary-text">
            Already have an account?
            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-label text-label-lg text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ml-1 transition-colors duration-state-change cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </div>

        {/* Mobile Footer Attribution */}
        <div className="lg:hidden pt-6 border-t border-border text-center">
          <p className="font-body text-body-sm text-secondary-text">Powered by Velnix Solutions.</p>
        </div>
      </main>
    </div>
  );
};
