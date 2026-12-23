// Server-side map: session_id (JWT) → cookie_value da API Java.
// Usa globalThis para sobreviver ao HMR do Vite sem perder o estado.
const KEY = Symbol.for('admzv4_java_session_store');
const g = globalThis as any;
if (!g[KEY]) g[KEY] = new Map<string, string>();
const store: Map<string, string> = g[KEY];

export function setSession(sessionId: string, cookieValue: string): void {
    if (sessionId && cookieValue) store.set(sessionId, cookieValue);
}

export function getSession(sessionId: string): string {
    return store.get(sessionId) ?? '';
}

export function deleteSession(sessionId: string): void {
    store.delete(sessionId);
}
