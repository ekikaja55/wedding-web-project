<script lang="ts">
	/**
	 * Bespoke Architectural Monogram Crest (`A & J`)
	 * Built with Swiss hairline geometry, asymmetric arch framing, and an optional circular date ring.
	 */
	import { COUPLE } from '#lib/constants.ts';

	interface Props {
		size?: 'sm' | 'md' | 'lg';
		showRing?: boolean;
		class?: string;
	}

	let { size = 'md', showRing = true, class: className = '' }: Props = $props();

	const dimensions = {
		sm: 'w-20 h-20',
		md: 'w-36 h-36',
		lg: 'w-48 h-48 sm:w-56 sm:h-56'
	} as const;
</script>

<div
	class="relative inline-flex items-center justify-center select-none {dimensions[size]} {className}"
	aria-hidden="true"
>
	<!-- Outer Asymmetric Offset Frame -->
	<div class="pointer-events-none absolute inset-1 border border-hairline"></div>
	<div class="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 border border-accent-cinnamon/60"></div>

	<!-- Architectural Arch & Circular Coordinate Ring -->
	<svg viewBox="0 0 200 200" class="h-full w-full text-ink-brand" fill="none">
		<defs>
			<path
				id="aj-crest-orbit"
				d="M 100, 100 m -76, 0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
			/>
		</defs>

		<!-- Architectural Arch Line -->
		<path
			d="M44 162V94C44 63.072 69.072 38 100 38C130.928 38 156 63.072 156 94V162"
			stroke="currentColor"
			stroke-width="1"
			stroke-opacity="0.45"
		/>
		<line x1="32" y1="162" x2="168" y2="162" stroke="currentColor" stroke-width="1" stroke-opacity="0.45" />

		<!-- Precision Corner Crosshairs -->
		<path d="M18 26V18H26" stroke="currentColor" stroke-width="1.25" />
		<path d="M182 26V18H174" stroke="currentColor" stroke-width="1.25" />
		<path d="M18 174V182H26" stroke="currentColor" stroke-width="1.25" />
		<path d="M182 174V182H174" stroke="currentColor" stroke-width="1.25" />

		{#if showRing}
			<g class=" origin-center animate-seal-slow">
				<text
					fill="currentColor"
					class="font-mono text-[8.5px] tracking-[0.28em] uppercase opacity-75"
				>
					<textPath href="#aj-crest-orbit" startOffset="0%">
						THE UNION OF ALKINDI &amp; JILAN / 13 . 12 . 2026 / DENPASAR BALI /
					</textPath>
				</text>
			</g>
		{/if}
	</svg>

	<!-- Center Monogram Glyphs -->
	<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
		<div class="flex items-baseline gap-1.5 font-display-title text-ink-primary">
			<span class={size === 'sm' ? 'text-xl' : size === 'md' ? 'text-3xl' : 'text-4xl sm:text-5xl'}>
				{COUPLE.groom.initial}
			</span>
			<span
				class="font-editorial-italic text-ink-brand {size === 'sm'
					? 'text-base'
					: size === 'md'
						? 'text-2xl'
						: 'text-3xl'}"
			>
				&amp;
			</span>
			<span class={size === 'sm' ? 'text-xl' : size === 'md' ? 'text-3xl' : 'text-4xl sm:text-5xl'}>
				{COUPLE.bride.initial}
			</span>
		</div>
	</div>
</div>
