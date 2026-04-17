import { NextResponse } from 'next/server';
import { verifyPassword, createSessionToken } from '@/lib/auth';
import { loginLimiter, getClientIP } from '@/lib/rate-limit';

export async function POST(request) {
  try {
    // ─── Rate Limiting ───
    const ip = getClientIP(request);
    const limit = loginLimiter(ip);
    
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Çok fazla deneme. ${limit.retryAfter} saniye sonra tekrar deneyin.` },
        { 
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfter) }
        }
      );
    }

    // ─── Body Size Check ───
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 1024) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const body = await request.json();
    const { password } = body;

    if (!password || typeof password !== 'string' || password.length > 200) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    // ─── Timing-Safe Password Verification ───
    if (verifyPassword(password)) {
      const token = createSessionToken();
      
      const response = NextResponse.json({ success: true });
      
      // ─── HTTP-Only Secure Cookie ───
      response.cookies.set('admin-session', token, {
        httpOnly: true,         // JavaScript erişemez
        secure: process.env.NODE_ENV === 'production',  // HTTPS only (prod'da)
        sameSite: 'strict',     // CSRF koruması
        maxAge: 24 * 60 * 60,   // 24 saat
        path: '/',
      });
      
      return response;
    }

    // Yanlış şifre - detay verme (information leak önleme)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
