'use client';

import { useState } from 'react';

function ChairIcon({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <rect x="14" y="8" width="36" height="28" rx="6" fill="url(#cg)" />
      <rect x="18" y="36" width="28" height="8" rx="3" fill="#2563eb" />
      <rect x="16" y="44" width="4" height="14" rx="2" fill="#1e40af" />
      <rect x="44" y="44" width="4" height="14" rx="2" fill="#1e40af" />
      <rect x="12" y="18" width="4" height="16" rx="2" fill="#1e40af" />
      <rect x="48" y="18" width="4" height="16" rx="2" fill="#1e40af" />
      <defs>
        <linearGradient id="cg" x1="14" y1="8" x2="50" y2="36">
          <stop stopColor="#3b82f6" /><stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function HomePage() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(false);
  const [sent, setSent] = useState(0);

  const handleSend = async () => {
    if (!message.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message.trim() }),
      });
      if (res.ok) {
        setMessage('');
        setSent(s => s + 1);
        setToast(true);
        setTimeout(() => setToast(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
    setSending(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: 'clamp(32px, 8vw, 60px) clamp(16px, 5vw, 24px) clamp(24px, 6vw, 40px)',
      }}>
        {/* Hero */}
        <div style={{
          textAlign: 'center',
          marginBottom: 'clamp(28px, 6vw, 44px)',
          animation: 'fadeUp 0.7s ease-out both',
          width: '100%', maxWidth: 640,
        }}>
          <div style={{ marginBottom: 'clamp(12px, 3vw, 20px)' }}>
            <ChairIcon size={64} />
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(32px, 8.5vw, 78px)',
            color: '#fff', fontWeight: 800, lineHeight: 1.1,
            letterSpacing: '-0.02em',
            marginBottom: 'clamp(4px, 1vw, 8px)',
          }}>Meeting Challenge</h1>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(24px, 6.5vw, 58px)',
            background: 'linear-gradient(135deg, #60a5fa, #3b82f6, #818cf8)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            fontWeight: 700, letterSpacing: 0.5,
          }}>Mavi Koltuk</div>
          <div style={{
            width: 'clamp(30px, 8vw, 50px)', height: 2,
            background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
            margin: 'clamp(14px, 3vw, 24px) auto clamp(10px, 2.5vw, 18px)',
          }} />
          <p style={{
            fontSize: 'clamp(15px, 3.8vw, 22px)',
            color: 'rgba(148,163,184,0.7)',
            maxWidth: 460, lineHeight: 1.65,
            margin: '0 auto', padding: '0 8px',
          }}>
            Anonim olarak mesajını gönder.<br />Kimliğin tamamen gizli kalacak.
          </p>
        </div>

        {/* Message Card */}
        <div className="card" style={{
          width: '100%', maxWidth: 640,
          padding: 'clamp(24px, 5vw, 40px) clamp(18px, 4.5vw, 36px) clamp(20px, 4vw, 36px)',
          animation: 'fadeUp 0.7s ease-out 0.15s both',
        }}>
          <label style={{
            fontSize: 'clamp(12px, 2.8vw, 16px)', fontWeight: 700, color: '#60a5fa',
            letterSpacing: 2, textTransform: 'uppercase',
            display: 'block', marginBottom: 'clamp(12px, 2.5vw, 18px)',
          }}>Mesajın</label>

          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Sormak ya da söylemek istediğin bir şey var mı?..."
            maxLength={1000}
            rows={6}
            className="input-field"
            style={{
              lineHeight: 1.7, resize: 'vertical',
              minHeight: 'clamp(140px, 30vw, 220px)',
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
            <span style={{
              fontSize: 'clamp(11px, 2.2vw, 14px)',
              color: message.length > 900 ? '#f87171' : 'rgba(100,116,139,0.4)',
            }}>{message.length}/1000</span>
          </div>

          <button
            onClick={handleSend}
            disabled={!message.trim() || sending}
            className="btn-primary"
            style={{ marginTop: 'clamp(14px, 3vw, 22px)' }}
          >
            {sending ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span style={{ animation: 'pulse 1s infinite' }}>●</span> Gönderiliyor...
              </span>
            ) : 'Anonim Gönder'}
          </button>

          {sent > 0 && (
            <p style={{
              textAlign: 'center', marginTop: 'clamp(10px, 2vw, 16px)',
              fontSize: 'clamp(12px, 2.5vw, 16px)', color: 'rgba(16,185,129,0.5)',
            }}>Bu oturumda {sent} mesaj gönderildi</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: 'clamp(20px, 4vw, 32px) clamp(16px, 4vw, 20px) clamp(16px, 3vw, 24px)',
        borderTop: '1px solid rgba(59,130,246,0.06)',
      }}>
        <p style={{
          fontSize: 'clamp(13px, 2.5vw, 15px)', fontWeight: 600,
          color: 'rgba(148,163,184,0.7)', letterSpacing: 0.5,
        }}>
          © {new Date().getFullYear()} BurakAmaReklamcıOlan &amp; yersizyerli
        </p>
      </footer>

      {/* Toast */}
      <div className={`toast ${toast ? 'visible' : ''}`}>
        ✓ Mesajın anonim olarak gönderildi!
      </div>
    </div>
  );
}
