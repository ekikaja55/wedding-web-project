import { dev } from '$app/env';

type Level = 'debug' | 'info' | 'warn' | 'error';

const RANK: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function minLevel(): Level {
	if (dev) return 'debug';
	if (typeof window !== 'undefined') {
		try {
			if (new URLSearchParams(window.location.search).get('debug') === '1') return 'debug';
		} catch {
			// ignore malformed location
		}
		return 'warn';
	}
	return process.env.DEBUG_LOGS === 'true' ? 'debug' : 'info';
}

function emit(level: Level, namespace: string, message: string, data?: unknown) {
	if (RANK[level] < RANK[minLevel()]) return;
	const side = typeof window === 'undefined' ? 'server' : 'client';
	const prefix = `${new Date().toISOString()} [${side}:${namespace}] ${level.toUpperCase()}`;
	const args = data === undefined ? [`${prefix} ${message}`] : [`${prefix} ${message}`, data];
	if (level === 'debug') console.debug(...args);
	else if (level === 'info') console.info(...args);
	else if (level === 'warn') console.warn(...args);
	else console.error(...args);
}

export function createLogger(namespace: string) {
	return {
		debug: (message: string, data?: unknown) => emit('debug', namespace, message, data),
		info: (message: string, data?: unknown) => emit('info', namespace, message, data),
		warn: (message: string, data?: unknown) => emit('warn', namespace, message, data),
		error: (message: string, data?: unknown) => emit('error', namespace, message, data)
	};
}

export type Logger = ReturnType<typeof createLogger>;
