# Skillcase Backend

Skillcase icin en pratik backend mimarisi:

- `Supabase Auth` -> kullanici girisi ve oturum
- `Supabase Postgres` -> kullanici profili, oturum gecmisi, vaka icerikleri
- `Supabase Storage` -> medya ve ek dosyalar
- `Supabase Edge Functions` -> YZ cagrilari, gizli anahtarlar, guvenli is kurallari

Bu secim, deploy tarafini basit tutar:

1. Supabase project ac
2. `schema.sql` veya migration dosyalarini uygula
3. Edge Function'lari deploy et
4. Mobil uygulamaya sadece `EXPO_PUBLIC_SUPABASE_URL` ve `EXPO_PUBLIC_SUPABASE_ANON_KEY` ver

## Neden Ayrica Node Backend Acmadik?

Bu urun ilk asamada:

- mobile-first
- auth agirlikli
- veri odakli
- YZ cagrilari az sayida ama guvenli olmasi gereken

bir yapida.

Bu nedenle ilk asamada ayri bir `Express`, `NestJS` veya `Fastify` servisi yerine
Supabase uzerinden ilerlemek daha hizli, daha az operasyonel yuk ve daha kolay deploy saglar.

Ayri backend ihtiyaci daha sonra su durumlarda dogabilir:

- cok yogun AI queue sistemi
- kurum bazli ozel mantiklar
- gelismis analytics pipelines
- background jobs / batch processing yukunun artmasi

## Klasorler

- `schema.sql`: ilk veritabani yapisi
- `seed.sql`: ilk yayin icin ornek vaka katalogu
- `scenarios`: stabil metadata
- `scenario_versions`: versiyonlu vaka JSON icerigi
- `published_scenarios`: mobil katalogun okudugu yayin view'i
- `functions/ai-feedback`: YZ proxy ve feedback endpoint'i
- `functions/session-sync`: mobil oturum verisini guvenli sekilde kaydetme endpoint'i

## Ilk Kurulum

1. Supabase hesabinda yeni proje ac.
2. `schema.sql` icerigini SQL editor'de calistir.
3. Ardindan `seed.sql` ile ornek vaka katalogunu yukle.
4. `functions` klasorundeki endpoint'leri deploy et.
5. Mobil proje kokune `.env` dosyasi ekle:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

6. Eger Edge Function icinde OpenAI kullanacaksan Supabase project secrets tarafina ekle:

```env
OPENAI_API_KEY=your-openai-key
```

## Vaka Icerigi Akisi

Uygulama simdi iki modda calisir:

- `Supabase aktifse`: `public.published_scenarios` view'inden yayinlanmis katalogu ceker
- `Supabase yoksa`: mobil uygulama icindeki fallback vaka katalogunu kullanir

Bu sayede gelistirme hizli kalir, ama canliya geciste icerik paneli veya SQL seed ile
vaka yonetimi backend tarafina tasinabilir.

## Admin Yayin Akisi

Admin vaka yonetimi iki katmanli tasarlandi:

- `Yerel taslak akisi`: mobil icindeki editor ile taslak olusturulur, gozden gecirilir ve gerekirse yerel katalogda test yayina alinir
- `Supabase yayini`: taslak son kontrolden sonra `public.scenarios` tablosuna metadata olarak yazilir, `public.scenario_versions` icinde yeni bir versiyon olusur ve `current_version_id` guncellenerek canli kataloga alinir

Bu akis sayesinde editor ekipleri backend'e baglanmadan once taslagi cihaz icinde olgunlastirabilir.

Supabase uzerinden yayin yapabilmek icin ilgili kullanicinin `public.profiles.role` degeri `admin` olmalidir.
RLS politikalar bunun disindaki kullanicilarin vaka ekleme, guncelleme veya silme islemlerini engeller.

## Oturum Kaydi Akisi

- Mobil uygulama oturum bitince `functions/session-sync` endpoint'ine gider.
- Bu endpoint `scenario_attempts` tablosuna oturum ozetini yazar.
- Secim ve acik yazi adimlari `attempt_steps` tablosuna ayrica kaydedilir.
- Boylece profil ekrani, ilerleme trendi ve eski denemelerin oynandigi vaka versiyonu birlikte korunur.

## Deploy Notu

Deploy tarafi bilincli olarak basit tutuldu:

- Database + Auth + Storage + Functions ayni platformda
- Ayrica container, VPS veya ayri API sunucusu zorunlu degil
- Ilk beta ve MVP icin yeterince hizli
