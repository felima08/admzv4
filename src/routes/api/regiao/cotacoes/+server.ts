import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { API_BASE, buildHeaders } from '$lib/server/api';

const ACESSO_ID   = 1060;

export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers   = buildHeaders(cookies);
    const regiao_id = url.searchParams.get('regiao_id') || '';
    const not_assoc = url.searchParams.get('not_assoc') || '0';
    try {
        // not_assoc=1 → todas as modalidades (frontend filtra as já associadas)
        // not_assoc=0 → cotações existentes da região (RegiaoModalidade)
        const apiUrl = not_assoc === '1'
            ? `${API_BASE}/Modalidade/grid-list?page=1&offset=0&limit=999&order=descricao%20asc`
            : `${API_BASE}/RegiaoModalidade/grid-list?page=1&offset=0&limit=999&order=descricao%20asc&regiao_id=${regiao_id}`;
        const res  = await fetch(apiUrl, { headers });
        const data = await res.json();
        return json(data.data || []);
    } catch (e) {
        return json([]);
    }
};

export const POST: RequestHandler = async ({ request, url, cookies }) => {
    const headers = buildHeaders(cookies);
    const action   = url.searchParams.get('action') || 'save';
    const body     = await request.json();
    const endpoint = action === 'delete' ? 'RegiaoModalidade/delete' : 'RegiaoModalidade/create';
    try {
        const res = await fetch(`${API_BASE}/${endpoint}`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ acesso_id: ACESSO_ID, action, data: body })
        });
        return json(await res.json());
    } catch (e) {
        return json({ success: false, message: 'Falha de conexão.' });
    }
};
