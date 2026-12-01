import type { Farm, Sensor, Detection, Alert, Notification, User } from '../types';

export const mockUser: User = {
  id: 'U001',
  name: 'Suhan',
  phone: '+91 63600 46402',
  email: 'suhan49@icloud.com',
  state: 'Karnataka',
  district: 'Chikkamagalur',
  village: 'Chikkamagalur',
  language: 'English',
};

export const mockFarms: Farm[] = [
  {
    id: 'F001',
    userId: 'U001',
    name: 'Suhan Farm',
    location: 'Chikkamagalur, Karnataka',
    state: 'Karnataka',
    district: 'Chikkamagalur',
    village: 'Chikkamagalur',
    crop: 'Coffee',
    cropVariety: 'Arabica',
    area: 6,
    sensorCount: 4,
    status: 'WARNING',
    coordinates: { lat: 13.3161, lng: 75.7720 },
  },
  {
    id: 'F002',
    userId: 'U001',
    name: 'Green Valley Farm',
    location: 'Chikkamagalur, Karnataka',
    state: 'Karnataka',
    district: 'Chikkamagalur',
    village: 'Mudigere',
    crop: 'Pepper',
    cropVariety: 'Karimunda',
    area: 4,
    sensorCount: 4,
    status: 'HEALTHY',
    coordinates: { lat: 13.1313, lng: 75.6394 },
  },
  {
    id: 'F003',
    userId: 'U001',
    name: 'Sunrise Farm',
    location: 'Chikkamagalur, Karnataka',
    state: 'Karnataka',
    district: 'Chikkamagalur',
    village: 'Koppa',
    crop: 'Cardamom',
    cropVariety: 'Mysore',
    area: 3,
    sensorCount: 4,
    status: 'HEALTHY',
    coordinates: { lat: 13.5353, lng: 75.3598 },
  },
];

export const mockSensors: Sensor[] = [
  { id: 'S01', farmId: 'F001', farmName: 'Suhan Farm', zone: 'Zone A', status: 'NORMAL', battery: 91, signal: 'Strong', online: true, lastUpdate: '10:40 AM', lat: 13.317, lng: 75.771 },
  { id: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'Zone B', status: 'PEST_DETECTED', battery: 82, signal: 'Strong', online: true, lastUpdate: '10:42 AM', confidence: 93, lat: 13.316, lng: 75.773 },
  { id: 'S03', farmId: 'F001', farmName: 'Suhan Farm', zone: 'Zone C', status: 'NORMAL', battery: 76, signal: 'Medium', online: true, lastUpdate: '10:41 AM', lat: 13.315, lng: 75.771 },
  { id: 'S04', farmId: 'F001', farmName: 'Suhan Farm', zone: 'Zone D', status: 'MONITORING', battery: 65, signal: 'Medium', online: true, lastUpdate: '10:39 AM', lat: 13.314, lng: 75.773 },
  { id: 'S05', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'Zone A', status: 'NORMAL', battery: 88, signal: 'Strong', online: true, lastUpdate: '10:38 AM', lat: 13.132, lng: 75.639 },
  { id: 'S06', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'Zone B', status: 'NORMAL', battery: 72, signal: 'Strong', online: true, lastUpdate: '10:37 AM', lat: 13.131, lng: 75.641 },
  { id: 'S07', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'Zone C', status: 'NORMAL', battery: 55, signal: 'Weak', online: true, lastUpdate: '10:35 AM', lat: 13.130, lng: 75.639 },
  { id: 'S08', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'Zone D', status: 'NORMAL', battery: 44, signal: 'Weak', online: false, lastUpdate: '09:10 AM', lat: 13.129, lng: 75.641 },
  { id: 'S09', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'Zone A', status: 'NORMAL', battery: 95, signal: 'Strong', online: true, lastUpdate: '10:36 AM', lat: 13.536, lng: 75.360 },
  { id: 'S10', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'Zone B', status: 'NORMAL', battery: 80, signal: 'Strong', online: true, lastUpdate: '10:34 AM', lat: 13.535, lng: 75.362 },
  { id: 'S11', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'Zone C', status: 'MONITORING', battery: 61, signal: 'Medium', online: true, lastUpdate: '10:33 AM', lat: 13.534, lng: 75.360 },
  { id: 'S12', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'Zone D', status: 'NORMAL', battery: 74, signal: 'Strong', online: true, lastUpdate: '10:32 AM', lat: 13.533, lng: 75.362 },
];

