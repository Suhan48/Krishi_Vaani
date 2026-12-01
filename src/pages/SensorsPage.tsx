import React, { useState } from 'react';
import { Battery, Wifi, WifiOff, X, BarChart2, Bug } from 'lucide-react';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { Sensor } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getPestForCrop } from '../data/pestData';
import { zoneLabel } from '../lib/zones';

const activityData = [
  { t: '8AM', v: 12 }, { t: '9AM', v: 18 }, { t: '10AM', v: 45 }, { t: '10:42AM', v: 93 },
  { t: '11AM', v: 55 }, { t: '12PM', v: 20 }, { t: '1PM', v: 15 },
];

const BatteryIcon: React.FC<{ level: number }> = ({ level }) => {
  const color = level > 50 ? 'text-green-600' : level > 20 ? 'text-yellow-500' : 'text-red-500';
  return <Battery size={16} className={color} />;
};

const SensorDetail: React.FC<{ sensor: Sensor; onClose: () => void }> = ({ sensor, onClose }) => {
  const { farms } = useApp();
  const farm = farms.find(f => f.id === sensor.farmId);
  const pest = farm ? getPestForCrop(farm.crop) : null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl">
          <div>
            <h2 className="font-black text-gray-900 text-xl">Sensor {sensor.id}</h2>
            <p className="text-gray-500 text-sm">{sensor.farmName} • {zoneLabel(sensor.zone)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Status',     value: <StatusBadge status={sensor.status} size="sm" /> },
              { label: 'Battery',    value: `${sensor.battery}%` },
              { label: 'Signal',     value: sensor.signal },
              { label: 'Connection', value: sensor.online ? '🟢 Online' : '🔴 Offline' },
              { label: 'Last Update',value: sensor.lastUpdate },
              { label: 'Confidence', value: sensor.confidence ? `${sensor.confidence}%` : 'N/A' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <div className="text-xs text-gray-500 font-medium">{label}</div>
                <div className="text-sm font-bold text-gray-800 mt-0.5">{value}</div>
              </div>
            ))}
          </div>

          {sensor.status === 'PEST_DETECTED' && pest && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 space-y-2">
              <p className="text-red-800 font-black text-sm flex items-center gap-2">
                <Bug size={16} /> 🚨 {pest.pestName} Detected
              </p>
              <p className="text-red-600 text-xs italic">{pest.scientificName}</p>
              <p className="text-red-700 text-xs">
                <strong>Stage:</strong> {pest.currentStage} — {pest.lifeCycleStages.find(s => s.stage === pest.currentStage)?.description}
              </p>
              <p className="text-red-700 text-xs font-semibold">
                ⏰ Act within {pest.hoursToActBefore} hours before significant damage.
              </p>
              <p className="text-red-700 text-xs">
                <strong>Treatment:</strong> {pest.treatment}
              </p>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 mb-3">
              <BarChart2 size={16} className="text-green-600" />
              <h3 className="font-bold text-gray-700 text-sm">Acoustic Activity (Today)</h3>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#16a34a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const SensorsPage: React.FC = () => {
  const { sensors } = useApp();
  const [selected, setSelected] = useState<Sensor | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'NORMAL' | 'PEST_DETECTED' | 'MONITORING'>('ALL');

  const filtered = filter === 'ALL' ? sensors : sensors.filter(s => s.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-green-900">Sensors</h1>
        <p className="text-gray-500 text-sm mt-0.5">{sensors.filter(s => s.online).length} of {sensors.length} sensors online</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['ALL', 'NORMAL', 'MONITORING', 'PEST_DETECTED'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition
              ${filter === f ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-green-400'}`}>
            {f === 'ALL' ? 'All' : f === 'NORMAL' ? '🟢 Normal' : f === 'MONITORING' ? '🟡 Monitoring' : '🔴 Pest Detected'}
          </button>
        ))}
      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map(sensor => (
          <Card key={sensor.id} onClick={() => setSelected(sensor)}
            className={`hover:shadow-md transition ${sensor.status === 'PEST_DETECTED' ? 'border-2 border-red-300' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-black text-gray-900">{sensor.id}</div>
                <div className="text-xs text-gray-500">{sensor.farmName}</div>
                <div className="text-xs text-gray-500">{zoneLabel(sensor.zone)}</div>
              </div>
              <StatusBadge status={sensor.status} size="sm" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-gray-500">
                  <BatteryIcon level={sensor.battery} />
                  <span>Battery</span>
                </div>
                <span className="font-semibold text-gray-700">{sensor.battery}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${sensor.battery > 50 ? 'bg-green-500' : sensor.battery > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${sensor.battery}%` }} />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <div className="flex items-center gap-1 text-gray-500">
                  {sensor.online ? <Wifi size={13} className="text-green-600" /> : <WifiOff size={13} className="text-red-500" />}
                  <span>{sensor.online ? 'Online' : 'Offline'}</span>
                </div>
                <span className="text-gray-500">{sensor.lastUpdate}</span>
              </div>
            </div>

            {sensor.status === 'PEST_DETECTED' && (
              <div className="mt-2 bg-red-50 rounded-lg px-2 py-1 text-xs text-red-700 font-semibold">
                Confidence: {sensor.confidence}%
              </div>
            )}
          </Card>
        ))}
      </div>

      {selected && <SensorDetail sensor={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default SensorsPage;
