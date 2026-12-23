import dns from 'node:dns';
import { fail } from '@sveltejs/kit';


dns.setDefaultResultOrder('ipv4first');
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export const API_BASE = 'https://admzdevel.bicbr.net:10802';

const CUSTOMER_ID = '000';

type Cookies = { get: (name: string) => string | undefined };

export function buildHeaders(
    cookies: Cookies,
    contentType: string | null = 'application/json'
): Record<string, string> {
    const h: Record<string, string> = {
        'Customer-Id': CUSTOMER_ID,
        'X-Requested-With': 'XMLHttpRequest',
        'Cookie': `cookie_value=${cookies.get('cookie_value') || ''}`,
        'Authorization': `Bearer ${cookies.get('session_id') || ''}`
    };
    if (contentType) h['Content-Type'] = contentType;
    return h;
}

export async function apiList(cookies: Cookies, path: string): Promise<any[]> {
    try {
        const res = await fetch(`${API_BASE}/${path}`, { headers: buildHeaders(cookies, null) });
        const json = await res.json();
        return json.data || [];
    } catch {
        return [];
    }
}

export async function apiListPaged(cookies: Cookies, path: string): Promise<{ data: any[]; total: number }> {
    try {
        const res = await fetch(`${API_BASE}/${path}`, { headers: buildHeaders(cookies, null) });
        const json = await res.json();
        return { data: json.data || [], total: json.total || 0 };
    } catch {
        return { data: [], total: 0 };
    }
}


export async function apiSave(
    cookies: Cookies,
    entity: string,
    idKey: string,
    payload: Record<string, any>,
    permLabel: string,
    extraOmit: string[] = []
): Promise<any> {
    try {
        const isUpdate = !!payload[idKey];
        const url = isUpdate ? `${API_BASE}/${entity}/${payload[idKey]}` : `${API_BASE}/${entity}`;
        const method = isUpdate ? 'PUT' : 'POST';
        const omit = new Set([idKey, ...extraOmit]);
        const body = JSON.stringify(Object.fromEntries(Object.entries(payload).filter(([k]) => !omit.has(k))));
        const res = await fetch(url, { method, headers: buildHeaders(cookies), body });
        if (res.status === 401 || res.status === 403)
            return fail(403, { message: `Você não tem permissão para criar ou editar ${permLabel}.` });
        const text = await res.text();
        return JSON.parse(text);
    } catch {
        return fail(500, { message: 'Falha de conexão.' });
    }
}

export async function apiDelete(
    cookies: Cookies,
    entity: string,
    id: string | number,
    permLabel: string
): Promise<any> {
    try {
        const res = await fetch(`${API_BASE}/${entity}/${id}`, { method: 'DELETE', headers: buildHeaders(cookies) });
        if (res.status === 401 || res.status === 403)
            return fail(403, { message: `Você não tem permissão para excluir ${permLabel}.` });
        const text = await res.text();
        return JSON.parse(text);
    } catch {
        return fail(500, { message: 'Falha de conexão.' });
    }
}


export async function apiPatch(
    cookies: Cookies,
    path: string,
    payload?: Record<string, any>
): Promise<any> {
    try {
        const res = await fetch(`${API_BASE}/${path}`, {
            method: 'PATCH',
            headers: buildHeaders(cookies),
            ...(payload ? { body: JSON.stringify(payload) } : {})
        });

        const text = await res.text();

        console.log('API PATCH:', {
            url: `${API_BASE}/${path}`,
            status: res.status,
            response: text
        });

        let result: any = {};

        try {
            result = text ? JSON.parse(text) : {};
        } catch {
            result = { message: text };
        }

        if (!res.ok) {
            return fail(res.status, {
                message: result.message || 'Erro na API.',
                details: result
            });
        }

        return result;
    } catch (error) {
        console.error('ERRO API PATCH:', error);
        return fail(500, { message: 'Falha de conexão.' });
    }
}

export function getPaging(url: URL) {

    const page = Math.max(1, Number(url.searchParams.get('page') || '1'));

    const limit = Number(url.searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    return { page, limit, offset };

}

export function getFilters(url: URL, keys: string[]) {
    let query = ""

    for (const key of keys) {
        const value = url.searchParams.get(key) || '';;
        if (value) query += `&${key}=${encodeURIComponent(value)}`;
    }
    return query;


}
