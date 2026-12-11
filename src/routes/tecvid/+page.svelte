<script lang="ts">
	import { resolve } from '$app/paths';
	import { tecvidCategories, tecvidModules } from '#lib/tecvid';
	import { tecvidProgress } from '#lib/tecvid-progress.svelte';
	import { t } from '#lib/i18n/index.svelte';

	let query = $state('');
	let category = $state('Tümü');
	let filtered = $derived(tecvidModules.filter((m) => {
		const text = `${m.title} ${m.category} ${m.keywords} ${m.intro}`.toLocaleLowerCase('tr');
		return (category === 'Tümü' || m.category === category) && (!query.trim() || text.includes(query.trim().toLocaleLowerCase('tr')));
	}));
</script>

<svelte:head><title>Tecvit modülleri · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<header class="intro">
		<p class="eyebrow">ÖĞREN · UYGULA · TEKRAR ET</p>
		<h1>Tecvit modülleri</h1>
		<p class="lead">Temel kuralları kısa derslerle öğren, örnek üzerinde dene ve ilerlemeni kaydet.</p>
		<p class="muted">{tecvidProgress.done.length} / {tecvidModules.length} modül tamamlandı · {tecvidProgress.dueCount} tekrar bekliyor</p>
	</header>

	<section class="filters" aria-label="Modül arama ve filtreleme">
		<label class="search">
			<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.3"/><path d="m16.2 16.2 5 5"/></svg>
			<span class="sr">Modül ara</span>
			<input type="search" bind:value={query} placeholder="Kural veya konu ara" />
		</label>
		<label class="filter"><span>Konu</span>
			<select bind:value={category}>
				<option value="Tümü">Tüm konular</option>
				{#each tecvidCategories as c (c)}<option value={c}>{c}</option>{/each}
			</select>
		</label>
	</section>
	<p class="sr" role="status" aria-live="polite">{filtered.length} modül gösteriliyor.</p>

	{#if filtered.length}
		<ul class="modules">
			{#each filtered as m, i (m.slug)}
				<li class="card module">
					<div class="meta"><span class="number">{String(i + 1).padStart(2, '0')}</span><span class="tag">{m.category}</span>{#if tecvidProgress.isDue(m.slug)}<span class="due">Tekrar zamanı</span>{:else if tecvidProgress.isDone(m.slug)}<span class="done">Tamamlandı</span>{/if}</div>
					<h2>{m.title}</h2>
					<p class="muted">{m.intro}</p>
					<a class="btn primary" href={resolve('/tecvid/[slug]', { slug: m.slug })}>{tecvidProgress.isDue(m.slug) ? 'Tekrar et' : tecvidProgress.isDone(m.slug) ? 'Tekrar aç' : 'Modüle başla'} <span aria-hidden="true">→</span></a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="card empty">Bu aramayla eşleşen modül bulunamadı.</p>
	{/if}

	<aside class="source card">
		<h2>Kaynaklar ve kapsam</h2>
		<p>Modül sıralaması Diyanet Kur’an Platformu Elif-Ba’daki Tecvid Uygulamaları konularından yararlanılarak düzenlendi. İçerikler kısa öğrenme notlarıdır; tilavetin doğruluğu için bir Kur’an öğreticisiyle çalış.</p>
		<p><a href="https://kuran.diyanet.gov.tr/elifba/" target="_blank" rel="noreferrer">Diyanet Kur’an Platformu · Elif-Ba</a></p>
		<p><a href="https://kurul.diyanet.gov.tr/tr/fetvalar/kuranin-kiraati/e4c6b440-d8da-48b0-a0dc-aeb000d9620d/tecvid-kurallari/01933666-3c40-7a54-2426-1fb669131440" target="_blank" rel="noreferrer">Din İşleri Yüksek Kurulu · Tecvid Kuralları</a> — tilavette tertil, harflerin mahreçleri ve tecvidin gözetilmesine dair karar.</p>
	</aside>
</div>

<style>
	.page{display:grid;gap:1.25rem}.intro{display:grid;gap:.5rem}.eyebrow{font-size:.78rem;letter-spacing:.12em;color:var(--sage-deep);font-weight:700}.lead{font-size:1.1rem;color:var(--muted);max-width:42rem}.filters{display:flex;gap:.75rem;flex-wrap:wrap;align-items:end}.search{position:relative;display:flex;align-items:center;flex:1 1 18rem}.search svg{position:absolute;inset-inline-start:.85rem;width:1.25rem;height:1.25rem;fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round}.search input,.filter select{min-height:2.8rem;border:1.5px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);font:inherit}.search input{width:100%;padding:.5rem .8rem;padding-inline-start:2.7rem}.filter{display:grid;gap:.2rem}.filter select{padding:.4rem 2rem .4rem .7rem}.modules{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:.9rem}.module{padding:1.1rem;display:grid;align-content:start;gap:.7rem}.module h2{font-size:1.35rem}.module>p{font-size:.94rem}.module .btn{justify-self:start;margin-top:.25rem}.meta{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;font-size:.8rem}.number{font-variant-numeric:tabular-nums;color:var(--muted)}.tag,.done,.due{border-radius:999px;background:var(--soft);padding:.2rem .6rem}.done{color:var(--sage-deep)}.due{color:var(--clay);font-weight:600}.empty{padding:1.25rem}.source{padding:1.1rem;display:grid;gap:.55rem;max-width:52rem}.source h2{font-size:1.25rem}.source p{font-size:.9rem;color:var(--muted)}
</style>
