export type TecvidModule = {
	slug: string;
	title: string;
	category: string;
	keywords: string;
	intro: string;
	lesson: string[];
	example: string;
	question: string;
	choices: string[];
	answer: number;
};

export const tecvidModules: TecvidModule[] = [
	{
		slug: 'baslangic', title: 'Tecvide giriş', category: 'Temel bilgiler', keywords: 'tanım tertil mahreç sıfat',
		intro: 'Tecvid, Kur’an harflerini mahreç ve özelliklerine uygun biçimde okumayı öğrenmeye yardımcı olur. Kuralı bilmek kadar doğru seslendirmeyi öğreticiden dinleyip uygulamak da önemlidir.',
		lesson: ['Önce harfin nereden çıktığını (mahrecini), sonra ses özelliklerini fark et.', 'Kuralları örnek üzerinde tanı; kendi okuyuşunu bir Kur’an öğreticisine dinlet.', 'Hızlanırken harfleri düşürme, mahreçleri ve uzatmaları bozma.'],
		example: 'تَرْتِيلًا', question: 'Tecvid çalışırken öncelik ne olmalı?', choices: ['Harfleri doğru çıkarıp kuralları uygulamak', 'Mümkün olduğunca hızlı bitirmek'], answer: 0
	},
	{
		slug: 'sakin-nun', title: 'Sâkin nûn ve tenvin', category: 'Nûn ve tenvin', keywords: 'nun tenvin ihfa iklab izhar idgam',
		intro: 'Sâkin nûn (نْ) veya tenvinden sonra gelen harfe göre dört temel uygulama öğrenilir: izhâr, idğâm, iklâb ve ihfâ.',
		lesson: ['Sonraki harfi belirle; kuralı tahmin ederek değil, harf grubuna bakarak seç.', 'Aşağıdaki modüllerde her uygulamanın hangi harflerle oluştuğunu ayrı ayrı çalış.', 'Gunne gereken yerde sesi genizden ver; her kuralda gunne varmış gibi uzatma.'],
		example: 'مِنْ بَعْدِ', question: 'Sâkin nûn ve tenvin için öğretilen temel hükümler kaç gruptur?', choices: ['İki', 'Dört', 'Altı'], answer: 1
	},
	{
		slug: 'ihfa', title: 'İhfâ', category: 'Nûn ve tenvin', keywords: 'ihfa nun tenvin gunne gizleme',
		intro: 'Sâkin nûn veya tenvinden sonra ihfâ harflerinden biri gelince nûn sesi açıkça gösterilmeden, idğâm da yapılmadan; gunne korunarak okunur.',
		lesson: ['İhfâ, izhâr ile idğâm arasında bir okuyuş biçimidir.', 'Yaygın öğretimde ihfâ harfleri 15 harf olarak sıralanır: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك.', 'Gunneyi dengeli tut; ardından gelen harfin mahrecine geçişi öğreticiden dinleyerek çalış.'],
		example: 'مِنْ شَرِّ', question: 'مِنْ شَرِّ örneğinde sâkin nûndan sonra hangi uygulama gelir?', choices: ['İhfâ', 'İklâb', 'İzhâr'], answer: 0
	},
	{
		slug: 'iklab', title: 'İklâb', category: 'Nûn ve tenvin', keywords: 'iklab be mim nun tenvin gunne',
		intro: 'Sâkin nûn veya tenvinden sonra ب (bâ) gelince nûn sesi, gunne eşliğinde gizli mîm sesine çevrilerek okunur.',
		lesson: ['İklâbın harfi ب (bâ) harfidir.', 'Dudakları aşırı bastırmadan mîm sesine geç; nûn sesini açıkça bırakma.', 'Örneği dinleyip öğreticinle birlikte tekrar et. Süreyi sabit saymak yerine öğretilen okuyuşa uy.'],
		example: 'مِنْ بَعْدِ', question: 'İklâb hangi harften önce gerçekleşir?', choices: ['ب', 'ل', 'ع'], answer: 0
	},
	{
		slug: 'izhar', title: 'İzhâr-ı halkî', category: 'Nûn ve tenvin', keywords: 'izhar nun tenvin boğaz harfleri',
		intro: 'Sâkin nûn veya tenvinden sonra boğaz harflerinden biri gelirse nûn/tenvin açıkça okunur; ihfâ veya idğâm yapılmaz.',
		lesson: ['Boğaz harfleri: ء ه ع ح غ خ.', 'Nûn sesini sonraki harfe katmadan belirgin çıkar.', 'Açık okumak, sesi gereğinden fazla uzatmak demek değildir.'],
		example: 'مِنْ هَادٍ', question: 'İzhâr-ı halkî harflerinden biri hangisidir?', choices: ['خ', 'ب', 'م'], answer: 0
	},
	{
		slug: 'idgam', title: 'İdğâm', category: 'Nûn ve tenvin', keywords: 'idgam idğam gunne yermelun nun tenvin',
		intro: 'Sâkin nûn veya tenvinden sonra belirli harfler geldiğinde ses sonraki harfe katılır. İdğâm, gunne ile ve gunnesiz olarak öğretilir.',
		lesson: ['Gunne ile idğâm harfleri ي ن م و (يَنْمُو) olarak öğretilir.', 'Gunnesiz idğâm harfleri ل ve ر harfleridir.', 'Her nûn/tenvin karşılaşmasında idğâm olmaz; kelime içi özel durumları ve istisnaları öğreticiden öğren.'],
		example: 'مَنْ يَعْمَلْ', question: 'Gunnesiz idğâm harfleri hangileridir?', choices: ['ل ve ر', 'ي ve ن', 'ب ve م'], answer: 0
	},
	{
		slug: 'med', title: 'Med çeşitleri', category: 'Med', keywords: 'med uzatma tabii muttasıl munfasıl',
		intro: 'Med, belirli harf ve sebeplerle sesi uzatarak okumaktır. Med miktarları okuyuş usulüne ve rivayete göre ele alınır; örneği dinleyerek çalışılmalıdır.',
		lesson: ['Med harfleri ا و ي harfleridir; öncesindeki hareke ve harfin sâkin oluşu önem taşır.', 'Medd-i tabîî temel uzatmadır; hemze veya sükûn gibi ek sebep bulunmaz.', 'Medd-i muttasıl ve munfasılda hemzenin aynı kelimede mi, sonraki kelimede mi olduğuna bakılır.', 'Uzatma miktarını ezbere tek bir sayıya sabitleme; hocanın öğrettiği kıraat ve usule göre dinle.'],
		example: 'قَالَ', question: 'Medd-i muttasıl ile munfasılı ayıran temel nokta nedir?', choices: ['Hemzenin med harfiyle aynı kelimede olup olmaması', 'Kelimenin kaç heceli olduğu'], answer: 0
	},
	{
		slug: 'sakin-mim', title: 'Sâkin mîm', category: 'Diğer kurallar', keywords: 'mim ihfa şef evi izhar idgam gunne',
		intro: 'Sâkin mîmden sonra gelen harfe göre ihfâ-i şefevî, idğâm-ı misleyn (şefevî) veya izhâr-ı şefevî uygulanır.',
		lesson: ['Sâkin mîmden sonra ب gelirse ihfâ-i şefevî yapılır.', 'Sâkin mîmden sonra م gelirse idğâm-ı misleyn uygulanır ve gunne duyulur.', 'Bunların dışındaki harflerde mîm açık okunur; dudak mahrecine dikkat edilir.'],
		example: 'تَرْمِيهِمْ بِحِجَارَةٍ', question: 'Sâkin mîmden sonra ب gelirse hangi kural uygulanır?', choices: ['İhfâ-i şefevî', 'İzhâr-ı halkî', 'İklâb'], answer: 0
	},
	{
		slug: 'kalkale', title: 'Kalkale', category: 'Diğer kurallar', keywords: 'kalkale قطب جد sekme',
		intro: 'ق ط ب ج د harfleri sâkin olduğunda, harfin sesi mahrecinde belirginleşir. Bu özellik kalkale olarak öğretilir.',
		lesson: ['Kalkale harflerini “قُطْبُ جَدٍّ” ifadesiyle hatırla.', 'Sâkin harfte sesi belirgin çıkar; araya yeni bir hareke veya hece ekleme.', 'Kelime ortası ve vakıf hâlindeki örneklerin farklılığını dinleyerek öğren.'],
		example: 'أَحَدْ', question: 'Aşağıdakilerden hangisi kalkale harfidir?', choices: ['ق', 'س', 'م'], answer: 0
	},
	{
		slug: 'uygulama', title: 'Kuralları ayette bul', category: 'Uygulama', keywords: 'uygulama tekrar örnek ayet dinle',
		intro: 'Kural adlarını bilmek başlangıçtır. Mushaf üzerinde örnekleri bul, kuralın hangi harfte başladığını göster ve doğru okuyuşu bir öğreticiyle kontrol et.',
		lesson: ['Önce sâkin nûn/tenvin, sâkin mîm ve med işaretlerini tara.', 'Sonraki harfi kontrol edip kuralı adlandır.', 'Tilaveti dinle, kendin oku ve öğreticinden geri bildirim al.'],
		example: 'مِنْ شَرِّ مَا خَلَقَ', question: 'Bir kuralı uygulamalı öğrenmenin iyi bir yolu hangisidir?', choices: ['Örneği bulup dinlemek ve okuyuşu kontrol ettirmek', 'Yalnızca kural adını ezberlemek'], answer: 0
	}
];

