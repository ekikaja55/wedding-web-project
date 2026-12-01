import { Redis } from '@upstash/redis';
import { dev } from '$app/env';
import { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } from '$app/env/private';
import { RATE_LIMIT } from '#lib/constants.ts';
import { createLogger } from '#lib/utils/logger.ts';

const log = createLogger('redis');

let client: Redis | null = null;

function getRedis(): Redis | null {
	if (client) return client;
	if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
		log.warn('Upstash credentials missing, rate limiting and analytics are disabled');
		return null;
	}
	client = new Redis({ url: UPSTASH_REDIS_REST_URL, token: UPSTASH_REDIS_REST_TOKEN });
	return client;
}

export interface LockStatus {
	locked: boolean;
	retryAfterSeconds: number;
}

const OPEN: LockStatus = { locked: false, retryAfterSeconds: 0 };

async function readLock(redis: Redis, blockKey: string): Promise<LockStatus> {
	const ttl = await redis.ttl(blockKey);
	return ttl > 0 ? { locked: true, retryAfterSeconds: ttl } : OPEN;
}

export async function getCommentLockStatus(ip: string): Promise<LockStatus> {
	const redis = getRedis();
	if (!redis) return OPEN;
	try {
		return await readLock(redis, `rl:comment:block:${ip}`);
	} catch (error) {
		log.error('getCommentLockStatus failed', error);
		return OPEN;
	}
}

/** Counts one comment submission. The 5th attempt in a window starts a block. */
export async function consumeCommentAttempt(ip: string): Promise<LockStatus> {
	const redis = getRedis();
	if (!redis) return OPEN;
	const { maxAttempts, windowSeconds, blockSeconds } = RATE_LIMIT.comments;
	const blockKey = `rl:comment:block:${ip}`;
	const countKey = `rl:comment:count:${ip}`;
	try {
		const existing = await readLock(redis, blockKey);
		if (existing.locked) return existing;

		const count = await redis.incr(countKey);
		if (count === 1) await redis.expire(countKey, windowSeconds);
		if (count > maxAttempts) {
			await redis.set(blockKey, '1', { ex: blockSeconds });
			await redis.del(countKey);
			return { locked: true, retryAfterSeconds: blockSeconds };
		}
		return OPEN;
	} catch (error) {
		log.error('consumeCommentAttempt failed', error);
		return OPEN;
	}
}

export async function getLoginLockStatus(ip: string): Promise<LockStatus> {
	const redis = getRedis();
	if (!redis) return OPEN;
	try {
		return await readLock(redis, `rl:login:block:${ip}`);
	} catch (error) {
		log.error('getLoginLockStatus failed', error);
		return OPEN;
	}
}

export async function recordLoginFailure(ip: string): Promise<LockStatus> {
	const redis = getRedis();
	if (!redis) return OPEN;
	const { maxFailures, windowSeconds, blockSeconds } = RATE_LIMIT.login;
	const blockKey = `rl:login:block:${ip}`;
	const countKey = `rl:login:count:${ip}`;
	try {
		const count = await redis.incr(countKey);
		if (count === 1) await redis.expire(countKey, windowSeconds);
		if (count >= maxFailures) {
			await redis.set(blockKey, '1', { ex: blockSeconds });
			await redis.del(countKey);
			return { locked: true, retryAfterSeconds: blockSeconds };
		}
		return OPEN;
	} catch (error) {
		log.error('recordLoginFailure failed', error);
		return OPEN;
	}
}

export async function clearLoginFailures(ip: string): Promise<void> {
	const redis = getRedis();
	if (!redis) return;
	try {
		await redis.del(`rl:login:count:${ip}`);
	} catch (error) {
		log.error('clearLoginFailures failed', error);
	}
}

const VISIT_TOTAL_KEY = 'visits:total';
const VISIT_UNIQUE_KEY = 'visits:unique';
const VISIT_RECENT_KEY = 'visits:recent';
const VISIT_RECENT_MAX = 50;
const VISIT_DEDUP_TTL_SECONDS = 300;

export interface VisitEntry {
	guest: string | null;
	at: number;
}

export interface VisitStats {
	total: number;
	unique: number;
	recent: VisitEntry[];
}

function parseVisitEntries(raw: (VisitEntry | string)[]): VisitEntry[] {
	const parsed: VisitEntry[] = [];
	for (const item of raw) {
		try {
			const entry = typeof item === 'string' ? (JSON.parse(item) as VisitEntry) : item;
			if (entry && typeof entry.at === 'number') {
				parsed.push({ guest: entry.guest ?? null, at: entry.at });
			}
		} catch {
			// Skip malformed entry
		}
	}
	return parsed;
}

function deduplicateRecentVisits(entries: VisitEntry[]): VisitEntry[] {
	const seenGuests = new Set<string>();
	const result: VisitEntry[] = [];
	for (const entry of entries) {
		const normalized = entry.guest?.trim().toLowerCase();
		if (normalized) {
			if (seenGuests.has(normalized)) continue;
			seenGuests.add(normalized);
		}
		result.push(entry);
	}
	return result;
}

