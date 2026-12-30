<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import Legend from '#lib/components/Legend.svelte';
	import PlayerBar from '#lib/components/PlayerBar.svelte';
	import Quiz from '#lib/components/Quiz.svelte';
	import RewardCard from '#lib/components/RewardCard.svelte';
	import RewardDialog from '#lib/components/RewardDialog.svelte';
	import RecorderPanel from '#lib/components/RecorderPanel.svelte';
	import Stage from '#lib/components/Stage.svelte';
	import TeacherNote from '#lib/components/TeacherNote.svelte';
	import TipCard from '#lib/components/TipCard.svelte';
	import { GROUPS, isRuleKey } from '#lib/data/rules';
	import { rewardItems } from '#lib/data/reward';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';
	import { prefs } from '#lib/prefs.svelte';
	import { layout } from '#lib/lessons';
	import { Player } from '#lib/player.svelte';
	import { progress } from '#lib/progress.svelte';
	import type { Cls } from '#lib/types';
	import type { Lesson } from '#lib/types';

	// svelte-ignore state_referenced_locally
	let { lesson }: { lesson: Lesson } = $props();
	const lay = layout(lesson);
	const player = new Player(lesson.slug, lay);

	type Mode = 'dinle' | 'esli' | 'solo';
	const modeKeys: Mode[] = ['dinle', 'esli', 'solo'];
	let mode = $state<Mode>('dinle');
	let tipRule = $state<string | null>(null);
	let tipCls = $state<Cls | undefined>();
	let offline = $state<'idle' | 'busy' | 'done' | 'err'>('idle');
	let canOffline = $state(false);
	let elapsedMs = $state(0);
	let lastFinishedMs = $state(0);
	let sessionActive = $state(false);
	let trackedMs = 0;
	let segmentStartedAt = 0;
	let trackingPlaying = false;
	let trackingStarted = false;
	let trackedCycles = player.cycles;
	let elapsedTimer: ReturnType<typeof setInterval>;
	const formatDuration = (ms: number) => {
		const seconds = Math.floor(ms / 1000);
		return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
	};

	onMount(async () => {
		elapsedTimer = setInterval(() => {
			if (trackingStarted) elapsedMs = trackedMs + (trackingPlaying ? performance.now() - segmentStartedAt : 0);
		}, 250);
		await player.init();
		const linkedWordParam = new URLSearchParams(location.search).get('word');
		if (linkedWordParam !== null) {
			const linkedWord = Number(linkedWordParam);
			if (Number.isInteger(linkedWord) && linkedWord >= 0 && linkedWord < lay.words.length) {
				player.seek(player.timings[linkedWord]?.[0] ?? 0);
			}
		}
		canOffline = 'caches' in window && player.hasAudio;
		if (canOffline) {
			const c = await caches.open('tecvit-audio-v1');
			if (await c.match(asset(`audio/${lesson.slug}.mp3` as never))) offline = 'done';
		}
	});
	onDestroy(() => { clearInterval(elapsedTimer); player.destroy(); });

	function resize(d: number) {
		prefs.size = Math.min(1.7, Math.max(0.8, +(prefs.size + d).toFixed(2)));
		prefs.apply();
	}

	function setMode(m: Mode) {
		mode = m;
		player.pause();
		player.setVolume(1);
		player.setSilent(m === 'solo');
		player.seek(player.start);
	}

	function onword(i: number, rule: string | null) {
		tipRule = rule;
		tipCls = lay.words[i]!.word.runs.find((r) => r.r === rule)?.c;
		if (mode !== 'solo' && player.status !== 'audio-only') player.playWord(i);
	}

	// ödül kartı: bir adım ilk kez tamamlanınca açılır (ders ekranına yeniden girince eski olay tekrar açılmaz)
	let rewardStep = $state<number | null>(null);
	let seenUnlock = progress.unlocked?.at ?? 0;
	$effect(() => {
		const u = progress.unlocked;
		if (!u || u.at === seenUnlock) return;
		seenUnlock = u.at;
		if (u.slug === lesson.slug) rewardStep = u.n;
	});
	const stepsDone = $derived(progress.steps(lesson.slug));
	const rewards = $derived(rewardItems(lesson, i18n.lang));

	$effect(() => {
		const c = player.cycles;
		const playing = player.playing;
		const now = performance.now();
		if (playing && !trackingPlaying) {
			if (!trackingStarted) { trackingStarted = true; trackedMs = 0; sessionActive = true; }
			segmentStartedAt = now;
		}
		if (!playing && trackingPlaying) trackedMs += now - segmentStartedAt;
		trackingPlaying = playing;
		if (c !== trackedCycles) {
			if (trackingPlaying) trackedMs += now - segmentStartedAt;
			lastFinishedMs = trackedMs;
			if (trackedMs >= 1000 && mode !== 'solo' && player.status !== 'demo') {
				progress.recordLessonTime(lesson.slug, trackedMs / 1000, player.ayah === null);
			}
			trackedCycles = c;
			trackedMs = 0; trackingStarted = false; trackingPlaying = false; sessionActive = false; elapsedMs = 0;
			if (mode !== 'solo') {
				if (player.lastCycleAyah === null) progress.mark(lesson.slug, mode);
				else progress.activity();
			}
		} else if (trackingStarted) elapsedMs = trackedMs + (trackingPlaying ? now - segmentStartedAt : 0);
	});

	async function saveOffline() {
		offline = 'busy';
		try {
			const c = await caches.open('tecvit-audio-v1');
			await c.add(asset(`audio/${lesson.slug}.mp3` as never));
			offline = 'done';
		} catch {
			offline = 'err';
		}
	}

	// bu derste geçen kurallar (hüküm anahtarına göre, aynı ad tekrar etmez)
	const found = (() => {
		const seen = new Map<string, Cls>();
		for (const w of lay.words) for (const r of w.word.runs) if (r.r && r.c && isRuleKey(r.r) && !seen.has(r.r)) seen.set(r.r, r.c);
		return [...seen].map(([key, cls]) => ({ key, cls })).sort((a, b) => a.cls.localeCompare(b.cls));
	})();
	const foundUnique = $derived.by(() => {
		const names = new Set<string>();
		return found.filter((f) => {
			const n = t(`rule.${f.key}.name` as Key);
			if (names.has(n)) return false;
			names.add(n);
			return true;
		});
	});
