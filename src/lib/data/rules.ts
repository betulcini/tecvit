import type { Cls } from '#lib/types';

/** Renk rehberi. Renk + çizgi biçimi birlikte kullanılır (renk körlüğü için). */
export const GROUPS: Record<Cls, { name: string; color: string; border: string; hint: string }> = {
	idgham: { name: 'İdğam', color: 'Mavi', border: 'solid 2px', hint: 'Harfler birleşir' },
	ihfa: { name: 'İhfâ', color: 'Yeşil', border: 'dashed 2px', hint: 'Ses gizlenir, genizden' },
	iklab: { name: 'İklâb', color: 'Turuncu', border: 'dotted 2px', hint: 'Nûn, mîme döner' },
	izhar: { name: 'İzhâr', color: 'Sarı', border: 'double 4px', hint: 'Harf açık okunur' },
	med: { name: 'Med', color: 'Kırmızı', border: 'solid 4px', hint: 'Uzatılır' },
	kalkale: { name: 'Kalkale', color: 'Mor', border: 'dotted 4px', hint: 'Ses sekerek çıkar' }
};

export interface RuleInfo {
	name: string;
	/** tek cümlelik pratik açıklama */
	tip: string;
}

const NUN = 'Sakin nûn';
const TNV = 'Tenvin';

/** Anahtarlar @quran.ws/tajwid-rules hüküm kimlikleridir. */
export const RULES: Record<string, RuleInfo> = {
	'idgham-bi-ghunnah-noon': {
		name: 'İdğam-ı bi’l-gunne',
		tip: `${NUN}, ي ن م و harflerinden biriyle karşılaşınca ona katılır; ses genizden, gunneli okunur.`
	},
	'idgham-bi-ghunnah-tanween': {
		name: 'İdğam-ı bi’l-gunne',
		tip: `${TNV}, ي ن م و harflerinden biriyle karşılaşınca ona katılır; ses genizden, gunneli okunur.`
	},
	'idgham-bila-ghunnah-noon': {
		name: 'İdğam-ı bilâ gunne',
		tip: `${NUN}, ل veya ر ile karşılaşınca gunnesiz olarak ona katılır.`
	},
	'idgham-bila-ghunnah-tanween': {
		name: 'İdğam-ı bilâ gunne',
		tip: `${TNV}, ل veya ر ile karşılaşınca gunnesiz olarak ona katılır.`
	},
	'idgham-kamil-noon': {
		name: 'İdğam-ı kâmil',
		tip: `${NUN}, sonraki harfe tamamen katılır.`
	},
	'idgham-kamil-tanween': {
		name: 'İdğam-ı kâmil',
		tip: `${TNV}, sonraki harfe tamamen katılır.`
	},
	'mutamathilain-idgham-kamil': {
		name: 'İdğam-ı misleyn',
		tip: 'Aynı iki harf yan yana gelince birleşir; şeddeli tek harf gibi okunur.'
	},
	'ikhfa-haqiqi-noon': {
		name: 'İhfâ',
		tip: `${NUN}, on beş ihfâ harfinden biri gelince açık okunmaz; ses gizlenir ve genizden gelir.`
	},
	'ikhfa-haqiqi-tanween': {
		name: 'İhfâ',
		tip: `${TNV}, on beş ihfâ harfinden biri gelince açık okunmaz; ses gizlenir ve genizden gelir.`
	},
	'izhar-halqi-noon': {
		name: 'İzhâr-ı halkî',
		tip: `${NUN}den sonra boğaz harfleri (ء ه ع ح غ خ) gelirse nûn açık okunur, gunne yapılmaz.`
	},
	'izhar-halqi-tanween': {
		name: 'İzhâr-ı halkî',
		tip: `${TNV}den sonra boğaz harfleri (ء ه ع ح غ خ) gelirse nûn açık okunur, gunne yapılmaz.`
	},
	'izhar-shafawi-meem': {
		name: 'İzhâr-ı şefevî',
		tip: 'Sakin mîmden sonra م veya ب dışında bir harf gelirse mîm açıkça okunur.'
	},
	'madd-tabee-kalimi': {
		name: 'Tabîî med',
		tip: 'Med harfi iki hareke (bir elif) miktarı uzatılır.'
	},
	'madd-iwad': {
		name: 'Med-i ivaz',
		tip: 'Vakıf yapılırsa fetha tenvinden sonraki elif iki hareke uzatılır.'
	},
	'madd-silah-sughra': {
		name: 'Sıla-i suğrâ',
		tip: 'Hareketli iki harf arasında kalan zamir “hâ”sı iki hareke uzatılır.'
	},
	'madd-badal': {
		name: 'Med-i bedel',
		tip: 'Hemzenin ardından gelen med harfi iki hareke uzatılır.'
	},
	'madd-munfasil': {
		name: 'Med-i munfasıl',
		tip: 'Med harfinden sonra ayrı kelimenin başında hemze gelir; uzatma miktarını kâriyi dinleyerek ve hocanın okuyuşuna göre yap.'
	},
	'madd-muttasil': {
		name: 'Med-i muttasıl',
		tip: 'Aynı kelimede med harfinden sonra hemze gelir; uzatma miktarını kâriyi dinleyerek ve hocanın okuyuşuna göre yap.'
	},
	'qalqalah-sughra': {
		name: 'Kalkale',
		tip: 'ق ط ب ج د harfleri sakin olunca ses hafifçe sekerek çıkar.'
	},
	'qalqalah-mutatarrifa': {
		name: 'Kalkale',
		tip: 'ق ط ب ج د harfleri sakin olunca ses hafifçe sekerek çıkar.'
	},
	'qalqalah-kubra': {
		name: 'Kalkale',
		tip: 'ق ط ب ج د harfleri sakin olunca veya üzerinde durulunca ses hafifçe sekerek çıkar.'
	},
	'noon-mushaddadah': {
		name: 'Şeddeli nûn',
		tip: 'Şeddeli nûnda ses genizden, gunneli okunur.'
	},
	'meem-mushaddadah': {
		name: 'Şeddeli mîm',
		tip: 'Şeddeli mîmde ses genizden, gunneli okunur.'
	}
};

export function isRuleKey(key: string): key is keyof typeof RULES {
	return Object.prototype.hasOwnProperty.call(RULES, key);
}

export const EXTRA_HINTS = [
	{ key: 'p', name: 'Peltek harf', tip: 'Dilini dişlerinin arasına dokundur (ث ذ ظ).' },
	{ key: 'k', name: 'Kalın harf', tip: 'Sesini kalınlaştır (خ ص ض غ ط ق ظ).' },
	{ key: 'g', name: 'Gunne', tip: 'Sesi genizden getir ve tut.' }
];
