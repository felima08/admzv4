import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

export const POST: RequestHandler = async ({ cookies }) => {
    const headers = buildHeaders(cookies);
    try {
        const res = await fetch(`${API_BASE}/Software/getTutorial`, {
            method: 'POST',
            headers
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        return new Response(buffer, {
            headers: {
                'Content-Type':        'application/pdf',
                'Content-Disposition': 'attachment; filename="INSTRUCOES_DE_USO.pdf"'
            }
        });
    } catch (e) {
        console.error('[Software/tutorial] error:', e);
        throw error(500, 'Falha ao baixar o tutorial.');
    }
};