/** Records a page visit with atomic cooldown and guest deduplication. Never runs in dev mode. */
export async function recordProductionVisit(ip: string, guestName: string | null): Promise<void> {
	if (dev) return;
	const redis = getRedis();
	if (!redis) return;
	try {
		const normalizedGuest = guestName ? guestName.trim().toLowerCase() : null;
		const dedupKey = normalizedGuest
			? `visits:dedup:guest:${normalizedGuest}`
			: `visits:dedup:ip:${ip}`;

		const acquired = await redis.set(dedupKey, '1', {
			nx: true,
			ex: VISIT_DEDUP_TTL_SECONDS
		});
		if (!acquired) return;

		const entry: VisitEntry = { guest: guestName, at: Date.now() };
		const existingRaw = await redis.lrange<VisitEntry | string>(
			VISIT_RECENT_KEY,
			0,
			VISIT_RECENT_MAX - 1
		);
		const existing = parseVisitEntries(existingRaw);
		const updatedRecent = deduplicateRecentVisits([entry, ...existing]).slice(
			0,
			VISIT_RECENT_MAX
		);

		const pipeline = redis.pipeline();
		pipeline.incr(VISIT_TOTAL_KEY);
		pipeline.pfadd(VISIT_UNIQUE_KEY, ip);
		pipeline.del(VISIT_RECENT_KEY);
		if (updatedRecent.length > 0) {
			pipeline.rpush(
				VISIT_RECENT_KEY,
				...updatedRecent.map((item) => JSON.stringify(item))
			);
		}
		await pipeline.exec();
	} catch (error) {
		log.error('recordProductionVisit failed', error);
	}
}

export async function getVisitStats(): Promise<VisitStats> {
	const empty: VisitStats = { total: 0, unique: 0, recent: [] };
	const redis = getRedis();
	if (!redis) return empty;
	try {
		const [total, unique, recent] = await Promise.all([
			redis.get<number>(VISIT_TOTAL_KEY),
			redis.pfcount(VISIT_UNIQUE_KEY),
			redis.lrange<VisitEntry | string>(VISIT_RECENT_KEY, 0, VISIT_RECENT_MAX - 1)
		]);
		return {
			total: Number(total ?? 0),
			unique,
			recent: deduplicateRecentVisits(parseVisitEntries(recent))
		};
	} catch (error) {
		log.error('getVisitStats failed', error);
		return empty;
	}
}

export async function resetVisitStats(): Promise<boolean> {
	const redis = getRedis();
	if (!redis) return false;
	try {
		await redis.del(VISIT_TOTAL_KEY, VISIT_UNIQUE_KEY, VISIT_RECENT_KEY);
		return true;
	} catch (error) {
		log.error('resetVisitStats failed', error);
		return false;
	}
}

const MAINTENANCE_KEY = 'site:maintenance';
const MAINTENANCE_CACHE_TTL_MS = 5_000;

export interface MaintenanceStatus {
	enabled: boolean;
	updatedAt: number | null;
}

const MAINTENANCE_OFF: MaintenanceStatus = { enabled: false, updatedAt: null };
let maintenanceCache: { value: MaintenanceStatus; expiresAt: number } | null = null;

function parseMaintenanceValue(raw: unknown): MaintenanceStatus {
	if (!raw) return MAINTENANCE_OFF;
	if (raw === '1' || raw === 1 || raw === true || raw === 'true') {
		return { enabled: true, updatedAt: null };
	}
	if (typeof raw === 'string') {
		try {
			const parsed = JSON.parse(raw) as Partial<MaintenanceStatus>;
			return {
				enabled: Boolean(parsed.enabled),
				updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : null
			};
		} catch {
			return MAINTENANCE_OFF;
		}
	}
	if (typeof raw === 'object') {
		const obj = raw as Partial<MaintenanceStatus>;
		return {
			enabled: Boolean(obj.enabled),
			updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : null
		};
	}
	return MAINTENANCE_OFF;
}

/**
 * Reads global maintenance flag from Upstash Redis with short in-memory TTL cache.
 * Fails open (`enabled: false`) when Redis is unconfigured or temporarily unreachable.
 */
export async function getMaintenanceStatus(bypassCache = false): Promise<MaintenanceStatus> {
	const now = Date.now();
	if (!bypassCache && maintenanceCache && maintenanceCache.expiresAt > now) {
		return maintenanceCache.value;
	}

	const redis = getRedis();
	if (!redis) return MAINTENANCE_OFF;

	try {
		const raw = await redis.get<unknown>(MAINTENANCE_KEY);
		const value = parseMaintenanceValue(raw);
		maintenanceCache = { value, expiresAt: now + MAINTENANCE_CACHE_TTL_MS };
		return value;
	} catch (error) {
		log.error('getMaintenanceStatus failed (failing open)', error);
		return MAINTENANCE_OFF;
	}
}

export async function setMaintenanceMode(
	enabled: boolean
): Promise<{ ok: boolean; status: MaintenanceStatus }> {
	const redis = getRedis();
	if (!redis) {
		return { ok: false, status: MAINTENANCE_OFF };
	}

	try {
		if (enabled) {
			const status: MaintenanceStatus = { enabled: true, updatedAt: Date.now() };
			await redis.set(MAINTENANCE_KEY, JSON.stringify(status));
			maintenanceCache = { value: status, expiresAt: Date.now() + MAINTENANCE_CACHE_TTL_MS };
			return { ok: true, status };
		}

		await redis.del(MAINTENANCE_KEY);
		maintenanceCache = {
			value: MAINTENANCE_OFF,
			expiresAt: Date.now() + MAINTENANCE_CACHE_TTL_MS
		};
		return { ok: true, status: MAINTENANCE_OFF };
	} catch (error) {
		log.error('setMaintenanceMode failed', error);
		return { ok: false, status: MAINTENANCE_OFF };
	}
}
