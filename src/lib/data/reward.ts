import type { Lang } from '#lib/i18n/index.svelte';
import { plain } from '#lib/lessons';
import type { Lesson } from '#lib/types';
import hadithData from './hadith.json';
import mealData from './meal.json';

/**
 * Ödül içerikleri.
 *  - Meal (tr/en) ve hadis (ar/en) metinleri KAYNAK VERİDEN üretilir (tools/build-reward.ts).
 *  - Hadisin Türkçe karşılığı aşağıdaki HADITH_TR içindedir. "mahir" metni proje sahibinin verdiği
 *    ifadedir; yayından önce hoca tarafından kontrol edilmelidir. Başka hadislerin Türkçesi
 *    onaylı bir kaynaktan eklenene kadar Türkçe arayüzde gösterilmez.
 */
export const HADITH_TR: Record<string, string> = {
	mahir: 'Kur’an’ı güzel okuyan kimse, vahiy getiren şerefli meleklerle beraberdir.'
};

type HadithId = keyof typeof hadithData;
const GENERAL: HadithId = 'mahir';
const SPECIFIC: Record<string, HadithId> = { ihlas: 'ihlas-sulus', amenerrasulu: 'bakara-son' };
/** Meal kartlarının gösterim sırası */
const MEAL_ORDER: Record<string, string[]> = {
	ihlas: ['112:1', '112:2', '112:3', '112:4'],
	amenerrasulu: ['2:286', '2:285']
};

export type RewardItem =
	| { kind: 'meal'; id: string; ar: string; text?: string }
	| { kind: 'hadith'; id: string; ar: string; text?: string; book: 'muslim' | 'bukhari'; number: string };

function verseAr(lesson: Lesson, ref: string): string {
	const ay = lesson.ayahs.find((a) => a.ref === ref);
	return ay ? ay.words.map(plain).join(' ') : '';
}

function hadith(id: HadithId, lang: Lang): RewardItem | null {
	const h = hadithData[id];
	const text = lang === 'tr' ? HADITH_TR[id] : lang === 'en' ? h.en : undefined;
	if (lang !== 'ar' && !text) return null; // bu dilde onaylı metin yok
	return { kind: 'hadith', id, ar: h.ar, text, book: h.book as 'muslim' | 'bukhari', number: h.number };
}

/** Bir ders için, dile göre gösterilebilecek ödül kartları (adım sırasıyla). */
export function rewardItems(lesson: Lesson, lang: Lang): RewardItem[] {
	const meals: RewardItem[] = (MEAL_ORDER[lesson.slug] ?? []).map((ref) => {
		const m = (mealData as Record<string, { tr: string; en: string }>)[ref];
		return { kind: 'meal', id: ref, ar: verseAr(lesson, ref), text: lang === 'ar' ? undefined : m?.[lang] };
	});
	const specific = SPECIFIC[lesson.slug] ? hadith(SPECIFIC[lesson.slug]!, lang) : null;
	const general = hadith(GENERAL, lang);
	return [meals[0], specific, meals[1], general].filter((x): x is RewardItem => !!x);
}

/** n. adımı (1–4) tamamlayınca gösterilecek kart. */
export const itemForStep = (items: RewardItem[], n: number) => items[Math.min(Math.max(n, 1), items.length) - 1];
