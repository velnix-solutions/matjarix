import { AI_STORE_CONTEXT_MAP, INITIAL_LOW_STOCK_ROWS } from '../data/aiAssistantData';
import type {
  AiAssistantPreferences,
  AiChatMessage,
  AiContentTone,
  AiConversationThread,
  DashboardStoreId,
} from '../types';

export function filterConversations(
  conversations: AiConversationThread[],
  query: string,
): AiConversationThread[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return conversations;
  return conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(normalized) ||
      c.preview.toLowerCase().includes(normalized),
  );
}

export function buildConversationTitleFromPrompt(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, ' ');
  if (!clean) return 'New Conversation';
  if (clean.length <= 36) return clean;
  const sliced = clean.slice(0, 34);
  const lastSpace = sliced.lastIndexOf(' ');
  const prefix = lastSpace > 18 ? sliced.slice(0, lastSpace) : sliced;
  return `${prefix.trimEnd()}...`;
}

export function buildAssistantReply(
  prompt: string,
  storeId: DashboardStoreId,
  preferences: AiAssistantPreferences,
  attachStoreData = false,
): AiChatMessage {
  const store = AI_STORE_CONTEXT_MAP[storeId];
  const lower = prompt.toLowerCase();
  const stylePrefix =
    preferences.style === 'operational'
      ? 'Operational action plan: '
      : preferences.style === 'detailed'
        ? 'Detailed cross-channel review: '
        : '';
  const langSuffix =
    preferences.language !== 'English'
      ? ` (Prepared with ${preferences.language} localization ready.)`
      : '';

  if (lower.includes('stock') || lower.includes('inventory') || lower.includes('reorder')) {
    return {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      text: `${stylePrefix}${store.label} currently shows ${store.atRiskSkusCount} SKUs under 7 days of stock cover. AeroSound Pro Earbuds (14 units on hand, 3.1d left) is highest priority for immediate replenishment.${langSuffix}`,
      timestamp: 'Just now',
      sourceLabel: attachStoreData ? `${store.label} · Inventory + Live Metrics` : `${store.label} · Inventory`,
      periodLabel: 'Live Stock Snapshot',
      metrics: [
        {
          label: 'At-Risk SKUs',
          value: `${store.atRiskSkusCount} SKUs`,
          badgeText: '<7d Cover',
          badgeTone: 'warning',
        },
        {
          label: 'Suggested Reorder',
          value: '225 units',
          badgeText: '3 Priority SKUs',
          badgeTone: 'accent',
        },
        {
          label: 'Active Catalog',
          value: store.activeSkus.replace(' active SKUs', ''),
          badgeText: 'Synced',
          badgeTone: 'success',
        },
      ],
      tableRows: INITIAL_LOW_STOCK_ROWS,
      proposedAction: {
        id: `po-${Date.now()}`,
        title: 'Proposed Action: Create Restock Draft PO',
        description: `Prepares a draft purchase order for 225 units across 3 priority SKUs in ${store.label}. Nothing is submitted until you confirm.`,
        ctaLabel: 'Review & Confirm',
        targetStoreLabel: store.label,
        summaryText: '3 SKUs (225 units)',
        confirmed: false,
      },
      showInventoryLink: true,
      feedback: null,
      insightTitle: `${store.label} Stock Alert`,
      insightSummary: `${store.atRiskSkusCount} priority SKUs under 7d cover; 225-unit restock recommended.`,
    };
  }

  if (
    lower.includes('order') ||
    lower.includes('delayed') ||
    lower.includes('unfulfilled') ||
    lower.includes('return')
  ) {
    return {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      text: `${stylePrefix}Reviewed fulfillment & returns queue for ${store.label} (${store.orders30d}). 6 unshipped orders have crossed 24 hours, and footwear sizing drives 62% of this month's returns.${langSuffix}`,
      timestamp: 'Just now',
      sourceLabel: attachStoreData ? `${store.label} · Orders + Live Metrics` : `${store.label} · Orders`,
      periodLabel: 'Last 30 Days',
      metrics: [
        {
          label: 'Pending >24h',
          value: '6 Orders',
          badgeText: 'Needs Dispatch',
          badgeTone: 'warning',
        },
        {
          label: '30d Order Volume',
          value: store.orders30d.replace(' orders (30d)', ''),
          badgeText: 'Live Queue',
          badgeTone: 'success',
        },
        {
          label: 'Return Rate',
          value: '2.9%',
          badgeText: '-0.4% MoM',
          badgeTone: 'success',
        },
      ],
      feedback: null,
      insightTitle: `${store.label} Fulfillment Queue`,
      insightSummary: '6 unshipped orders >24h prioritized; return rate improved to 2.9%.',
    };
  }

  if (lower.includes('promo') || lower.includes('campaign') || lower.includes('vip') || lower.includes('retention')) {
    return {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      text: `${stylePrefix}Designed a targeted 15% VIP retention offer for ${store.label} returning buyers (minimum spend $120). Excluding fast-depleting SKUs protects gross margin while capturing weekend repeat demand.${langSuffix}`,
      timestamp: 'Just now',
      sourceLabel: attachStoreData ? `${store.label} · Marketing + Live Metrics` : `${store.label} · Marketing`,
      periodLabel: 'Campaign Draft',
      metrics: [
        {
          label: 'Projected Revenue',
          value: '$12,400',
          badgeText: 'Weekend Est.',
          badgeTone: 'success',
        },
        {
          label: 'Target Segment',
          value: 'VIP Repeat',
          badgeText: 'AOV ' + store.aov,
          badgeTone: 'accent',
        },
        {
          label: 'Margin Floor',
          value: '41.2%',
          badgeText: 'Protected',
          badgeTone: 'success',
        },
      ],
      feedback: null,
      insightTitle: `${store.label} VIP Promo Plan`,
      insightSummary: '15% VIP offer with $120 floor projects $12,400 weekend lift.',
    };
  }

  return {
    id: `ai-${Date.now()}`,
    role: 'assistant',
    text: `${stylePrefix}Analyzed ${store.label} (${store.orders30d}) for your request. Net revenue stands at ${store.netRevenue30d} (${store.revenueDelta}) with an average order value of ${store.aov}. Any catalog or campaign changes will require your confirmation before saving.${langSuffix}`,
    timestamp: 'Just now',
    sourceLabel: attachStoreData ? `${store.label} · Live Attached Metrics` : `Source: ${store.label} · Live`,
    periodLabel: 'Last 30 Days',
    metrics: [
      {
        label: 'Net Revenue (30d)',
        value: store.netRevenue30d,
        badgeText: store.revenueDelta,
        badgeTone: 'success',
      },
      {
        label: 'Avg Order Value',
        value: store.aov,
        badgeText: store.aovDelta,
        badgeTone: 'success',
      },
      {
        label: 'At-Risk SKUs',
        value: `${store.atRiskSkusCount} SKUs`,
        badgeText: store.atRiskSkusCount > 3 ? 'Watch' : 'Healthy',
        badgeTone: store.atRiskSkusCount > 3 ? 'warning' : 'accent',
      },
    ],
    feedback: null,
    insightTitle: `${store.label} KPI Summary`,
    insightSummary: `${store.netRevenue30d} net revenue (${store.revenueDelta}) across ${store.orders30d}.`,
  };
}

