import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RULES } from '../src/lib/data/rules.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
mkdirSync(root + 'src/lib/data/lessons', { recursive: true })
mkdirSync(root + 'docs', { recursive: true })
import { Mushaf } from '@quran.ws/text'
import corpus from '@quran.ws/tajwid-rules' with { type: 'json' }
import { Tajweed, bridgeJoins } from './tajwid-engine/index.js'
import { isStackedMark, toCodePoints } from './tajwid-engine/unicode.js'

const m = await Mushaf.hafs()
const tj = new Tajweed(corpus as any)

// motor hükmü -> uygulama grubu
const GROUP: Record<string, string> = {
  'idgham-bi-ghunnah-noon': 'idgham', 'idgham-bi-ghunnah-tanween': 'idgham',
  'idgham-bila-ghunnah-noon': 'idgham', 'idgham-bila-ghunnah-tanween': 'idgham',
  'idgham-kamil-noon': 'idgham', 'idgham-kamil-tanween': 'idgham',
  'idgham-naqis-noon': 'idgham', 'idgham-naqis-tanween': 'idgham',
  'idgham-shafawi-meem': 'idgham', 'mutamathilain-idgham-kamil': 'idgham', 'mutajanisain-idgham-naqis': 'idgham',
  'ikhfa-haqiqi-noon': 'ihfa', 'ikhfa-haqiqi-tanween': 'ihfa', 'ikhfa-shafawi-meem': 'ihfa', 'mutajanisain-ikhfa-shafawi': 'ihfa',
  'iqlab-noon': 'iklab', 'iqlab-tanween': 'iklab',
  'izhar-halqi-noon': 'izhar', 'izhar-halqi-tanween': 'izhar', 'izhar-mutlaq': 'izhar', 'izhar-shafawi-meem': 'izhar',
  'madd-tabee-kalimi': 'med', 'madd-iwad': 'med', 'madd-silah-sughra': 'med', 'madd-badal': 'med',
  'madd-munfasil': 'med', 'madd-muttasil': 'med',
  'madd-lazim-kalimi-muthaqqal': 'med', 'madd-lazim-kalimi-mukhaffaf': 'med', 'madd-lazim-harfi': 'med',
  'qalqalah-sughra': 'kalkale', 'qalqalah-mutatarrifa': 'kalkale', 'qalqalah-kubra': 'kalkale',
  'noon-mushaddadah': 'gunne', 'meem-mushaddadah': 'gunne',
}
// gunne simgesi taşıyan hükümler
const GHUNNA = new Set(['idgham-bi-ghunnah-noon','idgham-bi-ghunnah-tanween','ikhfa-haqiqi-noon','ikhfa-haqiqi-tanween','ikhfa-shafawi-meem','noon-mushaddadah','meem-mushaddadah'])
const PRIORITY = ['kalkale','med','idgham','ihfa','iklab','izhar','gunne']
// ipucu kartı için hüküm önceliği
const TIP_ORDER = ['idgham-bi-ghunnah-noon','idgham-bi-ghunnah-tanween','idgham-bila-ghunnah-noon','idgham-bila-ghunnah-tanween','idgham-kamil-noon','idgham-kamil-tanween','mutamathilain-idgham-kamil','ikhfa-haqiqi-noon','ikhfa-haqiqi-tanween','izhar-halqi-tanween','izhar-halqi-noon','izhar-shafawi-meem','madd-muttasil','madd-munfasil','madd-badal','madd-silah-sughra','madd-iwad','madd-tabee-kalimi','qalqalah-kubra','qalqalah-mutatarrifa','qalqalah-sughra','noon-mushaddadah','meem-mushaddadah']
const KALIN = new Set([...'خصضغطقظ'])
const PELTEK = new Set([...'ثذظ'])
const MED_STAYS_IN_WORD = true

// Yeni ders eklemek için buraya satır ekle: [sure, ayet] çiftleri.
// Örn: { slug: 'nebe', title: 'Nebe Suresi', titleAr: 'سورة النبأ', sub: '40 ayet', ayahs: Array.from({length:40},(_,i)=>[78,i+1]) }
const LESSONS = [
  { slug: 'ihlas', title: 'İhlas Suresi', titleAr: 'سورة الإخلاص', sub: '4 ayet', ayahs: [[112,1],[112,2],[112,3],[112,4]] },
  { slug: 'amenerrasulu', title: 'Amenerrasulü', titleAr: 'آمن الرسول', sub: 'Bakara 285–286', ayahs: [[2,285],[2,286]] },
]

