<script lang="ts">
	let { name, size = 20 }: { name: 'play' | 'pause' | 'prev' | 'next' | 'mic' | 'stop' | 'moon' | 'sun' | 'download' | 'flame' | 'user'; size?: number } = $props();
	const paths: Record<string, string> = {
		play: 'M8 5v14l11-7z',
		pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
		prev: 'M6 5h2v14H6zM20 5v14L9 12z',
		next: 'M16 5h2v14h-2zM4 5v14l11-7z',
		mic: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H7a5 5 0 0 0 4 4.9V19H9v2h6v-2h-2v-3.1A5 5 0 0 0 19 11z',
		stop: 'M6 6h12v12H6z',
		moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
		sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5h0v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2',
		download: 'M12 3v12m0 0-4-4m4 4 4-4M5 21h14',
		flame: 'M12 2c.5 2.5 2 4 3.5 5.8C17 9.6 18 11.4 18 13.5a6 6 0 0 1-12 0c0-1.9.8-3.5 2-4.8.3 1.3 1 2.2 2 2.6C10 8.5 10.5 5 12 2z',
		user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'
	};
	const stroke = $derived(name === 'sun' || name === 'download' || name === 'user');
</script>

<svg class:flip={name === 'prev' || name === 'next'} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={stroke ? 'none' : 'currentColor'} stroke={stroke ? 'currentColor' : 'none'} stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
	<path d={paths[name]} />
</svg>

<style>
	:global(:root[dir='rtl']) svg.flip {
		transform: scaleX(-1);
	}
</style>
