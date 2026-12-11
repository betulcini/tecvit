<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Stage from '#lib/components/Stage.svelte';
	import { layout, lessons, plain } from '#lib/lessons';

	let slug = $state(lessons[0]!.slug);
	const lesson = $derived(lessons.find((l) => l.slug === slug)!);
	const lay = $derived(layout(lesson));

	let audio: HTMLAudioElement | undefined = $state();
	let src = $state('');
	let fileName = $state('');
	let rate = $state(1);
	let starts = $state<number[]>([]);
	let end = $state<number | null>(null);
	let msg = $state('');

	const n = $derived(lay.words.length);
	const pointer = $derived(starts.length);
	const done = $derived(pointer >= n && end !== null);

	function pickFile(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f) return;
		if (src) URL.revokeObjectURL(src);
		src = URL.createObjectURL(f);
		fileName = f.name;
	}
	function mark() {
		if (!audio || pointer >= n) return;
		starts = [...starts, +audio.currentTime.toFixed(2)];
	}
	function finish() {
		if (!audio || pointer < n) return;
		end = +audio.currentTime.toFixed(2);
	}
	function undo() {
		starts = starts.slice(0, -1);
		end = null;
	}
	function reset() {
		starts = [];
		end = null;
		msg = '';
	}
	$effect(() => {
		if (audio) audio.playbackRate = rate;
	});

	const rows = $derived<[number, number][]>(
		starts.map((s, i) => {
			const next = starts[i + 1];
			const e = next !== undefined ? Math.min(+(next - 0.03).toFixed(2), +(s + 3).toFixed(2)) : (end ?? +(s + 1).toFixed(2));
			return [s, Math.max(e, s + 0.05)];
		})
	);
	const json = $derived(JSON.stringify({ audio: `${slug}.mp3`, words: rows }, null, 1));

	function onkey(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
		if (e.code === 'Space') {
			e.preventDefault();
			mark();
		} else if (e.key === 'Backspace') {
			e.preventDefault();
			undo();
		} else if (e.key === 'Enter') {
			e.preventDefault();
			finish();
		}
	}
	onMount(() => window.addEventListener('keydown', onkey));
	onDestroy(() => {
		if (typeof window !== 'undefined') window.removeEventListener('keydown', onkey);
		if (src) URL.revokeObjectURL(src);
	});

	async function copy() {
		await navigator.clipboard.writeText(json);
		msg = 'Kopyalandı.';
	}
	function download() {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
		a.download = `${slug}.json`;
		a.click();
		URL.revokeObjectURL(a.href);
	}
	function preview() {
		localStorage.setItem(`tecvit:timings:${slug}`, json);
		msg = 'Bu tarayıcıda önizleme için kaydedildi. Derse git, vurgu bu zamanlamayla çalışır.';
	}
	function clearPreview() {
		localStorage.removeItem(`tecvit:timings:${slug}`);
		msg = 'Önizleme zamanlaması silindi.';
	}
	function edit(i: number, k: 0 | 1, v: string) {
		const x = Number(v);
		if (Number.isNaN(x)) return;
		if (k === 0) starts = starts.map((s, j) => (j === i ? x : s));
		else if (i === n - 1) end = x;
	}
</script>

<svelte:head><title>Zamanlama aracı · Takipli Tilavet</title></svelte:head>

