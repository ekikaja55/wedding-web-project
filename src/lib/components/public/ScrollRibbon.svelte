<script lang="ts">
	/**
	 * ScrollRibbon — viewport-fixed Canvas 2D bezier ribbon.
	 * Static layers (guide + dashed companion) are cached in lazily created offscreen tiles.
	 * Per-frame work: draw visible tiles + one culled partial Path2D (stroked twice) + node.
	 */
	import { liteMode, prefersReducedMotion } from '#lib/stores/performance.svelte.ts';

	interface Point {
		x: number;
		y: number;
	}
	interface CubicSegment {
		p0: Point;
		p1: Point;
		p2: Point;
		p3: Point;
	}
	interface SamplePoint {
		segIdx: number;
		t: number;
		x: number;
		y: number;
	}
	interface Tile {
		guide: HTMLCanvasElement;
		companion: HTMLCanvasElement;
	}

	let containerEl = $state<HTMLDivElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);

	const SAMPLES_PER_SEG = 48;
	const TILE_H = 800; // CSS px
	const RESIZE_HEIGHT_THRESHOLD = 120; // abaikan perubahan tinggi kecil (address bar mobile)

	function lerpPt(a: Point, b: Point, t: number): Point {
		return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
	}

	function evalCubic(seg: CubicSegment, t: number): Point {
		const u = 1 - t;
		const uu = u * u;
		const tt = t * t;
		const uuu = uu * u;
		const ttt = tt * t;
		return {
			x: uuu * seg.p0.x + 3 * uu * t * seg.p1.x + 3 * u * tt * seg.p2.x + ttt * seg.p3.x,
			y: uuu * seg.p0.y + 3 * uu * t * seg.p1.y + 3 * u * tt * seg.p2.y + ttt * seg.p3.y
		};
	}

	function buildSegments(w: number, h: number, horizontalOffset = 0): CubicSegment[] {
		const isMobile = w < 640;
		const leftX = (isMobile ? w * 0.08 : w * 0.11) + horizontalOffset;
		const rightX = (isMobile ? w * 0.92 : w * 0.89) + horizontalOffset;
		const centerX = w * 0.5 + horizontalOffset;

		const seg = h / 6;
		const y1 = seg * 1;
		const y2 = seg * 2;
		const y3 = seg * 3;
		const y4 = seg * 4;
		const y5 = seg * 5;
		const y0 = 0;
		const y6 = h;

		return [
			{
				p0: { x: rightX, y: y0 },
				p1: { x: rightX, y: y0 + seg * 0.46 },
				p2: { x: leftX, y: y1 - seg * 0.46 },
				p3: { x: leftX, y: y1 }
			},
			{
				p0: { x: leftX, y: y1 },
				p1: { x: leftX, y: y1 + seg * 0.46 },
				p2: { x: rightX, y: y2 - seg * 0.46 },
				p3: { x: rightX, y: y2 }
			},
			{
				p0: { x: rightX, y: y2 },
				p1: { x: rightX, y: y2 + seg * 0.46 },
				p2: { x: leftX, y: y3 - seg * 0.46 },
				p3: { x: leftX, y: y3 }
			},
			{
				p0: { x: leftX, y: y3 },
				p1: { x: leftX, y: y3 + seg * 0.46 },
				p2: { x: rightX, y: y4 - seg * 0.46 },
				p3: { x: rightX, y: y4 }
			},
			{
				p0: { x: rightX, y: y4 },
				p1: { x: rightX, y: y4 + seg * 0.46 },
				p2: { x: leftX, y: y5 - seg * 0.46 },
				p3: { x: leftX, y: y5 }
			},
			{
				p0: { x: leftX, y: y5 },
				p1: { x: leftX, y: y5 + seg * 0.46 },
				p2: { x: centerX, y: y6 - seg * 0.35 },
				p3: { x: centerX, y: y6 }
			}
		];
	}

	function buildPath2D(segments: CubicSegment[]): Path2D {
		const path = new Path2D();
		if (segments.length === 0) return path;
		path.moveTo(segments[0].p0.x, segments[0].p0.y);
		for (const s of segments) {
			path.bezierCurveTo(s.p1.x, s.p1.y, s.p2.x, s.p2.y, s.p3.x, s.p3.y);
		}
		return path;
	}

	function buildLookupTable(segments: CubicSegment[]): SamplePoint[] {
		const samples: SamplePoint[] = [];
		for (let segIdx = 0; segIdx < segments.length; segIdx++) {
			const seg = segments[segIdx];
			const startStep = segIdx === 0 ? 0 : 1;
			for (let step = startStep; step <= SAMPLES_PER_SEG; step++) {
				const t = step / SAMPLES_PER_SEG;
				const pt = evalCubic(seg, t);
				samples.push({ segIdx, t, x: pt.x, y: pt.y });
			}
		}
		return samples;
	}

	function findCurvePositionForY(
		samples: SamplePoint[],
		segments: CubicSegment[],
		targetY: number,
		docHeight: number
	): { segIdx: number; t: number; point: Point } {
		const lastSegIdx = segments.length - 1;
		if (targetY <= 0 || samples.length === 0) {
			return { segIdx: 0, t: 0, point: segments[0].p0 };
		}
		if (targetY >= docHeight) {
			return { segIdx: lastSegIdx, t: 1, point: segments[lastSegIdx].p3 };
		}

		let low = 0;
		let high = samples.length - 1;
		while (low < high - 1) {
			const mid = (low + high) >> 1;
			if (samples[mid].y < targetY) low = mid;
			else high = mid;
		}

		const a = samples[low];
		const b = samples[high];
		const span = Math.max(0.0001, b.y - a.y);
		const frac = Math.max(0, Math.min(1, (targetY - a.y) / span));

		if (a.segIdx === b.segIdx) {
			const t = a.t + (b.t - a.t) * frac;
			return { segIdx: a.segIdx, t, point: evalCubic(segments[a.segIdx], t) };
		}
		const t = b.t * frac;
		return { segIdx: b.segIdx, t, point: evalCubic(segments[b.segIdx], t) };
	}

	/**
	 * Partial curve sebagai Path2D, hanya mulai dari segmen pertama yang
	 * beririsan dengan area terlihat (visTop dalam koordinat dokumen).
	 */
	function buildPartialPath(
		segments: CubicSegment[],
		endSegIdx: number,
		endT: number,
		visTop: number
	): Path2D {
		const path = new Path2D();
		if (segments.length === 0) return path;

		let startIdx = 0;
		for (let i = 0; i < endSegIdx; i++) {
			if (segments[i].p3.y >= visTop) break;
			startIdx = i + 1;
		}
		startIdx = Math.min(startIdx, endSegIdx);

		path.moveTo(segments[startIdx].p0.x, segments[startIdx].p0.y);
		for (let i = startIdx; i < endSegIdx; i++) {
			const s = segments[i];
			path.bezierCurveTo(s.p1.x, s.p1.y, s.p2.x, s.p2.y, s.p3.x, s.p3.y);
		}

		const active = segments[endSegIdx];
		if (endT >= 0.999) {
			path.bezierCurveTo(
				active.p1.x,
				active.p1.y,
				active.p2.x,
				active.p2.y,
				active.p3.x,
				active.p3.y
			);
		} else if (endT > 0.001) {
			const q0 = lerpPt(active.p0, active.p1, endT);
			const q1 = lerpPt(active.p1, active.p2, endT);
			const q2 = lerpPt(active.p2, active.p3, endT);
			const r0 = lerpPt(q0, q1, endT);
			const r1 = lerpPt(q1, q2, endT);
			const s = lerpPt(r0, r1, endT);
			path.bezierCurveTo(q0.x, q0.y, r0.x, r0.y, s.x, s.y);
		}
		return path;
	}

	$effect(() => {
		if (typeof window === 'undefined' || !containerEl || !canvasEl) return;

		const reducedMotion = prefersReducedMotion();
		const ctx = canvasEl.getContext('2d', { alpha: true });
		if (!ctx) return;

		const baseLite = liteMode.active;
		let autoLite = false; // diaktifkan otomatis kalau frame time buruk
		const isLite = () => baseLite || autoLite;
		const maxDpr = () => (autoLite ? 1 : baseLite ? 1.5 : 2);

		let rafId = 0;
		let resizeRafId = 0;
		let docW = 1200;
		let docH = 4800;
		let mainDocTop = 0;
		let vw = window.innerWidth;
		let vh = window.innerHeight || 800;
		let dpr = 1;

		let primarySegments: CubicSegment[] = [];
		let primaryTrackPath = new Path2D();
		let companionTrackPath = new Path2D();
		let lookupSamples: SamplePoint[] = [];
		let primaryGradient: CanvasGradient | null = null;
		let haloGradient: CanvasGradient | null = null;

		// Tile cache (LRU)
		const tiles = new Map<number, Tile>();
		let maxTiles = 4;

		let lastScrollY = window.scrollY;
		let lastTime = performance.now();
		let currentSwayX = 0;
		let targetSwayX = 0;

		// Frame time monitor
		let lastRenderTs = 0;
		let frameEma = 16.7;
		let slowFrames = 0;

		const clearTiles = () => {
			for (const t of tiles.values()) {
				t.guide.width = 0;
				t.guide.height = 0;
				t.companion.width = 0;
				t.companion.height = 0;
			}
			tiles.clear();
		};

		const makeLayer = () => {
			const c = document.createElement('canvas');
			c.width = Math.ceil(docW * dpr);
			c.height = Math.ceil(TILE_H * dpr);
			return c;
		};

		const getTile = (index: number): Tile => {
			const cached = tiles.get(index);
			if (cached) {
				// refresh LRU
				tiles.delete(index);
				tiles.set(index, cached);
				return cached;
			}

			const guide = makeLayer();
			const companion = makeLayer();
			const yOffset = -index * TILE_H;

			const gctx = guide.getContext('2d')!;
			gctx.setTransform(dpr, 0, 0, dpr, 0, yOffset * dpr);
			gctx.strokeStyle = 'rgba(186, 111, 77, 0.24)';
			gctx.lineWidth = 1.35;
			gctx.stroke(primaryTrackPath);

			const cctx = companion.getContext('2d')!;
			cctx.setTransform(dpr, 0, 0, dpr, 0, yOffset * dpr);
			cctx.strokeStyle = 'rgba(142, 65, 46, 0.38)';
			cctx.lineWidth = 1.75;
			cctx.lineCap = 'round';
			cctx.setLineDash([9, 11]);
			cctx.stroke(companionTrackPath);

			const tile = { guide, companion };
			tiles.set(index, tile);

			while (tiles.size > maxTiles) {
				const oldestKey = tiles.keys().next().value as number;
				const old = tiles.get(oldestKey)!;
				old.guide.width = 0;
				old.guide.height = 0;
				old.companion.width = 0;
				old.companion.height = 0;
				tiles.delete(oldestKey);
			}
			return tile;
		};

		const rebuildGeometry = () => {
			if (!containerEl || !canvasEl) return;
			const rect = containerEl.getBoundingClientRect();
			docW = Math.max(320, Math.round(rect.width));
			docH = Math.max(1800, Math.round(rect.height));
			mainDocTop = rect.top + window.scrollY;

			vw = window.innerWidth;
			vh = window.innerHeight || 800;
			dpr = Math.min(window.devicePixelRatio || 1, maxDpr());

			// Hanya set kalau berubah (set width/height = realokasi + reset state)
			const nextW = Math.round(vw * dpr);
			const nextH = Math.round(vh * dpr);
			if (canvasEl.width !== nextW) canvasEl.width = nextW;
			if (canvasEl.height !== nextH) canvasEl.height = nextH;

			primarySegments = buildSegments(docW, docH, 0);
			const companionSegments = buildSegments(docW, docH, docW < 640 ? 18 : 34);
			primaryTrackPath = buildPath2D(primarySegments);
			companionTrackPath = buildPath2D(companionSegments);
			lookupSamples = buildLookupTable(primarySegments);

			clearTiles();
			maxTiles = Math.ceil(vh / TILE_H) + 2;

			const pGrad = ctx.createLinearGradient(0, 0, 0, docH);
			pGrad.addColorStop(0, 'rgba(142, 65, 46, 0.78)');
			pGrad.addColorStop(0.35, 'rgba(186, 111, 77, 0.88)');
			pGrad.addColorStop(0.7, 'rgba(142, 65, 46, 0.84)');
			pGrad.addColorStop(1, 'rgba(142, 65, 46, 0.80)');
			primaryGradient = pGrad;

			const hGrad = ctx.createLinearGradient(0, 0, 0, docH);
			hGrad.addColorStop(0, 'rgba(186, 111, 77, 0.18)');
			hGrad.addColorStop(0.5, 'rgba(142, 65, 46, 0.22)');
			hGrad.addColorStop(1, 'rgba(186, 111, 77, 0.18)');
			haloGradient = hGrad;
		};

		const monitorFrame = (now: number) => {
			if (baseLite || autoLite || reducedMotion) return;
			if (lastRenderTs !== 0) {
				const gap = now - lastRenderTs;
				// hanya hitung saat scroll kontinu (gap kecil)
				if (gap < 100) {
					frameEma = frameEma * 0.9 + gap * 0.1;
					if (frameEma > 26) slowFrames++;
					else slowFrames = Math.max(0, slowFrames - 1);
				}
			}
			lastRenderTs = now;

			if (slowFrames > 45) {
				autoLite = true;
				rebuildGeometry();
			}
		};

		const renderFrame = () => {
			rafId = 0;
			if (!canvasEl || primarySegments.length === 0) return;

			const now = performance.now();
			monitorFrame(now);

			const lite = isLite();
			const scrollY = window.scrollY;
			const containerTopViewport = mainDocTop - scrollY;
			const containerBottomViewport = containerTopViewport + docH;

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, vw, vh);

			if (containerBottomViewport <= 0 || containerTopViewport >= vh) return;

			const clipTop = Math.max(0, containerTopViewport);
			const clipBottom = Math.min(vh, containerBottomViewport);
			if (clipBottom <= clipTop) return;

			// Rentang terlihat dalam koordinat dokumen (container)
			const visTop = clipTop - containerTopViewport;
			const visBottom = clipBottom - containerTopViewport;

			ctx.save();
			ctx.beginPath();
			ctx.rect(0, clipTop, vw, clipBottom - clipTop);
			ctx.clip();
			ctx.translate(0, containerTopViewport);

			// Sway
			if (!lite && !reducedMotion) {
				const dt = Math.max(16, now - lastTime);
				const dy = scrollY - lastScrollY;
				if (Math.abs(dy) > 0.2) {
					const velocity = Math.max(-2200, Math.min(2200, (dy / dt) * 1000));
					targetSwayX = (velocity / 2200) * 14;
				} else {
					targetSwayX *= 0.85;
				}
				currentSwayX += (targetSwayX - currentSwayX) * 0.18;
			} else {
				currentSwayX = 0;
				targetSwayX = 0;
			}
			lastScrollY = scrollY;
			lastTime = now;

			// 1 + 2. Static layers dari tile cache (guide + companion dashed)
			const firstTile = Math.max(0, Math.floor(visTop / TILE_H));
			const lastTile = Math.floor(Math.max(0, visBottom - 0.01) / TILE_H);
			const swayX = Math.abs(currentSwayX) > 0.05 ? currentSwayX : 0;

			for (let i = firstTile; i <= lastTile; i++) {
				const tile = getTile(i);
				const y = i * TILE_H;
				ctx.drawImage(tile.guide, 0, y, docW, TILE_H);
				ctx.drawImage(tile.companion, swayX, y, docW, TILE_H);
			}

			const primaryWidth = docW < 640 ? 3.2 : 4.2;
			const glowWidth = docW < 640 ? 10 : 14;
			ctx.lineCap = 'round';
			ctx.setLineDash([]);

			if (reducedMotion) {
				if (primaryGradient) {
					ctx.strokeStyle = primaryGradient;
					ctx.lineWidth = primaryWidth;
					ctx.stroke(primaryTrackPath);
				}
				ctx.restore();
				return;
			}

			const scrollable = Math.max(1, docH - vh);
			const scrolled = Math.max(0, -containerTopViewport);
			const scrollRatio = Math.max(0, Math.min(1, scrolled / scrollable));
			const focalOffset = vh * (0.32 + scrollRatio * 0.68);
			const targetY = Math.max(140, Math.min(docH, scrolled + focalOffset));

			const { segIdx, t, point } = findCurvePositionForY(
				lookupSamples,
				primarySegments,
				targetY,
				docH
			);

			// Satu Path2D (culled), dipakai untuk halo dan primary
			const partial = buildPartialPath(primarySegments, segIdx, t, visTop - 40);

			// 3. Halo (dilewati di lite)
			if (!lite && haloGradient) {
				ctx.strokeStyle = haloGradient;
				ctx.lineWidth = glowWidth;
				ctx.stroke(partial);
			}

			// 4. Primary
			if (primaryGradient) {
				ctx.strokeStyle = primaryGradient;
				ctx.lineWidth = primaryWidth;
				ctx.stroke(partial);
			}

			// 5. Node
			ctx.beginPath();
			ctx.arc(point.x, point.y, 13, 0, Math.PI * 2);
			ctx.fillStyle = 'rgba(186, 111, 77, 0.22)';
			ctx.fill();

			ctx.beginPath();
			ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
			ctx.fillStyle = '#FAF6F0';
			ctx.fill();
			ctx.lineWidth = 2.2;
			ctx.strokeStyle = '#8E412E';
			ctx.stroke();

			ctx.beginPath();
			ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
			ctx.fillStyle = '#8E412E';
			ctx.fill();

			ctx.restore();

			if (!lite && (Math.abs(targetSwayX) > 0.1 || Math.abs(currentSwayX) > 0.1)) {
				scheduleRender();
			}
		};

		const scheduleRender = () => {
			if (rafId === 0) rafId = window.requestAnimationFrame(renderFrame);
		};

		// Resize di-debounce lewat rAF + diabaikan kalau tidak berarti
		const handleResize = () => {
			if (resizeRafId !== 0) return;
			resizeRafId = window.requestAnimationFrame(() => {
				resizeRafId = 0;
				if (!containerEl) return;
				const rect = containerEl.getBoundingClientRect();
				const w = Math.max(320, Math.round(rect.width));
				const h = Math.max(1800, Math.round(rect.height));
				const iw = window.innerWidth;
				const ih = window.innerHeight || 800;

				const widthChanged = iw !== vw || w !== docW;
				const docHeightChanged = h !== docH;
				const viewportHeightJump = Math.abs(ih - vh) > RESIZE_HEIGHT_THRESHOLD;

				if (!widthChanged && !docHeightChanged && !viewportHeightJump) return;

				rebuildGeometry();
				lastRenderTs = 0;
				scheduleRender();
			});
		};

		rebuildGeometry();
		renderFrame();

		const ro = new ResizeObserver(handleResize);
		ro.observe(containerEl);

		window.addEventListener('scroll', scheduleRender, { passive: true });
		window.addEventListener('resize', handleResize, { passive: true });

		return () => {
			if (rafId !== 0) window.cancelAnimationFrame(rafId);
			if (resizeRafId !== 0) window.cancelAnimationFrame(resizeRafId);
			ro.disconnect();
			window.removeEventListener('scroll', scheduleRender);
			window.removeEventListener('resize', handleResize);
			clearTiles();
		};
	});
</script>

<!-- Container hanya sebagai pengukur ukuran dokumen: tanpa overflow-hidden -->
<div
	bind:this={containerEl}
	data-testid="scroll-spline-ribbon"
	aria-hidden="true"
	class="pointer-events-none absolute inset-0 z-0 select-none"
></div>

<!-- Canvas fixed di luar container agar tidak ter-clip / memicu repaint tambahan -->
<canvas
	bind:this={canvasEl}
	aria-hidden="true"
	class="pointer-events-none fixed inset-0 z-0 h-dvh w-full select-none"
	style="contain: strict; will-change: transform;"
></canvas>
