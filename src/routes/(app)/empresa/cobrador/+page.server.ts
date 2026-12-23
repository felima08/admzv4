import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiListPaged, apiList, apiSave, apiDelete, getPaging } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies, url }) => {
    const {page,limit,offset} = getPaging(url);

    const nome = url.searchParams.get('nome') || '';
    const regiao = url.searchParams.get('regiao_id') || '';

    let filterParam = '';

    if (nome) filterParam += `&nome=${encodeURIComponent(nome)}`;
    if (regiao) filterParam += `&regiao_id=${encodeURIComponent(regiao)}`;

    const [{ data: cobradores, total }, regioes, contas] = await Promise.all([
        apiListPaged(
            cookies,
            `Cobrador/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${filterParam}`
        ),
        apiList(
            cookies,
            'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'
        ),
        apiList(
            cookies,
            'Contas/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'
        )
    ]);

    return {
        cobradores,
        total,
        page,
        limit,
        filtro: {
            nome,
            regiao_id: regiao
        },
        regioes,
        contas
    };
};

export const actions: Actions = {
    save: async ({ request, cookies }) => {
        const fd = await request.formData();
        const raw = fd.get('data');

        if (!raw) {
            return fail(400, { message: 'Dados inválidos.' });
        }

        try {
            const payload = JSON.parse(raw as string);

            if (payload.comissao !== undefined && payload.comissao !== '') {
                payload.comissao = Number(payload.comissao) * 100;
            }

            if (!payload.conta_id) payload.conta_id = null;
            if (!payload.regiao_id) payload.regiao_id = null;
            if (!payload.horario_limite) payload.horario_limite = null;

            return apiSave(
                cookies,
                'Cobrador',
                'cobrador_id',
                payload,
                'um cobrador'
                
            );
        } catch {
            return fail(400, {
                message: 'Dados inválidos.'
            });
        }
    },

    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');

        if (!raw) {
            return fail(400, { message: 'ID inválido.' });
        }

        try {
            const { cobrador_id } = JSON.parse(raw as string);

            if (!cobrador_id || Number(cobrador_id) <= 0) {
                return fail(400, {
                    message: 'ID de cobrador inválido.'
                });
            }

            return apiDelete(
                cookies,
                'Cobrador',
                cobrador_id,
                'um cobrador'
            );
        } catch {
            return fail(400, {
                message: 'ID inválido.'
            });
        }
    }
};