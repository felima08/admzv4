import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiListPaged, apiList, apiSave, apiDelete,getPaging  } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies, url }) => {
     const {page,limit,offset} = getPaging(url);
     const nome   = url.searchParams.get('nome') || '';

    const [{ data: gerentes, total }, contas] = await Promise.all([
        apiListPaged(cookies, `Gerente/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${nome ? `&nome=${encodeURIComponent(nome)}` : ''}`),
        apiList(cookies, 'Contas/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
    ]);

    return { gerentes, total, page, limit, filtro: { nome }, contas };
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const fd  = await request.formData();
        const raw = fd.get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        const payload = JSON.parse(raw as string);
        if (!payload.conta_id) payload.conta_id = null;
        return apiSave(cookies, 'Gerente', 'gerente_id', payload, 'um gerente');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { gerente_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Gerente', gerente_id, 'um gerente');
    }
};
