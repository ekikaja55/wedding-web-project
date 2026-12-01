import { fail } from '@sveltejs/kit';
import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import { type AttendanceStatus } from '#lib/constants.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const log = createLogger('admin:comments');
const ADMIN_PAGE_SIZE = 15;

export type AttendanceFilter = 'all' | 'hadir' | 'tidak_hadir';

export interface AdminCommentItem {
	id: number;
	senderName: string;
	attendance: AttendanceStatus;
	message: string;
	orderIndex: number;
	position: number;
	createdAt: string;
}

export const load: PageServerLoad = async ({ url }) => {
	const isReorderMode = url.searchParams.get('mode') === 'reorder';
	const query = isReorderMode ? '' : (url.searchParams.get('q') ?? '').trim();
	const rawAttendance = isReorderMode ? 'all' : (url.searchParams.get('attendance') ?? 'all').trim();
	const attendanceFilter: AttendanceFilter =
		rawAttendance === 'hadir' || rawAttendance === 'tidak_hadir' ? rawAttendance : 'all';

	const rawPage = Number(url.searchParams.get('page') ?? '1');
	const currentPage = isReorderMode
		? 1
		: Number.isFinite(rawPage) && rawPage >= 1
			? Math.floor(rawPage)
			: 1;
	const offset = (currentPage - 1) * ADMIN_PAGE_SIZE;

	const conditions: SQL[] = [];
	if (query.length > 0) {
		const searchCondition = or(
			ilike(guestComment.senderName, `%${query}%`),
			ilike(guestComment.message, `%${query}%`)
		);
		if (searchCondition) conditions.push(searchCondition);
	}
	if (attendanceFilter !== 'all') {
		conditions.push(eq(guestComment.attendance, attendanceFilter));
	}

	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	try {
		const [allOrderedIds, totalRows, allCountRows, hadirCountRows, tidakHadirCountRows] =
			await Promise.all([
				db
					.select({ id: guestComment.id })
					.from(guestComment)
					.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt)),
				db.select({ value: count() }).from(guestComment).where(whereClause),
				db.select({ value: count() }).from(guestComment),
				db
					.select({ value: count() })
					.from(guestComment)
					.where(eq(guestComment.attendance, 'hadir')),
				db
					.select({ value: count() })
					.from(guestComment)
					.where(eq(guestComment.attendance, 'tidak_hadir'))
			]);

		const globalPositionMap = new Map<number, number>();
		for (let i = 0; i < allOrderedIds.length; i++) {
			globalPositionMap.set(allOrderedIds[i].id, i + 1);
		}

		const rows = isReorderMode
			? await db
					.select()
					.from(guestComment)
					.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
			: await db
					.select()
					.from(guestComment)
					.where(whereClause)
					.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
					.limit(ADMIN_PAGE_SIZE)
					.offset(offset);

		const totalItems = Number(totalRows[0]?.value ?? 0);
		const totalPages = isReorderMode ? 1 : Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE));

		const comments: AdminCommentItem[] = rows.map((row, idx) => {
			const attendance: AttendanceStatus =
				row.attendance === 'tidak_hadir' ? 'tidak_hadir' : 'hadir';
			return {
				id: row.id,
				senderName: row.senderName,
				attendance,
				message: row.message,
				orderIndex: row.orderIndex,
				position: globalPositionMap.get(row.id) ?? offset + idx + 1,
				createdAt: row.createdAt.toISOString()
			};
		});

		return {
			isReorderMode,
			query,
			attendanceFilter,
			currentPage,
			totalPages,
			totalItems,
			pageSize: ADMIN_PAGE_SIZE,
			counts: {
				all: Number(allCountRows[0]?.value ?? 0),
				hadir: Number(hadirCountRows[0]?.value ?? 0),
				tidakHadir: Number(tidakHadirCountRows[0]?.value ?? 0)
			},
			comments
		};
	} catch (error) {
		log.error('Failed to load comments for admin moderation', error);
		return {
			isReorderMode,
			query,
			attendanceFilter,
			currentPage: 1,
			totalPages: 1,
			totalItems: 0,
			pageSize: ADMIN_PAGE_SIZE,
			counts: { all: 0, hadir: 0, tidakHadir: 0 },
			comments: [] as AdminCommentItem[]
		};
	}
};

export const actions: Actions = {
	delete: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Akses ditolak.' });
		}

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

	saveOrder: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Akses ditolak.' });
		}

		const formData = await request.formData();
		const rawIds = formData.get('orderedIds');
		if (typeof rawIds !== 'string') {
			return fail(400, { error: 'Data urutan tidak valid.' });
		}

		let parsed: unknown;
		try {
			parsed = JSON.parse(rawIds);
		} catch {
			return fail(400, { error: 'Format data urutan tidak valid.' });
		}

		if (!Array.isArray(parsed) || parsed.length === 0) {
			return fail(400, { error: 'Daftar urutan kosong.' });
		}

		const seen = new Set<number>();
		const orderedIds: number[] = [];
		for (const raw of parsed) {
			const id = Number(raw);
			if (!Number.isInteger(id) || id <= 0 || seen.has(id)) {
				return fail(400, { error: 'ID ucapan pada urutan tidak valid atau duplikat.' });
			}
			seen.add(id);
			orderedIds.push(id);
		}

		try {
			// Single atomic SQL UPDATE assigning dense 1-based sequential order_index (1, 2, 3, ...)
			const caseChunks = orderedIds.map(
				(id, idx) => sql`WHEN ${guestComment.id} = ${id} THEN ${idx + 1}`
			);
			const caseExpr = sql`CASE ${sql.join(caseChunks, sql` `)} ELSE ${guestComment.orderIndex} END`;

			await db.transaction(async (tx) => {
				await tx
					.update(guestComment)
					.set({ orderIndex: caseExpr })
					.where(inArray(guestComment.id, orderedIds));
			});

			log.info('Admin saved batch comment order', { count: orderedIds.length });
			return { orderSaved: true, count: orderedIds.length };
		} catch (error) {
			log.error('Admin saveOrder failed', error);
			return fail(500, { error: 'Gagal menyimpan urutan ucapan.' });
		}
	}
};
