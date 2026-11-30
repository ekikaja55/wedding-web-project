import { asc, count, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import { getCommentLockStatus, recordProductionVisit } from '#lib/server/redis.ts';
import { GUESTBOOK } from '#lib/constants.ts';
import { parseGuestName } from '#lib/utils/guest-query.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { PageServerLoad } from './$types';

const log = createLogger('page:public');

export const load: PageServerLoad = async ({ url, locals, getClientAddress }) => {
	let clientIp = '127.0.0.1';
	try {
		clientIp = getClientAddress();
	} catch {
		// Fallback when client address is unavailable during build/prerender checks
	}

	const guestName = parseGuestName(url);

	// Fire-and-forget production visit tracking (no-op in dev mode)
	void recordProductionVisit(clientIp, guestName);

	const [lockStatus, commentsResult] = await Promise.all([
		getCommentLockStatus(clientIp),
		(async () => {
			try {
				const [rows, totalRows] = await Promise.all([
					db
						.select()
						.from(guestComment)
						.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
						.limit(GUESTBOOK.pageSize),
					db.select({ value: count() }).from(guestComment)
				]);

				return {
					initialComments: rows.map((row) => ({
						id: row.id,
						senderName: row.senderName,
						message: row.message,
						orderIndex: row.orderIndex,
						createdAt: row.createdAt.toISOString()
					})),
					totalComments: Number(totalRows[0]?.value ?? 0),
					commentsError: false
				};
			} catch (error) {
				log.error('Failed to load initial guest comments', error);
				return {
					initialComments: [],
					totalComments: 0,
					commentsError: true
				};
			}
		})()
	]);

	return {
		serverNow: Date.now(),
		origin: url.origin,
		canonicalUrl: url.href,
		guestName,
		initialComments: commentsResult.initialComments,
		totalComments: commentsResult.totalComments,
		commentsError: commentsResult.commentsError,
		rateLimitRemainingSeconds: lockStatus.retryAfterSeconds,
		isAdmin: Boolean(locals.user)
	};
};
