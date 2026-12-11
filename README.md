# Takipli Tilavet ve Renk Kodlu Tecvit Eğitimi

Lise öğrencileri için, akıllı tahta ve telefonda çalışan, kurulumsuz bir web uygulaması.
SvelteKit 3 + TypeScript, tamamen statik çıktı (sunucu gerekmez), PWA (çevrim dışı çalışır).

İlk içerik: **İhlas Suresi** ve **Amenerrasulü (Bakara 285–286)**.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme: http://localhost:5173
npm run check      # tip kontrolü
npm run build      # çıktı: build/
npm run preview    # build'i yerelde dene
```

Node **22.17 veya üstü** gerekir (SvelteKit 3).

## Özellikler (v3)

- **Arapça arayüz** (üstte AR): sağdan sola düzen, Arapça yazı tipleri. Metinler `src/lib/i18n/` altında: `tr.ts` kaynak dildir, `en.ts` ve `ar.ts` aynı anahtarları içermek zorundadır.
- **Ödül**: bir adım ilk kez tamamlanınca okuduğun ayetin meali veya bir hadis-i şerif açılır; dersin sonunda tümü listelenir. Kaynaklar ve hocanın karar vermesi gerekenler: [docs/dini-icerik-dogrulama.md](docs/dini-icerik-dogrulama.md).
- **Tilavet Hatırası**: dört adım bitince paylaşılabilir/indirilebilir bir kart (ebru zeminli, hat yazılı başlık, ad ve tarih). “İcazet” veya “hatasız okuma” belgesi değildir.

## Özellikler (v2)

- **Tecvit modülleri** (`/tecvid`): aranabilir ve konuya göre filtrelenebilir dersler, sure içi örneklere bağlantı, kısa sınavlar ve aralıklı tekrar.
- **Hesap senkronu**: oturum açıldığında ders ve modül ilerlemesi Supabase üzerinden cihazlar arasında eşitlenir. Veritabanı kurulumu: [docs/HESAP-KURULUMU.md](docs/HESAP-KURULUMU.md).

- **Türkçe / İngilizce** arayüz (üstteki TR/EN/AR). Metinler `src/lib/i18n/tr.ts` ve `en.ts` içindedir; yeni metin eklerken iki dosyaya da ekle (tip denetimi eksik anahtarı yakalar). Arapça metin ve zamanlama aracı sayfası (`/zamanlama`) Türkçe kalır.
- **Çalışma serisi**: bir günün sayılması için bir dersi/ayeti baştan sona dinlemek, bir değerlendirmeyi bitirmek veya bir kayıt yapmak yeterli. Dün çalıştıysan seri bugün bitene kadar yaşar.
- **İlerleme** (`/ilerleme`): seri, en uzun seri, son 12 haftalık takvim, ders başına adımlar.
- **Profil** (`/profil`): görünen ad, dil, tema, yazı boyutu, verileri indirme/silme.
- **Giriş/kayıt** (`/giris`) ve cihazlar arası senkron: Supabase ile, isteğe bağlı. Kurulum: [docs/HESAP-KURULUMU.md](docs/HESAP-KURULUMU.md). Kurulmazsa her şey misafir modunda cihazda çalışır.

## Ses dosyaları ve zamanlama (en önemli adım)

Uygulama ses dosyası yokken **demo modunda** çalışır: kelime akışı simüle edilir, gerçek tilavetle eşleşmez.

1. MP3'leri `static/audio/` içine koy: `ihlas.mp3`, `amenerrasulu.mp3`.
2. `npm run dev` ile aç, **/zamanlama** sayfasına git. Dersi ve MP3'ü seç, kâri okurken her kelime başlarken **Boşluk** tuşuna bas, sonunda **Enter**.
3. İndirdiğin `<ders>.json` dosyasını `static/timings/` içine koy.
4. Derste **Dinle ve takip et** ile kontrol et. Zamanlamaları bir tecvit uzmanı gözden geçirmeli.

Çevrim dışı kullanım: derste "Sesi çevrim dışı için indir" düğmesi sesi cihaza kaydeder.

## Yayınlama

Statik çıktı olduğu için her yerde çalışır.

- **Cloudflare Pages**: Build command `npm run build`, output directory `build`.
- **GitHub Pages** (alt yolda yayınlanırsa): `BASE_PATH=/repo-adi npm run build`, `build/` klasörünü yayınla.
- **Vercel / Netlify**: build `npm run build`, çıktı `build`.

Mikrofon kaydı için sitenin **https** üzerinden açılması gerekir (yerelde `localhost` yeterli).
Veritabanı gerekmez: kayıtlar, notlar ve ilerleme kullanıcının cihazında saklanır. Hesap/senkron istiyorsan Supabase kur ve ortam değişkenlerini yayın platformuna da ekle (bkz. docs/HESAP-KURULUMU.md).

## Dosya yapısı

```
src/lib/data/lessons/*.json   ders verisi (kelime > renkli harf grupları)
src/lib/data/rules.ts         renk/çizgi biçimi ve kural anahtarları
src/lib/i18n/                 tr.ts, en.ts, ar.ts (tüm arayüz ve kural metinleri)
src/lib/data/reward.ts        ödül kartları; meal.json ve hadith.json kaynak veriden üretilir
src/lib/keepsake.ts           Tilavet Hatırası kartı (canvas)
src/lib/streak.ts             seri hesabı ve ilerleme birleştirme (saf fonksiyonlar)
src/lib/auth.svelte.ts, sync.svelte.ts, supabase.ts   hesap ve senkron
supabase/schema.sql           veritabanı şeması (RLS dahil)
src/lib/player.svelte.ts      ses + kelime vurgulama motoru
src/lib/components/           Stage (metin), PlayerBar, Quiz, RecorderPanel ...
src/routes/                   / , /ders/[slug], /ilerleme, /profil, /giris, /gizlilik, /hatira/[slug], /kayitlarim, /zamanlama
static/audio, static/timings  MP3 ve zamanlama JSON'ları
tools/                        ders verisi üreten araç (yeni sure eklemek için)
docs/dogrulama-raporu.md      hocanın kontrolü için kural listesi
```

## Yeni sure/dua eklemek

`tools/build-lessons.ts` içindeki `LESSONS` listesine sure ve ayet aralığını ekle, sonra:

```bash
cd tools && npm install && npx tsx build-lessons.ts
```

Meal ve hadis verisini (internet gerekir) yenilemek için: `npx tsx build-reward.ts`.

Araç metni ve tecvit işaretlerini kaynak veri setlerinden üretir. Derse `src/lib/lessons.ts` içinde ekle (import + liste). `docs/dogrulama-raporu.md` yeniden oluşur.

## Doğruluk ve kaynaklar

- **Ayet metni**: King Fahd Glorious Qur’an Printing Complex (KFGQPC) Uthmanic Hafs 3.0, `@quran.ws/text` paketi üzerinden. Altı ayet, bağımsız ikinci bir kaynakla (QuranEnc / `quran-json`) harf ve hareke düzeyinde karşılaştırıldı; fark yalnızca aynı açık tenvin işaretinin farklı kodlanmasıydı.
- **Yazı tipi**: KFGQPC Uthmanic Hafs (`src/lib/assets/fonts`). Lisansı kullanma, kopyalama ve dağıtmaya izin verir; **değiştirmeyi ve satmayı yasaklar**. Dosya olduğu gibi kullanılmalıdır.
- **Tecvit işaretleri**: `@quran.ws/tajwid-rules` açık kaynak kural veritabanından otomatik üretilmiştir (CC BY 4.0). Bu otomatik üretim bir **taslaktır**: `docs/dogrulama-raporu.md` bir tecvit hocası tarafından kontrol edilmeden öğrencilere sunulmamalıdır.
- **Tek cümlelik kural açıklamaları** (`rules.ts`) ve değerlendirme soruları da hoca kontrolünden geçmelidir. Med miktarı (munfasıl/muttasıl) bilerek kâriye ve hocaya bırakılmıştır.
- Yapay zekâ ile üretilmiş tilavet **kullanılmaz**.

## Tasarım

Zemin `#FAF8F5`, ana renk `#84A98C`. Başlıklar Newsreader, arayüz Inter. Tecvit renkleri krem zeminde okunabilir koyu tonlardır ve renk körlüğü için her renge ayrıca bir çizgi biçimi eşlik eder (lejantta görünür). Sağ üstteki ay simgesi akıllı tahta için yüksek kontrast temayı açar, A− / A+ Arapça yazıyı büyütüp küçültür.

## Kapsam dışı / sonraki adımlar

- Öğretmen paneli (öğrenci kayıtlarını hocanın görmesi) henüz yok.
- Otomatik ses tanıma yok (doküman gereği öğretmen değerlendirir).
- Vakıf (durak) işaretleri metinde görünür, ancak “nerede durmak uygundur” soruları henüz yok; uzman onayıyla eklenmeli.
- Namaz sureleri/duaları, Mülk ve Nebe için ders verisi aynı araçla üretilebilir.
