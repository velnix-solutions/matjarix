export type BillingCycle = 'monthly' | 'annual';

export interface PricedTierDisplay {
  id: 'starter' | 'professional' | 'enterprise';
  priceText: string;
  priceUnit?: string;
  priceNote: string;
}

const MONTHLY_BASE: Record<'starter' | 'professional', number> = {
  starter: 49,
  professional: 149,
};

export function getTierPricingDisplay(
  tierId: 'starter' | 'professional' | 'enterprise',
  billingCycle: BillingCycle,
): PricedTierDisplay {
  if (tierId === 'enterprise') {
    return {
      id: 'enterprise',
      priceText: 'Custom',
      priceNote: 'Annual contract with volume SLA & dedicated onboarding',
    };
  }

  const monthly = MONTHLY_BASE[tierId];
  if (billingCycle === 'annual') {
    const discounted = Math.round(monthly * 0.8);
    const annualTotal = (discounted * 12).toLocaleString('en-US');
    return {
      id: tierId,
      priceText: `$${discounted}`,
      priceUnit: '/ month',
      priceNote: `Billed annually ($${annualTotal}/yr · Save 20%)`,
    };
  }

  return {
    id: tierId,
    priceText: `$${monthly}`,
    priceUnit: '/ month',
    priceNote: 'Billed monthly · Cancel or upgrade anytime',
  };
}
