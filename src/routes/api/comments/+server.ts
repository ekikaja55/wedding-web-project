import { json } from '@sveltejs/kit';
import { asc, count, desc, min, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import {
	consumeCommentAttempt,
	getCommentLockStatus,
	getMaintenanceStatus
} from '#lib/server/redis.ts';
import { GUESTBOOK, type AttendanceStatus } from '#lib/constants.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { RequestHandler } from './$types';

const log = createLogger('api:comments');

function sanitizeText(input: unknown, maxLength: number): string {
	if (typeof input !== 'string') return '';
	return input
		.replace(/<[^>]*>/g, '')
		.replace(/[<>]/g, '')
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
		.trim()
		.slice(0, maxLength)
		.trim();
}

function resolveIp(getClientAddress: () => string): string {
	try {
		return getClientAddress();
	} catch {
		return '127.0.0.1';
	}
}

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.user && (await getMaintenanceStatus()).enabled) {
		return json(
			{ error: 'Undangan sedang dalam tahap penyempurnaan singkat. Silakan coba beberapa saat lagi.' },
			{ status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '3600' } }
		);
	}

	const rawOffset = Number(url.searchParams.get('offset') ?? '0');
	const rawLimit = Number(url.searchParams.get('limit') ?? String(GUESTBOOK.pageSize));

	const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;
	const limit =
		Number.isFinite(rawLimit) && rawLimit > 0
			? Math.min(30, Math.floor(rawLimit))
			: GUESTBOOK.pageSize;

	try {
		const hasMessageFilter = sql`length(trim(${guestComment.message})) > 0`;
		const [rows, totalRows] = await Promise.all([
			db
				.select()
				.from(guestComment)
				.where(hasMessageFilter)
				.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
				.limit(limit)
				.offset(offset),
			db.select({ value: count() }).from(guestComment).where(hasMessageFilter)
		]);

		const items = rows.map((row) => {
			const attendance: AttendanceStatus =
				row.attendance === 'tidak_hadir' ? 'tidak_hadir' : 'hadir';
			return {
				id: row.id,
				senderName: row.senderName,
				attendance,
				message: row.message,
				orderIndex: row.orderIndex,
				createdAt: row.createdAt.toISOString()
			};
		});

		return json({
			items,
			total: Number(totalRows[0]?.value ?? 0)
		});
	} catch (error) {
		log.error('GET /api/comments failed', error);
		return json({ error: 'Gagal memuat daftar ucapan.' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	if (!locals.user && (await getMaintenanceStatus()).enabled) {
		return json(
			{ error: 'Undangan sedang dalam tahap penyempurnaan singkat. Silakan coba beberapa saat lagi.' },
			{ status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '3600' } }
		);
	}

	const clientIp = resolveIp(getClientAddress);

	const currentLock = await getCommentLockStatus(clientIp);
	if (currentLock.locked) {
		return json(
			{
				error: 'Batas pengiriman tercapai. Silakan tunggu hingga hitung mundur selesai.',
				retryAfterSeconds: currentLock.retryAfterSeconds
			},
			{ status: 429 }
		);
	}

	let body: Record<string, unknown>;
	try {
		body = (await request.json()) as Record<string, unknown>;
	} catch {
		return json({ error: 'Format data tidak valid.' }, { status: 400 });
	}

	const senderName = sanitizeText(body.senderName, GUESTBOOK.maxNameLength);
	const message = sanitizeText(body.message, GUESTBOOK.maxMessageLength);
	const rawAttendance = body.attendance;
	const attendance: AttendanceStatus =
		rawAttendance === 'tidak_hadir' ? 'tidak_hadir' : 'hadir';

	if (senderName.length < 2) {
		return json({ error: 'Nama tamu minimal 2 karakter.', field: 'senderName' }, { status: 400 });
	}
	if (message.length > 0 && message.length < 3) {
		return json(
			{
				error: 'Isi ucapan minimal 3 karakter (atau kosongkan jika hanya konfirmasi kehadiran).',
				field: 'message'
			},
			{ status: 400 }
		);
	}

	const attemptLock = await consumeCommentAttempt(clientIp);
	if (attemptLock.locked) {
		return json(
			{
				error: 'Anda telah mengirim 4 konfirmasi/ucapan. Pengiriman dinonaktifkan sementara selama 10 menit.',
				retryAfterSeconds: attemptLock.retryAfterSeconds
			},
			{ status: 429 }
		);
	}

	try {
		const [minRow] = await db
			.select({ minVal: min(guestComment.orderIndex) })
			.from(guestComment);
		const nextOrderIndex =
			typeof minRow?.minVal === 'number' ? minRow.minVal - 1 : 0;

		const [inserted] = await db
			.insert(guestComment)
			.values({
				senderName,
				attendance,
				message,
				orderIndex: nextOrderIndex
			})
			.returning();

		log.info('New guest RSVP/comment created', {
			id: inserted.id,
			senderName: inserted.senderName,
			attendance: inserted.attendance,
			hasMessage: inserted.message.length > 0
		});

		const savedAttendance: AttendanceStatus =
			inserted.attendance === 'tidak_hadir' ? 'tidak_hadir' : 'hadir';

		return json(
			{
				item: {
					id: inserted.id,
					senderName: inserted.senderName,
					attendance: savedAttendance,
					message: inserted.message,
					orderIndex: inserted.orderIndex,
					createdAt: inserted.createdAt.toISOString()
				},
				retryAfterSeconds: 0
			},
			{ status: 201 }
		);
	} catch (error) {
		log.error('POST /api/comments insert failed', error);
		return json({ error: 'Gagal menyimpan data ke database. Silakan coba lagi.' }, { status: 500 });
	}
};
