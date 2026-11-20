import { PERMISSIONS } from '../config/permissions.js';
import { can } from '../middleware/auth.js';
import { DEFAULT_EVENTS } from '../migrations/004-seed-events.js';
import { EVENT_KEYS, Event } from '../models/index.js';
import { APP_TIMEZONE, firstFridayOfCurrentMonth, isValidDateOnly } from '../utils/dates.js';
import { HttpError, badRequest, cleanString, notFound } from '../utils/http.js';

/**
 * Effective date of an event:
 *  - manual → the date an administrator chose (always wins)
 *  - auto   → first Friday of the current month in Asia/Dhaka, computed at read
 *             time so it rolls over every month and never overwrites a manual date
 *  - none   → not announced
 */
export function resolveEvent(row, now = new Date()) {
  const data = row.toJSON ? row.toJSON() : row;
  let effectiveDate = null;
  if (data.date_mode === 'manual') effectiveDate = data.event_date;
  else if (data.date_mode === 'auto') effectiveDate = firstFridayOfCurrentMonth(now);

  return {
    key: data.event_key,
    title: data.title,
    location: data.location,
    date_mode: data.date_mode,
    manual_date: data.date_mode === 'manual' ? data.event_date : null,
    effective_date: effectiveDate,
    date_is_automatic: data.date_mode === 'auto',
    timezone: APP_TIMEZONE,
    updated_at: data.updated_at
  };
}

async function loadAll() {
  let rows = await Event.findAll();
  if (rows.length < EVENT_KEYS.length) {
    // Self-heal if the seed migration was skipped.
    for (const event of DEFAULT_EVENTS) {
      await Event.findOrCreate({
        where: { event_key: event.key },
        defaults: { title: event.title, date_mode: event.mode, location: event.location }
      });
    }
    rows = await Event.findAll();
  }
  return EVENT_KEYS.map((key) => rows.find((r) => r.event_key === key)).filter(Boolean);
}

export async function listPublicEvents(_req, res) {
  const rows = await loadAll();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ data: Object.fromEntries(rows.map((r) => [r.event_key, resolveEvent(r)])) });
}

export async function listAdminEvents(req, res) {
  const rows = await loadAll();
  res.set('Cache-Control', 'no-store');
  res.json({
    data: rows.map((row) => resolveEvent(row)),
    abilities: {
      edit_date: can(req, PERMISSIONS.EVENTS_EDIT_DATE),
      edit_title: can(req, PERMISSIONS.EVENTS_EDIT_TITLE),
      edit_location: can(req, PERMISSIONS.EVENTS_EDIT_LOCATION)
    }
  });
}

/**
 * PUT /api/admin/events/:key
 * Body: { title?, location?, date_mode?: 'auto'|'manual'|'none', event_date?: 'YYYY-MM-DD' }
 * Field-level authorization: a field the caller may not edit is rejected with
 * 403 if it is present AND different from the stored value, so a regular Admin
 * cannot change a title/location by calling the API directly.
 */
export async function updateEvent(req, res) {
  const { key } = req.params;
  if (!EVENT_KEYS.includes(key)) throw notFound('Event not found.');
  const row = (await loadAll()).find((r) => r.event_key === key);
  const changes = {};
  const errors = {};

  if (req.body.title !== undefined) {
    const title = cleanString(req.body.title, 200);
    if (title !== row.title) {
      if (!can(req, PERMISSIONS.EVENTS_EDIT_TITLE)) throw new HttpError(403, 'Only a Super Admin can change event titles.');
      if (!title) errors.title = 'Title is required.';
      else changes.title = title;
    }
  }

  if (req.body.location !== undefined) {
    const location = cleanString(req.body.location, 200);
    if (location !== (row.location || null)) {
      if (!can(req, PERMISSIONS.EVENTS_EDIT_LOCATION)) throw new HttpError(403, 'Only a Super Admin can change event locations.');
      changes.location = location;
    }
  }

  if (req.body.date_mode !== undefined || req.body.event_date !== undefined) {
    if (!can(req, PERMISSIONS.EVENTS_EDIT_DATE)) throw new HttpError(403, 'You cannot change event dates.');
    let mode = req.body.date_mode ?? (req.body.event_date ? 'manual' : row.date_mode);
    if (!['auto', 'manual', 'none'].includes(mode)) errors.date_mode = 'Invalid date mode.';
    if (mode === 'auto' && key !== 'join_program') {
      errors.date_mode = 'Automatic dates are only available for Join Our Program.';
    }
    if (mode === 'manual') {
      const date = req.body.event_date ?? row.event_date;
      if (!isValidDateOnly(date)) errors.event_date = 'Choose a valid date.';
      else changes.event_date = date;
    } else if (mode) {
      // Switching to auto/none keeps no stale manual date around.
      changes.event_date = null;
    }
    if (!errors.date_mode) changes.date_mode = mode;
  }

  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);

  if (Object.keys(changes).length) await row.update({ ...changes, updated_by: req.admin.id });
  res.json({ data: resolveEvent(row), message: 'Event updated.' });
}
