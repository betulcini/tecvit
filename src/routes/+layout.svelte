<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import { auth } from '#lib/auth.svelte';
	import { i18n, t } from '#lib/i18n/index.svelte';
	import { prefs } from '#lib/prefs.svelte';
	import { progress } from '#lib/progress.svelte';
	import { sync } from '#lib/sync.svelte';

	let { children } = $props();

	onMount(() => {
		void auth.init();
		let last = performance.now();
		let wasVisible = document.visibilityState === 'visible';
		let remainder = 0;
		const trackUsage = () => {
			const now = performance.now();
			if (wasVisible) {
				const elapsed = now - last + remainder;
				const seconds = Math.floor(elapsed / 1000);
				remainder = elapsed - seconds * 1000;
				if (seconds > 0) progress.addUsage(seconds);
			} else remainder = 0;
			last = now;
			wasVisible = document.visibilityState === 'visible';
		};
		const interval = setInterval(trackUsage, 60_000);
		document.addEventListener('visibilitychange', trackUsage);
		window.addEventListener('pagehide', trackUsage);
		return () => {
			trackUsage();
			clearInterval(interval);
			document.removeEventListener('visibilitychange', trackUsage);
			window.removeEventListener('pagehide', trackUsage);
		};
	});
	$effect(() => {
		// şifre sıfırlama bağlantısıyla gelen kişiyi giriş sayfasına yönlendir
		if (auth.recovery && page.url.pathname !== resolve('/giris')) location.assign(resolve('/giris'));
	});
	$effect(() => {
		if (!auth.ready) return;
		const userId = auth.user?.id;
		if (userId) void sync.connect(userId);
		else sync.disconnect();
	});

	function toggleTheme() {
		prefs.theme = prefs.theme === 'light' ? 'contrast' : 'light';
		prefs.apply();
	}
	const here = (p: string) => page.url.pathname === p || page.url.pathname.startsWith(p + '/');
	const home = $derived(page.url.pathname === resolve('/'));
</script>

<svelte:head>
	<title>{t('app.title')}</title>
</svelte:head>

<header class="top">
	<div class="wrap bar">
		<a class="brand" href={resolve('/')}>{t('brand')}</a>
		<div class="tools">
			<div class="seg" role="group" aria-label={t('lang.label')}>
				<button aria-pressed={i18n.lang === 'tr'} onclick={() => i18n.set('tr')} lang="tr">TR</button>
				<button aria-pressed={i18n.lang === 'en'} onclick={() => i18n.set('en')} lang="en">EN</button>
				<button aria-pressed={i18n.lang === 'ar'} onclick={() => i18n.set('ar')} lang="ar">AR</button>
			</div>
			<button class="btn icon" onclick={toggleTheme} aria-label={prefs.theme === 'light' ? t('theme.toContrast') : t('theme.toLight')} title={t('theme.title')}>
				<Icon name={prefs.theme === 'light' ? 'moon' : 'sun'} />
			</button>
		</div>
		<nav aria-label={t('nav.main')}>
			<a href={resolve('/')} aria-current={home ? 'page' : undefined}>{t('nav.lessons')}</a>
			<a href={resolve('/tecvid')} aria-current={here('/tecvid') ? 'page' : undefined}>{t('nav.tecvit')}</a>
			<a href={resolve('/oyunlar')} aria-current={here('/oyunlar') ? 'page' : undefined}>{t('nav.games')}</a>
			<a href={resolve('/ilerleme')} aria-current={here('/ilerleme') ? 'page' : undefined}>{t('nav.progress')}</a>
			{#if auth.configured && !auth.user}
				<a href={resolve('/giris')} aria-current={here('/giris') ? 'page' : undefined}>{t('nav.login')}</a>
			{:else}
				<a href={resolve('/profil')} aria-current={here('/profil') ? 'page' : undefined}>{t('nav.profile')}</a>
			{/if}
			{#if progress.streak > 0}
				<a class="streak" class:today={progress.activeToday} href={resolve('/ilerleme')} title={t('streak.chip')}>
					<Icon name="flame" size={18} />
					<span>{progress.streak}</span>
					<span class="sr">{t('streak.chip')}</span>
				</a>
			{/if}
		</nav>
	</div>
</header>

<main>
	{@render children()}
</main>

<footer class="foot wrap muted">
	<a href={resolve('/gizlilik')}>{t('privacy.link')}</a>
</footer>

<style>
	.top {
		border-bottom: 1px solid var(--line);
		background: var(--bg);
		position: sticky;
		top: 0;
		z-index: 5;
		padding-top: env(safe-area-inset-top);
	}
	.bar {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 0.25rem 1rem;
		padding-block: 0.4rem;
	}
	.brand {
		grid-column: 1;
		grid-row: 1;
	}
	.tools {
		grid-column: 2;
		grid-row: 1;
	}
	nav {
		grid-column: 1 / -1;
		grid-row: 2;
	}
	@media (min-width: 46rem) {
		.bar {
			grid-template-columns: auto 1fr auto;
		}
		nav {
			grid-column: 2;
			grid-row: 1;
		}
		.tools {
			grid-column: 3;
		}
	}
	.brand {
		font-family: var(--font-display);
		font-size: 1.2rem;
		white-space: nowrap;
		color: var(--ink);
		text-decoration: none;
		font-weight: 500;
	}
	nav {
		display: flex;
		gap: 0.25rem;
		overflow-x: auto;
	}
	nav a {
		color: var(--ink);
		text-decoration: none;
		padding: 0.45rem 0.75rem;
		border-radius: 999px;
		white-space: nowrap;
	}
	nav a:hover {
		background: var(--soft);
	}
	nav a[aria-current='page'] {
		background: var(--soft);
		font-weight: 600;
	}
	.tools {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.streak {
		margin-inline-start: auto;
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.3rem 0.7rem;
		border-radius: 999px;
		border: 1.5px solid var(--line);
		color: var(--muted);
		text-decoration: none;
		font-weight: 600;
	}
	.streak.today {
		background: var(--gold);
		border-color: var(--gold-line);
		color: #1d2a22;
	}
	:root[data-theme='contrast'] .streak.today {
		background: rgb(233 196 90 / 0.3);
		color: var(--ink);
	}
	main {
		padding-block: 1.5rem 3rem;
	}
	.foot {
		padding-bottom: 2.5rem;
		font-size: 0.85rem;
	}
</style>