<div class="wrap page">
	<p><a href={resolve('/')}>← Dersler</a></p>
	<h1>Zamanlama aracı</h1>
	<p class="muted">
		Kâri okurken her kelime başladığı anda <kbd>Boşluk</kbd> tuşuna bas. Yanlış bastıysan <kbd>Geri</kbd> (Backspace) ile son işareti sil. Son kelime bitince <kbd>Enter</kbd>. Sonuç JSON dosyasını <code>static/timings/{slug}.json</code> olarak projeye ekle. Zamanlamalar bir tecvit uzmanı tarafından kontrol edilmelidir.
	</p>

	<div class="ctl card">
		<label>
			Ders
			<select bind:value={slug} onchange={reset}>
				{#each lessons as l (l.slug)}<option value={l.slug}>{l.title}</option>{/each}
			</select>
		</label>
		<label>
			Ses dosyası (MP3)
			<input type="file" accept="audio/*" onchange={pickFile} />
		</label>
		<label>
			Hız
			<select bind:value={rate}>
				<option value={0.5}>0,5×</option>
				<option value={0.75}>0,75×</option>
				<option value={1}>1×</option>
			</select>
		</label>
	</div>

	{#if src}
		<audio bind:this={audio} controls {src}></audio>
		<p class="muted">{fileName}</p>
	{:else}
		<p class="muted">Başlamak için bir MP3 seç. Dosya sunucuya yüklenmez, tarayıcıda kalır.</p>
	{/if}

	<Stage {lay} active={pointer < n ? pointer : -1} playing={false} />

	<div class="acts">
		<button class="btn primary big" onclick={mark} disabled={!src || pointer >= n}>Kelime başladı (Boşluk)</button>
		<button class="btn" onclick={undo} disabled={!pointer}>Geri al</button>
		<button class="btn" onclick={finish} disabled={pointer < n}>Bitti (Enter)</button>
		<button class="btn" onclick={reset}>Sıfırla</button>
		<span class="muted">{pointer} / {n} kelime</span>
	</div>

	{#if pointer}
		<details open={done}>
			<summary>Zamanlar ({pointer})</summary>
			<div class="tbl">
				{#each rows as r, i (i)}
					<div class="row">
						<span class="ar-s" lang="ar" dir="rtl">{plain(lay.words[i]!.word)}</span>
						<input type="number" step="0.01" value={r[0]} onchange={(e) => edit(i, 0, e.currentTarget.value)} aria-label="Başlangıç {i + 1}" />
						<input type="number" step="0.01" value={r[1]} disabled={i !== n - 1} onchange={(e) => edit(i, 1, e.currentTarget.value)} aria-label="Bitiş {i + 1}" />
					</div>
				{/each}
			</div>
		</details>
	{/if}

	{#if done}
		<div class="card out">
			<h2>Sonuç</h2>
			<textarea readonly rows="8" value={json}></textarea>
			<div class="acts">
				<button class="btn primary" onclick={download}>{slug}.json indir</button>
				<button class="btn" onclick={copy}>Kopyala</button>
				<button class="btn" onclick={preview}>Bu tarayıcıda önizle</button>
				<button class="btn" onclick={clearPreview}>Önizlemeyi sil</button>
			</div>
		</div>
	{/if}
	{#if msg}<p role="status">{msg}</p>{/if}
</div>

<style>
	.page {
		display: grid;
		gap: 1rem;
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 1.5rem;
		padding: 1rem 1.25rem;
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.9rem;
	}
	select,
	input[type='number'],
	textarea {
		font: inherit;
		color: var(--ink);
		background: var(--paper);
		border: 1.5px solid var(--line);
		border-radius: 10px;
		padding: 0.35rem 0.6rem;
	}
	audio {
		width: 100%;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.big {
		min-width: 14rem;
	}
	kbd {
		background: var(--soft);
		border: 1px solid var(--line);
		border-radius: 6px;
		padding: 0.05rem 0.4rem;
		font-size: 0.85em;
	}
	code {
		background: var(--soft);
		padding: 0.05rem 0.3rem;
		border-radius: 5px;
		font-size: 0.85em;
	}
	.tbl {
		display: grid;
		gap: 0.3rem;
		margin-top: 0.5rem;
		max-height: 22rem;
		overflow: auto;
	}
	.row {
		display: grid;
		grid-template-columns: 1fr 7rem 7rem;
		gap: 0.5rem;
		align-items: center;
	}
	.ar-s {
		font-family: var(--font-ar);
		font-size: 1.4rem;
		text-align: right;
	}
	.out {
		padding: 1rem 1.25rem;
		display: grid;
		gap: 0.75rem;
	}
	textarea {
		width: 100%;
		font-family: ui-monospace, monospace;
		font-size: 0.8rem;
	}
</style>
