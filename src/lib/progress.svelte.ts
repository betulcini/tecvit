import { browser } from '$app/env';
import {
	currentStreak,
	dayKey,
	emptyState,
	longestStreak,
	trimDays,
	type Days,
	type Entry,
	type State,
	type Step
} from './streak';

export type { Step };

export interface Unlock {
	slug: string;
	step: Step | 'quiz';
	/** bu dersin tamamlanan adım sayısı (1–4) */
	n: number;
	at: number;
}

const KEY = 'tecvit:state:v2';
const OLD_KEY = 'tecvit:progress'; // v1: sadece dersler

class Progress {
	lessons = $state<Record<string, Entry>>({});
	days = $state<Days>({});
	usage = $state<Days>({});
	/** yerel veri her değiştiğinde çağrılır (senkron için) */
	private listeners = new Set<() => void>();
	/** Bir adım İLK KEZ tamamlandığında dolar; ders ekranı ödül kartını bununla açar. */
	unlocked = $state<Unlock | null>(null);

	constructor() {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(KEY);
			if (raw) {
				const s = JSON.parse(raw) as State;
				this.lessons = s.lessons ?? {};
				this.days = s.days ?? {};
				this.usage = s.usage ?? {};
			} else {
				const old = localStorage.getItem(OLD_KEY);
				if (old) this.lessons = JSON.parse(old);
			}
		} catch {
			/* bozuk veri: sıfırdan başla */
		}
	}

	get streak() {
		return currentStreak(this.days);
	}
	get best() {
		return longestStreak(this.days);
	}
	get activeToday() {
		return !!this.days[dayKey()];
	}
	get activeDays() {
		return Object.values(this.days).filter(Boolean).length;
	}
	get totalUsageSeconds() {
		return Object.values(this.usage).reduce((sum, seconds) => sum + seconds, 0);
	}
	get todayUsageSeconds() {
		return this.usage[dayKey()] ?? 0;
	}
	steps(slug: string): number {
		const e = this.lessons[slug];
		return e ? (['dinle', 'esli', 'solo'] as const).filter((s) => e[s]).length + (e.quiz ? 1 : 0) : 0;
	}

	snapshot(): State {
		return { lessons: $state.snapshot(this.lessons), days: $state.snapshot(this.days), usage: $state.snapshot(this.usage) };
	}
	/** Birleştirilmiş durumu yerel veriye yazar (senkron sonrası). */
	replace(s: State, notify = false) {
		this.lessons = s.lessons;
		this.days = s.days;
		this.usage = s.usage ?? {};
		this.save(notify);
	}
	reset() {
		this.replace(emptyState(), true);
	}
	onChange(fn: () => void) {
		this.listeners.add(fn);
		return () => this.listeners.delete(fn);
	}

	private save(notify = true) {
		try {
			localStorage.setItem(KEY, JSON.stringify(this.snapshot()));
		} catch {
			/* yok say */
		}
		if (notify) this.listeners.forEach((f) => f());
	}

	/** Bugünü "çalışılan gün" olarak işaretler. */
	touch() {
		const k = dayKey();
		this.days[k] = (this.days[k] ?? 0) + 1;
		this.days = trimDays(this.days);
	}

	/** Adım işaretlemeden sadece bugünü çalışılmış sayar (ör. tek ayeti dinleme). */
	activity() {
		this.touch();
		this.save();
	}

	addUsage(seconds: number) {
		if (!Number.isFinite(seconds) || seconds < 1) return;
		const k = dayKey();
		this.usage = { ...this.usage, [k]: (this.usage[k] ?? 0) + Math.floor(seconds) };
		this.save();
	}

	recordLessonTime(slug: string, seconds: number, fullLesson: boolean) {
		const rounded = Math.max(1, Math.round(seconds));
		const previous = this.lessons[slug]?.timing;
		const timing = {
			totalSeconds: (previous?.totalSeconds ?? 0) + rounded,
			bestSeconds: fullLesson ? Math.min(previous?.bestSeconds ?? Infinity, rounded) : previous?.bestSeconds,
			lastSeconds: rounded,
			sessions: (previous?.sessions ?? 0) + 1,
			lastAt: Date.now()
		};
		this.lessons[slug] = { ...this.lessons[slug], timing };
		this.save();
	}

	mark(slug: string, step: Step) {
		const first = !this.lessons[slug]?.[step];
		this.lessons[slug] = { ...this.lessons[slug], [step]: Date.now() };
		this.touch();
		this.save();
		if (first) this.unlocked = { slug, step, n: this.steps(slug), at: Date.now() };
	}

	quiz(slug: string, score: number, total: number) {
		const best = this.lessons[slug]?.quiz;
		if (!best || score / total >= best.score / best.total) {
			this.lessons[slug] = { ...this.lessons[slug], quiz: { score, total } };
		}
		this.touch();
		this.save();
		if (!best) this.unlocked = { slug, step: 'quiz', n: this.steps(slug), at: Date.now() };
	}
}

export const progress = new Progress();
