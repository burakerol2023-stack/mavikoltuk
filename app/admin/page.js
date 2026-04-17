'use client';

import { useState, useEffect, useCallback } from 'react';

function ChairIcon({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <rect x="14" y="8" width="36" height="28" rx="6" fill="url(#cga)" />
      <rect x="18" y="36" width="28" height="8" rx="3" fill="#2563eb" />
      <rect x="16" y="44" width="4" height="14" rx="2" fill="#1e40af" />
      <rect x="44" y="44" width="4" height="14" rx="2" fill="#1e40af" />
      <rect x="12" y="18" width="4" height="16" rx="2" fill="#1e40af" />
      <rect x="48" y="18" width="4" height="16" rx="2" fill="#1e40af" />
      <defs>
        <linearGradient id="cga" x1="14" y1="8" x2="50" y2="36">
          <stop stopColor="#3b82f6" /><stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Footer() {
  return (
    <footer style={{
      textAlign: 'center',
      padding: 'clamp(20px,4vw,32px) clamp(16px,4vw,20px) clamp(16px,3vw,24px)',
      borderTop: '1px solid rgba(59,130,246,0.06)',
    }}>
      <p style={{
        fontSize: 'clamp(13px,2.5vw,15px)', fontWeight: 600,
        color: 'rgba(148,163,184,0.7)', letterSpacing: 0.5,
      }}>
        © {new Date().getFullYear()} BurakAmaReklamcıOlan &amp; yersizyerli
      </p>
    </footer>
  );
}

// ─── LOGIN ───
function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!password || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      
      if (res.ok) {
        // Cookie otomatik olarak set edildi (httpOnly)
        onLogin();
      } else if (res.status === 429) {
        const data = await res.json();
        setError(data.error || 'Çok fazla deneme. Lütfen bekleyin.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
      } else {
        setError('Yanlış şifre. Tekrar deneyin.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setTimeout(() => setError(''), 3000);
      }
    } catch {
      setError('Bağlantı hatası.');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'clamp(24px,6vw,40px) clamp(16px,5vw,24px)',
      }}>
        <div className="card" style={{
          width: '100%', maxWidth: 440,
          padding: 'clamp(28px,6vw,44px) clamp(20px,5vw,32px) clamp(24px,5vw,36px)',
          animation: shake ? 'shakeX 0.4s ease' : 'fadeUp 0.6s ease-out both',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 'clamp(20px,5vw,32px)' }}>
            <div style={{
              width: 'clamp(48px,10vw,60px)', height: 'clamp(48px,10vw,60px)',
              borderRadius: 'clamp(14px,3vw,18px)',
              background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(59,130,246,0.04))',
              border: '1px solid rgba(59,130,246,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto clamp(12px,3vw,18px)',
              fontSize: 'clamp(20px,4.5vw,26px)',
            }}>🔐</div>
            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(20px,5vw,26px)',
              color: '#fff', fontWeight: 700, marginBottom: 6,
            }}>Yönetici Paneli</h2>
            <p style={{
              fontSize: 'clamp(12px,2.8vw,14px)',
              color: 'rgba(148,163,184,0.5)',
            }}>Devam etmek için şifrenizi girin</p>
          </div>

          <input
            type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="••••••••••"
            className="input-field"
            autoComplete="current-password"
            style={{
              borderColor: error ? 'rgba(239,68,68,0.4)' : undefined,
              fontSize: 16, letterSpacing: 3, borderRadius: 12,
            }}
          />
          {error && <p style={{ fontSize: 13, color: '#f87171', marginTop: 10, textAlign: 'center' }}>{error}</p>}

          <button onClick={handleLogin} className="btn-primary" style={{ marginTop: 'clamp(14px,3vw,20px)' }}>
            {loading ? 'Kontrol ediliyor...' : 'Giriş Yap'}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}

