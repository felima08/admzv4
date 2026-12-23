import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
    if (!locals.user) {
        throw redirect(302, '/login');
    }

    const perfil = locals.user.perfil;
    const isAdmin = perfil === 'ROLE_ADMIN' || perfil === 'ROLE_ADMIN_MASTER';

    if (isAdmin) {
        return { 
            user: locals.user, 
            allowedAcessoIds: null 
        };
    }

   
    const permsRaw = cookies.get('user_permissions') || '';
    
    console.log('[LAYOUT SERVER] Cookie lido:', permsRaw);

    let allowedAcessoIds: number[] = [];

    if (permsRaw && permsRaw.trim() !== '') {
        allowedAcessoIds = permsRaw
            .split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(id => !isNaN(id));
    }

    return { 
        user: locals.user, 
        allowedAcessoIds 
    };
};


