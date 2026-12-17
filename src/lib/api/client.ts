// Browser API client. Calls same-origin /api/* (proxied to the NestJS API by next.config.ts),
// keeps the access token in memory only and refreshes it through the httpOnly cookie.
import type { ApiErrorBody, AuthSession } from './types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details: string[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type SessionListener = (session: AuthSession | null) => void;

let accessToken: string | null = null;
let refreshing: Promise<AuthSession | null> | null = null;
const listeners = new Set<SessionListener>();

export const getAccessToken = () => accessToken;

export function onSessionChange(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function applySession(session: AuthSession | null): void {
  accessToken = session?.accessToken ?? null;
  listeners.forEach((listener) => listener(session));
}

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers (parallel 401s,
 * React Strict Mode effects) share one request, because the API rotates the cookie on every
 * refresh and treats a replayed token as theft.
 */
export function refreshSession(): Promise<AuthSession | null> {
  refreshing ??= requestRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function requestRefresh(): Promise<AuthSession | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' });
    if (res.ok) {
      const session = (await res.json()) as AuthSession;
      applySession(session);
      return session;
    }
    // Another tab rotated the cookie a moment ago: the browser now holds the new one, so retry.
    const body = (await res.json().catch(() => null)) as Partial<ApiErrorBody> | null;
    if (body?.message !== 'Refresh token was just rotated') break;
  }
  applySession(null);
  return null;
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal } = options;
  const url = `/api${path}${toQueryString(query)}`;
  const isForm = body instanceof FormData;

  const send = () =>
    fetch(url, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });

  let res = await send();
  // An expired access token: refresh once and replay the request.
  if (res.status === 401 && accessToken && !path.startsWith('/auth/')) {
    if (await refreshSession()) res = await send();
  }
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

async function toApiError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => null)) as Partial<ApiErrorBody> | null;
  return new ApiError(res.status, body?.message ?? res.statusText, body?.details ?? []);
}

function toQueryString(query?: Query): string {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}
