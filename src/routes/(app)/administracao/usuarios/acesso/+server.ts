import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { API_PHP, getPhpCredentials, buildHeaders, fixEncoding } from '$lib/server/phpApi';

// GET — carrega árvore de permissões + acessos atuais do usuário
export const GET: RequestHandler = async ({ url }) => {
    const usuario_id = url.searchParams.get('usuario_id') || '';
    const usuario    = url.searchParams.get('usuario')    || '{}';

    let creds: { token: string; cv: string; userId: string };
    try {
        creds = await getPhpCredentials();
    } catch (e: any) {
        console.error('[Acesso] PHP auth error:', e.message);
        return json({ tree: [], userAccess: [], acessoOpts: [], error: e.message });
    }

    const h = buildHeaders(creds.token, creds.cv, creds.userId);

    // Busca o usuário completo no PHP para obter o campo `cookie` necessário para getAllowedMenuOpts
    let usuarioPhp = JSON.parse(usuario);
    try {
        const filter       = encodeURIComponent(JSON.stringify({ usuario_id: Number(usuario_id) }));
        const options      = encodeURIComponent(JSON.stringify({ page: '0', offset: '0', limit: '1' }));
        const phpUserRes   = await fetch(`${API_PHP}/Usuario/read?options=${options}&filter=${filter}`, { headers: h });
        if (phpUserRes.ok) {
            const phpUserData = await phpUserRes.json();
            const phpUser     = phpUserData?.data?.[0];
            if (phpUser) {
                usuarioPhp = phpUser;
                console.log('[Acesso] PHP user encontrado | cookie:', !!phpUser.cookie);
            }
        }
    } catch (e) { console.warn('[Acesso] falha ao buscar usuário PHP:', e); }

    const [treeRes, acessoOptsRes, accessRes] = await Promise.allSettled([
        fetch(`${API_PHP}/UsuarioAcesso/getAllowedMenuOpts?usuario=${encodeURIComponent(JSON.stringify(usuarioPhp))}`, { headers: h }),
        fetch(`${API_PHP}/Acesso/fetchAll?foruser=false`, { headers: h }),
        fetch(`${API_PHP}/UsuarioAcesso/read?usuario_id=${usuario_id}`, { headers: h })
    ]);

    let tree: any[]       = [];
    let userAccess: any[] = [];
    let acessoOpts: any[] = [];

    if (treeRes.status === 'fulfilled' && treeRes.value.ok) {
        try {
            const d     = JSON.parse(await treeRes.value.text());
            const items = d.data || (Array.isArray(d) ? d : []);
            items.forEach((item: any) => { if (item.name) item.name = fixEncoding(item.name); });
            const parents = items.filter((a: any) => a.parent_id == 0);
            parents.forEach((m: any) => { m.submenu = items.filter((a: any) => a.parent_id == m.acesso_id); });
            tree = parents;
            console.log('[Acesso tree] ok | grupos:', tree.length);
        } catch (e) { console.error('[Acesso tree] parse error:', e); }
    } else {
        console.log('[Acesso tree] falhou:', treeRes.status === 'fulfilled' ? treeRes.value.status : 'network error');
    }

    if (acessoOptsRes.status === 'fulfilled' && acessoOptsRes.value.ok) {
        try {
            const d = JSON.parse(await acessoOptsRes.value.text());
            acessoOpts = d.data || (Array.isArray(d) ? d : []);
            console.log('[Acesso opts] ok | count:', acessoOpts.length);
        } catch (e) { console.error('[Acesso opts] parse error:', e); }
    }

    if (accessRes.status === 'fulfilled' && accessRes.value.ok) {
        try {
            const d = JSON.parse(await accessRes.value.text());
            userAccess = d.data || (Array.isArray(d) ? d : []);
            console.log('[Acesso user] ok | acessos:', userAccess.length);
        } catch (e) { console.error('[Acesso user] parse error:', e); }
    }

    return json({ tree, userAccess, acessoOpts });
};

// POST — salva permissões do usuário
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    let creds: { token: string; cv: string; userId: string };
    try {
        creds = await getPhpCredentials();
    } catch (e: any) {
        return json({ success: false, message: e.message }, { status: 500 });
    }

    console.log('[Acesso save] payload:', JSON.stringify(body));

    try {
        const res  = await fetch(`${API_PHP}/UsuarioAcesso/create`, {
            method:  'POST',
            headers: buildHeaders(creds.token, creds.cv, creds.userId, 'application/json'),
            body:    JSON.stringify(body)
        });
        const text = await res.text();
        console.log('[Acesso save] status:', res.status, '| body:', text);
        try { return json(JSON.parse(text)); } catch { return json({ success: res.ok, message: text }); }
    } catch (e: any) {
        console.error('[Acesso save] erro:', e);
        return json({ success: false, message: e.message }, { status: 500 });
    }
};
