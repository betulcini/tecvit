import ihlas from './data/lessons/ihlas.json';
import amenerrasulu from './data/lessons/amenerrasulu.json';
import type { Ayah, Lesson, Word } from './types';

export const lessons = [ihlas, amenerrasulu] as unknown as Lesson[];

export function getLesson(slug: string): Lesson | undefined {
	return lessons.find((l) => l.slug === slug);
}

export interface FlatWord {
	/** dersteki sıra numarası (0'dan) */
	i: number;
	/** ayet sırası (0'dan) */
	a: number;
	word: Word;
}
export interface Layout {
	words: FlatWord[];
	/** her ayetin ilk kelime indeksi */
	first: number[];
	/** her ayetin kelime sayısı */
	len: number[];
	ayahs: Ayah[];
}

export function layout(lesson: Lesson): Layout {
	const words: FlatWord[] = [];
	const first: number[] = [];
	const len: number[] = [];
	lesson.ayahs.forEach((ay, a) => {
		first.push(words.length);
		len.push(ay.words.length);
		ay.words.forEach((word) => words.push({ i: words.length, a, word }));
	});
	return { words, first, len, ayahs: lesson.ayahs };
}

/** Kelimenin düz metni (bağlama işaretleri olmadan). */
export function plain(word: Word): string {
	return word.runs.map((r) => r.t).join('').replace(/\u200d/g, '');
}

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const arabicNumber = (n: number) =>
	String(n).replace(/\d/g, (d) => DIGITS[Number(d)]!);

/**
 * Ses/zamanlama dosyası yokken kullanılan DEMO zamanlama.
 * Gerçek tilavetle ilgisi yoktur; sadece akışı, renkleri ve vurgulamayı denemek içindir.
 */
export function demoTimings(l: Layout): [number, number][] {
	const out: [number, number][] = [];
	let t = 0.6;
	for (const w of l.words) {
		const letters = [...plain(w.word)].filter((c) => /\p{L}/u.test(c)).length;
		const d = 0.35 + 0.1 * letters;
		out.push([+t.toFixed(2), +(t + d).toFixed(2)]);
		t += d + 0.08;
		if (l.first.includes(w.i + 1)) t += 0.7;
	}
	return out;
}
