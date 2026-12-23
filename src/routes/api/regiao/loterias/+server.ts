import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers   = buildHeaders(cookies);
    const regiao_id = url.searchParams.get('regiao_id') || '';
    const not_assoc = url.searchParams.get('not_assoc') || '0';
    try {
        const endpoint = not_assoc === '1'
            ? `${API_BASE}/Regiao/${regiao_id}/loterias-nao-associadas`
            : `${API_BASE}/Regiao/${regiao_id}/loterias-associadas`;
        const res  = await fetch(endpoint, { headers });
        const data = await res.json();
        return json(data.data || []);
    } catch {
        return json([]);
    }
};

export const POST: RequestHandler = async ({ request, url, cookies }) => {
    const headers   = buildHeaders(cookies);
    const action    = url.searchParams.get('action') || 'save';
    const regiao_id = url.searchParams.get('regiao_id') || '';
    const body      = await request.json();

    try {
        if (action === 'delete') {
            const loteria_id = body.loteria_id;
            const res  = await fetch(`${API_BASE}/Regiao/${regiao_id}/remover-loteria/${loteria_id}`, {
                method: 'PATCH',
                headers
            });
            const text    = await res.text();
            // Backend returns 500 due to logging bug but operation itself succeeds.
            // Response body may be two concatenated JSON objects — check for success flag.
            const success = text.includes('"success": true') || text.includes('"success":true');
            return json({ success });
        } else {
            // body is an array of loteria_id numbers: [1, 2, 3]
            const res = await fetch(`${API_BASE}/Regiao/${regiao_id}/adicionar-loterias`, {
                method:  'PATCH',
                headers,
                body:    JSON.stringify({ data: body })
            });
            return json(await res.json());
        }
    } catch {
        return json({ success: false, message: 'Falha de conexão.' });
    }
};
