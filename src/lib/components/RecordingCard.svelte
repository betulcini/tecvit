<script lang="ts">
	import { delRec, putRec, type Rec } from '#lib/db';
	import { plain, type Layout } from '#lib/lessons';

	let {
		rec,
		lay,
		title,
		onchange,
		onsample
	}: {
		rec: Rec;
		lay: Layout;
		title: string;
		onchange?: () => void;
		onsample?: (r: Rec) => void;
	} = $props();

	let url = $state('');
	// svelte-ignore state_referenced_locally
	let open = $state(false);
	let note = $state(rec.note);
	// svelte-ignore state_referenced_locally
	let marks = $state([...rec.marks]);
	let timer: ReturnType<typeof setTimeout>;

	$effect(() => {
		const u = URL.createObjectURL(rec.blob);
		url = u;
		return () => URL.revokeObjectURL(u);
	});

	function persist() {
		clearTimeout(timer);
		timer = setTimeout(() => void putRec({ ...rec, note, marks: [...marks] }), 300);
	}
	function toggle(i: number) {
		marks = marks.includes(i) ? marks.filter((m) => m !== i) : [...marks, i];
		persist();
	}
	async function remove() {
		if (!confirm('Bu kayıt silinsin mi?')) return;
		await delRec(rec.id);
		onchange?.();
	}

	const when = $derived(new Date(rec.createdAt).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }));
	const range = $derived(rec.ayah === null ? 'Tüm ders' : `${rec.ayah + 1}. ayet`);
	const words = $derived(
		lay.words.filter((w) => rec.ayah === null || w.a === rec.ayah)
	);
</script>

<article class="rc card">
	<header>
		<div>
			<h3>{title}</h3>
			<p class="muted">{range} · {when} · {Math.round(rec.duration)} sn</p>
		</div>
		<button class="btn small" onclick={remove}>Sil</button>
	</header>
	<!-- svelte-ignore a11y_media_has_caption -->
	<audio controls src={url} preload="metadata"></audio>
	<div class="acts">
		{#if onsample}<button class="btn small" onclick={() => onsample?.(rec)}>Örnek tilaveti dinle</button>{/if}
		<a class="btn small" href={url} download={`tecvit-${rec.slug}-${new Date(rec.createdAt).toISOString().slice(0, 10)}.webm`}>Kaydı paylaşmak için indir</a>
		<button class="btn small" aria-expanded={open} onclick={() => (open = !open)}>
			Hataları işaretle{marks.length ? ` (${marks.length})` : ''}
		</button>
	</div>
	{#if open}
		<p class="muted">Dinlerken hata duyduğun kelimeleri seç. Hatalar öğretmen eşliğinde değerlendirilmelidir; uygulama kendi başına “doğru/yanlış” demez.</p>
		<div class="chips" dir="rtl" lang="ar">
			{#each words as w (w.i)}
				<button class="chip" class:on={marks.includes(w.i)} aria-pressed={marks.includes(w.i)} onclick={() => toggle(w.i)}>{plain(w.word)}</button>
			{/each}
		</div>
		<label>
			<span class="sr">Not</span>
			<textarea bind:value={note} oninput={persist} rows="2" placeholder="Not ekle"></textarea>
		</label>
	{/if}
</article>

<style>
	.rc {
		padding: 1rem 1.1rem;
		display: grid;
		gap: 0.6rem;
	}
	header {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: flex-start;
	}
	audio {
		width: 100%;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.chip {
		font-family: var(--font-ar);
		font-size: 1.5rem;
		line-height: 1.8;
		border: 1.5px solid var(--line);
		background: var(--paper);
		color: var(--ink);
		border-radius: 10px;
		padding: 0 0.6rem;
		cursor: pointer;
	}
	.chip.on {
		border-color: var(--clay);
		background: color-mix(in srgb, var(--clay) 16%, var(--paper));
	}
	textarea {
		width: 100%;
		font: inherit;
		color: var(--ink);
		background: var(--paper);
		border: 1.5px solid var(--line);
		border-radius: 12px;
		padding: 0.6rem 0.8rem;
	}
</style>
