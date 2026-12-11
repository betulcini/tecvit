<script lang="ts">
	import LessonView from '#lib/components/LessonView.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

{#key data.lesson.slug}
	<LessonView lesson={data.lesson} />
{/key}
