import { browser } from '$app/env';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { Key } from '#lib/i18n/index.svelte';

class Auth {
	user = $state<User | null>(null);
	ready = $state(false);
	recovery = $state(false);
	client: SupabaseClient | null = null;

	get configured() {
		return !!this.client;
	}
	get name() {
		return (this.user?.user_metadata?.display_name as string) || this.user?.email?.split('@')[0] || '';
	}

	constructor() {
		if (!browser) return;
		const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
		const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
		if (url && key) this.client = createClient(url, key);
	}

	async init() {
		if (!this.client) {
			this.ready = true;
			return;
		}
		const { data } = await this.client.auth.getSession();
		this.user = data.session?.user ?? null;
		this.ready = true;
		this.client.auth.onAuthStateChange((event, session) => {
			this.user = session?.user ?? null;
			this.recovery = event === 'PASSWORD_RECOVERY';
		});
	}

	async signIn(email: string, password: string) {
		if (!this.client) throw new Error('Auth disabled');
		const { error } = await this.client.auth.signInWithPassword({ email, password });
		if (error) throw error;
	}

	async signUp(email: string, password: string, name: string) {
		if (!this.client) throw new Error('Auth disabled');
		const { error } = await this.client.auth.signUp({
			email,
			password,
			options: { data: { display_name: name } }
		});
		if (error) throw error;
	}

	async resetPassword(email: string) {
		if (!this.client) throw new Error('Auth disabled');
		const { error } = await this.client.auth.resetPasswordForEmail(email, {
			redirectTo: `${location.origin}/giris`
		});
		if (error) throw error;
	}

	async updatePassword(password: string) {
		if (!this.client) throw new Error('Auth disabled');
		const { error } = await this.client.auth.updateUser({ password });
		if (error) throw error;
		this.recovery = false;
	}

	async setName(name: string) {
		if (!this.client) throw new Error('Auth disabled');
		const { error } = await this.client.auth.updateUser({ data: { display_name: name } });
		if (error) throw error;
		if (this.user) this.user = { ...this.user, user_metadata: { ...this.user.user_metadata, display_name: name } };
	}

	async signOut() {
		await this.client?.auth.signOut();
		this.user = null;
	}
}

export const auth = new Auth();

export function authError(error: unknown): Key {
	const message = error instanceof Error ? error.message : '';
	if (/password|weak/i.test(message)) return 'au.err.weak';
	if (/confirm|verify/i.test(message)) return 'au.err.unconfirmed';
	return 'au.err.invalid';
}
