// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Locals {
			user: { name: string; usuario_id: number | null; perfil: string | null } | null;

			customerId: string;
			session: {
				jwt: string;
			} | null;
		}
	}
}

export {};
