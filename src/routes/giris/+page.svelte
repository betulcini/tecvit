<script lang="ts">
	import { resolve } from '$app/paths';
	import { auth, authError } from '#lib/auth.svelte';
	import { i18n, t, type Key } from '#lib/i18n/index.svelte';

	let mode = $state<'signin' | 'signup' | 'reset' | 'newpass'>('signin');
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let consent = $state(false);
	let busy = $state(false);
	let message = $state<Key | ''>('');
	let error = $state<Key | ''>('');

	$effect(() => {
		if (auth.recovery) mode = 'newpass';
		else if (auth.user) mode = 'signin';
	});

	async function submit(e: Event) {
		e.preventDefault();
		message = error = '';
		busy = true;
		try {
			if (mode === 'signin') await auth.signIn(email, password);
			else if (mode === 'signup') {
				if (!consent) return;
				await auth.signUp(email, password, name);
				message = 'au.signup.check';
			} else if (mode === 'reset') {
				await auth.resetPassword(email);
				message = 'au.reset.sent';
			} else {
				await auth.updatePassword(password);
				message = 'au.newpass.ok';
			}
		} catch (x) {
			error = authError(x);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>{t('au.title')} · {t('brand')}</title></svelte:head>

<div class="wrap page">
	<div class="card box">
		<h1>{t('au.title')}</h1>

		{#if !auth.configured}
			<p class="muted">{t('au.off')}</p>
			<a class="btn primary" href={resolve('/')}>{t('au.guest')}</a>
		{:else}
			<div class="seg" role="tablist">
				<button aria-pressed={mode === 'signin'} onclick={() => { mode = 'signin'; message = error = ''; }}>{t('au.signin')}</button>
				<button aria-pressed={mode === 'signup'} onclick={() => { mode = 'signup'; message = error = ''; }}>{t('au.signup')}</button>
			</div>
			<form class="stack" onsubmit={submit}>
				{#if mode === 'signup'}
					<label><span>{t('au.name')}</span><input bind:value={name} autocomplete="name" maxlength="60" /></label>
				{/if}
				{#if mode !== 'newpass'}
					<label><span>{t('au.email')}</span><input type="email" bind:value={email} autocomplete="email" required /></label>
				{/if}
				{#if mode === 'signin' || mode === 'signup' || mode === 'newpass'}
					<label>
						<span>{t('au.password')}</span>
						<input type="password" bind:value={password} minlength="8" autocomplete={mode === 'signup' ? 'new-password' : 'current-password'} required />
						{#if mode === 'signup'}<small class="muted">{t('au.password.hint')}</small>{/if}
					</label>
				{/if}
				{#if mode === 'signup'}
					<label class="check"><input type="checkbox" bind:checked={consent} /><span>{t('au.consent')}</span></label>
				{/if}
				<button class="btn primary" disabled={busy || (mode === 'signup' && !consent)}>
					{mode === 'signin' ? t('au.signin') : mode === 'signup' ? t('au.signup') : mode === 'reset' ? t('au.reset.send') : t('au.newpass.save')}
				</button>
			</form>
			{#if mode === 'signin'}
				<button class="link" onclick={() => { mode = 'reset'; message = error = ''; }}>{t('au.forgot')}</button>
			{/if}
			{#if mode === 'reset'}
				<button class="link" onclick={() => mode = 'signin'}>{t('au.signin')}</button>
			{/if}
			<p><a href={resolve('/gizlilik')}>{t('pf.privacy')}</a></p>
			{#if message}<p class="ok" role="status">{t(message)}</p>{/if}
			{#if error}<p class="bad" role="alert">{t(error)}</p>{/if}
		{/if}
	</div>
</div>

<style>
	.page { max-width: 32rem; }
	.box { padding: 1.25rem 1.4rem; display: grid; gap: 0.9rem; }
	.stack { display: grid; gap: 0.8rem; }
	label { display: grid; gap: 0.25rem; }
	.check { grid-template-columns: auto 1fr; align-items: center; }
	.link { border: 0; background: none; color: var(--link); cursor: pointer; padding: 0; }
</style>
