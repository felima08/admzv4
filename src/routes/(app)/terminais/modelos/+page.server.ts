import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
    const [modelos, fabricantes] = await Promise.all([
        apiList(cookies, 'Modelo/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),
        apiList(cookies, 'Fabricante/grid-list?page=1&offset=0&limit=999&order=nome_fabricante%20asc'),
    ]);
    return { modelos, fabricantes };
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Modelo', 'pos_modelo_id', JSON.parse(raw as string), 'um modelo de terminal', ['nome_fabricante']);
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { pos_modelo_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Modelo', pos_modelo_id, 'um modelo de terminal');
    }
};
