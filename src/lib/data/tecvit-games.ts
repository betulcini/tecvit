/** Short, paraphrased practice prompts based on Diyanet's Tecvidli Elif-Ba. */
export interface TajweedGameRule {
	id: string;
	name: string;
	match: string;
	question: string;
	answer: string;
}

export const tajweedGameRules: TajweedGameRule[] = [
	{
		id: 'ikhfa',
		name: 'İhfâ',
		match: 'Sakin nûn veya tenvinden sonra ihfâ harfi gelince ses gizlenir ve gunne korunur.',
		question: 'Sakin nûn veya tenvinden sonra ihfâ harflerinden biri geliyor. Hangi kural uygulanır?',
		answer: 'İhfâ'
	},
	{
		id: 'izhar',
		name: 'İzhâr',
		match: 'Sakin nûn veya tenvinden sonra boğaz harflerinden biri gelince nûn sesi açık okunur.',
		question: 'Sakin nûn veya tenvinden sonra boğaz harflerinden biri geliyor. Hangi kural uygulanır?',
		answer: 'İzhâr'
	},
	{
		id: 'iklab',
		name: 'İklâb',
		match: 'Sakin nûn veya tenvinden sonra ب harfi gelince nûn sesi mîm sesine çevrilir.',
		question: 'Sakin nûn veya tenvinden sonra ب harfi geliyor. Hangi kural uygulanır?',
		answer: 'İklâb'
	},
	{
		id: 'idgham-ghunna',
		name: 'İdğam me‘al-gunne',
		match: 'Sakin nûn veya tenvinden sonra ي، م، ن، و harflerinden biri gelince gunne ile birleştirilir.',
		question: 'Tenvinden sonra و harfi geliyor ve ses genizden geliyor. Hangi kural uygulanır?',
		answer: 'İdğam me‘al-gunne'
	},
	{
		id: 'idgham-no-ghunna',
		name: 'İdğam bilâ-gunne',
		match: 'Sakin nûn veya tenvinden sonra ل veya ر gelince gunnesiz birleştirilir.',
		question: 'Sakin nûndan sonra ل harfi geliyor. Hangi kural uygulanır?',
		answer: 'İdğam bilâ-gunne'
	},
	{
		id: 'qalqalah',
		name: 'Kalkale',
		match: 'ق، ط، ب، ج، د harflerinden biri cezimli olduğunda ses hafifçe yankılanır.',
		question: 'ق، ط، ب، ج، د harflerinden biri cezimli. Hangi kural uygulanır?',
		answer: 'Kalkale'
	}
];

export interface PracticeQuestion {
	prompt: string;
	answer: string;
	explanation: string;
	options: string[];
	example?: string;
}

const ruleNames = [
	...tajweedGameRules.map((rule) => rule.name),
	'İhfâ-i şefevî',
	'İzhâr-ı şefevî',
	'İdğam misleyn me‘al-gunne'
];

export const detectiveQuestions: PracticeQuestion[] = [
	{ prompt: 'Sakin nûn veya tenvini takip eden harf ب. Kuralı bul.', answer: 'İklâb', explanation: tajweedGameRules.find((r) => r.id === 'iklab')!.match, options: ruleNames },
	{ prompt: 'Sakin nûn veya tenvini ي، م، ن، و harflerinden biri izliyor. Kuralı bul.', answer: 'İdğam me‘al-gunne', explanation: tajweedGameRules.find((r) => r.id === 'idgham-ghunna')!.match, options: ruleNames },
	{ prompt: 'Cezimli ق، ط، ب، ج، د harflerinden biriyle karşılaştın. Kuralı bul.', answer: 'Kalkale', explanation: tajweedGameRules.find((r) => r.id === 'qalqalah')!.match, options: ruleNames }
];

