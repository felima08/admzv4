import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

export const POST: RequestHandler = async ({ request, cookies }) => {
    const headers = buildHeaders(cookies);
    try {
        const row = await request.json();
        const res = await fetch(`${API_BASE}/Software/getApp`, {
            method: 'POST',
            headers,
            body: JSON.stringify(row)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        const filename = row.app ?? 'software.zip';
        return new Response(buffer, {
            headers: {
                'Content-Type':        'application/zip',
                'Content-Disposition': `attachment; filename="${filename}"`
            }
        });
    } catch (e) {
        console.error('[Software/app] error:', e);
        throw error(500, 'Falha ao baixar o software.');
    }
};
