import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    fabricantes: await apiList(cookies, 'Fabricante/grid-list?page=1&offset=0&limit=999&order=nome_fabricante%20asc')
});

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Fabricante', 'pos_fabricante_id', JSON.parse(raw as string), 'um fabricante');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { pos_fabricante_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Fabricante', pos_fabricante_id, 'um fabricante');
    }
};
