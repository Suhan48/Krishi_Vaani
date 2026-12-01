import React from 'react';
import { Globe, Bell, Shield, Smartphone, Info } from 'lucide-react';
import Card from '../components/Card';
import { useApp } from '../context/AppContext';

const LANGUAGES = [
  { code: 'English', label: 'English', native: 'English' },
  { code: 'Kannada', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'Hindi',   label: 'Hindi',   native: 'हिन्दी' },
  { code: 'Marathi', label: 'Marathi', native: 'मराठी' },
  { code: 'Telugu',  label: 'Telugu',  native: 'తెలుగు' },
  { code: 'Tamil',   label: 'Tamil',   native: 'தமிழ்' },
];

const SettingsPage: React.FC = () => {
  const { language, setLanguage } = useApp();
  const [notifications, setNotifications] = React.useState({ pest: true, warning: true, battery: false, daily: true });

  return (
    <div className="space-y-5 max-w-xl mx-auto">
      <h1 className="text-2xl font-black text-green-900">Settings</h1>

      {/* Language */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Globe size={18} className="text-green-600" />
          <h3 className="font-bold text-gray-800">Language / ಭಾಷೆ / भाषा</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={() => setLanguage(l.code)}
              className={`p-3 rounded-xl border-2 text-left transition
                ${language === l.code ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
              <div className="font-bold text-sm text-gray-800">{l.native}</div>
              <div className="text-xs text-gray-500">{l.label}</div>
              {language === l.code && <div className="text-xs text-green-700 font-semibold mt-0.5">✓ Selected</div>}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Note: Full translation coming soon. Interface will be available in all selected languages.
        </p>
      </Card>

      {/* Notifications */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Bell size={18} className="text-green-600" />
          <h3 className="font-bold text-gray-800">Notification Settings</h3>
        </div>
        <div className="space-y-3">
          {[
            { key: 'pest', label: 'Pest Detection Alerts', desc: 'Get notified immediately when pest is detected', important: true },
            { key: 'warning', label: 'Warning Alerts', desc: 'Unusual acoustic activity notifications' },
            { key: 'battery', label: 'Low Battery Alerts', desc: 'When sensor battery goes below 20%' },
            { key: 'daily', label: 'Daily Farm Summary', desc: 'Daily status report every morning' },
          ].map(({ key, label, desc, important }) => (
            <div key={key} className={`flex items-center justify-between p-3 rounded-xl ${important ? 'bg-red-50' : 'bg-gray-50'}`}>
              <div className="flex-1 mr-3">
                <div className="text-sm font-semibold text-gray-800">{label}</div>
                <div className="text-xs text-gray-500">{desc}</div>
              </div>
              <button
                onClick={() => setNotifications(n => ({ ...n, [key]: !n[key as keyof typeof n] }))}
                className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0
                  ${(notifications as any)[key] ? 'bg-green-600' : 'bg-gray-300'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform
                  ${(notifications as any)[key] ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Shield size={18} className="text-green-600" />
          <h3 className="font-bold text-gray-800">Security</h3>
        </div>
        <div className="space-y-2">
          {[
            'Change Password',
            'Two-Factor Authentication',
            'Login History',
          ].map(item => (
            <button key={item} className="w-full text-left px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition text-sm font-medium text-gray-700">
              {item}
            </button>
          ))}
        </div>
      </Card>

      {/* App info */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Info size={18} className="text-green-600" />
          <h3 className="font-bold text-gray-800">About Krishi-Vaani</h3>
        </div>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between"><span>Version</span><span className="font-semibold">1.0.0 (Demo)</span></div>
          <div className="flex justify-between"><span>Platform</span><span className="font-semibold">Web App</span></div>
          <div className="flex justify-between"><span>Hardware</span><span className="font-semibold">Integration Ready</span></div>
        </div>
        <div className="mt-3 p-3 bg-green-50 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Smartphone size={14} className="text-green-600" />
            <span className="text-xs font-bold text-green-800">Hardware Integration</span>
          </div>
          <p className="text-xs text-green-700">
            Krishi-Vaani is designed to receive real-time data from acoustic sensor nodes.
            Connect physical hardware to see live pest detection.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
