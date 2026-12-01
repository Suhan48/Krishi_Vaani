import type { PestInfo } from '../data/pestData';
import { api } from './api';

export interface SentNotification {
  id: string;
  channel: 'SMS' | 'WhatsApp';
  to: string;
  message: string;
  sentAt: string;
  status: 'Sent' | 'Failed' | 'Pending';
  farm: string;
  sensor: string;
}

/**
 * Builds the alert message text sent to the farmer.
 * Same message is used for SMS and WhatsApp.
 */
export const buildAlertMessage = (params: {
  farmerName: string;
  phone: string;
  farmName: string;
  zone: string;
  sensor: string;
  crop: string;
  confidence: number;
  pest: PestInfo;
}): string => {
  const { farmerName, farmName, zone, sensor, crop, confidence, pest } = params;
  const deadline = new Date(Date.now() + pest.hoursToActBefore * 3600 * 1000);
  const deadlineStr = deadline.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });

  return `🚨 KRISHI-VAANI PEST ALERT 🚨

Hello ${farmerName},

⚠️ PEST DETECTED on your farm!

📍 Farm: ${farmName}
🔲 Zone: ${zone} | Sensor: ${sensor}
🌱 Crop: ${crop}
🐛 Pest: ${pest.pestName} (${pest.scientificName})
📊 Detection Confidence: ${confidence}%

🔬 LIFE CYCLE STAGE:
${pest.currentStage}
${pest.lifeCycleStages.find(s => s.stage === pest.currentStage)?.description ?? ''}

⏰ ACT BEFORE: ${deadlineStr}
(You have ~${pest.hoursToActBefore} hours before significant crop damage)

💊 TREATMENT:
${pest.treatment}

🛡️ PREVENTION:
${pest.preventionTip}

👉 Open Krishi-Vaani app for full details and farm map.

– Krishi-Vaani AI System`;
};

/**
 * Sends an SMS through the backend. The backend records the delivery
 * and marks the alert as sms-sent. To use a real provider, plug
 * Twilio / MSG91 / TextLocal into the server's POST /api/notify/sms route.
 */
export const sendSmsNotification = async (
  to: string,
  message: string,
  farm: string,
  sensor: string,
  alertId?: string
): Promise<SentNotification> => {
  const { sent } = await api.notifySms({ to, message, farm, sensor, alertId });
  return sent;
};

/**
 * Sends a WhatsApp message through the backend. To use a real provider,
 * plug the Meta Cloud API / Twilio WhatsApp / Gupshup into the server's
 * POST /api/notify/whatsapp route.
 */
export const sendWhatsAppNotification = async (
  to: string,
  message: string,
  farm: string,
  sensor: string,
  alertId?: string
): Promise<SentNotification> => {
  const { sent } = await api.notifyWhatsApp({ to, message, farm, sensor, alertId });
  return sent;
};
