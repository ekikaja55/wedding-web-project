<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { ACTIVE_FONT_PRESET, SITE } from '#lib/constants.ts';
	import Toast from '#lib/components/ui/Toast.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="description" content={SITE.description} />
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div data-font-preset={ACTIVE_FONT_PRESET} class="min-h-dvh bg-canvas text-ink-primary paper-grain">
	{@render children()}
	<Toast />
</div>
