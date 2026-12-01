import { error } from '@sveltejs/kit';
import { asc, count, desc, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import {
	getCommentLockStatus,
	getMaintenanceStatus,
	recordProductionVisit
} from '#lib/server/redis.ts';
import { GUESTBOOK, type AttendanceStatus } from '#lib/constants.ts';
import { parseGuestName } from '#lib/utils/guest-query.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { PageServerLoad } from './$types';

const log = createLogger('page:public');

const BOT_OR_PREVIEW_UA_REGEX =
	/bot|crawl|spider|slurp|vercel|headless|lighthouse|whatsapp|telegram|facebookexternalhit|facebot|twitterbot|discordbot|slackbot|linkedinbot|embedly|preview|curl|wget|python|axios|node-fetch|undici/i;

function isHumanDocumentNavigation(request: Request, isDataRequest: boolean): boolean {
	if (isDataRequest || request.method !== 'GET') return false;

	const headers = request.headers;
	const purpose = (
		headers.get('sec-purpose') ??
		headers.get('purpose') ??
		headers.get('x-purpose') ??
		headers.get('x-moz') ??
		''
	).toLowerCase();
	if (
		purpose.includes('prefetch') ||
		purpose.includes('preview') ||
		purpose.includes('prerender')
	) {
		return false;
	}

	const secFetchMode = headers.get('sec-fetch-mode');
	if (secFetchMode && secFetchMode !== 'navigate') {
		return false;
	}

	const secFetchDest = headers.get('sec-fetch-dest');
	if (secFetchDest && secFetchDest !== 'document') {
		return false;
	}

	const accept = headers.get('accept') ?? '';
	if (!accept.includes('text/html')) {
		return false;
	}

	const userAgent = headers.get('user-agent') ?? '';
	if (!userAgent || BOT_OR_PREVIEW_UA_REGEX.test(userAgent)) {
		return false;
	}

	return true;
}

export const load: PageServerLoad = async ({
	request,
	isDataRequest,
	url,
	locals,
	setHeaders,
	getClientAddress
}) => {
	const isAdmin = Boolean(locals.user);
	const maintenance = await getMaintenanceStatus(isAdmin);

	if (maintenance.enabled && !isAdmin) {
		setHeaders({
			'cache-control': 'no-store, no-cache, must-revalidate',
			'retry-after': '3600'
		});
		error(
			503,
			'Undangan sedang dalam tahap penyempurnaan singkat. Mohon berkenan kembali beberapa saat lagi.'
		);
	}

	let clientIp = '127.0.0.1';
	try {
		clientIp = getClientAddress();
	} catch {
		// Fallback when client address is unavailable during build/prerender checks
	}

	const guestName = parseGuestName(url);

	// Fire-and-forget production visit tracking for real human document navigations only (skip during maintenance)
	if (!maintenance.enabled && isHumanDocumentNavigation(request, isDataRequest)) {
		void recordProductionVisit(clientIp, guestName);
	}

	const [lockStatus, commentsResult] = await Promise.all([
		getCommentLockStatus(clientIp),
		(async () => {
			try {
				const hasMessageFilter = sql`length(trim(${guestComment.message})) > 0`;
				const [rows, totalRows] = await Promise.all([
					db
						.select()
						.from(guestComment)
						.where(hasMessageFilter)
						.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
						.limit(GUESTBOOK.pageSize),
					db.select({ value: count() }).from(guestComment).where(hasMessageFilter)
				]);

				return {
					initialComments: rows.map((row) => {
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
					}),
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
		isAdmin,
		maintenanceMode: maintenance.enabled
	};
};
