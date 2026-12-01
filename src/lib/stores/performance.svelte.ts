/**
 * Reactive Performance & Lite Mode Store (Svelte 5 Runes)
 * - Auto-activates Lite Mode before heavy animations mount when low-end hardware
 *   (<= 4 CPU cores or <= 4 GB RAM) or `?perf=low` / `?lite=1` is detected.
 * - Supports explicit opt-out (`?lite=0` / `?perf=full` or user toggle) and runtime
 *   FPS fallback probing for mid-tier devices that drop below 40 FPS.
 */

const STORAGE_KEY = 'wedding_perf_mode';

function detectInitialMode(): { lite: boolean; lowEnd: boolean; userOverride: boolean } {
	if (typeof window === 'undefined') {
		return { lite: false, lowEnd: false, userOverride: false };
	}

	const params = new URLSearchParams(window.location.search);
	if (params.get('perf') === 'low' || params.get('lite') === '1') {
		return { lite: true, lowEnd: true, userOverride: true };
	}
	if (params.get('perf') === 'full' || params.get('lite') === '0') {
		return { lite: false, lowEnd: false, userOverride: true };
	}

	try {
		const saved = window.sessionStorage.getItem(STORAGE_KEY);
		if (saved === 'lite') {
			return { lite: true, lowEnd: true, userOverride: true };
		}
		if (saved === 'full') {
			return { lite: false, lowEnd: false, userOverride: true };
		}
	} catch {
		// Ignore restricted storage environments
	}

	const nav = window.navigator as Navigator & { deviceMemory?: number };
	const cores = nav.hardwareConcurrency ?? 8;
	const memory = nav.deviceMemory ?? 8;
	const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const isLowEnd = cores <= 4 || memory <= 4 || prefersReduced;

	return { lite: isLowEnd, lowEnd: isLowEnd, userOverride: false };
}

const initial = detectInitialMode();

let active = $state(initial.lite);
let lowEndDetected = $state(initial.lowEnd);
let userDeclined = $state(false);

function syncDomAttribute(isLite: boolean) {
	if (typeof document === 'undefined') return;
	if (isLite) {
		document.documentElement.setAttribute('data-lite-mode', 'true');
	} else {
		document.documentElement.removeAttribute('data-lite-mode');
	}
}

syncDomAttribute(initial.lite);

export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined') return false;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const liteMode = {
	get active() {
		return active;
	},
	get lowEndDetected() {
		return lowEndDetected;
	},
	get userDeclined() {
		return userDeclined;
	},
	sync() {
		const next = detectInitialMode();
		active = next.lite;
		lowEndDetected = next.lowEnd;
		syncDomAttribute(active);
	},
	markLowEnd() {
		lowEndDetected = true;
	},
	enable(persist = true) {
		active = true;
		userDeclined = false;
		syncDomAttribute(true);
		if (persist && typeof window !== 'undefined') {
			try {
				window.sessionStorage.setItem(STORAGE_KEY, 'lite');
			} catch {
				// Ignore storage failures
			}
		}
	},
	disable(persist = true) {
		active = false;
		userDeclined = true;
		syncDomAttribute(false);
		if (persist && typeof window !== 'undefined') {
			try {
				window.sessionStorage.setItem(STORAGE_KEY, 'full');
			} catch {
				// Ignore storage failures
			}
		}
	},
	toggle() {
		if (active) {
			this.disable(true);
		} else {
			this.enable(true);
		}
	}
};

/**
 * Lightweight IntersectionObserver helper to illuminate section numerals/pills (`.is-lit`)
 * without registering GSAP ScrollTrigger listeners when Lite Mode or reduced motion is active.
 */
export function observeSectionLit(
	sectionEl: HTMLElement,
	onChange: (lit: boolean) => void
): () => void {
	if (typeof IntersectionObserver === 'undefined') {
		onChange(true);
		return () => {};
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				onChange(entry.isIntersecting);
			}
		},
		{
			rootMargin: '-28% 0px -28% 0px',
			threshold: 0
		}
	);

	observer.observe(sectionEl);
	return () => observer.disconnect();
}
