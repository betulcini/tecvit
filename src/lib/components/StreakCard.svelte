<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { t } from '#lib/i18n/index.svelte';
	import { progress } from '#lib/progress.svelte';
</script>

{#if progress.streak > 0}
	<a class="card streak" class:today={progress.activeToday} href="/ilerleme">
		<Icon name="flame" size={20} />
		<strong>{progress.streak}</strong>
		<span>{t('streak.chip')}</span>
	</a>
{:else}
	<p class="muted">{t('pg.rules')}</p>
{/if}

<style>
	.streak {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.55rem 0.8rem;
		text-decoration: none;
		color: var(--ink);
	}
	.today { border-color: var(--gold-line); background: var(--gold); }
</style>
