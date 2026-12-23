import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { apiSave, apiListPaged, apiList, apiDelete, apiPatch, getPaging } from '$lib/server/api';


export const load: PageServerLoad = async ({ cookies, url }) => {

    const { page, limit, offset } = getPaging(url);

    const nome = url.searchParams.get('nome') || '';
    const status = url.searchParams.get('status') || '';
    const gerenteId = url.searchParams.get('gerente_id') || '';
    const regiaoId = url.searchParams.get('regiao_id') || '';
    const cobradorId = url.searchParams.get('cobrador_id') || '';

    let filterParam = '';
    if (nome) filterParam += `&nome=${encodeURIComponent(nome)}`;
    if (status) filterParam += `&status=${encodeURIComponent(status)}`;
    if (gerenteId) filterParam += `&gerente_id=${encodeURIComponent(gerenteId)}`;
    if (regiaoId) filterParam += `&regiao_id=${encodeURIComponent(regiaoId)}`;
    if (cobradorId) filterParam += `&cobrador_id=${encodeURIComponent(cobradorId)}`;

    const [
        { data: vendedores, total },
        gerentes,
        regioes,
        cobradores,
        { data: terminaisAssociados },
        equipamentos
    ] = await Promise.all([
        apiListPaged(cookies, `Vendedor/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${filterParam}`),

        apiList(cookies, 'Gerente/grid-list?page=1&offset=0&limit=999&order=nome%20asc'),

        apiList(cookies, 'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),

        apiList(cookies, 'Cobrador/grid-list?page=1&offset=0&limit=999&order=nome%20asc'),

        apiListPaged(cookies, 'Vendedor/terminais-associados?page=1&offset=0&limit=999&order=vendedor_id%20asc'),

        apiList(cookies, 'Equipamento/grid-list?page=1&offset=0&limit=999&order=terminal_id%20asc')
    ]);

            return {
            vendedores,
            total,
            page,
            limit,
            terminaisAssociados,
            equipamentos,
            filtro: { nome, status, gerente_id: gerenteId, regiao_id: regiaoId, cobrador_id: cobradorId },
            gerentes,
            regioes,
            cobradores
        };
};

export const actions: Actions = {
    detail: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('vendedor_id');

        if (!raw) {
            return fail(400, { message: 'ID do vendedor inválido.' });
        }

        const vendedor = await apiList(cookies, `Vendedor/${raw}`);

        return { vendedor };
    },

    save: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        return apiSave(cookies, 'Vendedor', 'vendedor_id', JSON.parse(raw as string), 'um vendedor');

    },
   delete: async ({ request, cookies }) => {
    const raw = (await request.formData()).get('data');
    if (!raw) return fail(400, { message: 'ID inválido.' });

    const { vendedor_id } = JSON.parse(raw as string);
    return apiDelete(cookies, 'Vendedor', vendedor_id, 'um vendedor');
},

    salvarTerminais: async ({ request, cookies }) => {
    const formData = await request.formData();
    const raw = formData.get('data');

    if (!raw) {
        return fail(400, { message: 'Dados dos terminais inválidos.' });
    }

    const {
        vendedor_id,
        terminaisOriginais = [],
        terminaisSelecionados = []
    } = JSON.parse(raw as string);

    if (!vendedor_id) {
        return fail(400, { message: 'ID do vendedor inválido.' });
    }

    const originais: number[] = [
    ...new Set<number>((terminaisOriginais as unknown[]).map(Number))
];

const selecionados: number[] = [
    ...new Set<number>((terminaisSelecionados as unknown[]).map(Number))
];

const adicionar: number[] = selecionados.filter(
    (id) => !originais.includes(id)
);

const remover: number[] = originais.filter(
    (id) => !selecionados.includes(id)
);

   for (const terminalId of adicionar) {
    const result = await apiPatch(
        cookies,
        `Vendedor/${vendedor_id}/adicionar-terminal/${terminalId}`,
        { data: [terminalId] }
    );

    console.log('RESULTADO ADICIONAR TERMINAL:', {
        vendedor_id,
        terminalId,
        result
    });

    if (result?.status >= 400) {
        return result;
    }
}

    for (const terminalId of remover) {
    const result = await apiPatch(
        cookies,
        `Vendedor/${vendedor_id}/remover-terminal/${terminalId}`
    );

    console.log('RESULTADO REMOVER TERMINAL:', {
        vendedor_id,
        terminalId,
        result
    });

    if (result?.status >= 400) {
        return result;
    }
}

    return { success: true, message: 'Terminais atualizados com sucesso.' };
},
};
