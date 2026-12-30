<script lang="ts">
	import { onDestroy } from 'svelte';
	import {
		detectiveQuestions,
		exampleQuestions,
		fillQuestions,
		groupCards,
		groupFamilies,
		letterQuestions,
		orderSteps,
		tajweedGameRules,
		tajweedGameSources,
		wordPuzzles,
		type PracticeQuestion,
		type TajweedGameRule
	} from '#lib/data/tecvit-games';

	type Mode = 'select' | 'match' | 'quiz' | 'detective' | 'letters' | 'fill' | 'examples' | 'order' | 'groups' | 'word';
	type Card = { id: string; pair: string; text: string };
	type ChallengeMode = Exclude<Mode, 'select' | 'match' | 'order' | 'groups' | 'word'>;
	const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
	const makeCards = (): Card[] => shuffle(tajweedGameRules.flatMap((rule) => [
		{ id: `${rule.id}-rule`, pair: rule.id, text: rule.name },
		{ id: `${rule.id}-clue`, pair: rule.id, text: rule.match }
	]));

	let mode = $state<Mode>('select');
	let cards = $state<Card[]>(makeCards());
	let flipped = $state<string[]>([]);
	let matched = $state<string[]>([]);
	let locked = $state(false);
	let mismatchTimer: ReturnType<typeof setTimeout> | undefined;

	let questions = $state<PracticeQuestion[]>([]);
	let questionIndex = $state(0);
	let answer = $state<string | null>(null);
	let correctCount = $state(0);
	let challengeDone = $state(false);
	const currentQuestion = $derived(questions[questionIndex]);
	const challengeTitles: Record<ChallengeMode, string> = {
		quiz: 'Kuralı bul', detective: 'Kural dedektifi', letters: 'Harf torbası', fill: 'Eksik kuralı tamamla', examples: 'Örneği sınıflandır'
	};

	let groupItems = $state(shuffle(groupCards));
	let groupAnswers = $state<Record<string, string>>({});
	let groupChecked = $state<Record<string, boolean>>({});
	let orderedSteps = $state(shuffle(orderSteps));
	let orderResult = $state<'right' | 'wrong' | null>(null);
	let wordCurrent = $state<(typeof wordPuzzles)[number] | null>(null);
	let wordGuesses = $state<string[]>([]);
	const wordAlphabet = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZÂÎÛ'];
	const wordWrong = $derived(wordCurrent ? wordGuesses.filter((letter) => !wordCurrent!.word.includes(letter)).length : 0);
	const wordWon = $derived(wordCurrent ? [...wordCurrent.word].every((letter) => wordGuesses.includes(letter)) : false);
	const wordFinished = $derived(wordWon || wordWrong >= 6);

	function beginMatch() {
		cards = makeCards(); flipped = []; matched = []; locked = false; mode = 'match';
	}
	function flip(card: Card) {
		if (locked || matched.includes(card.pair) || flipped.includes(card.id)) return;
		flipped = [...flipped, card.id];
		if (flipped.length !== 1) {
			const first = cards.find((item) => item.id === flipped[0]);
			if (first?.pair === card.pair) {
				matched = [...matched, card.pair]; flipped = [];
			} else {
				locked = true;
				mismatchTimer = setTimeout(() => { flipped = []; locked = false; }, 900);
			}
		}
	}
	function beginChallenge(nextMode: ChallengeMode, pool: PracticeQuestion[]) {
		questions = shuffle(pool).map((q) => ({ ...q, options: shuffle(q.options) }));
		questionIndex = 0; answer = null; correctCount = 0; challengeDone = false; mode = nextMode;
	}
	function choose(option: string) {
		if (answer) return;
		answer = option;
		if (option === currentQuestion?.answer) correctCount += 1;
	}
	function nextQuestion() {
		if (questionIndex + 1 < questions.length) { questionIndex += 1; answer = null; }
		else challengeDone = true;
	}
	function beginGroups() {
		groupItems = shuffle(groupCards); groupAnswers = {}; groupChecked = {}; mode = 'groups';
	}
	function checkGroup(name: string) {
		const item = groupItems.find((card) => card.name === name);
		if (item) groupChecked[name] = groupAnswers[name] === item.family;
	}
	function beginOrder() { orderedSteps = shuffle(orderSteps); orderResult = null; mode = 'order'; }
	function moveStep(index: number, delta: number) {
		const next = index + delta;
		if (next < 0 || next >= orderedSteps.length) return;
		const items = [...orderedSteps];
		[items[index], items[next]] = [items[next]!, items[index]!];
		orderedSteps = items; orderResult = null;
	}
	function checkOrder() { orderResult = orderedSteps.every((step, i) => step === orderSteps[i]) ? 'right' : 'wrong'; }
	function beginWord() {
		const choices = wordPuzzles.filter((puzzle) => puzzle.word !== wordCurrent?.word);
		wordCurrent = choices[Math.floor(Math.random() * choices.length)] ?? wordPuzzles[0]!;
		wordGuesses = []; mode = 'word';
	}
	function guessLetter(letter: string) {
		if (!wordFinished && !wordGuesses.includes(letter)) wordGuesses = [...wordGuesses, letter];
	}
	onDestroy(() => clearTimeout(mismatchTimer));
