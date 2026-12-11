<script lang="ts">
	import { onMount } from 'svelte';
	let { slug }: { slug: string } = $props();
	let text = $state('');
	let timer: ReturnType<typeof setTimeout>;
	const key = $derived(`tecvit:note:${slug}`);
	onMount(() => {
		try {
			text = localStorage.getItem(key) ?? '';
		} catch {
			/* yok say */
		}
	});
	function save() {
		clearTimeout(timer);
		timer = setTimeout(() => {
			try {
				localStorage.setItem(key, text);
			} catch {
				/* yok say */
			}
		}, 400);
	}
</script>

<label class="note">
	<span class="sr">Öğretmen notu</span>
	<textarea bind:value={text} oninput={save} rows="4" placeholder="Öğretmenin geri bildirimi ya da kendi notların. Bu cihazda saklanır."></textarea>
</label>

<style>
	textarea {
		width: 100%;
		font: inherit;
		color: var(--ink);
		background: var(--paper);
		border: 1.5px solid var(--line);
		border-radius: 14px;
		padding: 0.8rem 1rem;
		resize: vertical;
	}
</style>
