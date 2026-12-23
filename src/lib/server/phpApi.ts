import { PHP_SERVICE_USR, PHP_SERVICE_PWD } from '$env/static/private';
import dns from 'node:dns';

dns.setDefaultResultOrder('ipv4first');
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export const API_PHP = 'https://admz.bicbr.net/php';

let phpCache: { token: string; cv: string; userId: string; expiresAt: number } | null = null;

export async function getPhpCredentials(): Promise<{ token: string; cv: string; userId: string }> {
    if (phpCache && phpCache.expiresAt > Date.now()) {
        return { token: phpCache.token, cv: phpCache.cv, userId: phpCache.userId };
    }
    const body = new URLSearchParams();
    body.append('usr', PHP_SERVICE_USR);
    body.append('pwd', PHP_SERVICE_PWD);
    const res = await fetch(`${API_PHP}/Authenticate/read`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
        body:    body.toString()
    });
    const result = JSON.parse(await res.text());
    if (!result.success) throw new Error(`PHP auth falhou: ${result.message}`);
    const setCookie = res.headers.get('set-cookie') || '';
    const cvMatch   = setCookie.match(/cookie_value=([^;,]+)/);
    const idMatch   = setCookie.match(/\bid=([^;,]+)/);
    phpCache = {
        token:     result.token || '',
        cv:        cvMatch?.[1]?.trim() || '',
        userId:    idMatch?.[1]?.trim() || '',
        expiresAt: Date.now() + 20 * 60 * 1000
    };
    return { token: phpCache.token, cv: phpCache.cv, userId: phpCache.userId };
}

export function buildHeaders(token: string, cv: string, userId: string, ct?: string): Record<string, string> {
    const h: Record<string, string> = {
        'X-Requested-With': 'XMLHttpRequest',
        'Cookie':           `id=${userId}; cookie_value=${cv}`,
        'Authorization':    `Bearer ${token}`
    };
    if (ct) h['Content-Type'] = ct;
    return h;
}

export function fixEncoding(s: string): string {
    return s
        .replace(/&oacute;/g, 'ó').replace(/&atilde;/g, 'ã').replace(/&otilde;/g, 'õ')
        .replace(/&ccedil;?/g, 'ç').replace(/&eacute;/g, 'é').replace(/&ecirc;/g, 'ê')
        .replace(/&iacute;/g, 'í').replace(/&aacute;/g, 'á').replace(/&acirc;/g, 'â');
}

export type MenuFilter = {
    allowed:      string[]; // grupos que o usuário PODE ver
    controllable: string[]; // grupos que o PHP controla (os outros sempre aparecem)
};

/**
 * Retorna quais menus do sidebar o usuário pode ver.
 *
 * Estratégia (não depende do usuário existir no PHP):
 *   1. Lê os acesso_ids do usuário via UsuarioAcesso/read
 *   2. Obtém a árvore completa via getAllowedMenuOpts da conta de serviço
 *   3. Cruza os dois para saber quais grupos de topo o usuário tem acesso
 *
 * Retorna null quando não é possível determinar (mostra tudo — fallback seguro).
 * Retorna { allowed, controllable } para filtragem no sidebar.
 */
export async function getMenuFilter(usuarioId: string): Promise<MenuFilter | null> {
    try {
        const creds = await getPhpCredentials();
        const h     = buildHeaders(creds.token, creds.cv, creds.userId);

        const accessRes = await fetch(`${API_PHP}/UsuarioAcesso/read?usuario_id=${usuarioId}`, { headers: h });
        if (!accessRes.ok) {
            console.log('[phpApi] UsuarioAcesso/read falhou:', accessRes.status);
            return null;
        }
        const accessData   = await accessRes.json();
        const userAcessoIds = new Set<number>((accessData.data || []).map((a: any) => Number(a.acesso_id)));
        console.log('[phpApi] uid', usuarioId, '| acessos salvos:', userAcessoIds.size);

        const svcFilter  = encodeURIComponent(JSON.stringify({ usuario_id: Number(creds.userId) }));
        const svcOptions = encodeURIComponent(JSON.stringify({ page: '0', offset: '0', limit: '1' }));
        const svcUserRes = await fetch(`${API_PHP}/Usuario/read?options=${svcOptions}&filter=${svcFilter}`, { headers: h });
        if (!svcUserRes.ok) return null;

        const svcUser = (await svcUserRes.json())?.data?.[0];
        if (!svcUser) return null;

        const treeRes = await fetch(
            `${API_PHP}/UsuarioAcesso/getAllowedMenuOpts?usuario=${encodeURIComponent(JSON.stringify(svcUser))}`,
            { headers: h }
        );
        if (!treeRes.ok) return null;

        const d      = await treeRes.json();
        const items: any[] = d.data || (Array.isArray(d) ? d : []);
        if (items.length === 0) return null; 

       
        const allParents = items.filter((p: any) => p.parent_id == 0);

        const allowedParentIds = new Set<number>();
        for (const item of items) {
            if (userAcessoIds.has(Number(item.acesso_id))) {
                allowedParentIds.add(item.parent_id == 0 ? Number(item.acesso_id) : Number(item.parent_id));
            }
        }

        const controllable = allParents.map((p: any) => fixEncoding(p.name));
        const allowed      = allParents
            .filter((p: any) => allowedParentIds.has(Number(p.acesso_id)))
            .map((p: any) => fixEncoding(p.name));

        console.log('[phpApi] controláveis:', controllable, '| permitidos:', allowed);
        return { allowed, controllable };
    } catch (e) {
        console.error('[phpApi] getMenuFilter erro:', e);
        return null;
    }
}
