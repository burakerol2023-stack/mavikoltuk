import { createHmac, timingSafeEqual, randomBytes } from 'crypto';

// ─── Timing-safe şifre karşılaştırma ───
// Normal === operatörü timing attack'a açıktır.
// Bu fonksiyon sabit zamanlı karşılaştırma yapar.
export function verifyPassword(input) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!input || !expected) return false;
  
  const inputBuf = Buffer.from(input);
  const expectedBuf = Buffer.from(expected);
  
  // Uzunluk farkı olsa bile sabit zamanlı karşılaştırma yap
  if (inputBuf.length !== expectedBuf.length) {
    // Yine de sabit zaman harca (timing leak önleme)
    timingSafeEqual(expectedBuf, expectedBuf);
    return false;
  }
  
  return timingSafeEqual(inputBuf, expectedBuf);
}

// ─── Session token oluşturma ve doğrulama ───
// JWT yerine basit HMAC-signed token kullanıyoruz.
// Token formatı: timestamp.randomId.signature
const SECRET = process.env.ADMIN_PASSWORD + (process.env.KV_REST_API_TOKEN || 'fallback-salt');
const TOKEN_MAX_AGE = 24 * 60 * 60 * 1000; // 24 saat

function sign(data) {
  return createHmac('sha256', SECRET).update(data).digest('hex');
}

export function createSessionToken() {
  const timestamp = Date.now().toString();
  const randomId = randomBytes(16).toString('hex');
  const payload = `${timestamp}.${randomId}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return false;
  
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  const [timestamp, randomId, signature] = parts;
  
  // Zaman kontrolü - token süresi dolmuş mu?
  const tokenAge = Date.now() - parseInt(timestamp, 10);
  if (isNaN(tokenAge) || tokenAge > TOKEN_MAX_AGE || tokenAge < 0) return false;
  
  // İmza doğrulama (timing-safe)
  const expectedSignature = sign(`${timestamp}.${randomId}`);
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSignature);
  
  if (sigBuf.length !== expectedBuf.length) return false;
  
  return timingSafeEqual(sigBuf, expectedBuf);
}
