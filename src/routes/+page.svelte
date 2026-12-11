<script lang="ts">
	import { resolve } from '$app/paths';
	import Legend from '#lib/components/Legend.svelte';
	import StreakCard from '#lib/components/StreakCard.svelte';
	import { t, type Key } from '#lib/i18n/index.svelte';
	import Stage from '#lib/components/Stage.svelte';
	import { layout, lessons } from '#lib/lessons';
	import { progress } from '#lib/progress.svelte';
	import type { Lesson } from '#lib/types';

	const sample: Lesson = { ...lessons[0]!, ayahs: lessons[0]!.ayahs.slice(0, 1) };
	const sampleLay = layout(sample);

	const steps = ['dinle', 'esli', 'solo'] as const;
</script>

<div class="wrap">
	<section class="hero">
		<div class="copy">
			<h1>{t('home.h1')}</h1>
			<p class="lead">{t('home.lead')}</p>
			<div class="streak"><StreakCard /></div>
		</div>
		<div class="demo">
			<Stage lay={sampleLay} />
			<div class="lg"><Legend /></div>
		</div>
	</section>

	<section class="lessons" aria-labelledby="dersler">
		<h2 id="dersler">{t('home.lessons')}</h2>
		<ul>
			{#each lessons as l (l.slug)}
				{@const p = progress.lessons[l.slug]}
				<li class="card">
					<a href={resolve('/ders/[slug]', { slug: l.slug })}>
						<span class="ar-title" lang="ar" dir="rtl">{l.titleAr}</span>
						<span class="t">{t(`lesson.${l.slug}.title` as Key)}</span>
						<span class="muted">{t(`lesson.${l.slug}.sub` as Key)}</span>
						<span class="dots" aria-label={t('step.aria')}>
							{#each steps as s (s)}
								<span class="dot" class:done={!!p?.[s]} title={t(`step.${s}` as Key)}></span>
								<span class="lab">{t(`step.${s}` as Key)}</span>
							{/each}
						</span>
						{#if p?.quiz}<span class="muted">{t('home.quiz', { s: p.quiz.score, n: p.quiz.total })}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
		<p class="muted next">{t('home.next')}</p>
	</section>

	<footer class="credits muted">
		<p>{t('home.credits')}</p>
	</footer>
</div>

<style>
	.hero {
		display: grid;
		gap: 2rem;
		align-items: center;
		padding-block: 1rem 3rem;
	}
	@media (min-width: 56rem) {
		.hero {
			grid-template-columns: 1fr 1.1fr;
		}
	}
	.lead {
		margin-top: 1rem;
		font-size: 1.1rem;
		max-width: 34rem;
		color: var(--muted);
	}
	.demo :global(.stage) {
		max-height: none;
		overflow: visible;
	}
	.streak {
		margin-top: 1.25rem;
	}
	.lg {
		margin-top: 0.75rem;
	}
	.lessons h2 {
		margin-bottom: 1rem;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 1rem;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
	}
	li a {
		display: grid;
		gap: 0.2rem;
		padding: 1.25rem 1.4rem;
		color: inherit;
		text-decoration: none;
	}
	li:hover {
		border-color: var(--sage);
	}
	.ar-title {
		font-family: var(--font-ar);
		font-size: 1.9rem;
		line-height: 1.6;
		text-align: right;
	}
	.t {
		font-family: var(--font-display);
		font-size: 1.35rem;
	}
	.dots {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.35rem 0.5rem;
		margin-top: 0.6rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.dot {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		border: 1.5px solid var(--sage);
	}
	.dot.done {
		background: var(--sage);
	}
	.lab {
		margin-inline-end: 0.5rem;
	}
	.next {
		margin-top: 1rem;
	}
	.credits {
		margin-top: 3rem;
		font-size: 0.85rem;
		max-width: 44rem;
	}
</style>
