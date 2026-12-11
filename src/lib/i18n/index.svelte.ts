import { browser } from '$app/env';
import { ar } from './ar';
import { en } from './en';
import { tr, type Key } from './tr';

export type Lang = 'tr' | 'en' | 'ar';
export type { Key };

const dict: Record<Lang, Record<Key, string>> = { tr, en, ar };
const STORE = 'tecvit:lang';

class I18n {
	lang = $state<Lang>('tr');

	constructor() {
		if (!browser) return;
		try {
			const saved = localStorage.getItem(STORE);
			if (saved === 'tr' || saved === 'en' || saved === 'ar') this.lang = saved;
		} catch {
			/* yok say */
		}
		this.applyDom();
	}

	private applyDom() {
		document.documentElement.lang = this.lang;
		document.documentElement.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
	}

	set(l: Lang) {
		this.lang = l;
		if (!browser) return;
		this.applyDom();
		try {
			localStorage.setItem(STORE, l);
		} catch {
			/* yok say */
		}
	}

	/** Tarih/saat biçimi için yerel ayar (Arapçada da Batı rakamları) */
	get locale() {
		return this.lang === 'tr' ? 'tr-TR' : this.lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB';
	}

	get dir(): 'rtl' | 'ltr' {
		return this.lang === 'ar' ? 'rtl' : 'ltr';
	}
}

export const i18n = new I18n();

/** Çeviri: t('anahtar', { n: 3 }). Şablonlarda kullanılınca dil değişince kendiliğinden yenilenir. */
export function t(key: Key, params?: Record<string, string | number>): string {
	let s = dict[i18n.lang][key] ?? dict.tr[key] ?? key;
	if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
	return s;
}
