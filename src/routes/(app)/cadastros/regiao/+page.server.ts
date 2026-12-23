import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    regioes: await apiList(cookies, 'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
});

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Regiao', 'regiao_id', JSON.parse(raw as string), 'uma região');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { regiao_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Regiao', regiao_id, 'uma região');
    }
};
