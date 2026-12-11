/**
 * Ödül metinlerini (meal + hadis) KAYNAK VERİDEN üretir; metinler elle yazılmaz.
 *   - Meal: quran-json (Tanzil: tr.diyanet = Diyanet İşleri Başkanlığı, en.sahih = Saheeh International)
 *   - Hadis: fawazahmed0/hadith-api (Arapça + İngilizce, Sahîh-i Buhârî / Müslim)
 * Çalıştır: npx tsx build-reward.ts   (internet gerekir)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = root + 'src/lib/data/'
mkdirSync(out, { recursive: true })

// ---------- MEAL ----------
const AYAHS: [number, number][] = [[112, 1], [112, 2], [112, 3], [112, 4], [2, 285], [2, 286]]
const qj = (lang: string) => JSON.parse(readFileSync(`${root}tools/node_modules/quran-json/dist/quran_${lang}.json`, 'utf8'))
const tr = qj('tr')
const en = qj('en')
const meal: Record<string, { tr: string; en: string }> = {}
for (const [s, a] of AYAHS) {
	const t = tr[s - 1].verses.find((v: any) => v.id === a).translation
	const e = en[s - 1].verses.find((v: any) => v.id === a).translation
	meal[`${s}:${a}`] = { tr: t, en: e }
}
writeFileSync(out + 'meal.json', JSON.stringify(meal, null, '\t') + '\n')

// ---------- HADİS ----------
const BASE = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/'
const get = async (name: string) => {
	const r = await fetch(BASE + name + '.json')
	if (!r.ok) throw new Error(name + ' ' + r.status)
	return ((await r.json()) as { hadiths: any[] }).hadiths
}
const quoted = (s: string) => {
	const m = s.match(/"\u200f?\s*([\s\S]+?)\s*\u200f?"/)
	return m ? m[1]!.trim() : null
}
interface Pick {
	id: string
	book: 'muslim' | 'bukhari'
	hadithnumber: number
	/** Arapça metin bu ifadeyle (dahil) biter; hadisin ilk cümlesi alınır */
	arEnd?: string
	/** İngilizce metin bu ifadeden sonra başlar (ravi bilgisini atlar) */
	enStart?: string
	/** İngilizce metin bu ayraçta biter */
	enCut?: string
}
const PICKS: Pick[] = [
	{ id: 'mahir', book: 'muslim', hadithnumber: 1862, arEnd: 'الْبَرَرَةِ', enStart: '(as saying):', enCut: ';' },
	{ id: 'ihlas-sulus', book: 'bukhari', hadithnumber: 5013 },
	{ id: 'bakara-son', book: 'bukhari', hadithnumber: 5009 }
]
const hadith: Record<string, any> = {}
const cache: Record<string, any[]> = {}
for (const p of PICKS) {
	const ara = (cache['ara-' + p.book] ??= await get('ara-' + p.book)).find((h) => h.hadithnumber === p.hadithnumber)
	const eng = (cache['eng-' + p.book] ??= await get('eng-' + p.book)).find((h) => h.hadithnumber === p.hadithnumber)
	let ar = quoted(ara.text)!.replace(/\u200f|\u200e/g, '').replace(/\s+/g, ' ')
	if (p.arEnd) ar = ar.slice(0, ar.indexOf(p.arEnd) + p.arEnd.length)
	const q = eng.text.match(/"([\s\S]+)$/)
	let e: string = p.enStart ? eng.text.split(p.enStart)[1]! : q ? q[1]! : eng.text
	e = e.replace(/"$/, '').trim()
	if (p.enCut) e = e.split(p.enCut)[0]!.trim()
	hadith[p.id] = {
		ar,
		en: e,
		book: p.book,
		number: p.book === 'muslim' ? String(ara.arabicnumber).split('.')[0] : String(ara.hadithnumber)
	}
}
writeFileSync(out + 'hadith.json', JSON.stringify(hadith, null, '\t') + '\n')
console.log('ok', Object.keys(meal).length, 'ayet,', Object.keys(hadith).length, 'hadis')
