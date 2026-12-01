import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Farm, Sensor, Detection, Alert, Notification, User } from '../types';
import type { SentNotification } from '../services/notificationService';
import type { Analytics } from '../services/api';
import { api } from '../services/api';

interface AppContextType {
  user: User;
  setUser: (u: User) => void;
  isLoggedIn: boolean;
  farms: Farm[];
  sensors: Sensor[];
  detections: Detection[];
  alerts: Alert[];
  notifications: Notification[];
  sentNotifications: SentNotification[];
  selectedFarmId: string;
  language: string;
  demoMode: boolean;
  loading: boolean;
  backendError: string | null;
  setIsLoggedIn: (v: boolean) => void;
  setSelectedFarmId: (id: string) => void;
  setLanguage: (l: string) => void;
  markAlertReviewed: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addFarm: (farm: Partial<Farm>) => Promise<void>;
  updateAlert: (id: string, changes: Partial<Alert>) => void;
  addSentNotification: (n: SentNotification) => void;
  simulatePestDetection: () => Promise<void>;
  clearDemoAlert: () => Promise<void>;
  analytics: Analytics | null;
  refresh: () => Promise<void>;
  unreadCount: number;
}

const PLACEHOLDER_USER: User = {
  id: '', name: '', phone: '', email: '',
  state: '', district: '', village: '', language: 'English',
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User>(PLACEHOLDER_USER);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [sentNotifications, setSentNotifications] = useState<SentNotification[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [language, setLanguage] = useState('English');
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const applyBootstrap = useCallback((data: Awaited<ReturnType<typeof api.bootstrap>>) => {
    setUser(data.user);
    setFarms(data.farms);
    setSensors(data.sensors);
    setDetections(data.detections);
    setAlerts(data.alerts);
    setNotifications(data.notifications);
    setSentNotifications(data.sentNotifications);
    setAnalytics(data.analytics);
    if (data.user) setLanguage(data.user.language || 'English');
    setSelectedFarmId(prev => (prev && data.farms.some(f => f.id === prev) ? prev : data.farms[0]?.id ?? ''));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      applyBootstrap(data);
      setBackendError(null);
    } catch (e) {
      setBackendError(e instanceof Error ? e.message : 'Backend unreachable. Is the server running? (npm run dev in server/)');
    } finally {
      setLoading(false);
    }
  }, [applyBootstrap]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const markAlertReviewed = useCallback((id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, reviewed: true, read: true } : a));
    void api.updateAlert(id, { reviewed: true, read: true }).catch(() => { /* optimistic */ });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    void api.markNotificationRead(id).catch(() => { /* optimistic */ });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    void api.markAllNotificationsRead().catch(() => { /* optimistic */ });
  }, []);

  const addFarm = useCallback(async (farm: Partial<Farm>) => {
    const { farm: created } = await api.addFarm(farm);
    setFarms(prev => [...prev, created]);
  }, []);

  const updateAlert = useCallback((id: string, changes: Partial<Alert>) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...changes } : a));
    void api.updateAlert(id, changes).catch(() => { /* optimistic */ });
  }, []);

  const addSentNotification = useCallback((n: SentNotification) => {
    setSentNotifications(prev => [n, ...prev]);
  }, []);

  const simulatePestDetection = useCallback(async () => {
    await api.createDetection({ sensorId: 'S02', status: 'PEST_DETECTED', confidence: 93 });
    setDemoMode(true);
    await refresh();
  }, [refresh]);

  const clearDemoAlert = useCallback(async () => {
    setDemoMode(false);
    const data = await api.resetDemo();
    applyBootstrap(data);
  }, [applyBootstrap]);

  return (
    <AppContext.Provider value={{
      user, setUser,
      isLoggedIn, setIsLoggedIn,
      farms, sensors, detections, alerts, notifications, sentNotifications,
      selectedFarmId, setSelectedFarmId,
      language, setLanguage,
      demoMode, loading, backendError,
      markAlertReviewed,
      markNotificationRead,
      markAllNotificationsRead,
      addFarm,
      updateAlert,
      addSentNotification,
      simulatePestDetection,
      clearDemoAlert,
      analytics, refresh,
      unreadCount,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
