import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

export const GET: RequestHandler = async ({ cookies }) => {
    const headers = buildHeaders(cookies);
    const ctrl    = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 8000);
    try {
        const res  = await fetch(`${API_BASE}/Modalidade/grid-list?page=1&offset=0&limit=999&order=descricao%20asc`, { headers, signal: ctrl.signal });
        const data = await res.json();
        return json(data.data || []);
    } catch {
        return json([]);
    } finally {
        clearTimeout(timeout);
    }
};
