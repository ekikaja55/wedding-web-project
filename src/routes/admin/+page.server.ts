import { redirect } from '@sveltejs/kit';
import { auth } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return redirect(302, '/admin/overview');
};

export const actions: Actions = {
	signOut: async ({ request }) => {
		await auth.api.signOut({
			headers: request.headers
		});
		return redirect(302, '/login');
	}
};
