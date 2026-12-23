import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { API_BASE, buildHeaders, apiList } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    modalidades: await apiList(cookies, 'Modalidade/grid-list?page=1&offset=0&limit=999&order=modalidade_id%20asc')
});

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const fd  = await request.formData();
        const raw = fd.get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        try {
            const res = await fetch(`${API_BASE}/Modalidade/create`, {
                method: 'POST',
                headers: buildHeaders(cookies),
                body: JSON.stringify({ acesso_id: 1040, action: 'save', data: [JSON.parse(raw as string)] })
            });
            return res.json();
        } catch {
            return fail(500, { message: 'Falha de conexão.' });
        }
    }
};
