import { asset } from '$app/paths';
import { demoTimings, type Layout } from './lessons';
import type { Timings } from './types';

export type PlayerStatus = 'loading' | 'real' | 'demo' | 'audio-only';

const a = (p: string) => asset(p as never);

/**
 * Tilavet oynatıcı. İki zaman kaynağı vardır:
 *  - 'audio': gerçek MP3 (static/audio/<slug>.mp3)
 *  - 'clock': sessiz saat (demo modu ve "Sıra Sende" modu)
 * Kelime vurgusu, kelime zamanlamalarından (static/timings/<slug>.json) hesaplanır.
 */
export class Player {
	playing = $state(false);
	t = $state(0);
	active = $state(-1);
	rate = $state(1);
	volume = $state(1);
	/** tekrar sayısı: 1, 3, 5, 7 */
	loop = $state(1);
	/** seçili ayet (null = tüm ders) */
	ayah = $state<number | null>(null);
	/** Sadece görsel akış; ses çalmaz */
	silent = $state(false);
	status = $state<PlayerStatus>('loading');
	hasAudio = $state(false);
	hasTimings = $state(false);
	timings = $state<[number, number][]>([]);
	duration = $state(0);
	/** bir tur tamamlandığında artar */
	cycles = $state(0);
	/** hangi ayet/ders için tur bitti */
	lastCycleAyah = $state<number | null>(null);

	private audio: HTMLAudioElement | null = null;
	private raf = 0;
	private last = 0;
	private done = 0;
	private stopAt: number | null = null;
	private readonly demo: [number, number][];

	constructor(
		readonly slug: string,
		readonly lay: Layout
	) {
		this.demo = demoTimings(lay);
		this.timings = this.demo;
	}

	get source(): 'audio' | 'clock' {
		return this.hasAudio && !this.silent ? 'audio' : 'clock';
	}

	async init() {
		const [audioOk, timings] = await Promise.all([this.probeAudio(), this.loadTimings()]);
		this.hasAudio = audioOk;
		if (timings) {
			this.timings = timings;
			this.hasTimings = true;
		}
		if (audioOk) {
			const el = new Audio(a(`audio/${this.slug}.mp3`));
			el.preload = 'auto';
			el.addEventListener('loadedmetadata', () => (this.duration = el.duration));
			el.addEventListener('ended', () => this.finishCycle());
			this.audio = el;
		}
		this.status = audioOk ? (this.hasTimings ? 'real' : 'audio-only') : 'demo';
		this.t = this.start;
		this.update();
	}

	private async probeAudio(): Promise<boolean> {
		try {
			const r = await fetch(a(`audio/${this.slug}.mp3`), { method: 'HEAD' });
			const type = r.headers.get('content-type') ?? '';
			return r.ok && /audio|video|octet-stream/.test(type);
		} catch {
			return false;
		}
	}

	private async loadTimings(): Promise<[number, number][] | null> {
		const n = this.lay.words.length;
		const valid = (w: unknown): w is [number, number][] =>
			Array.isArray(w) && w.length === n && w.every((x) => Array.isArray(x) && x.length === 2);
		try {
			const local = localStorage.getItem(`tecvit:timings:${this.slug}`);
			if (local) {
				const j = JSON.parse(local) as Timings;
				if (valid(j.words)) return j.words;
			}
		} catch {
			/* yok say */
		}
		try {
			const r = await fetch(a(`timings/${this.slug}.json`));
			if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null;
			const j = (await r.json()) as Timings;
			return valid(j.words) ? j.words : null;
		} catch {
			return null;
		}
	}

	/** Seçili bölümün başı / sonu (saniye) */
	get start(): number {
		const tm = this.timings;
		if (!tm.length) return 0;
		if (this.ayah === null) return Math.max(0, tm[0]![0] - 0.2);
		return Math.max(0, tm[this.lay.first[this.ayah]!]![0] - 0.2);
	}
	get end(): number {
		const tm = this.timings;
		if (this.status === 'audio-only' && this.source === 'audio') return this.duration || Infinity;
		if (!tm.length) return 0;
		if (this.ayah === null) return tm[tm.length - 1]![1] + 0.3;
		const last = this.lay.first[this.ayah]! + this.lay.len[this.ayah]! - 1;
		return tm[last]![1] + 0.3;
	}

	private now(): number {
		return this.source === 'audio' && this.audio ? this.audio.currentTime : this.t;
	}

