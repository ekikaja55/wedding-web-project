import { json } from '@sveltejs/kit';
import { asc, count, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import { consumeCommentAttempt, getCommentLockStatus } from '#lib/server/redis.ts';
import { GUESTBOOK } from '#lib/constants.ts';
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

export const GET: RequestHandler = async ({ url }) => {
	const rawOffset = Number(url.searchParams.get('offset') ?? '0');
	const rawLimit = Number(url.searchParams.get('limit') ?? String(GUESTBOOK.pageSize));

	const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;
	const limit =
		Number.isFinite(rawLimit) && rawLimit > 0
			? Math.min(30, Math.floor(rawLimit))
			: GUESTBOOK.pageSize;

	try {
		const [rows, totalRows] = await Promise.all([
			db
				.select()
				.from(guestComment)
				.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
				.limit(limit)
				.offset(offset),
			db.select({ value: count() }).from(guestComment)
		]);

		const items = rows.map((row) => ({
			id: row.id,
			senderName: row.senderName,
			message: row.message,
			orderIndex: row.orderIndex,
			createdAt: row.createdAt.toISOString()
		}));

		return json({
			items,
			total: Number(totalRows[0]?.value ?? 0)
		});
	} catch (error) {
		log.error('GET /api/comments failed', error);
		return json({ error: 'Gagal memuat daftar ucapan.' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const clientIp = resolveIp(getClientAddress);

	const currentLock = await getCommentLockStatus(clientIp);
	if (currentLock.locked) {
		return json(
			{
				error: 'Batas pengiriman ucapan tercapai. Silakan tunggu hingga hitung mundur selesai.',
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

	if (senderName.length < 2) {
		return json({ error: 'Nama pengirim minimal 2 karakter.', field: 'senderName' }, { status: 400 });
	}
	if (message.length < 3) {
		return json({ error: 'Isi ucapan minimal 3 karakter.', field: 'message' }, { status: 400 });
	}

	const attemptLock = await consumeCommentAttempt(clientIp);
	if (attemptLock.locked) {
		return json(
			{
				error: 'Anda telah mengirim 4 ucapan. Pengiriman dinonaktifkan sementara selama 10 menit.',
				retryAfterSeconds: attemptLock.retryAfterSeconds
			},
			{ status: 429 }
		);
	}

	try {
		const [inserted] = await db
			.insert(guestComment)
			.values({
				senderName,
				message,
				orderIndex: 0
			})
			.returning();

		log.info('New guest comment created', { id: inserted.id, senderName: inserted.senderName });

		return json(
			{
				item: {
					id: inserted.id,
					senderName: inserted.senderName,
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
		return json({ error: 'Gagal menyimpan ucapan ke database. Silakan coba lagi.' }, { status: 500 });
	}
};
