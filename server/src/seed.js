// Builds the initial database state. Timestamps are generated relative to
// "now" so the weekly analytics always show fresh, sensible data.

const DAY = 24 * 3600 * 1000;

/** Date `daysAgo` back, at the given local time of day. */
const at = (daysAgo, hour, minute) => {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(hour, minute, 0, 0);
  return d;
};

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

export function buildSeed() {
  const user = {
    id: 'U001',
    name: 'Suhan',
    phone: '+91 63600 46402',
    email: 'suhan49@icloud.com',
    state: 'Karnataka',
    district: 'Chikkamagalur',
    village: 'Chikkamagalur',
    language: 'English',
  };

  const farms = [
    {
      id: 'F001', userId: 'U001', name: 'Suhan Farm',
      location: 'Chikkamagalur, Karnataka', state: 'Karnataka',
      district: 'Chikkamagalur', village: 'Chikkamagalur',
      crop: 'Coffee', cropVariety: 'Arabica', area: 6, sensorCount: 4,
      status: 'WARNING', coordinates: { lat: 13.3161, lng: 75.772 },
    },
    {
      id: 'F002', userId: 'U001', name: 'Green Valley Farm',
      location: 'Chikkamagalur, Karnataka', state: 'Karnataka',
      district: 'Chikkamagalur', village: 'Mudigere',
      crop: 'Pepper', cropVariety: 'Karimunda', area: 4, sensorCount: 4,
      status: 'HEALTHY', coordinates: { lat: 13.1313, lng: 75.6394 },
    },
    {
      id: 'F003', userId: 'U001', name: 'Sunrise Farm',
      location: 'Chikkamagalur, Karnataka', state: 'Karnataka',
      district: 'Chikkamagalur', village: 'Koppa',
      crop: 'Cardamom', cropVariety: 'Mysore', area: 3, sensorCount: 4,
      status: 'HEALTHY', coordinates: { lat: 13.5353, lng: 75.3598 },
    },
  ];

  const now = new Date();
  const lastUpdate = fmtTime(now.toISOString());

  const mkSensor = (id, farmId, farmName, zone, status, battery, signal, online, confidence, lat, lng) => ({
    id, farmId, farmName, zone, status, battery, signal, online,
    lastUpdate, confidence, lat, lng,
  });

  const sensors = [
    mkSensor('S01', 'F001', 'Suhan Farm', 'Zone A', 'NORMAL', 91, 'Strong', true, undefined, 13.317, 75.771),
    mkSensor('S02', 'F001', 'Suhan Farm', 'Zone B', 'PEST_DETECTED', 82, 'Strong', true, 93, 13.316, 75.773),
    mkSensor('S03', 'F001', 'Suhan Farm', 'Zone C', 'NORMAL', 76, 'Medium', true, undefined, 13.315, 75.771),
    mkSensor('S04', 'F001', 'Suhan Farm', 'Zone D', 'MONITORING', 65, 'Medium', true, undefined, 13.314, 75.773),
    mkSensor('S05', 'F002', 'Green Valley Farm', 'Zone A', 'NORMAL', 88, 'Strong', true, undefined, 13.132, 75.639),
    mkSensor('S06', 'F002', 'Green Valley Farm', 'Zone B', 'NORMAL', 72, 'Strong', true, undefined, 13.131, 75.641),
    mkSensor('S07', 'F002', 'Green Valley Farm', 'Zone C', 'NORMAL', 55, 'Weak', true, undefined, 13.13, 75.639),
    mkSensor('S08', 'F002', 'Green Valley Farm', 'Zone D', 'NORMAL', 44, 'Weak', false, undefined, 13.129, 75.641),
    mkSensor('S09', 'F003', 'Sunrise Farm', 'Zone A', 'NORMAL', 95, 'Strong', true, undefined, 13.536, 75.36),
    mkSensor('S10', 'F003', 'Sunrise Farm', 'Zone B', 'NORMAL', 80, 'Strong', true, undefined, 13.535, 75.362),
    mkSensor('S11', 'F003', 'Sunrise Farm', 'Zone C', 'MONITORING', 61, 'Medium', true, undefined, 13.534, 75.36),
    mkSensor('S12', 'F003', 'Sunrise Farm', 'Zone D', 'NORMAL', 74, 'Strong', true, undefined, 13.533, 75.362),
  ];

  const detectionSpecs = [
    { id: 'D001', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', ts: at(0, 10, 42), status: 'PEST_DETECTED', confidence: 93, crop: 'Coffee' },
    { id: 'D002', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', ts: at(1, 15, 20), status: 'PEST_DETECTED', confidence: 89, crop: 'Coffee' },
    { id: 'D003', sensorId: 'S01', farmId: 'F001', farmName: 'Suhan Farm', zone: 'A', ts: at(2, 11, 15), status: 'NORMAL', confidence: null, crop: 'Coffee' },
    { id: 'D004', sensorId: 'S04', farmId: 'F001', farmName: 'Suhan Farm', zone: 'D', ts: at(3, 9, 40), status: 'WARNING', confidence: 58, crop: 'Coffee' },
    { id: 'D005', sensorId: 'S03', farmId: 'F001', farmName: 'Suhan Farm', zone: 'C', ts: at(4, 14, 30), status: 'NORMAL', confidence: null, crop: 'Coffee' },
    { id: 'D006', sensorId: 'S11', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'C', ts: at(5, 8, 20), status: 'WARNING', confidence: 67, crop: 'Cardamom' },
    { id: 'D007', sensorId: 'S06', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'B', ts: at(6, 16, 15), status: 'NORMAL', confidence: null, crop: 'Pepper' },
    { id: 'D008', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', ts: at(7, 12, 10), status: 'PEST_DETECTED', confidence: 87, crop: 'Coffee' },
    { id: 'D009', sensorId: 'S09', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'A', ts: at(8, 9, 55), status: 'NORMAL', confidence: null, crop: 'Cardamom' },
  ];

  const detections = detectionSpecs.map((d) => ({
    ...d,
    timestamp: d.ts.toISOString(),
    date: fmtDate(d.ts),
    time: fmtTime(d.ts.toISOString()),
  }));

  const alerts = [
    {
      id: 'A001', detectionId: 'D001', userId: 'U001',
      farm: 'Suhan Farm', zone: 'Zone B', sensor: 'S02', crop: 'Coffee',
      message: 'High probability of pest activity detected in Zone B · East.',
      severity: 'CRITICAL', timestamp: fmtTime(detections[0].timestamp), confidence: 93,
      read: false, reviewed: false,
      pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei',
      pestStage: 'Egg-Larva Transition', hoursToAct: 48,
      treatment: 'Apply Beauveria bassiana bio-pesticide or Endosulfan spray. Remove and destroy infested berries immediately.',
      smsSent: false, whatsappSent: false,
    },
    {
      id: 'A002', detectionId: 'D004', userId: 'U001',
      farm: 'Suhan Farm', zone: 'Zone D', sensor: 'S04', crop: 'Coffee',
      message: 'Unusual acoustic patterns detected in Zone D · West. Monitoring closely.',
      severity: 'WARNING', timestamp: fmtTime(detections[3].timestamp), confidence: 58,
      read: true, reviewed: false,
      pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei',
      pestStage: 'Egg', hoursToAct: 72,
      treatment: 'Monitor closely. Set borer traps. Prepare Beauveria bassiana spray.',
      smsSent: false, whatsappSent: false,
    },
    {
      id: 'A003', detectionId: 'D006', userId: 'U001',
      farm: 'Sunrise Farm', zone: 'Zone C', sensor: 'S11', crop: 'Cardamom',
      message: 'Unusual activity detected in Zone C · South. Please monitor.',
      severity: 'WARNING', timestamp: fmtTime(detections[5].timestamp), confidence: 67,
      read: false, reviewed: false,
      pestName: 'Cardamom Thrips', pestScientificName: 'Sciothrips cardamomi',
      pestStage: 'Nymph (2nd Stage)', hoursToAct: 60,
      treatment: 'Spray Dimethoate or Spinosad. Ensure good canopy management for spray penetration.',
      smsSent: false, whatsappSent: false,
    },
    {
      id: 'A004', detectionId: 'D002', userId: 'U001',
      farm: 'Suhan Farm', zone: 'Zone B', sensor: 'S02', crop: 'Coffee',
      message: 'Pest activity detected on ' + fmtDate(detections[1].timestamp) + '. Area was inspected.',
      severity: 'CRITICAL', timestamp: fmtTime(detections[1].timestamp), confidence: 89,
      read: true, reviewed: true,
      pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei',
      pestStage: 'Larva (1st Instar)', hoursToAct: 36,
      treatment: 'Applied Beauveria bassiana. Infested berries removed.',
      smsSent: true, whatsappSent: true,
    },
  ];

  const notifications = [
    { id: 'N001', message: '🚨 Pest detected in Zone B · East', farm: 'Suhan Farm', time: fmtTime(detections[0].timestamp), type: 'CRITICAL', read: false, alertId: 'A001' },
    { id: 'N002', message: '⚠️ Unusual activity in Zone C · South', farm: 'Sunrise Farm', time: fmtTime(detections[5].timestamp), type: 'WARNING', read: false, alertId: 'A003' },
    { id: 'N003', message: '⚠️ Unusual patterns in Zone D · West', farm: 'Suhan Farm', time: fmtTime(detections[3].timestamp), type: 'WARNING', read: true, alertId: 'A002' },
    { id: 'N004', message: '🟢 Sensor S08 came back online', farm: 'Green Valley Farm', time: fmtTime(at(0, 8, 45).toISOString()), type: 'NORMAL', read: true },
    { id: 'N005', message: '🟢 Daily farm report ready', farm: 'All Farms', time: fmtTime(at(0, 8, 0).toISOString()), type: 'NORMAL', read: true },
  ];

  return {
    user,
    users: [user],
    farms,
    sensors,
    detections,
    alerts,
    notifications,
    sentNotifications: [],
    counters: { farm: 3, sensor: 12, detection: 9, alert: 4, notification: 5 },
  };
}
