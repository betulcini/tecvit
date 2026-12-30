<script lang="ts">
	import { resolve } from '$app/paths';
	import { auth } from '#lib/auth.svelte';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';
	import { lessons } from '#lib/lessons';
	import { progress } from '#lib/progress.svelte';
	import { addDays, dayKey } from '#lib/streak';
	import { tecvidModules } from '#lib/tecvid';
	import { tecvidProgress } from '#lib/tecvid-progress.svelte';

	const steps = ['dinle', 'esli', 'solo'] as const;
	const totalSteps = lessons.length * 4;
	const doneSteps = $derived(lessons.reduce((n, l) => n + progress.steps(l.slug), 0));

	// Son 12 hafta, hafta Pazartesi'den başlar; sütun = hafta, satır = gün
	const cells = $derived.by(() => {
		const today = dayKey();
		const [y, m, d] = today.split('-').map(Number) as [number, number, number];
		const dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
		const start = addDays(today, -dow - 11 * 7);
		return Array.from({ length: 12 * 7 }, (_, i) => {
			const key = addDays(start, i);
			return { key, future: key > today, count: progress.days[key] ?? 0 };
		});
	});
	const level = (n: number) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : 3);
	const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)} dk ${String(seconds % 60).padStart(2, '0')} sn`;
	const fmt = (k: string) => {
		const [y, m, d] = k.split('-').map(Number) as [number, number, number];
		return new Date(y, m - 1, d).toLocaleDateString(i18n.locale, { day: 'numeric', month: 'short' });
	};
</script>

<svelte:head><title>{t('pg.title')} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<h1>{t('pg.title')}</h1>

	<div class="stats">
		<div class="card stat"><span class="v">{progress.streak}</span><span class="muted">{t('pg.streak')}</span></div>
		<div class="card stat"><span class="v">{progress.best}</span><span class="muted">{t('pg.best')}</span></div>
		<div class="card stat"><span class="v">{progress.activeDays}</span><span class="muted">{t('pg.active')}</span></div>
		<div class="card stat"><span class="v">{doneSteps}/{totalSteps}</span><span class="muted">{t('pg.steps')}</span></div>
	</div>

	<section>
		<h2>Uygulama kullanım süresi</h2>
		<div class="stats">
			<div class="card stat"><span class="v">{Math.floor(progress.todayUsageSeconds / 60)} dk</span><span class="muted">Bugün uygulama açıkken</span></div>
			<div class="card stat"><span class="v">{Math.floor(progress.totalUsageSeconds / 60)} dk</span><span class="muted">Toplam aktif kullanım</span></div>
		</div>
		<p class="muted note">Süre, uygulama bu sekmede görünür durumdayken sayılır; arka planda bekleme dahil edilmez.</p>
	</section>

	<section>
		<h2>{t('pg.calendar')}</h2>
		<div class="cal card" role="img" aria-label={t('pg.calendar')}>
			<div class="grid">
				{#each cells as c (c.key)}
					<span
						class="cell l{c.future ? 'f' : level(c.count)}"
						class:today={c.key === dayKey()}
						title={c.future ? '' : c.count ? t('pg.cal.cell', { d: fmt(c.key), n: c.count }) : t('pg.cal.none', { d: fmt(c.key) })}
					></span>
				{/each}
			</div>
			<div class="key muted">
				{t('pg.cal.less')}
				{#each [0, 1, 2, 3] as l (l)}<span class="cell l{l}"></span>{/each}
				{t('pg.cal.more')}
			</div>
		</div>
		<p class="muted note">{t('pg.rules')}</p>
	</section>

	<section>
		<h2>Tecvit modülleri</h2>
		<p class="muted note">{tecvidProgress.done.length}/{tecvidModules.length} modül tamamlandı</p>
		<ul class="list">
			{#each tecvidModules as m (m.slug)}
				<li class="card row">
					<div class="name"><h3>{m.title}</h3><p class="muted">{m.category}</p></div>
					<span class="muted">{tecvidProgress.isDue(m.slug) ? 'Tekrar zamanı' : tecvidProgress.isDone(m.slug) ? 'Tamamlandı' : 'Başlanmadı'}</span>
					<a class="btn small" href={resolve('/tecvid/[slug]', { slug: m.slug })}>Aç</a>
				</li>
			{/each}
		</ul>
	</section>

	<section>
		<h2>{t('pg.lessons')}</h2>
		<ul class="list">
			{#each lessons as l (l.slug)}
				{@const e = progress.lessons[l.slug]}
				<li class="card row">
					<div class="name">
						<h3>{t(`lesson.${l.slug}.title` as Key)}</h3>
						<p class="muted">{t(`lesson.${l.slug}.sub` as Key)}</p>
						{#if e?.timing}
							<p class="time-note">Toplam okuma: {formatDuration(e.timing.totalSeconds)} · {e.timing.sessions} tur{#if e.timing.bestSeconds} · En iyi tam sûre: {formatDuration(e.timing.bestSeconds)}{/if}</p>
						{/if}
					</div>
					<ul class="pills">
						{#each steps as s (s)}
							<li class:on={!!e?.[s]}>{t(`step.${s}` as Key)}</li>
						{/each}
						<li class:on={!!e?.quiz}>
							{e?.quiz ? `${t('step.quiz')} ${e.quiz.score}/${e.quiz.total}` : t('pg.quiz.none')}
						</li>
					</ul>
					<a class="btn small" href={resolve('/ders/[slug]', { slug: l.slug })}>{t('pg.open')}</a>
				</li>
			{/each}
		</ul>
	</section>

	{#if auth.configured && !auth.user}
		<p class="guest muted">
			{t('pg.guest')} <a href={resolve('/giris')}>{t('pg.guest.login')}</a>
		</p>
	{:else if !auth.configured}
		<p class="guest muted">{t('pg.guest')}</p>
	{/if}
</div>

<style>
	.page {
		display: grid;
		gap: 1.5rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.75rem;
	}
	.stat {
		padding: 1rem 1.2rem;
		display: grid;
	}
	.v {
		font-family: var(--font-display);
		font-size: 2.2rem;
		line-height: 1.1;
	}
	h2 {
		margin-bottom: 0.75rem;
	}
	.cal {
		padding: 1rem 1.2rem;
		display: grid;
		gap: 0.75rem;
		overflow-x: auto;
	}
	.grid {
		display: grid;
		grid-auto-flow: column;
		grid-template-rows: repeat(7, 1fr);
		gap: 4px;
		width: max-content;
		direction: ltr;
	}
	.cell {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 4px;
		display: inline-block;
		background: var(--soft);
	}
	.l0 {
		background: var(--soft);
	}
	.l1 {
		background: color-mix(in srgb, var(--sage) 45%, var(--soft));
	}
	.l2 {
		background: color-mix(in srgb, var(--sage) 75%, var(--soft));
	}
	.l3 {
		background: var(--sage-deep);
	}
	.lf {
		background: transparent;
	}
	.cell.today {
		outline: 2px solid var(--gold-line);
		outline-offset: 1px;
	}
	.key {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 0.8rem;
	}
	.note {
		margin-top: 0.6rem;
		font-size: 0.9rem;
	}
	.list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.6rem;
	}
	.row {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.6rem;
		padding: 1rem 1.2rem;
		align-items: center;
	}
	@media (min-width: 52rem) {
		.row {
			grid-template-columns: 12rem 1fr auto;
		}
	}
	.pills {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.pills li {
		padding: 0.15rem 0.7rem;
		border-radius: 999px;
		border: 1.5px solid var(--line);
		color: var(--muted);
		font-size: 0.88rem;
	}
	.pills li.on {
		background: var(--sage);
		border-color: var(--sage);
		color: var(--on-sage);
		font-weight: 600;
	}
	.guest {
		font-size: 0.92rem;
	}
	.time-note{margin-top:.35rem;font-size:.82rem;color:var(--sage-deep)}
</style>
