import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

const EQUIP_DISPLAY_FIELDS = ['iccid', 'iccid_2', 'operadora_1', 'operadora_2', 'modelo', 'nome_vendedor', 'vendedor_id'];

export const load: PageServerLoad = async ({ cookies }) => {
    const [equipamentos, modelos, simcards] = await Promise.all([
        apiList(cookies, 'Equipamento/grid-list?page=1&offset=0&limit=999&order=terminal_id%20asc'),
        apiList(cookies, 'Modelo/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),
        apiList(cookies, 'Simcard/grid-list?page=1&offset=0&limit=9999'),
    ]);
    return { equipamentos, modelos, simcards };
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Equipamento', 'terminal_id', JSON.parse(raw as string), 'um equipamento', EQUIP_DISPLAY_FIELDS);
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { terminal_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Equipamento', terminal_id, 'um equipamento');
    }
};
