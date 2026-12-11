<script lang="ts">
	import { GROUPS, EXTRA_HINTS } from '#lib/data/rules';
	import type { Cls } from '#lib/types';
	const keys = Object.keys(GROUPS) as Cls[];
</script>

<div class="legend" role="group" aria-label="Renk rehberi">
	<ul>
		<li><span class="sw gray">Aa</span> Okunmadı</li>
		<li><span class="sw gold">Aa</span> Şu an okunuyor</li>
		{#each keys as k (k)}
			<li>
				<span class="sw" style="color: var(--c-{k}); border-bottom: {GROUPS[k].border} currentColor">ب</span>
				{GROUPS[k].name} <span class="muted">· {GROUPS[k].color.toLowerCase()}</span>
			</li>
		{/each}
		{#each EXTRA_HINTS as h (h.key)}
			<li>
				{#if h.key === 'g'}<span class="sw wave">∿</span>{:else}<span class="sw" class:kalin={h.key === 'k'} class:peltek={h.key === 'p'}>ب</span>{/if}
				{h.name}
			</li>
		{/each}
	</ul>
</div>

<style>
	.legend {
		font-size: 0.85rem;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
	}
	li {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.sw {
		display: inline-block;
		min-width: 1.7rem;
		padding: 0 0.25rem;
		text-align: center;
		font-family: var(--font-ar);
		font-size: 1.1rem;
		line-height: 1.5;
		border-radius: 0.3rem;
	}
	.gray {
		color: var(--c-upcoming);
		font-family: var(--font-ui);
		font-size: 0.8rem;
	}
	.gold {
		background: var(--gold);
		box-shadow: 0 0 0 1.5px var(--gold-line);
		color: #1d2a22;
		font-family: var(--font-ui);
		font-size: 0.8rem;
	}
	.kalin {
		background: var(--m-kalin);
	}
	.peltek {
		background: var(--m-peltek);
	}
	.wave {
		font-family: var(--font-ui);
		color: var(--ink);
	}
</style>
