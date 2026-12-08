import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import type { AuthToastState } from '../../types';

interface LoginPageProps {
  onBackToLanding: () => void;
  onSignedIn: () => void;
  onNavigateRegister: () => void;
  onNavigateForgotPassword: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBackToLanding,
  onSignedIn,
  onNavigateRegister,
  onNavigateForgotPassword,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    const emailVal = email.trim();
    let valid = true;

    if (!emailVal) {
      setEmailError('Email address is required.');
      valid = false;
    } else if (!validateEmail(emailVal)) {
      setEmailError('Please enter a valid email address.');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError('Password is required.');
      valid = false;
    } else {
      setPasswordError('');
    }

    if (!valid) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      if (emailVal.toLowerCase() === 'demo@error.com') {
        setToast({
          type: 'error',
          message: 'Incorrect email or password. Please verify your credentials and try again.',
        });
      } else {
        setToast({
          type: 'success',
          message: 'Signed in to your MATJARIX workspace. Redirecting...',
        });
        setTimeout(() => {
          onSignedIn();
        }, 900);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-background">
      {/* Left Panel: Brand Presentation (50% on Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 bg-dark-navy text-on-dark-navy p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        {/* Subtle Decorative Brand Shapes */}
        <div
          className="absolute top-0 right-0 w-72 h-72 rounded-full bg-dark-navy-muted opacity-50 -translate-y-1/3 translate-x-1/3 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-dark-navy-muted opacity-40 translate-y-1/3 -translate-x-1/3 pointer-events-none"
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
            Enterprise Workspace
          </span>
        </div>

        {/* Center Headline + Realistic Dashboard Preview */}
        <div className="relative z-10 my-8 flex flex-col gap-8 max-w-xl">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg text-on-dark-navy text-balance">
              Manage Your Commerce. Grow Without Limits.
            </h1>
            <p className="font-body text-body-md text-muted-text text-pretty">
              Your intelligent commerce workspace for managing stores, products, orders, inventory, and business operations.
            </p>
          </div>

          {/* Product Dashboard Visual Representation */}
          <div className="bg-dark-navy-muted border border-secondary-text rounded-lg p-6 shadow-xl flex flex-col gap-4">
            {/* Mini Header */}
            <div className="flex items-center justify-between border-b border-secondary-text pb-2">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                  dashboard
                </span>
                <span className="font-label text-label-md text-on-dark-navy">
                  Live Commerce Overview
                </span>
              </div>
              <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                4 Stores Synced
              </span>
            </div>

            {/* Sales Analytics & Order Activity */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-dark-navy border border-secondary-text rounded-md p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-muted-text">Sales Analytics</span>
                  <span className="font-label text-label-sm text-accent tabular-nums">+18.4%</span>
                </div>
                <div className="font-headline text-headline-sm text-on-dark-navy tabular-nums">
                  $148,920
                </div>
                <svg
                  viewBox="0 0 180 40"
                  className="w-full h-8 mt-1"
                  role="img"
                  aria-label="Sales growth sparkline"
                >
                  <path
                    d="M 2 34 L 32 28 L 62 30 L 92 20 L 122 15 L 152 10 L 178 4"
                    fill="none"
                    stroke="#087F6A"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="178" cy="4" r="3" fill="#DDF3EC" />
                </svg>
              </div>

              <div className="bg-dark-navy border border-secondary-text rounded-md p-4 flex flex-col justify-between gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-muted-text">Order Activity</span>
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                    local_shipping
                  </span>
                </div>
                <div className="font-headline text-headline-sm text-on-dark-navy tabular-nums">
                  3,412
                </div>
                <div className="font-body text-body-sm text-muted-text tabular-nums">
                  98.4% fulfilled on time
                </div>
              </div>
            </div>

            {/* AI-Powered Insight Preview */}
            <div className="bg-dark-navy border border-primary rounded-md p-4 flex items-start gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-label text-label-md text-on-dark-navy">
                    AI Commerce Insight
                  </span>
                  <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                    Suggested
                  </span>
                </div>
                <p className="font-body text-body-sm text-muted-text">
                  Ceramic Pour-Over Kit demand rose 24% this week. Review restock recommendation for 120 units.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Attribution */}
        <div className="relative z-10 flex items-center justify-between border-t border-dark-navy-muted pt-6">
          <p className="font-body text-body-sm text-muted-text">Powered by Velnix Solutions.</p>
          <span className="font-mono text-mono-sm text-muted-text">TLS 1.3 · Encrypted</span>
        </div>
      </aside>

      {/* Right Panel: Login Form (50% on Desktop, Full on Mobile/Tablet) */}
      <main className="lg:col-span-6 bg-surface flex flex-col justify-between p-6 sm:p-12">
        {/* Compact Mobile/Tablet Brand Header */}
        <div className="lg:hidden flex items-center justify-between pb-6 border-b border-border">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 cursor-pointer"
          >
            <BrandLogo size={28} variant="navy" />
            <span className="font-headline text-title-lg text-dark-navy">MATJARIX</span>
          </button>
          <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
            Workspace
          </span>
        </div>

        {/* Centered Form Container (max-w-md ~ 448px) */}
        <div className="w-full max-w-md mx-auto my-auto py-8 flex flex-col gap-6">
          {/* Toast / Auth Status Banner */}
          {toast && (
            <div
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

          <>
              {/* Heading & Supporting Text */}
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-dark-navy">
                  Welcome Back
                </h2>
                <p className="font-body text-body-md text-secondary-text">
                  Sign in to your MATJARIX workspace to manage your commerce operations.
                </p>
              </div>

              {/* Login Form */}
              <form id="login-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {/* Field 01: Email Address */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="email" className="font-label text-label-lg text-on-surface">
                    Email Address
                  </label>
                  <div className="relative">
                    <span
                      className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError('');
                        setToast(null);
                      }}
                      placeholder="Enter your email address"
                      aria-invalid={emailError ? 'true' : undefined}
                      aria-describedby="email-error"
                      className={`w-full pl-10 pr-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                        emailError ? 'border-error' : 'border-border'
                      }`}
                    />
                  </div>
                  {emailError && (
                    <p
                      id="email-error"
                      role="alert"
                      className="flex items-center gap-1 font-body text-body-sm text-error"
                    >
                      <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                        error
                      </span>
                      <span>{emailError}</span>
                    </p>
                  )}
                </div>

                {/* Field 02: Password */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="password" className="font-label text-label-lg text-on-surface">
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
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setPasswordError('');
                        setToast(null);
                      }}
                      placeholder="Enter your password"
                      aria-invalid={passwordError ? 'true' : undefined}
                      aria-describedby="password-error"
                      className={`w-full pl-10 pr-11 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                        passwordError ? 'border-error' : 'border-border'
                      }`}
                    />
                    <button
                      id="toggle-password"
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
                  {passwordError && (
                    <p
                      id="password-error"
                      role="alert"
                      className="flex items-center gap-1 font-body text-body-sm text-error"
                    >
                      <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                        error
                      </span>
                      <span>{passwordError}</span>
                    </p>
                  )}
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <label htmlFor="remember" className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      id="remember"
                      name="remember"
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2 cursor-pointer"
                    />
                    <span className="font-body text-body-sm text-on-surface">Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={onNavigateForgotPassword}
                    className="font-label text-label-lg text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded transition-colors duration-state-change cursor-pointer"
                  >
                    <span>Forgot Password?</span>
                  </button>
                </div>

                {/* Primary Sign In Button */}
                <button
                  id="submit-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change shadow-sm cursor-pointer mt-1"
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
                    {isSubmitting ? 'Signing in...' : 'Sign In'}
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

              {/* Alternative Authentication: Continue with Google */}
              <button
                id="google-btn"
                type="button"
                onClick={() => {
                  setToast({
                    type: 'success',
                    message: 'Continuing with Google Workspace authentication...',
                  });
                  setTimeout(() => {
                    onSignedIn();
                  }, 900);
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

              {/* Registration Link */}
              <p className="text-center font-body text-body-sm text-secondary-text">
                Don&apos;t have an account?
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="font-label text-label-lg text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ml-1 transition-colors duration-state-change cursor-pointer"
                >
                  Create an account
                </button>
              </p>
          </>
        </div>

        {/* Mobile Footer Attribution */}
        <div className="lg:hidden pt-6 border-t border-border text-center">
          <p className="font-body text-body-sm text-secondary-text">Powered by Velnix Solutions.</p>
        </div>
      </main>
    </div>
  );
};
