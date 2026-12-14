// End-to-end API tests. Run against a running backend:
//   TEST_API_URL=http://localhost:5000/api \
//   TEST_SUPER_USER=admin@super TEST_SUPER_PASS=... \
//   TEST_ADMIN_USER=admin TEST_ADMIN_PASS=... \
//   node --test test/api.test.js
// The tests create records (prefixed "ZZ Test") and delete them again.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const API = process.env.TEST_API_URL;
const SUPER = { identifier: process.env.TEST_SUPER_USER, password: process.env.TEST_SUPER_PASS };
const ADMIN = { identifier: process.env.TEST_ADMIN_USER, password: process.env.TEST_ADMIN_PASS };
const IMAGE = process.env.TEST_IMAGE; // path to any JPG/PNG

const skip = !API || !SUPER.identifier || !ADMIN.identifier;

async function call(path, { method = 'GET', token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API}${path}`, { method, headers, body: payload });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function imageBlob() {
  return new Blob([readFileSync(IMAGE)], { type: 'image/jpeg' });
}

let superToken;
let adminToken;

test('API end-to-end', { skip }, async (t) => {
  await t.test('login: super admin (admin@super) and regular admin (admin)', async () => {
    const s = await call('/auth/login', { method: 'POST', body: SUPER });
    assert.equal(s.status, 200, JSON.stringify(s.json));
    assert.equal(s.json.admin.role, 'super_admin');
    superToken = s.json.token;
    const a = await call('/auth/login', { method: 'POST', body: ADMIN });
    assert.equal(a.status, 200);
    assert.equal(a.json.admin.role, 'admin');
    assert.ok(!a.json.admin.permissions.includes('articles.manage'));
    adminToken = a.json.token;
    const bad = await call('/auth/login', { method: 'POST', body: { identifier: ADMIN.identifier, password: 'wrong-password' } });
    assert.equal(bad.status, 401);
  });

  await t.test('unauthenticated and forged tokens are rejected', async () => {
    assert.equal((await call('/admin/patients')).status, 401);
    assert.equal((await call('/admin/patients', { token: 'abc.def.ghi' })).status, 401);
  });

  let firstId;
  let secondId;
  await t.test('patients: same mobile twice creates two independent records', async () => {
    const body = { name: 'ZZ Test Rahim', mobile: '01712345678', address: 'Phulpur', age: 40, department: 'Medicine', registered_at: '1999-01-01' };
    const r1 = await call('/patients', { method: 'POST', body });
    const r2 = await call('/patients', { method: 'POST', body: { ...body, department: 'Cardiology', mobile: '+8801712345678' } });
    assert.equal(r1.status, 201, JSON.stringify(r1.json));
    assert.equal(r2.status, 201);
    assert.notEqual(r1.json.data.patient_id, r2.json.data.patient_id);
    // Backend-generated date: the client-supplied 1999 date is ignored.
    assert.ok(new Date(r1.json.data.registered_at).getFullYear() >= 2025);
    firstId = Number(r1.json.data.patient_id.replace(/\D/g, ''));
    secondId = Number(r2.json.data.patient_id.replace(/\D/g, ''));
  });

  await t.test('patients: validation', async () => {
    const r = await call('/patients', { method: 'POST', body: { name: '', mobile: '123', age: 'x', department: 'Astrology' } });
    assert.equal(r.status, 400);
    assert.ok(r.json.errors.mobile && r.json.errors.department && r.json.errors.age && r.json.errors.name);
  });

  await t.test('patients: search by mobile and name returns every visit; filter by department', async () => {
    const byMobile = await call('/admin/patients?search=01712345678', { token: adminToken });
    assert.equal(byMobile.status, 200);
    const ids = byMobile.json.data.map((p) => p.id);
    assert.ok(ids.includes(firstId) && ids.includes(secondId));
    const byName = await call('/admin/patients?search=ZZ%20Test%20Rahim', { token: adminToken });
    assert.ok(byName.json.data.length >= 2);
    const filtered = await call('/admin/patients?search=ZZ%20Test%20Rahim&department=Cardiology', { token: adminToken });
    assert.ok(filtered.json.data.every((p) => p.department === 'Cardiology'));
    assert.ok(filtered.json.data.some((p) => p.id === secondId));
    const sorted = await call('/admin/patients?sort=registered_at&order=asc&limit=2&page=1', { token: adminToken });
    assert.equal(sorted.json.meta.limit, 2);
    assert.ok(sorted.json.meta.total >= 2);
  });

  await t.test('patients: regular admin can edit and delete', async () => {
    const u = await call(`/admin/patients/${firstId}`, { method: 'PUT', token: adminToken, body: { age: 41 } });
    assert.equal(u.status, 200);
    assert.equal(u.json.data.age, 41);
    for (const id of [firstId, secondId]) {
      assert.equal((await call(`/admin/patients/${id}`, { method: 'DELETE', token: adminToken })).status, 200);
    }
    assert.equal((await call(`/admin/patients/${firstId}`, { token: adminToken })).status, 404);
  });

  let volunteerId;
  await t.test('volunteers: public registration stored; super admin manages; admin is blocked', async () => {
    const form = new FormData();
    form.append('name', 'ZZ Test Volunteer');
    form.append('phone', '01812345678');
    form.append('nid', '1234567890');
    if (IMAGE) form.append('photo', imageBlob(), 'photo.jpg');
    const r = await call('/volunteers', { method: 'POST', form });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    volunteerId = r.json.data.id;

    const list = await call('/admin/volunteers?search=ZZ%20Test', { token: superToken });
    assert.ok(list.json.data.some((v) => v.id === volunteerId));
    assert.equal((await call('/admin/volunteers', { token: adminToken })).status, 403);
    assert.equal((await call(`/admin/volunteers/${volunteerId}`, { method: 'DELETE', token: adminToken })).status, 403);

    const ef = new FormData();
    ef.append('status', 'contacted');
    const e = await call(`/admin/volunteers/${volunteerId}`, { method: 'PUT', token: superToken, form: ef });
    assert.equal(e.json.data.status, 'contacted');
    assert.equal((await call(`/admin/volunteers/${volunteerId}`, { method: 'DELETE', token: superToken })).status, 200);
  });

  await t.test('events: auto first Friday, manual override, admin date-only', async () => {
    const pub = await call('/events');
    assert.equal(pub.status, 200);
    const join = pub.json.data.join_program;
    assert.ok(join.title);
    // Regression: admin list + dashboard must resolve auto dates against "now", not the epoch.
    const thisYear = String(new Date().getFullYear());
    for (const list of [(await call('/admin/events', { token: adminToken })).json.data, (await call('/admin/dashboard', { token: adminToken })).json.data.events]) {
      for (const e of list) if (e.effective_date && e.date_mode === 'auto') assert.ok(e.effective_date >= `${Number(thisYear) - 1}`, e.effective_date);
    }

    // Remember current state to restore it.
    const before = (await call('/admin/events', { token: superToken })).json.data;
    const restore = async () => {
      for (const e of before) {
        await call(`/admin/events/${e.key}`, {
          method: 'PUT',
          token: superToken,
          body: { title: e.title, location: e.location, date_mode: e.date_mode, event_date: e.manual_date }
        });
      }
    };

    try {
      const auto = await call('/admin/events/join_program', { method: 'PUT', token: adminToken, body: { date_mode: 'auto' } });
      assert.equal(auto.status, 200);
      assert.ok(auto.json.data.date_is_automatic);
      const d = new Date(`${auto.json.data.effective_date}T00:00:00Z`);
      assert.equal(d.getUTCDay(), 5); // Friday
      assert.ok(d.getUTCDate() <= 7); // first one of the month

      const manual = await call('/admin/events/join_program', { method: 'PUT', token: adminToken, body: { event_date: '2027-03-12' } });
      assert.equal(manual.json.data.effective_date, '2027-03-12');
      assert.equal(manual.json.data.date_mode, 'manual');
      // Manual date persists (auto never overwrites it).
      assert.equal((await call('/events')).json.data.join_program.effective_date, '2027-03-12');

      // Regular admin: date yes, title/location no — even through the raw API.
      assert.equal((await call('/admin/events/winter_clothing', { method: 'PUT', token: adminToken, body: { event_date: '2027-01-15' } })).status, 200);
      assert.equal((await call('/admin/events/winter_clothing', { method: 'PUT', token: adminToken, body: { title: 'Hacked' } })).status, 403);
      assert.equal((await call('/admin/events/flood_relief', { method: 'PUT', token: adminToken, body: { location: 'Hacked' } })).status, 403);
      // Sending the unchanged title along with a date is fine.
      const winter = before.find((e) => e.key === 'winter_clothing');
      assert.equal((await call('/admin/events/winter_clothing', { method: 'PUT', token: adminToken, body: { title: winter.title, event_date: '2027-01-16' } })).status, 200);

      // Super admin can change everything.
      const s = await call('/admin/events/flood_relief', { method: 'PUT', token: superToken, body: { title: 'ZZ Flood', location: 'Sylhet', event_date: '2027-07-01' } });
      assert.equal(s.status, 200);
      assert.equal(s.json.data.location, 'Sylhet');
    } finally {
      await restore();
    }
  });

  let articleId;
  let articleSlug;
  await t.test('articles: create with rich text, tags, placements, top news, multiple images', async () => {
    const form = new FormData();
    form.append('type', 'news');
    form.append('title', 'ZZ Test Article');
    form.append('category', 'Health');
    form.append('source', 'Community Voice');
    form.append('tags', JSON.stringify(['News', 'My Custom Tag']));
    form.append('placements', JSON.stringify(['relief_welfare', 'healthcare']));
    form.append('is_top_news', 'true');
    form.append('content', `<h2>Title</h2><p><strong>Bold</strong> <u>u</u></p><script>alert(1)</script><p>${'lorem ipsum '.repeat(40)}</p>`);
    if (IMAGE) {
      form.append('images', imageBlob(), 'a.jpg');
      form.append('images', imageBlob(), 'b.jpg');
    }
    const r = await call('/admin/content', { method: 'POST', token: superToken, form });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    articleId = r.json.data.id;
    articleSlug = r.json.data.slug;
    assert.deepEqual(r.json.data.tags, ['News', 'My Custom Tag']);
    assert.deepEqual([...r.json.data.placements].sort(), ['healthcare', 'relief_welfare']);
    assert.ok(r.json.data.excerpt.endsWith('…'));
    assert.ok(!r.json.data.excerpt.includes('<'));
    assert.ok(!r.json.data.content.includes('<script'));
    if (IMAGE) assert.equal(r.json.data.images.length, 2);
  });

  await t.test('articles: regular admin cannot create/edit/delete', async () => {
    const form = new FormData();
    form.append('type', 'news');
    form.append('title', 'x');
    form.append('content', '<p>x</p>');
    assert.equal((await call('/admin/content', { method: 'POST', token: adminToken, form })).status, 403);
    assert.equal((await call(`/admin/content/${articleId}`, { method: 'DELETE', token: adminToken })).status, 403);
    assert.equal((await call('/admin/content?type=news', { token: adminToken })).status, 403);
  });

  await t.test('articles: public filters (top news, placements) and newest-first order', async () => {
    const top = await call('/content?type=news&top_news=1');
    assert.ok(top.json.data.some((a) => a.id === articleId));
    assert.ok(top.json.data.every((a) => a.is_top_news));
    const food = await call('/content?type=news&placement=relief_welfare');
    assert.ok(food.json.data.some((a) => a.id === articleId));
    const clothing = await call('/content?type=news&placement=eye_operations');
    assert.ok(!clothing.json.data.some((a) => a.id === articleId));
    const all = await call('/content?type=news&limit=50');
    const dates = all.json.data.map((a) => new Date(a.published_at).getTime());
    assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
    const detail = await call(`/content/${encodeURIComponent(articleSlug)}`);
    assert.ok(detail.json.data.content.includes('<strong>Bold</strong>'));
  });

  await t.test('articles: reorder/remove/add images and update excerpt', async () => {
    const current = (await call(`/admin/content/${articleId}`, { token: superToken })).json.data;
    const form = new FormData();
    form.append('title', 'ZZ Test Article edited');
    form.append('content', '<p>Now short.</p>');
    form.append('placements', JSON.stringify(['eye_operations']));
    form.append('is_top_news', 'false');
    const order = [];
    if (IMAGE && current.images.length === 2) {
      form.append('images', imageBlob(), 'c.jpg');
      // reverse existing, drop nothing, insert new in the middle
      order.push(`existing:${current.images[1].id}`, 'new:0', `existing:${current.images[0].id}`);
    }
    form.append('image_order', JSON.stringify(order));
    const r = await call(`/admin/content/${articleId}`, { method: 'PUT', token: superToken, form });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.data.excerpt, 'Now short.');
    assert.deepEqual(r.json.data.placements, ['eye_operations']);
    assert.equal(r.json.data.is_top_news, false);
    assert.equal(r.json.data.slug, articleSlug); // URL stays stable
    if (IMAGE && current.images.length === 2) {
      assert.equal(r.json.data.images.length, 3);
      assert.equal(r.json.data.images[0].id, current.images[1].id);
      assert.equal(r.json.data.images[2].id, current.images[0].id);
      // remove one image
      const f2 = new FormData();
      f2.append('title', 'ZZ Test Article edited');
      f2.append('content', '<p>Now short.</p>');
      f2.append('image_order', JSON.stringify([`existing:${r.json.data.images[0].id}`]));
      const r2 = await call(`/admin/content/${articleId}`, { method: 'PUT', token: superToken, form: f2 });
      assert.equal(r2.json.data.images.length, 1);
      // image URL is served
      const img = await fetch(new URL(r2.json.data.images[0].url, API.replace(/\/api$/, '')));
      assert.equal(img.status, 200);
    }
  });

  let momentId;
  await t.test('moments: custom location, date → year, multiple images, no description', async () => {
    const form = new FormData();
    form.append('type', 'moment');
    form.append('location', 'ZZ Custom Village, Netrokona');
    form.append('moment_date', '2024-12-20');
    if (IMAGE) {
      form.append('images', imageBlob(), 'm1.jpg');
      form.append('images', imageBlob(), 'm2.jpg');
      const r = await call('/admin/content', { method: 'POST', token: superToken, form });
      assert.equal(r.status, 201, JSON.stringify(r.json));
      momentId = r.json.data.id;
      assert.equal(r.json.data.year, '2024');
      assert.equal(r.json.data.location, 'ZZ Custom Village, Netrokona');
      assert.equal(r.json.data.images.length, 2);
      assert.ok(r.json.data.title.includes('2024'));
    } else {
      const r = await call('/admin/content', { method: 'POST', token: superToken, form });
      assert.equal(r.status, 400); // a moment needs an image
    }
    const noImage = new FormData();
    noImage.append('type', 'moment');
    noImage.append('location', 'X');
    noImage.append('moment_date', '2024-01-01');
    assert.equal((await call('/admin/content', { method: 'POST', token: superToken, form: noImage })).status, 400);
    assert.equal((await call('/admin/content', { method: 'POST', token: adminToken, form: noImage })).status, 403);
  });

  await t.test('uploads: wrong file type rejected', async () => {
    const form = new FormData();
    form.append('type', 'news');
    form.append('title', 'x');
    form.append('content', '<p>x</p>');
    form.append('images', new Blob(['<?php echo 1;'], { type: 'application/x-php' }), 'shell.php');
    const r = await call('/admin/content', { method: 'POST', token: superToken, form });
    assert.equal(r.status, 400);
    const fake = new FormData();
    fake.append('type', 'news');
    fake.append('title', 'x');
    fake.append('content', '<p>x</p>');
    fake.append('images', new Blob(['not really an image'], { type: 'image/jpeg' }), 'fake.jpg');
    assert.equal((await call('/admin/content', { method: 'POST', token: superToken, form: fake })).status, 400);
  });

  await t.test('site images and settings are super-admin only', async () => {
    assert.equal((await call('/site-images')).status, 200);
    assert.equal((await call('/admin/site-images', { token: adminToken })).status, 403);
    assert.equal((await call('/admin/site-images', { token: superToken })).status, 200);
    assert.equal((await call('/auth/admins', { token: adminToken })).status, 403);
    assert.equal((await call('/auth/admins', { token: superToken })).status, 200);
  });

  await t.test('dashboard returns only permitted figures', async () => {
    const a = await call('/admin/dashboard', { token: adminToken });
    assert.equal(a.status, 200);
    assert.ok('patients_total' in a.json.data.stats);
    assert.ok(!('articles_total' in a.json.data.stats));
    const s = await call('/admin/dashboard', { token: superToken });
    assert.ok('articles_total' in s.json.data.stats && 'volunteers_total' in s.json.data.stats);
  });

  await t.test('site content: public payload, super-admin CRUD, regular admin blocked', async () => {
    const pub = await call('/site');
    assert.equal(pub.status, 200);
    assert.ok(pub.json.data.settings && Array.isArray(pub.json.data.stats) && Array.isArray(pub.json.data.programs));
    assert.ok(!('auto_since' in (pub.json.data.stats[0] || {}))); // internals not exposed
    for (const res of ['stats', 'timeline', 'programs', 'people', 'partners']) {
      assert.equal((await call(`/admin/site/${res}`, { token: adminToken })).status, 403, res);
      assert.equal((await call(`/admin/site/${res}`, { token: superToken })).status, 200, res);
    }
    assert.equal((await call('/admin/site/settings', { token: adminToken, method: 'PUT', body: { phone: '1' } })).status, 403);

    // timeline entry with an image, then delete
    const form = new FormData();
    form.append('year', '2026');
    form.append('title', 'ZZ Test milestone');
    form.append('is_milestone', 'true');
    form.append('is_published', 'true');
    if (IMAGE) form.append('images', imageBlob(), 't.jpg');
    const created = await call('/admin/site/timeline', { method: 'POST', token: superToken, form });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    assert.equal(created.json.data.is_milestone, true);
    if (IMAGE) assert.equal(created.json.data.images.length, 1);
    const bad = new FormData();
    bad.append('year', '1700');
    bad.append('title', '');
    const badRes = await call('/admin/site/timeline', { method: 'POST', token: superToken, form: bad });
    assert.equal(badRes.status, 400);
    assert.ok(badRes.json.errors.year && badRes.json.errors.title);
    assert.equal((await call(`/admin/site/timeline/${created.json.data.id}`, { method: 'DELETE', token: superToken })).status, 200);

    // programmes cannot be created or deleted
    const progs = (await call('/admin/site/programs', { token: superToken })).json.data;
    assert.equal((await call('/admin/site/programs', { method: 'POST', token: superToken, form: new FormData() })).status, 400);
    assert.equal((await call(`/admin/site/programs/${progs[0].id}`, { method: 'DELETE', token: superToken })).status, 400);

    // settings validation and round trip
    const before = (await call('/admin/site/settings', { token: superToken })).json.data;
    assert.equal((await call('/admin/site/settings', { method: 'PUT', token: superToken, body: { email: 'not-an-email' } })).status, 400);
    const saved = await call('/admin/site/settings', { method: 'PUT', token: superToken, body: { phone: before.phone || '01761102062' } });
    assert.equal(saved.status, 200);
  });

  await t.test('impact numbers: automatic patient counting adds new records', async () => {
    const stats = (await call('/admin/site/stats', { token: superToken })).json.data;
    const auto = stats.find((s) => s.auto_source === 'patients');
    if (!auto) return;
    const before = auto.display_value;
    const r = await call('/patients', { method: 'POST', body: { name: 'ZZ Test Counter', mobile: '01712000000', address: 'Phulpur', age: 30, department: 'Medicine' } });
    const after = (await call('/site')).json.data.stats.find((s) => s.id === auto.id).display_value;
    assert.equal(after, before + 1);
    const id = Number(r.json.data.patient_id.replace(/\D/g, ''));
    await call(`/admin/patients/${id}`, { method: 'DELETE', token: adminToken });
  });

  await t.test('patients: Excel export (both roles) honours filters', async () => {
    const res = await fetch(`${API}/admin/patients/export?department=Medicine`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /spreadsheetml/);
    assert.match(res.headers.get('content-disposition') || '', /aamf-patient-records-\d{4}-\d{2}-\d{2}\.xlsx/);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.equal(buf.subarray(0, 2).toString(), 'PK'); // xlsx = zip
    assert.equal((await fetch(`${API}/admin/patients/export`)).status, 401);
    const ranged = await call('/admin/patients?from=2000-01-01&to=2000-01-02', { token: adminToken });
    assert.equal(ranged.json.meta.total, 0);
  });

  await t.test('contact messages: public send, super-admin inbox, regular admin blocked', async () => {
    const bad = await call('/messages', { method: 'POST', body: { name: 'Z', contact: 'nope', topic: 'Other', message: '' } });
    assert.equal(bad.status, 400);
    assert.ok(bad.json.errors?.contact && bad.json.errors?.topic && bad.json.errors?.message);
    const topics = (await call('/message-topics')).json.data;
    const ok = await call('/messages', { method: 'POST', body: { name: 'ZZ Test Sender', contact: 'ZZ@Example.com', topic: topics[0], message: 'Hello\nsecond line' } });
    assert.equal(ok.status, 201);
    const viaPhone = await call('/messages', { method: 'POST', body: { name: 'ZZ Test Sender', contact: '+8801712345678', topic: topics[1], message: 'Phone message' } });
    assert.equal(viaPhone.status, 201);
    assert.equal((await call('/admin/messages', { token: adminToken })).status, 403);
    assert.equal((await call('/admin/messages')).status, 401);
    const list = await call('/admin/messages?search=ZZ%20Test%20Sender', { token: superToken });
    assert.equal(list.status, 200);
    assert.equal(list.json.data.length, 2);
    const emailMsg = list.json.data.find((m) => m.email);
    assert.equal(emailMsg.email, 'zz@example.com');
    assert.equal(emailMsg.message, 'Hello\nsecond line');
    assert.equal(list.json.data.find((m) => m.phone).phone, '01712345678');
    assert.equal((await call(`/admin/messages/${emailMsg.id}`, { method: 'PATCH', token: adminToken, body: { is_read: true } })).status, 403);
    const read = await call(`/admin/messages/${emailMsg.id}`, { method: 'PATCH', token: superToken, body: { is_read: true } });
    assert.equal(read.json.data.is_read, true);
    assert.equal((await call(`/admin/messages/${emailMsg.id}`, { method: 'DELETE', token: adminToken })).status, 403);
    for (const m of list.json.data) assert.equal((await call(`/admin/messages/${m.id}`, { method: 'DELETE', token: superToken })).status, 200);
  });

  await t.test('cleanup', async () => {
    assert.equal((await call(`/admin/content/${articleId}`, { method: 'DELETE', token: superToken })).status, 200);
    if (momentId) assert.equal((await call(`/admin/content/${momentId}`, { method: 'DELETE', token: superToken })).status, 200);
  });
});
