import React, { useState } from 'react';
import { X, MapPin, ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Sensor } from '../types';
import StatusBadge from '../components/StatusBadge';
import Card from '../components/Card';
import {
  zoneLabel, zoneDirection, subZonesFor, subZoneState, ZONE_ORDER, type SubZone,
} from '../lib/zones';

type ZoneState = 'NORMAL' | 'MONITORING' | 'PEST_DETECTED';

// Compass-cross layout: North band (top), East (right), South (bottom),
// West (left), farm hub in the centre. Values are % of the farm canvas.
const zoneLayout: Record<string, { x: number; y: number; w: number; h: number }> = {
  'Zone A': { x: 2,  y: 2,  w: 96, h: 27 },  // North
  'Zone B': { x: 69, y: 32, w: 29, h: 36 },  // East
  'Zone C': { x: 2,  y: 70, w: 96, h: 28 },  // South
  'Zone D': { x: 2,  y: 32, w: 29, h: 36 },  // West
};

const zoneColors: Record<ZoneState, { bg: string; border: string; label: string }> = {
  NORMAL:        { bg: 'rgba(134,239,172,0.25)', border: '#22c55e', label: '🟢 Normal' },
  PEST_DETECTED: { bg: 'rgba(252,165,165,0.35)', border: '#ef4444', label: '🔴 Pest Activity' },
  MONITORING:    { bg: 'rgba(253,224,71,0.3)',   border: '#eab308', label: '🟡 Monitoring' },
};

interface SelectedSubZone {
  zone: string;
  sub: SubZone;
  state: ZoneState;
  sensor: Sensor;
}