const HEADER = `# Tecvit doğrulama raporu

Bu dosya, uygulamadaki renklendirmelerin **hangi harflerde hangi kuralla** işaretlendiğini listeler.
Otomatik üretilmiştir; bir tecvit hocası tarafından satır satır kontrol edilmelidir.

- Ayet metni: KFGQPC Uthmanic Hafs 3.0 (@quran.ws/text)
- Kural motoru: @quran.ws/tajwid-rules (açık kaynak). Kural eşleştirmeleri \`tools/build-lessons.ts\` içindeki \`GROUP\` tablosundadır.
- Dikkat edilecek yerler: “ٱللَّهُ” sözcüğündeki lâm (motor bunu misleyn idğamı sayıyor), med miktarları (munfasıl/muttasıl), vakıf yapılınca geçerli olan kurallar.

## Ayetler
`
const report: string[] = []
for (const L of LESSONS) {
  const ayahsOut: any[] = []
  for (const [s, a] of L.ayahs) {
    const T: string = (m.ayah(s, a) as any).render({ marks: true, ayahMarks: true }).replace(/\s*۝.*$/, '')
    const cps = toCodePoints(T)
    const spans = tj.analyze(T)
    // kelime sınırları (code point)
    const wordOf: number[] = []; let w = 0
    cps.forEach((c, i) => { if (c === ' ') { wordOf[i] = -1; w++ } else wordOf[i] = w })
    // küme: temel harf + üst/alt işaretler (code point aralığıyla)
    type Cl = { t: string; w: number; from: number; to: number; rules: Set<string> }
    const cl: Cl[] = []
    for (let i = 0; i < cps.length; i++) {
      if (cps[i] === ' ') continue
      const isMark = isStackedMark(cps[i]) || /[\p{Mn}\p{Me}]/u.test(cps[i]!)
      const last = cl[cl.length - 1]
      if (!isMark || !last || last.w !== wordOf[i]) cl.push({ t: cps[i]!, w: wordOf[i]!, from: i, to: i + 1, rules: new Set() })
      else { last.t += cps[i]; last.to = i + 1 }
    }
    const lastWord = w
    for (const sp of spans) {
      const g = GROUP[sp.hukumId]; if (!g) continue
      let idx = cl.map((c, k) => (c.to > sp.start && c.from < sp.end ? k : -1)).filter(k => k >= 0)
      if (!idx.length) continue
      const fw = cl[idx[0]!]!.w
      if (g === 'med') idx = idx.filter(k => cl[k]!.w === fw)
      if (g === 'izhar') idx = [idx[0]!]
      if (sp.hukumId === 'madd-iwad' && fw !== lastWord) continue // med-i ivaz sadece vakıfta
      idx.forEach(k => cl[k]!.rules.add(sp.hukumId))
    }
    const words: any[] = []
    for (let wi = 0; wi <= w; wi++) {
      const cs = cl.filter(c => c.w === wi)
      const feats = cs.map(c => {
        const rules = [...c.rules]
        const groups = new Set(rules.map(r => GROUP[r]!))
        const cls = PRIORITY.find(p => groups.has(p) && p !== 'gunne') ?? ''
        const base = [...c.t][0]!
        const mm = (KALIN.has(base) ? 'k' : '') + (PELTEK.has(base) ? 'p' : '')
        const g = rules.some(r => GHUNNA.has(r)) ? 1 : 0
        return { t: c.t, cls, mm, g, rules }
      })
      const runs: any[] = []
      for (const f of feats) {
        const last = runs[runs.length - 1]
        const key = f.cls + '|' + f.mm + '|' + f.g
        if (last && last.key === key) { last.t += f.t; f.rules.forEach(r => last.rules.add(r)) }
        else runs.push({ key, t: f.t, c: f.cls, m: f.mm, g: f.g, rules: new Set(f.rules) })
      }
      const joined = bridgeJoins(runs.map(r => r.t))
      words.push({
        runs: runs.map((r, i) => {
          const o: any = { t: joined[i] }
          if (r.c) o.c = r.c
          if (r.m) o.m = r.m
          if (r.g) o.g = 1
          const pool = TIP_ORDER.filter(x => r.rules.has(x) && (r.c ? GROUP[x] === r.c : true))
          const tip = pool[0] ?? TIP_ORDER.find(x => r.rules.has(x))
          if (tip) o.r = tip
          return o
        }),
      })
    }
    ayahsOut.push({ n: a, ref: `${s}:${a}`, words })
    // rapor
    report.push(`\n#### ${s}:${a}\n\`${T}\`\n`)
    words.forEach((wd, wi) => {
      const items = wd.runs.filter((r: any) => r.r).map((r: any) => `${r.t.replace(/\u200d/g,'')} → ${RULES[r.r]?.name ?? r.r}`)
      if (items.length) report.push(`- kelime ${wi + 1}: ${items.join(' ; ')}`)
    })
  }
  writeFileSync(`${root}src/lib/data/lessons/${L.slug}.json`, JSON.stringify({
    slug: L.slug, title: L.title, titleAr: L.titleAr, sub: L.sub, ayahs: ayahsOut,
  }))
}
writeFileSync(root + 'docs/dogrulama-raporu.md', HEADER + report.join('\n') + '\n')
console.log('ok')
