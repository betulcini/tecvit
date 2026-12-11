<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import { tecvidProgress } from '#lib/tecvid-progress.svelte';
	let { data }: PageProps = $props();
	let step = $state(0);
	let score = $state(0);
	let selected = $state<number | null>(null);
	let answered = $state(false);
	let finished = $state(false);
	let passed = $state(false);
	const quiz = $derived(data.quiz.map((item, index) => {
		let hash = 0;
		for (const char of data.module.slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
		const offset = item.choices.length ? (hash + index * 17) % item.choices.length : 0;
		return {
			...item,
			choices: item.choices.map((_, i) => item.choices[(i + offset) % item.choices.length]!),
			answer: (item.answer - offset + item.choices.length) % item.choices.length
		};
	}));
	const question = $derived(quiz[step]);
	const correct = $derived(selected === question?.answer);
	function answer(i: number) {
		if (answered) return;
		selected = i;
		answered = true;
		if (i === question?.answer) score += 1;
	}
	function next() {
		if (step + 1 < quiz.length) {
			step += 1;
			selected = null;
			answered = false;
			return;
		}
		passed = tecvidProgress.review(data.module.slug, score, quiz.length);
		finished = true;
	}
</script>

<svelte:head><title>{data.module.title} · Tecvit modülleri</title></svelte:head>

<article class="wrap page">
	<p><a href={resolve('/tecvid')}>← Tecvit modülleri</a></p>
	<header class="head"><span class="tag">{data.module.category}</span><h1>{data.module.title}</h1><p class="lead">{data.module.intro}</p></header>
	<section class="card lesson">
		<h2>Öğren</h2>
		<ol>{#each data.module.lesson as point (point)}<li>{point}</li>{/each}</ol>
		<div class="example"><span class="muted">Örnek</span><p class="ar" lang="ar" dir="rtl">{data.module.example}</p></div>
		<p class="muted note">Arapça örneği ve uygulamayı bir Kur’an öğreticisinden dinleyip kontrol et.</p>
	</section>

	<section class="card practice" aria-labelledby="practice-title">
		<h2 id="practice-title">Bu kuralı surelerde bul</h2>
		{#if data.related.length}
			{#each data.related as lesson (lesson.slug)}
				<div class="related"><h3>{lesson.title}</h3><div class="words">
					{#each lesson.examples as example (`${example.index}-${example.rule}`)}
						<a class="word" lang="ar" dir="rtl" href={`${resolve('/ders/[slug]', { slug: lesson.slug })}?word=${example.index}`} aria-label={`Ders: ${lesson.title}; kural örneği ${example.text}. Dersi aç`}>{example.text}<span class="sr">— {lesson.title} dersinde aç</span></a>
					{/each}
				</div><a href={resolve('/ders/[slug]', { slug: lesson.slug })}>Dersi aç →</a></div>
			{/each}
		{:else}
			<p class="muted">Bu konu için mevcut sure derslerinde işaretli örnek yok. Yeni sureler eklendikçe eşleşen örnekler burada görünecek.</p>
		{/if}
	</section>

	<section class="card quiz" aria-labelledby="quiz-title" aria-live="polite">
		<h2 id="quiz-title">Kendini dene</h2>
		{#if !finished && question}
			<p class="muted">Soru {step + 1} / {quiz.length}</p>
			<p>{question.question}</p>
			<div class="choices" role="group" aria-label={`Soru ${step + 1} cevapları`}>
				{#each question.choices as choice, i (`${step}-${i}`)}
					<button class="btn choice" class:selected={selected === i} class:correct={answered && i === question.answer} class:wrong={selected === i && !correct} aria-pressed={selected === i} disabled={answered} onclick={() => answer(i)}>{choice}</button>
				{/each}
			</div>
			{#if answered}
				<p class="feedback" class:good={correct} role="status">{correct ? 'Doğru.' : 'Bu kez olmadı. Doğru cevabı inceleyip devam et.'}</p>
				<button class="btn primary" onclick={next}>{step + 1 < quiz.length ? 'Sonraki soru' : 'Sonucu gör'}</button>
			{/if}
		{:else}
			<p class="score">{score} / {quiz.length} doğru</p>
			<p class="feedback" class:good={passed} role="status">{passed ? 'Modül tamamlandı. İlk tekrar yarın için planlandı.' : 'Tamamlamak için en az üç sorudan ikisini doğru yanıtla. Tekrar zamanı geldiğinde bu kısa sınav yeniden açılır.'}</p>
			{#if tecvidProgress.isDone(data.module.slug)}<p class="muted">{tecvidProgress.isDue(data.module.slug) ? 'Bu modülün tekrarı geldi.' : 'Modül tamamlandı.'}</p>{/if}
			<button class="btn" onclick={() => { step = 0; score = 0; selected = null; answered = false; finished = false; }}>Tekrar çöz</button>
		{/if}
	</section>

	<p class="source">Kaynak çizgisi: Diyanet Kur’an Platformu Elif-Ba’nın tecvid uygulamaları ve Din İşleri Yüksek Kurulu’nun tilavetin tertil, mahreç ve tecvid gözetilmesine dair açıklaması. <a href="https://kuran.diyanet.gov.tr/elifba/" target="_blank" rel="noreferrer">Elif-Ba</a> · <a href="https://kurul.diyanet.gov.tr/tr/fetvalar/kuranin-kiraati/e4c6b440-d8da-48b0-a0dc-aeb000d9620d/tecvid-kurallari/01933666-3c40-7a54-2426-1fb669131440" target="_blank" rel="noreferrer">Kurul kararı</a></p>
</article>

<style>
	.page{display:grid;gap:1rem;max-width:48rem}.head{display:grid;gap:.6rem}.head h1{margin-top:.15rem}.lead{color:var(--muted);font-size:1.08rem}.tag{justify-self:start;border-radius:999px;background:var(--soft);padding:.25rem .75rem;font-size:.85rem}.lesson,.practice,.quiz{padding:1.2rem;display:grid;gap:.8rem}.lesson h2,.practice h2,.quiz h2{font-size:1.4rem}.lesson ol{margin:0;padding-inline-start:1.4rem;display:grid;gap:.55rem}.example{padding:1rem;background:var(--soft);border-radius:12px;display:grid;gap:.2rem}.ar{font-family:var(--font-ar);font-size:calc(2.1rem * var(--ar-scale));line-height:1.8}.note,.source{font-size:.88rem;color:var(--muted)}.related{display:grid;gap:.5rem;border-top:1px solid var(--line);padding-top:.8rem}.related h3{font-size:1.1rem}.words{display:flex;gap:.5rem;flex-wrap:wrap}.word{font-family:var(--font-ar);font-size:1.5rem;direction:rtl;padding:.25rem .6rem;border:1px solid var(--line);border-radius:10px;background:var(--soft)}.choices{display:grid;gap:.5rem}.choice{justify-content:flex-start;text-align:start;border-radius:12px}.choice.selected{border-color:var(--gold-line)}.choice.correct{background:color-mix(in srgb,var(--sage) 28%,var(--paper))}.choice.wrong{background:color-mix(in srgb,var(--clay) 16%,var(--paper))}.feedback{font-weight:600}.feedback.good{color:var(--sage-deep)}.source{line-height:1.7}.score{font-size:1.3rem;font-weight:700}
</style>