export const tecvidCategories = [...new Set(tecvidModules.map((m) => m.category))];

export type TecvidQuestion = { question: string; choices: string[]; answer: number };

export const tecvidQuizzes: Record<string, TecvidQuestion[]> = {
	baslangic: [
		{ question: 'Tecvid çalışmasında hangi iki konu öne çıkar?', choices: ['Mahreç ve harf özellikleri', 'Sadece okuma hızı'], answer: 0 },
		{ question: 'Bir okuyuşu geliştirmek için ne yapılmalı?', choices: ['Örneği dinleyip öğreticiyle uygulamak', 'Kuralları duymadan hızlanmak'], answer: 0 },
		{ question: 'Hızlı okurken neye dikkat edilir?', choices: ['Harf ve kuralları korumaya', 'Harfleri atlamaya'], answer: 0 }
	],
	'sakin-nun': [
		{ question: 'Sâkin nûn ve tenvinin temel hükümleri kaç gruptur?', choices: ['İki', 'Dört', 'Altı'], answer: 1 },
		{ question: 'Kuralı seçerken önce neye bakılır?', choices: ['Ardından gelen harfe', 'Kelimenin uzunluğuna'], answer: 0 },
		{ question: 'Aşağıdakilerden hangisi bu dört hükümden biridir?', choices: ['İklâb', 'Kalkale-i kübrâ'], answer: 0 }
	],
	ihfa: [
		{ question: 'مِنْ شَرِّ örneğinde sâkin nûndan sonra hangi kural gelir?', choices: ['İhfâ', 'İklâb', 'İzhâr'], answer: 0 },
		{ question: 'İhfâda gunne nasıl olmalıdır?', choices: ['Korunur ve dengeli verilir', 'Her zaman tamamen kaldırılır'], answer: 0 },
		{ question: 'İhfâ, hangi iki okuyuş arasında tarif edilir?', choices: ['İzhâr ile idğâm', 'Med ile kalkale'], answer: 0 }
	],
	iklab: [
		{ question: 'İklâb hangi harften önce gerçekleşir?', choices: ['ب', 'ل', 'ع'], answer: 0 },
		{ question: 'İklâbda sâkin nûn hangi sese çevrilir?', choices: ['Mîm sesine', 'Lâm sesine'], answer: 0 },
		{ question: 'İklâb hangi iki durumda görülebilir?', choices: ['Sâkin nûn veya tenvinde', 'Yalnız med harfinde'], answer: 0 }
	],
	izhar: [
		{ question: 'Aşağıdakilerden hangisi izhâr-ı halkî harfidir?', choices: ['خ', 'ب', 'م'], answer: 0 },
		{ question: 'İzhârda nûn sesi nasıl okunur?', choices: ['Açıkça, sonraki harfe katmadan', 'Mîm sesine çevirerek'], answer: 0 },
		{ question: 'İzhâr-ı halkî harfleri hangi bölgeyle ilişkilidir?', choices: ['Boğaz', 'Dudak'], answer: 0 }
	],
	idgam: [
		{ question: 'Gunnesiz idğâm harfleri hangileridir?', choices: ['ل ve ر', 'ي ve ن', 'ب ve م'], answer: 0 },
		{ question: 'يَنْمُو harfleri hangi idğâm grubunu hatırlatır?', choices: ['Gunne ile idğâm', 'Gunnesiz idğâm'], answer: 0 },
		{ question: 'İdğâm genel olarak neyi anlatır?', choices: ['Sesi sonraki harfe katmayı', 'Sesi iki hareke uzatmayı'], answer: 0 }
	],
	med: [
		{ question: 'Medd-i muttasıl ve munfasılı ayıran nedir?', choices: ['Hemzenin aynı kelimede olup olmaması', 'Kelimenin hece sayısı'], answer: 0 },
		{ question: 'Med harfleri hangileridir?', choices: ['ا و ي', 'ق ط ب'], answer: 0 },
		{ question: 'Med miktarını nasıl çalışmak uygundur?', choices: ['Öğreticinin okuyuşunu dinleyerek', 'Her yerde tek sayı varsayarak'], answer: 0 }
	],
	'sakin-mim': [
		{ question: 'Sâkin mîmden sonra ب gelirse ne uygulanır?', choices: ['İhfâ-i şefevî', 'İzhâr-ı halkî', 'İklâb'], answer: 0 },
		{ question: 'Sâkin mîmden sonra م gelirse ne olur?', choices: ['İdğâm-ı misleyn ve gunne', 'İzhâr-ı halkî'], answer: 0 },
		{ question: 'Sâkin mîm kurallarında önemli mahreç hangisidir?', choices: ['Dudak', 'Boğaz'], answer: 0 }
	],
	kalkale: [
		{ question: 'Aşağıdakilerden hangisi kalkale harfidir?', choices: ['ق', 'س', 'م'], answer: 0 },
		{ question: 'Kalkale harflerini hatırlatan ifade hangisidir?', choices: ['قُطْبُ جَدٍّ', 'يَنْمُو'], answer: 0 },
		{ question: 'Kalkalede kaçınılması gereken nedir?', choices: ['Araya yeni hareke eklemek', 'Sesi mahrecinde belirginleştirmek'], answer: 0 }
	],
	uygulama: [
		{ question: 'Kur’an üzerinde kural ararken neye bakılır?', choices: ['Harf gruplarına ve işaretlere', 'Yalnız kelime uzunluğuna'], answer: 0 },
		{ question: 'Öğrenilen okuyuş nasıl kontrol edilir?', choices: ['Dinleyip öğreticiye okuyarak', 'Sadece kural adını ezberleyerek'], answer: 0 },
		{ question: 'Bir kuralı ayette bulduktan sonra ne yapılır?', choices: ['Uygulayarak okuyup geri bildirim almak', 'Örneği görmezden gelmek'], answer: 0 }
	]
};

