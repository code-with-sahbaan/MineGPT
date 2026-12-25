import axios from 'axios';
import type { ChatSummary, Message } from './types';

// Relative URLs: the Vite dev server proxies them to FastAPI (see vite.config.ts)
const http = axios.create();

export async function listChats(): Promise<ChatSummary[]> {
  const { data } = await http.get<{ conversations: { thread_id: string; title: string }[] }>('/conversations');
  return data.conversations.map((c) => ({ id: c.thread_id, title: c.title }));
}

export async function getHistory(threadId: string): Promise<Message[]> {
  const { data } = await http.get<{ messages: Omit<Message, 'id'>[] }>(`/history/${encodeURIComponent(threadId)}`);
  return data.messages.map((m) => ({ ...m, id: crypto.randomUUID() }));
}

export async function uploadDocument(threadId: string, file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('thread_id', threadId);
  try {
    const { data } = await http.post<{ message: string }>('/upload', form);
    return data.message;
  } catch (e) {
    throw new Error((axios.isAxiosError(e) && e.response?.data?.message) || `Could not upload ${file.name}.`);
  }
}

export async function streamChat(threadId: string, message: string, onToken: (token: string) => void) {
  // The fetch adapter exposes the response body as a stream (XHR cannot)
  const { data } = await http.post<ReadableStream<Uint8Array>>(
    '/chat/stream',
    { message, thread_id: threadId },
    { adapter: 'fetch', responseType: 'stream' },
  );
  const reader = data.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  let buffer = '';
  let failure = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';
    for (const event of events) {
      if (!event.startsWith('data: ')) continue;
      const payload = JSON.parse(event.slice(6)) as { token?: string; error?: string; done?: boolean };
      if (payload.token) onToken(payload.token);
      if (payload.error) failure = payload.error;
      if (payload.done) {
        if (failure) throw new Error(failure);
        return;
      }
    }
  }
  throw new Error('The reply was interrupted.');
}
