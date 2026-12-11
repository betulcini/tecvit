<script lang="ts">
	import KeepsakeView from '#lib/components/KeepsakeView.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

{#key data.lesson.slug}
	<KeepsakeView lesson={data.lesson} />
{/key}