export const letterQuestions: PracticeQuestion[] = [
	{ prompt: 'İzhâr için sakin nûn veya tenvinden sonra hangi harf grubu gelir?', answer: 'ا، هـ، ع، ح، غ، خ', explanation: 'Bu boğaz harflerinden biri gelince nûn veya tenvin açık okunur.', options: ['ا، هـ، ع، ح، غ، خ', 'ي، م، ن، و', 'ل، ر', 'ق، ط، ب، ج، د'] },
	{ prompt: 'İdğam me‘al-gunne hangi harflerle olur?', answer: 'ي، م، ن، و', explanation: 'Sakin nûn veya tenvinden sonra bu harflerden biri gelince gunne ile birleştirilir.', options: ['ا، هـ، ع، ح، غ، خ', 'ي، م، ن، و', 'ل، ر', 'ب'] },
	{ prompt: 'İdğam bilâ-gunne hangi harflerle olur?', answer: 'ل، ر', explanation: 'Sakin nûn veya tenvinden sonra lâm veya râ gelince gunnesiz birleştirilir.', options: ['ي، م، ن، و', 'ل، ر', 'ق، ط، ب، ج، د', 'ا، هـ، ع، ح، غ، خ'] },
	{ prompt: 'Kalkale harflerini seç.', answer: 'ق، ط، ب، ج، د', explanation: 'Bu harflerden biri cezimli olduğunda kalkale yapılır.', options: ['ق، ط، ب، ج، د', 'ي، م، ن، و', 'ل، ر', 'ا، هـ، ع، ح، غ، خ'] },
	{ prompt: 'İklâbı başlatan harf hangisi?', answer: 'ب', explanation: 'Sakin nûn veya tenvinden sonra bâ gelince iklâb olur.', options: ['ب', 'م', 'ل', 'ق'] }
];

export const fillQuestions: PracticeQuestion[] = [
	{ prompt: 'Sakin nûn veya tenvinden sonra ب gelirse ______ olur.', answer: 'İklâb', explanation: 'Nûn sesi mîm sesine çevrilir.', options: ['İklâb', 'İzhâr', 'Kalkale', 'İhfâ'] },
	{ prompt: 'Sakin nûn veya tenvinden sonra ل veya ر gelirse ______ olur.', answer: 'İdğam bilâ-gunne', explanation: 'Ses gunnesiz birleştirilir.', options: ['İdğam bilâ-gunne', 'İdğam me‘al-gunne', 'İklâb', 'İzhâr'] },
	{ prompt: 'Sakin mîmden sonra ب gelirse ______ olur.', answer: 'İhfâ-i şefevî', explanation: 'Sakin mîm dudak ihfâsı ile okunur.', options: ['İhfâ-i şefevî', 'İzhâr-ı şefevî', 'İdğam misleyn', 'İklâb'] },
	{ prompt: 'Sakin mîmden sonra م gelirse ______ olur.', answer: 'İdğam misleyn me‘al-gunne', explanation: 'İki mîm birleştirilir ve gunne yapılır.', options: ['İdğam misleyn me‘al-gunne', 'İzhâr-ı şefevî', 'İhfâ-i şefevî', 'İdğam bilâ-gunne'] },
	{ prompt: 'Sakin mîmden sonra م ve ب dışında bir harf gelirse ______ olur.', answer: 'İzhâr-ı şefevî', explanation: 'Mîm açık okunur.', options: ['İzhâr-ı şefevî', 'İhfâ-i şefevî', 'İklâb', 'Kalkale'] }
];

