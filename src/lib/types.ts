export type Cls = 'idgham' | 'ihfa' | 'iklab' | 'izhar' | 'med' | 'kalkale';

/** Aynı tecvit özelliğine sahip ardışık harfler. */
export interface Run {
	/** metin (ZWJ'li; Arapça bağlanmayı korumak için) */
	t: string;
	/** renk sınıfı */
	c?: Cls;
	/** harf ipucu: k = kalın, p = peltek */
	m?: string;
	/** gunne işareti */
	g?: 1;
	/** ipucu kartı için kural anahtarı */
	r?: string;
}
export interface Word {
	runs: Run[];
}
export interface Ayah {
	n: number;
	ref: string;
	words: Word[];
}
export interface Lesson {
	slug: string;
	title: string;
	titleAr: string;
	sub: string;
	ayahs: Ayah[];
}
/** Kelime başına [başlangıç, bitiş] saniye (dersin tüm kelimeleri, sırayla). */
export interface Timings {
	audio?: string;
	words: [number, number][];
}
