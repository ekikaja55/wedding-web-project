/**
 * Reactive Toast Notification Store (Svelte 5 Runes)
 * Complies with antislop R-27 / R-39 (accessible live region feedback, non-color-only signaling).
 */
export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
	id: number;
	kind: ToastKind;
	message: string;
	durationMs: number;
}

let nextId = 1;
let items = $state<ToastItem[]>([]);
const timers: Record<number, ReturnType<typeof setTimeout> | undefined> = {};

function dismiss(id: number) {
	const timer = timers[id];
	if (timer !== undefined) {
		clearTimeout(timer);
		delete timers[id];
	}
	items = items.filter((item) => item.id !== id);
}

function push(kind: ToastKind, message: string, durationMs = 4200): number {
	const id = nextId++;
	items = [...items, { id, kind, message, durationMs }];
	if (durationMs > 0 && typeof window !== 'undefined') {
		timers[id] = setTimeout(() => dismiss(id), durationMs);
	}
	return id;
}

export const toast = {
	get items() {
		return items;
	},
	success: (message: string, durationMs?: number) => push('success', message, durationMs),
	error: (message: string, durationMs?: number) => push('error', message, durationMs),
	info: (message: string, durationMs?: number) => push('info', message, durationMs),
	dismiss
};
