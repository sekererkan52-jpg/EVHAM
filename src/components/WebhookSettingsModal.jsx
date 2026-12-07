import React, { useState, useEffect } from 'react';
import { Send, Bell, X, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { playKeyClick, playPing } from '../utils/audio';

export default function WebhookSettingsModal({ isOpen, onClose }) {
  const [discordUrl, setDiscordUrl] = useState('');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [minSeverity, setMinSeverity] = useState('DEFCON-1');
  const [testStatus, setTestStatus] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDiscordUrl(localStorage.getItem('evham_discord_webhook') || '');
      setTelegramToken(localStorage.getItem('evham_telegram_token') || '');
      setTelegramChatId(localStorage.getItem('evham_telegram_chat_id') || '');
      setMinSeverity(localStorage.getItem('evham_min_severity') || 'DEFCON-1');
    }
  }, [isOpen]);

  const handleSave = () => {
    playKeyClick();
    localStorage.setItem('evham_discord_webhook', discordUrl);
    localStorage.setItem('evham_telegram_token', telegramToken);
    localStorage.setItem('evham_telegram_chat_id', telegramChatId);
    localStorage.setItem('evham_min_severity', minSeverity);
    setTestStatus({ success: true, message: 'Ayarlar başarıyla kaydedildi!' });
    setTimeout(() => {
      setTestStatus(null);
      onClose();
    }, 1200);
  };

  const handleTestWebhook = async () => {
    playKeyClick();
    setTestStatus({ loading: true, message: 'Test uyarısı gönderiliyor...' });

    try {
      if (discordUrl) {
        if (!/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//i.test(discordUrl.trim())) {
          setTestStatus({ success: false, message: 'Geçersiz Discord Webhook URL! Yalnızca https://discord.com/api/webhooks/... adresleri kabul edilir.' });
          return;
        }
        // Send payload to Discord Webhook
        await fetch(discordUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'EVHAM // Threat Terminal',
            avatar_url: 'https://cdn-icons-png.flaticon.com/512/9440/9440620.png',
            embeds: [
              {
                title: '🚨 🇹🇷 TEST: EVHAM SİBER TEHDİT BİLDİRİMİ',
                description: 'Bu bir test mesajıdır. EVHAM Terminali canlı bildirim kanalınız başarıyla bağlandı!',
                color: 16722005,
                fields: [
                  { name: 'Tehdit Seviyesi', value: 'DEFCON-1', inline: true },
                  { name: 'Hedef Altyapı', value: 'Türkiye (Ulusal Omurga)', inline: true },
                  { name: 'Durum', value: 'Canlı Webhook Aktif', inline: true }
                ],
                footer: { text: 'EVHAM OMNI-INTEL • ' + new Date().toLocaleString('tr-TR') }
              }
            ]
          })
        });
      }

      if (telegramToken && telegramChatId) {
        const text = `🚨 *EVHAM // SİBER TEHDİT BİLDİRİMİ*\n\n✅ *Test Bildirimi:* Telegram kanalınız başarıyla bağlandı!\n\n⚡ *Hedef:* 🇹🇷 Türkiye Ulusal Altyapısı\n🛡️ *DEFCON:* 1\n⏰ *Zaman:* ${new Date().toLocaleString('tr-TR')}`;
        await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: telegramChatId,
            text,
            parse_mode: 'Markdown'
          })
        });
      }

      playPing();
      setTestStatus({ success: true, message: 'Test bildirimi başarıyla gönderildi!' });
    } catch (err) {
      setTestStatus({ success: false, message: `Hata: ${err.message}` });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="retro-box rounded max-w-lg w-full border-2 border-[var(--primary-color)] shadow-[0_0_35px_rgba(0,255,102,0.3)] font-mono overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="retro-box-header flex items-center justify-between p-3 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2 text-[var(--primary-color)] font-bold text-sm">
            <Bell className="w-5 h-5 animate-pulse" />
            <span>HARİCİ BİLDİRİM & WEBHOOK ENTEGRASYONU</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="text-[var(--text-muted)] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-xs">
          <p className="text-[var(--text-muted)] leading-relaxed">
            Türkiye altyapısına yönelik DEFCON-1 siber taarruzlar ve kritik İSS kesintileri olduğunda telefonunuza veya Discord sunucunuza anlık mesaj iletir.
          </p>

          {/* Discord Webhook */}
          <div className="space-y-1">
            <label className="text-[var(--primary-color)] font-bold block text-[11px]">
              DISCORD WEBHOOK URL
            </label>
            <input
              type="text"
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="w-full bg-black/80 border border-[var(--border-color)] text-[var(--text-main)] rounded p-2 outline-none focus:border-[var(--primary-color)] font-mono text-xs"
            />
          </div>

          {/* Telegram Config */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[var(--primary-color)] font-bold block text-[11px]">
                TELEGRAM BOT TOKEN (YALNIZCA YEREL SAKLANIR)
              </label>
              <input
                type="password"
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
                placeholder="123456:ABC-DEF..."
                autoComplete="off"
                className="w-full bg-black/80 border border-[var(--border-color)] text-[var(--text-main)] rounded p-2 outline-none focus:border-[var(--primary-color)] font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[var(--primary-color)] font-bold block text-[11px]">
                TELEGRAM CHAT ID
              </label>
              <input
                type="text"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                placeholder="-10012345678"
                className="w-full bg-black/80 border border-[var(--border-color)] text-[var(--text-main)] rounded p-2 outline-none focus:border-[var(--primary-color)] font-mono text-xs"
              />
            </div>
          </div>

          {/* Feedback message */}
          {testStatus && (
            <div className={`p-2 rounded border text-[11px] font-mono flex items-center gap-2 ${
              testStatus.success ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300' : 'bg-red-950/60 border-red-700 text-red-300'
            }`}>
              {testStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{testStatus.message}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-color)] bg-black/60 p-3 flex items-center justify-between gap-2">
          <button
            onClick={handleTestWebhook}
            className="px-3 py-1.5 rounded border border-cyan-500/60 bg-cyan-950/40 text-cyan-300 font-mono text-xs hover:bg-cyan-900/50 transition-all flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>TEST GÖNDER</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playKeyClick();
                onClose();
              }}
              className="px-3 py-1.5 rounded border border-[var(--border-color)] text-[var(--text-muted)] hover:text-white font-mono text-xs"
            >
              İPTAL
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded bg-[var(--primary-color)] text-black font-bold font-mono text-xs hover:opacity-90 transition-opacity"
            >
              KAYDET
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
