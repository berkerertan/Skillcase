# Skillcase - Ajan Baglami

## Proje
Skillcase, coklu meslek alanina hitap eden ve YZ ile desteklenen mobil bir profesyonel simulasyon uygulamasidir.

Urun, MedCase benzeri vaka simulasyon mantigindan ilham alir ancak saglik alaniyla sinirli degildir. Tek bir ortak senaryo motoru uzerinden birden fazla profesyonel alani desteklemelidir.

## Teknoloji Yigini
- Mobile app: React Native + Expo
- Language: TypeScript
- Routing: expo-router
- Backend: Supabase
- Database: PostgreSQL
- Auth: Supabase Auth
- Storage: Supabase Storage
- AI: Supabase Edge Functions or backend-mediated AI service only

## Temel Akis
`profession selection -> case list -> case start -> decisions -> AI-assisted open responses -> score -> feedback -> progress`

## Varsayilan Uzmanlik Alanlari
- saglik
- hukuk
- satis
- insan kaynaklari
- proje/operasyon

MVP coklu alan mimarisiyle cikmali, ancak ilk asamada yalnizca 2 alan derin icerikle baslamalidir.

## Keskin Kurallar
- Her meslek icin ayri uygulama degil, tek uygulama icinde coklu alan kurgula.
- Senaryo motoru tum mesleklerde ortak kalmali.
- Senaryo icerigini uygulama akisina gommemeli.
- Senaryo icerigini JSON ve/veya veritabani kayitlari olarak yapilandirilmis sekilde tut.
- Mobil uygulama bir YZ saglayicisina dogrudan baglanmamali.
- Gizli prompt veya API anahtarlari mobil uygulama icine konmamali.
- YZ ana karar verici degil, destek katmani olmali.
- MVP backend tercihi Supabase + Edge Functions olmali; ayri backend servisi ancak net ihtiyac dogarsa eklenmeli.
- Deterministik kurallar temel senaryo akisina ve puanlamaya yon vermeli.
- YZ karakter yanitlari uretebilir, acik yanitlari analiz edebilir ve final geri bildirimini kisisellestirebilir.
- Arayuz profesyonel, sakin, hizli, okunabilir ve guven veren bir his tasimali.
- Vaka dili yuzeysel olmamali; alaninda profesyonel bir kullaniciya hitap edecek kadar mesleki ve dusundurucu yazilmali.
- Her vaka belirsizlik, paydas gerilimi, zaman baskisi veya ikinci derece sonuc gibi en az bir derinlik katmani icermeli.
- Secenekler asiri bariz dogru-yanlis hissi vermemeli; zayif secenekler bile ilk bakista makul gorunmelidir.

## MVP Varsayimlari
- Onboarding, auth, uzmanlik secimi, vaka listesi, simulasyon akisi, puanlama, geri bildirim ve gelisim takibini dahil et.
- Ilk surumde admin panel, kurumsal panel, multiplayer, sertifika ve gelismis abonelik kisimlarini dahil etme.
- Eski denemelerin oynandigi surume bagli kalmasi icin versiyonlu senaryo yapisi kullan.

## Gelistirme Notlari
- Senaryo, puanlama, geri bildirim ve gelisim modelleri icin acik TypeScript tipleri tercih et.
- Alana ozel kurallari, genel senaryo motoru mantigindan ayri tut.
- Yeni uzmanlik alani destegini yeniden yazimla degil, icerik ve konfigurasyon genislemesiyle ekle.
- Buyuk implementasyonlardan once tam urun ve mimari plani icin `PLAN.md` dosyasini oku.
- Kisa vadede oncelik: haftalik hedef, favoriler, tamamlanan vakalar, ogrenme yolu ve Supabase oturum senkronu.
- Editoryel akis varsayimi: admin tarafinda `taslak -> yayina hazir -> yerelde yayinlandi -> canli` durumlari korunmali.
- Supabase'e vaka yazma islemleri yalnizca admin rolune sahip kullanicilar icin dusunulmeli.
- Canli katalog okuma katmani `published_scenarios` view uzerinden ilerlemeli.
- Oturum kayitlari `scenario_attempts` ve `attempt_steps` tablolarina versiyon bagli sekilde yazilmali.
- Vaka yayin mantigi `scenarios.current_version_id` uzerinden calismali.
