import { Router } from 'express';
import { getDb, persist, resetDb } from './db.js';
import { ingestDetection } from './pipeline.js';
import { buildAnalytics } from './analytics.js';
import { fmtTime } from './seed.js';
import {
  twilioConfigured, whatsappConfigured, sendTwilioSms, sendTwilioWhatsApp,
} from './twilio.js';

export const api = Router();

const err = (status, message) => {
  const e = new Error(message);
  e.status = status;
  return e;
};

// ── Health ─────────────────────────────────────────────
api.get('/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

// ── Auth (prototype: no password storage; phone identifies the user) ──
api.post('/auth/login', (req, res) => {
  const { phone } = req.body ?? {};
  if (!phone || !String(phone).trim()) throw err(400, 'Mobile number is required.');

  const db = getDb();
  const digits = String(phone).replace(/\D/g, '').slice(-10);

  let user = db.users.find((u) => u.phone.replace(/\D/g, '').endsWith(digits));
  if (!user) {
    // New phone: create a user with defaults, plus one starter farm
    user = {
      id: `U${String(db.users.length + 1).padStart(3, '0')}`,
      name: 'Farmer',
      phone: `+91 ${digits}`,
      email: '',
      state: 'Karnataka',
      district: '',
      village: '',
      language: 'English',
    };
    db.users.push(user);
    persist();
  }
  res.json({ user });
});

api.post('/auth/register', (req, res) => {
  const { name, phone, email, state, district, village, language } = req.body ?? {};
  const db = getDb();
  const digits = String(phone ?? '').replace(/\D/g, '').slice(-10);
  if (!name?.trim() || !digits) throw err(400, 'Name and mobile number are required.');

  let user = db.users.find((u) => u.phone.replace(/\D/g, '').endsWith(digits));
  if (user) {
    Object.assign(user, {
      name, email, state, district, village, language,
      phone: user.phone ?? `+91 ${digits}`,
    });
  } else {
    user = {
      id: `U${String(db.users.length + 1).padStart(3, '0')}`,
      name, email, state, district, village, language,
      phone: `+91 ${digits}`,
    };
    db.users.push(user);
  }
  db.user = user;
  persist();
  res.json({ user });
});

// ── User ───────────────────────────────────────────────
api.get('/user', (req, res) => {
  const db = getDb();
  res.json({ user: db.user });
});

api.patch('/user', (req, res) => {
  const db = getDb();
  const allowed = ['name', 'phone', 'email', 'state', 'district', 'village', 'language'];
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) db.user[key] = req.body[key];
  }
  persist();
  res.json({ user: db.user });
});

// ── Bootstrap: everything the app needs in one call ────
api.get('/bootstrap', (_req, res) => {
  const db = getDb();
  res.json({
    user: db.user,
    farms: db.farms,
    sensors: db.sensors,
    detections: db.detections,
    alerts: db.alerts,
    notifications: db.notifications,
    sentNotifications: db.sentNotifications,
    analytics: buildAnalytics(),
  });
});

// ── Farms ──────────────────────────────────────────────
api.get('/farms', (_req, res) => {
  res.json({ farms: getDb().farms });
});

api.post('/farms', (req, res) => {
  const db = getDb();
  const { name, location, state, district, village, crop, cropVariety, area, sensorCount, coordinates } = req.body ?? {};
  if (!name?.trim() || !crop?.trim()) throw err(400, 'Farm name and crop are required.');

  const farm = {
    id: `F${String(++db.counters.farm).padStart(3, '0')}`,
    userId: db.user.id,
    name,
    location: location || `${district}, ${state}`,
    state, district, village,
    crop, cropVariety: cropVariety ?? '',
    area: Number(area) > 0 ? Number(area) : 1,
    sensorCount: Number.isFinite(Number(sensorCount)) ? Number(sensorCount) : 0,
    status: 'HEALTHY',
    coordinates: coordinates ?? { lat: 13.3161, lng: 75.772 },
  };
  db.farms.push(farm);
  persist();
  res.status(201).json({ farm });
});

// ── Sensors ────────────────────────────────────────────
api.get('/sensors', (_req, res) => {
  res.json({ sensors: getDb().sensors });
});

