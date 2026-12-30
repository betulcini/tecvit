import { auth } from '#lib/auth.svelte';
import { browser } from '$app/env';
import { progress } from '#lib/progress.svelte';
import type { State } from '#lib/streak';
import { tecvidProgress, type ModuleProgressData } from '#lib/tecvid-progress.svelte';

type SyncedData = { progress: State; tecvid: ModuleProgressData };
const empty: SyncedData = { progress: { lessons: {}, days: {}, usage: {} }, tecvid: {} };
const OWNER_KEY = 'tecvit:sync-owner';

function mergeData(local: SyncedData, remote: Partial<SyncedData> | null): SyncedData {
	const incoming = remote ?? {};
	const remoteProgress = incoming.progress ?? empty.progress;
	const lessons: State['lessons'] = { ...remoteProgress.lessons, ...local.progress.lessons };
	for (const [slug, r] of Object.entries(remoteProgress.lessons)) {
		const l = local.progress.lessons[slug];
		if (!l) continue;
		const merged = { ...r, ...l };
		for (const key of ['dinle', 'esli', 'solo'] as const) {
			const times = [r[key], l[key]].filter((v): v is number => typeof v === 'number');
			if (times.length) merged[key] = Math.max(...times);
		}
		if (r.quiz || l.quiz) {
			const a = r.quiz;
			const b = l.quiz;
			merged.quiz = a && b ? (b.score / b.total >= a.score / a.total ? b : a) : (b ?? a);
		}
		if (r.timing || l.timing) {
			const rt = r.timing;
			const lt = l.timing;
			const latest = (lt?.lastAt ?? 0) >= (rt?.lastAt ?? 0) ? lt : rt;
			merged.timing = {
				totalSeconds: Math.max(rt?.totalSeconds ?? 0, lt?.totalSeconds ?? 0),
				bestSeconds: [rt?.bestSeconds, lt?.bestSeconds].filter((n): n is number => typeof n === 'number').reduce((best, n) => Math.min(best, n), Infinity),
				lastSeconds: latest?.lastSeconds ?? 0,
				sessions: Math.max(rt?.sessions ?? 0, lt?.sessions ?? 0),
				lastAt: latest?.lastAt ?? 0
			};
			if (!Number.isFinite(merged.timing.bestSeconds)) delete merged.timing.bestSeconds;
		}
		lessons[slug] = merged;
	}
	const days = { ...remoteProgress.days, ...local.progress.days };
	for (const [day, count] of Object.entries(remoteProgress.days)) days[day] = Math.max(count, local.progress.days[day] ?? 0);
	const usage = { ...(remoteProgress.usage ?? {}), ...(local.progress.usage ?? {}) };
	for (const [day, seconds] of Object.entries(remoteProgress.usage ?? {})) usage[day] = Math.max(seconds, local.progress.usage?.[day] ?? 0);
	const remoteModules = incoming.tecvid ?? {};
	const modules = { ...remoteModules, ...local.tecvid };
	for (const [slug, r] of Object.entries(remoteModules)) {
		const l = local.tecvid[slug];
		if (l) modules[slug] = { ...(r.lastReviewedAt > l.lastReviewedAt ? r : l), completedAt: Math.min(r.completedAt, l.completedAt), bestScore: Math.max(r.bestScore, l.bestScore) };
	}
	return { progress: { lessons, days, usage }, tecvid: modules };
}

class Sync {
	status = $state<'idle' | 'busy' | 'ok' | 'err'>('idle');
	last = $state<number | null>(null);
	private userId: string | null = null;
	private stopLessons: (() => void) | null = null;
	private stopModules: (() => void) | null = null;
	private timer: ReturnType<typeof setTimeout> | null = null;
	private generation = 0;
	private onOnline = () => this.schedule();

	async connect(userId: string) {
		if (!auth.client || !auth.user || auth.user.id !== userId || this.userId === userId) return;
		this.disconnect();
		this.userId = userId;
		const generation = ++this.generation;
		if (browser) window.addEventListener('online', this.onOnline);
		this.status = 'busy';
		this.stopLessons = progress.onChange(() => this.schedule());
		this.stopModules = tecvidProgress.onChange(() => this.schedule());
		try {
			const { data: row, error } = await auth.client.from('progress').select('data').eq('user_id', userId).maybeSingle();
			if (error) throw error;
			if (generation !== this.generation || auth.user?.id !== userId) return;
			const previousOwner = localStorage.getItem(OWNER_KEY);
			const local: SyncedData = previousOwner && previousOwner !== userId
				? empty
				: { progress: progress.snapshot(), tecvid: tecvidProgress.snapshot() };
			const merged = mergeData(local, (row?.data as Partial<SyncedData> | null) ?? null);
			progress.replace(merged.progress, false);
			tecvidProgress.replace(merged.tecvid);
			await this.write(merged, userId);
			if (generation !== this.generation || auth.user?.id !== userId) return;
			try { localStorage.setItem(OWNER_KEY, userId); } catch { /* local storage may be disabled */ }
			this.last = Date.now();
			this.status = 'ok';
		} catch {
			if (generation === this.generation) this.status = 'err';
		}
	}

	disconnect() {
		this.generation += 1;
		this.userId = null;
		if (browser) window.removeEventListener('online', this.onOnline);
		this.stopLessons?.(); this.stopLessons = null;
		this.stopModules?.(); this.stopModules = null;
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
		this.status = 'idle';
	}

	async deleteRemote() {
		this.status = 'busy';
		try {
			if (!auth.client || !auth.user) throw new Error('Not signed in');
			const { error } = await auth.client.from('progress').delete().eq('user_id', auth.user.id);
			if (error) throw error;
			this.last = Date.now();
			this.status = 'ok';
		} catch (error) {
			this.status = 'err';
			throw error;
		}
	}

	private schedule() {
		if (!this.userId) return;
		if (this.timer) clearTimeout(this.timer);
		this.timer = setTimeout(() => { this.timer = null; void this.push(); }, 500);
	}

	private async push() {
		const userId = this.userId;
		if (!userId || !auth.client || auth.user?.id !== userId) return;
		this.status = 'busy';
		try {
			const { data: row, error } = await auth.client.from('progress').select('data').eq('user_id', userId).maybeSingle();
			if (error) throw error;
			const local: SyncedData = { progress: progress.snapshot(), tecvid: tecvidProgress.snapshot() };
			const merged = mergeData(local, (row?.data as Partial<SyncedData> | null) ?? null);
			progress.replace(merged.progress, false);
			tecvidProgress.replace(merged.tecvid);
			await this.write(merged, userId);
			if (this.userId !== userId || auth.user?.id !== userId) return;
			this.last = Date.now();
			this.status = 'ok';
		} catch {
			this.status = 'err';
		}
	}

	private async write(data: SyncedData, userId: string) {
		if (!auth.client || auth.user?.id !== userId) return;
		const { error } = await auth.client.from('progress').upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
		if (error) throw error;
	}
}

export const sync = new Sync();
