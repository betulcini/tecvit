<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { auth } from '#lib/auth.svelte';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';
	import { canvasToBlob, renderKeepsake } from '#lib/keepsake';
	import { progress } from '#lib/progress.svelte';
	import { dayKey } from '#lib/streak';
	import type { Lesson } from '#lib/types';

	// svelte-ignore state_referenced_locally
	let { lesson }: { lesson: Lesson } = $props();

	const steps = $derived(progress.steps(lesson.slug));
	const unlocked = $derived(steps >= 4);

	let name = $state('');
	let canvas: HTMLCanvasElement | undefined = $state();
	let status = $state<'idle' | 'busy' | 'err'>('idle');
	let timer: ReturnType<typeof setTimeout>;
	const KEY = 'tecvit:kpname';

	onMount(() => {
		try {
			name = localStorage.getItem(KEY) ?? '';
		} catch {
			/* yok say */
		}
		if (!name && auth.name) name = auth.name;
	});
	$effect(() => {
		// giriş yapınca ad boşsa profil adını al
		if (!name && auth.name) name = auth.name;
	});

	const lessonLabel = $derived(i18n.lang === 'ar' ? lesson.titleAr : t(`lesson.${lesson.slug}.title` as Key));
	const input = $derived({
		name: name.trim() || t('kp.name.ph'),
		titleAr: lesson.titleAr,
		top: t('kp.card.top'),
		done: t('kp.card.done', { lesson: lessonLabel }),
		date: new Date().toLocaleDateString(i18n.locale, { day: 'numeric', month: 'long', year: 'numeric' }),
		dua: t('kp.card.dua'),
		foot: t('kp.card.foot'),
		rtl: i18n.dir === 'rtl',
		seed: `${lesson.slug}|${dayKey()}`
	});

	$effect(() => {
		const data = input;
		if (!canvas || !unlocked) return;
		clearTimeout(timer);
		status = 'busy';
		timer = setTimeout(async () => {
			try {
				await renderKeepsake(canvas!, data);
				status = 'idle';
			} catch {
				status = 'err';
			}
		}, 250);
		return () => clearTimeout(timer);
	});

	function remember() {
		try {
			localStorage.setItem(KEY, name);
		} catch {
			/* yok say */
		}
	}

	async function fileOf(): Promise<File> {
		const blob = await canvasToBlob(canvas!);
		return new File([blob], `tilavet-hatirasi-${lesson.slug}.png`, { type: 'image/png' });
	}
	async function download() {
		const f = await fileOf();
		const a = document.createElement('a');
		a.href = URL.createObjectURL(f);
		a.download = f.name;
		a.click();
		URL.revokeObjectURL(a.href);
	}
	async function share() {
		const f = await fileOf();
		if (navigator.canShare?.({ files: [f] })) {
			try {
				await navigator.share({ files: [f], title: t('kp.shareText') });
			} catch {
				/* kullanıcı vazgeçti */
			}
		} else await download();
	}
	const canShare = $derived(typeof navigator !== 'undefined' && !!navigator.share);
</script>

<svelte:head><title>{t('kp.title')} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<p><a href={resolve('/ders/[slug]', { slug: lesson.slug })}>{t('kp.toLesson')}</a></p>
	<h1>{t('kp.title')}</h1>
	<p class="muted intro">{t('kp.intro')}</p>

	{#if !unlocked}
		<div class="card box">
			<p>{t('kp.locked', { n: steps })}</p>
			<a class="btn primary" href={resolve('/ders/[slug]', { slug: lesson.slug })}>{t('kp.toLesson')}</a>
		</div>
	{:else}
		<div class="grid">
			<div class="card box ctl">
				<label>
					<span>{t('kp.name')}</span>
					<input type="text" bind:value={name} oninput={remember} maxlength="40" placeholder={t('kp.name.ph')} autocomplete="nickname" />
				</label>
				<div class="acts">
					<button class="btn primary" onclick={download} disabled={status !== 'idle'}>{t('kp.download')}</button>
					{#if canShare}<button class="btn" onclick={share} disabled={status !== 'idle'}>{t('kp.share')}</button>{/if}
				</div>
				{#if status === 'busy'}<p class="muted" role="status">{t('kp.making')}</p>{/if}
				{#if status === 'err'}<p class="bad" role="alert">{t('kp.fail')}</p>{/if}
			</div>
			<canvas bind:this={canvas} class="cv" aria-label={t('kp.card.alt')}></canvas>
		</div>
	{/if}
</div>

<style>
	.page {
		display: grid;
		gap: 1rem;
	}
	.intro {
		max-width: 40rem;
	}
	.box {
		padding: 1.25rem;
		display: grid;
		gap: 0.9rem;
		align-content: start;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		align-items: start;
	}
	@media (min-width: 56rem) {
		.grid {
			grid-template-columns: 22rem minmax(0, 1fr);
		}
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
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.cv {
		width: 100%;
		max-width: 28rem;
		height: auto;
		aspect-ratio: 3 / 4;
		border-radius: 14px;
		box-shadow: var(--shadow);
		background: var(--soft);
	}
	.bad {
		color: var(--clay);
	}
</style>
