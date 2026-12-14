import { Op } from 'sequelize';
import { ContactMessage, MESSAGE_TOPICS } from '../models/index.js';
import { badRequest, cleanString, escapeLike, normalizeBdMobile, notFound, pageMeta, pagination, toBoolean } from '../utils/http.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function dto(row) {
  const d = row.toJSON ? row.toJSON() : row;
  return {
    id: d.id,
    name: d.name,
    phone: d.phone,
    email: d.email,
    topic: d.topic,
    message: d.message,
    is_read: Boolean(d.is_read),
    created_at: d.created_at
  };
}

/** One field, "phone or email", split into the matching column. */
export function parseContact(value) {
  const text = cleanString(value, 190);
  if (!text) return null;
  if (EMAIL_RE.test(text)) return { email: text.toLowerCase(), phone: null };
  const phone = normalizeBdMobile(text);
  return phone ? { phone, email: null } : null;
}

export function validateMessage(body) {
  const errors = {};
  const name = cleanString(body.name, 120);
  if (!name || name.length < 2) errors.name = 'Please enter your name.';

  const contact = parseContact(body.contact);
  if (!contact) errors.contact = 'Enter an 11-digit mobile number or an email address.';

  const topic = MESSAGE_TOPICS.includes(body.topic) ? body.topic : null;
  if (!topic) errors.topic = 'Choose a topic.';

  // Keep line breaks in the message; only trim the ends.
  const message = typeof body.message === 'string' ? body.message.replace(/\r\n/g, '\n').trim().slice(0, 3000) : '';
  if (message.length < 5) errors.message = 'Please write a short message.';

  if (Object.keys(errors).length) throw badRequest('Please correct the highlighted fields.', errors);
  return { name, ...contact, topic, message };
}

export function listTopics(_req, res) {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ data: MESSAGE_TOPICS });
}

// Public: Contact page form.
export async function sendMessage(req, res) {
  // Honeypot: bots fill the hidden "website" field; pretend success.
  if (cleanString(req.body.website)) return res.status(201).json({ message: 'Message sent.' });
  const fields = validateMessage(req.body);
  await ContactMessage.create(fields);
  res.status(201).json({ message: 'Thank you. Your message has been sent to the foundation.' });
}

export async function listMessages(req, res) {
  const pageInfo = pagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const where = {};
  const search = cleanString(req.query.search, 120);
  if (search) {
    const like = `%${escapeLike(search)}%`;
    where[Op.or] = [
      { name: { [Op.like]: like } },
      { phone: { [Op.like]: like } },
      { email: { [Op.like]: like } },
      { message: { [Op.like]: like } }
    ];
  }
  if (req.query.status === 'unread') where.is_read = false;
  if (req.query.status === 'read') where.is_read = true;
  if (MESSAGE_TOPICS.includes(req.query.topic)) where.topic = req.query.topic;

  const order = String(req.query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const [{ rows, count }, unread] = await Promise.all([
    ContactMessage.findAndCountAll({ where, order: [['created_at', order], ['id', order]], limit: pageInfo.limit, offset: pageInfo.offset }),
    ContactMessage.count({ where: { is_read: false } })
  ]);
  res.set('Cache-Control', 'no-store');
  res.json({ data: rows.map(dto), meta: { ...pageMeta(pageInfo, count), unread } });
}

export async function updateMessage(req, res) {
  const row = await ContactMessage.findByPk(req.params.id);
  if (!row) throw notFound('Message not found.');
  if (req.body.is_read === undefined) throw badRequest('Nothing to update.');
  await row.update({ is_read: toBoolean(req.body.is_read) });
  res.json({ data: dto(row), message: row.is_read ? 'Marked as read.' : 'Marked as unread.' });
}

export async function deleteMessage(req, res) {
  const row = await ContactMessage.findByPk(req.params.id);
  if (!row) throw notFound('Message not found.');
  await row.destroy();
  res.json({ message: 'Message deleted.' });
}
