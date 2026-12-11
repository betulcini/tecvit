<script lang="ts">
	import { t } from '#lib/i18n/index.svelte';
</script>

<svelte:head><title>{t('pv.title')} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<h1>{t('pv.title')}</h1>
	<p class="banner">{t('pv.draft')}</p>

	<h2>{t('pv.h.stored')}</h2>
	<ul>
		<li>{t('pv.stored1')}</li>
		<li>{t('pv.stored2')}</li>
		<li>{t('pv.stored3')}</li>
	</ul>

	<h2>{t('pv.h.notStored')}</h2>
	<ul>
		<li>{t('pv.not1')}</li>
		<li>{t('pv.not2')}</li>
	</ul>

	<h2>{t('pv.h.guest')}</h2>
	<p>{t('pv.guest')}</p>

	<h2>{t('pv.h.rights')}</h2>
	<p>{t('pv.rights')}</p>
</div>

<style>
	.page {
		display: grid;
		gap: 0.75rem;
		max-width: 44rem;
	}
	h2 {
		margin-top: 1rem;
		font-size: 1.25rem;
	}
	ul {
		margin: 0;
		padding-inline-start: 1.2rem;
		display: grid;
		gap: 0.35rem;
	}
	.banner {
		padding: 0.75rem 1rem;
		border-radius: 14px;
		background: color-mix(in srgb, var(--gold) 30%, var(--paper));
		border: 1px solid var(--gold-line);
		font-size: 0.92rem;
	}
</style>
