import assert from 'node:assert/strict';
import test from 'node:test';
import { hasPermission } from '../config/permissions.js';
import { firstFridayOf, firstFridayOfCurrentMonth, isValidDateOnly, startOfTodayInZone } from '../utils/dates.js';
import { generateExcerpt, renderableHtml, sanitizeRichText, toPlainText } from '../utils/html.js';
import { normalizeBdMobile, toStringArray } from '../utils/http.js';

test('first Friday of a month', () => {
  assert.equal(firstFridayOf(2026, 11), '2026-11-06'); // Nov 1 2026 is a Sunday
  assert.equal(firstFridayOf(2026, 5), '2026-05-01'); // May 1 2026 is a Friday
  assert.equal(firstFridayOf(2027, 1), '2027-01-01');
  assert.equal(firstFridayOf(2026, 2), '2026-02-06');
});

test('first Friday uses the Asia/Dhaka calendar, not UTC', () => {
  // 2026-11-30T19:00Z is already 1 Dec 01:00 in Dhaka.
  assert.equal(firstFridayOfCurrentMonth(new Date('2026-11-30T19:00:00Z')), '2026-12-04');
  assert.equal(firstFridayOfCurrentMonth(new Date('2026-11-30T17:00:00Z')), '2026-11-06');
});

test('start of today in Dhaka', () => {
  assert.equal(startOfTodayInZone(new Date('2026-11-21T02:00:00Z')).toISOString(), '2026-11-20T18:00:00.000Z');
});

test('date-only validation', () => {
  assert.ok(isValidDateOnly('2026-02-28'));
  assert.ok(!isValidDateOnly('2026-02-30'));
  assert.ok(!isValidDateOnly('28/02/2026'));
});

test('excerpt: strips HTML, ~200 chars, no cut words, ellipsis only when truncated', () => {
  assert.equal(generateExcerpt('<p>Short <strong>text</strong></p>'), 'Short text');
  const long = `<h2>Heading</h2><p>${'word '.repeat(80)}</p>`;
  const excerpt = generateExcerpt(long);
  assert.ok(excerpt.endsWith('…'));
  assert.ok(excerpt.length <= 201);
  assert.ok(!excerpt.includes('<'));
  assert.match(excerpt.slice(0, -1), /word$/); // ends on a whole word
  assert.equal(generateExcerpt(null), null);
  assert.equal(generateExcerpt('<p></p>'), null);
});

test('rich text sanitising removes scripts and unsafe links', () => {
  const dirty = '<p style="text-align:center;color:red" onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)>';
  const clean = sanitizeRichText(dirty);
  assert.ok(!/script|onclick|onerror|javascript|<img|color/i.test(clean));
  assert.ok(clean.includes('text-align:center'));
  assert.equal(sanitizeRichText('<p><br></p>'), null);
  assert.equal(renderableHtml('a\nb\n\nc'), '<p>a<br>b</p><p>c</p>');
  assert.equal(toPlainText('<p>a&nbsp;&amp;&nbsp;b</p>'), 'a & b');
});

test('Bangladeshi mobile normalisation', () => {
  assert.equal(normalizeBdMobile('01712345678'), '01712345678');
  assert.equal(normalizeBdMobile('+880 1712-345678'), '01712345678');
  assert.equal(normalizeBdMobile('8801712345678'), '01712345678');
  assert.equal(normalizeBdMobile('0171234567'), null);
  assert.equal(normalizeBdMobile('01212345678'), null);
});

test('string array parsing', () => {
  assert.deepEqual(toStringArray('["a","b"]'), ['a', 'b']);
  assert.deepEqual(toStringArray('a, b'), ['a', 'b']);
  assert.deepEqual(toStringArray(['a', 'b,c']), ['a', 'b', 'c']);
});

test('role permissions', () => {
  assert.ok(hasPermission('super_admin', 'events.edit_title'));
  assert.ok(hasPermission('admin', 'patients.delete'));
  assert.ok(hasPermission('admin', 'events.edit_date'));
  for (const p of ['events.edit_title', 'events.edit_location', 'volunteers.manage', 'articles.manage', 'moments.manage', 'images.manage', 'admins.manage']) {
    assert.ok(!hasPermission('admin', p), p);
  }
});