export function generateProductCopy(
  productName: string,
  tone: AiContentTone,
): { seoTitle: string; description: string } {
  const name = productName.trim() || 'MATJARIX Signature Product';

  if (tone === 'warm') {
    return {
      seoTitle: `${name} — Crafted for Everyday Comfort & Thoughtful Gifting`,
      description: `Designed to elevate daily routines without effort, ${name} blends refined tactile materials with dependable everyday durability. Whether unboxing at home or gifting someone special, it arrives ready to impress from day one.`,
    };
  }

  if (tone === 'concise') {
    return {
      seoTitle: `${name} | Fast Shipping & Verified Quality`,
      description: `${name} delivers dependable daily performance, streamlined setup, and durable build quality. Backed by MATJARIX merchant warranty with multi-warehouse fulfillment ready for immediate dispatch.`,
    };
  }

  return {
    seoTitle: `${name} — Precision Build, Performance & Everyday Reliability`,
    description: `Engineered for focused performance on the move, ${name} pairs resilient craftsmanship with clean modern ergonomics and dependable all-day utility. Tested across high-demand retail benchmarks for consistent customer satisfaction.`,
  };
}

export function validateContentGenInput(
  productName: string,
  seoTitle: string,
): { valid: boolean; error?: string } {
  if (!productName.trim()) {
    return { valid: false, error: 'Please enter a product name before saving.' };
  }
  if (!seoTitle.trim()) {
    return { valid: false, error: 'Please provide an SEO title before saving.' };
  }
  return { valid: true };
}
