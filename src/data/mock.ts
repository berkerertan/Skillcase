export type Profession = {
  slug: string;
  title: string;
  subtitle: string;
  cases: number;
  focus: string;
  durum: string;
  hedef: string;
  yetkinlikler: string[];
};

export type DecisionOption = {
  id: string;
  label: string;
  outcome: string;
  puanEtkisi: string;
  score: number;
};

export type SimulationStep = {
  id: string;
  title: string;
  prompt: string;
  type: "choice" | "open";
  helper: string;
  options?: DecisionOption[];
  placeholder?: string;
  responseHint: string;
};

export type FeaturedCase = {
  id: string;
  slug: string;
  profession: string;
  professionSlug: string;
  title: string;
  summary: string;
  duration: string;
  difficulty: string;
  format: string;
  hedef: string;
  surprise: string;
  kazanimlar: string[];
  briefing: string;
  ilkAdimlar: string[];
  degerlendirmeBasliklari: string[];
  sessionSteps: SimulationStep[];
  finalCoaching: string;
};

export const professions: Profession[] = [
  {
    slug: "healthcare",
    title: "Sağlık",
    subtitle: "Akut kötüleşme, ekip içi koordinasyon ve klinik belirsizlik altında karar.",
    cases: 12,
    focus: "klinik muhakeme",
    durum: "Yayına hazır",
    hedef: "Kritik tabloları erken tanımak, doğru eskalasyon eşiğini kurmak ve iletişimi korumak.",
    yetkinlikler: ["triyaj", "eskalasyon", "hasta ve ekip iletişimi"],
  },
  {
    slug: "legal",
    title: "Hukuk",
    subtitle: "Usul riski, strateji revizyonu ve müvekkil beklentisinin aynı anda yönetildiği senaryolar.",
    cases: 9,
    focus: "risk çerçevesi",
    durum: "İçerik gelişiyor",
    hedef: "Delil, itibar ve süreç riski arasındaki ilişkiyi soğukkanlı biçimde yönetmek.",
    yetkinlikler: ["vaka analizi", "müvekkil yönetimi", "delil stratejisi"],
  },
  {
    slug: "sales",
    title: "Satış",
    subtitle: "Komite satışları, satın alma blokajı ve çok paydaşlı güven yönetimi.",
    cases: 11,
    focus: "ticari muhakeme",
    durum: "Yayına hazır",
    hedef: "Ticari ilerleme baskısı ile ilişki kalitesini aynı anda korumak.",
    yetkinlikler: ["keşif", "itiraz yönetimi", "paydaş analizi"],
  },
  {
    slug: "hr",
    title: "İnsan Kaynakları",
    subtitle: "Hassas aday görüşmeleri, teklif dengesi ve kültürel risk okuması.",
    cases: 8,
    focus: "insan odaklı kararlar",
    durum: "Yakında",
    hedef: "İnsan kararlarını adil, kayıt altına alınabilir ve uzun vadeli etkileri gözeten biçimde vermek.",
    yetkinlikler: ["görüşme", "seçim", "insan riski analizi"],
  },
  {
    slug: "operations",
    title: "Proje ve Operasyon",
    subtitle: "Teslimat sapması, kapsam gerilimi ve paydaş güveni altında icra liderliği.",
    cases: 10,
    focus: "baskı altında icra",
    durum: "Yakında",
    hedef: "Karmaşık icra sorunlarını görünür kılmak ve uygulanabilir toparlanma planına çevirmek.",
    yetkinlikler: ["planlama", "paydaş yönetimi", "kurtarma aksiyonu"],
  },
];

