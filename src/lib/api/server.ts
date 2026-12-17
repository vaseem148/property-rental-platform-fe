// Fetch helpers for Server Components: they call the API directly, not through the rewrite.
import { SERVER_API_URL } from '../config';

export async function serverFetch<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const res = await fetch(`${SERVER_API_URL}/api${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init.headers },
  });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** For optional page sections: an unreachable API renders an empty section instead of an error. */
export async function serverFetchOr<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  try {
    return (await serverFetch<T>(path, init)) ?? fallback;
  } catch {
    return fallback;
  }
}
