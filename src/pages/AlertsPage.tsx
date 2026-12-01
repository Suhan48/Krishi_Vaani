import React, { useState } from 'react';
import {
  MapPin, CheckCircle, AlertTriangle, AlertCircle, Info,
  MessageSquare, Phone, Clock, Bug, Leaf, Shield, Send,
  ChevronDown, ChevronUp, Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import type { Alert } from '../types';
import { getPestForCrop } from '../data/pestData';
import { zoneLabel } from '../lib/zones';
import {
  buildAlertMessage,
  sendSmsNotification,
  sendWhatsAppNotification,
} from '../services/notificationService';

// ── Life Cycle Stage Bar ─────────────────────────────────
const LifeCycleBar: React.FC<{ stages: { stage: string; riskLevel: string }[]; currentStage: string }> = ({ stages, currentStage }) => {
  const riskColors: Record<string, string> = {
    Low: 'bg-green-400',
    Medium: 'bg-yellow-400',
    High: 'bg-orange-500',
    Critical: 'bg-red-600',
  };
  const currentIdx = stages.findIndex(s => s.stage === currentStage);

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {stages.map((s, i) => (
          <div key={s.stage} className="flex flex-col items-center gap-1">
            <div className={`h-8 w-20 rounded-lg flex items-center justify-center text-[10px] font-bold text-white
              ${riskColors[s.riskLevel] ?? 'bg-gray-300'}
              ${i === currentIdx ? 'ring-4 ring-offset-1 ring-blue-400 scale-105' : 'opacity-70'}`}>
              {i === currentIdx && <span className="mr-1">▶</span>}
              {s.riskLevel}
            </div>
            <div className={`text-[9px] text-center w-20 font-medium leading-tight
              ${i === currentIdx ? 'text-blue-700 font-bold' : 'text-gray-500'}`}>
              {s.stage}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1 px-0.5">
        <span>← Egg (Start)</span>
        <span>Adult (End) →</span>
      </div>
    </div>
  );
};

// ── Send Notification Button ─────────────────────────────
const SendNotifButton: React.FC<{
  alert: Alert;
  channel: 'SMS' | 'WhatsApp';
  phone: string;
  farmerName: string;
  onSent: () => void;
}> = ({ alert, channel, phone, farmerName, onSent }) => {
  const { addSentNotification } = useApp();
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const alreadySent = channel === 'SMS' ? alert.smsSent : alert.whatsappSent;

  const handleSend = async () => {
    if (state !== 'idle' || alreadySent) return;
    setState('sending');
    try {
      const pest = getPestForCrop(alert.crop);
      const message = buildAlertMessage({
        farmerName,
        phone,
        farmName: alert.farm,
        zone: alert.zone,
        sensor: alert.sensor,
        crop: alert.crop,
        confidence: alert.confidence,
        pest,
      });
      const result = channel === 'SMS'
        ? await sendSmsNotification(phone, message, alert.farm, alert.sensor, alert.id)
        : await sendWhatsAppNotification(phone, message, alert.farm, alert.sensor, alert.id);
      addSentNotification(result);
      setState('sent');
      onSent();
    } catch (e) {
      setState('idle');
      window.alert(e instanceof Error ? e.message : 'Failed to send notification');
    }
  };

  const isWA = channel === 'WhatsApp';
  const done = state === 'sent' || alreadySent;

  return (
    <button
      onClick={handleSend}
      disabled={done || state === 'sending'}
      className={`flex items-center gap-2 font-bold px-4 py-2.5 rounded-xl text-sm transition
        ${done
          ? 'bg-gray-100 text-gray-400 cursor-default'
          : isWA
            ? 'bg-green-500 hover:bg-green-600 text-white'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
    >
      {state === 'sending' ? (
        <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Sending...</>
      ) : done ? (
        <><Check size={16} /> {channel} Sent</>
      ) : isWA ? (
        <><MessageSquare size={16} /> Send WhatsApp</>
      ) : (
        <><Phone size={16} /> Send SMS</>
      )}
    </button>
  );
};

// ── Pest Detail Panel ────────────────────────────────────
const PestDetailPanel: React.FC<{ alert: Alert }> = ({ alert }) => {
  const pest = getPestForCrop(alert.crop);
  const currentStageInfo = pest.lifeCycleStages.find(s => s.stage === (alert.pestStage ?? pest.currentStage));
  const hoursToAct = alert.hoursToAct ?? pest.hoursToActBefore;

  const urgencyColor = hoursToAct <= 24
    ? 'bg-red-50 border-red-300 text-red-800'
    : hoursToAct <= 48
      ? 'bg-orange-50 border-orange-300 text-orange-800'
      : 'bg-yellow-50 border-yellow-300 text-yellow-800';

  return (
    <div className="space-y-4 mt-4">
      {/* Pest identity */}
      <div className="bg-gray-50 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="text-3xl">{pest.emoji}</div>
          <div>
            <h4 className="font-black text-gray-900 text-base">{pest.pestName}</h4>
            <p className="text-xs text-gray-500 italic">{pest.scientificName}</p>
            <p className="text-sm text-gray-600 mt-1">{pest.description}</p>
          </div>
        </div>
      </div>

      {/* Time to act */}
      <div className={`rounded-2xl p-4 border-2 ${urgencyColor}`}>
        <div className="flex items-center gap-2 mb-1">
          <Clock size={18} />
          <span className="font-black text-base">⏰ Act Within {hoursToAct} Hours</span>
        </div>
        <p className="text-sm font-medium">
          {hoursToAct <= 24
            ? '🚨 URGENT — Crop damage is imminent. Treat immediately!'
            : hoursToAct <= 48
              ? '⚠️ Act soon — pest is in a damaging stage. Don\'t delay treatment.'
              : '📋 You have time — but monitor closely and prepare treatment.'}
        </p>
        <p className="text-xs mt-1 opacity-80">{pest.damageDescription}</p>
      </div>

      {/* Current life cycle stage */}
      <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
        <div className="flex items-center gap-2 mb-2">
          <Bug size={16} className="text-blue-700" />
          <h4 className="font-bold text-blue-900 text-sm">Current Life Cycle Stage</h4>
        </div>
        <div className="font-black text-blue-800 text-base mb-1">
          {alert.pestStage ?? pest.currentStage}
        </div>
        {currentStageInfo && (
          <p className="text-sm text-blue-700">{currentStageInfo.description}</p>
        )}
        {currentStageInfo && (
          <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-bold
            ${currentStageInfo.riskLevel === 'Critical' ? 'bg-red-100 text-red-800' :
              currentStageInfo.riskLevel === 'High' ? 'bg-orange-100 text-orange-800' :
              currentStageInfo.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'}`}>
            Risk Level: {currentStageInfo.riskLevel}
          </div>
        )}
      </div>

      {/* Life cycle timeline */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <Leaf size={16} className="text-green-700" />
          <h4 className="font-bold text-gray-800 text-sm">Pest Life Cycle — Where It Is Now</h4>
        </div>
        <LifeCycleBar stages={pest.lifeCycleStages} currentStage={alert.pestStage ?? pest.currentStage} />
        <div className="mt-3 space-y-1.5">
          {pest.lifeCycleStages.map((s, i) => (
            <div key={s.stage} className={`flex gap-2 p-2 rounded-xl text-xs transition
              ${s.stage === (alert.pestStage ?? pest.currentStage)
                ? 'bg-blue-50 border-2 border-blue-300 font-semibold'
                : 'bg-gray-50'}`}>
              <span className="text-gray-400 w-5 font-bold flex-shrink-0">{i + 1}.</span>
              <div className="flex-1">
                <span className="font-bold text-gray-800">{s.stage}</span>
                <span className="text-gray-400 ml-1">({s.daysFromEgg})</span>
                {s.stage === (alert.pestStage ?? pest.currentStage) && (
                  <span className="ml-2 bg-blue-600 text-white px-1.5 py-0.5 rounded text-[10px]">← You are here</span>
                )}
                <p className="text-gray-500 mt-0.5">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Treatment */}
      <div className="bg-green-50 rounded-2xl p-4 border border-green-200">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={16} className="text-green-700" />
          <h4 className="font-bold text-green-900 text-sm">Recommended Treatment</h4>
        </div>
        <p className="text-sm text-green-800">{alert.treatment ?? pest.treatment}</p>
        <div className="mt-3 pt-3 border-t border-green-200">
          <p className="text-xs font-semibold text-green-700 mb-1">Prevention Tip:</p>
          <p className="text-xs text-green-700">{pest.preventionTip}</p>
        </div>
      </div>
    </div>
  );
};

// ── Main Alerts Page ─────────────────────────────────────
const severityConfig = {
  CRITICAL: {
    bg: 'bg-red-50 border-red-300',
    icon: <AlertCircle size={22} className="text-red-600" />,
    badge: 'bg-red-100 text-red-800',
    emoji: '🚨',
  },
  WARNING: {
    bg: 'bg-yellow-50 border-yellow-300',
    icon: <AlertTriangle size={22} className="text-yellow-600" />,
    badge: 'bg-yellow-100 text-yellow-800',
    emoji: '⚠️',
  },
  NORMAL: {
    bg: 'bg-green-50 border-green-200',
    icon: <Info size={22} className="text-green-600" />,
    badge: 'bg-green-100 text-green-800',
    emoji: '✅',
  },
};

const AlertCard: React.FC<{ alert: Alert }> = ({ alert }) => {
  const { markAlertReviewed, updateAlert, user } = useApp();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const c = severityConfig[alert.severity];

  const handleSmsSent = () => updateAlert(alert.id, { smsSent: true });
  const handleWaSent  = () => updateAlert(alert.id, { whatsappSent: true });

  return (
    <div className={`border-2 rounded-2xl ${c.bg} ${alert.reviewed ? 'opacity-60' : ''}`}>
      {/* Header row */}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          {c.icon}
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.badge}`}>
                {alert.severity === 'CRITICAL' ? '🔴 Critical' : alert.severity === 'WARNING' ? '🟡 Warning' : '🟢 Normal'}
              </span>
              {alert.reviewed && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">✓ Reviewed</span>}
              {!alert.read && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">New</span>}
            </div>
            {alert.severity === 'CRITICAL' && (
              <p className="font-black text-red-900 text-lg mt-1">🚨 PEST ACTIVITY DETECTED</p>
            )}
          </div>
          <span className="text-xs text-gray-500 whitespace-nowrap">{alert.timestamp}</span>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
          {[
            { label: 'Farm',       value: alert.farm },
            { label: 'Zone',       value: zoneLabel(alert.zone) },
            { label: 'Sensor',     value: alert.sensor },
            { label: 'Crop',       value: alert.crop },
            { label: 'Confidence', value: `${alert.confidence}%` },
            { label: 'Pest',       value: alert.pestName ?? '—' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/70 rounded-xl px-3 py-2">
              <div className="text-xs text-gray-400">{label}</div>
              <div className="text-sm font-bold text-gray-800">{value}</div>
            </div>
          ))}
        </div>

        {/* Life cycle + time quick info */}
        {alert.pestStage && (
          <div className="flex flex-wrap gap-2 mb-3">
            <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-blue-800">
              <Bug size={13} /> Stage: {alert.pestStage}
            </div>
            {alert.hoursToAct && (
              <div className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border
                ${alert.hoursToAct <= 24 ? 'bg-red-50 border-red-300 text-red-800' :
                  alert.hoursToAct <= 48 ? 'bg-orange-50 border-orange-200 text-orange-800' :
                  'bg-yellow-50 border-yellow-200 text-yellow-800'}`}>
                <Clock size={13} /> Act within {alert.hoursToAct}h
              </div>
            )}
          </div>
        )}

        {/* Message */}
        <div className="bg-white/60 rounded-xl p-3 mb-4 text-sm text-gray-700">
          {alert.message}
          {alert.severity === 'CRITICAL' && (
            <p className="text-red-700 font-semibold mt-1">
              👉 Inspect the affected area immediately and apply treatment.
            </p>
          )}
        </div>

        {/* Action buttons */}
        {!alert.reviewed && (
          <div className="flex gap-2 flex-wrap mb-3">
            <button onClick={() => navigate('/map')}
              className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition">
              <MapPin size={16} /> View Farm Location
            </button>
            <button onClick={() => markAlertReviewed(alert.id)}
              className="flex items-center gap-2 border-2 border-green-600 text-green-700 font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-green-50 transition">
              <CheckCircle size={16} /> Mark as Reviewed
            </button>
          </div>
        )}

        {/* SMS / WhatsApp send */}
        <div className="border-t border-black/10 pt-3">
          <p className="text-xs font-bold text-gray-600 mb-2 flex items-center gap-1">
            <Send size={12} /> Notify Farmer — {user.phone}
          </p>
          <div className="flex gap-2 flex-wrap">
            <SendNotifButton
              alert={alert} channel="SMS"
              phone={user.phone} farmerName={user.name}
              onSent={handleSmsSent}
            />
            <SendNotifButton
              alert={alert} channel="WhatsApp"
              phone={user.phone} farmerName={user.name}
              onSent={handleWaSent}
            />
          </div>
          {(alert.smsSent || alert.whatsappSent) && (
            <p className="text-xs text-green-700 font-semibold mt-2 flex items-center gap-1">
              <Check size={12} />
              Notification sent to {user.phone}
              {alert.smsSent && alert.whatsappSent ? ' via SMS & WhatsApp' :
               alert.smsSent ? ' via SMS' : ' via WhatsApp'}
            </p>
          )}
        </div>

        {/* Expand pest details toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-green-800 hover:text-green-900 bg-green-50 hover:bg-green-100 py-2.5 rounded-xl border border-green-200 transition">
          <Bug size={15} />
          {expanded ? 'Hide' : 'View'} Pest Details, Life Cycle & Treatment
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {/* Expanded pest detail panel */}
      {expanded && (
        <div className="px-5 pb-5">
          <PestDetailPanel alert={alert} />
        </div>
      )}
    </div>
  );
};

