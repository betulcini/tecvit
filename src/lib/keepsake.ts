/** "Tilavet Hatırası" kartı: tarayıcıda canvas ile çizilir (sunucuya hiçbir şey gönderilmez). */

export interface KeepsakeInput {
	name: string;
	titleAr: string;
	top: string;
	done: string;
	date: string;
	dua: string;
	foot: string;
	rtl: boolean;
	/** her kişi/ders/tarih için ebru deseni farklı çıksın */
	seed: string;
}

export const CARD_W = 1080;
export const CARD_H = 1440;

function rng(seed: string) {
	let h = 1779033703 ^ seed.length;
	for (const c of seed) {
		h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
		h = (h << 13) | (h >>> 19);
	}
	return () => {
		h = Math.imul(h ^ (h >>> 16), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		return ((h ^= h >>> 16) >>> 0) / 4294967296;
	};
}

function noiseField(rand: () => number) {
	const N = 64;
	const g = Float32Array.from({ length: N * N }, () => rand());
	const smooth = (t: number) => t * t * (3 - 2 * t);
	const at = (x: number, y: number) => g[((y & (N - 1)) * N + (x & (N - 1))) | 0]!;
	const value = (x: number, y: number) => {
		const xi = Math.floor(x);
		const yi = Math.floor(y);
		const tx = smooth(x - xi);
		const ty = smooth(y - yi);
		const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * tx;
		const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * tx;
		return a + (b - a) * ty;
	};
	return (x: number, y: number) => {
		let s = 0;
		let amp = 0.5;
		let f = 1;
		for (let i = 0; i < 4; i++) {
			s += amp * value(x * f, y * f);
			amp /= 2;
			f *= 2;
		}
		return s; // ~0..1
	};
}

const PALETTE = ['#84a98c', '#52796f', '#cad2c5', '#f3d27a', '#faf8f5', '#a3b8a8', '#354f52', '#e9c46a'].map((h) => [
	parseInt(h.slice(1, 3), 16),
	parseInt(h.slice(3, 5), 16),
	parseInt(h.slice(5, 7), 16)
]) as [number, number, number][];

/** Ebru benzeri akışkan bantlar: gürültüyle bükülmüş dalgalı çizgiler ve ince damarlar. */
let bgCache: { seed: string; canvas: HTMLCanvasElement } | null = null;

function ebru(seed: string): HTMLCanvasElement {
	if (bgCache?.seed === seed) return bgCache.canvas;
	const w = CARD_W / 2;
	const h = CARD_H / 2;
	const rand = rng(seed);
	const n1 = noiseField(rand);
	const n2 = noiseField(rand);
	const order = Array.from({ length: 64 }, () => Math.floor(rand() * PALETTE.length));
	const freq = 6 + rand() * 3;
	const phase = rand() * 10;
	const img = new ImageData(w, h);
	for (let py = 0; py < h; py++) {
		for (let px = 0; px < w; px++) {
			const x = px / w;
			const y = py / h;
			const a = n1(x * 2.4 + phase, y * 2.4);
			const b = n2(x * 2.4 + 7.7, y * 2.4 + phase);
			const qx = x + 0.38 * (a - 0.5);
			const qy = y + 0.38 * (b - 0.5);
			const t = qy * freq + 0.9 * Math.sin(qx * 6.5 + 4 * a);
			const band = Math.floor(t);
			const k = t - band;
			const c1 = PALETTE[order[((band % 64) + 64) % 64]!]!;
			const c2 = PALETTE[order[(((band + 1) % 64) + 64) % 64]!]!;
			const m = Math.min(1, Math.max(0, (k - 0.72) / 0.28)); // bantlar arası yumuşak geçiş
			let r = c1[0] + (c2[0] - c1[0]) * m;
			let g = c1[1] + (c2[1] - c1[1]) * m;
			let bl = c1[2] + (c2[2] - c1[2]) * m;
			const vein = Math.max(0, 1 - Math.min(k, 1 - k) / 0.035); // ince damar
			r -= vein * 70;
			g -= vein * 60;
			bl -= vein * 60;
			const i = (py * w + px) * 4;
			img.data[i] = r;
			img.data[i + 1] = g;
			img.data[i + 2] = bl;
			img.data[i + 3] = 255;
		}
	}
	const out = document.createElement('canvas');
	out.width = CARD_W;
	out.height = CARD_H;
	const tmp = document.createElement('canvas');
	tmp.width = w;
	tmp.height = h;
	tmp.getContext('2d')!.putImageData(img, 0, 0);
	const octx = out.getContext('2d')!;
	octx.imageSmoothingQuality = 'high';
	octx.drawImage(tmp, 0, 0, CARD_W, CARD_H);
	bgCache = { seed, canvas: out };
	return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}

/** Genişliğe sığana kadar yazıyı küçültür. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, maxW: number) {
	let px = start;
	ctx.font = font(px);
	while (ctx.measureText(text).width > maxW && px > 22) {
		px -= 2;
		ctx.font = font(px);
	}
	return px;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
	const words = text.split(/\s+/);
	const lines: string[] = [];
	let cur = '';
	for (const w of words) {
		const next = cur ? `${cur} ${w}` : w;
		if (ctx.measureText(next).width > maxW && cur) {
			lines.push(cur);
			cur = w;
		} else cur = next;
	}
	if (cur) lines.push(cur);
	return lines;
}

export async function renderKeepsake(canvas: HTMLCanvasElement, c: KeepsakeInput) {
	canvas.width = CARD_W;
	canvas.height = CARD_H;
	const ctx = canvas.getContext('2d')!;
	await Promise.all([
		document.fonts.load('700 100px "Aref Ruqaa"', c.titleAr + c.dua),
		document.fonts.load('700 60px "Aref Ruqaa"', c.top),
		document.fonts.load('500 60px "Newsreader Variable"', 'Ag'),
		document.fonts.load('400 40px "IBM Plex Sans Arabic"', 'ابج'),
		document.fonts.load('400 40px "Amiri"', 'ابج')
	]);

	ctx.drawImage(ebru(c.seed), 0, 0);

	// kâğıt panel
	const m = 96;
	ctx.save();
	ctx.shadowColor = 'rgba(30,45,36,0.35)';
	ctx.shadowBlur = 40;
	ctx.shadowOffsetY = 12;
	ctx.fillStyle = 'rgba(250,248,245,0.95)';
	roundRect(ctx, m, m, CARD_W - 2 * m, CARD_H - 2 * m, 36);
	ctx.fill();
	ctx.restore();
	ctx.strokeStyle = '#c9a227';
	ctx.lineWidth = 3;
	roundRect(ctx, m + 22, m + 22, CARD_W - 2 * m - 44, CARD_H - 2 * m - 44, 24);
	ctx.stroke();
	ctx.strokeStyle = 'rgba(201,162,39,0.45)';
	ctx.lineWidth = 1.5;
	roundRect(ctx, m + 34, m + 34, CARD_W - 2 * m - 68, CARD_H - 2 * m - 68, 18);
	ctx.stroke();

	const cx = CARD_W / 2;
	const maxW = CARD_W - 2 * m - 140;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'alphabetic';
	ctx.direction = c.rtl ? 'rtl' : 'ltr';
	const latin = (px: number) => `500 ${px}px "Newsreader Variable", "Amiri", serif`;
	const sans = (px: number) => (c.rtl ? `400 ${px}px "IBM Plex Sans Arabic", sans-serif` : `400 ${px}px "Inter Variable", sans-serif`);

	// üst başlık
	ctx.fillStyle = '#3f6b52';
	const topFont = c.rtl ? (px: number) => `700 ${px}px "Aref Ruqaa", serif` : latin;
	fit(ctx, c.top, topFont, 54, maxW);
	ctx.fillText(c.top, cx, 290);

	// hat yazısı başlık (Arapça)
	ctx.direction = 'rtl';
	ctx.fillStyle = '#2f3e34';
	fit(ctx, c.titleAr, (px) => `700 ${px}px "Aref Ruqaa", "Amiri", serif`, 170, maxW);
	ctx.fillText(c.titleAr, cx, 560);
	ctx.direction = c.rtl ? 'rtl' : 'ltr';

	// süs: elmas ve çizgiler
	ctx.fillStyle = '#c9a227';
	ctx.strokeStyle = '#c9a227';
	ctx.lineWidth = 2;
	const dy = 640;
	ctx.beginPath();
	ctx.moveTo(cx - 14, dy);
	ctx.lineTo(cx, dy - 14);
	ctx.lineTo(cx + 14, dy);
	ctx.lineTo(cx, dy + 14);
	ctx.closePath();
	ctx.fill();
	for (const s of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(cx + s * 34, dy);
		ctx.lineTo(cx + s * 260, dy);
		ctx.stroke();
	}

	// isim
	ctx.fillStyle = '#2f3e34';
	fit(ctx, c.name, latin, 104, maxW);
	ctx.fillText(c.name, cx, 790);

	// açıklama (en çok 2 satır)
	ctx.fillStyle = '#627066';
	ctx.font = sans(40);
	const lines = wrap(ctx, c.done, maxW).slice(0, 2);
	lines.forEach((l, i) => ctx.fillText(l, cx, 880 + i * 58));

	// tarih
	ctx.font = sans(34);
	ctx.fillText(c.date, cx, 880 + lines.length * 58 + 40);

	// dua: "Allah kabul etsin"
	ctx.direction = 'rtl';
	ctx.fillStyle = '#3f6b52';
	fit(ctx, c.dua, (px) => `700 ${px}px "Aref Ruqaa", "Amiri", serif`, 92, maxW);
	ctx.fillText(c.dua, cx, 1160);

	// alt bilgi
	ctx.direction = c.rtl ? 'rtl' : 'ltr';
	ctx.fillStyle = '#627066';
	ctx.font = sans(30);
	ctx.fillText(c.foot, cx, CARD_H - m - 74);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png'));
}
