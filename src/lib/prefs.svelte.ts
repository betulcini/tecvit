import { browser } from '$app/env';

const KEY = 'tecvit:prefs';

class Prefs {
	theme = $state<'light' | 'contrast'>('light');
	/** Arapça yazı ölçeği */
	size = $state(1);
	/** General interface text size */
	textSize = $state(1);
	/** okunmamış kelimeleri soluklaştır */
	fade = $state(true);
	/** peltek / kalın / gunne ipuçları */
	hints = $state(true);

	constructor() {
		if (!browser) return;
		try {
			Object.assign(this, JSON.parse(localStorage.getItem(KEY) ?? '{}'));
		} catch {
			/* yok say */
		}
		this.apply();
	}

	apply() {
		if (!browser) return;
		document.documentElement.dataset.theme = this.theme;
		document.documentElement.style.setProperty('--ar-scale', String(this.size));
		document.documentElement.style.setProperty('--text-scale', String(this.textSize));
		const meta = document.querySelector('meta[name="theme-color"]');
		meta?.setAttribute('content', this.theme === 'light' ? '#FAF8F5' : '#101814');
		try {
			localStorage.setItem(KEY, JSON.stringify({ theme: this.theme, size: this.size, textSize: this.textSize, fade: this.fade, hints: this.hints }));
		} catch {
			/* yok say */
		}
	}
}

export const prefs = new Prefs();
