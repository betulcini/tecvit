<script lang="ts">
	import { GROUPS, RULES } from '#lib/data/rules';
	import type { Cls } from '#lib/types';

	let { rule, cls }: { rule: string | null; cls?: Cls } = $props();
	const info = $derived(rule ? RULES[rule] : undefined);
</script>

<div class="tip card" aria-live="polite">
	{#if info}
		<p class="name">
			{#if cls}<span class="dot" style="background: var(--c-{cls})"></span>{/if}
			<strong>{info.name}</strong>
			{#if cls}<span class="muted">· {GROUPS[cls].color}</span>{/if}
		</p>
		<p>{info.tip}</p>
	{:else}
		<p class="muted">Renkli bir bölüme dokun: kuralın tek cümlelik açıklaması burada görünür.</p>
	{/if}
</div>

<style>
	.tip {
		padding: 0.85rem 1.1rem;
		min-height: 5.2rem;
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.15rem;
	}
	.dot {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
		display: inline-block;
	}
</style>
