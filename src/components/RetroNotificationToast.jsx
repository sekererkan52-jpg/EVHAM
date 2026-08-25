import React from 'react';
import { AlertOctagon, X, Zap, ShieldAlert } from 'lucide-react';
import { playKeyClick } from '../utils/audio';

export default function RetroNotificationToast({ notification, onClose }) {
  if (!notification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce">
      <div className="border-2 border-red-500 bg-[#0c0507] text-white p-4 rounded shadow-[0_0_30px_rgba(255,0,85,0.8)] font-mono">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 animate-spin" />
            <span>{notification.title || 'DEFCON-1 ALARM!'}</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="text-[var(--text-muted)] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-red-200 mt-2 leading-relaxed">
          {notification.message}
        </p>

        {notification.details && (
          <div className="mt-3 bg-black/70 p-2 rounded border border-red-900/60 text-[11px] text-red-300 space-y-1">
            {notification.details.vector && (
              <div><strong>Saldırı Vektörü:</strong> {notification.details.vector}</div>
            )}
            {notification.details.peakBandwidth && (
              <div><strong>Hacim:</strong> {notification.details.peakBandwidth}</div>
            )}
            {notification.details.targetCountry && (
              <div><strong>Hedef:</strong> {notification.details.targetCountry}</div>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-[10px] text-red-400/80">
          <span>EVHAM ERKEN UYARI SİSTEMİ</span>
          <span>{new Date().toLocaleTimeString('tr-TR')}</span>
        </div>
      </div>
    </div>
  );
}
