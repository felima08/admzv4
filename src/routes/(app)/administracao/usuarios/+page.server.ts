import { fail } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { createHash } from 'node:crypto';
import { API_BASE, apiList, buildHeaders } from '$lib/server/api';

const md5 = (str: string) => createHash('md5').update(str).digest('hex');

const ROLE_TO_LETTER: Record<string, string> = {
    ROLE_ADMIN:        'A',
    ROLE_MANAGER:      'G',
    ROLE_COLLECTOR:    'C',
    ROLE_OPERATOR:     'O',
    ROLE_ADMIN_MASTER: 'A'
};

const LETTER_TO_ROLE: Record<string, string> = {
    A: 'ROLE_ADMIN',
    G: 'ROLE_MANAGER',
    C: 'ROLE_COLLECTOR',
    O: 'ROLE_OPERATOR'
};

export const load: PageServerLoad = async ({ cookies, url }) => {
    const fUsuario    = url.searchParams.get('usuario')     || '';
    const fPerfil     = url.searchParams.get('perfil')      || '';
    const fGerenteId  = url.searchParams.get('gerente_id')  || '';
    const fCobradorId = url.searchParams.get('cobrador_id') || '';
    const fDisabled   = url.searchParams.get('disabled')    || '';

    let usuarioPath = `Usuario/grid-list?page=1&offset=0&limit=9999&order=nome%20asc`;
    if (fUsuario) usuarioPath += `&usuario=${encodeURIComponent(fUsuario)}`;

    const [rawUsuarios, gerenteList, cobradorList] = await Promise.all([
        apiList(cookies, usuarioPath),
        apiList(cookies, 'Gerente/grid-list?page=1&offset=0&limit=999&order=nome%20asc'),
        apiList(cookies, 'Cobrador/grid-list?page=1&offset=0&limit=999&order=nome%20asc')
    ]);

    const usuarios = rawUsuarios.map((u: any) => ({
        ...u,
        perfil: u.perfil || ROLE_TO_LETTER[u.profile] || u.profile || 'O'
    }));

    return {
        usuarios,
        total: usuarios.length,
        gerenteList,
        cobradorList,
        filtro: { usuario: fUsuario, perfil: fPerfil, gerente_id: fGerenteId, cobrador_id: fCobradorId, disabled: fDisabled }
    };
};

export const actions = {

    saveUsuario: async ({ request, cookies }) => {
        const formData = await request.formData();
        const raw = JSON.parse(formData.get('dados') as string);

        const isNew = !raw.usuario_id;
        const body: Record<string, any> = {
            nome:        raw.nome,
            usuario:     raw.usuario,
            perfil:      raw.perfil,
            profile:     LETTER_TO_ROLE[raw.perfil] ?? 'ROLE_OPERATOR',
            disabled:    raw.disabled,
            gerente_id:  raw.gerente_id  ?? null,
            cobrador_id: raw.cobrador_id ?? null
        };
        if (!isNew) body.usuario_id = raw.usuario_id;
        if (raw.senha) body.senha = md5(raw.senha);

        const method   = isNew ? 'POST' : 'PUT';
        const endpoint = isNew ? `${API_BASE}/Usuario` : `${API_BASE}/Usuario/${raw.usuario_id}`;

        try {
            const res  = await fetch(endpoint, { method, headers: buildHeaders(cookies), body: JSON.stringify(body) });
            const text = await res.text();
            if (!res.ok) {
                let msg = text;
                try { msg = JSON.parse(text)?.message ?? text; } catch { /* ignora */ }
                return fail(400, { message: msg });
            }
            return { ok: true };
        } catch {
            return fail(500, { message: 'Falha de conexão com o servidor.' });
        }
    },

    deleteUsuario: async ({ request, cookies }) => {
        const formData = await request.formData();
        const id = formData.get('id') as string;
        try {
            const res = await fetch(`${API_BASE}/Usuario/${id}`, { method: 'DELETE', headers: buildHeaders(cookies, null) });
            return { ok: res.ok };
        } catch {
            return { ok: false };
        }
    }
};
