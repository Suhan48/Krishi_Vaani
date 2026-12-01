import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';
import { zoneLabel } from '../lib/zones';

const HistoryPage: React.FC = () => {
  const { detections } = useApp();
  const [filters, setFilters] = useState({ farm: 'ALL', sensor: 'ALL', zone: 'ALL', status: 'ALL' });

  const filtered = detections.filter(d =>
    (filters.farm === 'ALL' || d.farmName === filters.farm) &&
    (filters.sensor === 'ALL' || d.sensorId === filters.sensor) &&
    (filters.zone === 'ALL' || d.zone === filters.zone) &&
    (filters.status === 'ALL' || d.status === filters.status)
  );

  const farms = [...new Set(detections.map(d => d.farmName))];
  const sensorIds = [...new Set(detections.map(d => d.sensorId))];
  const zones = [...new Set(detections.map(d => d.zone))];

  const statusMap = {
    PEST_DETECTED: { label: 'Pest', color: 'bg-red-100 text-red-800' },
    WARNING:       { label: 'Warning', color: 'bg-yellow-100 text-yellow-800' },
    NORMAL:        { label: 'Normal', color: 'bg-green-100 text-green-800' },
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-green-900">Pest Detection History</h1>
        <p className="text-gray-500 text-sm mt-0.5">{filtered.length} records found</p>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Filter size={16} className="text-green-600" />
          <h3 className="font-bold text-gray-700 text-sm">Filter Records</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Farm', key: 'farm', options: ['ALL', ...farms] },
            { label: 'Sensor', key: 'sensor', options: ['ALL', ...sensorIds] },
            { label: 'Zone', key: 'zone', options: ['ALL', ...zones] },
            { label: 'Status', key: 'status', options: ['ALL', 'PEST_DETECTED', 'WARNING', 'NORMAL'] },
          ].map(({ label, key, options }) => (
            <div key={key}>
              <label className="text-xs font-semibold text-gray-500 block mb-1">{label}</label>
              <select
                value={(filters as any)[key]}
                onChange={e => setFilters(f => ({ ...f, [key]: e.target.value }))}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500 bg-white">
                {options.map(o => <option key={o} value={o}>{o === 'ALL' ? `All ${label}s` : key === 'zone' ? zoneLabel(o) : o}</option>)}
              </select>
            </div>
          ))}
        </div>
        <button onClick={() => setFilters({ farm: 'ALL', sensor: 'ALL', zone: 'ALL', status: 'ALL' })}
          className="mt-3 text-xs text-green-700 hover:underline font-semibold">
          Clear Filters
        </button>
      </Card>

      {/* Desktop table */}
      <div className="hidden md:block">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-green-50 border-b border-gray-200">
              <tr>
                {['Date', 'Time', 'Farm', 'Sensor', 'Zone', 'Status', 'Confidence', 'Crop'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-green-800 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(d => {
                const sm = statusMap[d.status];
                return (
                  <tr key={d.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{d.date}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{d.time}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{d.farmName}</td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-700">{d.sensorId}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{zoneLabel(d.zone)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${sm.color}`}>{sm.label}</span>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-800">
                      {d.confidence ? `${d.confidence}%` : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{d.crop}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">No records match the selected filters.</div>
          )}
        </div>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {filtered.map(d => {
          const sm = statusMap[d.status];
          return (
            <Card key={d.id}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-sm font-bold text-gray-800">{d.farmName} — {zoneLabel(d.zone)}</div>
                  <div className="text-xs text-gray-500">{d.date} at {d.time}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${sm.color}`}>{sm.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-gray-400">Sensor</span><br /><b>{d.sensorId}</b></div>
                <div><span className="text-gray-400">Crop</span><br /><b>{d.crop}</b></div>
                <div><span className="text-gray-400">Confidence</span><br /><b>{d.confidence ? `${d.confidence}%` : '—'}</b></div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryPage;
