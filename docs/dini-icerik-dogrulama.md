# Ödül metinleri (meal ve hadis) ve Tilavet Hatırası: kaynak ve doğrulama notu

Bu belge, hocanın gözden geçirmesi için hazırlanmıştır. Uygulamadaki hiçbir meal veya hadis metni ezberden yazılmadı; kaynak veriden alındı. Tek istisna aşağıda belirtilen Türkçe hadis ifadesidir.

## Meal

| Dil | Kaynak | Not |
| --- | --- | --- |
| Türkçe | Diyanet İşleri Başkanlığı meali, Tanzil.net üzerinden (`quran-json` paketi) | Metin olduğu gibi gösterilir, değiştirilmez |
| İngilizce | Saheeh International, Tanzil.net üzerinden | Metin olduğu gibi gösterilir |
| Arapça arayüz | Sadece ayetin kendisi (KFGQPC) | Meal gösterilmez |

Tanzil çevirileri, değiştirilmeden ve kaynak belirtilerek kullanılabilir. Bu yüzden kartlarda kaynak yazılıdır ve metin üzerinde oynama yapılmaz. Meal metinleri `src/lib/data/meal.json` içindedir ve `tools/build-reward.ts` ile yeniden üretilir.

Hangi ayetlerin gösterildiği: İhlas 112:1–4; Amenerrasulü için 2:286 ve 2:285 (`src/lib/data/reward.ts` içindeki `MEAL_ORDER`).

## Hadis

Arapça ve İngilizce metinler `fawazahmed0/hadith-api` veri setinden alındı (`src/lib/data/hadith.json`).

| Kayıt | Kaynak | Arapça (kısa) | Türkçe arayüzde |
| --- | --- | --- | --- |
| Genel (tüm dersler) | Sahîh-i Müslim, hadis no 798 (Salâtü’l-Müsâfirîn) | الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ | Gösterilir |
| İhlas | Sahîh-i Buhârî, hadis no 5013 | وَالَّذِي نَفْسِي بِيَدِهِ إِنَّهَا لَتَعْدِلُ ثُلُثَ الْقُرْآنِ | **Gösterilmez** (Türkçe karşılık yok) |
| Amenerrasulü | Sahîh-i Buhârî, hadis no 5009 | مَنْ قَرَأَ بِالآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ فِي لَيْلَةٍ كَفَتَاهُ | **Gösterilmez** (Türkçe karşılık yok) |

### Hocanın karar vermesi gerekenler

1. **Genel hadisin Türkçesi.** Uygulamada şu ifade kullanılıyor ve **proje sahibinin verdiği ifadedir**, bir kaynaktan alınmamıştır:
   > Kur’an’ı güzel okuyan kimse, vahiy getiren şerefli meleklerle beraberdir.

   Arapçadaki “el-mâhir” (Kur’an’da mahir olan) ve “es-seferetü’l-kirâmi’l-berara” ifadeleriyle uyumunu hoca kontrol etmeli. İstenirse onaylı bir kaynaktan (ör. Diyanet’in hadis çevirileri) başka bir çeviri `src/lib/data/reward.ts` içindeki `HADITH_TR` alanına yazılabilir.
2. **Derse özel iki hadisin Türkçesi.** Onaylı bir Türkçe karşılık eklenene kadar Türkçe arayüzde gösterilmiyor (İngilizce ve Arapçada gösteriliyor). Eklemek için `HADITH_TR` içine `ihlas-sulus` ve `bakara-son` anahtarlarıyla yazmak yeterli.
3. Hadisin yalnızca **ilk cümlesi/ilgili bölümü** gösteriliyor; hadis tam metni değil. Bu uygun mu, hoca karar versin.

## Tilavet Hatırası kartı

- Adı bilerek **“icazet” değildir**. İcazet, ehil bir hocanın verdiği bir yetkidir; otomatik üretilen bir kart bu adı taşımamalıdır.
- Kart “hatasız okudu” demez. Uygulama okuma doğruluğunu ölçemez (doküman gereği değerlendirme öğretmene aittir). Kartta yalnızca “… çalışmasını tamamladı” yazar.
- Kartın altındaki Arapça ifade “تقبل الله” (Allah kabul etsin).
- Kart, dersin dört adımı (dinle, eşlik et, tek başına kayıt, değerlendirme) tamamlanınca açılır.
- Kart tarayıcıda çizilir; ad ve görüntü sunucuya gönderilmez.
