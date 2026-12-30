export interface Entry {
	dinle?: number;
	esli?: number;
	solo?: number;
	quiz?: { score: number; total: number };
	timing?: { totalSeconds: number; bestSeconds?: number; lastSeconds: number; sessions: number; lastAt: number };
}

export type Step = 'dinle' | 'esli' | 'solo';
export type State = { lessons: Record<string, Entry>; days: Days; usage?: Days };
export type Days = Record<string, number>;

export function emptyState(): State {
	return { lessons: {}, days: {}, usage: {} };
}

export function dayKey(date = new Date()) {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function addDays(key: string, amount: number) {
	const [y, m, d] = key.split('-').map(Number);
	const date = new Date(y, m - 1, d);
	date.setDate(date.getDate() + amount);
	return dayKey(date);
}

export function trimDays(days: Days) {
	const start = addDays(dayKey(), -366);
	return Object.fromEntries(Object.entries(days).filter(([key]) => key >= start));
}

export function currentStreak(days: Days) {
	let cursor = dayKey();
	if (!days[cursor]) cursor = addDays(cursor, -1);
	let streak = 0;
	while (days[cursor]) {
		streak += 1;
		cursor = addDays(cursor, -1);
	}
	return streak;
}

export function longestStreak(days: Days) {
	let longest = 0;
	let run = 0;
	let previous = '';
	for (const key of Object.keys(days).sort()) {
		if (!days[key]) continue;
		if (previous && key === addDays(previous, 1)) run += 1;
		else run = 1;
		longest = Math.max(longest, run);
		previous = key;
	}
	return longest;
}