export const exampleQuestions: PracticeQuestion[] = [
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'اَنْ تَذْهَبُوا', answer: 'İhfâ', explanation: 'Sakin nûndan sonra ihfâ harfi ت gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'فَإِنْ آمَنَ', answer: 'İzhâr', explanation: 'Sakin nûndan sonra boğaz harfi ء gelir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'صُمٌّ بُكْمٌ', answer: 'İklâb', explanation: 'Tenvinden sonra ب gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'مِنْ وَرَقَةٍ', answer: 'İdğam me‘al-gunne', explanation: 'Sakin nûndan sonra و gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'غَفُورٌ رَحِيمٌ', answer: 'İdğam bilâ-gunne', explanation: 'Tenvinden sonra ر gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'لَكُمْ دِينُكُمْ', answer: 'İzhâr-ı şefevî', explanation: 'Sakin mîmden sonra ب veya م dışında د gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'رَبُّهُمْ بِهِمْ', answer: 'İhfâ-i şefevî', explanation: 'Sakin mîmden sonra ب gelmiştir.', options: ruleNames },
	{ prompt: 'Bu örnekteki tecvid kuralını seç.', example: 'لَمْ يَلِدْ', answer: 'Kalkale', explanation: 'Dâl harfi cezimli olarak kelime sonunda bulunur.', options: ruleNames }
];

export const groupCards = [
	{ name: 'İhfâ', family: 'Sakin nûn / tenvin' },
	{ name: 'İzhâr', family: 'Sakin nûn / tenvin' },
	{ name: 'İklâb', family: 'Sakin nûn / tenvin' },
	{ name: 'İdğam me‘al-gunne', family: 'Sakin nûn / tenvin' },
	{ name: 'İdğam bilâ-gunne', family: 'Sakin nûn / tenvin' },
	{ name: 'İdğam misleyn me‘al-gunne', family: 'Sakin mîm' },
	{ name: 'İhfâ-i şefevî', family: 'Sakin mîm' },
	{ name: 'İzhâr-ı şefevî', family: 'Sakin mîm' },
	{ name: 'Kalkale', family: 'Diğer tecvid konuları' },
	{ name: 'Med çeşitleri', family: 'Diğer tecvid konuları' }
];

export const groupFamilies = ['Sakin nûn / tenvin', 'Sakin mîm', 'Diğer tecvid konuları'];

export const orderSteps = [
	'Sakin nûn veya tenvinin bulunduğu yeri fark et.',
	'Bu sesin ardından gelen harfi belirle.',
	'Sonraki harfin hangi kuralın şartına uyduğunu bul.',
	'Kuralı öğretmenin gösterdiği şekilde uygula.'
];

export const wordPuzzles = [
	{ word: 'İHFÂ', clue: 'Sakin nûn veya tenvinden sonra belirli harfler gelince ses gizlenir ve gunne korunur.', explanation: 'Bu kurala ihfâ denir.' },
	{ word: 'İZHÂR', clue: 'Sakin nûn veya tenvinden sonra boğaz harflerinden biri gelince açık okuma yapılır.', explanation: 'Bu kurala izhâr denir.' },
	{ word: 'İKLÂB', clue: 'Sakin nûn veya tenvinden sonra bâ gelince nûn sesi mîm sesine çevrilir.', explanation: 'Bu kurala iklâb denir.' },
	{ word: 'KALKALE', clue: 'ق، ط، ب، ج، د harflerinden biri cezimli olduğunda ses hafifçe yankılanır.', explanation: 'Bu kurala kalkale denir.' },
	{ word: 'İDĞAM', clue: 'Bir harfi sonraki harfe katıp birleştirerek okuma kuralıdır.', explanation: 'Bu kurala idğam denir. Gunne ile ve gunnesiz çeşitleri vardır.' },
	{ word: 'MED', clue: 'Med harfleriyle sesi uzatarak okumaya ilişkin kural ailesidir.', explanation: 'Bu konu med çeşitleri başlığında incelenir.' }
];

export const tajweedGameSources = [
	{
		label: 'Diyanet Eğitim Hizmetleri · Tecvidli Elif-Ba',
		url: 'https://egitimhizmetleri.diyanet.gov.tr/Documents/TECV%C4%B0DL%C4%B0%20EL%C4%B0F-BA.pdf'
	},
	{
		label: 'Diyanet Kur’an Platformu · Elif-Ba müfredatı',
		url: 'https://kuran.diyanet.gov.tr/elifba/'
	}
];
