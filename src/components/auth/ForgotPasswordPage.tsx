import React, { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';

interface ForgotPasswordPageProps {
  onBackToLanding: () => void;
  onNavigateLogin: () => void;
}

function validateEmail(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return email;
  const local = parts[0];
  const domain = parts[1];
  const visible = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onBackToLanding,
  onNavigateLogin,
}) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [showResendToast, setShowResendToast] = useState(false);

  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const submitRecoveryRequest = () => {
    const errorMsg = validateEmail(email);
    setEmailError(errorMsg);
    if (errorMsg) {
      emailInputRef.current?.focus();
      return;
    }

    setNetworkError(false);
    const trimmedEmail = email.trim();
    setIsLoading(true);

    window.setTimeout(() => {
      setIsLoading(false);
      if (trimmedEmail.toLowerCase().startsWith('offline@')) {
        setNetworkError(true);
        return;
      }

      setSubmittedEmail(trimmedEmail);
      setShowResendToast(false);
      setCooldownSeconds(30);
    }, 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRecoveryRequest();
  };

  const handleResend = () => {
    if (cooldownSeconds > 0) return;
    setShowResendToast(true);
    setCooldownSeconds(30);
  };

  const handleUseDifferentEmail = () => {
    setCooldownSeconds(0);
    setShowResendToast(false);
    setSubmittedEmail('');
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 0);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-background">
      {/* Left Panel: Brand & Security Presentation (~45% on Desktop) */}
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
            Account Recovery
          </span>
        </div>

        {/* Center Headline + Minimal Security Visual */}
        <div className="relative z-10 my-6 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-md text-on-dark-navy text-balance">
              Your Business Workspace Is Always Within Reach.
            </h1>
            <p className="font-body text-body-md text-muted-text text-pretty">
              Securely recover access to your MATJARIX account and get back to managing your commerce operations.
            </p>
          </div>

          {/* Minimal Security & Authentication Visual */}
          <div className="bg-dark-navy-muted border border-secondary-text rounded-lg p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-secondary-text pb-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shield_lock
                  </span>
                </span>
                <span className="font-label text-label-md text-on-dark-navy">
                  Encrypted Recovery Protocol
                </span>
              </div>
              <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm">
                Verified
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="bg-dark-navy border border-secondary-text rounded-md p-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md text-accent shrink-0" aria-hidden="true">
                  mark_email_read
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-label text-label-md text-on-dark-navy">
                    Single-Use Recovery Token
                  </div>
                  <div className="font-body text-body-sm text-muted-text">
                    Time-bound 15-minute verification link
                  </div>
                </div>
              </div>

              <div className="bg-dark-navy border border-secondary-text rounded-md p-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md text-accent shrink-0" aria-hidden="true">
                  verified_user
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-label text-label-md text-on-dark-navy">
                    Zero Account Enumeration
                  </div>
                  <div className="font-body text-body-sm text-muted-text">
                    Protected responses keep workspace identities private
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 border-t border-dark-navy-muted pt-4 flex items-center justify-between">
          <p className="font-body text-body-sm text-muted-text">Powered by Velnix Solutions.</p>
          <span className="font-mono text-mono-sm text-muted-text">SOC 2 · TLS 1.3</span>
        </div>
      </aside>

      {/* Right Panel: Password Recovery Form (~55% on Desktop) */}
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

        {/* Centered Recovery Container */}
        <div className="w-full max-w-md mx-auto my-auto py-8 flex flex-col gap-6">
          {/* Network Error / Retry Banner */}
          {networkError && (
            <div
              id="network-error-banner"
              role="alert"
              aria-live="assertive"
              className="rounded-md p-4 border border-error bg-error-container text-on-error-container flex items-start justify-between gap-2"
            >
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                  wifi_off
                </span>
                <div className="flex flex-col gap-1">
                  <p className="font-label text-label-md">Unable to send recovery email</p>
                  <p className="font-body text-body-sm">
                    A temporary connection issue occurred. Please check your connection and try again.
                  </p>
                </div>
              </div>
              <button
                id="retry-btn"
                type="button"
                onClick={submitRecoveryRequest}
                className="px-2 py-1 rounded bg-surface text-on-surface border border-border hover:bg-surface-subtle font-label text-label-sm shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {!submittedEmail ? (
            /* VIEW 1: Password Recovery Form */
            <section id="recovery-view" aria-labelledby="recovery-heading" className="flex flex-col gap-6">
              {/* Shield / Lock Icon + Heading */}
              <div className="flex flex-col gap-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-accent text-on-accent">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    lock_reset
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 id="recovery-heading" className="font-headline text-headline-md text-dark-navy">
                    Forgot Your Password?
                  </h2>
                  <p className="font-body text-body-md text-secondary-text text-pretty">
                    Don&apos;t worry. Enter the email address associated with your MATJARIX account, and we&apos;ll guide you through resetting your password.
                  </p>
                </div>
              </div>

              <form id="forgot-password-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                {/* Field 01: Registered Email */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="recovery-email" className="font-label text-label-lg text-on-surface">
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
                      ref={emailInputRef}
                      id="recovery-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEmail(val);
                        if (emailError) {
                          setEmailError(validateEmail(val));
                        }
                      }}
                      placeholder="Enter your registered email address"
                      aria-invalid={emailError ? 'true' : undefined}
                      aria-describedby={emailError ? 'recovery-email-error' : undefined}
                      className={`w-full pl-10 pr-4 py-2 rounded border bg-surface text-on-surface placeholder:text-secondary-text font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary transition-colors duration-state-change ${
                        emailError ? 'border-error' : 'border-border'
                      }`}
                    />
                  </div>
                  {emailError && (
                    <p
                      id="recovery-email-error"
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

                {/* Primary CTA: Send Reset Link */}
                <button
                  id="send-reset-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading && (
                    <span
                      className="material-symbols-outlined text-title-md animate-spin-slow"
                      aria-hidden="true"
                    >
                      progress_activity
                    </span>
                  )}
                  <span className="font-label text-label-lg">
                    {isLoading ? 'Sending Reset Link...' : 'Send Reset Link'}
                  </span>
                </button>
              </form>

              {/* Secondary Navigation */}
              <div className="pt-2 border-t border-border text-center">
                <p className="font-body text-body-sm text-secondary-text">
                  Remember your password?
                  <button
                    type="button"
                    onClick={onNavigateLogin}
                    className="font-label text-label-lg text-primary hover:text-primary-hover ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </section>
          ) : (
            /* VIEW 2: Password Recovery Success State */
            <section id="confirmation-view" aria-labelledby="confirmation-heading" className="flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-container text-success">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    check_circle
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 id="confirmation-heading" className="font-headline text-headline-md text-dark-navy">
                    Check Your Email
                  </h2>
                  <p className="font-body text-body-md text-secondary-text text-pretty">
                    If an account exists with the email address provided, you&apos;ll receive instructions to securely reset your password.
                  </p>
                </div>
              </div>

              {/* Masked Email & Security Guidance Panel */}
              <div className="bg-background border border-border rounded-md p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                  <span className="font-label text-label-sm text-secondary-text">RECOVERY SENT TO</span>
                  <span id="masked-email-display" className="font-mono text-mono-sm text-dark-navy">
                    {maskEmail(submittedEmail)}
                  </span>
                </div>
                <ul className="flex flex-col gap-1 font-body text-body-sm text-secondary-text">
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
                      inbox
                    </span>
                    <span>Check your inbox for a message from MATJARIX Security.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
                      folder_open
                    </span>
                    <span>If it doesn&apos;t appear within a minute, check your spam or junk folder.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
                      schedule
                    </span>
                    <span>For your security, reset links expire in 15 minutes and are single-use.</span>
                  </li>
                </ul>
              </div>

              {/* Resend Toast */}
              {showResendToast && (
                <div
                  id="resend-toast"
                  role="status"
                  aria-live="polite"
                  className="rounded-md p-2 bg-accent text-on-accent font-body text-body-sm flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    mark_email_read
                  </span>
                  <span>A new reset link has been dispatched if the email is registered.</span>
                </div>
              )}

              {/* Secondary Actions */}
              <div className="flex flex-col gap-2">
                <button
                  id="resend-btn"
                  type="button"
                  disabled={cooldownSeconds > 0}
                  onClick={handleResend}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-surface text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    refresh
                  </span>
                  <span className="font-label text-label-lg">
                    {cooldownSeconds > 0
                      ? `Resend available in ${cooldownSeconds}s`
                      : 'Resend Reset Link'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                  <span className="font-label text-label-lg">Back to Sign In</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  id="change-email-btn"
                  type="button"
                  onClick={handleUseDifferentEmail}
                  className="font-label text-label-md text-secondary-text hover:text-on-surface underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                >
                  Use a different email address
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Mobile Footer */}
        <div className="lg:hidden border-t border-border pt-4 text-center">
          <p className="font-body text-body-sm text-secondary-text">Powered by Velnix Solutions.</p>
        </div>
      </main>
    </div>
  );
};
