/**
 * Backend API client. All requests go through the Vite dev proxy
 * (/api -> http://localhost:4000), so no CORS config is needed in dev.
 * In production, serve the API behind the same origin or set VITE_API_URL.
 */
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch { /* non-JSON error body */ }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export interface Analytics {
  weeklyPestData: { day: string; detections: number }[];
  zoneAlertData: { zone: string; alerts: number }[];
  confidenceData: { day: string; confidence: number }[];
  batteryData: { sensor: string; battery: number }[];
}

export interface Bootstrap {
  user: import('../types').User;
  farms: import('../types').Farm[];
  sensors: import('../types').Sensor[];
  detections: import('../types').Detection[];
  alerts: import('../types').Alert[];
  notifications: import('../types').Notification[];
  sentNotifications: import('./notificationService').SentNotification[];
  analytics: Analytics;
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),

  login: (phone: string) =>
    request<{ user: import('../types').User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  register: (details: {
    name: string; phone: string; email: string;
    state: string; district: string; village: string; language: string;
  }) =>
    request<{ user: import('../types').User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    }),

  bootstrap: () => request<Bootstrap>('/bootstrap'),

  addFarm: (farm: Partial<import('../types').Farm>) =>
    request<{ farm: import('../types').Farm }>('/farms', {
      method: 'POST',
      body: JSON.stringify(farm),
    }),

  createDetection: (payload: { sensorId: string; status: string; confidence?: number }) =>
    request<{
      detection: import('../types').Detection;
      alert: import('../types').Alert | null;
      notification: import('../types').Notification | null;
    }>('/detections', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAlert: (id: string, changes: Partial<import('../types').Alert>) =>
    request<{ alert: import('../types').Alert }>(`/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),

  markNotificationRead: (id: string) =>
    request<{ notification: import('../types').Notification }>(`/notifications/${id}/read`, {
      method: 'PATCH',
    }),

  markAllNotificationsRead: () =>
    request<{ notifications: import('../types').Notification[] }>('/notifications/read-all', {
      method: 'POST',
    }),

  notifySms: (payload: {
    to: string; message: string; farm: string; sensor: string; alertId?: string;
  }) =>
    request<{ sent: import('./notificationService').SentNotification }>('/notify/sms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  notifyWhatsApp: (payload: {
    to: string; message: string; farm: string; sensor: string; alertId?: string;
  }) =>
    request<{ sent: import('./notificationService').SentNotification }>('/notify/whatsapp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resetDemo: () => request<Bootstrap>('/demo/reset', { method: 'POST' }),
};
