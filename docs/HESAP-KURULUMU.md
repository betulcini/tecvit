# Hesap ve cihazlar arası ilerleme eşitleme

Uygulama hesapsız da çalışır; ilerleme varsayılan olarak cihazdaki tarayıcıda saklanır. Hesap eşitlemesini açmak için:

1. Supabase projesi oluştur ve **SQL Editor** içinde [`supabase/schema.sql`](../supabase/schema.sql) dosyasını çalıştır.
2. Projenin URL ve anon/publishable anahtarını yerel `.env` dosyasına ekle:

   ```env
   VITE_SUPABASE_URL=https://<project-id>.supabase.co
   VITE_SUPABASE_ANON_KEY=<public-anon-key>
   ```

3. Aynı değişkenleri yayın ortamının gizli ortam değişkenlerine ekle. Servis rolü anahtarını istemciye koyma.
4. Uygulamada hesap oluştur veya giriş yap. Yerel ders ve tecvid modülü ilerlemesi açılışta hesapla birleştirilir; sonraki değişiklikler kısa bir gecikmeyle eşitlenir.

`progress` tablosundaki Row Level Security politikaları her kullanıcının yalnızca kendi satırına erişmesine izin verir. İlerleme JSON verisi ders adımlarını, çalışma günlerini ve tecvid modüllerinin tekrar tarihlerini içerir. Ses kayıtları, ad ve dil/tema tercihleri bu tabloya gönderilmez.

Çevrim dışı yapılan değişiklikler cihazda kalır ve sonraki başarılı bağlantıda eşitlenir. Farklı cihazlarda eşzamanlı yapılan değişiklikler bir sonraki eşitlemede birleştirilir; adım zamanları ve sınav puanları korunur.
