// Analytics computed live from the database, replacing the static
// weeklyPestData / zoneAlertData / confidenceData / batteryData mocks.

import { getDb } from './db.js';

const DAY = 24 * 3600 * 1000;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function buildAnalytics() {
  const db = getDb();

  // ── Last 7 days of detections and confidence ──
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weeklyPestData = [];
  const confidenceData = [];

  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(today.getTime() - i * DAY);
    const dayEnd = new Date(dayStart.getTime() + DAY);
    const dayDetections = db.detections.filter((d) => {
      const t = new Date(d.timestamp).getTime();
      return t >= dayStart.getTime() && t < dayEnd.getTime();
    });
    weeklyPestData.push({
      day: DAY_NAMES[dayStart.getDay()],
      detections: dayDetections.filter((d) => d.status === 'PEST_DETECTED').length,
    });
    const confidences = dayDetections.map((d) => d.confidence).filter((c) => c != null);
    confidenceData.push({
      day: DAY_NAMES[dayStart.getDay()],
      confidence: confidences.length ? Math.round(Math.max(...confidences)) : 0,
    });
  }

  // ── Alerts by zone (all-time) ──
  const zoneMap = new Map();
  for (const alert of db.alerts) {
    zoneMap.set(alert.zone, (zoneMap.get(alert.zone) ?? 0) + 1);
  }
  const knownZones = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
  const zoneAlertData = [...zoneMap.entries()].map(([zone, alerts]) => ({ zone, alerts }));
  for (const z of knownZones) {
    if (!zoneMap.has(z)) zoneAlertData.push({ zone: z, alerts: 0 });
  }
  zoneAlertData.sort((a, b) => b.alerts - a.alerts);

  // ── Sensor batteries ──
  const batteryData = db.sensors.map((s) => ({ sensor: s.id, battery: s.battery }));

  return { weeklyPestData, zoneAlertData, confidenceData, batteryData };
}
