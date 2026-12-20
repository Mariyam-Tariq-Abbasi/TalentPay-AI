import { DEFAULT_WEBHOOK_URL, STORAGE_KEYS } from '../constants';
import type { ChatMessage, ToolExecutionLog } from '../types';

export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4-like UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function loadOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
    if (existing && existing.trim().length > 8) {
      return existing.trim();
    }
    const fresh = generateSessionId();
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, fresh);
    return fresh;
  } catch {
    return generateSessionId();
  }
}

export function saveSessionId(sessionId: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadWebhookUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.WEBHOOK_URL);
    if (saved && isValidWebhookUrl(saved)) {
      return saved.trim();
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_WEBHOOK_URL;
}

export function saveWebhookUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WEBHOOK_URL, url.trim());
  } catch {
    // Ignore storage errors
  }
}

export function isValidWebhookUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function loadMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMessages(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages.slice(-80)));
  } catch {
    // Ignore storage errors
  }
}

export function clearMessages(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.MESSAGES);
  } catch {
    // Ignore storage errors
  }
}

export function loadToolLogs(): ToolExecutionLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TOOL_LOGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToolLogs(logs: ToolExecutionLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TOOL_LOGS, JSON.stringify(logs.slice(0, 40)));
  } catch {
    // Ignore storage errors
  }
}

export function clearToolLogs(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.TOOL_LOGS);
  } catch {
    // Ignore storage errors
  }
}

function extractTextFromValue(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    for (const item of value) {
      const extracted = extractTextFromValue(item);
      if (extracted) return extracted;
    }
    return null;
  }

  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const preferredKeys = ['output', 'text', 'message', 'response', 'reply', 'answer', 'content', 'data'];
    for (const key of preferredKeys) {
      if (key in obj) {
        const extracted = extractTextFromValue(obj[key]);
        if (extracted) return extracted;
      }
    }
    // Check nested json field (common in raw n8n item objects)
    if ('json' in obj) {
      const extracted = extractTextFromValue(obj.json);
      if (extracted) return extracted;
    }
  }

  return null;
}

export function parseN8nResponse(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('The n8n webhook returned an empty response body.');
  }

  try {
    const data = JSON.parse(trimmed);
    const extracted = extractTextFromValue(data);
    if (extracted) return extracted;
    return '```json\n' + JSON.stringify(data, null, 2) + '\n```';
  } catch {
    // Response is plain text or markdown string
    return trimmed;
  }
}

export interface WebhookResult {
  reply: string;
  durationMs: number;
}

export async function sendToWebhook(
  webhookUrl: string,
  chatInput: string,
  sessionId: string,
  signal?: AbortSignal
): Promise<WebhookResult> {
  if (!isValidWebhookUrl(webhookUrl)) {
    throw new Error('Invalid webhook URL. Please configure a valid http:// or https:// endpoint in Settings.');
  }

  const start = performance.now();
  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 120000);

  const onExternalAbort = () => timeoutController.abort();
  if (signal) {
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chatInput,
        sessionId,
      }),
      signal: timeoutController.signal,
    });

    const rawText = await response.text();
    const durationMs = Math.round(performance.now() - start);

    if (!response.ok) {
      let detail = `Webhook responded with HTTP ${response.status} ${response.statusText || ''}`.trim();
      if (rawText) {
        try {
          const errJson = JSON.parse(rawText);
          const msg = extractTextFromValue(errJson);
          if (msg) detail += ` — ${msg}`;
        } catch {
          const snippet = rawText.slice(0, 180);
          detail += ` — ${snippet}`;
        }
      }
      throw new Error(detail);
    }

    const reply = parseN8nResponse(rawText);
    return { reply, durationMs };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request timed out after 120s or was cancelled. Please retry.');
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Network or CORS error reaching ${webhookUrl}. Verify the n8n workflow is active, accepts POST requests, and allows CORS from this origin.`
      );
    }
    throw err instanceof Error ? err : new Error('Unexpected error communicating with the n8n webhook.');
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export function formatTimeShort(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function formatPKR(value: number): string {
  if (!Number.isFinite(value)) return 'PKR 0';
  return `PKR ${Math.round(value).toLocaleString('en-PK')}`;
}
