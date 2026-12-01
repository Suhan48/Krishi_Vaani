import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Cpu, Bell, CheckCircle, CloudSun, Droplets, Wind, Thermometer, Zap, XCircle } from 'lucide-react';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { zoneLabel } from '../lib/zones';

const DashboardPage: React.FC = () => {
  const { user, farms, sensors, alerts, selectedFarmId, simulatePestDetection, clearDemoAlert, demoMode } = useApp();
  const navigate = useNavigate();

  const selectedFarm = farms.find(f => f.id === selectedFarmId) ?? farms[0];
  const farmSensors = sensors.filter(s => s.farmId === selectedFarmId);
  const activeSensors = sensors.filter(s => s.online).length;
  const unreviewed = alerts.filter(a => !a.reviewed && a.severity === 'CRITICAL').length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const summaryCards = [
    { label: 'Total Farms', value: farms.length, icon: Leaf, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Sensors', value: activeSensors, icon: Cpu, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pest Alerts', value: unreviewed, icon: Bell, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Farm Status', value: selectedFarm?.status === 'HEALTHY' ? 'Healthy' : selectedFarm?.status === 'WARNING' ? 'Warning' : 'Critical',
      icon: CheckCircle, color: selectedFarm?.status === 'HEALTHY' ? 'text-green-600' : 'text-red-600',
      bg: selectedFarm?.status === 'HEALTHY' ? 'bg-green-50' : 'bg-red-50' },
  ];

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-green-900">{greeting}, {user.name.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 mt-1">Here's the current health status of your farm.</p>
      </div>

      {/* Demo Mode Banner */}
      <div className={`rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap
        ${demoMode ? 'bg-red-50 border-2 border-red-200' : 'bg-green-50 border-2 border-green-200'}`}>
        <div>
          <p className="font-bold text-sm text-gray-800">
            {demoMode ? '🔴 Demo Mode Active — Pest Detection Simulated' : '🟢 Demo Mode — Simulate a Pest Detection'}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {demoMode ? 'Sensor S02 is showing pest activity in Zone B · East.' : 'Click the button to see a live pest detection alert.'}
          </p>
        </div>
        <div className="flex gap-2">
          {!demoMode ? (
            <button onClick={simulatePestDetection}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-sm transition">
              <Zap size={16} /> Simulate Pest Detection
            </button>
          ) : (
            <button onClick={clearDemoAlert}
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold px-4 py-2 rounded-xl text-sm transition">
              <XCircle size={16} /> Clear Demo Alert
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="text-center">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
              <Icon size={20} className={color} />
            </div>
            <div className={`text-2xl font-black ${color}`}>{value}</div>
            <div className="text-xs text-gray-500 mt-0.5 font-medium">{label}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Farm Health Card */}
        <Card className="lg:col-span-2">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-black text-gray-800 text-lg">{selectedFarm?.name}</h2>
              <p className="text-gray-500 text-sm">{selectedFarm?.location}</p>
            </div>
            <StatusBadge status={selectedFarm?.status ?? 'HEALTHY'} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {[
              { label: 'Crop', value: selectedFarm?.crop },
              { label: 'Area', value: `${selectedFarm?.area} Acres` },
              { label: 'Sensors', value: farmSensors.length },
              { label: 'Last Update', value: '10:42 AM' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-500 font-medium">{label}</div>
                <div className="text-sm font-bold text-gray-800 mt-0.5">{value}</div>
              </div>
            ))}
          </div>

          <div className={`rounded-xl p-4 ${selectedFarm?.status === 'HEALTHY' ? 'bg-green-50' : 'bg-red-50'}`}>
            <p className={`font-semibold text-sm ${selectedFarm?.status === 'HEALTHY' ? 'text-green-800' : 'text-red-800'}`}>
              {selectedFarm?.status === 'HEALTHY'
                ? '✅ No critical pest activity detected. Your farm is healthy.'
                : '⚠️ Pest activity detected in Zone B · East. Please inspect the area.'}
            </p>
          </div>

          {/* Sensor zone mini grid */}
          <div className="grid grid-cols-4 gap-2 mt-4">
            {farmSensors.map(s => (
              <button key={s.id} onClick={() => navigate('/sensors')}
                className={`rounded-xl p-2 text-center transition hover:scale-105
                  ${s.status === 'PEST_DETECTED' ? 'bg-red-100 border-2 border-red-400' :
                    s.status === 'MONITORING' ? 'bg-yellow-100 border border-yellow-300' :
                    'bg-green-100 border border-green-200'}`}>
                <div className="text-xs font-bold text-gray-700">{s.id}</div>
                <div className="text-[10px] text-gray-500">{zoneLabel(s.zone)}</div>
                <div className={`text-[10px] font-semibold mt-0.5
                  ${s.status === 'PEST_DETECTED' ? 'text-red-700' :
                    s.status === 'MONITORING' ? 'text-yellow-700' : 'text-green-700'}`}>
                  {s.status === 'PEST_DETECTED' ? '🔴' : s.status === 'MONITORING' ? '🟡' : '🟢'}
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Weather card */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <CloudSun size={20} className="text-yellow-500" />
            <h3 className="font-bold text-gray-800">Farm Conditions</h3>
          </div>
          <div className="text-center mb-4">
            <div className="text-5xl font-black text-gray-800">28°C</div>
            <div className="text-gray-500 mt-1">Partly Cloudy</div>
            <div className="text-xs text-gray-400 mt-0.5">{selectedFarm?.location}</div>
          </div>
          <div className="space-y-3">
            {[
              { icon: Droplets, label: 'Humidity', value: '72%', color: 'text-blue-500' },
              { icon: Wind,     label: 'Wind',     value: '12 km/h', color: 'text-gray-500' },
              { icon: CloudSun, label: 'Rain Chance', value: '20%', color: 'text-indigo-500' },
              { icon: Thermometer, label: 'Feels Like', value: '31°C', color: 'text-orange-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2">
                  <Icon size={15} className={color} />
                  <span className="text-sm text-gray-600">{label}</span>
                </div>
                <span className="text-sm font-bold text-gray-800">{value}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 text-center mt-3">Sample data • Not live</p>
        </Card>
      </div>

      {/* Recent Alerts */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">Recent Alerts</h3>
          <button onClick={() => navigate('/alerts')} className="text-sm text-green-700 font-semibold hover:underline">View All</button>
        </div>
        <div className="space-y-2">
          {alerts.slice(0, 3).map(a => (
            <div key={a.id} className={`flex items-center gap-3 p-3 rounded-xl
              ${a.severity === 'CRITICAL' ? 'bg-red-50' : a.severity === 'WARNING' ? 'bg-yellow-50' : 'bg-green-50'}`}>
              <span className="text-lg">{a.severity === 'CRITICAL' ? '🚨' : a.severity === 'WARNING' ? '⚠️' : '✅'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{a.message}</p>
                <p className="text-xs text-gray-500">{a.farm} • {zoneLabel(a.zone)} • {a.timestamp}</p>
              </div>
              <StatusBadge status={a.severity} size="sm" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
