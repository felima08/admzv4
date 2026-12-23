import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
    const [loterias, tiposAposta] = await Promise.all ([apiList(cookies, 'Loterias/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),

        apiList(
            cookies,
            'TipoAposta/combo-list'
        )
    ]);

    return { loterias, tiposAposta};
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Loterias', 'loteria_id', JSON.parse(raw as string), 'uma loteria');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { loteria_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Loterias', loteria_id, 'uma loteria');
    }
};
