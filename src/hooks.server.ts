import type { Handle } from '@sveltejs/kit';
import { getSession, deleteSession } from '$lib/server/apiSession';

function decodeJwt(token: string): Record<string, any> | null {
    try {
        if (!token || token === 'logado') return null;
        const parts = token.split('.');
        if (parts.length < 2) return null;
        return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
    } catch {
        return null;
    }
}

export const handle: Handle = async ({ event, resolve }) => {
    const session_id = event.cookies.get('session_id');
    const pathname   = event.url.pathname;

    if (pathname === '/logout') {
    if (session_id) deleteSession(session_id);

    const headers = new Headers({ Location: new URL('/login', event.url).toString() });
    
    const cookieNames = ['session_id', 'cookie_value', 'user_permissions', 'current_usr', 'php_cookie_value', 'php_id', 'php_token'];
    
    for (const name of cookieNames) {

        headers.append('Set-Cookie', `${name}=; Path=/; Max-Age=0; SameSite=Lax`);
    }

    return new Response(null, { status: 303, headers });
}

    if (session_id && !event.cookies.get('cookie_value')) {
        const stored = getSession(session_id);
        if (stored) {
            event.cookies.set('cookie_value', stored, {
                path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 50
            });
            console.log('[HOOKS] cookie_value restaurado do session store para', pathname);
        }
    }

    if (session_id) {
        const jwt = decodeJwt(session_id);
        event.locals.user = {
            name:        'User',
            usuario_id:  jwt?.uid   ?? null,
            perfil:      jwt?.uprofile ?? null
        };
    } else {
        event.locals.user = null;
    }

    if (pathname.startsWith('/_app') || pathname.includes('.')) {
        return await resolve(event);
    }

    if (!event.locals.user && pathname !== '/login') {
        return Response.redirect(new URL('/login', event.url), 303);
    }

    if (event.locals.user && pathname === '/login') {
        return Response.redirect(new URL('/home', event.url), 303);
    }

    return await resolve(event);
    
};
