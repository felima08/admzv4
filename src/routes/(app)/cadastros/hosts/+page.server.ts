import type { PageServerLoad } from './$types';
import { apiList } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    hosts: await apiList(cookies, 'Hosts/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
});
