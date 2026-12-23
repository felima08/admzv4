import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { API_BASE, buildHeaders } from '$lib/server/api';

export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers = buildHeaders(cookies);
    const simcard_id = url.searchParams.get('simcard_id') || '';
    try {
        const res  = await fetch(
            `${API_BASE}/Equipamento/grid-list?page=1&offset=0&limit=999&simcard_id=${simcard_id}`,
            { headers }
        );
        const data = await res.json();
        return json(data.data || []);
    } catch (e) {
        return json([]);
    }
};