</script>

<svelte:head><title>{t(`lesson.${lesson.slug}.title` as Key)} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<p><a href={resolve('/')}>{t('common.back')}</a></p>
	<header class="head">
		<div>
			<h1>{t(`lesson.${lesson.slug}.title` as Key)}</h1>
			<p class="muted">{t(`lesson.${lesson.slug}.sub` as Key)}</p>
		</div>
		<div class="side">
			<p class="ar-title" lang="ar" dir="rtl">{lesson.titleAr}</p>
			<div class="seg" role="group" aria-label={t('size.label')}>
				<button onclick={() => resize(-0.1)} aria-label={t('size.down')}>A−</button>
				<button onclick={() => resize(0.1)} aria-label={t('size.up')}>A+</button>
			</div>
		</div>
	</header>

	<div class="seg modes" role="tablist" aria-label={t('mode.aria')}>
		{#each modeKeys as m (m)}
			<button role="tab" aria-selected={mode === m} onclick={() => setMode(m)}>{t(`mode.${m}` as Key)}</button>
		{/each}
	</div>
	<p class="muted hint">{t(`mode.${mode}.hint` as Key)}</p>

	{#if player.status === 'demo'}
		<p class="banner" role="status">
			<strong>{t('banner.demo.title')}</strong>
			{t('banner.demo.text', { file: `static/audio/${lesson.slug}.mp3` })}
		</p>
	{:else if player.status === 'audio-only'}
		<p class="banner" role="status">
			<strong>{t('banner.audio.title')}</strong>
			{t('banner.audio.text', { file: `static/timings/${lesson.slug}.json` })}
			<a href={resolve('/zamanlama')}>{t('banner.audio.link')}</a>
		</p>
	{/if}

	<Stage {lay} active={player.active} playing={player.playing} selectedAyah={player.ayah} {onword} />
	<div class="lg"><Legend /></div>
	<div class="read-time card" aria-live="polite">
		<div><span class="muted">{sessionActive ? 'Bu okuma' : lastFinishedMs ? 'Son tamamlanan okuma' : 'Okuma süresi'}</span><strong>{formatDuration(sessionActive ? elapsedMs : lastFinishedMs)}</strong></div>
		<div><span class="muted">En iyi tam sûre</span><strong>{progress.lessons[lesson.slug]?.timing?.bestSeconds ? formatDuration(progress.lessons[lesson.slug]!.timing!.bestSeconds! * 1000) : '—'}</strong></div>
	</div>

	<div class="stack">
		{#key mode}
			<PlayerBar {player} {mode} count={lesson.ayahs.length} />
		{/key}
		<TipCard rule={tipRule} cls={tipCls} />
		{#if canOffline}
			<div class="off">
				<button class="btn small" onclick={saveOffline} disabled={offline === 'busy' || offline === 'done'}>
					{offline === 'done' ? t('off.done') : offline === 'busy' ? t('off.busy') : t('off.save')}
				</button>
				{#if offline === 'err'}<span class="muted">{t('off.err')}</span>{/if}
			</div>
		{/if}
	</div>

	{#if mode === 'solo'}
		<section class="sec">
			<h2>{t('sec.record')}</h2>
			<p class="muted">Eşli çalışma için aynı ayeti ayrı ayrı kaydedin. Kayıtlar bu cihazda kalır; her öğrenci kaydını indirip öğretmeniyle paylaşabilir. Tecvid değerlendirmesini öğretmen yapar.</p>
			<RecorderPanel slug={lesson.slug} {lay} {player} onrecorded={(seconds, fullLesson) => { lastFinishedMs = seconds * 1000; progress.recordLessonTime(lesson.slug, seconds, fullLesson); }} />
		</section>
	{/if}

	<section class="sec">
		<h2>{t('sec.rules')}</h2>
		<ul class="rules">
			{#each foundUnique as f (f.key)}
				<li class="card">
					<span class="chipc" style="color: var(--c-{f.cls}); border-bottom: {GROUPS[f.cls].border} currentColor">{t(`grp.${f.cls}.name` as Key)}</span>
					<div>
						<strong>{t(`rule.${f.key}.name` as Key)}</strong>
						<p class="muted">{t(`rule.${f.key}.tip` as Key)}</p>
					</div>
				</li>
			{/each}
		</ul>
	</section>

	<section class="sec">
		<h2>{t('reward.section')}</h2>
		{#if stepsDone > 0}
			<div class="rw">
				{#each rewards as it (it.id)}<RewardCard item={it} />{/each}
			</div>
			{#if stepsDone >= 4}
				<a class="btn primary cta" href={resolve('/hatira/[slug]', { slug: lesson.slug })}>{t('reward.cta')}</a>
			{:else}
				<p class="muted">{t('reward.cta.locked', { n: stepsDone })}</p>
			{/if}
		{:else}
			<p class="muted">{t('reward.locked')}</p>
		{/if}
	</section>

	<section class="sec">
		<h2>{t('sec.quiz')}</h2>
		<Quiz {lay} onfinish={(s, n) => progress.quiz(lesson.slug, s, n)} onlisten={player.hasAudio ? (i) => player.playWord(i) : undefined} />
	</section>

	<section class="sec">
		<h2>{t('sec.note')}</h2>
		<TeacherNote slug={lesson.slug} />
	</section>

	<p class="muted verify">{t('lesson.verify')}</p>
</div>

<RewardDialog {lesson} bind:step={rewardStep} />

<style>
	.page {
		display: grid;
		gap: 1rem;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1rem;
	}
	.ar-title {
		font-family: var(--font-ar);
		font-size: 2.2rem;
		line-height: 1.5;
	}
	.side {
		display: grid;
		justify-items: end;
		gap: 0.25rem;
	}
	.modes {
		justify-self: start;
		max-width: 100%;
		overflow-x: auto;
	}
	.hint {
		margin-top: -0.4rem;
	}
	.banner {
		padding: 0.75rem 1rem;
		border-radius: 14px;
		background: color-mix(in srgb, var(--gold) 30%, var(--paper));
		border: 1px solid var(--gold-line);
		font-size: 0.92rem;
	}
	.stack {
		display: grid;
		gap: 0.75rem;
	}
	.read-time{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding:.75rem 1rem}.read-time>div{display:grid;gap:.15rem}.read-time strong{font-variant-numeric:tabular-nums;font-size:1.15rem}
	.sec {
		display: grid;
		gap: 0.75rem;
		margin-top: 1.25rem;
	}
	.rw {
		display: grid;
		gap: 0.75rem;
	}
	.cta {
		justify-self: start;
	}
	.rules {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.6rem;
	}
	.rules li {
		display: grid;
		grid-template-columns: 6.5rem 1fr;
		gap: 1rem;
		padding: 0.8rem 1.1rem;
		align-items: start;
	}
	.chipc {
		font-weight: 600;
		justify-self: start;
		padding-bottom: 0.1rem;
	}
	.verify {
		font-size: 0.85rem;
		margin-top: 1rem;
	}
</style>
