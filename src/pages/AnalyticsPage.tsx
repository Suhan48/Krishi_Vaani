import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import Card from '../components/Card';
import { useApp } from '../context/AppContext';

const COLORS = ['#22c55e', '#ef4444', '#eab308', '#3b82f6'];

const AnalyticsPage: React.FC = () => {
  const { analytics, backendError } = useApp();

  if (backendError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-700 text-sm">
        {backendError}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-gray-500 text-sm p-6">Loading analytics from server…</div>
    );
  }

  const { weeklyPestData, zoneAlertData, confidenceData, batteryData } = analytics;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-green-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Farm performance and pest detection insights</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pest detections per day */}
        <Card>
          <h3 className="font-bold text-gray-800 mb-4">Pest Detections (This Week)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyPestData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="detections" fill="#ef4444" radius={[4, 4, 0, 0]}
                name="Detections" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Alerts by zone */}
        <Card>
          <h3 className="font-bold text-gray-800 mb-4">Alerts by Farm Zone</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={zoneAlertData} dataKey="alerts" nameKey="zone" cx="50%" cy="50%" outerRadius={75} label>
                {zoneAlertData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Detection confidence */}
        <Card>
          <h3 className="font-bold text-gray-800 mb-4">Detection Confidence (This Week)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={confidenceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip formatter={(v) => [`${v}%`, 'Confidence']} />
              <Line type="monotone" dataKey="confidence" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Sensor battery levels */}
        <Card>
          <h3 className="font-bold text-gray-800 mb-4">Sensor Battery Levels</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={batteryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
              <YAxis type="category" dataKey="sensor" tick={{ fontSize: 12 }} width={30} />
              <Tooltip formatter={(v) => [`${v}%`, 'Battery']} />
              <Bar dataKey="battery" radius={[0, 4, 4, 0]} fill="#22c55e">
                {batteryData.map((entry, i) => (
                  <Cell key={i} fill={entry.battery > 50 ? '#22c55e' : entry.battery > 20 ? '#eab308' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Detections', value: '8', sub: 'This week', color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Avg Confidence', value: '87%', sub: 'When detected', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Most Affected', value: 'Zone B', sub: 'Varsha Farm', color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Healthy Days', value: '4/7', sub: 'This week', color: 'text-green-600', bg: 'bg-green-50' },
        ].map(({ label, value, sub, color }) => (
          <Card key={label} className="text-center">
            <div className={`text-2xl font-black ${color} mb-0.5`}>{value}</div>
            <div className="text-sm font-semibold text-gray-700">{label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsPage;
