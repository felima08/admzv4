import type { LayoutLoad } from './$types';

export const ssr = false;

export const load: LayoutLoad = async ({ data }) => {
    let ids: number[] | null = (data as any)?.allowedAcessoIds ?? null;

    if (ids === null && typeof window !== 'undefined') {
        const stored = localStorage.getItem('user_permissions');
        if (stored !== null) {
            try {
                ids = JSON.parse(stored);
            } catch {
                ids = stored.trim() === '' 
                    ? [] 
                    : stored.split(',').map(s => parseInt(s.trim(), 10)).filter(id => !isNaN(id));
            }
        }
    }

    return {
        ...data,
        allowedAcessoIds: ids
    };
};