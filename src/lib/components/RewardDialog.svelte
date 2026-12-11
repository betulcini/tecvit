<script lang="ts">
	import { resolve } from '$app/paths';
	import { itemForStep, rewardItems } from '#lib/data/reward';
	import { i18n, t } from '#lib/i18n/index.svelte';
	import type { Lesson } from '#lib/types';
	import RewardCard from './RewardCard.svelte';

	/** step: 1–4 (açılacak kart), null: kapalı */
	let { lesson, step = $bindable(null) }: { lesson: Lesson; step: number | null } = $props();

	let dlg: HTMLDialogElement | undefined = $state();
	const item = $derived(step ? itemForStep(rewardItems(lesson, i18n.lang), step) : undefined);

	$effect(() => {
		if (!dlg) return;
		if (step && item && !dlg.open) dlg.showModal();
		if (!step && dlg.open) dlg.close();
	});
</script>

<dialog bind:this={dlg} onclose={() => (step = null)} onclick={(e) => e.target === dlg && (step = null)} aria-labelledby="rw-title">
	{#if item && step}
		<div class="in">
			<h2 id="rw-title">{t('reward.title')}</h2>
			<RewardCard {item} />
			<div class="acts">
				{#if step >= 4}
					<a class="btn primary" href={resolve('/hatira/[slug]', { slug: lesson.slug })}>{t('reward.cta')}</a>
				{/if}
				<button class="btn" onclick={() => (step = null)}>{t('reward.close')}</button>
			</div>
		</div>
	{/if}
</dialog>

<style>
	dialog {
		border: 0;
		border-radius: 22px;
		padding: 0;
		width: min(100% - 2rem, 34rem);
		max-height: 90vh;
		background: var(--bg);
		color: var(--ink);
		box-shadow: 0 20px 60px -20px rgb(0 0 0 / 0.4);
	}
	dialog::backdrop {
		background: rgb(30 40 34 / 0.55);
	}
	.in {
		padding: 1.4rem;
		display: grid;
		gap: 1rem;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: flex-end;
	}
</style>
