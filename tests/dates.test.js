import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeDay } from '../public/js/core/plan.js';

test('shows the date on their page when it is later here', () => assert.equal(safeDay('2027-01-21T23:59:00+01:00', 'Africa/Cairo'), '2027-01-21'));
test('shows the date here when it comes earlier than theirs', () => assert.equal(safeDay('2027-01-08T02:00:00+09:00', 'Africa/Cairo'), '2027-01-07'));
test('keeps a plain date as it is', () => assert.equal(safeDay('2027-01-07', 'America/New_York'), '2027-01-07'));
