import React from 'react';
import { AlertTriangle, CheckCircle, AlertCircle, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

interface Props { onClose: () => void; }

const NotificationDropdown: React.FC<Props> = ({ onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  const Icon = ({ type }: { type: string }) => {
    if (type === 'CRITICAL') return <AlertCircle size={18} className="text-red-500 flex-shrink-0" />;
    if (type === 'WARNING')  return <AlertTriangle size={18} className="text-yellow-500 flex-shrink-0" />;
    return <CheckCircle size={18} className="text-green-500 flex-shrink-0" />;
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-2xl shadow-xl z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="font-bold text-gray-800">Notifications</span>
        <button onClick={markAllNotificationsRead} className="text-xs text-green-700 hover:underline flex items-center gap-1">
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
        {notifications.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">No notifications</p>
        )}
        {notifications.map(n => (
          <div
            key={n.id}
            onClick={() => {
              markNotificationRead(n.id);
              if (n.alertId) { navigate('/alerts'); onClose(); }
            }}
            className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition ${!n.read ? 'bg-green-50' : ''}`}
          >
            <Icon type={n.type} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{n.message}</p>
              <p className="text-xs text-gray-400 mt-0.5">{n.farm} • {n.time}</p>
            </div>
            {!n.read && <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 mt-1" />}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationDropdown;
