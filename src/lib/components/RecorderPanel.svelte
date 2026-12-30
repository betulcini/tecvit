<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { addRec, listRecs, type Rec } from '#lib/db';
	import type { Layout } from '#lib/lessons';
	import type { Player } from '#lib/player.svelte';
	import { progress } from '#lib/progress.svelte';
	import { micSupported, startRecording, type ActiveRecording } from '#lib/recorder';
	import RecordingCard from './RecordingCard.svelte';
	import Icon from './Icon.svelte';

	let { slug, lay, player, onrecorded }: { slug: string; lay: Layout; player: Player; onrecorded?: (duration: number, fullLesson: boolean) => void } = $props();

	let recs = $state<Rec[]>([]);
	let active: ActiveRecording | null = null;
	let recording = $state(false);
	let secs = $state(0);
	let error = $state('');
	let tick: ReturnType<typeof setInterval>;
	let supported = $state(true);
	let autoStop: ReturnType<typeof setTimeout>;
	let completedLoop = false;
	// svelte-ignore state_referenced_locally
	let seenCycles = player.cycles;

	async function refresh() {
		try {
			recs = await listRecs(slug);
		} catch {
			error = 'Kayıt günlüğü bu tarayıcıda açılamadı.';
		}
	}
	onMount(() => {
		supported = micSupported();
		void refresh();
	});
	onDestroy(() => {
		clearInterval(tick);
		clearTimeout(autoStop);
		active?.cancel();
	});

	async function begin() {
		error = '';
		try {
			active = await startRecording();
		} catch (e) {
			error =
				e instanceof DOMException && e.name === 'NotAllowedError'
					? 'Mikrofon izni verilmedi. Tarayıcı adres çubuğundan mikrofona izin verip tekrar dene.'
					: 'Mikrofon açılamadı. Bu özellik güvenli bağlantı (https) ister.';
			return;
		}
		recording = true;
		secs = 0;
		tick = setInterval(() => (secs += 1), 1000);
		seenCycles = player.cycles;
		completedLoop = false;
		player.setSilent(true);
		player.seek(player.start);
		void player.play();
	}

	async function finish() {
		if (!active) return;
		clearInterval(tick);
		clearTimeout(autoStop);
		player.pause();
		const a = active;
		active = null;
		recording = false;
		const { blob, mime, duration } = await a.stop();
		if (duration < 1 || !blob.size) {
			error = 'Kayıt çok kısa; kaydedilmedi.';
			return;
		}
		await addRec({
			id: crypto.randomUUID(),
			slug,
			ayah: player.ayah,
			createdAt: Date.now(),
			mime,
			duration,
			blob,
			marks: [],
			note: ''
		});
		progress.mark(slug, 'solo');
		onrecorded?.(duration, completedLoop && player.ayah === null);
		await refresh();
	}

	// görsel akış bitince kaydı kısa bir süre sonra kapat
	$effect(() => {
		const c = player.cycles;
		if (recording && c !== seenCycles) {
			seenCycles = c;
			completedLoop = true;
			autoStop = setTimeout(() => void finish(), 1500);
		}
	});

	function sample() {
		player.pause();
		player.setSilent(false);
		void player.play();
	}
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
</script>

<section class="rp">
	<div class="ctl card">
		{#if !supported}
			<p>Bu tarayıcı mikrofon kaydını desteklemiyor. Güncel Chrome, Edge, Safari veya Firefox kullan.</p>
		{:else if recording}
			<button class="btn rec big" onclick={finish}><Icon name="stop" size={20} /> Bitir · {mmss(secs)}</button>
			<p class="muted">Kayıt sürüyor. Renkli akışı takip ederek kendi sesinle oku.</p>
		{:else}
			<button class="btn rec big" onclick={begin}><Icon name="mic" size={20} /> Kaydı başlat</button>
			<p class="muted">Örnek ses çalmaz; sadece görsel akış ilerler. İstediğin ayeti yukarıdan seçebilirsin.</p>
		{/if}
		{#if error}<p class="err" role="alert">{error}</p>{/if}
	</div>

	{#if recs.length}
		<h3>Kayıtların</h3>
		<div class="list">
			{#each recs as r (r.id)}
				<RecordingCard rec={r} {lay} title={new Date(r.createdAt).toLocaleDateString('tr-TR')} onchange={refresh} onsample={() => { player.setAyah(r.ayah); sample(); }} />
			{/each}
		</div>
	{/if}
</section>

<style>
	.rp {
		display: grid;
		gap: 1rem;
	}
	.ctl {
		padding: 1rem 1.25rem;
		display: grid;
		gap: 0.5rem;
		justify-items: start;
	}
	.big {
		min-width: 12rem;
	}
	.err {
		color: var(--clay);
	}
	.list {
		display: grid;
		gap: 0.75rem;
	}
</style>