export const featuredCases: FeaturedCase[] = [
  {
    id: "case-01",
    slug: "gece-nobetinde-kotulesme",
    profession: "Sağlık",
    professionSlug: "healthcare",
    title: "Gece nöbetinde sessiz kötüleşme",
    summary:
      "Serviste stabil kabul edilen hasta, dağınık sinyallerle kötüleşmeye başlıyor. Klinik önceliklendirme, eskalasyon eşiği ve hasta yakını iletişimi aynı anda sınanıyor.",
    duration: "12 dk",
    difficulty: "İleri",
    format: "Hibrit",
    hedef: "Belirsiz ama ilerleyici kötüleşmeyi gecikmeden tanımak ve savunulabilir bir ilk yaklaşım kurmak.",
    surprise:
      "Laboratuvar sonucu gecikiyor; bu sırada hasta yakını daha önce iletilmemiş bir ilaç öyküsünü paylaşıyor ve tabloyu farklı bir yöne çekiyor.",
    kazanimlar: ["klinik önceliklendirme", "erken eskalasyon", "stres altında iletişim"],
    briefing:
      "Gece vardiyasında ekip çekirdeği dar, kıdemli destek başka bir acil olaya dağılmış durumda. Hastanın vital bulguları henüz dramatik görünmüyor ancak trendler, tek başına bir parametreye bakıldığında yakalanamayacak türden bir bozulmaya işaret ediyor. İlk dakikalardaki yaklaşımın hem klinik yönü hem de ekibin dikkatini nereye topladığını belirleyecek.",
    ilkAdimlar: [
      "kötüleşmenin klinik örüntüsünü yeniden çerçevele",
      "geri dönüşü olmayan riski olan başlıkları erken dışlamaya çalış",
      "ekip kapasitesini tüketmeden doğru eskalasyon seviyesini kur",
    ],
    degerlendirmeBasliklari: ["klinik muhakeme", "risk farkındalığı", "iletişim netliği"],
    sessionSteps: [
      {
        id: "s1",
        title: "İlk klinik çerçeve",
        prompt:
          "Hasta taşikardik, solunumu yüzeyelleşiyor ve görünür anksiyetesi artıyor. Henüz dramatik bir çöküş yokken ilk çerçeveni nasıl kurarsın?",
        type: "choice",
        helper:
          "İlk hamlen tanı koymaktan çok, yanlış güven duygusunu kırıp tabloyu yeniden sınıflandırmaya hizmet etmeli.",
        options: [
          {
            id: "rapid-reframe",
            label:
              "Yeniden ABC yaklaşımıyla tabloyu çerçeveler, vital trendi, bilinç durumunu ve perfüzyon bulgularını birlikte değerlendiririm.",
            outcome:
              "Sorunu tek veri noktasına indirgemeden ilerlersin; erken bozulma sinyalini ekip için görünür kılarsın.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "symptom-comfort",
            label:
              "Önce hastanın anksiyetesini yatıştırmaya odaklanır, belirginleşen yeni bulgu çıkarsa o zaman tabloyu genişletirim.",
            outcome:
              "Rahatlatıcı görünse de klinik çerçeveyi geç kurduğun için zaman penceresi daralabilir.",
            puanEtkisi: "orta-altı",
            score: 2,
          },
          {
            id: "wait-objective",
            label:
              "Daha objektif olmak için laboratuvar ve görüntüleme sonucu gelene kadar mevcut izlem planını korurum.",
            outcome:
              "Veri beklemek savunulabilir görünür; ancak ilerleyici kötüleşmede eylemsizlik fiilen bir karar haline gelir.",
            puanEtkisi: "düşük",
            score: 1,
          },
        ],
        responseHint: "Erken yeniden sınıflandırma becerisi ve bozulma sezgisi ölçülür.",
      },
      {
        id: "s2",
        title: "Eskalasyon dili",
        prompt:
          "Üst desteği çağırman gerekip gerekmediği gri alanda. Kıdemliye yapacağın bildirimi nasıl kurarsın?",
        type: "open",
        helper:
          "Salt ‘hasta kötü’ demek yerine; risk hipotezini, zaman baskısını ve neden şimdi destek istediğini görünür kıl.",
        placeholder:
          "Örnek: Son 15 dakikadaki klinik değişimi şu çerçevede görüyorum; en çok şu riskten endişeliyim ve bu nedenle şu süre içinde değerlendirme desteği istiyorum...",
        responseHint: "Durum özeti, gerekçelendirme ve eskalasyon eşiği birlikte değerlendirilir.",
      },
      {
        id: "s3",
        title: "Yakın bilgilendirmesi",
        prompt:
          "Hasta yakını, tablo daha önce ‘stabil’ denirken neden şimdi ekibin telaşlandığını soruyor. Nasıl bir açıklama yaparsın?",
        type: "choice",
        helper:
          "Fazla güven verme ile gereksiz alarm yaratma arasında dengeli, profesyonel ve sorumluluk alan bir ton kur.",
        options: [
          {
            id: "transparent-structured",
            label:
              "Durumun değiştiğini, ek değerlendirme başlattığını ve şu an en önemli önceliğin güvenli şekilde tabloyu netleştirmek olduğunu açıklarım.",
            outcome: "Şeffaflık, sakinlik ve profesyonel sahiplenme aynı anda korunur.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "over-reassure",
            label:
              "Panik yapmaması gerektiğini, bunların rutin kontroller olduğunu söyleyerek ayrıntıya girmeden sakinleştirmeye çalışırım.",
            outcome: "Kısa süreli rahatlatıcı görünür ama sonradan güven aşınması yaratabilir.",
            puanEtkisi: "orta",
            score: 2,
          },
          {
            id: "technical-distance",
            label:
              "Sadece parametre değişikliklerinden söz eder, anlaşılması zor teknik açıklamalarla konuşmayı kısa tutarım.",
            outcome: "Teknik olarak doğru parçalar içerir ama ilişki ve güven yönetimi zayıflar.",
            puanEtkisi: "orta-altı",
            score: 3,
          },
        ],
        responseHint: "Belirsizlik iletişimi ve profesyonel ton değerlendirilir.",
      },
    ],
    finalCoaching:
      "Bu vakada güçlü performans, dramatik çöküşü beklemeden bozulmanın örüntüsünü tanıyabilmekten gelir. Erken yeniden çerçeveleme, savunulabilir eskalasyon dili ve şeffaf yakın iletişimi birlikte kurmak belirleyicidir.",
  },
  {
    id: "case-02",
    slug: "gec-aciklanan-delil",
    profession: "Hukuk",
    professionSlug: "legal",
    title: "Geç açıklanan delilin stratejiyi kırması",
    summary:
      "Dosya stratejisi neredeyse sabitlenmişken yeni bir delil ortaya çıkıyor. Delilin maddi etkisi kadar usul, itibar ve müvekkil yönetimi riski de hızla büyüyor.",
    duration: "10 dk",
    difficulty: "Orta",
    format: "Karar ağacı + açık yanıt",
    hedef: "Yeni delili salt içerik olarak değil, dava mimarisi ve müvekkil ilişkisi üzerindeki etkisiyle birlikte yönetmek.",
    surprise:
      "Karşı taraf, delilin kamuya sızması halinde müvekkilin ticari itibarının ayrıca zarar görebileceğini ima eden bir yan ileti gönderiyor.",
    kazanimlar: ["usul riski okuması", "strateji revizyonu", "müvekkil güveni"],
    briefing:
      "Müvekkile mevcut pozisyon çizgisi açık biçimde anlatılmış durumda. Yeni delil, yalnızca hukuki argümanı değil; dosyanın anlatı bütünlüğünü, müvekkile daha önce verilen güvenin kalitesini ve karşı tarafın baskı araçlarını da etkiliyor. Erken reaksiyonun tonu, müvekkilin gözünde kontrol kaybı yaşanıp yaşanmayacağını belirleyebilir.",
    ilkAdimlar: [
      "delilin maddi ve usul etkisini ayrı ayrı tart",
      "müvekkile neyin net, neyin henüz hipotez olduğunu ayır",
      "karşı tarafın baskı alanını stratejik avantaja çevirecek çerçeveyi kur",
    ],
    degerlendirmeBasliklari: ["stratejik muhakeme", "delil değerlendirme", "müvekkil yönetimi"],
    sessionSteps: [
      {
        id: "l1",
        title: "İlk sınıflandırma",
        prompt: "Yeni delilin dosya üzerindeki ilk etkisini hangi çerçevede sınıflandırırsın?",
        type: "choice",
        helper:
          "Bu aşamada mesele delilin ‘iyi’ ya da ‘kötü’ olması değil; hangi yapı taşlarını oynattığını erken doğru tespit etmektir.",
        options: [
          {
            id: "material-procedural",
            label:
              "Delili hem maddi içerik hem de usul dinamiği bakımından sınıflandırır; savunma çizgisinde hangi taşları oynattığını netleştiririm.",
            outcome: "Dosyayı sadece belge bazında değil, mimari bazda yeniden okumaya başlarsın.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "narrow-content",
            label:
              "Belgenin içeriğine odaklanır, önce belgeyi teknik olarak çözüp stratejiyi sonra tekrar değerlendiririm.",
            outcome: "Titiz görünür ancak stratejik zaman kaybı yaratabilir.",
            puanEtkisi: "orta",
            score: 3,
          },
          {
            id: "defer-impact",
            label:
              "Delilin gerçek etkisini abartmamak için mevcut çizgiyi korur, yalnızca karşı tarafın bunu nasıl kullanacağını gözlemlerim.",
            outcome: "Aşırı reaksiyondan kaçınırsın; fakat gecikmeli yeniden konumlanma maliyet doğurabilir.",
            puanEtkisi: "orta-altı",
            score: 2,
          },
        ],
        responseHint: "Stratejik yeniden sınıflandırma kabiliyeti ölçülür.",
      },
      {
        id: "l2",
        title: "Müvekkile ilk temas",
        prompt:
          "Müvekkile göndereceğin ilk kısa bilgilendirmede hem kontrol hissini koruyup hem de fazla kesin konuşmaktan nasıl kaçınırsın?",
        type: "open",
        helper:
          "Mesaj, yeni gelişmeyi saklamamalı; ama doğrulanmamış sonuçları da sanki kesinleşmiş gibi sunmamalı.",
        placeholder:
          "Örnek: Yeni gelişmenin dosya üzerindeki olası etkisini şu üç başlıkta görüyorum; şu an net olanla analiz aşamasında olan kısmı ayrı iletiyorum...",
        responseHint: "Müvekkil güveni, ihtiyatlı dil ve stratejik netlik birlikte değerlendirilir.",
      },
    ],
    finalCoaching:
      "Bu vakada güçlü hukuk performansı, yeni delili sadece belge olarak okumamakla başlar. Asıl fark yaratan; usul, anlatı bütünlüğü ve müvekkil güvenini aynı anda yöneten bir çerçeve kurabilmektir.",
  },
  {
    id: "case-03",
    slug: "satin-alma-duraksamasi",
    profession: "Satış",
    professionSlug: "sales",
    title: "Satın alma komitesinde görünmeyen blokaj",
    summary:
      "İyi ilerleyen kurumsal satış süreci, hukuk incelemesi bahanesiyle yavaşlıyor. Görünen itiraz ile gerçek blokaj aynı şey olmayabilir.",
    duration: "9 dk",
    difficulty: "Orta",
    format: "Görüşme simülasyonu",
    hedef: "Satış baskısı altında yanlış problemi çözmeye çalışmadan gerçek bloke edici unsuru bulmak.",
    surprise:
      "İçeriden seni destekleyen sponsor rol değişikliğine gidiyor; aynı anda finans tarafı görünmez şekilde sürece veto gücü kazanıyor.",
    kazanimlar: ["komite satış okuması", "paydaş haritalama", "güven tazeleme"],
    briefing:
      "Süreç resmî olarak kapanmış değil; fakat hız kaybı, içerde bir sahiplik kırılması olduğuna işaret ediyor. Müşterinin görünür gerekçesi hukuk incelemesi olsa da gerçek problem bütçe, siyasi risk ya da kişisel sahiplenme kaybı olabilir. Yanlış varsayım üzerine kurulmuş agresif takip, ilişkiyi gereksiz yere aşındırabilir.",
    ilkAdimlar: [
      "görünen itiraz ile gerçek duraksama nedenini ayır",
      "karar komitesindeki güç dengesinin değişip değişmediğini test et",
      "bir sonraki teması ilerleme baskısı değil güven tazeleme amacıyla kurgula",
    ],
    degerlendirmeBasliklari: ["keşif derinliği", "paydaş okuma", "ticari karar kalitesi"],
    sessionSteps: [
      {
        id: "sa1",
        title: "İlk yaklaşım",
        prompt: "Satın alma duraksadığında ilk temasında hangi amaç baskın olmalı?",
        type: "choice",
        helper:
          "İyi satış refleksi bazen hız baskısı yaratır; burada önemli olan görünmeyen sürtünmeyi açığa çıkaracak zemini kurmaktır.",
        options: [
          {
            id: "diagnose-friction",
            label:
              "Gecikmenin kaynağını teşhis etmeye odaklanır; sürecin nerede ve kimde takıldığını nazik ama net biçimde açarım.",
            outcome: "Yanlış probleme çözüm üretme riskin azalır ve keşif derinliği artar.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "rebuild-value",
            label:
              "Ürünün iş değerini tekrar öne çıkarır, kaybolan ivmeyi güçlü fayda mesajıyla geri kazanmaya çalışırım.",
            outcome: "Bazı durumlarda etkili olabilir; fakat gerçek blokaj yapısal ise yüzeyde kalabilir.",
            puanEtkisi: "orta",
            score: 3,
          },
          {
            id: "close-pressure",
            label:
              "Karar tarihini netleştirmeye zorlar, gecikmenin maliyetini sert biçimde hatırlatırım.",
            outcome: "Kontrol hissi yaratır ama içerde savunma refleksi üretme riski yüksektir.",
            puanEtkisi: "düşük",
            score: 1,
          },
        ],
        responseHint: "Teşhis kalitesi ve ticari sezgi değerlendirilir.",
      },
      {
        id: "sa2",
        title: "Yeni paydaş haritası",
        prompt:
          "Sponsoru zayıflayan bir anlaşmada görünmeyen veto mekanizmasını anlamak için nasıl bir paydaş haritası çıkarırsın?",
        type: "open",
        helper:
          "Karar verici, onaylayıcı, etkileyici ve süreci sessizce bloke edebilecek rolleri ayrı ayrı düşün.",
        placeholder:
          "Örnek: Önce resmî karar akışını değil, fiilî veto zincirini anlamaya çalışır; son dönemde sürece ağırlık koyan yeni fonksiyonları ayrı işlerim...",
        responseHint: "Komite okuması, rol ayrıştırma ve stratejik çerçeveleme aranır.",
      },
    ],
    finalCoaching:
      "Güçlü satış performansı, hız baskısını yönetirken teşhis kalitesinden ödün vermemektir. Özellikle komite satışlarında görünür gerekçe ile gerçek blokajın aynı olmadığını varsaymak çoğu zaman daha isabetlidir.",
  },
  {
    id: "case-04",
    slug: "adayla-zorlayici-gorusme",
    profession: "İnsan Kaynakları",
    professionSlug: "hr",
    title: "Yüksek potansiyel adayda uyum riski",
    summary:
      "Teknik olarak güçlü aday, son turlarda rol beklentisi ve ekip uyumu açısından karmaşık sinyaller veriyor. Yanlış karar kısa vadede parlak, uzun vadede pahalı olabilir.",
    duration: "11 dk",
    difficulty: "Orta",
    format: "Açık yanıt odaklı",
    hedef: "Yetkin görünen adayda görünmez kültürel ve operasyonel riskleri erken görünür kılmak.",
    surprise:
      "Aday, son turda uzaktan çalışma çerçevesini değiştirmekle kalmıyor; mevcut ekip yapısının kendisi için çalışmayabileceğini de dolaylı şekilde ima ediyor.",
    kazanimlar: ["davranışsal soru derinliği", "uyum analizi", "beklenti kalibrasyonu"],
    briefing:
      "Adayın teknik performansı etkileyici; bu nedenle ekip içinde pozitif önyargı oluşmuş durumda. Ancak son görüşmelerde rol kapsamı, çalışma düzeni ve otorite ilişkisine dair sinyaller belirmeye başlıyor. Bu aşamada yüzeysel ilerlemek, yalnızca aday deneyimi açısından değil, işe alım kararının iç savunulabilirliği açısından da risk yaratır.",
    ilkAdimlar: [
      "parlak performansın gölgelediği risk başlıklarını görünür kıl",
      "rol beklentisini varsayım düzeyinden somut çerçeveye taşı",
      "uyum değerlendirmesini kanaat değil davranış örneği üzerinden yap",
    ],
    degerlendirmeBasliklari: ["görüşme kalitesi", "adalet ve netlik", "insan riski analizi"],
    sessionSteps: [
      {
        id: "hr1",
        title: "Beklenti değişikliği",
        prompt:
          "Adayın uzaktan çalışma ve karar alanı beklentisi, rol çerçevesinden daha geniş görünüyor. Bunu nasıl ele alırsın?",
        type: "open",
        helper:
          "Ne sadece savunmaya geç ne de belirsiz biçimde ‘bakarız’ de. Sınırı netleştirirken ilişki kalitesini koru.",
        placeholder:
          "Örnek: Önce adayın beklentisinin ardındaki iş yapış ihtiyacını anlamaya çalışır, ardından rolün pazarlığa açık ve kapalı kısımlarını açık biçimde çerçevelerim...",
        responseHint: "Netlik, adalet ve ilişki yönetimi birlikte değerlendirilir.",
      },
      {
        id: "hr2",
        title: "Uyum kanıtı toplama",
        prompt: "Ekip uyumuna dair güçlü ama savunulabilir sinyal üretmek için nasıl bir soru yaklaşımı seçersin?",
        type: "choice",
        helper:
          "İyi İK sorusu kanaat toplamaz; davranış, tercih ve gerilim yönetimi üzerinden kanıt üretir.",
        options: [
          {
            id: "behavioral-tension",
            label:
              "Adaydan geçmişte otorite, tempo veya ekip standardıyla gerilim yaşadığı bir örneği açmasını isterim.",
            outcome: "Uyum konusu soyut beğeniden çıkıp davranışsal kanıt alanına taşınır.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "culture-fit-generic",
            label:
              "Ekip kültürüne uyum sağlamak konusunda kendini nasıl gördüğünü genel bir soruyla anlamaya çalışırım.",
            outcome: "Nazik görünür ama savunulabilir sinyal üretme gücü sınırlıdır.",
            puanEtkisi: "orta",
            score: 2,
          },
          {
            id: "panel-impression",
            label:
              "Panelde oluşan genel izlenimi yeterli kabul eder, ek soru sormadan kararı ilerletirim.",
            outcome: "Karar hızlanır; ancak parlak aday yanlılığı yüzünden kritik riskler görünmez kalabilir.",
            puanEtkisi: "düşük",
            score: 1,
          },
        ],
        responseHint: "Davranışsal derinlik ve savunulabilir insan kararı ölçülür.",
      },
    ],
    finalCoaching:
      "İK tarafında güçlü performans, yalnızca iyi aday deneyimi üretmek değildir. Asıl fark; çekici görünen adayı bile kanıt, sınır ve uzun vadeli ekip etkisi üzerinden değerlendirebilmektir.",
  },
  {
    id: "case-05",
    slug: "teslimat-cizelgesi-kiriliyor",
    profession: "Proje ve Operasyon",
    professionSlug: "operations",
    title: "Teslimat çizelgesi kırılırken güveni korumak",
    summary:
      "Kritik teslimat hattı, tedarik ve ekip kapasitesi baskısıyla sarkıyor. Sorun artık sadece plan sapması değil, paydaş güveni ve kapsam bütünlüğü riski haline gelmiş durumda.",
    duration: "14 dk",
    difficulty: "İleri",
    format: "Kriz simülasyonu",
    hedef: "Gecikmeyi görünür kılarken savunulabilir toparlanma seçenekleri üretmek ve güven erozyonunu sınırlamak.",
    surprise:
      "Ana paydaş, alternatif tarih yerine kapsam daraltma talep ediyor; ancak daraltılmak istenen kalemler müşteri değer algısının tam merkezinde yer alıyor.",
    kazanimlar: ["kurtarma planı", "paydaş yönetimi", "icra netliği"],
    briefing:
      "Teslim tarihi resmî olarak değişmiş değil; fakat mevcut verilerle plana sadık kalınırsa gecikme neredeyse kaçınılmaz. Ekip içinde yorgunluk artıyor, tedarik zinciri belirsiz ve yönetim tarafında ‘kontrol halen sizde mi?’ sorusu yükseliyor. Burada yalnızca durum raporu vermek yetmez; senaryolaştırılmış seçenekler ve sonuçlarıyla birlikte konuşman gerekir.",
    ilkAdimlar: [
      "sapmanın kök nedenlerini görünür kıl",
      "tarih, kapsam ve kalite üçgeninde gerçek taviz alanlarını ayır",
      "paydaşa sadece problem değil seçenek masası götür",
    ],
    degerlendirmeBasliklari: ["icra kalitesi", "önceliklendirme", "paydaş iletişimi"],
    sessionSteps: [
      {
        id: "op1",
        title: "İlk yönetim refleksi",
        prompt: "Teslimat riskinin artık yönetilemez olmaya yaklaştığını gördüğünde ilk refleksin ne olur?",
        type: "choice",
        helper:
          "İyi operasyon refleksi, sadece şeffaf olmak değil; şeffaflığı seçenek mimarisiyle birleştirebilmektir.",
        options: [
          {
            id: "scenario-pack",
            label:
              "Kök neden, etkisi ve en az iki toparlanma senaryosunu çıkarır; her senaryo için kapsam ve kalite etkisini açık yazarım.",
            outcome: "Problemi yönetim diline çevirir, güveni veriyle yeniden kurarsın.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "status-escalation",
            label:
              "Mevcut gecikme riskini ve ekip üzerindeki baskıyı hızla eskale eder, yön tayinini üst yönetimden beklerim.",
            outcome: "Şeffaflık sağlar; ancak icra sahipliği zayıf algılanabilir.",
            puanEtkisi: "orta",
            score: 3,
          },
          {
            id: "push-team",
            label:
              "Paydaşa gitmeden önce ekibi daha agresif sıkıştırır, hafta içinde gecikmeyi içeride telafi etmeye çalışırım.",
            outcome: "Kısa vadede cesur görünür; fakat görünmeyen riskleri derinleştirebilir.",
            puanEtkisi: "orta-altı",
            score: 2,
          },
        ],
        responseHint: "İcra sahipliği ve senaryo bazlı düşünme değerlendirilir.",
      },
      {
        id: "op2",
        title: "Kapsam daraltma talebi",
        prompt:
          "Paydaşın önerdiği kapsam daraltma, müşteri değer algısını zedeleyebilir. Buna vereceğin çerçeveli yanıtı yaz.",
        type: "open",
        helper:
          "Kapsam daraltmayı peşinen reddetmek ya da hemen kabul etmek yerine, kararın hangi ticari ve operasyonel sonuçlara bağlandığını görünür kıl.",
        placeholder:
          "Örnek: Daraltma önerisini üç etkide ele alırım; müşteride algı riski, entegrasyon etkisi ve tarih kazanımı. Ardından hangi seçeneğin hangi tavizi yarattığını netlerim...",
        responseHint: "Paydaş dengesi, ticari farkındalık ve icra netliği aranır.",
      },
    ],
    finalCoaching:
      "Operasyon tarafında güçlü liderlik, gecikmeyi dürüstçe görünür kılarken aynı anda karar verilebilir seçenekler üretebilmektir. Veri, taviz ve güven üçlüsünü birlikte yöneten yaklaşım burada fark yaratır.",
  },
  {
    id: "case-06",
    slug: "ikinci-opinion-celiskisi",
    profession: "Sağlık",
    professionSlug: "healthcare",
    title: "İkinci opinion ile ekip hattının çatışması",
    summary:
      "Aynı tablo için iki farklı klinik yorum oluşuyor. Görüş ayrılığı, hasta güvenliği kadar ekip güveni ve yakın iletişimini de tehdit etmeye başlıyor.",
    duration: "13 dk",
    difficulty: "Orta",
    format: "Karar + iletişim",
    hedef: "Klinik görüş ayrılığını kişisel otorite yarışına çevirmeden, güvenli karar zeminine taşımak.",
    surprise:
      "Hasta yakını, ekip içi fikir ayrılığını fark ediyor ve daha önce verilen bilgiyle çelişki gördüğünü açıkça söylüyor.",
    kazanimlar: ["ekip koordinasyonu", "hasta güvenliği", "tutarlı iletişim"],
    briefing:
      "Hasta gri alanda; bulgular belirgin ama tek yöne işaret etmiyor. Bir görüş daha agresif müdahaleyi savunurken diğer taraf izlem ve yeniden değerlendirme çizgisini savunuyor. Bu çatışma yönetilmezse sorun yalnızca klinik karar olmayacak; ekibin ortak sesi ve yakın güveni de bozulacak.",
    ilkAdimlar: [
      "görüş ayrılığını veri ve eşik üzerinden yeniden kur",
      "hangi veri gelirse kararın yön değiştireceğini görünür kıl",
      "yakın iletişiminde ekip tutarlılığını toparla",
    ],
    degerlendirmeBasliklari: ["ekip içi koordinasyon", "klinik netlik", "iletişim tutarlılığı"],
    sessionSteps: [
      {
        id: "hc2-1",
        title: "Görüş ayrılığını yönetme",
        prompt: "İki klinik görüş ayrıştığında ilk olarak hangi yönetim yaklaşımını seçersin?",
        type: "choice",
        helper:
          "Asıl mesele kimin haklı olduğu değil; hangi veri eşiğinin hangi yolu haklı çıkaracağını ortaklaştırabilmektir.",
        options: [
          {
            id: "shared-thresholds",
            label:
              "Ortak veri özetini çıkarır, hangi klinik eşikte hangi yolun seçileceğini ekiple birlikte netleştiririm.",
            outcome: "Tartışma otorite ekseninden çıkar, güvenlik eksenine taşınır.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "seniority-default",
            label:
              "Zaman kaybetmemek için daha kıdemli kişinin çizgisini esas alır, tartışmayı kapatırım.",
            outcome: "Hız sağlar; ancak ekip düşünme kalitesi ve savunulabilirlik zayıflar.",
            puanEtkisi: "orta-altı",
            score: 2,
          },
          {
            id: "parallel-approach",
            label:
              "Her iki yaklaşımı da kısmen uygulamaya çalışır, kararın gecikmesini görünürde uzlaşmayla örterim.",
            outcome: "Çatışmayı yumuşatır gibi görünür fakat rol netliği ve öncelik bulanıklaşır.",
            puanEtkisi: "orta",
            score: 3,
          },
        ],
        responseHint: "Ekip koordinasyonu ve eşik temelli düşünme değerlendirilir.",
      },
    ],
    finalCoaching:
      "Sağlıkta güçlü ekip performansı, görüş ayrılığını bastırmakla değil; veriyi, eşikleri ve iletişim çizgisini ortaklaştırmakla oluşur. Bu da klinik güvenliği kadar ekip güvenilirliğini de korur.",
  },
  {
    id: "case-07",
    slug: "ucret-bandinda-son-dakika",
    profession: "İnsan Kaynakları",
    professionSlug: "hr",
    title: "Ücret bandında son dakika baskısı",
    summary:
      "Teklif onaya yaklaşmışken aday beklentisi üst banda dayanıyor ve mevcut işverenden karşı teklif geliyor. Hızlı çözüm, iç adalet ve gelecekteki ücret mimarisi üzerinde risk yaratabilir.",
    duration: "8 dk",
    difficulty: "Temel",
    format: "Müzakere senaryosu",
    hedef: "Adayı kaybetme baskısı altında kurum içi ücret disiplini ve ilişki kalitesini birlikte korumak.",
    surprise:
      "Aday, yalnızca rakamı değil; unvanın ilk altı ay içinde revize edilebileceğine dair sözlü bir beklentiyi de masaya getiriyor.",
    kazanimlar: ["teklif yönetimi", "müzakere", "iç adalet farkındalığı"],
    briefing:
      "Süreç sıcak; ekip adayı istiyor ve işe alım yöneticisi sürecin uzamasından rahatsız. Buna karşılık ücret bandı yalnızca bütçe değil, ekip içi denge ve gelecekteki ücret pazarlıklarının referans çerçevesi anlamına geliyor. Bu nedenle tek bir adaya verilen taviz, sadece bugünü değil daha geniş bir yapıyı etkileyebilir.",
    ilkAdimlar: [
      "ücret beklentisini ihtiyaç, pazar ve kaldıraç açısından ayrıştır",
      "iç adalet ve istisna maliyetini görünür kıl",
      "adayı sadece rakam üzerinden değil toplam teklif mimarisi üzerinden konuş",
    ],
    degerlendirmeBasliklari: ["adalet", "müzakere tonu", "süreç tutarlılığı"],
    sessionSteps: [
      {
        id: "hr3",
        title: "İlk yanıt çerçevesi",
        prompt: "Üst banda dayanan beklenti ve karşı teklif bilgisine ilk profesyonel yanıtın ne olur?",
        type: "choice",
        helper:
          "Müzakereyi yalnızca sayı konuşulan dar bir zemine sıkıştırmak, iç dengeyi konuşma alanından çıkarabilir.",
        options: [
          {
            id: "frame-total-offer",
            label:
              "Ücret bandını, rol seviyesini ve toplam teklif mimarisini şeffaf çerçeveler; adayın önceliğini yeniden keşfederim.",
            outcome: "Karar alanı sadece rakama indirgenmez ve müzakere kalitesi korunur.",
            puanEtkisi: "yüksek",
            score: 5,
          },
          {
            id: "meet-fast",
            label:
              "Süreci kaybetmemek için üst banda yaklaşır, detayları teklif çıktığında netleştirmeyi planlarım.",
            outcome: "Kısa vadede hız sağlar ancak iç tutarlılık ve beklenti yönetimi riski yaratır.",
            puanEtkisi: "orta",
            score: 2,
          },
          {
            id: "hold-hard-line",
            label:
              "Bandın dışına çıkılmayacağını kısa ve net söyler, pazarlığı fazla açmadan süreci adayın kararına bırakırım.",
            outcome: "Çerçeveyi korur; ancak ilişki ve gerekçelendirme kalitesi zayıf kalabilir.",
            puanEtkisi: "orta-altı",
            score: 3,
          },
        ],
        responseHint: "İç adalet, aday deneyimi ve müzakere çerçevesi birlikte değerlendirilir.",
      },
    ],
    finalCoaching:
      "İK teklif vakalarında güçlü performans, yalnızca adayı tutmak değil; bunu iç adalet, rol seviyesi ve gelecek etkilerle birlikte düşünebilmektir. En iyi sonuç çoğu zaman en hızlı verilen taviz değildir.",
  },
];

export const difficultyFilters = ["Tümü", "Temel", "Orta", "İleri"] as const;
export type DifficultyFilter = (typeof difficultyFilters)[number];

export function getProfessionBySlug(slug: string) {
  return professions.find((profession) => profession.slug === slug);
}

export function getCaseBySlug(slug: string) {
  return featuredCases.find((item) => item.slug === slug);
}

export function getCasesByProfession(slug: string) {
  return featuredCases.filter((item) => item.professionSlug === slug);
}
