export const load = async ({ locals, url }) => {
    if (url.pathname === '/login') {
        return { user: null };
    }
    
    return {
        user: locals.user
    }; 
};