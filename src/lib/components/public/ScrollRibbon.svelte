<script lang="ts">
	/**
	 * ScrollRibbon — High-Visibility 1:1 Pixel-Coordinate Flowing Architectural Bezier Curve
	 * Driven by a direct viewport-tracked RAF scroll observer with monotonic Y-to-arc-length
	 * binary search so the ribbon tip is always locked inside the user's active mobile or
	 * desktop viewport from the very first pixel of scroll (#hero 00 through #gift 05).
	 */
	import { gsap } from 'gsap';

	let containerEl = $state<HTMLDivElement | null>(null);
	let primaryPathEl = $state<SVGPathElement | null>(null);
	let glowPathEl = $state<SVGPathElement | null>(null);
	let companionPathEl = $state<SVGPathElement | null>(null);
	let nibGroupEl = $state<SVGGElement | null>(null);

	let viewWidth = $state(1200);
	let viewHeight = $state(4800);

	/**
	 * Builds a smooth, continuous cubic-bezier S-curve in true 1:1 pixel coordinates
	 * so curves never flatten or distort across mobile (390px) or desktop (1440px).
	 */
	function buildCurvePath(w: number, h: number, horizontalOffset = 0): string {
		const isMobile = w < 640;
		const leftX = (isMobile ? w * 0.08 : w * 0.11) + horizontalOffset;
		const rightX = (isMobile ? w * 0.92 : w * 0.89) + horizontalOffset;
		const centerX = w * 0.5 + horizontalOffset;

		const seg = h / 6;
		const y0 = 0;
		const y1 = seg * 1;
		const y2 = seg * 2;
		const y3 = seg * 3;
		const y4 = seg * 4;
		const y5 = seg * 5;
		const y6 = h;

		return [
			`M ${rightX.toFixed(1)} ${y0}`,
			`C ${rightX.toFixed(1)} ${(y0 + seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${(y1 - seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${y1.toFixed(1)}`,
			`C ${leftX.toFixed(1)} ${(y1 + seg * 0.46).toFixed(1)}, ${rightX.toFixed(1)} ${(y2 - seg * 0.46).toFixed(1)}, ${rightX.toFixed(1)} ${y2.toFixed(1)}`,
			`C ${rightX.toFixed(1)} ${(y2 + seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${(y3 - seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${y3.toFixed(1)}`,
			`C ${leftX.toFixed(1)} ${(y3 + seg * 0.46).toFixed(1)}, ${rightX.toFixed(1)} ${(y4 - seg * 0.46).toFixed(1)}, ${rightX.toFixed(1)} ${y4.toFixed(1)}`,
			`C ${rightX.toFixed(1)} ${(y4 + seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${(y5 - seg * 0.46).toFixed(1)}, ${leftX.toFixed(1)} ${y5.toFixed(1)}`,
			`C ${leftX.toFixed(1)} ${(y5 + seg * 0.46).toFixed(1)}, ${centerX.toFixed(1)} ${(y6 - seg * 0.35).toFixed(1)}, ${centerX.toFixed(1)} ${y6.toFixed(1)}`
		].join(' ');
	}

	const primaryD = $derived(buildCurvePath(viewWidth, viewHeight, 0));
	const companionD = $derived(buildCurvePath(viewWidth, viewHeight, viewWidth < 640 ? 18 : 34));
	const primaryStrokeWidth = $derived(viewWidth < 640 ? 3.2 : 4.2);
	const glowStrokeWidth = $derived(viewWidth < 640 ? 10 : 14);

	/**
	 * Finds the exact arc length along the monotonic bezier path corresponding to a vertical Y coordinate.
	 */
	function findArcLengthForY(path: SVGPathElement, totalLen: number, targetY: number): number {
		if (targetY <= 0) return 0;
		if (targetY >= viewHeight) return totalLen;

		let low = 0;
		let high = totalLen;
		for (let i = 0; i < 10; i++) {
			const mid = (low + high) * 0.5;
			const pt = path.getPointAtLength(mid);
			if (pt.y < targetY) {
				low = mid;
			} else {
				high = mid;
			}
		}
		return (low + high) * 0.5;
	}

	// Direct Viewport-Tracked RAF Loop + ResizeObserver (Immune to CurtainGate overflow:hidden)
	$effect(() => {
		if (
			typeof window === 'undefined' ||
			!containerEl ||
			!primaryPathEl ||
			!glowPathEl ||
			!companionPathEl
		) {
			return;
		}
		void primaryD;

		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let rafId = 0;
		let lastScrollY = window.scrollY;
		let lastTime = performance.now();

		const syncRibbonToViewport = () => {
			rafId = 0;
			if (!containerEl || !primaryPathEl || !glowPathEl) return;

			const rect = containerEl.getBoundingClientRect();
			const nextW = Math.max(320, Math.round(rect.width));
			const nextH = Math.max(1800, Math.round(rect.height));
			if (nextW !== viewWidth || nextH !== viewHeight) {
				viewWidth = nextW;
				viewHeight = nextH;
			}

			const totalLen = primaryPathEl.getTotalLength();
			if (totalLen <= 0) return;

			if (prefersReduced) {
				gsap.set([primaryPathEl, glowPathEl], {
					strokeDasharray: totalLen,
					strokeDashoffset: 0
				});
				return;
			}

			const vh = window.innerHeight || 800;
			const scrollable = Math.max(1, rect.height - vh);
			const scrolled = Math.max(0, -rect.top);
			const scrollRatio = Math.max(0, Math.min(1, scrolled / scrollable));

			// Target Y sits inside the active viewport focal plane (32% at top -> 100% at bottom)
			const focalOffset = vh * (0.32 + scrollRatio * 0.68);
			const targetY = Math.max(140, Math.min(rect.height, scrolled + focalOffset));

			const drawnLen = findArcLengthForY(primaryPathEl, totalLen, targetY);
			const drawOffset = Math.max(0, totalLen - drawnLen);

			gsap.set([primaryPathEl, glowPathEl], {
				strokeDasharray: totalLen,
				strokeDashoffset: drawOffset
			});

			if (nibGroupEl) {
				const pt = primaryPathEl.getPointAtLength(drawnLen);
				nibGroupEl.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
			}

			// Velocity sway on companion thread (skipped when Lite Mode is active)
			const isLiteMode =
				document.documentElement.getAttribute('data-lite-mode') === 'true';
			if (companionPathEl && !isLiteMode) {
				const now = performance.now();
				const dt = Math.max(16, now - lastTime);
				const dy = window.scrollY - lastScrollY;
				lastScrollY = window.scrollY;
				lastTime = now;

				const velocity = Math.max(-2200, Math.min(2200, (dy / dt) * 1000));
				const swayX = (velocity / 2200) * 14;
				gsap.to(companionPathEl, {
					x: swayX,
					duration: 0.42,
					ease: 'power2.out',
					overwrite: 'auto'
				});
			}
		};

		const scheduleSync = () => {
			if (rafId === 0) {
				rafId = window.requestAnimationFrame(syncRibbonToViewport);
			}
		};

		syncRibbonToViewport();

		const ro = new ResizeObserver(() => {
			scheduleSync();
		});
		ro.observe(containerEl);

		window.addEventListener('scroll', scheduleSync, { passive: true });
		window.addEventListener('resize', scheduleSync, { passive: true });

		return () => {
			if (rafId !== 0) window.cancelAnimationFrame(rafId);
			ro.disconnect();
			window.removeEventListener('scroll', scheduleSync);
			window.removeEventListener('resize', scheduleSync);
		};
	});
