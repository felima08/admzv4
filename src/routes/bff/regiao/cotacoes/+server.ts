import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers   = buildHeaders(cookies);
    const regiao_id = url.searchParams.get('regiao_id') || '';
    const not_assoc = url.searchParams.get('not_assoc') || '0';
    const endpoint  = not_assoc === '1'
        ? `${API_BASE}/Regiao/${regiao_id}/modalidades-nao-associadas`
        : `${API_BASE}/Regiao/${regiao_id}/modalidades-associadas`;

    const ctrl    = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 8000);
    try {
        const res  = await fetch(endpoint, { headers, signal: ctrl.signal });
        const data = await res.json();
        const result = data.data || [];
        return json(result);
    } catch (err: any) {
        const isTimeout = err?.name === 'AbortError';
        console.warn('[BFF cotacoes GET]', isTimeout ? 'timeout' : 'erro', endpoint, err?.message ?? '');
        return json([]);
    } finally {
        clearTimeout(timeout);
    }
};

export const POST: RequestHandler = async ({ request, url, cookies }) => {
    const headers    = buildHeaders(cookies);
    const action     = url.searchParams.get('action') || 'save';
    const regiao_id  = url.searchParams.get('regiao_id') || '';
    const body       = await request.json();

    try {
        if (action === 'delete') {
            const modalidade_id = body.modalidade_id;
            const res  = await fetch(`${API_BASE}/Regiao/${regiao_id}/remover-modalidade/${modalidade_id}`, {
                method: 'PATCH',
                headers
            });
            const text    = await res.text();
            const success = res.ok || text.includes('"success":true') || text.includes('"success": true');
            return json({ success });
        } else {
            const endpoint = `${API_BASE}/Regiao/${regiao_id}/adicionar-modalidades`;
            const phpBody  = JSON.stringify({ data: body });
            const res  = await fetch(endpoint, { method: 'PATCH', headers, body: phpBody });
            const text = await res.text();
            try { return json(JSON.parse(text)); } catch { return json({ success: res.ok }); }
        }
    } catch (err) {
        console.error('[BFF cotacoes] Exceção →', err);
        return json({ success: false, message: 'Falha de conexão.' });
    }
};
