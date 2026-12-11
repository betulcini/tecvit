<script lang="ts">
	import { arabicNumber, type Layout } from '#lib/lessons';
	import { prefs } from '#lib/prefs.svelte';

	let {
		lay,
		active = -1,
		playing = false,
		selectedAyah = null,
		marks = [],
		onword
	}: {
		lay: Layout;
		active?: number;
		playing?: boolean;
		selectedAyah?: number | null;
		marks?: number[];
		onword?: (i: number, rule: string | null) => void;
	} = $props();

	function pick(i: number, e: Event) {
		const target = e.target as HTMLElement;
		let rule = target.closest<HTMLElement>('[data-rule]')?.dataset.rule ?? null;
		if (!rule) rule = lay.words[i]!.word.runs.find((r) => r.r)?.r ?? null;
		onword?.(i, rule);
	}

	let root: HTMLElement | undefined = $state();
	$effect(() => {
		if (active < 0 || !root) return;
		const el = root.querySelector<HTMLElement>(`[data-i="${active}"]`);
		if (!el) return;
		// sadece kutunun içinde kaydır; sayfa yerinde kalsın
		const box = root.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		const top = root.scrollTop + (r.top - box.top) - box.height / 2 + r.height / 2;
		root.scrollTo({
			top,
			behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
	});
</script>

<div class="stage card" class:nohints={!prefs.hints} bind:this={root} lang="ar">
	{#each lay.ayahs as ay, ai (ay.n)}
		<p class="ar line" class:dim={selectedAyah !== null && selectedAyah !== ai} dir="rtl">
			{#each ay.words as w, k (k)}
				{@const gi = lay.first[ai]! + k}
				<span
					class="w"
					class:active={active === gi}
					class:upcoming={playing && prefs.fade && active >= 0 && gi > active}
					class:marked={marks.includes(gi)}
					data-i={gi}
					role="button"
					tabindex="0"
					onclick={(e) => pick(gi, e)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							pick(gi, e);
						}
					}}
					>{#each w.runs as r, ri (ri)}<span
							class="r {r.c ? 'c-' + r.c : ''} {r.m ? 'm-' + r.m : ''}"
							class:g={r.g}
							data-rule={r.r}>{r.t}</span
						>{/each}</span
				>{' '}
			{/each}
			<span class="end-mark">۝{arabicNumber(ay.n)}</span>
		</p>
	{/each}
</div>

<style>
	.stage {
		padding: clamp(1rem, 3vw, 2rem);
		max-height: 62vh;
		overflow-y: auto;
	}
	.line {
		margin: 0;
		transition: opacity 0.2s;
	}
	.line.dim {
		opacity: 0.45;
	}
	.line + .line {
		border-top: 1px dashed var(--line);
	}
	.marked {
		outline: 2px dashed var(--clay);
		outline-offset: 2px;
	}
</style>