// ── Page ─────────────────────────────────────────────────
const AlertsPage: React.FC = () => {
  const { alerts, sentNotifications } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'NORMAL'>('ALL');
  const [showSentLog, setShowSentLog] = useState(false);

  const filtered = filter === 'ALL' ? alerts : alerts.filter((a: Alert) => a.severity === filter);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-green-900">Pest Alerts</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {alerts.filter((a: Alert) => !a.reviewed && a.severity === 'CRITICAL').length} critical alerts need attention
          </p>
        </div>
        <button onClick={() => setShowSentLog(!showSentLog)}
          className="flex items-center gap-2 border-2 border-gray-200 text-gray-600 font-semibold px-4 py-2 rounded-xl text-sm hover:border-green-400 transition">
          <Send size={15} /> Sent Log ({sentNotifications.length})
        </button>
      </div>

      {/* Sent notifications log */}
      {showSentLog && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <h3 className="font-bold text-gray-800 mb-3 text-sm">SMS & WhatsApp Sent Log</h3>
          {sentNotifications.length === 0 ? (
            <p className="text-gray-400 text-sm">No notifications sent yet.</p>
          ) : (
            <div className="space-y-2">
              {sentNotifications.map(n => (
                <div key={n.id} className={`flex items-center gap-3 p-3 rounded-xl text-sm
                  ${n.channel === 'SMS' ? 'bg-blue-50' : 'bg-green-50'}`}>
                  {n.channel === 'SMS' ? <Phone size={15} className="text-blue-600" /> : <MessageSquare size={15} className="text-green-600" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800">{n.channel} → {n.to}</div>
                    <div className="text-xs text-gray-500">{n.farm} • Sensor {n.sensor} • {n.sentAt}</div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${n.status === 'Sent' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {n.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Summary boxes */}
      <div className="grid grid-cols-3 gap-3">
        {(['CRITICAL', 'WARNING', 'NORMAL'] as const).map(s => {
          const count = alerts.filter((a: Alert) => a.severity === s).length;
          const colors = { CRITICAL: 'bg-red-50 border-red-200 text-red-700', WARNING: 'bg-yellow-50 border-yellow-200 text-yellow-700', NORMAL: 'bg-green-50 border-green-200 text-green-700' };
          const emojis = { CRITICAL: '🚨', WARNING: '⚠️', NORMAL: '✅' };
          return (
            <button key={s} onClick={() => setFilter(filter === s ? 'ALL' : s)}
              className={`rounded-xl p-3 border-2 text-center transition ${filter === s ? 'ring-2 ring-offset-1 ring-green-500' : ''} ${colors[s]}`}>
              <div className="text-xl">{emojis[s]}</div>
              <div className="text-2xl font-black">{count}</div>
              <div className="text-xs font-semibold capitalize">{s.toLowerCase()}</div>
            </button>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['ALL', 'CRITICAL', 'WARNING', 'NORMAL'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition
              ${filter === f ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-green-400'}`}>
            {f === 'ALL' ? 'All Alerts' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Alert cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <CheckCircle size={40} className="mx-auto mb-3 text-green-300" />
            <p className="font-semibold">No alerts in this category</p>
          </div>
        )}
        {filtered.map((alert: Alert) => <AlertCard key={alert.id} alert={alert} />)}
      </div>
    </div>
  );
};

export default AlertsPage;
