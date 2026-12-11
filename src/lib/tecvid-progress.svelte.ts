import { browser } from '$app/env';

const KEY = 'tecvit:module-progress:v2';
const OLD_KEY = 'tecvit:module-progress:v1';

export type ModuleProgressRecord = {
	completedAt: number;
	lastReviewedAt: number;
	nextReviewAt: number;
	intervalDays: number;
	bestScore: number;
};
export type ModuleProgressData = Record<string, ModuleProgressRecord>;

class TecvidProgress {
	records = $state<ModuleProgressData>({});
	private listeners = new Set<() => void>();

	constructor() {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(KEY);
			if (raw) this.records = JSON.parse(raw) as ModuleProgressData;
			else {
				const legacy: unknown = JSON.parse(localStorage.getItem(OLD_KEY) ?? '[]');
				if (Array.isArray(legacy)) {
					const now = Date.now();
					this.records = Object.fromEntries(legacy.filter((x): x is string => typeof x === 'string').map((slug) => [slug, {
						completedAt: now, lastReviewedAt: now, nextReviewAt: now, intervalDays: 0, bestScore: 0
					}]));
					this.save(false);
				}
			}
		} catch { /* invalid local data */ }
	}

	get done(): string[] { return Object.keys(this.records); }
	get dueCount(): number { return Object.values(this.records).filter((r) => r.nextReviewAt <= Date.now()).length; }
	isDone(slug: string) { return !!this.records[slug]; }
	isDue(slug: string) { return !!this.records[slug] && this.records[slug]!.nextReviewAt <= Date.now(); }
	getRecord(slug: string) { return this.records[slug]; }
	snapshot(): ModuleProgressData { return $state.snapshot(this.records); }
	onChange(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

	/** Three-question reviews require at least 2/3 correct. Successful intervals grow 1, 2, 4, 8... days. */
	review(slug: string, score: number, total: number): boolean {
		const now = Date.now();
		const previous = this.records[slug];
		if (total <= 0 || score < Math.ceil(total * (2 / 3))) {
			if (previous) this.records = { ...this.records, [slug]: { ...previous, nextReviewAt: now } };
			this.save();
			return false;
		}
		const intervalDays = previous ? Math.min(30, Math.max(1, previous.intervalDays * 2)) : 1;
		this.records = {
			...this.records,
			[slug]: {
				completedAt: previous?.completedAt ?? now,
				lastReviewedAt: now,
				nextReviewAt: now + intervalDays * 86_400_000,
				intervalDays,
				bestScore: Math.max(previous?.bestScore ?? 0, score / total)
			}
		};
		this.save();
		return true;
	}

	merge(remote: ModuleProgressData) {
		const merged = { ...remote, ...this.records };
		for (const [slug, incoming] of Object.entries(remote)) {
			const local = this.records[slug];
			if (local) {
				const newest = incoming.lastReviewedAt > local.lastReviewedAt ? incoming : local;
				merged[slug] = { ...newest, completedAt: Math.min(incoming.completedAt, local.completedAt), bestScore: Math.max(incoming.bestScore, local.bestScore) };
			}
		}
		this.records = merged;
		this.save(false);
	}
	replace(data: ModuleProgressData) { this.records = data; this.save(false); }
	reset() { this.records = {}; this.save(); }

	private save(notify = true) {
		try { localStorage.setItem(KEY, JSON.stringify(this.snapshot())); } catch { /* storage limits */ }
		if (notify) this.listeners.forEach((fn) => fn());
	}
}

export const tecvidProgress = new TecvidProgress();
