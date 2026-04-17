import { kv } from '@vercel/kv';

const MESSAGES_KEY = 'mavi-koltuk:messages';

export async function getMessages() {
  try {
    const messages = await kv.get(MESSAGES_KEY);
    return messages || [];
  } catch (error) {
    console.error('KV get error:', error);
    return [];
  }
}

export async function saveMessages(messages) {
  try {
    await kv.set(MESSAGES_KEY, messages);
    return true;
  } catch (error) {
    console.error('KV set error:', error);
    return false;
  }
}

export async function addMessage(text) {
  const messages = await getMessages();
  const newMessage = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    text: text.trim(),
    date: new Date().toISOString(),
    read: false,
  };
  messages.unshift(newMessage);
  await saveMessages(messages);
  return newMessage;
}

export async function deleteMessage(id) {
  const messages = await getMessages();
  const filtered = messages.filter(m => m.id !== id);
  await saveMessages(filtered);
  return filtered;
}

export async function markMessageRead(id) {
  const messages = await getMessages();
  const updated = messages.map(m => m.id === id ? { ...m, read: true } : m);
  await saveMessages(updated);
  return updated;
}

export async function markAllRead() {
  const messages = await getMessages();
  const updated = messages.map(m => ({ ...m, read: true }));
  await saveMessages(updated);
  return updated;
}

export async function deleteAllMessages() {
  await saveMessages([]);
  return [];
}