const MapPage: React.FC = () => {
  const { sensors, selectedFarmId, farms } = useApp();
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [selectedSubZone, setSelectedSubZone] = useState<SelectedSubZone | null>(null);
  const [selectedSensor, setSelectedSensor] = useState<Sensor | null>(null);

  const farm = farms.find(f => f.id === selectedFarmId) ?? farms[0];
  const farmSensors = sensors.filter(s => s.farmId === farm.id);

  const sensorForZone = (zone: string): Sensor | undefined =>
    farmSensors.find(s => s.zone === zone);

  const zoneState = (zone: string): ZoneState => {
    const s = sensorForZone(zone);
    if (!s) return 'NORMAL';
    if (s.status === 'PEST_DETECTED') return 'PEST_DETECTED';
    if (s.status === 'MONITORING' || !s.online) return 'MONITORING';
    return 'NORMAL';
  };

  const subZones = selectedZone ? subZonesFor(selectedZone) : [];
  const selectedZoneSensor = selectedZone ? sensorForZone(selectedZone) : undefined;
  const selectedZoneState = selectedZone ? zoneState(selectedZone) : 'NORMAL';

  const openZone = (zone: string) => {
    setSelectedSubZone(null);
    setSelectedSensor(sensorForZone(zone) ?? null);
    setSelectedZone(zone);
  };

  const backToFarm = () => {
    setSelectedZone(null);
    setSelectedSubZone(null);
    setSelectedSensor(null);
  };

  const openSubZone = (sub: SubZone) => {
    if (!selectedZone || !selectedZoneSensor) return;
    setSelectedSubZone({
      zone: selectedZone,
      sub,
      state: subZoneState(selectedZoneState, sub.role),
      sensor: selectedZoneSensor,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-green-900">Farm Map</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {selectedZone
              ? `${zoneLabel(selectedZone)} — sub-zone view of ${farm.name}`
              : `${farm.name} — Interactive sensor map`}
          </p>
        </div>
        {selectedZone && (
          <button onClick={backToFarm}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition">
            <ArrowLeft size={16} /> Back to Farm View
          </button>
        )}
      </div>

      {/* Zone legend */}
      <div className="flex gap-3 flex-wrap">
        {Object.entries(zoneColors).map(([status, c]) => (
          <div key={status} className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <div className="w-4 h-4 rounded" style={{ background: c.bg, border: `2px solid ${c.border}` }} />
            {c.label}
          </div>
        ))}
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <div className="w-4 h-4 rounded-full bg-green-600" />
          Sensor Node
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map canvas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
            <div className="relative w-full rounded-xl overflow-hidden"
              style={{ paddingTop: '75%', background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 50%, #6ee7b7 100%)' }}>

              {/* Grid pattern */}
              <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'linear-gradient(#166534 1px, transparent 1px), linear-gradient(90deg, #166534 1px, transparent 1px)', backgroundSize: '5% 5%' }} />

              {!selectedZone ? (
                <>
                  {/* Compass rose */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                    <div className="flex flex-col items-center text-green-900">
                      <Compass size={18} className="opacity-60" />
                      <div className="text-[9px] font-bold tracking-widest opacity-60">N</div>
                    </div>
                  </div>

                  {/* Farm hub (centre) */}
                  <div className="absolute rounded-xl border-2 border-dashed border-green-800/50 bg-white/40 z-10 flex items-center justify-center"
                    style={{ left: '33%', top: '32%', width: '34%', height: '36%' }}>
                    <div className="text-xs font-bold text-green-900 text-center px-2">
                      🏠 {farm.name}
                      <div className="text-[10px] font-medium text-green-800/70">Farm Hub</div>
                    </div>
                  </div>

                  {/* Main zones (compass cross) */}
                  {ZONE_ORDER.map(zone => {
                    const pos = zoneLayout[zone];
                    const st = zoneState(zone);
                    const color = zoneColors[st];
                    const sensor = sensorForZone(zone);
                    return (
                      <button key={zone} onClick={() => openZone(zone)}
                        className="absolute rounded-xl border-2 transition-all hover:brightness-105 hover:scale-[1.01] cursor-pointer text-left"
                        style={{
                          left: `${pos.x}%`, top: `${pos.y}%`,
                          width: `${pos.w}%`, height: `${pos.h}%`,
                          background: color.bg,
                          borderColor: color.border,
                        }}>
                        <div className="absolute top-2 left-2 text-xs font-bold text-gray-700 bg-white/70 px-2 py-0.5 rounded-full">
                          {zoneLabel(zone)}
                        </div>
                        {st === 'PEST_DETECTED' && (
                          <div className="absolute bottom-2 left-2 text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full animate-pulse">
                            ⚠️ Pest Activity
                          </div>
                        )}
                        {st === 'MONITORING' && (
                          <div className="absolute bottom-2 left-2 text-xs font-bold text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
                            👁 Monitoring
                          </div>
                        )}
                        {sensor && (
                          <div className="absolute w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-lg font-bold text-white text-[10px] pointer-events-none"
                            style={{
                              left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                              background: st === 'PEST_DETECTED' ? '#dc2626' : st === 'MONITORING' ? '#ca8a04' : '#16a34a',
                              borderColor: st === 'PEST_DETECTED' ? '#991b1b' : st === 'MONITORING' ? '#854d0e' : '#14532d',
                            }}>
                            {sensor.id.replace('S', '')}
                          </div>
                        )}
                        <div className="absolute bottom-2 right-2 text-[10px] font-semibold text-gray-500 bg-white/60 px-1.5 py-0.5 rounded">
                          Tap to view sub-zones
                        </div>
                      </button>
                    );
                  })}

                  <div className="absolute top-2 right-3 bg-white/80 rounded-xl px-3 py-1.5 text-xs font-bold text-green-900 shadow">
                    📍 {farm.name}
                  </div>
                  <div className="absolute bottom-2 right-3 bg-white/80 rounded-xl px-2 py-1 text-[10px] text-gray-500">
                    Tap a zone for sub-zones, or a sensor node for details
                  </div>
                </>
              ) : (
                <>
                  {/* Zoomed zone with 4 sub-zones */}
                  <div className="absolute rounded-2xl border-2 border-green-800/40 bg-white/30 inset-x-[4%] top-[6%] bottom-[14%]"
                    style={{ background: 'linear-gradient(160deg, rgba(187,247,208,0.5), rgba(110,231,183,0.35))' }}>
                    <div className="absolute top-2 left-3 text-sm font-black text-green-900 bg-white/80 px-3 py-1 rounded-full">
                      {zoneLabel(selectedZone)}
                    </div>
                    <div className="absolute top-2 right-3 text-[10px] font-bold text-gray-500 bg-white/70 px-2 py-1 rounded-full">
                      {subZones.length} sub-zones · Sensor {selectedZoneSensor?.id ?? '—'}
                    </div>

                    {subZones.map(sub => {
                      const st = subZoneState(selectedZoneState, sub.role);
                      const color = zoneColors[st];
                      return (
                        <button key={sub.name} onClick={() => openSubZone(sub)}
                          className={`absolute rounded-xl border-2 transition-all hover:brightness-105
                            ${selectedSubZone?.sub.name === sub.name ? 'ring-4 ring-green-500/60' : ''}`}
                          style={{
                            left: `${sub.x}%`, top: `${sub.y}%`,
                            width: '47%', height: '46%',
                            background: color.bg,
                            borderColor: color.border,
                          }}>
                          <div className="absolute top-1.5 left-2 text-[10px] font-bold text-gray-700 bg-white/75 px-1.5 py-0.5 rounded-full">
                            {sub.name}
                          </div>
                          {st === 'PEST_DETECTED' && (
                            <div className="absolute bottom-1.5 left-2 text-[9px] font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded-full animate-pulse">
                              ⚠️ Pest
                            </div>
                          )}
                          {st === 'MONITORING' && (
                            <div className="absolute bottom-1.5 left-2 text-[9px] font-bold text-yellow-700 bg-yellow-100 px-1.5 py-0.5 rounded-full">
                              👁 Monitoring
                            </div>
                          )}
                          {sub.role === 'core' && selectedZoneSensor && (
                            <div className="absolute w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-lg font-bold text-white text-[10px] pointer-events-none"
                              style={{
                                left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                                background: selectedZoneState === 'PEST_DETECTED' ? '#dc2626' : selectedZoneState === 'MONITORING' ? '#ca8a04' : '#16a34a',
                                borderColor: selectedZoneState === 'PEST_DETECTED' ? '#991b1b' : '#14532d',
                              }}>
                              {selectedZoneSensor.id.replace('S', '')}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="absolute bottom-2 left-3 bg-white/80 rounded-xl px-2 py-1 text-[10px] text-gray-500">
                    {zoneLabel(selectedZone)} · direction {zoneDirection(selectedZone)} — tap a sub-zone for details
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          {/* Zone / sub-zone list */}
          <Card>
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <MapPin size={16} className="text-green-600" />
              {selectedZone ? `Sub-zones · ${zoneDirection(selectedZone)}` : 'Farm Zones'}
            </h3>

            {!selectedZone ? (
              <div className="space-y-2">
                {ZONE_ORDER.map(zone => {
                  const st = zoneState(zone);
                  const sensor = sensorForZone(zone);
                  return (
                    <div key={zone} onClick={() => openZone(zone)}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer hover:shadow-sm transition
                        ${st === 'PEST_DETECTED' ? 'bg-red-50 border border-red-200' :
                          st === 'MONITORING' ? 'bg-yellow-50 border border-yellow-200' :
                          'bg-green-50 border border-green-200'}`}>
                      <div>
                        <div className="font-semibold text-sm text-gray-800">{zoneLabel(zone)}</div>
                        {sensor && <div className="text-xs text-gray-500">Sensor {sensor.id}</div>}
                      </div>
                      <StatusBadge status={st} size="sm" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {subZones.map(sub => {
                  const st = subZoneState(selectedZoneState, sub.role);
                  return (
                    <div key={sub.name}
                      onClick={() => openSubZone(sub)}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer hover:shadow-sm transition
                        ${selectedSubZone?.sub.name === sub.name ? 'ring-2 ring-green-500' : ''}
                        ${st === 'PEST_DETECTED' ? 'bg-red-50 border border-red-200' :
                          st === 'MONITORING' ? 'bg-yellow-50 border border-yellow-200' :
                          'bg-green-50 border border-green-200'}`}>
                      <div>
                        <div className="font-semibold text-sm text-gray-800">{sub.name}</div>
                        <div className="text-xs text-gray-500 capitalize">{sub.role === 'core' ? 'Sensor cluster' : `${sub.role} area`}</div>
                      </div>
                      <StatusBadge status={st} size="sm" />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Selected sub-zone details */}
          {selectedSubZone && (
            <Card className={`border-2 ${selectedSubZone.state === 'PEST_DETECTED' ? 'border-red-400' : 'border-green-300'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-black text-gray-900">{selectedSubZone.sub.name}</h3>
                  <p className="text-gray-500 text-xs">{zoneLabel(selectedSubZone.zone)} · {farm.name}</p>
                </div>
                <button onClick={() => setSelectedSubZone(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-2">
                <StatusBadge status={selectedSubZone.state} />
                <div className="text-sm text-gray-700">Covered by: <strong>Sensor {selectedSubZone.sensor.id}</strong> ({zoneLabel(selectedSubZone.sensor.zone)})</div>
                {selectedSubZone.state === 'PEST_DETECTED' && (
                  <div className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">
                    Pest activity concentrated here. Confidence: <strong>{selectedSubZone.sensor.confidence ?? '—'}%</strong>
                  </div>
                )}
                {selectedSubZone.state === 'MONITORING' && (
                  <div className="text-sm text-yellow-700 bg-yellow-50 rounded-lg px-3 py-2">
                    Early-spread watch: unusual acoustic patterns near this sub-zone.
                  </div>
                )}
                <div className="text-sm text-gray-700">Crop: <strong>{farm.crop}</strong></div>
                <div className="text-sm text-gray-700">Last update: <strong>{selectedSubZone.sensor.lastUpdate}</strong></div>
              </div>
            </Card>
          )}

          {/* Selected sensor popup (farm view) */}
          {!selectedZone && selectedSensor && (
            <Card className={`border-2 ${selectedSensor.status === 'PEST_DETECTED' ? 'border-red-400' : 'border-green-300'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-black text-gray-900">Sensor {selectedSensor.id}</h3>
                  <p className="text-gray-500 text-xs">{zoneLabel(selectedSensor.zone)}</p>
                </div>
                <button onClick={() => setSelectedSensor(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-2">
                <StatusBadge status={selectedSensor.status} />
                {selectedSensor.confidence && (
                  <div className="text-sm text-gray-700">Confidence: <strong>{selectedSensor.confidence}%</strong></div>
                )}
                <div className="text-sm text-gray-700">Crop: <strong>{farm.crop}</strong></div>
                <div className="text-sm text-gray-700">Last detected: <strong>{selectedSensor.lastUpdate}</strong></div>
                <button onClick={() => openZone(selectedSensor.zone)}
                  className="mt-2 w-full bg-green-700 hover:bg-green-800 text-white font-bold py-2 rounded-xl text-sm transition">
                  View sub-zones of {zoneLabel(selectedSensor.zone)}
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