	seek(sec: number) {
		const s = Math.max(0, sec);
		this.t = s;
		if (this.audio) this.audio.currentTime = s;
		this.update();
	}

	setAyah(a: number | null) {
		this.ayah = a;
		this.done = 0;
		this.stopAt = null;
		this.seek(this.start);
	}

	setRate(r: number) {
		this.rate = r;
		if (this.audio) this.audio.playbackRate = r;
	}
	setVolume(v: number) {
		this.volume = v;
		if (this.audio) this.audio.volume = v;
	}
	setSilent(s: boolean) {
		const wasPlaying = this.playing;
		const at = this.now();
		this.pause();
		this.silent = s;
		this.seek(at);
		if (wasPlaying && !s) void this.play();
	}

	async play() {
		if (this.playing) return;
		if (this.now() >= this.end - 0.05 || this.now() < this.start - 0.5) this.seek(this.start);
		if (this.source === 'audio' && this.audio) {
			this.audio.playbackRate = this.rate;
			this.audio.volume = this.volume;
			this.audio.currentTime = this.t;
			try {
				await this.audio.play();
			} catch {
				return;
			}
		}
		this.playing = true;
		this.last = performance.now();
		cancelAnimationFrame(this.raf);
		this.raf = requestAnimationFrame(this.tick);
	}

	pause() {
		this.playing = false;
		cancelAnimationFrame(this.raf);
		this.audio?.pause();
		this.stopAt = null;
	}

	toggle() {
		if (this.playing) this.pause();
		else {
			this.stopAt = null;
			void this.play();
		}
	}

	/** Tek bir kelimeyi çalıp durur (zorlanılan kelimeyi tekrar dinleme). */
	playWord(i: number) {
		const w = this.timings[i];
		if (!w) return;
		this.pause();
		this.seek(Math.max(0, w[0] - 0.05));
		this.stopAt = w[1] + 0.05;
		void this.play();
	}

	stepWord(delta: number) {
		const cur = this.active >= 0 ? this.active : delta > 0 ? -1 : this.timings.length;
		const lo = this.ayah === null ? 0 : this.lay.first[this.ayah]!;
		const hi = this.ayah === null ? this.timings.length - 1 : lo + this.lay.len[this.ayah]! - 1;
		const next = Math.min(hi, Math.max(lo, cur + delta));
		const w = this.timings[next];
		if (w) this.seek(Math.max(0, w[0] - 0.05));
	}

	/** Bir sonraki ayetin başına geç. */
	nextAyah() {
		const cur = this.active >= 0 ? this.lay.words[this.active]!.a : 0;
		const nx = Math.min(this.lay.first.length - 1, cur + 1);
		this.seek(Math.max(0, this.timings[this.lay.first[nx]!]![0] - 0.1));
	}

	private tick = (now: number) => {
		if (!this.playing) return;
		if (this.source === 'audio' && this.audio) {
			this.t = this.audio.currentTime;
		} else {
			this.t += ((now - this.last) / 1000) * this.rate;
		}
		this.last = now;
		this.update();
		if (this.stopAt !== null && this.t >= this.stopAt) {
			this.pause();
			return;
		}
		if (this.t >= this.end) {
			this.finishCycle();
			return;
		}
		this.raf = requestAnimationFrame(this.tick);
	};

	private finishCycle() {
		this.done += 1;
		if (this.done < this.loop) {
			this.seek(this.start);
			this.last = performance.now();
			if (this.source === 'audio' && this.audio && this.audio.paused) void this.audio.play();
			cancelAnimationFrame(this.raf);
			this.raf = requestAnimationFrame(this.tick);
			return;
		}
		this.done = 0;
		this.pause();
		this.lastCycleAyah = this.ayah;
		this.cycles += 1;
		this.seek(this.start);
	}

	private update() {
		if (this.status === 'audio-only' && this.source === 'audio') {
			this.active = -1;
			return;
		}
		const tm = this.timings;
		const t = this.t;
		if (!tm.length || t < tm[0]![0] - 0.05) {
			this.active = -1;
			return;
		}
		let lo = 0;
		let hi = tm.length - 1;
		while (lo < hi) {
			const mid = (lo + hi + 1) >> 1;
			if (tm[mid]![0] <= t + 0.02) lo = mid;
			else hi = mid - 1;
		}
		this.active = lo === tm.length - 1 && t > tm[lo]![1] + 0.6 ? -1 : lo;
	}

	destroy() {
		if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.raf);
		this.audio?.pause();
		this.audio = null;
	}
}
