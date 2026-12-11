<script lang="ts">
	import { resolve } from '$app/paths';
	import { auth, authError } from '#lib/auth.svelte';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';
	import { prefs } from '#lib/prefs.svelte';
	import { progress } from '#lib/progress.svelte';
	import { sync } from '#lib/sync.svelte';
	import { tecvidProgress } from '#lib/tecvid-progress.svelte';

	let name = $state('');
	let nameInit = false;
	let msg = $state<Key | ''>('');
	let err = $state<Key | ''>('');
	let busy = $state(false);

	$effect(() => {
		if (auth.user && !nameInit) {
			name = auth.name;
			nameInit = true;
		}
	});

	async function saveName(e: Event) {
		e.preventDefault();
		msg = err = '';
		busy = true;
		try {
			await auth.setName(name);
			msg = 'common.saved';
		} catch (x) {
			err = authError(x);
		} finally {
			busy = false;
		}
	}

	function resize(d: number) {
		prefs.size = Math.min(1.7, Math.max(0.8, +(prefs.size + d).toFixed(2)));
		prefs.apply();
	}
	function resizeText(d: number) {
		prefs.textSize = Math.min(1.3, Math.max(0.85, +(prefs.textSize + d).toFixed(2)));
		prefs.apply();
	}

	function exportData() {
		const data = {
			exportedAt: new Date().toISOString(),
			account: auth.user ? { email: auth.user.email, displayName: auth.name } : null,
			language: i18n.lang,
			progress: progress.snapshot(),
			tecvidModules: tecvidProgress.snapshot()
		};
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
		a.download = 'takipli-tilavet-verilerim.json';
		a.click();
		URL.revokeObjectURL(a.href);
	}

	function clearLocal() {
		if (!confirm(t('pf.clearLocal.confirm'))) return;
		progress.reset();
		tecvidProgress.reset();
		msg = 'pf.cleared';
	}

	async function clearRemote() {
		if (!confirm(t('pf.clearRemote.confirm'))) return;
		msg = err = '';
		try {
			await sync.deleteRemote();
			progress.reset();
			tecvidProgress.reset();
			msg = 'pf.cleared';
		} catch {
			err = 'pf.err';
		}
	}

	const syncText = $derived(
		sync.status === 'busy'
			? t('pf.sync.busy')
			: sync.status === 'err'
				? t('pf.sync.err')
				: sync.last
					? t('pf.sync.ok', { t: new Date(sync.last).toLocaleTimeString(i18n.locale, { timeStyle: 'short' }) })
					: t('pf.sync.idle')
	);
</script>

<svelte:head><title>{t('pf.title')} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<h1>{t('pf.title')}</h1>

	<section class="card box">
		<h2>{t('pf.account')}</h2>
		{#if !auth.configured}
			<p class="muted">{t('pf.off')}</p>
		{:else if auth.user}
			<form class="stack" onsubmit={saveName}>
				<label>
					<span>{t('pf.name')}</span>
					<input type="text" bind:value={name} maxlength="60" autocomplete="nickname" />
				</label>
				<p><span class="muted">{t('pf.email')}:</span> {auth.user.email}</p>
				<p class="muted sync" class:bad={sync.status === 'err'}>{t('pf.sync')}: {syncText}</p>
				<div class="acts">
					<button class="btn primary" disabled={busy}>{t('common.save')}</button>
					<button type="button" class="btn" onclick={() => auth.signOut()}>{t('pf.signout')}</button>
				</div>
			</form>
		{:else if auth.ready}
			<h3>{t('pf.guest.title')}</h3>
			<p class="muted">{t('pf.guest.text')}</p>
			<a class="btn primary" href={resolve('/giris')}>{t('pf.guest.cta')}</a>
		{/if}
	</section>

	<section class="card box">
		<h2>{t('pf.settings')}</h2>
		<div class="line">
			<span>{t('lang.label')}</span>
			<div class="seg" role="group" aria-label={t('lang.label')}>
				<button aria-pressed={i18n.lang === 'tr'} onclick={() => i18n.set('tr')}>Türkçe</button>
				<button aria-pressed={i18n.lang === 'en'} onclick={() => i18n.set('en')}>English</button>
				<button aria-pressed={i18n.lang === 'ar'} onclick={() => i18n.set('ar')}>العربية</button>
			</div>
		</div>
		<div class="line">
			<span>{t('pf.theme')}</span>
			<div class="seg" role="group" aria-label={t('pf.theme')}>
				<button aria-pressed={prefs.theme === 'light'} onclick={() => { prefs.theme = 'light'; prefs.apply(); }}>{t('pf.theme.light')}</button>
				<button aria-pressed={prefs.theme === 'contrast'} onclick={() => { prefs.theme = 'contrast'; prefs.apply(); }}>{t('pf.theme.contrast')}</button>
			</div>
		</div>
		<div class="line">
			<span>{t('pf.size')}</span>
			<div class="seg" role="group" aria-label={t('pf.size')}>
				<button onclick={() => resize(-0.1)} aria-label={t('size.down')}>A−</button>
				<button onclick={() => resize(0.1)} aria-label={t('size.up')}>A+</button>
			</div>
		</div>
		<div class="line">
			<span>{t('pf.textSize')}</span>
			<div class="seg" role="group" aria-label={t('pf.textSize')}>
				<button onclick={() => resizeText(-0.05)} aria-label={t('size.textDown')}>A−</button>
				<button onclick={() => resizeText(0.05)} aria-label={t('size.textUp')}>A+</button>
			</div>
		</div>
		<label class="check">
			<input type="checkbox" bind:checked={prefs.fade} onchange={() => prefs.apply()} />
			<span>{t('pf.fade')}</span>
		</label>
		<label class="check">
			<input type="checkbox" bind:checked={prefs.hints} onchange={() => prefs.apply()} />
			<span>{t('pf.hints')}</span>
		</label>
	</section>

	<section class="card box">
		<h2>{t('pf.data')}</h2>
		<div class="acts">
			<button class="btn" onclick={exportData}>{t('pf.export')}</button>
			<button class="btn" onclick={clearLocal}>{t('pf.clearLocal')}</button>
			{#if auth.user}<button class="btn" onclick={clearRemote}>{t('pf.clearRemote')}</button>{/if}
		</div>
		{#if auth.user}<p class="muted">{t('pf.deleteNote')}</p>{/if}
		<p><a href={resolve('/gizlilik')}>{t('pf.privacy')}</a></p>
		{#if msg}<p class="ok" role="status">{t(msg)}</p>{/if}
		{#if err}<p class="bad" role="alert">{t(err)}</p>{/if}
	</section>
</div>

<style>
	.page {
		display: grid;
		gap: 1rem;
		max-width: 40rem;
	}
	.box {
		padding: 1.25rem 1.4rem;
		display: grid;
		gap: 0.8rem;
	}
	.stack {
		display: grid;
		gap: 0.8rem;
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.92rem;
	}
	input[type='text'] {
		font: inherit;
		font-size: 1rem;
		min-height: 2.75rem;
		padding: 0.4rem 0.8rem;
		border-radius: 12px;
		border: 1.5px solid var(--line);
		background: var(--paper);
		color: var(--ink);
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		align-items: center;
		justify-content: space-between;
	}
	.check {
		display: flex;
		gap: 0.6rem;
		align-items: center;
	}
	.check input {
		width: 1.2rem;
		height: 1.2rem;
		accent-color: var(--sage-deep);
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.ok {
		color: var(--sage-deep);
	}
	.bad {
		color: var(--clay);
	}
	.sync {
		font-size: 0.9rem;
	}
</style>