// ── Detections (sensor webhook) ────────────────────────
api.get('/detections', (req, res) => {
  const { sensorId } = req.query;
  let list = getDb().detections;
  if (sensorId) list = list.filter((d) => d.sensorId === sensorId);
  res.json({ detections: list });
});

api.post('/detections', (req, res) => {
  const result = ingestDetection(req.body ?? {});
  res.status(201).json(result);
});

// ── Alerts ─────────────────────────────────────────────
api.get('/alerts', (_req, res) => {
  res.json({ alerts: getDb().alerts });
});

api.patch('/alerts/:id', (req, res) => {
  const db = getDb();
  const alert = db.alerts.find((a) => a.id === req.params.id);
  if (!alert) throw err(404, 'Alert not found.');

  const allowed = ['read', 'reviewed', 'smsSent', 'whatsappSent'];
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) alert[key] = Boolean(req.body[key]);
  }
  persist();
  res.json({ alert });
});

// ── Notifications ──────────────────────────────────────
api.get('/notifications', (_req, res) => {
  res.json({ notifications: getDb().notifications });
});

api.patch('/notifications/:id/read', (req, res) => {
  const db = getDb();
  const n = db.notifications.find((x) => x.id === req.params.id);
  if (!n) throw err(404, 'Notification not found.');
  n.read = true;
  persist();
  res.json({ notification: n });
});

api.post('/notifications/read-all', (_req, res) => {
  const db = getDb();
  db.notifications.forEach((n) => { n.read = true; });
  persist();
  res.json({ notifications: db.notifications });
});

// ── Analytics ──────────────────────────────────────────
api.get('/analytics', (_req, res) => {
  res.json({ analytics: buildAnalytics() });
});

// ── Outbound notifications (SMS / WhatsApp) ────────────
// Real delivery via Twilio when credentials are configured in .env;
// otherwise the send is simulated and only recorded.
const send = (channel) => async (req, res) => {
  const db = getDb();
  const { to, message, farm, sensor, alertId } = req.body ?? {};
  if (!to?.trim()) throw err(400, 'Recipient phone is required.');
  if (!message?.trim()) throw err(400, 'Message is required.');

  const useTwilio =
    (channel === 'SMS' && twilioConfigured()) ||
    (channel === 'WhatsApp' && whatsappConfigured());

  let delivery = { ok: true, simulated: true };
  if (useTwilio) {
    delivery = channel === 'SMS'
      ? await sendTwilioSms(to, message)
      : await sendTwilioWhatsApp(to, message);
  }

  const record = {
    id: `${channel === 'SMS' ? 'SMS' : 'WA'}_${Date.now()}`,
    channel,
    to,
    message,
    sentAt: fmtTime(new Date().toISOString()),
    status: delivery.ok ? 'Sent' : 'Failed',
    simulated: !useTwilio,
    farm: farm ?? '',
    sensor: sensor ?? '',
  };
  db.sentNotifications.unshift(record);

  if (alertId) {
    const alert = db.alerts.find((a) => a.id === alertId);
    if (alert && delivery.ok) {
      if (channel === 'SMS') alert.smsSent = true;
      else alert.whatsappSent = true;
    }
  }
  persist();

  if (!delivery.ok) {
    throw err(502, delivery.error);
  }
  res.status(201).json({ sent: record });
};

api.post('/notify/sms', send('SMS'));
api.post('/notify/whatsapp', send('WhatsApp'));

// Lets the frontend show whether real provider delivery is active
api.get('/notify/status', (_req, res) => {
  res.json({
    sms: twilioConfigured() ? 'twilio' : 'simulated',
    whatsapp: whatsappConfigured() ? 'twilio-sandbox' : 'simulated',
  });
});

api.get('/sent-notifications', (_req, res) => {
  res.json({ sentNotifications: getDb().sentNotifications });
});

// ── Demo controls ──────────────────────────────────────
api.post('/demo/reset', (_req, res) => {
  const db = resetDb();
  res.json({
    user: db.user,
    farms: db.farms,
    sensors: db.sensors,
    detections: db.detections,
    alerts: db.alerts,
    notifications: db.notifications,
    sentNotifications: db.sentNotifications,
    analytics: buildAnalytics(),
  });
});