export const relatedRuleIds: Record<string, string[]> = {
	'baslangic': [],
	'sakin-nun': ['ikhfa-haqiqi-noon', 'ikhfa-haqiqi-tanween', 'iqlab-noon', 'iqlab-tanween', 'izhar-halqi-noon', 'izhar-halqi-tanween', 'idgham-bi-ghunnah-noon', 'idgham-bi-ghunnah-tanween', 'idgham-bila-ghunnah-noon', 'idgham-bila-ghunnah-tanween'],
	'ihfa': ['ikhfa-haqiqi-noon', 'ikhfa-haqiqi-tanween'],
	'iklab': ['iqlab-noon', 'iqlab-tanween'],
	'izhar': ['izhar-halqi-noon', 'izhar-halqi-tanween'],
	'idgam': ['idgham-bi-ghunnah-noon', 'idgham-bi-ghunnah-tanween', 'idgham-bila-ghunnah-noon', 'idgham-bila-ghunnah-tanween', 'idgham-kamil-noon', 'idgham-kamil-tanween', 'mutamathilain-idgham-kamil'],
	'med': ['madd-tabee-kalimi', 'madd-badal', 'madd-munfasil', 'madd-muttasil', 'madd-silah-sughra', 'madd-iwad'],
	'sakin-mim': ['izhar-shafawi-meem', 'ikhfa-shafawi-meem', 'idgham-mithlayn-meem', 'meem-mushaddadah'],
	'kalkale': ['qalqalah-sughra', 'qalqalah-kubra', 'qalqalah-mutatarrifa'],
	'uygulama': []
};
