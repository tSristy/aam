import { Op } from 'sequelize';
import { PERMISSIONS } from '../config/permissions.js';
import { can } from '../middleware/auth.js';
import { ContentPost, Event, Patient, Volunteer } from '../models/index.js';
import { startOfTodayInZone } from '../utils/dates.js';
import { resolveEvent } from './event.controller.js';
import { formatPatientId } from './patient.controller.js';

// Returns only the figures the signed-in role is allowed to see.
export async function getDashboard(req, res) {
  const startOfToday = startOfTodayInZone();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const result = { stats: {} };

  if (can(req, PERMISSIONS.PATIENTS_VIEW)) {
    const [total, today, last30, recent, byDepartment] = await Promise.all([
      Patient.count(),
      Patient.count({ where: { registered_at: { [Op.gte]: startOfToday } } }),
      Patient.count({ where: { registered_at: { [Op.gte]: thirtyDaysAgo } } }),
      Patient.findAll({ order: [['registered_at', 'DESC']], limit: 6 }),
      Patient.findAll({
        attributes: ['department', [Patient.sequelize.fn('COUNT', Patient.sequelize.col('id')), 'count']],
        where: { registered_at: { [Op.gte]: thirtyDaysAgo } },
        group: ['department'],
        order: [[Patient.sequelize.literal('count'), 'DESC']],
        limit: 5,
        raw: true
      })
    ]);
    result.stats.patients_total = total;
    result.stats.patients_today = today;
    result.stats.patients_30d = last30;
    result.recent_patients = recent.map((p) => ({
      id: p.id,
      patient_id: formatPatientId(p.id),
      name: p.name,
      mobile: p.mobile,
      department: p.department,
      registered_at: p.registered_at
    }));
    result.top_departments = byDepartment.map((d) => ({ department: d.department, count: Number(d.count) }));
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
  if (can(req, PERMISSIONS.EVENTS_VIEW)) {
    result.events = (await Event.findAll()).map((row) => resolveEvent(row));
  }

  res.set('Cache-Control', 'no-store');
  res.json({ data: result });
}
