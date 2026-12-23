import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    operadoras: await apiList(cookies, 'Operadora/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
});

export const actions: Actions = {
    saveRecord: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Operadora', 'operadora_id', JSON.parse(raw as string), 'uma operadora');
    },
    delete: async ({ request, cookies }) => {
        const operadora_id = (await request.formData()).get('operadora_id');
        if (!operadora_id) return fail(400, { message: 'ID não informado.' });
        return apiDelete(cookies, 'Operadora', operadora_id as string, 'uma operadora');
    }
};
