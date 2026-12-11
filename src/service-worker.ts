/// <reference lib="webworker" />
import { self } from '$app/service-worker';
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';
import { asset, resolve } from '$app/paths';

const url = resolve as unknown as (p: string) => string;
const STATIC = `tecvit-static-${version}`;
const AUDIO = 'tecvit-audio-v1'; // sesler: "çevrim dışı indir" düğmesiyle eklenir

const precache: string[] = [
	...immutable.map((f) => url(f.path)),
	...prerendered.map((f) => url(f.path)),
	// büyük ses dosyaları kurulumda indirilmez
	...assets.filter((f) => !f.path.includes('audio/')).map((f) => asset(f.path))
];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(STATIC)
			.then((c) => c.addAll(precache))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== AUDIO).map((k) => caches.delete(k))))
			.then(() => self.clients.claim())
	);
});

/** <audio> öğesi Range isteği yapar; önbellekten 206 ile cevap vermek gerekir. */
async function rangeFromCache(req: Request, res: Response): Promise<Response> {
	const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') ?? '');
	if (!m) return res;
	const buf = await res.arrayBuffer();
	const start = m[1] ? Number(m[1]) : 0;
	const end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
	return new Response(buf.slice(start, end + 1), {
		status: 206,
		headers: {
			'Content-Type': res.headers.get('Content-Type') ?? 'audio/mpeg',
			'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
			'Content-Length': String(end - start + 1),
			'Accept-Ranges': 'bytes'
		}
	});
}

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	if (url.origin !== location.origin) return;

	if (url.pathname.includes('/audio/')) {
		event.respondWith(
			(async () => {
				const hit = await (await caches.open(AUDIO)).match(url.pathname);
				return hit ? rangeFromCache(req, hit) : fetch(req);
			})()
		);
		return;
	}

	event.respondWith(
		(async () => {
			const cache = await caches.open(STATIC);
			const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
			if (hit) return hit;
			try {
				return await fetch(req);
			} catch (err) {
				// çevrim dışı sayfa gezintisi: ana sayfaya düş
				if (req.mode === 'navigate') {
					const fallback = (await cache.match(url('/'))) ?? (await cache.match(url.pathname));
					if (fallback) return fallback;
				}
				throw err;
			}
		})()
	);
});