</script>

<svelte:head><title>Öğrenme oyunları · Takipli Tilavet</title><meta name="description" content="Diyanet tecvid kaynaklarından hazırlanan eşleştirme ve kural bulma oyunları." /></svelte:head>

<div class="wrap page">
	<a class="back" href="/">← Ana sayfa</a>
	<header class="intro">
		<p class="eyebrow">ÖĞREN · UYGULA · TEKRAR ET</p>
		<h1>Tecvit oyunları</h1>
		<p class="lead">Kuralları kısa etkinliklerle pekiştir. Coin, ödül ve sıralama yok; amaç kuralı tanımak ve doğru açıklamayı öğrenmek.</p>
	</header>

	{#if mode === 'select'}
		<section class="game-list" aria-label="Oyun seç">
			<article class="card game-card"><span class="badge">12 kart · 6 çift</span><h2>Kural kartlarını eşleştir</h2><p class="muted">Tecvit kuralını onu anlatan kısa ipucuyla eşleştir.</p><button class="btn primary" onclick={beginMatch}>Eşleştirmeyi başlat</button></article>
			<article class="card game-card"><span class="badge">6 soru</span><h2>Kuralı bul</h2><p class="muted">Verilen şartlara uygun tecvidi seç ve açıklamasını gör.</p><button class="btn primary" onclick={() => beginChallenge('quiz', tajweedGameRules.map((r) => ({ prompt: r.question, answer: r.answer, explanation: r.match, options: tajweedGameRules.map((x) => x.answer) })))}>Sorulara başla</button></article>
			<article class="card game-card"><span class="badge">3 ipucu</span><h2>Kural dedektifi</h2><p class="muted">Kuralın oluşma şartını inceleyip hangi tecvidi anlattığını bul.</p><button class="btn primary" onclick={() => beginChallenge('detective', detectiveQuestions)}>Dedektif turuna başla</button></article>
			<article class="card game-card"><span class="badge">5 harf sorusu</span><h2>Harf torbası</h2><p class="muted">Tecvid kurallarını doğuran harf gruplarını tanı.</p><button class="btn primary" onclick={() => beginChallenge('letters', letterQuestions)}>Harfleri çalış</button></article>
			<article class="card game-card"><span class="badge">5 tamamlama</span><h2>Eksik kuralı tamamla</h2><p class="muted">Kural cümlesindeki boşluğa uygun tecvidi yerleştir.</p><button class="btn primary" onclick={() => beginChallenge('fill', fillQuestions)}>Boşlukları doldur</button></article>
			<article class="card game-card"><span class="badge">4 adım</span><h2>Doğru sıralama</h2><p class="muted">Bir tecvid kuralını incelerken izlenen adımları sıraya koy.</p><button class="btn primary" onclick={beginOrder}>Sıralamayı başlat</button></article>
			<article class="card game-card"><span class="badge">10 kart</span><h2>Kuralı grupla</h2><p class="muted">Kuralları sakin nûn/tenvin, sakin mîm ve diğer konulara ayır.</p><button class="btn primary" onclick={beginGroups}>Gruplamayı başlat</button></article>
			<article class="card game-card"><span class="badge">8 örnek</span><h2>Örneği sınıflandır</h2><p class="muted">Arapça örnekteki tecvid kuralını belirle, sonra ipucunu oku.</p><button class="btn primary" onclick={() => beginChallenge('examples', exampleQuestions)}>Örnekleri incele</button></article>
			<article class="card game-card"><span class="badge">Harf tahmini</span><h2>Tecvit kelimesini bul</h2><p class="muted">İpucunu oku ve gizlenen tecvid terimini harf harf tamamla.</p><button class="btn primary" onclick={beginWord}>Bulmacayı başlat</button></article>
		</section>
	{:else if mode === 'match'}
		<section class="play card" aria-labelledby="match-title">
			<div class="play-head"><div><h2 id="match-title">Kural kartlarını eşleştir</h2><p class="muted">Bir kural ve ona ait açıklama kartını aç.</p></div><p class="count">{matched.length} / {tajweedGameRules.length} eşleşti</p></div>
			<div class="memory-grid">{#each cards as card (card.id)}{@const visible = flipped.includes(card.id) || matched.includes(card.pair)}<button class="memory-card" class:shown={visible} class:done={matched.includes(card.pair)} aria-pressed={visible} onclick={() => flip(card)}>{visible ? card.text : 'Kartı aç'}</button>{/each}</div>
			{#if matched.length === tajweedGameRules.length}<p class="complete" role="status">Hepsini eşleştirdin. İstersen yeniden oynayabilirsin.</p>{/if}
			<div class="actions"><button class="btn" onclick={beginMatch}>Yeniden karıştır</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div>
		</section>
	{:else if mode === 'order'}
		<section class="play card"><div class="play-head"><div><h2>Doğru sıralama</h2><p class="muted">Kartları yukarı/aşağı düğmeleriyle sırala.</p></div></div>
			<ol class="order-list">{#each orderedSteps as step, i (step)}<li><span>{step}</span><div><button class="btn small" disabled={i === 0} aria-label="Yukarı taşı" onclick={() => moveStep(i, -1)}>↑</button><button class="btn small" disabled={i === orderedSteps.length - 1} aria-label="Aşağı taşı" onclick={() => moveStep(i, 1)}>↓</button></div></li>{/each}</ol>
			{#if orderResult}<p class:complete={orderResult === 'right'} class="feedback" role="status">{orderResult === 'right' ? 'Sıralama doğru. Önce işareti fark et, ardından sonraki harfe bak ve kuralı belirle.' : 'Henüz doğru sırada değil. Sakin nûn veya tenvini bulduktan sonra onu takip eden harfi incele.'}</p>{/if}
			<div class="actions"><button class="btn primary" onclick={checkOrder}>Sıralamayı kontrol et</button><button class="btn" onclick={beginOrder}>Yeniden karıştır</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div>
		</section>
	{:else if mode === 'groups'}
		<section class="play card"><div class="play-head"><div><h2>Kuralı grupla</h2><p class="muted">Her kural için uygun başlığı seçip kontrol et.</p></div><p class="count">{Object.keys(groupChecked).length} / {groupItems.length} incelendi</p></div>
			<div class="group-list">{#each groupItems as item (item.name)}<div class="group-row"><strong>{item.name}</strong><label><span class="sr">{item.name} hangi gruba ait?</span><select value={groupAnswers[item.name] ?? ''} onchange={(event) => { groupAnswers[item.name] = event.currentTarget.value; delete groupChecked[item.name]; }}><option value="">Grup seç</option>{#each groupFamilies as family (family)}<option value={family}>{family}</option>{/each}</select></label><button class="btn small" disabled={!groupAnswers[item.name]} onclick={() => checkGroup(item.name)}>Kontrol et</button>{#if groupChecked[item.name] !== undefined}<span class:complete={groupChecked[item.name]} class="mark">{groupChecked[item.name] ? 'Doğru' : `Doğrusu: ${item.family}`}</span>{/if}</div>{/each}</div>
			{#if Object.keys(groupChecked).length === groupItems.length}<p class="complete" role="status">Tüm kartları inceledin.</p>{/if}
			<div class="actions"><button class="btn" onclick={beginGroups}>Kartları yenile</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div>
		</section>
	{:else if mode === 'word' && wordCurrent}
		<section class="play card"><div class="play-head"><div><h2>Tecvit kelimesini bul</h2><p class="muted">Yanlış tahmin hakkı: {Math.max(0, 6 - wordWrong)}</p></div></div>
			<p class="word-clue">{wordCurrent.clue}</p>
			<div class="word-slots" aria-label="Gizli kelime">{#each [...wordCurrent.word] as letter, i (i)}<span>{wordGuesses.includes(letter) || wordFinished ? letter : '＿'}</span>{/each}</div>
			<div class="letter-pad" aria-label="Harf seçimi">{#each wordAlphabet as letter (letter)}<button class="letter" class:hit={wordGuesses.includes(letter) && wordCurrent.word.includes(letter)} class:miss={wordGuesses.includes(letter) && !wordCurrent.word.includes(letter)} disabled={wordGuesses.includes(letter) || wordFinished} onclick={() => guessLetter(letter)}>{letter}</button>{/each}</div>
			{#if wordFinished}<div class="feedback" role="status"><strong>{wordWon ? 'Kelimeyi buldun.' : `Kelime: ${wordCurrent.word}`}</strong><p>{wordCurrent.explanation}</p><button class="btn primary" onclick={beginWord}>Başka kelime</button></div>{/if}
			<div class="actions"><button class="btn" onclick={beginWord}>Yeni bulmaca</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div>
		</section>
	{:else if challengeDone}
		<section class="play card"><h2>{challengeTitles[mode as ChallengeMode]}</h2><p class="complete" role="status">Tur tamamlandı: {correctCount} / {questions.length} doğru.</p><p class="muted">İstersen aynı etkinliği tekrar edebilir veya başka bir oyun seçebilirsin.</p><div class="actions"><button class="btn primary" onclick={() => beginChallenge(mode as ChallengeMode, questions)}>Yeniden oyna</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div></section>
	{:else if currentQuestion}
		<section class="play card" aria-labelledby="challenge-title"><div class="play-head"><div><h2 id="challenge-title">{challengeTitles[mode as ChallengeMode]}</h2><p class="muted">Soru {questionIndex + 1} / {questions.length}</p></div></div>
			{#if currentQuestion.example}<p class="arabic-example" dir="rtl" lang="ar">{currentQuestion.example}</p>{/if}
			<p class="question">{currentQuestion.prompt}</p>
			<div class="options">{#each currentQuestion.options as option (option)}<button class="option" class:correct={answer && option === currentQuestion.answer} class:incorrect={answer === option && option !== currentQuestion.answer} disabled={!!answer} onclick={() => choose(option)}>{option}</button>{/each}</div>
			{#if answer}<div class="feedback" aria-live="polite"><strong>{answer === currentQuestion.answer ? 'Doğru.' : `Doğru cevap: ${currentQuestion.answer}.`}</strong><p>{currentQuestion.explanation}</p><button class="btn primary" onclick={nextQuestion}>{questionIndex + 1 < questions.length ? 'Sonraki soru' : `Tamamla · ${correctCount}/${questions.length}`}</button></div>{/if}
			<div class="actions"><button class="btn" onclick={() => beginChallenge(mode as ChallengeMode, questions)}>Turu yenile</button><button class="btn" onclick={() => mode = 'select'}>Oyunlara dön</button></div>
		</section>
	{/if}

	<aside class="sources card"><h2>Kaynaklar</h2><p>Oyun ipuçları Diyanet’in tecvid eğitimindeki kural başlıkları ve açıklamalardan hareketle kısaltılıp yeniden ifade edildi. Kıraat uygulaması için öğretmeninden destek al.</p><ul>{#each tajweedGameSources as source (source.url)}<li><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>{/each}</ul></aside>
</div>

<style>
	.page{display:grid;gap:1.15rem}.back{color:var(--muted);text-decoration:none}.intro{display:grid;gap:.45rem}.eyebrow{font-size:.78rem;letter-spacing:.12em;color:var(--sage-deep);font-weight:700}.lead{max-width:44rem;color:var(--muted);font-size:1.05rem}.game-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}.game-card{padding:1.2rem;display:grid;gap:.65rem;align-content:start}.badge{justify-self:start;padding:.2rem .65rem;border-radius:999px;background:var(--soft);font-size:.8rem;color:var(--muted)}.game-card h2,.play h2,.sources h2{font-size:1.3rem}.game-card .btn{justify-self:start;margin-top:.3rem}.play{padding:1rem;display:grid;gap:1rem}.play-head{display:flex;justify-content:space-between;align-items:start;gap:.8rem;flex-wrap:wrap}.count{font-weight:650;color:var(--sage-deep)}.memory-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}@media(min-width:42rem){.memory-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}.memory-card{min-height:7.2rem;padding:.8rem;border:1.5px solid var(--line);border-radius:14px;background:var(--soft);color:var(--ink);font:inherit;text-align:center;cursor:pointer}.memory-card.shown{background:var(--paper)}.memory-card.done{border-color:var(--sage-deep);background:color-mix(in srgb,var(--sage) 28%,var(--paper))}.question{font-size:1.15rem;font-weight:600}.arabic-example{margin:0;text-align:center;font-family:var(--font-ar);font-size:2.1rem;line-height:1.8}.options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.55rem}.option{min-height:3rem;padding:.6rem .8rem;border:1.5px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);font:inherit;text-align:start;cursor:pointer}.option:disabled{cursor:default}.option.correct{background:color-mix(in srgb,var(--sage) 35%,var(--paper));border-color:var(--sage-deep)}.option.incorrect{background:color-mix(in srgb,var(--clay) 15%,var(--paper));border-color:var(--clay)}.feedback{padding:.8rem;border-inline-start:3px solid var(--sage-deep);background:var(--soft);display:grid;gap:.4rem}.feedback .btn{justify-self:start}.complete{color:var(--sage-deep);font-weight:650}.actions{display:flex;gap:.5rem;flex-wrap:wrap}.order-list,.group-list{display:grid;gap:.55rem;padding:0;list-style:none}.order-list li,.group-row{display:flex;justify-content:space-between;align-items:center;gap:.7rem;padding:.7rem;border:1px solid var(--line);border-radius:12px;background:var(--paper)}.order-list li>div{display:flex;gap:.3rem}.group-row{display:grid;grid-template-columns:1fr auto;align-items:center}.group-row label{grid-column:1/-1}.group-row select{width:100%;min-height:2.6rem;padding:.4rem .6rem;border:1.5px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font:inherit}.group-row .mark{font-size:.85rem}.word-clue{max-width:48rem}.word-slots{display:flex;justify-content:center;gap:.45rem;flex-wrap:wrap;font-size:2rem;font-weight:700;letter-spacing:.1em}.word-slots span{min-width:1.5rem;text-align:center;border-bottom:2px solid var(--sage-deep);font-family:var(--font-display)}.letter-pad{display:grid;grid-template-columns:repeat(auto-fit,minmax(2.5rem,1fr));gap:.4rem}.letter{min-height:2.7rem;border:1.5px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font:inherit;font-weight:650}.letter:disabled{opacity:.65}.letter.hit{background:color-mix(in srgb,var(--sage) 35%,var(--paper));border-color:var(--sage-deep)}.letter.miss{background:color-mix(in srgb,var(--clay) 15%,var(--paper));border-color:var(--clay)}.sources{padding:1rem;display:grid;gap:.45rem;max-width:54rem}.sources p,.sources li{font-size:.9rem;color:var(--muted)}.sources ul{margin:0;padding-inline-start:1.3rem;display:grid;gap:.35rem}.sources a{color:var(--sage-deep)}
</style>
