// ─── Input Sanitization ───
// React zaten XSS'e karşı koruma sağlar ama API seviyesinde de temizlemek gerekir.

// HTML etiketlerini temizle
export function sanitizeText(input) {
  if (typeof input !== 'string') return '';
  
  return input
    // HTML etiketlerini kaldır
    .replace(/<[^>]*>/g, '')
    // Script injection kalıplarını temizle
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    // Null bytes temizle
    .replace(/\0/g, '')
    // Aşırı boşlukları tek boşluğa düşür (satır sonları hariç)
    .replace(/[^\S\n]{3,}/g, '  ')
    // Trim
    .trim();
}

// Mesaj doğrulama
export function validateMessage(text) {
  if (!text || typeof text !== 'string') {
    return { valid: false, error: 'Mesaj boş olamaz' };
  }
  
  const sanitized = sanitizeText(text);
  
  if (sanitized.length === 0) {
    return { valid: false, error: 'Mesaj boş olamaz' };
  }
  
  if (sanitized.length < 2) {
    return { valid: false, error: 'Mesaj çok kısa' };
  }
  
  if (sanitized.length > 1000) {
    return { valid: false, error: 'Mesaj 1000 karakterden uzun olamaz' };
  }
  
  return { valid: true, sanitized };
}
