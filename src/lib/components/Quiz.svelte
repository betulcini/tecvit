<script lang="ts">
	import { GROUPS, RULES } from '#lib/data/rules';
	import { plain, type Layout } from '#lib/lessons';
	import type { Cls, Run } from '#lib/types';

	let { lay, onfinish, onlisten }: { lay: Layout; onfinish?: (score: number, total: number) => void; onlisten?: (wordIndex: number) => void } = $props();

	interface Q {
		kind: 'rule' | 'color' | 'reading';
		cls: Cls;
		rule: string;
		wordText: string;
		wordIndex: number;
		runText: string;
		options: string[];
		answer: string;
	}

	const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
	const clean = (t: string) => t.replace(/\u200d/g, '');

	function build(): Q[] {
		const pool: { cls: Cls; run: Run; word: string; i: number }[] = [];
		for (const fw of lay.words)
			for (const r of fw.word.runs) if (r.c && r.r) pool.push({ cls: r.c, run: r, word: plain(fw.word), i: fw.i });
		const present = [...new Set(pool.map((p) => p.cls))];
		const all = Object.keys(GROUPS) as Cls[];
		const picked: typeof pool = [];
		// önce her sınıftan birer örnek, sonra rastgele
		for (const c of shuffle(present)) picked.push(shuffle(pool.filter((p) => p.cls === c))[0]!);
		for (const p of shuffle(pool)) if (picked.length < 5 && !picked.includes(p)) picked.push(p);
		return shuffle(picked)
			.slice(0, 5)
			.map((p, i) => {
				const kind: Q['kind'] = i % 3 === 2 ? 'color' : i % 3 === 1 ? 'reading' : 'rule';
				const label = (c: Cls) => kind === 'rule' ? GROUPS[c].name : kind === 'color' ? GROUPS[c].color : GROUPS[c].hint;
				const others = shuffle(all.filter((c) => c !== p.cls)).slice(0, 3);
				return {
					kind,
					cls: p.cls,
					rule: p.run.r!,
					wordText: p.word,
					wordIndex: p.i,
					runText: clean(p.run.t),
					options: shuffle([p.cls, ...others]).map(label),
					answer: label(p.cls)
				};
			});
	}

	let qs = $state(build());
	let i = $state(0);
	let chosen = $state<string | null>(null);
	let score = $state(0);
	let finished = $state(false);
	let missed = $state<Q[]>([]);

	function choose(o: string) {
		if (chosen) return;
		chosen = o;
		if (o === qs[i]!.answer) score += 1;
		else missed = [...missed, qs[i]!];
	}
	function next() {
		if (i + 1 >= qs.length) {
			finished = true;
			onfinish?.(score, qs.length);
		} else {
			i += 1;
			chosen = null;
		}
	}
	function again() {
		qs = build();
		i = 0;
		chosen = null;
		score = 0;
		finished = false;
	}
	function retryMissed() {
		qs = shuffle(missed);
		missed = [];
		i = 0; chosen = null; score = 0; finished = false;
	}
</script>

<div class="quiz card">
	{#if !qs.length}
		<p class="muted">Bu derste değerlendirme sorusu üretilecek kural yok.</p>
	{:else if finished}
		<h3>{score} / {qs.length} doğru</h3>
		<p class="muted">{score === qs.length ? 'Hepsi doğru.' : 'Yanlış yaptığın kuralları renkli metinde tekrar incele.'}</p>
		{#if missed.length}<button class="btn primary" onclick={retryMissed}>Yanlışları tekrar çalış ({missed.length})</button>{/if}
		<button class="btn" onclick={again}>Yeni sorular</button>
	{:else}
		{@const q = qs[i]!}
		<p class="muted">Soru {i + 1} / {qs.length}</p>
		{#if onlisten && lay.words[qs[i]!.wordIndex]}<button class="btn small" onclick={() => onlisten?.(qs[i]!.wordIndex)}>Örneği dinle</button>{/if}
		{#if q.kind !== 'color'}
			<p class="q">{q.kind === 'rule' ? 'Vurgulanan bölümde hangi tecvit kuralı var?' : 'Vurgulanan bölümü nasıl okumalı?'}</p>
			<p class="ar sample" dir="rtl" lang="ar">
				{#each lay.words.filter((w) => plain(w.word) === q.wordText).slice(0, 1) as fw (fw.i)}
					{#each fw.word.runs as r, ri (ri)}<span class:target={r.r === q.rule && r.c === q.cls}>{r.t}</span>{/each}
				{/each}
			</p>
		{:else}
			<p class="q">Renk rehberine göre <strong>{GROUPS[q.cls].name}</strong> hangi renkle gösterilir?</p>
		{/if}
		<div class="opts">
			{#each q.options as o (o)}
				<button class="opt" class:ok={chosen && o === q.answer} class:bad={chosen === o && o !== q.answer} disabled={!!chosen} onclick={() => choose(o)}>{o}</button>
			{/each}
		</div>
		{#if chosen}
			<div class="why" aria-live="polite">
				<p><strong>{chosen === q.answer ? 'Doğru.' : 'Doğru cevap: ' + q.answer + '.'}</strong> {RULES[q.rule]?.name}: {RULES[q.rule]?.tip}</p>
				<button class="btn primary" onclick={next}>{i + 1 >= qs.length ? 'Bitir' : 'Sonraki soru'}</button>
			</div>
		{/if}
	{/if}
</div>

<style>
	.quiz {
		padding: 1.1rem 1.25rem;
		display: grid;
		gap: 0.75rem;
	}
	.q {
		font-weight: 500;
	}
	.sample {
		margin: 0;
		font-size: 2rem;
		line-height: 2.2;
	}
	.target {
		background: var(--m-kalin);
		border-bottom: 3px solid var(--sage-deep);
		border-radius: 0.2em;
	}
	.opts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.5rem;
	}
	.opt {
		min-height: 2.75rem;
		font: inherit;
		border: 1.5px solid var(--line);
		background: var(--paper);
		color: var(--ink);
		border-radius: 12px;
		cursor: pointer;
	}
	.opt:hover:not([disabled]) {
		border-color: var(--sage);
	}
	.opt.ok {
		background: color-mix(in srgb, var(--sage) 35%, var(--paper));
		border-color: var(--sage-deep);
	}
	.opt.bad {
		border-color: var(--clay);
		background: color-mix(in srgb, var(--clay) 14%, var(--paper));
	}
	.why {
		display: grid;
		gap: 0.6rem;
		justify-items: start;
	}
</style>
