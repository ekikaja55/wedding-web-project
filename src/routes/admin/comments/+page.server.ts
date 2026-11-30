import { fail } from '@sveltejs/kit';
import { asc, count, desc, eq, ilike, min, or } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const log = createLogger('admin:comments');
const ADMIN_PAGE_SIZE = 15;

export const load: PageServerLoad = async ({ url }) => {
	const query = (url.searchParams.get('q') ?? '').trim();
	const rawPage = Number(url.searchParams.get('page') ?? '1');
	const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
	const offset = (currentPage - 1) * ADMIN_PAGE_SIZE;

	const whereClause =
		query.length > 0
			? or(
					ilike(guestComment.senderName, `%${query}%`),
					ilike(guestComment.message, `%${query}%`)
				)
			: undefined;

	try {
		const [rows, totalRows] = await Promise.all([
			db
				.select()
				.from(guestComment)
				.where(whereClause)
				.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
				.limit(ADMIN_PAGE_SIZE)
				.offset(offset),
			db.select({ value: count() }).from(guestComment).where(whereClause)
		]);

		const totalItems = Number(totalRows[0]?.value ?? 0);
		const totalPages = Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE));

		return {
			query,
			currentPage,
			totalPages,
			totalItems,
			pageSize: ADMIN_PAGE_SIZE,
			comments: rows.map((row) => ({
				id: row.id,
				senderName: row.senderName,
				message: row.message,
				orderIndex: row.orderIndex,
				createdAt: row.createdAt.toISOString()
			}))
		};
	} catch (error) {
		log.error('Failed to load comments for admin moderation', error);
		return {
			query,
			currentPage: 1,
			totalPages: 1,
			totalItems: 0,
			pageSize: ADMIN_PAGE_SIZE,
			comments: []
		};
	}
};

export const actions: Actions = {
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, { error: 'ID komentar tidak valid.' });
		}

		try {
			await db.delete(guestComment).where(eq(guestComment.id, id));
			log.info('Admin deleted guest comment', { id });
			return { deletedId: id };
		} catch (error) {
			log.error('Admin delete comment failed', error);
			return fail(500, { error: 'Gagal menghapus komentar.' });
		}
	},

	reorder: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const direction = formData.get('direction');

		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, { error: 'ID komentar tidak valid.' });
		}

		try {
			const [target] = await db
				.select()
				.from(guestComment)
				.where(eq(guestComment.id, id))
				.limit(1);

			if (!target) {
				return fail(404, { error: 'Komentar tidak ditemukan.' });
			}

			let nextOrderIndex = target.orderIndex;

			if (direction === 'pin') {
				const [minRow] = await db
					.select({ minVal: min(guestComment.orderIndex) })
					.from(guestComment);
				const currentMin = Number(minRow?.minVal ?? 0);
				nextOrderIndex = Math.min(-1, currentMin - 1);
			} else if (direction === 'up') {
				nextOrderIndex = target.orderIndex - 1;
			} else if (direction === 'down') {
				nextOrderIndex = target.orderIndex + 1;
			} else if (direction === 'reset') {
				nextOrderIndex = 0;
			} else {
				const explicitOrder = Number(formData.get('orderIndex'));
				if (Number.isInteger(explicitOrder)) {
					nextOrderIndex = explicitOrder;
				}
			}

			await db
				.update(guestComment)
				.set({ orderIndex: nextOrderIndex })
				.where(eq(guestComment.id, id));

			log.info('Admin reordered guest comment', { id, nextOrderIndex });
			return { reorderedId: id, orderIndex: nextOrderIndex };
		} catch (error) {
			log.error('Admin reorder comment failed', error);
			return fail(500, { error: 'Gagal memperbarui urutan komentar.' });
		}
	}
};
