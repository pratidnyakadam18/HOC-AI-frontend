import apiClient from './apiClient.js';

const chatPath = (chatId) => `/chats/${encodeURIComponent(chatId)}`;

export async function listChats() {
  const { data } = await apiClient.get('/chats');
  return data.chats;
}

export async function createChat() {
  const { data } = await apiClient.post('/chats');
  return data.chat;
}

export async function getChat(chatId) {
  const { data } = await apiClient.get(chatPath(chatId));
  return data.chat;
}

export async function renameChat(chatId, title) {
  const { data } = await apiClient.patch(chatPath(chatId), { title });
  return data.chat;
}

export async function deleteChat(chatId) {
  await apiClient.delete(chatPath(chatId));
}

export function streamMessage(chatId, message, { signal, onToken, onDone, regenerate = false }) {
  const baseURL = apiClient.defaults.baseURL.replace(/\/$/, '');
  const endpoint = regenerate
    ? `${chatPath(chatId)}/regenerate`
    : `${chatPath(chatId)}/messages/stream`;
  const url = `${baseURL}${endpoint}`;

  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: regenerate ? undefined : JSON.stringify({ message }),
    signal,
  }).then(async (response) => {
    if (!response.ok) {
      let detail;
      try {
        detail = await response.json();
      } catch {
        detail = null;
      }
      const error = new Error(detail?.message || `Request failed (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    if (!response.body) throw new Error('This browser could not read the response stream.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalMessage;

    const dispatch = (frame) => {
      let eventName = 'message';
      const dataLines = [];
      for (const line of frame.split(/\r?\n/)) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
      }
      if (dataLines.length === 0) return;
      const rawData = dataLines.join('\n');
      let data = rawData;
      try {
        data = JSON.parse(rawData);
      } catch {
        // Plain-text token data is permitted by the documented stream contract.
      }

      if (eventName === 'token' || eventName === 'chunk') {
        const text = typeof data === 'string' ? data : data.text;
        if (typeof text === 'string') onToken(text);
      } else if (eventName === 'done') {
        finalMessage = data?.message;
        onDone?.(finalMessage);
      } else if (eventName === 'error') {
        const error = new Error(data?.message || 'The response stream returned an error.');
        error.streamError = true;
        throw error;
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() || '';
      for (const frame of frames) dispatch(frame);
      if (done) break;
    }
    if (buffer.trim()) dispatch(buffer);
    return finalMessage;
  });
}
