import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AI_PREFERENCES,
  INITIAL_AI_CONVERSATIONS,
} from '../data/aiAssistantData';
import {
  buildAssistantReply,
  buildConversationTitleFromPrompt,
  filterConversations,
  generateProductCopy,
  validateContentGenInput,
} from './aiAssistantLogic';

describe('aiAssistantLogic', () => {
  it('filters conversations by title and preview case-insensitively', () => {
    const all = filterConversations(INITIAL_AI_CONVERSATIONS, '');
    assert.equal(all.length, INITIAL_AI_CONVERSATIONS.length);

    const earbuds = filterConversations(INITIAL_AI_CONVERSATIONS, 'aerosound');
    assert.equal(earbuds.length, 1);
    assert.equal(earbuds[0].id, 'c5');

    const skuMatch = filterConversations(INITIAL_AI_CONVERSATIONS, '4 skus below');
    assert.equal(skuMatch.length, 1);
    assert.equal(skuMatch[0].id, 'c1');
  });

  it('generates stockout table and proposed action for inventory prompts', () => {
    const reply = buildAssistantReply(
      'Identify low-stock SKUs and recommend reorder quantities',
      'northside',
      DEFAULT_AI_PREFERENCES,
      true,
    );
    assert.equal(reply.role, 'assistant');
    assert.ok(reply.tableRows && reply.tableRows.length === 3);
    assert.ok(reply.proposedAction);
    assert.equal(reply.showInventoryLink, true);
    assert.match(reply.sourceLabel ?? '', /Live Metrics/);
  });

  it('tailors store context and response style/language into generated reply', () => {
    const reply = buildAssistantReply(
      'Summarize weekly KPIs',
      'gcc',
      { language: 'Arabic', style: 'operational', requireConfirmation: true },
      false,
    );
    assert.match(reply.text, /GCC Online Store/);
    assert.match(reply.text, /Operational action plan/);
    assert.match(reply.text, /Arabic localization ready/);
    assert.equal(reply.metrics?.[0]?.value, '$61,480');
  });

  it('generates distinct product SEO titles and descriptions per tone', () => {
    const clean = generateProductCopy('Travel Mug Pro', 'clean');
    const warm = generateProductCopy('Travel Mug Pro', 'warm');
    const concise = generateProductCopy('Travel Mug Pro', 'concise');

    assert.match(clean.seoTitle, /Travel Mug Pro/);
    assert.match(warm.seoTitle, /Gifting/);
    assert.match(concise.seoTitle, /Fast Shipping/);
    assert.notEqual(clean.description, warm.description);
    assert.notEqual(warm.description, concise.description);
  });

  it('validates product name and SEO title before saving draft', () => {
    assert.equal(validateContentGenInput('', 'Title').valid, false);
    assert.equal(validateContentGenInput('Mug', '   ').valid, false);
    assert.equal(validateContentGenInput('Mug', 'Travel Mug').valid, true);
    assert.equal(
      buildConversationTitleFromPrompt('A very long commerce prompt asking about Q4 seasonal bundles across GCC and EU'),
      'A very long commerce prompt...',
    );
  });
});
