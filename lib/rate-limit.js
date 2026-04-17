// ─── In-Memory Rate Limiter ───
// Vercel serverless fonksiyonlarında her instance kendi belleğini kullanır.
// Bu tam koruma değil ama çoğu basit saldırıyı engeller.
// Prodüksiyonda Vercel KV ile daha sağlam bir çözüm kurulabilir.

const stores = {};

function getStore(name) {
  if (!stores[name]) {
    stores[name] = new Map();
  }
  return stores[name];
}

function cleanup(store, windowMs) {
  const now = Date.now();
  for (const [key, data] of store.entries()) {
    if (now - data.firstRequest > windowMs * 2) {
      store.delete(key);
    }
  }
}

export function rateLimit({ name = 'default', windowMs = 60000, max = 10 } = {}) {
  const store = getStore(name);
  
  // Her 100 istekte bir temizlik yap
  if (store.size > 500) {
    cleanup(store, windowMs);
  }
  
  return function check(identifier) {
    const now = Date.now();
    const key = identifier || 'anonymous';
    const record = store.get(key);
    
    if (!record || now - record.firstRequest > windowMs) {
      // Yeni pencere başlat
      store.set(key, { count: 1, firstRequest: now });
      return { allowed: true, remaining: max - 1 };
    }
    
    record.count++;
    
    if (record.count > max) {
      const retryAfter = Math.ceil((record.firstRequest + windowMs - now) / 1000);
      return { allowed: false, remaining: 0, retryAfter };
    }
    
    return { allowed: true, remaining: max - record.count };
  };
}

// ─── Önceden tanımlı limitler ───

// Login: 5 deneme / dakika (brute force koruması)
export const loginLimiter = rateLimit({
  name: 'login',
  windowMs: 60 * 1000,
  max: 5,
});

// Mesaj gönderme: 10 mesaj / dakika (spam koruması)
export const messageLimiter = rateLimit({
  name: 'message',
  windowMs: 60 * 1000,
  max: 10,
});

// Admin API: 60 istek / dakika
export const adminLimiter = rateLimit({
  name: 'admin',
  windowMs: 60 * 1000,
  max: 60,
});

// IP adresini al
export function getClientIP(request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
