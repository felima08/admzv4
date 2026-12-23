import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_BASE, buildHeaders } from '$lib/server/api';

function getUidFromCookies(cookies: any): number | null {
    try {
        const token = cookies.get('session_id') || '';
        if (!token || token === 'logado') return null;
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const b64     = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded  = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
        const payload = JSON.parse(atob(padded));
        return payload?.uid ? Number(payload.uid) : null;
    } catch {
        return null;
    }
}

async function fetchPermissoes(userId: number | string, headers: Record<string, string>): Promise<any[]> {
    try {
        const res  = await fetch(`${API_BASE}/Usuario/${userId}/ler-permissoes-usuario`, { headers });
        let   text = await res.text();
        console.log(`[Permissoes] uid ${userId} → HTTP ${res.status} | bytes: ${text.length} | início: ${text.slice(0, 40)}`);
        if (!res.ok || !text || !text.trim()) return [];

        const jsonStart = text.indexOf('{');
        if (jsonStart < 0) return [];
        if (jsonStart > 0) text = text.slice(jsonStart);

        const parsed = JSON.parse(text);
        return parsed.data || [];
    } catch (e) {
        console.error(`[Permissoes] erro uid ${userId}:`, e);
        return [];
    }
}


export const GET: RequestHandler = async ({ url, cookies }) => {
    const usuario_id = url.searchParams.get('usuario_id');
    console.log('[Permissoes GET] usuario_id:', usuario_id);

    if (!usuario_id) return json({ success: false, data: [] }, { status: 400 });

    const headers  = buildHeaders(cookies);
    const adminId  = getUidFromCookies(cookies);
    const targetId = Number(usuario_id);

    console.log('[Permissoes GET] adminId:', adminId, '| targetId:', targetId);

    const [fullItems, userItems] = await Promise.all([
        adminId && adminId !== targetId
            ? fetchPermissoes(adminId, headers)
            : Promise.resolve([]),
        fetchPermissoes(targetId, headers)
    ]);

    const treeBase = fullItems.length > 0 ? fullItems : userItems;

    console.log('[Permissoes GET] treeBase:', treeBase.length, '| userItems:', userItems.length);

    if (treeBase.length === 0) {
        return json({ success: true, data: [] });
    }

    const userPermsMap = new Map<number, string>();
    for (const item of userItems) {
        if (item.permissions) userPermsMap.set(Number(item.acesso_id), item.permissions);
    }

    const merged = treeBase.map((item: any) => ({
        acesso_id:   item.acesso_id,
        descricao:   item.descricao,
        tipo:        item.tipo,
        parent_id:   item.parent_id,
        permissions: userPermsMap.get(Number(item.acesso_id)) ?? null
    }));

    return json({ success: true, data: merged });
};

export const PATCH: RequestHandler = async ({ url, request, cookies }) => {
    const usuario_id = url.searchParams.get('usuario_id');
    if (!usuario_id) return json({ success: false }, { status: 400 });
    try {
        const body = await request.json();
        console.log('[Permissoes PATCH] usuario_id:', usuario_id, '| itens:', body.length);
        const res  = await fetch(`${API_BASE}/Usuario/${usuario_id}/salvar-permissoes-usuario`, {
            method:  'PATCH',
            headers: buildHeaders(cookies, 'application/json'),
            body:    JSON.stringify(body)
        });
        let text = await res.text();
        console.log('[Permissoes PATCH] HTTP', res.status, '| body:', text.slice(0, 150));
        if (!text || !text.trim()) return json({ success: true });
        
        const jsonStart = text.indexOf('{');
        if (jsonStart < 0) return json({ success: true });
        if (jsonStart > 0) text = text.slice(jsonStart);
        return json(JSON.parse(text));
    } catch (e) {
        console.error('[Permissoes PATCH] erro:', e);
        return json({ success: false }, { status: 500 });
    }
};
