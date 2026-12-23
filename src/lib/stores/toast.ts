import { writable } from 'svelte/store';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

type Toast = { id: number; message: string; type: ToastType };

export const toasts = writable<Toast[]>([]);

let nextId = 0;

export function showToast(message: string, type: ToastType = 'info', duration = 3500) {
    const id = nextId++;
    toasts.update(t => [...t, { id, message, type }]);
    setTimeout(() => toasts.update(t => t.filter(x => x.id !== id)), duration);
}

export function dismissToast(id: number) {
    toasts.update(t => t.filter(x => x.id !== id));
}
