/**
 * Motion & Viewport Observation Utilities
 * - Respects OS `prefers-reduced-motion: reduce`.
 * - Provides lightweight IntersectionObserver illumination for section watermarks.
 * - Cleans up legacy `wedding_perf_mode` sessionStorage key and DOM attribute from older visits.
 */

const LEGACY_STORAGE_KEY = 'wedding_perf_mode';

function clearLegacyLiteModeState() {
	if (typeof window === 'undefined') return;
	try {
		window.sessionStorage.removeItem(LEGACY_STORAGE_KEY);
	} catch {
		// Ignore restricted storage environments
	}
	if (typeof document !== 'undefined') {
		document.documentElement.removeAttribute('data-lite-mode');
	}
}

clearLegacyLiteModeState();

export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined') return false;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lightweight IntersectionObserver helper to illuminate section numerals/pills (`.is-lit`).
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
