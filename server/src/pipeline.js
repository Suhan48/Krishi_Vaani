// Detection ingestion pipeline: a sensor reports a reading, the server
// stores the detection, and raises an alert + notification when a pest
// is detected. This is the "brain" that used to live in the frontend's
// simulatePestDetection().

import { getDb, persist } from './db.js';
import { getPestForCrop } from './pestLibrary.js';
import { fmtDate, fmtTime } from './seed.js';
import { zoneLabel } from './zones.js';

// Confidence at/above which we raise a CRITICAL alert, below it a WARNING.
const CRITICAL_THRESHOLD = 75;
// Confidence below which we only keep the sensor in MONITORING, no alert.
const ALERT_THRESHOLD = 40;

export function ingestDetection({ sensorId, status, confidence }) {
  const db = getDb();

  const sensor = db.sensors.find((s) => s.id === sensorId);
  if (!sensor) {
    const err = new Error(`Unknown sensor: ${sensorId}`);
    err.status = 404;
    throw err;
  }

  const nextStatus = status ?? 'NORMAL';
  const conf = typeof confidence === 'number' ? confidence : null;

  const now = new Date();
  const iso = now.toISOString();

  // 1. Update the sensor
  sensor.status = nextStatus;
  sensor.confidence = conf ?? undefined;
  sensor.lastUpdate = fmtTime(iso);
  sensor.online = true;

  const detection = {
    id: `D${String(++db.counters.detection).padStart(3, '0')}`,
    sensorId: sensor.id,
    farmId: sensor.farmId,
    farmName: sensor.farmName,
    zone: sensor.zone.replace('Zone ', ''),
    timestamp: iso,
    date: fmtDate(iso),
    time: fmtTime(iso),
    status: nextStatus,
    confidence: conf,
    crop: db.farms.find((f) => f.id === sensor.farmId)?.crop ?? 'Coffee',
  };
  db.detections.unshift(detection);

  let alert = null;
  let notification = null;

  const pest = getPestForCrop(detection.crop);

  if (nextStatus === 'PEST_DETECTED' && (conf ?? 0) >= ALERT_THRESHOLD) {
    const severity = (conf ?? 0) >= CRITICAL_THRESHOLD ? 'CRITICAL' : 'WARNING';

    alert = {
      id: `A${String(++db.counters.alert).padStart(3, '0')}`,
      detectionId: detection.id,
      userId: db.user.id,
      farm: sensor.farmName,
      zone: sensor.zone,
      sensor: sensor.id,
      crop: detection.crop,
      message:
        severity === 'CRITICAL'
          ? `High probability of pest activity detected in ${zoneLabel(sensor.zone)}.`
          : `Unusual activity detected in ${zoneLabel(sensor.zone)}. Please monitor.`,
      severity,
      timestamp: detection.time,
      confidence: conf,
      read: false,
      reviewed: false,
      pestName: pest.pestName,
      pestScientificName: pest.scientificName,
      pestStage: pest.currentStage,
      hoursToAct: pest.hoursToActBefore,
      treatment: pest.treatment,
      smsSent: false,
      whatsappSent: false,
    };
    db.alerts.unshift(alert);

    notification = {
      id: `N${String(++db.counters.notification).padStart(3, '0')}`,
      message: `🚨 ${pest.pestName} detected in ${zoneLabel(sensor.zone)}`,
      farm: sensor.farmName,
      time: detection.time,
      type: severity,
      read: false,
      alertId: alert.id,
    };
    db.notifications.unshift(notification);

    // 2. Farm health reflects the alert
    const farm = db.farms.find((f) => f.id === sensor.farmId);
    if (farm) farm.status = severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING';
  } else if (nextStatus === 'NORMAL') {
    // Recover the farm if no other alerts are open for it
    const openAlert = db.alerts.find(
      (a) => a.farm === sensor.farmName && a.severity !== 'NORMAL' && !a.reviewed
    );
    if (!openAlert) {
      const farm = db.farms.find((f) => f.id === sensor.farmId);
      if (farm) farm.status = 'HEALTHY';
    }
  }

  persist();
  return { detection, alert, notification };
}
