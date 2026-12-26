<script lang="ts">
	import type { Player } from '#lib/player.svelte';
	import Icon from './Icon.svelte';

	let {
		player,
		mode,
		count
	}: { player: Player; mode: 'dinle' | 'esli' | 'solo'; count: number } = $props();

	const vols = [
		{ label: 'Kâri tam', v: 1, silent: false },
		{ label: 'Kâri kısık', v: 0.35, silent: false },
		{ label: 'Sadece görsel', v: 0, silent: true }
	];
	let volIdx = $state(0);
	function setVol(i: number) {
		volIdx = i;
		player.setVolume(vols[i]!.v);
		player.setSilent(vols[i]!.silent);
	}
</script>

<div class="bar card" role="group" aria-label="Oynatıcı">
	<div class="row">
		<button class="btn icon" onclick={() => player.stepWord(-1)} aria-label="Önceki kelime" title="Önceki kelime"><Icon name="prev" /></button>
		<button class="btn primary big" onclick={() => player.toggle()} disabled={player.status === 'loading'} aria-label={player.playing ? 'Duraklat' : 'Oynat'}>
			<Icon name={player.playing ? 'pause' : 'play'} size={22} />
			{player.status === 'loading' ? 'Ses yükleniyor…' : player.playing ? 'Duraklat' : 'Başla'}
		</button>
		<button class="btn icon" onclick={() => player.stepWord(1)} aria-label="Sonraki kelime" title="Sonraki kelime"><Icon name="next" /></button>
		{#if mode === 'esli'}
			<button class="btn small" onclick={() => player.nextAyah()}>Sonraki bölüme geç</button>
		{/if}
	</div>

	<div class="row opts">
		<div class="seg" aria-label="Hız">
			<button aria-pressed={player.rate === 0.75} onclick={() => player.setRate(0.75)}>Yavaş · Tahkik 0,75×</button>
			<button aria-pressed={player.rate === 1} onclick={() => player.setRate(1)}>Normal · Tedvir 1×</button>
			<button aria-pressed={player.rate === 2} onclick={() => player.setRate(2)}>2×</button>
			<button aria-pressed={player.rate === 3} onclick={() => player.setRate(3)}>3×</button>
		</div>
		<div class="seg" aria-label="Tekrar">
			{#each [1, 3, 5, 7] as n (n)}
				<button aria-pressed={player.loop === n} onclick={() => (player.loop = n)} title={n === 1 ? 'Tekrar yok' : `${n} kez tekrarla`}>{n === 1 ? 'Tek' : n + '×'}</button>
			{/each}
		</div>
		<label class="pick">
			<span class="muted">Ayet</span>
			<select value={player.ayah ?? 'all'} onchange={(e) => player.setAyah(e.currentTarget.value === 'all' ? null : Number(e.currentTarget.value))}>
				<option value="all">Tümü</option>
				{#each Array.from({ length: count }, (_, i) => i) as i (i)}
					<option value={i}>{i + 1}. ayet</option>
				{/each}
			</select>
		</label>
		{#if mode === 'esli'}
			<div class="seg" aria-label="Kâri ses seviyesi">
				{#each vols as v, i (v.label)}
					<button aria-pressed={volIdx === i} onclick={() => setVol(i)}>{v.label}</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.bar {
		padding: 0.75rem;
		display: grid;
		gap: 0.6rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		justify-content: center;
	}
	.big {
		min-width: 9rem;
		font-size: 1.05rem;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.92rem;
	}
	select {
		font: inherit;
		min-height: 2.5rem;
		border-radius: 999px;
		border: 1.5px solid var(--line);
		background: var(--paper);
		color: var(--ink);
		padding: 0 0.8rem;
	}
</style>