</script>

<div
	bind:this={containerEl}
	data-testid="scroll-spline-ribbon"
	aria-hidden="true"
	class="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
>
	<svg
		viewBox="0 0 {viewWidth} {viewHeight}"
		class="h-full w-full"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<defs>
			<linearGradient id="arch-curve-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
				<stop offset="0%" stop-color="#8E412E" stop-opacity="0.78" />
				<stop offset="35%" stop-color="#BA6F4D" stop-opacity="0.88" />
				<stop offset="70%" stop-color="#8E412E" stop-opacity="0.84" />
				<stop offset="100%" stop-color="#8E412E" stop-opacity="0.80" />
			</linearGradient>

			<linearGradient id="arch-curve-halo" x1="0%" y1="0%" x2="0%" y2="100%">
				<stop offset="0%" stop-color="#BA6F4D" stop-opacity="0.18" />
				<stop offset="50%" stop-color="#8E412E" stop-opacity="0.22" />
				<stop offset="100%" stop-color="#BA6F4D" stop-opacity="0.18" />
			</linearGradient>
		</defs>

		<!-- Architectural Guide Track (Always visible subtle background trace) -->
		<path
			d={primaryD}
			stroke="#BA6F4D"
			stroke-opacity="0.24"
			stroke-width="1.35"
		/>

		<!-- Companion Velocity-Reactive Dashed Calligraphy Thread -->
		<path
			bind:this={companionPathEl}
			d={companionD}
			stroke="#8E412E"
			stroke-opacity="0.38"
			stroke-width="1.75"
			stroke-dasharray="9 11"
			stroke-linecap="round"
		/>

		<!-- Luminous Halo Stroke (Drawn simultaneously with the primary ribbon) -->
		<path
			bind:this={glowPathEl}
			d={primaryD}
			stroke="url(#arch-curve-halo)"
			stroke-width={glowStrokeWidth}
			stroke-linecap="round"
		/>

		<!-- Bold Primary Scroll-Scrubbed Flowing Curved Line (Zero Distortion) -->
		<path
			bind:this={primaryPathEl}
			d={primaryD}
			stroke="url(#arch-curve-gradient)"
			stroke-width={primaryStrokeWidth}
			stroke-linecap="round"
		/>

		<!-- Double-Ring Luminous Ink Node at the Active Curve Tip -->
		<g bind:this={nibGroupEl} transform="translate({viewWidth * 0.88}, 140)">
			<circle r="13" fill="#BA6F4D" fill-opacity="0.22" />
			<circle r="8" fill="#FAF6F0" stroke="#8E412E" stroke-width="2.2" />
			<circle r="3.5" fill="#8E412E" />
		</g>
	</svg>
</div>