export const mockDetections: Detection[] = [
  { id: 'D001', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', timestamp: '2026-09-27T10:42:00', date: '27 Sep', time: '10:42 AM', status: 'PEST_DETECTED', confidence: 93, crop: 'Coffee' },
  { id: 'D002', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', timestamp: '2026-09-26T15:20:00', date: '26 Sep', time: '3:20 PM', status: 'PEST_DETECTED', confidence: 89, crop: 'Coffee' },
  { id: 'D003', sensorId: 'S01', farmId: 'F001', farmName: 'Suhan Farm', zone: 'A', timestamp: '2026-09-25T11:15:00', date: '25 Sep', time: '11:15 AM', status: 'NORMAL', confidence: null, crop: 'Coffee' },
  { id: 'D004', sensorId: 'S04', farmId: 'F001', farmName: 'Suhan Farm', zone: 'D', timestamp: '2026-09-24T09:40:00', date: '24 Sep', time: '9:40 AM', status: 'WARNING', confidence: 58, crop: 'Coffee' },
  { id: 'D005', sensorId: 'S03', farmId: 'F001', farmName: 'Suhan Farm', zone: 'C', timestamp: '2026-09-23T14:30:00', date: '23 Sep', time: '2:30 PM', status: 'NORMAL', confidence: null, crop: 'Coffee' },
  { id: 'D006', sensorId: 'S11', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'C', timestamp: '2026-09-22T08:20:00', date: '22 Sep', time: '8:20 AM', status: 'WARNING', confidence: 67, crop: 'Cardamom' },
  { id: 'D007', sensorId: 'S06', farmId: 'F002', farmName: 'Green Valley Farm', zone: 'B', timestamp: '2026-09-21T16:15:00', date: '21 Sep', time: '4:15 PM', status: 'NORMAL', confidence: null, crop: 'Pepper' },
  { id: 'D008', sensorId: 'S02', farmId: 'F001', farmName: 'Suhan Farm', zone: 'B', timestamp: '2026-09-20T12:10:00', date: '20 Sep', time: '12:10 PM', status: 'PEST_DETECTED', confidence: 87, crop: 'Coffee' },
  { id: 'D009', sensorId: 'S09', farmId: 'F003', farmName: 'Sunrise Farm', zone: 'A', timestamp: '2026-09-19T09:55:00', date: '19 Sep', time: '9:55 AM', status: 'NORMAL', confidence: null, crop: 'Cardamom' },
];

export const mockAlerts: Alert[] = [
  { id: 'A001', detectionId: 'D001', userId: 'U001', farm: 'Suhan Farm', zone: 'Zone B', sensor: 'S02', crop: 'Coffee', message: 'High probability of pest activity detected in Zone B.', severity: 'CRITICAL', timestamp: '10:42 AM', confidence: 93, read: false, reviewed: false, pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei', pestStage: 'Egg-Larva Transition', hoursToAct: 48, treatment: 'Apply Beauveria bassiana bio-pesticide or Endosulfan spray. Remove and destroy infested berries immediately.', smsSent: false, whatsappSent: false },
  { id: 'A002', detectionId: 'D004', userId: 'U001', farm: 'Suhan Farm', zone: 'Zone D', sensor: 'S04', crop: 'Coffee', message: 'Unusual acoustic patterns detected. Monitoring closely.', severity: 'WARNING', timestamp: '9:40 AM', confidence: 58, read: true, reviewed: false, pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei', pestStage: 'Egg', hoursToAct: 72, treatment: 'Monitor closely. Set borer traps. Prepare Beauveria bassiana spray.', smsSent: false, whatsappSent: false },
  { id: 'A003', detectionId: 'D006', userId: 'U001', farm: 'Sunrise Farm', zone: 'Zone C', sensor: 'S11', crop: 'Cardamom', message: 'Unusual activity detected in Zone C. Please monitor.', severity: 'WARNING', timestamp: '8:20 AM', confidence: 67, read: false, reviewed: false, pestName: 'Cardamom Thrips', pestScientificName: 'Sciothrips cardamomi', pestStage: 'Nymph (2nd Stage)', hoursToAct: 60, treatment: 'Spray Dimethoate or Spinosad. Ensure good canopy management for spray penetration.', smsSent: false, whatsappSent: false },
  { id: 'A004', detectionId: 'D002', userId: 'U001', farm: 'Suhan Farm', zone: 'Zone B', sensor: 'S02', crop: 'Coffee', message: 'Pest activity detected on 26 Sep. Area was inspected.', severity: 'CRITICAL', timestamp: '3:20 PM', confidence: 89, read: true, reviewed: true, pestName: 'Coffee Berry Borer', pestScientificName: 'Hypothenemus hampei', pestStage: 'Larva (1st Instar)', hoursToAct: 36, treatment: 'Applied Beauveria bassiana. Infested berries removed.', smsSent: true, whatsappSent: true },
];

export const mockNotifications: Notification[] = [
  { id: 'N001', message: '🚨 Pest detected in Zone B', farm: 'Suhan Farm', time: '10:42 AM', type: 'CRITICAL', read: false, alertId: 'A001' },
  { id: 'N002', message: '⚠️ Unusual activity in Zone C', farm: 'Sunrise Farm', time: '8:20 AM', type: 'WARNING', read: false, alertId: 'A003' },
  { id: 'N003', message: '⚠️ Unusual patterns in Zone D', farm: 'Suhan Farm', time: '9:40 AM', type: 'WARNING', read: true, alertId: 'A002' },
  { id: 'N004', message: '🟢 Sensor S08 came back online', farm: 'Green Valley Farm', time: '8:45 AM', type: 'NORMAL', read: true },
  { id: 'N005', message: '🟢 Daily farm report ready', farm: 'All Farms', time: '8:00 AM', type: 'NORMAL', read: true },
];

export const weeklyPestData = [
  { day: 'Mon', detections: 1 },
  { day: 'Tue', detections: 0 },
  { day: 'Wed', detections: 2 },
  { day: 'Thu', detections: 1 },
  { day: 'Fri', detections: 0 },
  { day: 'Sat', detections: 3 },
  { day: 'Sun', detections: 1 },
];

export const zoneAlertData = [
  { zone: 'Zone A', alerts: 1 },
  { zone: 'Zone B', alerts: 5 },
  { zone: 'Zone C', alerts: 2 },
  { zone: 'Zone D', alerts: 3 },
];

export const confidenceData = [
  { day: 'Mon', confidence: 78 },
  { day: 'Tue', confidence: 0 },
  { day: 'Wed', confidence: 87 },
  { day: 'Thu', confidence: 58 },
  { day: 'Fri', confidence: 0 },
  { day: 'Sat', confidence: 93 },
  { day: 'Sun', confidence: 89 },
];

export const batteryData = mockSensors.map(s => ({ sensor: s.id, battery: s.battery }));
