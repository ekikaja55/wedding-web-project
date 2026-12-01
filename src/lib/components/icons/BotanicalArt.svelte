<script lang="ts">
	/**
	 * Authentic Craftwork Botanical Line-Art Vector Ornaments
	 * - rose-boutonniere: Craftwork Asset #58963 (Vintage Wedding Illustration Set)
	 * - floral-stem: Craftwork Asset #59482 (Vintage Culture Illustration Set)
	 * Rendered via cached SVG alpha mask + `currentColor` background so the browser
	 * rasterizes each dense illustration once instead of parsing 116KB of inline DOM paths
	 * across multiple instances.
	 */
	import roseBoutonniereUrl from '#lib/assets/craftwork/botanical-rose-boutonniere.svg';
	import floralStemUrl from '#lib/assets/craftwork/hand-drawn-floral-stem.svg';

	interface Props {
		variant?: 'rose-boutonniere' | 'floral-stem';
		size?: number;
		flip?: boolean;
		class?: string;
	}

	let {
		variant = 'rose-boutonniere',
		size = 120,
		flip = false,
		class: className = ''
	}: Props = $props();

	const maskUrl = $derived(
		variant === 'floral-stem' ? `url("${floralStemUrl}")` : `url("${roseBoutonniereUrl}")`
	);
</script>

<span
	aria-hidden="true"
	class="pointer-events-none inline-block shrink-0 select-none {flip ? '-scale-x-100' : ''} {className}"
	style="
		width: {size}px;
		height: {size}px;
		background-color: currentColor;
		-webkit-mask-image: {maskUrl};
		mask-image: {maskUrl};
		-webkit-mask-size: contain;
		mask-size: contain;
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-position: center;
		mask-position: center;
	"
></span>
