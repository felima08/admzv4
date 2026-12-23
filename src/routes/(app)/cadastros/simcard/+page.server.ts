import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
    const [simcards, operadoras] = await Promise.all([
        apiList(cookies, 'Simcard/grid-list?page=1&offset=0&limit=999&order=simcard_id%20asc'),
        apiList(cookies, 'Operadora/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),
    ]);
    return { simcards, operadoras };
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Simcard', 'simcard_id', JSON.parse(raw as string), 'um SimCard');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { simcard_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Simcard', simcard_id, 'um SimCard');
    }
};