// ─── DASHBOARD ───
function Dashboard({ onLogout }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);

  // API çağrıları artık cookie'yi otomatik gönderir - şifre header'ı yok
  const apiFetch = async (method, body) => {
    return fetch('/api/messages', {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin', // Cookie gönder
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  };

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/messages', { credentials: 'same-origin' });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      } else if (res.status === 401) {
        onLogout(); // Session expired
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  }, [onLogout]);

  useEffect(() => { loadMessages(); }, [loadMessages]);

  const markRead = async (id) => { await apiFetch('PATCH', { id }); setMessages(p => p.map(m => m.id === id ? { ...m, read: true } : m)); };
  const markAllRead = async () => { await apiFetch('PATCH', { all: true }); setMessages(p => p.map(m => ({ ...m, read: true }))); };
  const del = async (id) => { setDeleting(id); setTimeout(async () => { await apiFetch('DELETE', { id }); setMessages(p => p.filter(m => m.id !== id)); setDeleting(null); }, 280); };
  const delAll = async () => { if (!confirm('Tüm mesajları silmek istediğinize emin misiniz?')) return; await apiFetch('DELETE', { all: true }); setMessages([]); };

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
    onLogout();
  };

  const filtered = messages.filter(m => filter === 'unread' ? !m.read : filter === 'read' ? m.read : true);
  const unread = messages.filter(m => !m.read).length;

  const fmtDate = (iso) => {
    const d = new Date(iso), now = new Date(), diff = now - d;
    if (diff < 60000) return 'Az önce';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} dk önce`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} saat önce`;
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const abtn = (bg, bd, c) => ({
    padding: 'clamp(5px,1.5vw,7px) clamp(8px,2.5vw,14px)', borderRadius: 8,
    background: bg, border: `1px solid ${bd}`, color: c,
    fontFamily: "'DM Sans', sans-serif", fontSize: 'clamp(10px,2.4vw,12px)', fontWeight: 600,
    cursor: 'pointer', whiteSpace: 'nowrap', WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation',
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, padding: 'clamp(16px,4vw,28px) clamp(12px,3.5vw,20px) clamp(24px,5vw,40px)' }}>
        <div style={{
          maxWidth: 720, margin: '0 auto', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 'clamp(16px,4vw,28px)', animation: 'fadeUp 0.4s ease-out both', gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px,2vw,12px)', minWidth: 0 }}>
            <ChairIcon size={26} />
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(16px,3.8vw,20px)', color: '#fff', fontWeight: 700, whiteSpace: 'nowrap' }}>Admin Panel</h1>
              <p style={{ fontSize: 'clamp(9px,2.2vw,11px)', color: 'rgba(148,163,184,0.4)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Meeting Challenge Mavi Koltuk</p>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)',
            color: '#f87171', padding: 'clamp(6px,1.8vw,8px) clamp(12px,3vw,18px)', borderRadius: 10,
            fontSize: 'clamp(11px,2.5vw,13px)', fontWeight: 600, cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap', flexShrink: 0,
            WebkitTapHighlightColor: 'transparent',
          }}>Çıkış</button>
        </div>

        <div style={{
          maxWidth: 720, margin: '0 auto clamp(14px,3vw,22px)',
          display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'clamp(6px,1.8vw,10px)',
          animation: 'fadeUp 0.4s ease-out 0.05s both',
        }}>
          {[{ l: 'Toplam', v: messages.length, c: '#3b82f6' }, { l: 'Okunmamış', v: unread, c: '#f59e0b' }, { l: 'Okunmuş', v: messages.length - unread, c: '#10b981' }].map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ fontSize: 'clamp(20px,5vw,28px)', fontWeight: 700, color: s.c }}>{s.v}</div>
              <div style={{ fontSize: 'clamp(8px,2vw,10px)', fontWeight: 600, color: 'rgba(148,163,184,0.4)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.l}</div>
            </div>
          ))}
        </div>

        <div style={{
          maxWidth: 720, margin: '0 auto clamp(10px,2.5vw,16px)',
          display: 'flex', flexDirection: 'column', gap: 8,
          animation: 'fadeUp 0.4s ease-out 0.1s both',
        }}>
          <div style={{ display: 'flex', gap: 'clamp(3px,1vw,5px)', flexWrap: 'wrap' }}>
            {[['all', 'Tümü'], ['unread', 'Okunmamış'], ['read', 'Okunmuş']].map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)} className={`filter-btn ${filter === k ? 'active' : ''}`}>{l}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 'clamp(4px,1.2vw,6px)', flexWrap: 'wrap' }}>
            {unread > 0 && <button onClick={markAllRead} style={abtn('rgba(16,185,129,0.08)', 'rgba(16,185,129,0.15)', '#34d399')}>✓ Tümünü Oku</button>}
            <button onClick={loadMessages} style={abtn('rgba(59,130,246,0.08)', 'rgba(59,130,246,0.12)', '#60a5fa')}>↻ Yenile</button>
            {messages.length > 0 && <button onClick={delAll} style={abtn('rgba(239,68,68,0.06)', 'rgba(239,68,68,0.12)', '#f87171')}>Tümünü Sil</button>}
          </div>
        </div>

        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 'clamp(32px,8vw,60px)', color: 'rgba(148,163,184,0.3)', fontSize: 'clamp(13px,3vw,15px)' }}>Yükleniyor...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'clamp(32px,8vw,60px)', background: 'rgba(13,30,52,0.4)', borderRadius: 'clamp(12px,3vw,18px)', border: '1px solid rgba(59,130,246,0.06)' }}>
              <div style={{ fontSize: 'clamp(28px,7vw,38px)', marginBottom: 'clamp(8px,2vw,14px)', opacity: 0.3 }}>📭</div>
              <p style={{ fontSize: 'clamp(13px,3vw,15px)', color: 'rgba(148,163,184,0.4)' }}>
                {filter === 'all' ? 'Henüz mesaj yok' : `${filter === 'unread' ? 'Okunmamış' : 'Okunmuş'} mesaj bulunamadı`}
              </p>
            </div>
          ) : filtered.map((msg, idx) => (
            <div key={msg.id} className={`msg-card ${msg.read ? 'read' : 'unread'}`} style={{
              opacity: deleting === msg.id ? 0 : 1, transform: deleting === msg.id ? 'translateX(30px) scale(0.97)' : 'translateX(0) scale(1)',
              animation: `fadeUp 0.35s ease-out ${0.04 * Math.min(idx, 10)}s both`,
            }}>
              {!msg.read && <div style={{ position: 'absolute', top: 'clamp(14px,3vw,20px)', right: 'clamp(14px,3vw,20px)', width: 7, height: 7, borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 8px rgba(59,130,246,0.5)' }} />}
              <p style={{ fontSize: 'clamp(14px,3.2vw,16px)', color: msg.read ? 'rgba(203,213,225,0.6)' : '#e2e8f0', lineHeight: 1.7, marginBottom: 'clamp(10px,2.5vw,14px)', whiteSpace: 'pre-wrap', wordBreak: 'break-word', paddingRight: 18 }}>{msg.text}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontSize: 'clamp(10px,2.2vw,12px)', color: 'rgba(100,116,139,0.4)' }}>{fmtDate(msg.date)}</span>
                <div style={{ display: 'flex', gap: 'clamp(3px,1vw,5px)' }}>
                  {!msg.read && <button onClick={() => markRead(msg.id)} style={abtn('rgba(59,130,246,0.08)', 'rgba(59,130,246,0.12)', '#60a5fa')}>✓ Okundu</button>}
                  <button onClick={() => del(msg.id)} style={abtn('rgba(239,68,68,0.06)', 'rgba(239,68,68,0.1)', '#f87171')}>Sil</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}

// ─── MAIN ───
export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  
  // Sayfa yüklendiğinde mevcut session'ı kontrol et
  useEffect(() => {
    fetch('/api/messages', { credentials: 'same-origin' })
      .then(res => { if (res.ok) setAuthed(true); })
      .catch(() => {});
  }, []);

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;
  return <Dashboard onLogout={() => setAuthed(false)} />;
}
