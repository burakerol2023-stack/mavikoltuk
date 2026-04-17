import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/auth';
import { messageLimiter, adminLimiter, getClientIP } from '@/lib/rate-limit';
import { validateMessage } from '@/lib/sanitize';
import { getMessages, addMessage, deleteMessage, markMessageRead, markAllRead, deleteAllMessages } from '@/lib/kv';

// ─── Admin oturum doğrulama (cookie-based) ───
function verifyAdmin(request) {
  const token = request.cookies.get('admin-session')?.value;
  return verifySessionToken(token);
}

// ─── GET — Mesajları getir (admin only) ───
export async function GET(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const limit = adminLimiter(ip);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const messages = await getMessages();
  return NextResponse.json({ messages });
}

// ─── POST — Yeni anonim mesaj (herkes) ───
export async function POST(request) {
  // Rate limiting
  const ip = getClientIP(request);
  const limit = messageLimiter(ip);
  
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Çok fazla mesaj. ${limit.retryAfter} saniye sonra tekrar deneyin.` },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
    );
  }

  // Body size check
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength) > 4096) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413 });
  }

  try {
    const { text } = await request.json();
    
    // Input validation & sanitization
    const validation = validateMessage(text);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const message = await addMessage(validation.sanitized);
    return NextResponse.json({ success: true, id: message.id });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── DELETE — Mesaj sil (admin only) ───
export async function DELETE(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const limit = adminLimiter(ip);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { id, all } = await request.json();
    if (all) {
      await deleteAllMessages();
      return NextResponse.json({ success: true });
    }
    if (id && typeof id === 'string' && id.length < 50) {
      const messages = await deleteMessage(id);
      return NextResponse.json({ success: true, messages });
    }
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── PATCH — Okundu işaretle (admin only) ───
export async function PATCH(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const limit = adminLimiter(ip);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { id, all } = await request.json();
    if (all) {
      const messages = await markAllRead();
      return NextResponse.json({ success: true, messages });
    }
    if (id && typeof id === 'string' && id.length < 50) {
      const messages = await markMessageRead(id);
      return NextResponse.json({ success: true, messages });
    }
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
