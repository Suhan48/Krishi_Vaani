import React, { useState } from 'react';
import { FileText, Download, BarChart2, AlertTriangle, CheckCircle, Cpu } from 'lucide-react';
import Card from '../components/Card';
import { useApp } from '../context/AppContext';
import { zoneLabel, ZONE_ORDER } from '../lib/zones';

const ReportsPage: React.FC = () => {
  const { farms, sensors, detections, alerts } = useApp();
  const [form, setForm] = useState({
    farm: 'F001', dateFrom: '2026-09-21', dateTo: '2026-09-27', sensor: 'ALL', zone: 'ALL',
  });
  const [generated, setGenerated] = useState(false);

  const selectedFarm = farms.find(f => f.id === form.farm);
  const pestCount = detections.filter(d => d.status === 'PEST_DETECTED' && d.farmId === form.farm).length;
  const alertCount = alerts.filter(a => a.farm === selectedFarm?.name).length;
  const criticalCount = alerts.filter(a => a.farm === selectedFarm?.name && a.severity === 'CRITICAL').length;
  const onlineSensors = sensors.filter(s => s.farmId === form.farm && s.online).length;
  const avgBattery = Math.round(sensors.filter(s => s.farmId === form.farm).reduce((acc, s) => acc + s.battery, 0) / (sensors.filter(s => s.farmId === form.farm).length || 1));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-green-900">Reports</h1>
        <p className="text-gray-500 text-sm mt-0.5">Generate farm health and pest detection reports</p>
      </div>

      {/* Report form */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <FileText size={18} className="text-green-600" />
          <h3 className="font-bold text-gray-800">Report Settings</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Farm</label>
            <select value={form.farm} onChange={e => setForm(f => ({ ...f, farm: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
              {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">From Date</label>
            <input type="date" value={form.dateFrom} onChange={e => setForm(f => ({ ...f, dateFrom: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">To Date</label>
            <input type="date" value={form.dateTo} onChange={e => setForm(f => ({ ...f, dateTo: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Sensor</label>
            <select value={form.sensor} onChange={e => setForm(f => ({ ...f, sensor: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
              <option value="ALL">All Sensors</option>
              {sensors.filter(s => s.farmId === form.farm).map(s => <option key={s.id} value={s.id}>{s.id} — {zoneLabel(s.zone)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Zone</label>
            <select value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
              <option value="ALL">All Zones</option>
              {ZONE_ORDER.map(z => <option key={z} value={z}>{zoneLabel(z)}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setGenerated(true)}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-6 py-3 rounded-xl text-sm transition">
            <BarChart2 size={16} /> Generate Report
          </button>
          {generated && (
            <button className="flex items-center gap-2 border-2 border-green-600 text-green-700 font-bold px-6 py-3 rounded-xl text-sm hover:bg-green-50 transition">
              <Download size={16} /> Download Report
            </button>
          )}
        </div>
      </Card>

      {/* Report output */}
      {generated && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-sm font-bold text-gray-500">GENERATED REPORT</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <Card className="border-2 border-green-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-green-900">{selectedFarm?.name}</h2>
                <p className="text-gray-500 text-sm">{form.dateFrom} to {form.dateTo}</p>
              </div>
              <div className={`px-3 py-1.5 rounded-xl text-sm font-bold ${selectedFarm?.status === 'HEALTHY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {selectedFarm?.status === 'HEALTHY' ? '🟢 Healthy' : '⚠️ Needs Attention'}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {[
                { icon: AlertTriangle, label: 'Pest Detections', value: pestCount, color: 'text-red-600', bg: 'bg-red-50' },
                { icon: AlertTriangle, label: 'Total Alerts', value: alertCount, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                { icon: AlertTriangle, label: 'Critical Alerts', value: criticalCount, color: 'text-red-600', bg: 'bg-red-50' },
                { icon: Cpu,           label: 'Online Sensors', value: `${onlineSensors}/${sensors.filter(s => s.farmId === form.farm).length}`, color: 'text-blue-600', bg: 'bg-blue-50' },
                { icon: CheckCircle,   label: 'Avg Battery',    value: `${avgBattery}%`, color: 'text-green-600', bg: 'bg-green-50' },
                { icon: CheckCircle,   label: 'Most Affected',  value: 'Zone B · East', color: 'text-orange-600', bg: 'bg-orange-50' },
              ].map(({ icon: Icon, label, value, color, bg }) => (
                <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                  <Icon size={18} className={`${color} mx-auto mb-1`} />
                  <div className={`text-2xl font-black ${color}`}>{value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-gray-700 text-sm mb-2">Farm Health Summary</h4>
              <ul className="space-y-1.5 text-sm text-gray-600">
                <li>• Zone B · East recorded the highest pest activity during the reporting period.</li>
                <li>• Sensor S02 detected pest activity with {'>'}89% confidence on 2 occasions.</li>
                <li>• All sensors maintained &gt;60% battery level except S08.</li>
                <li>• No new detections in Zones A · North and C · South during this period.</li>
                <li>• Recommended: Schedule inspection for Zone B · East and monitor Zone D · West.</li>
              </ul>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
