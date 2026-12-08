import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCT_PERFORMANCE_ROWS } from '../data/analyticsData';
import {
  computeAnalyticsSnapshot,
  filterProductRankings,
  generateAnalyticsReportCsv,
  getRevenueChartSeries,
  mapAnalyticsDateToTopbar,
  mapTopbarDateToAnalytics,
} from './analyticsLogic';

test('computeAnalyticsSnapshot returns baseline metrics for all stores over 30d', () => {
  const snapshot = computeAnalyticsSnapshot('all', '30d');
  assert.equal(snapshot.storeLabel, 'All Stores (4)');
  assert.equal(snapshot.periodDateLabel, 'Nov 8 – Dec 8, 2026');
  assert.equal(snapshot.kpis.length, 6);
  assert.equal(snapshot.kpis[0].value, '$284,920');
  assert.equal(snapshot.kpis[1].value, '2,418');
  assert.equal(snapshot.kpis[2].value, '$117.83');
  assert.equal(snapshot.storeBreakdown.length, 3);
});

test('computeAnalyticsSnapshot filters metrics to single store and date window', () => {
  const northside7d = computeAnalyticsSnapshot('northside', '7d');
  assert.equal(northside7d.storeLabel, 'Northside Flagship');
  assert.equal(northside7d.periodDateLabel, 'Dec 1 – Dec 8, 2026');
  assert.equal(northside7d.storeBreakdown.length, 1);
  assert.equal(northside7d.storeBreakdown[0].shareLabel, '100.0%');
  assert.notEqual(northside7d.kpis[0].value, '$284,920');
});

test('getRevenueChartSeries adapts axis labels and series points across granularities', () => {
  const daily = getRevenueChartSeries('daily', 'all', '30d');
  const weekly = getRevenueChartSeries('weekly', 'all', '30d');
  const yearly = getRevenueChartSeries('yearly', 'all', '30d');

  assert.deepEqual(daily.xAxisLabels, ['Nov 8', 'Nov 18', 'Nov 28', 'Dec 8']);
  assert.deepEqual(weekly.xAxisLabels, ['Week 1', 'Week 2', 'Week 3', 'Week 4']);
  assert.deepEqual(yearly.xAxisLabels, ['2023', '2024', '2025', '2026']);
  assert.notEqual(daily.currentPoints, weekly.currentPoints);
  assert.equal(yearly.highlightDots.length, 3);
});

test('filterProductRankings filters by store and query string', () => {
  const allMatches = filterProductRankings(PRODUCT_PERFORMANCE_ROWS, 'all', 'earbuds');
  assert.equal(allMatches.length, 1);
  assert.equal(allMatches[0].sku, 'SKU-NF-1042');

  const euRows = filterProductRankings(PRODUCT_PERFORMANCE_ROWS, 'eu', '');
  assert.equal(euRows.length, 1);
  assert.equal(euRows[0].sku, 'SKU-EU-4410');
});

test('generateAnalyticsReportCsv formats headers and escapes values cleanly', () => {
  const csv = generateAnalyticsReportCsv(
    'Product Performance Report',
    'All Stores (4)',
    'Last 30 Days',
  );
  const lines = csv.split('\n');
  assert.equal(lines[0], 'Report Type,Store Scope,Date Range,Metric,Value,Comparison / Notes');
  assert.ok(lines.some((line) => line.includes('AeroSound Pro Earbuds (SKU-NF-1042)')));
  assert.ok(lines.some((line) => line.includes('"$284,920"')));
});

test('date range mappers preserve bidirectional topbar compatibility', () => {
  assert.equal(mapAnalyticsDateToTopbar('7d'), '7d');
  assert.equal(mapAnalyticsDateToTopbar('90d'), '90d');
  assert.equal(mapAnalyticsDateToTopbar('30d'), '30d');
  assert.equal(mapTopbarDateToAnalytics('ytd'), 'custom');
});
