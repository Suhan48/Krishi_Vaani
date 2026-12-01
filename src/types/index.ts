export type SensorStatus = 'NORMAL' | 'PEST_DETECTED' | 'MONITORING' | 'OFFLINE';
export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'NORMAL';
export type FarmStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  state: string;
  district: string;
  village: string;
  language: string;
  avatar?: string;
}

export interface Farm {
  id: string;
  userId: string;
  name: string;
  location: string;
  state: string;
  district: string;
  village: string;
  crop: string;
  cropVariety: string;
  area: number;
  sensorCount: number;
  status: FarmStatus;
  coordinates: { lat: number; lng: number };
}

export interface Sensor {
  id: string;
  farmId: string;
  farmName: string;
  zone: string;
  status: SensorStatus;
  battery: number;
  signal: 'Strong' | 'Medium' | 'Weak';
  online: boolean;
  lastUpdate: string;
  confidence?: number;
  lat: number;
  lng: number;
}

export interface Detection {
  id: string;
  sensorId: string;
  farmId: string;
  farmName: string;
  zone: string;
  timestamp: string;
  date: string;
  time: string;
  status: 'PEST_DETECTED' | 'NORMAL' | 'WARNING';
  confidence: number | null;
  crop: string;
}

export interface Alert {
  id: string;
  detectionId: string;
  userId: string;
  farm: string;
  zone: string;
  sensor: string;
  crop: string;
  message: string;
  severity: AlertSeverity;
  timestamp: string;
  confidence: number;
  read: boolean;
  reviewed: boolean;
  // Pest intelligence
  pestName?: string;
  pestScientificName?: string;
  pestStage?: string;
  hoursToAct?: number;
  treatment?: string;
  smsSent?: boolean;
  whatsappSent?: boolean;
}

export interface Notification {
  id: string;
  message: string;
  farm: string;
  time: string;
  type: AlertSeverity;
  read: boolean;
  alertId?: string;
}
