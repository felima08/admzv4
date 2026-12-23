import { json } from '@sveltejs/kit';
import { Md5 } from 'ts-md5';
import dns from 'node:dns';
import { setSession } from '$lib/server/apiSession';
import type { RequestHandler } from './$types';

dns.setDefaultResultOrder('ipv4first');
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

function decodeHtml(raw: string) {
    return raw
        .replace(/&aacute;/g,'á').replace(/&eacute;/g,'é').replace(/&iacute;/g,'í')
        .replace(/&oacute;/g,'ó').replace(/&uacute;/g,'ú').replace(/&atilde;/g,'ã')
        .replace(/&otilde;/g,'õ').replace(/&ccedil;/g,'ç').replace(/&acirc;/g,'â')
        .replace(/&ecirc;/g,'ê').replace(/&ocirc;/g,'ô').replace(/&Aacute;/g,'Á')
        .replace(/&Eacute;/g,'É').replace(/&Iacute;/g,'Í').replace(/&Oacute;/g,'Ó')
        .replace(/&Uacute;/g,'Ú').replace(/&Atilde;/g,'Ã').replace(/&amp;/g,'&');
}

export const POST: RequestHandler = async ({ request, cookies }) => {
    const { usr, pwd } = await request.json();
    const hashedPwd = Md5.hashStr(pwd);

    console.log('--------------------------------------------------');
    console.log('🚀 [LOGIN] Tentando autenticar usuário:', usr);

    try {
        const formData = new FormData();
        formData.append('usr', usr);
        formData.append('pwd', hashedPwd);

        const response = await fetch('https://admzdevel.bicbr.net:10802/login', {
            method: 'POST',
            headers: { 'Customer-Id': '000', 'X-Requested-With': 'XMLHttpRequest' },
            body: formData
        });

        const text = await response.text();
        console.log('📝 [LOGIN] Resposta BRUTA:', text);

        if (!text || text.trim() === '') {
            return json({ success: false, message: 'A API respondeu com corpo vazio.' }, { status: 401 });
        }

        const result = JSON.parse(text);

        if (result.success) {
            const rawCookies: string[] =
                typeof (response.headers as any).getSetCookie === 'function'
                    ? (response.headers as any).getSetCookie()
                    : (response.headers.get('set-cookie') || '').split(/,\s*(?=[a-zA-Z_]+=)/);

            let cookieValueSalvo = false;
            for (const part of rawCookies) {
                const firstSegment = part.split(';')[0].trim();
                const eqIdx = firstSegment.indexOf('=');
                if (eqIdx === -1) continue;
                const cname  = firstSegment.slice(0, eqIdx).trim().toLowerCase();
                const cvalue = firstSegment.slice(eqIdx + 1).trim();
                if (cname === 'cookie_value' && cvalue) {
                    cookies.set('cookie_value', cvalue, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 });
                    setSession(result.token, cvalue);
                    cookieValueSalvo = true;
                }
            }

            if (!cookieValueSalvo && result.cookie) {
                cookies.set('cookie_value', result.cookie, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 });
                setSession(result.token, result.cookie);
            }

            cookies.set('session_id', result.token || 'logado', { path: '/', httpOnly: true, secure: false, sameSite: 'lax', maxAge: 60 * 60 * 24 });
            cookies.set('current_usr', usr, { path: '/', httpOnly: true, sameSite: 'strict', maxAge: 60 * 60 * 24 });

            const parsedIdsArray = Array.isArray(result.data)
                ? result.data
                    .map((item: any) => Number(item.acesso_id))
                    .filter((id: number) => !isNaN(id))
                : [];

            const acessoIdsStr = parsedIdsArray.join(',');

            cookies.set('user_permissions', acessoIdsStr, { 
                path: '/', 
                httpOnly: false, 
                sameSite: 'lax', 
                maxAge: 60 * 60 * 24 
            });

            console.log('[LOGIN] user_permissions salvo:', acessoIdsStr);

            try {
                const phpBody = new URLSearchParams();
                phpBody.append('usr', usr);
                phpBody.append('pwd', hashedPwd);
                const phpRes = await fetch('https://admz.bicbr.net/php/Authenticate/read', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
                    body: phpBody.toString()
                });
                if (phpRes.ok) {
                    const phpResult = JSON.parse(await phpRes.text());
                    const phpSetCookie = phpRes.headers.get('set-cookie') || '';
                    const cvMatch = phpSetCookie.match(/cookie_value=([^;,]+)/);
                    const idMatch = phpSetCookie.match(/\bid=([^;,]+)/);
                    if (cvMatch?.[1]) cookies.set('php_cookie_value', cvMatch[1].trim(), { path: '/', httpOnly: true, sameSite: 'strict', maxAge: 60 * 60 * 24 });
                    if (idMatch?.[1]) cookies.set('php_id', idMatch[1].trim(), { path: '/', httpOnly: true, sameSite: 'strict', maxAge: 60 * 60 * 24 });
                    if (phpResult.token) cookies.set('php_token', phpResult.token, { path: '/', httpOnly: true, sameSite: 'strict', maxAge: 60 * 60 * 24 });
                }
            } catch (phpErr) {
                console.warn('[LOGIN] PHP backend auth falhou (não crítico):', phpErr);
            }

            console.log('🎉 [LOGIN] Sucesso!');
            return json({ success: true, acessoIds: parsedIdsArray });
        }

        return json({ success: false, message: decodeHtml(result.message || 'Usuário ou senha incorretos.') }, { status: 401 });

    } catch (err) {
        console.error('🚨 [LOGIN] ERRO CRÍTICO:', err);
        return json({ success: false, message: 'Erro ao conectar com a API de login.' }, { status: 500 });
    }
};