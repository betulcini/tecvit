<script lang="ts">
	import type { RewardItem } from '#lib/data/reward';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';

	let { item }: { item: RewardItem } = $props();
	const heading = $derived(
		item.kind === 'hadith' ? t('reward.hadith') : item.text ? t('reward.meal') : t('reward.verse')
	);
</script>

<figure class="rc card">
	<figcaption>{heading}</figcaption>
	<p class="ar" lang="ar" dir="rtl">{item.ar}</p>
	{#if item.text}
		<blockquote lang={i18n.lang}>{item.text}</blockquote>
	{/if}
	<p class="src muted">
		{#if item.kind === 'hadith'}
			{t('reward.src.hadith', { book: t(`book.${item.book}` as Key), n: item.number })}
		{:else if item.text}
			{t('reward.src.meal')}
		{/if}
	</p>
</figure>

<style>
	.rc {
		margin: 0;
		padding: 1.1rem 1.3rem;
		display: grid;
		gap: 0.6rem;
	}
	figcaption {
		font-family: var(--font-display);
		font-size: 1.1rem;
		color: var(--sage-deep);
	}
	.ar {
		font-size: calc(1.6rem * var(--ar-scale));
		line-height: 2.2;
		text-align: start;
	}
	blockquote {
		margin: 0;
		padding-inline-start: 0.9rem;
		border-inline-start: 3px solid var(--sage);
		font-size: 1.05rem;
	}
	.src {
		font-size: 0.85rem;
	}
	.src:empty {
		display: none;
	}
</style>
