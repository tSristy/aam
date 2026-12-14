import { Op } from 'sequelize';
import { PERMISSIONS } from '../config/permissions.js';
import { SITE_IMAGE_SLOTS } from '../config/siteImageSlots.js';
import { can } from '../middleware/auth.js';
import { ContactMessage, ContentPost, Event, Patient, SiteImage, Volunteer } from '../models/index.js';
import { APP_TIMEZONE, startOfTodayInZone } from '../utils/dates.js';
import { resolveEvent } from './event.controller.js';
import { formatPatientId } from './patient.controller.js';

const DAY = 24 * 3600 * 1000;
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE });

/** Registrations per day (Bangladesh time) for the last `days` days, oldest first. */
async function dailyRegistrations(startOfToday, days) {
  const from = new Date(startOfToday.getTime() - (days - 1) * DAY);
  const rows = await Patient.findAll({ attributes: ['registered_at'], where: { registered_at: { [Op.gte]: from } }, raw: true });
  const counts = new Map();
  for (const r of rows) {
    const k = dayKey.format(new Date(r.registered_at));
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  return Array.from({ length: days }, (_, i) => {
    // Noon of each day keeps the date right whatever the server time zone.
    const date = dayKey.format(new Date(from.getTime() + i * DAY + 12 * 3600 * 1000));
    return { date, count: counts.get(date) || 0 };
  });
}

// Returns only the figures the signed-in role is allowed to see.
export async function getDashboard(req, res) {
  const startOfToday = startOfTodayInZone();
  const startOfYesterday = new Date(startOfToday.getTime() - DAY);
  const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * DAY);
  const thirtyDaysAgo = new Date(Date.now() - 30 * DAY);
  const result = { stats: {} };

  if (can(req, PERMISSIONS.PATIENTS_VIEW)) {
    const [total, today, yesterday, last7, last30, recent, byDepartment, daily] = await Promise.all([
      Patient.count(),
      Patient.count({ where: { registered_at: { [Op.gte]: startOfToday } } }),
      Patient.count({ where: { registered_at: { [Op.gte]: startOfYesterday, [Op.lt]: startOfToday } } }),
      Patient.count({ where: { registered_at: { [Op.gte]: sevenDaysAgo } } }),
      Patient.count({ where: { registered_at: { [Op.gte]: thirtyDaysAgo } } }),
      Patient.findAll({ order: [['registered_at', 'DESC']], limit: 8 }),
      Patient.findAll({
        attributes: ['department', [Patient.sequelize.fn('COUNT', Patient.sequelize.col('id')), 'count']],
        where: { registered_at: { [Op.gte]: thirtyDaysAgo } },
        group: ['department'],
        order: [[Patient.sequelize.literal('count'), 'DESC']],
        limit: 5,
        raw: true
      }),
      dailyRegistrations(startOfToday, 14)
    ]);
    Object.assign(result.stats, {
      patients_total: total,
      patients_today: today,
      patients_yesterday: yesterday,
      patients_7d: last7,
      patients_30d: last30
    });
    result.recent_patients = recent.map((p) => ({
      id: p.id,
      patient_id: formatPatientId(p.id),
      name: p.name,
      mobile: p.mobile,
      department: p.department,
      registered_at: p.registered_at
    }));
    result.top_departments = byDepartment.map((d) => ({ department: d.department, count: Number(d.count) }));
    result.daily_registrations = daily;
  }

  if (can(req, PERMISSIONS.VOLUNTEERS_MANAGE)) {
    result.stats.volunteers_total = await Volunteer.count();
    result.stats.volunteers_new = await Volunteer.count({ where: { status: 'new' } });
  }
  if (can(req, PERMISSIONS.ARTICLES_MANAGE)) {
    result.stats.articles_total = await ContentPost.count({ where: { type: 'news' } });
  }
  if (can(req, PERMISSIONS.MOMENTS_MANAGE)) {
    result.stats.moments_total = await ContentPost.count({ where: { type: 'moment' } });
  }
  if (can(req, PERMISSIONS.MESSAGES_MANAGE)) {
    const [unread, latest] = await Promise.all([
      ContactMessage.count({ where: { is_read: false } }),
      ContactMessage.findAll({ where: { is_read: false }, order: [['created_at', 'DESC']], limit: 3 })
    ]);
    result.stats.messages_unread = unread;
    result.unread_messages = latest.map((m) => ({ id: m.id, name: m.name, topic: m.topic, message: m.message.slice(0, 160), created_at: m.created_at }));
  }
  if (can(req, PERMISSIONS.IMAGES_MANAGE)) {
    const used = new Set((await SiteImage.findAll({ attributes: ['slot'], group: ['slot'], raw: true })).map((r) => r.slot));
    result.missing_images = SITE_IMAGE_SLOTS.filter((s) => !used.has(s.key)).map((s) => ({ key: s.key, label: s.label, page: s.page }));
  }
  if (can(req, PERMISSIONS.EVENTS_VIEW)) {
    const today = dayKey.format(new Date());
    result.events = (await Event.findAll()).map((row) => {
      const e = resolveEvent(row);
      return { ...e, is_past: Boolean(e.effective_date && e.effective_date < today) };
    });
  }

  res.set('Cache-Control', 'no-store');
  res.json({ data: result });
}
