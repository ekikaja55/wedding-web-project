import { redirect } from '@sveltejs/kit';
import { getMaintenanceStatus } from '#lib/server/redis.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.user) {
		return redirect(302, '/login');
	}

	const maintenance = await getMaintenanceStatus(true);

	return {
		user: {
			id: locals.user.id,
			name: locals.user.name,
			email: locals.user.email
		},
		maintenance
	};
};
