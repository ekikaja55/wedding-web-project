<script lang="ts">
	/**
	 * FloralOrnament: line-art floral flourish.
	 * - divider: horizontal vine with a central bloom (symmetric)
	 * - corner: spray hugging a top-left corner (mirror with -scale-x-100 / -scale-y-100)
	 * Color follows currentColor. Stroke paths carry [data-orn-path] so a parent can
	 * "draw" them in via stroke-dashoffset.
	 */
	interface Props {
		variant?: 'divider' | 'corner';
		size?: number; // rendered width in px
		class?: string;
	}

	let { variant = 'divider', size = 240, class: className = '' }: Props = $props();

	const petals = [0, 72, 144, 216, 288];
</script>

{#snippet bloom(cx: number, cy: number, s: number)}
	<g transform="translate({cx} {cy}) scale({s})">
		{#each petals as a (a)}
			<ellipse
				cx="0"
				cy="-9"
				rx="5"
				ry="9"
				transform="rotate({a})"
				fill="currentColor"
				fill-opacity="0.14"
				stroke="currentColor"
				stroke-width="1"
				vector-effect="non-scaling-stroke"
			/>
		{/each}
		<circle r="2.6" fill="currentColor" />
	</g>
{/snippet}

{#if variant === 'divider'}
	<svg
		viewBox="0 0 240 40"
		width={size}
		height={size / 6}
		fill="none"
		aria-hidden="true"
		focusable="false"
		class={className}
	>
		{#each [false, true] as mirrored (mirrored)}
			<g transform={mirrored ? 'translate(240 0) scale(-1 1)' : undefined}>
				<path
					data-orn-path
					pathLength="1"
					d="M 108 20 C 94 20, 88 11, 72 13 C 58 15, 54 25, 38 23 C 28 22, 18 20, 4 20"
					stroke="currentColor"
					stroke-width="1.1"
					stroke-linecap="round"
					vector-effect="non-scaling-stroke"
				/>
				<path
					d="M 90 14 C 86 5, 77 4, 73 8 C 77 13, 84 15, 90 14 Z"
					fill="currentColor"
					fill-opacity="0.18"
					stroke="currentColor"
					stroke-width="1"
					vector-effect="non-scaling-stroke"
				/>
				<path
					d="M 62 21 C 60 30, 52 33, 47 30 C 49 24, 55 21, 62 21 Z"
					fill="currentColor"
					fill-opacity="0.18"
					stroke="currentColor"
					stroke-width="1"
					vector-effect="non-scaling-stroke"
				/>
				<path
					d="M 30 21 C 27 13, 20 11, 15 14 C 18 19, 24 22, 30 21 Z"
					fill="currentColor"
					fill-opacity="0.18"
					stroke="currentColor"
					stroke-width="1"
					vector-effect="non-scaling-stroke"
				/>
				<circle cx="4" cy="20" r="1.6" fill="currentColor" />
			</g>
		{/each}
		{@render bloom(120, 20, 0.95)}
	</svg>
{:else}
	<svg
		viewBox="0 0 160 160"
		width={size}
		height={size}
		fill="none"
		aria-hidden="true"
		focusable="false"
		class={className}
	>
		<!-- Main stem hugging the corner -->
		<path
			data-orn-path
			pathLength="1"
			d="M 6 130 C 10 70, 40 30, 130 6"
			stroke="currentColor"
			stroke-width="1.1"
			stroke-linecap="round"
			vector-effect="non-scaling-stroke"
		/>
		<!-- Branch to main bloom -->
		<path
			data-orn-path
			pathLength="1"
			d="M 36 54 C 36 46, 34 42, 34 34"
			stroke="currentColor"
			stroke-width="1.1"
			stroke-linecap="round"
			vector-effect="non-scaling-stroke"
		/>
		<!-- Leaves -->
		<path
			d="M 24 70 C 12 66, 8 56, 12 48 C 22 52, 27 60, 24 70 Z"
			fill="currentColor"
			fill-opacity="0.18"
			stroke="currentColor"
			stroke-width="1"
			vector-effect="non-scaling-stroke"
		/>
		<path
			d="M 66 30 C 66 20, 74 14, 82 14 C 82 24, 76 30, 66 30 Z"
			fill="currentColor"
			fill-opacity="0.18"
			stroke="currentColor"
			stroke-width="1"
			vector-effect="non-scaling-stroke"
		/>
		<path
			d="M 10 100 C 20 96, 26 88, 24 80 C 16 84, 10 92, 10 100 Z"
			fill="currentColor"
			fill-opacity="0.18"
			stroke="currentColor"
			stroke-width="1"
			vector-effect="non-scaling-stroke"
		/>
		<path
			d="M 100 20 C 94 30, 104 38, 112 36 C 112 28, 108 22, 100 20 Z"
			fill="currentColor"
			fill-opacity="0.18"
			stroke="currentColor"
			stroke-width="1"
			vector-effect="non-scaling-stroke"
		/>
		<!-- Blooms -->
		{@render bloom(34, 34, 0.9)}
		{@render bloom(14, 114, 0.42)}
		{@render bloom(114, 14, 0.42)}
	</svg>
{/if}
