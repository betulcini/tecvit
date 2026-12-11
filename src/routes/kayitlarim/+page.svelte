<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import RecordingCard from '#lib/components/RecordingCard.svelte';
	import { listRecs, type Rec } from '#lib/db';
	import { getLesson, layout } from '#lib/lessons';

	let recs = $state<Rec[]>([]);
	let loaded = $state(false);

	async function refresh() {
		try {
			recs = await listRecs();
		} finally {
			loaded = true;
		}
	}
	onMount(refresh);
</script>

<div class="wrap page">
	<h1>Kayıtlarım</h1>
	<p class="muted">Kayıtların yalnızca bu cihazda, tarayıcının içinde saklanır. Tarayıcı verilerini silersen kayıtlar da silinir.</p>

	{#if loaded && !recs.length}
		<p>Henüz kayıt yok. Bir derste <a href={resolve('/')}>“Sıra sende”</a> modunu seçip ilk kaydını yap.</p>
	{/if}

	<div class="list">
		{#each recs as r (r.id)}
			{@const l = getLesson(r.slug)}
			{#if l}
				<RecordingCard rec={r} lay={layout(l)} title={l.title} onchange={refresh} />
			{/if}
		{/each}
	</div>
</div>

<style>
	.page {
		display: grid;
		gap: 1rem;
	}
	.list {
		display: grid;
		gap: 0.75rem;
	}
</style>
