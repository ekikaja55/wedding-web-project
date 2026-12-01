<script lang="ts">
	import { COUPLE, EVENT, SITE } from '#lib/constants.ts';
	import AudioFab from '#lib/components/public/AudioFab.svelte';
	import PerformanceLiteBadge from '#lib/components/public/PerformanceLiteBadge.svelte';
	import BackToTopFab from '#lib/components/public/BackToTopFab.svelte';
	import CurtainGate from '#lib/components/public/CurtainGate.svelte';
	import ScrollRibbon from '#lib/components/public/ScrollRibbon.svelte';
	import FloatingNav from '#lib/components/public/FloatingNav.svelte';
	import HeroSection from '#lib/components/public/HeroSection.svelte';
	import CoupleSection from '#lib/components/public/CoupleSection.svelte';
	import EventSection from '#lib/components/public/EventSection.svelte';
	import LocationSection from '#lib/components/public/LocationSection.svelte';
	import WishesSection from '#lib/components/public/WishesSection.svelte';
	import GiftSection from '#lib/components/public/GiftSection.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	interface AudioController {
		playFromGesture: () => Promise<void>;
	}

	let audioController = $state<AudioController | null>(null);
	let curtainOpened = $state(false);

	const ogTitle = $derived(
		data.guestName
			? `The Wedding of ${COUPLE.groom.nickname} & ${COUPLE.bride.nickname} / Undangan untuk Bapak/Ibu ${data.guestName}`
			: `The Wedding of ${COUPLE.groom.fullName} & ${COUPLE.bride.fullName} / 13 Desember 2026`
	);

	const ogDescription = $derived(
		data.guestName
			? `Kepada Yth. Bapak/Ibu ${data.guestName}. Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir pada pernikahan ${COUPLE.groom.fullName} & ${COUPLE.bride.fullName} (${EVENT.displayDate}, Pukul ${EVENT.displayTime} di ${EVENT.venue.city}).`
			: `${SITE.description} (${EVENT.displayDate}, Pukul ${EVENT.displayTime} di ${EVENT.venue.city}).`
	);

	const ogImageUrl = $derived(`${data.origin}/og-image.jpg`);

	function handleStartAudio() {
		void audioController?.playFromGesture();
	}

	function handleCurtainOpened() {
		curtainOpened = true;
		if (typeof window !== 'undefined') {
			window.scrollTo({ top: 0, behavior: 'instant' });
			requestAnimationFrame(() => {
				window.dispatchEvent(new Event('resize'));
			});
		}
	}
</script>

<svelte:head>
	<title>{ogTitle}</title>
	<meta name="description" content={ogDescription} />
	<link rel="canonical" href={data.canonicalUrl} />
	<meta itemprop="name" content={ogTitle} />
	<meta itemprop="description" content={ogDescription} />
	<meta itemprop="image" content={ogImageUrl} />

	<!-- OpenGraph / WhatsApp / iMessage / Telegram Link Preview Card -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE.title} />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:url" content={data.canonicalUrl} />
	<meta property="og:title" content={ogTitle} />
	<meta property="og:description" content={ogDescription} />
	<meta property="og:image" content={ogImageUrl} />
	<meta property="og:image:secure_url" content={ogImageUrl} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="Undangan Pernikahan {COUPLE.groom.fullName} & {COUPLE.bride.fullName} - {EVENT.displayDate}"
	/>

	<!-- Twitter / X Large Summary Card -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={ogTitle} />
	<meta name="twitter:description" content={ogDescription} />
	<meta name="twitter:image" content={ogImageUrl} />
</svelte:head>

<!-- Full-Screen Seamless Two-Stage Curtain Gate Overlay (Preloader -> "Lihat Undangan") -->
<CurtainGate
	guestName={data.guestName}
	onStartAudio={handleStartAudio}
	onCurtainOpened={handleCurtainOpened}
/>

<div
	class={curtainOpened
		? 'visible opacity-100 transition-opacity duration-500'
		: 'pointer-events-none invisible opacity-0'}
>
	<AudioFab bind:this={audioController} />
	<PerformanceLiteBadge />
	<FloatingNav isAdmin={data.isAdmin} />
	<BackToTopFab />
</div>

<div class={!curtainOpened ? 'h-dvh overflow-hidden' : ''}>
	<main class="relative min-h-dvh w-full overflow-hidden">
	<!-- Continuous 2D Multi-Strand SVG Bezier Spline Ribbon Driven by GSAP ScrollTrigger -->
	<ScrollRibbon />

	<HeroSection
		guestName={data.guestName}
		{curtainOpened}
	/>

	<CoupleSection />

	<EventSection serverNow={data.serverNow} />

	<LocationSection />

	<WishesSection
		guestName={data.guestName}
		initialComments={data.initialComments}
		initialTotal={data.totalComments}
		initialError={data.commentsError}
		initialRateLimitSeconds={data.rateLimitRemainingSeconds}
	/>

	<GiftSection />
</main>

	<footer class="relative z-10 border-t border-ink-brand/30 bg-surface/85 px-4 pt-14 pb-28 text-center sm:px-8 md:pb-16">
		<div class="mx-auto flex max-w-2xl flex-col items-center">
			<div class="flex items-center gap-3" aria-hidden="true">
				<span class="h-px w-12 bg-ink-brand/45"></span>
				<span class="h-2 w-2 rotate-45 border border-ink-brand bg-accent-cinnamon/35"></span>
				<span class="h-px w-12 bg-ink-brand/45"></span>
			</div>

			<p class="mt-5 font-editorial-italic text-2xl font-medium text-ink-primary sm:text-3xl">
				Terima kasih atas doa restu dan kehadiran Anda
			</p>

			<p class="mt-2 font-display-title text-xl font-semibold tracking-wider text-ink-brand uppercase">
				{COUPLE.groom.fullName} &amp; {COUPLE.bride.fullName}
			</p>

			<div class="my-5 h-0.5 w-16 bg-accent-cinnamon" aria-hidden="true"></div>

			<p class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase sm:text-[13px]">
				{EVENT.displayDate} / {EVENT.venue.city}
			</p>
		</div>
	</footer>
</div>
