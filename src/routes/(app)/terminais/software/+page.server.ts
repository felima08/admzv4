import type { PageServerLoad } from './$types';
import { apiList } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => ({
    softwares: await apiList(cookies, 'Software/grid-list?page=1&offset=0&limit=999')
});
