import test from 'node:test';
import assert from 'node:assert/strict';
import { getTierPricingDisplay } from './pricingLogic';

test('getTierPricingDisplay returns monthly pricing for starter and professional', () => {
  const starter = getTierPricingDisplay('starter', 'monthly');
  const pro = getTierPricingDisplay('professional', 'monthly');

  assert.equal(starter.priceText, '$49');
  assert.equal(starter.priceUnit, '/ month');
  assert.match(starter.priceNote, /Billed monthly/);

  assert.equal(pro.priceText, '$149');
  assert.equal(pro.priceUnit, '/ month');
});

test('getTierPricingDisplay applies 20% annual discount cleanly', () => {
  const starterAnnual = getTierPricingDisplay('starter', 'annual');
  const proAnnual = getTierPricingDisplay('professional', 'annual');

  assert.equal(starterAnnual.priceText, '$39');
  assert.match(starterAnnual.priceNote, /\$468\/yr/);

  assert.equal(proAnnual.priceText, '$119');
  assert.match(proAnnual.priceNote, /\$1,428\/yr/);
});

test('getTierPricingDisplay returns custom quote display for enterprise', () => {
  const ent = getTierPricingDisplay('enterprise', 'annual');
  assert.equal(ent.priceText, 'Custom');
  assert.equal(ent.priceUnit, undefined);
  assert.match(ent.priceNote, /SLA/);
});
