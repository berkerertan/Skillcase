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
  trackKey?: string;
  level?: number;
  primaryCompetency?: string;
  secondaryCompetencies?: string[];
  estimatedDepth?: "kisa" | "orta" | "derin";
  scenarioId?: string | null;
  scenarioVersionId?: string | null;
  versionNumber?: number | null;
  changeNote?: string | null;
  publishedAt?: string | null;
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

type CaseSeed = {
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
  finalCoaching: string;
  choiceTitle: string;
  choicePrompt: string;
  choiceHelper: string;
  choiceOptions: DecisionOption[];
  choiceHint: string;
  openTitle: string;
  openPrompt: string;
  openHelper: string;
  openPlaceholder: string;
  openHint: string;
};

type ScenarioMetadata = {
  trackKey: string;
  level: number;
  primaryCompetency: string;
  secondaryCompetencies: string[];
  estimatedDepth: "kisa" | "orta" | "derin";
};

function createSeededCase(seed: CaseSeed): FeaturedCase {
  return {
    id: seed.id,
    slug: seed.slug,
    profession: seed.profession,
    professionSlug: seed.professionSlug,
    title: seed.title,
    summary: seed.summary,
    duration: seed.duration,
    difficulty: seed.difficulty,
    format: seed.format,
    hedef: seed.hedef,
    surprise: seed.surprise,
    kazanimlar: seed.kazanimlar,
    briefing: seed.briefing,
    ilkAdimlar: seed.ilkAdimlar,
    degerlendirmeBasliklari: seed.degerlendirmeBasliklari,
    sessionSteps: [
      {
        id: `${seed.slug}-choice-1`,
        title: seed.choiceTitle,
        prompt: seed.choicePrompt,
        type: "choice",
        helper: seed.choiceHelper,
        options: seed.choiceOptions,
        responseHint: seed.choiceHint,
      },
      {
        id: `${seed.slug}-open-2`,
        title: seed.openTitle,
        prompt: seed.openPrompt,
        type: "open",
        helper: seed.openHelper,
        placeholder: seed.openPlaceholder,
        responseHint: seed.openHint,
      },
    ],
    finalCoaching: seed.finalCoaching,
  };
}

featuredCases.push(
  createSeededCase({
    id: "case-08",
    slug: "ameliyat-sonrasi-sessiz-kanama",
    profession: "Sağlık",
    professionSlug: "healthcare",
    title: "Ameliyat sonrası sessiz kanama",
    summary:
      "Post-op hasta yüzeyde sakin görünse de ağrı, huzursuzluk ve dren akışındaki küçük değişimler sessiz bir kanama riskine işaret ediyor.",
    duration: "13 dk",
    difficulty: "İleri",
    format: "Hibrit",
    hedef: "Dağınık post-op sinyallerini birleştirip geç kalmadan güvenli eskalasyon eşiği kurmak.",
    surprise:
      "Hemşire notunda dren ölçümü saat farkıyla eksik kaydedilmiş; hasta yakını ise eve çıkış beklentisi yüzünden hız baskısı kuruyor.",
    kazanimlar: ["erken kötüleşme fark etme", "post-op risk okuma", "ekip eskalasyonu"],
    briefing:
      "Hasta ameliyattan birkaç saat sonra servise alınmış durumda. Vital bulgular dramatik değil; ancak ağrı ifadesi, huzursuzluk ve renk değişimi tabloyu sıradan iyileşme çizgisinden ayırıyor. Nöbet yoğun olduğu için ekipte 'biraz daha izleyelim' eğilimi yükseliyor. Buradaki kritik mesele tek bir kötü parametreyi değil, birlikte anlam kazanan küçük işaretleri tanımak. Eğer tablo gerçekten sessiz kanamaya gidiyorsa gecikme kısa sürede geri dönüşü zor bir kayba dönüşebilir.",
    ilkAdimlar: [
      "trendleri tek parametre yerine bütün tablo üzerinden yeniden kur",
      "post-op normal kabul edilen ile riskli sapmayı ayır",
      "destek çağrısını kanıt ve zaman baskısıyla birlikte gerekçelendir",
    ],
    degerlendirmeBasliklari: ["klinik önceliklendirme", "risk farkındalığı", "ekip iletişimi"],
    finalCoaching:
      "Güçlü performans, post-op konfor anlatısının arkasına gizlenen bozulmayı fark etmektir. Sessiz kanama vakalarında zaman kazanmak, kesin tanıdan önce güvenli çerçeve kurabilen ekiplere gider.",
    choiceTitle: "İlk post-op çerçeve",
    choicePrompt:
      "Hastanın tansiyonu sınırda, dren akışı beklenenden koyu ve hasta giderek huzursuz. İlk yönetim çerçeven ne olur?",
    choiceHelper:
      "Kararın yalnızca semptom giderme değil; olası kanama, ağrı kontrolü ve gecikmiş farkındalık riskini birlikte tartmalı.",
    choiceOptions: [
      {
        id: "reassess-complete",
        label: "Tam yeniden değerlendirme yapar, dren, karın muayenesi, vital trend ve çıkış kayıtlarını birlikte toplarım.",
        outcome: "Küçük sinyaller birleşir ve ekip, tablonun basit ağrı kontrolünden daha ciddi olabileceğini erken görür.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "analgesia-first",
        label: "Önce ağrı kontrolünü güçlendirir, sakinleşirse klinik tabloyu sonrasında tekrar değerlendiririm.",
        outcome: "Semptomu yumuşatır ama altta yatan kanama riskinin görünürlüğünü azaltabilirsin.",
        puanEtkisi: "orta",
        score: 2,
      },
      {
        id: "observe-more",
        label: "Bir sonraki vital ölçümü bekler, belirgin kötüleşme yoksa mevcut planı sürdürürüm.",
        outcome: "Gecikme, sessiz kanama penceresini gereğinden fazla uzatır.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "call-surgeon-blind",
        label: "Detayı toplamadan yalnızca huzursuzluk üzerinden cerrahı arar, yönlendirme beklerim.",
        outcome: "Hızlı görünür ancak zayıf veriyle kurulan eskalasyon güven ve etkinlik kaybettirir.",
        puanEtkisi: "orta-altı",
        score: 3,
      },
    ],
    choiceHint: "Post-op risk örüntüsü ve erken eskalasyon sezgisi ölçülür.",
    openTitle: "Cerrahi ekibe eskalasyon",
    openPrompt:
      "Topladığın veriler ışığında cerrahi ekibe yapacağın kısa ama güçlü bildirimi yaz. Ne istiyorsun ve neden şimdi istiyorsun?",
    openHelper:
      "Belirsiz endişe değil; eğilim, risk hipotezi ve beklenen karar desteğini aynı paragrafta kur.",
    openPlaceholder:
      "Örnek: Son 30 dakikadaki dren ve vital değişimi birlikte düşündüğümde en çok şu riskten endişeliyim. Bu nedenle şu süre içinde şu değerlendirmeyi rica ediyorum...",
    openHint: "Eskalasyon dili, veri sentezi ve zaman baskısı birlikte değerlendirilir.",
  }),
  createSeededCase({
    id: "case-09",
    slug: "sepsis-yaniti-yaniltici-rahatlama",
    profession: "Sağlık",
    professionSlug: "healthcare",
    title: "Sepsis yanıtında yanıltıcı rahatlama",
    summary:
      "İlk müdahaleye kısmi yanıt veren hasta ekipte erken rahatlama yaratıyor; ancak perfüzyon ve mental durumdaki küçük bozulmalar sepsis hattının hâlâ kırılmadığını düşündürüyor.",
    duration: "14 dk",
    difficulty: "İleri",
    format: "Hibrit",
    hedef: "Kısmi yanıt sonrası yanlış güvene kapılmadan sepsis yönetimini yeniden sıkılaştırmak.",
    surprise:
      "Laktat tekrarı gecikiyor ve vardiya değişimi, sorumluluğun 'zaten toparlıyor' algısıyla gevşemesine neden oluyor.",
    kazanimlar: ["sepsis yönetimi", "yanlış güveni kırma", "devir-teslim disiplini"],
    briefing:
      "Hasta ilk sıvı ve antibiyotik yanıtından sonra yüzeyde biraz toparlamış görünüyor. Bu rahatlama, ekipte akut riskin geride kaldığı hissini doğuruyor. Oysa idrar çıkışı, bilinçteki ince değişim ve kapiller dolum hâlâ alarm veriyor. Asıl tehlike, dramatik kötüleşme değil; ekibin zihinsel olarak sepsis modundan çıkması. Bu vakada doğru hareket, tedaviyi başlatmış olmanın konforuna kapılmadan kırılgan tabloyu yeniden tarif etmektir.",
    ilkAdimlar: [
      "kısmi yanıtı gerçek stabilizasyon sanma",
      "devir-teslimde kritik risk cümlesini kaybetme",
      "tedavi devam planını somut eşiklerle yeniden kur",
    ],
    degerlendirmeBasliklari: ["klinik muhakeme", "devir-teslim", "risk iletişimi"],
    finalCoaching:
      "Sepsis vakalarında ilk yanıt çoğu zaman güvenli sonuca değil, dikkat dağınıklığına yol açar. Güçlü klinisyen kısmi düzelmeyi başarının değil, yeniden sıkı takip zorunluluğunun işareti olarak okur.",
    choiceTitle: "Yanıltıcı düzelmeyi okuma",
    choicePrompt:
      "İlk sıvı sonrası tansiyon hafif yükseldi ama idrar çıkışı düşük ve hasta dalgın. Bu tabloyu nasıl sınıflandırırsın?",
    choiceHelper:
      "Burada mesele bir parametrenin düzelmesi değil; dolaşım, bilinç ve organ perfüzyonu arasında çelişki olup olmadığıdır.",
    choiceOptions: [
      {
        id: "partial-response-risk",
        label: "Kısmi yanıt olarak sınıflandırır, sepsis hattının kırılmadığını ekibe açıkça söylerim.",
        outcome: "Ekip yanlış güvene kapılmadan yeniden yüksek dikkat moduna geçer.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "watch-and-see",
        label: "Biraz daha izlemeyi seçer, ek göstergeler kötüleşmeden planı değiştirmem.",
        outcome: "Beklemek, kırılgan iyileşmeyi gerçek toparlanma sanma riskini büyütür.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
      {
        id: "handover-light",
        label: "Vardiya değişiminde genel bir toparlama notu bırakır, ayrıntılı risk cümlesi eklemem.",
        outcome: "Devir-teslim gevşer ve kritik izlem hattı görünmez hale gelir.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "aggressive-label",
        label: "Kesin kötüleşme kabul edip veri toplamadan yoğun bakım düzeyinde alarm veririm.",
        outcome: "Duyarlılığı artırır ama kötü kalibre edilmiş alarm güvenilirliği aşındırabilir.",
        puanEtkisi: "orta",
        score: 3,
      },
    ],
    choiceHint: "Kısmi yanıtı doğru okuma ve risk kalibrasyonu ölçülür.",
    openTitle: "Devir-teslim risk cümlesi",
    openPrompt:
      "Vardiya değişiminde gelecek ekibe bırakacağın kısa risk özeti nasıl olur? Hangi eşik görülürse plan hemen değişmeli?",
    openHelper:
      "İyi devir-teslim, veri listesi değil; risk, beklenen seyir ve müdahale eşiği içeren operasyonel bir cümledir.",
    openPlaceholder:
      "Örnek: İlk yanıta rağmen şu parametreler nedeniyle sepsis hattını kırılmış kabul etmiyorum. Şu eşik görülürse şu müdahaleyi gecikmeden başlatın...",
    openHint: "Devir-teslim netliği ve eşik tanımlama değerlendirilir.",
  }),
  createSeededCase({
    id: "case-10",
    slug: "ihtiyati-tedbirde-eksik-belge-baskisi",
    profession: "Hukuk",
    professionSlug: "legal",
    title: "İhtiyati tedbirde eksik belge baskısı",
    summary:
      "Tedbir penceresi daralırken müvekkil hızlı başvuru baskısı kuruyor; ancak destekleyici belgelerdeki boşluk, erken başvurunun geri tepebileceğini düşündürüyor.",
    duration: "11 dk",
    difficulty: "İleri",
    format: "Karar ağacı + açık yanıt",
    hedef: "Zaman baskısı ile belge kalitesi arasındaki gerilimi savunulabilir stratejiye çevirmek.",
    surprise:
      "Müvekkil, eksik görünen belgenin 'birkaç saat içinde gelebileceğini' söylüyor; fakat aynı anda rakibin hamle yapacağına dair güçlü bir endişe taşıyor.",
    kazanimlar: ["usul stratejisi", "müvekkil yönetimi", "belge yeterliliği okuma"],
    briefing:
      "Dosya, hız ile kalite arasında sert bir gerilime girmiş durumda. Başvuru zamanında yapılmazsa koruma penceresi kaçabilir. Erken yapılırsa eksik belge yüzünden güvenilirlik ve mahkeme nezdinde ikna gücü zayıflayabilir. Müvekkil tarafı, hukuki riskleri değil ticari paniği merkeze koyuyor. Bu nedenle senin görevin yalnızca hukuki öneri vermek değil, aceleci stratejinin görünmeyen bedelini de hesap edilebilir hale getirmek.",
    ilkAdimlar: [
      "koruma ihtiyacını belge yeterliliğinden ayrı tart",
      "erken başvurunun görünmeyen geri tepme riskini netleştir",
      "müvekkile hız ile savunulabilirlik arasındaki farkı anlat",
    ],
    degerlendirmeBasliklari: ["strateji", "usul riski", "müvekkil iletişimi"],
    finalCoaching:
      "İhtiyati tedbir vakalarında güçlü avukat, yalnızca hızlı davranan değil; hangi hızın işe yarar, hangisinin geri tepici olduğunu müvekkile net gösterebilen kişidir.",
    choiceTitle: "Başvuru eşiğini belirleme",
    choicePrompt: "Eksik belgeyle birlikte zaman baskısı altındasın. İlk stratejik çerçeven ne olur?",
    choiceHelper:
      "Karar yalnızca 'başvur / bekle' ikiliği değil; başvurunun ikna gücü, mahkeme algısı ve müvekkil beklentisi dengesidir.",
    choiceOptions: [
      {
        id: "conditional-file",
        label: "Belge açığını açıkça not ederek, hangi unsurun sonradan tamamlanacağını hesaplayıp koşullu başvuru stratejisi kurarım.",
        outcome: "Hız korunur ama eksikliğin mahkeme nezdindeki etkisi kontrollü şekilde yönetilir.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "wait-perfect",
        label: "Belge tam gelmeden hiçbir adım atmam; eksiksiz dosya olmadan başvurunun zarar vereceğini düşünürüm.",
        outcome: "Kalite korunur fakat koruma penceresi kapanabilir.",
        puanEtkisi: "orta",
        score: 3,
      },
      {
        id: "file-fast",
        label: "Belge boşluğunu ikinci plana atar, rakipten önce davranmayı tek öncelik kabul ederim.",
        outcome: "Hız kazanılır ancak zayıf başvuru, sonraki stratejik hamleleri de zedeleyebilir.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "delegate-unclear",
        label: "Belge toplama ve başvuru kararını ekip içinde dağıtır, tek çizgili strateji oluşturmadan süreci ilerletirim.",
        outcome: "İçeride hareket olur ama dosya mimarisi bulanıklaşır.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
    ],
    choiceHint: "Usul riski ile hız gerilimini okuma becerisi değerlendirilir.",
    openTitle: "Müvekkile strateji anlatımı",
    openPrompt:
      "Müvekkile, neden sadece hız odaklı gidilemeyeceğini ve hangi belge eşiğinin kritik olduğunu nasıl anlatırsın?",
    openHelper:
      "Korku büyütmeden ama gerçeği yumuşatmadan; başvurunun ikna gücü ile ticari aciliyet arasındaki farkı kur.",
    openPlaceholder:
      "Örnek: Şu belge eksikliği yalnızca teknik boşluk değil, mahkemeye vereceğimiz aciliyet anlatısını zayıflatıyor. Bu yüzden iki aşamalı bir plan öneriyorum...",
    openHint: "Müvekkil güveni, strateji netliği ve usul farkındalığı birlikte ölçülür.",
  }),
  createSeededCase({
    id: "case-11",
    slug: "yurt-disi-sozlesmede-yetki-kaydi-tuzagi",
    profession: "Hukuk",
    professionSlug: "legal",
    title: "Yurt dışı sözleşmede yetki kaydı tuzağı",
    summary:
      "Ticari ekip anlaşmayı hızla kapatmak istiyor; ancak sözleşmedeki yetki ve uygulanacak hukuk kayıtları ileride pahalı bir dava mimarisi riski doğuruyor.",
    duration: "12 dk",
    difficulty: "Orta",
    format: "Karar ağacı + açık yanıt",
    hedef: "Sözleşme kapanış baskısı altında görünürde ikincil duran yargı yeri riskini görünür kılmak.",
    surprise:
      "Karşı taraf, yetki kaydının 'standart metin' olduğunu söyleyip ticari ekibin sabrını hukuka karşı kullanmaya başlıyor.",
    kazanimlar: ["sözleşme riski", "iç paydaş yönetimi", "önleyici hukuk"],
    briefing:
      "Müzakere masası kapanışa yaklaşmış durumda. Ticari ekip fiyat ve teslim şartlarını başarı kabul ediyor. Ancak senin önüne gelen taslakta yetki ve uygulanacak hukuk maddeleri, ihtilaf anında müvekkili ciddi dezavantaja sokabilecek bir çerçeve kuruyor. Sorun şu ki risk bugünün değil yarının problemi gibi göründüğü için içeride destek bulmak zorlaşıyor. Bu nedenle hukuki itirazını yalnızca teknik doğrulukla değil, işletme etkisiyle konuşman gerekiyor.",
    ilkAdimlar: [
      "yargı yeri riskini soyut değil işletme etkisiyle konuş",
      "ticari hız baskısını hukuki risk hesabına çevir",
      "pazarlıkta vazgeçilmez ve esnek başlıkları ayır",
    ],
    degerlendirmeBasliklari: ["sözleşme muhakemesi", "iç paydaş yönetimi", "risk anlatımı"],
    finalCoaching:
      "Önleyici hukuk, yalnızca sorun çıktığında güçlü olmak değil; sorun çıkmadan görünmeyen maliyeti masaya koyabilmektir. Yetki kaydı çoğu dosyada fiyat kadar kritiktir, sadece daha geç acıtır.",
    choiceTitle: "Riskin ilk sunumu",
    choicePrompt: "Ticari ekip sözleşmeyi kapatmak isterken yetki kaydı riskini nasıl çerçevelersin?",
    choiceHelper:
      "Teknik doğruluk yeterli değil; bu maddeyi neden işletme riski olarak okumaları gerektiğini anlatmalısın.",
    choiceOptions: [
      {
        id: "business-impact",
        label: "Yetki kaydını olası dava maliyeti, süre ve icra zorluğu üzerinden somut işletme etkisiyle anlatırım.",
        outcome: "Hukuki risk, iç ekip için soyut metin olmaktan çıkıp karar girdisine dönüşür.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "legal-warning",
        label: "Maddenin riskli olduğunu yazar, ama ticari kararı iş birimine bırakarak mesafeli kalırım.",
        outcome: "Kayıt düşülür; ancak gerçek sahiplenme ve etki zayıf kalır.",
        puanEtkisi: "orta",
        score: 3,
      },
      {
        id: "block-deal",
        label: "Metin değişmeden sözleşmenin ilerlememesi gerektiğini sert şekilde bildiririm.",
        outcome: "Prensip korunur ama iç paydaş desteği kırılabilir.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
      {
        id: "ignore-closing",
        label: "Kapanışı bozmamak için maddeyi ikinci plana iter, not düşmekle yetinirim.",
        outcome: "Kısa vadede hız kazanılır; uzun vadeli ihtilaf riski sessizce kabul edilir.",
        puanEtkisi: "düşük",
        score: 1,
      },
    ],
    choiceHint: "Önleyici hukuk ve iç paydaş etkisi değerlendirilir.",
    openTitle: "Pazarlık karşı teklif notu",
    openPrompt:
      "Karşı tarafa, ilişkiyi bozmadan ama kritik riski tavizsiz anlatan kısa bir karşı öneri çerçevesi yaz.",
    openHelper:
      "Maksat kavga çıkarmak değil; neden bu maddenin sadece hukuk ekibinin hassasiyeti olmadığını göstermek.",
    openPlaceholder:
      "Örnek: Ticari akışı korumak istiyoruz; ancak ihtilaf çözüm maddesinin mevcut hali uygulamada ölçüsüz maliyet yaratıyor. Bu nedenle şu alternatif metni öneriyoruz...",
    openHint: "Müzakere tonu ve riskin ticari dile çevrilmesi ölçülür.",
  }),
  createSeededCase({
    id: "case-12",
    slug: "guvenlik-incelemesinde-gorunmeyen-red-hatti",
    profession: "Satış",
    professionSlug: "sales",
    title: "Güvenlik incelemesinde görünmeyen red hattı",
    summary:
      "Ticari görüşmeler olumlu ilerlerken bilgi güvenliği ekibi sessiz bir veto hattı kuruyor; fırsat kaybı riski, teknik eksik değil güven mimarisi anlatımı üzerinden büyüyor.",
    duration: "11 dk",
    difficulty: "İleri",
    format: "Hibrit",
    hedef: "Satış momentumunu teknik güven itirazıyla köprüleyip anlaşmayı erken kırılmadan korumak.",
    surprise:
      "Satın alma ekibi fiyatı konuşmaya hazır görünse de güvenlik sorularının yanıt tonundan rahatsız olan iç sponsor sessizleşmeye başlıyor.",
    kazanimlar: ["çok paydaşlı satış", "güven inşası", "teknik itiraz yönetimi"],
    briefing:
      "Fırsat ticari olarak sıcak; bütçe var, kullanım ihtiyacı net ve zaman baskısı karşı tarafta hissediliyor. Buna rağmen güvenlik incelemesi, görünürde küçük ama psikolojik etkisi büyük bir direnç üretmiş durumda. Sorun yalnızca teknik yanıt vermek değil; güvenlik ekibinin zihninde 'bu ekip kritik durumda nasıl davranır' sorusuna güvenilir cevap bırakmak. Eğer o güven oluşmazsa fiyat konuşmaları sürse bile anlaşma sessizce ölür.",
    ilkAdimlar: [
      "itirazın teknik değil güven ve sorumluluk katmanını oku",
      "sessiz veto riskini iç sponsora taşıyacak dili kur",
      "cevap hızını değil cevap kalibrasyonunu önceliklendir",
    ],
    degerlendirmeBasliklari: ["paydaş analizi", "itiraz yönetimi", "güven anlatısı"],
    finalCoaching:
      "Kurumsal satışta birçok fırsat fiyat yüzünden değil, güvenlik ve risk ekiplerinin sessiz vetosu yüzünden kaybedilir. İyi satışçı teknik yanıt vermez; güven yaratır.",
    choiceTitle: "İtirazı sınıflandırma",
    choicePrompt: "Güvenlik ekibinin sessiz direnci büyürken ilk satış refleksin ne olur?",
    choiceHelper:
      "Burada hızlı cevap ile güvenilir cevap arasındaki fark, fırsatın kaderini belirleyebilir.",
    choiceOptions: [
      {
        id: "diagnose-stakeholder",
        label: "Önce sorunun teknik içerik mi yoksa güven ve sorumluluk algısı mı olduğunu teşhis ederim.",
        outcome: "Satış yaklaşımın itirazın gerçek kaynağına oturur ve iç sponsorla aynı dili kurman kolaylaşır.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "speed-docs",
        label: "Hızlıca daha fazla doküman gönderir, bilgi yoğunluğuyla güvenlik ekibini ikna etmeye çalışırım.",
        outcome: "Aktif görünür ama sorunun güven boyutu belirsiz kalır.",
        puanEtkisi: "orta",
        score: 2,
      },
      {
        id: "price-pivot",
        label: "Teknik hattı fazla büyütmeden ticari avantajı öne çıkarır, süreci satın alma üzerinden yürütürüm.",
        outcome: "Kısa vadeli ilerleme hissi yaratır fakat sessiz veto derinleşebilir.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "exec-escalation",
        label: "Üst düzey sponsorları erkenden devreye sokar, güvenlik ekibinin endişesini yukarıdan bastırmaya çalışırım.",
        outcome: "Hız kazanabilir ama teknik ekipte reaksiyon ve güven kaybı doğurabilir.",
        puanEtkisi: "orta-altı",
        score: 3,
      },
    ],
    choiceHint: "İtirazın görünmeyen kaynağını teşhis etme becerisi ölçülür.",
    openTitle: "İç sponsora yön notu",
    openPrompt:
      "İç sponsora, fırsatın neden fiyat değil güven mimarisi üzerinden risk altına girdiğini nasıl anlatırsın?",
    openHelper:
      "Sponsoru korkutmak yerine, hangi güven boşluğunun anlaşmayı yavaşlattığını netleştir ve ondan ne istediğini söyle.",
    openPlaceholder:
      "Örnek: Satın alma tarafı hazır görünse de güvenlik ekibinin asıl sorusu teknik liste değil, risk anındaki davranış biçimimiz. Bu yüzden senden şu köprüyü kurmanı istiyorum...",
    openHint: "İç sponsorluk yönetimi ve güven dili değerlendirilir.",
  }),
  createSeededCase({
    id: "case-13",
    slug: "champion-devrinde-kaybolan-sahiplik",
    profession: "Satış",
    professionSlug: "sales",
    title: "Champion devrinde kaybolan sahiplik",
    summary:
      "Fırsatı taşıyan ana sponsor şirket içi rol değiştiriyor; süreç masada kalıyor ama sahiplik zemini kaydığı için görünmez bir ivme kaybı başlıyor.",
    duration: "10 dk",
    difficulty: "Orta",
    format: "Hibrit",
    hedef: "İç sponsor değişimini fark edip satış sürecini kişiye değil kurumsal probleme bağlamak.",
    surprise:
      "Yeni devralan yönetici toplantılarda olumlu ama nötr; mevcut champion ise 'destek olurum' dese de karar alanından çıkmış durumda.",
    kazanimlar: ["champion stratejisi", "risk teşhisi", "momentum koruma"],
    briefing:
      "Fırsat teknik olarak açık ve ilişki tonunda sert bir bozulma yok. Buna rağmen toplantı temposu düşüyor, kararlar dağınıklaşıyor ve eskiden hız kazandıran iç itme kayboluyor. Çoğu satış ekibi bunu geçici takvim sorunu sanır. Oysa asıl mesele, fırsatın kişinin prestij projesi olmaktan çıkmasıdır. Burada kritik yetkinlik, champion kaybını kişisel kırgınlık yaratmadan yeni sahiplik mimarisine çevirebilmektir.",
    ilkAdimlar: [
      "iç sponsorluk kaybını erken teşhis et",
      "problemi kişiden bağımsız iş etkisine yeniden bağla",
      "karar ağına yeni sahipler ekle",
    ],
    degerlendirmeBasliklari: ["paydaş stratejisi", "momentum yönetimi", "ticari muhakeme"],
    finalCoaching:
      "Satış fırsatları çoğu zaman rakibe gitmeden önce içeride sahiplik kaybından ölür. İyi AE, champion sevgisini değil kurumsal problem sahipliğini büyütür.",
    choiceTitle: "İvme kaybını okuma",
    choicePrompt: "Champion rol değiştirince süreç yüzeyde açık kalıyor. İlk güçlü hamlen ne olur?",
    choiceHelper:
      "Burada sorun toplantı almak değil; kararın artık kimin kariyer riski haline geleceğini bulmaktır.",
    choiceOptions: [
      {
        id: "rebuild-map",
        label: "Karar haritasını günceller, yeni sahiplik boşluğunu hangi yönetici ve ekiplerin doldurabileceğini çıkarırım.",
        outcome: "Süreç kişisel ilişki kaybından kurumsal sahiplik planına taşınır.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "lean-old-champion",
        label: "Eski champion üzerinden süreci sürdürmeye çalışır, ondan yeni ekibi zorlamasını isterim.",
        outcome: "Kısa vadede köprü olabilir ama gerçek karar ağı güncellenmez.",
        puanEtkisi: "orta",
        score: 2,
      },
      {
        id: "push-close",
        label: "İvme kaybını takvim baskısıyla aşmaya çalışır, kapanış baskısını artırırım.",
        outcome: "Baskı görünür olur ancak sahiplik boşluğu çözülmediği için direnç artabilir.",
        puanEtkisi: "orta-altı",
        score: 3,
      },
      {
        id: "wait-new-owner",
        label: "Yeni kişinin alışmasını bekler, ilişki oturana kadar süreci düşük tempoda bırakırım.",
        outcome: "Gerginlik azaltır ama fırsat sessizce rakipsiz de kaybedilebilir.",
        puanEtkisi: "düşük",
        score: 1,
      },
    ],
    choiceHint: "Champion kaybını stratejik yeniden haritalama becerisi ölçülür.",
    openTitle: "Yeni sponsor yaratma notu",
    openPrompt:
      "Yeni devralan yöneticiye, fırsatı neden onun da sahiplenmesi gerektiğini anlatan kısa bir toplantı açılışı yaz.",
    openHelper:
      "Ürünü satma; çözülmeyen iş problemini ve onun liderlik alanına etkisini görünür kıl.",
    openPlaceholder:
      "Örnek: Rol devriyle birlikte bu başlık senden bağımsız görünse de şu operasyonel/gelir etkisi nedeniyle senin gündemine giriyor. Bu nedenle önce şu iki soruda hizalanmak istiyorum...",
    openHint: "Yeni sahiplik üretme ve değer anlatısı değerlendirilir.",
  }),
  createSeededCase({
    id: "case-14",
    slug: "referans-kontrolunde-gorunmeyen-tutarsizlik",
    profession: "İnsan Kaynakları",
    professionSlug: "hr",
    title: "Referans kontrolünde görünmeyen tutarsızlık",
    summary:
      "Güçlü aday son aşamaya gelmişken referans görüşmelerinde küçük ama tekrar eden tutarsızlıklar beliriyor; yanlış yorum, ya fırsat kaybı ya da kültürel maliyet doğurabilir.",
    duration: "10 dk",
    difficulty: "Orta",
    format: "Hibrit",
    hedef: "Belirsiz referans sinyalini önyargıya düşmeden ama yüzeyselleştirmeden değerlendirmek.",
    surprise:
      "İşe alım yöneticisi adayı hızla kapatmak istiyor ve referans tutarsızlığını 'iletişim tarzı farkı' diye küçümsüyor.",
    kazanimlar: ["referans analizi", "kanıt temelli değerlendirme", "yönetici hizalama"],
    briefing:
      "Aday mülakatlarda güçlü, ekipte heyecan yaratmış durumda ve süreç kapanışa yakın. Ancak referans aramalarında ortaya çıkan küçük ifadeler bir araya gelince rol sahipliği ve iş birliği tarzı konusunda soru işareti doğuruyor. Tek bir kırmızı bayrak yok; sorun, küçük sinyallerin bir örüntü oluşturup oluşturmadığı. Burada İK'nın değeri, ya gereksiz şüphe üretmek ya da hız baskısına teslim olmak değil; belirsiz veriyi ölçülü bir karar çerçevesine çevirebilmektir.",
    ilkAdimlar: [
      "tekil yorum yerine sinyal örüntüsü ara",
      "işe alım yöneticisini veri kalitesine hizala",
      "kararı referans dedikodusu değil davranışsal risk üstünden kur",
    ],
    degerlendirmeBasliklari: ["kanıt değerlendirme", "hizalama", "risk muhakemesi"],
    finalCoaching:
      "İK için referans kontrolü bir formalite değil, davranışsal risk doğrulama aracıdır. Güçlü profesyonel, belirsiz sinyali ne büyütür ne yok sayar; örüntüye çevirir.",
    choiceTitle: "Referans sinyalini okuma",
    choicePrompt: "Küçük ama tekrar eden tutarsızlıklar varken ilk yaklaşımın ne olur?",
    choiceHelper:
      "Burada karar, tek referansın hoşuna gitmemesi değil; tekrar eden sinyalin rol riski olup olmadığını anlamaktır.",
    choiceOptions: [
      {
        id: "pattern-check",
        label: "Tutarsızlığı davranış örüntüsü olarak test eder, ek doğrulama sorularıyla bağlam toplamayı seçerim.",
        outcome: "Sinyal, önyargıdan ayrılıp savunulabilir bir değerlendirme başlığına dönüşür.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "discount-noise",
        label: "Aday genel olarak güçlü olduğu için referans farkını ikincil kabul eder, süreci kapatırım.",
        outcome: "Hız korunur ama görünmeyen ekip maliyeti gözden kaçabilir.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
      {
        id: "reject-fast",
        label: "Belirsizliği risk kabul edip adayı hızlıca elerim.",
        outcome: "Koruyucu görünür fakat veri kalitesi yetersizken aşırı tepki olabilir.",
        puanEtkisi: "orta",
        score: 3,
      },
      {
        id: "delegate-manager",
        label: "Kararı işe alım yöneticisine bırakır, İK olarak yalnızca referans notunu paylaşırım.",
        outcome: "Sorumluluk dağılır ve ortak karar kalitesi zayıflar.",
        puanEtkisi: "düşük",
        score: 1,
      },
    ],
    choiceHint: "Belirsiz referans bilgisini yapılandırma becerisi ölçülür.",
    openTitle: "İşe alım yöneticisi hizalama mesajı",
    openPrompt:
      "İşe alım yöneticisine, neden süreci durdurmadan ama otomatik kapatmadan bir ara doğrulama yapmak istediğini nasıl anlatırsın?",
    openHelper:
      "Süreç yavaşlatıyor gibi görünmeden; bu ek adımın ilerideki ekip maliyetini azaltacağını anlat.",
    openPlaceholder:
      "Örnek: Adayı kaybetmek istemediğimizi biliyorum; ancak iki ayrı referansta tekrar eden şu örüntü, ileride yönetim maliyeti yaratabilir. Bu yüzden kısa bir doğrulama turu öneriyorum...",
    openHint: "Yönetici hizalaması ve risk anlatımı değerlendirilir.",
  }),
  createSeededCase({
    id: "case-15",
    slug: "ic-adayda-politik-adalet-gerilimi",
    profession: "İnsan Kaynakları",
    professionSlug: "hr",
    title: "İç adayda politik adalet gerilimi",
    summary:
      "İç aday güçlü destek görüyor; ancak süreçte algılanan kayırma hissi, karar ne olursa olsun kurum içi güveni zedeleme potansiyeli taşıyor.",
    duration: "11 dk",
    difficulty: "İleri",
    format: "Hibrit",
    hedef: "İç aday değerlendirmesinde hem adalet algısını hem yetenek karar kalitesini korumak.",
    surprise:
      "Kararı bekleyen diğer ekip üyeleri sürecin şimdiden belirlenmiş olduğuna inanmaya başlıyor ve söylenti yayılıyor.",
    kazanimlar: ["adalet algısı yönetimi", "iç aday değerlendirmesi", "kurumsal güven"],
    briefing:
      "İç aday süreçleri dışarıdan bakıldığında yalnızca terfi ya da görev değişimi gibi görünür. Oysa çoğu zaman kurum içi adalet algısının en görünür sınavıdır. Bu vakada adayın güçlü destekçileri var, fakat süreç tasarımı yeterince şeffaf görünmediği için ekipte kararın önceden verildiği hissi oluşuyor. Sorun yalnızca doğru adayı seçmek değil; doğru adayı seçsen bile güveni kaybetmemek. İK'nın burada kurduğu mekanizma, gelecekteki bağlılık ve yetenek hareketliliği üzerinde doğrudan iz bırakacak.",
    ilkAdimlar: [
      "karar sürecini kişiden bağımsız kriterlere yeniden bağla",
      "şeffaflık ile mahremiyet dengesini kur",
      "algı yönetimini resmi süreç tasarımının parçası yap",
    ],
    degerlendirmeBasliklari: ["adalet", "süreç tasarımı", "kurumsal güven"],
    finalCoaching:
      "İç aday dosyalarında hatalar çoğu zaman yanlış kişiyi seçmekten değil, doğru kişiyi yanlış süreçle seçmekten doğar. Adalet algısı, sonuçtan bağımsız bir performans alanıdır.",
    choiceTitle: "Adalet algısını yönetme",
    choicePrompt: "İç aday lehine politik ağırlık hissedilirken ilk İK refleksin ne olur?",
    choiceHelper:
      "Burada amaç baskıyı yok saymak değil; karar mimarisini baskıya rağmen savunulabilir hale getirmektir.",
    choiceOptions: [
      {
        id: "restate-criteria",
        label: "Süreci net kriterler, aynı değerlendirme adımları ve kayıtlanmış karar noktalarıyla yeniden çerçevelerim.",
        outcome: "Karar kişisel etkiden çıkıp görünür kurumsal standarda yaklaşır.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "keep-quiet",
        label: "Süreci içeride büyütmemek için sessiz ilerletir, sonuç açıklanana kadar görünürlüğü azaltırım.",
        outcome: "Gerginlik anlık azalır ama söylenti boşluğu büyüyebilir.",
        puanEtkisi: "orta",
        score: 2,
      },
      {
        id: "back-sponsor",
        label: "Güçlü sponsorun desteğini fiili karar işareti kabul eder, süreci hızla kapatırım.",
        outcome: "Hız sağlar fakat adalet algısı ciddi biçimde aşınır.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "pause-entirely",
        label: "Algı sorunu var diye süreci tamamen durdurur, uzun bir bekleme ve yeniden tasarım sürecine geçerim.",
        outcome: "Koruyucu görünür ama gereksiz duraksama yetenek ve güven maliyeti yaratabilir.",
        puanEtkisi: "orta-altı",
        score: 3,
      },
    ],
    choiceHint: "Adalet algısını süreç tasarımına çevirme becerisi ölçülür.",
    openTitle: "Ekip iletişimi çerçevesi",
    openPrompt:
      "Karar çıkmadan önce ekibe, sürecin adil ve standart ilerlediğini nasıl anlatırsın? Neyi söylersin, neyi söylemezsin?",
    openHelper:
      "Şeffaflık, tüm ayrıntıları dökmek değil; güven üretmek için gerekli sınırları doğru seçmektir.",
    openPlaceholder:
      "Örnek: Kişisel aday bilgilerine girmeden, tüm adayların aynı kriterlerle ilerlediğini ve kararın hangi aşamalardan geçeceğini açıklarım...",
    openHint: "Kurumsal güven dili ve sınır yönetimi değerlendirilir.",
  }),
  createSeededCase({
    id: "case-16",
    slug: "tedarikci-cutoverinda-geri-donus-karari",
    profession: "Proje ve Operasyon",
    professionSlug: "operations",
    title: "Tedarikçi cutover'ında geri dönüş kararı",
    summary:
      "Canlı geçiş penceresi açılmışken entegrasyon hataları beliriyor; devam etmek ile geri dönmek arasındaki karar, teknik kadar itibar ve teslim sözü riski taşıyor.",
    duration: "13 dk",
    difficulty: "İleri",
    format: "Kriz simülasyonu",
    hedef: "Cutover sırasında geri dönüş kararını duygusal değil eşik temelli ve paydaş yönetimli vermek.",
    surprise:
      "Üst yönetim canlıya çıkışın ertelenmesini istemiyor; ancak sahadaki ekip, veri tutarsızlığının müşteri etkisine dönüşmesinden endişeli.",
    kazanimlar: ["go/no-go kararı", "kriz iletişimi", "eşik yönetimi"],
    briefing:
      "Geçiş penceresi dar ve herkes aylarca bu an için çalıştı. Bu yüzden 'devam etme baskısı' teknik veriden daha yüksek sesle konuşuyor. Oysa birkaç kritik entegrasyon hatası, canlıya çıkıldığında geri döndürmesi pahalı bir müşteri etkisi yaratabilir. Burada sorun cesaret değil; hangi eşikte devam kararının artık inatçılık olduğunu görebilmek. Operasyon liderliği, ilerleme baskısını reddetmeden ama ona teslim de olmadan net karar çerçevesi kurmalıdır.",
    ilkAdimlar: [
      "go/no-go eşiklerini görünür kıl",
      "müşteri etkisini yalnızca teknik ekibe bırakma",
      "geri dönüş kararını itibar kaybı değil kontrollü liderlik olarak çerçevele",
    ],
    degerlendirmeBasliklari: ["karar kalitesi", "kriz iletişimi", "risk dengesi"],
    finalCoaching:
      "İyi operasyon lideri, zor kararı geç veren değil; eşik görünür olduğunda geri dönmeyi kurumsal olgunluk olarak taşıyabilen kişidir.",
    choiceTitle: "Go / no-go eşiği",
    choicePrompt: "Canlı geçiş penceresinde kritik entegrasyon hatası belirince ilk yönetsel çerçeven ne olur?",
    choiceHelper:
      "Kararın teknik ayrıntıdan ibaret olmadığını; müşteri etkisi, veri bütünlüğü ve toparlama maliyetiyle birlikte okunması gerektiğini unutma.",
    choiceOptions: [
      {
        id: "threshold-board",
        label: "Önceden tanımlı eşiklere göre hızlı bir go/no-go masası kurar, veri bütünlüğünü ana kriter yaparım.",
        outcome: "Karar kişisel cesaret değil, görünür eşik üzerinden verilir.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "push-through",
        label: "Emek ve tarih baskısını ağır basan faktör kabul eder, küçük hataların canlıda düzeltileceğini varsayarak devam ederim.",
        outcome: "Takvim korunur ama müşteri etkisi ve geri alma maliyeti sertleşebilir.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "delegate-tech",
        label: "Kararı tamamen teknik ekip önerisine bırakır, yönetim çerçevesi kurmam.",
        outcome: "Teknik doğruluk korunabilir fakat kurumsal sahiplik ve iletişim zayıflar.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
      {
        id: "pause-evaluate",
        label: "Kısa bir kontrollü duraklama ile veri bütünlüğü ve müşteri etkisini tekrar tartar, sonra karar veririm.",
        outcome: "Takvim baskısı artar ama geri dönüş kararı daha savunulabilir hale gelir.",
        puanEtkisi: "orta-yüksek",
        score: 4,
      },
    ],
    choiceHint: "Go/no-go eşik mantığı ve liderlik kalibrasyonu ölçülür.",
    openTitle: "Üst yönetime karar notu",
    openPrompt:
      "Üst yönetime, neden geri dönüş ya da kontrollü duraklama önerdiğini kısa ve karar verilebilir bir notla anlat.",
    openHelper:
      "Teknik detay boğmadan; kararın müşteri, itibar ve toparlama maliyeti etkisini tek çerçevede kur.",
    openPlaceholder:
      "Örnek: Mevcut hata seviyesi yalnızca teknik kusur değil, canlı veri güvenilirliği riski. Bu nedenle iki seçenek var: şimdi geri dönüp şu kaybı almak ya da devam edip şu daha büyük riski üstlenmek...",
    openHint: "Üst yönetim dili ve kriz altında karar netliği değerlendirilir.",
  }),
  createSeededCase({
    id: "case-17",
    slug: "sinir-otesi-lansmanda-gumruk-darbogazi",
    profession: "Proje ve Operasyon",
    professionSlug: "operations",
    title: "Sınır ötesi lansmanda gümrük darboğazı",
    summary:
      "Lansman takvimi sabitlenmişken sevkiyatlar gümrükte sıkışıyor; alternatifler tarih, maliyet ve marka vaadi arasında sert tavizler doğuruyor.",
    duration: "12 dk",
    difficulty: "Orta",
    format: "Kriz simülasyonu",
    hedef: "Lansman baskısı altında lojistik darboğazı saklamadan, tavizleri açık seçeneklere dönüştürmek.",
    surprise:
      "Pazarlama ekibi kampanyayı durdurmak istemiyor; fakat kısmi ürün varlığıyla çıkış yapılırsa müşteri deneyimi parçalı kalabilir.",
    kazanimlar: ["senaryo planlama", "çapraz ekip yönetimi", "taviz şeffaflığı"],
    briefing:
      "Uluslararası lansmanlar çoğu zaman takvim odaklı görünür; fakat tek bir lojistik kırılma tüm marka deneyimini etkileyebilir. Sevkiyatların gümrükte sıkışması yalnızca operasyon problemi değildir. Pazarlama vaatleri, satış planı ve müşteri deneyimi aynı anda etkilenir. Kötü liderlik bu tür durumlarda veriyi saklar ya da tek taraflı karar verir. Güçlü liderlik ise eksik iyiyi saklamadan, alternatiflerin gerçek bedelini herkesin görebileceği bir karar masasına dönüştürür.",
    ilkAdimlar: [
      "tarih, maliyet ve deneyim tavizini ayrı sütunlarda konuş",
      "çapraz ekipleri aynı gerçeklikte hizala",
      "yarım lansmanın marka etkisini görünür kıl",
    ],
    degerlendirmeBasliklari: ["senaryo üretimi", "paydaş hizalama", "icra netliği"],
    finalCoaching:
      "Operasyonda güven, kötü haber vermemekten değil; kötü haberi seçenekleriyle birlikte erken verebilmekten doğar. Lansman krizinde farkı bu yaratır.",
    choiceTitle: "Lansman darboğazını çerçeveleme",
    choicePrompt: "Gümrük sıkışıklığı netleştiğinde ilk yönetim masanı nasıl kurarsın?",
    choiceHelper:
      "Hedef yalnızca durum raporu atmak değil; pazarlama, satış ve operasyon için aynı karar zemini oluşturmaktır.",
    choiceOptions: [
      {
        id: "tradeoff-matrix",
        label: "Tarih, maliyet ve müşteri deneyimi tavizlerini içeren açık bir senaryo matrisi çıkarırım.",
        outcome: "Tartışma duygudan çıkıp görünür tavizler üzerinden yapılır.",
        puanEtkisi: "yüksek",
        score: 5,
      },
      {
        id: "protect-launch-date",
        label: "Ne pahasına olursa olsun tarihi korumayı ana hedef yapar, kısmi stokla çıkışı zorlarım.",
        outcome: "Takvim korunabilir ama parçalı deneyim marka vaadini yaralayabilir.",
        puanEtkisi: "orta-altı",
        score: 2,
      },
      {
        id: "delay-silently",
        label: "Sorun çözülene kadar iletişimi minimumda tutar, dış yüzü değiştirmeden içeride toparlamaya çalışırım.",
        outcome: "Kısa süreli sakinlik yaratır ama güven erozyonu için zemin hazırlar.",
        puanEtkisi: "düşük",
        score: 1,
      },
      {
        id: "split-launch",
        label: "Pazarları ve kanalları bölerek kontrollü kısmi lansman senaryosu kurgularım.",
        outcome: "Takvimin bir kısmı korunur; ancak deneyim eşitsizliği dikkatle yönetilmelidir.",
        puanEtkisi: "orta-yüksek",
        score: 4,
      },
    ],
    choiceHint: "Taviz şeffaflığı ve çapraz ekip düşünme becerisi ölçülür.",
    openTitle: "Çapraz ekip karar notu",
    openPrompt:
      "Pazarlama, satış ve operasyonu aynı masada hizalamak için kısa bir karar notu yaz. Hangi tavizleri görünür kılarsın?",
    openHelper:
      "Herkesi memnun etmeye çalışma; hangi seçeneğin hangi bedeli getirdiğini net biçimde yaz.",
    openPlaceholder:
      "Örnek: Üç senaryomuz var. Tarihi korursak şu deneyim kaybını alıyoruz; gecikirsek şu gelir kaybını, bölünmüş çıkış yaparsak şu operasyon maliyetini...",
    openHint: "Çapraz ekip hizalama ve taviz anlatımı değerlendirilir.",
  }),
);

const scenarioMetadataBySlug: Record<string, ScenarioMetadata> = {
  "gece-nobetinde-kotulesme": {
    trackKey: "track-healthcare-acute-escalation",
    level: 1,
    primaryCompetency: "klinik muhakeme",
    secondaryCompetencies: ["erken eskalasyon", "yakın iletişimi"],
    estimatedDepth: "orta",
  },
  "ameliyat-sonrasi-sessiz-kanama": {
    trackKey: "track-healthcare-acute-escalation",
    level: 2,
    primaryCompetency: "klinik muhakeme",
    secondaryCompetencies: ["post-op risk", "ekip iletişimi"],
    estimatedDepth: "derin",
  },
  "sepsis-yaniti-yaniltici-rahatlama": {
    trackKey: "track-healthcare-acute-escalation",
    level: 3,
    primaryCompetency: "klinik muhakeme",
    secondaryCompetencies: ["devir-teslim", "risk kalibrasyonu"],
    estimatedDepth: "derin",
  },
  "gec-aciklanan-delil": {
    trackKey: "track-legal-evidence-strategy",
    level: 1,
    primaryCompetency: "delil stratejisi",
    secondaryCompetencies: ["müvekkil yönetimi", "usul riski"],
    estimatedDepth: "orta",
  },
  "ihtiyati-tedbirde-eksik-belge-baskisi": {
    trackKey: "track-legal-evidence-strategy",
    level: 2,
    primaryCompetency: "delil stratejisi",
    secondaryCompetencies: ["usul stratejisi", "zaman baskısı"],
    estimatedDepth: "derin",
  },
  "yurt-disi-sozlesmede-yetki-kaydi-tuzagi": {
    trackKey: "track-legal-evidence-strategy",
    level: 3,
    primaryCompetency: "delil stratejisi",
    secondaryCompetencies: ["sözleşme riski", "iç paydaş yönetimi"],
    estimatedDepth: "orta",
  },
  "satin-alma-duraksamasi": {
    trackKey: "track-sales-stakeholder-traction",
    level: 1,
    primaryCompetency: "paydaş analizi",
    secondaryCompetencies: ["itiraz yönetimi", "keşif"],
    estimatedDepth: "orta",
  },
  "guvenlik-incelemesinde-gorunmeyen-red-hatti": {
    trackKey: "track-sales-stakeholder-traction",
    level: 2,
    primaryCompetency: "paydaş analizi",
    secondaryCompetencies: ["güven inşası", "teknik itiraz"],
    estimatedDepth: "derin",
  },
  "champion-devrinde-kaybolan-sahiplik": {
    trackKey: "track-sales-stakeholder-traction",
    level: 3,
    primaryCompetency: "paydaş analizi",
    secondaryCompetencies: ["sponsorluk", "momentum yönetimi"],
    estimatedDepth: "orta",
  },
  "adayla-zorlayici-gorusme": {
    trackKey: "track-hr-fair-decisioning",
    level: 1,
    primaryCompetency: "insan kararı",
    secondaryCompetencies: ["davranışsal analiz", "aday iletişimi"],
    estimatedDepth: "orta",
  },
  "referans-kontrolunde-gorunmeyen-tutarsizlik": {
    trackKey: "track-hr-fair-decisioning",
    level: 2,
    primaryCompetency: "insan kararı",
    secondaryCompetencies: ["kanıt değerlendirme", "yönetici hizalama"],
    estimatedDepth: "orta",
  },
  "ic-adayda-politik-adalet-gerilimi": {
    trackKey: "track-hr-fair-decisioning",
    level: 3,
    primaryCompetency: "insan kararı",
    secondaryCompetencies: ["adalet algısı", "kurumsal güven"],
    estimatedDepth: "derin",
  },
  "teslimat-cizelgesi-kiriliyor": {
    trackKey: "track-operations-recovery",
    level: 1,
    primaryCompetency: "icra kalitesi",
    secondaryCompetencies: ["paydaş yönetimi", "önceliklendirme"],
    estimatedDepth: "orta",
  },
  "tedarikci-cutoverinda-geri-donus-karari": {
    trackKey: "track-operations-recovery",
    level: 2,
    primaryCompetency: "icra kalitesi",
    secondaryCompetencies: ["go-no-go kararı", "kriz iletişimi"],
    estimatedDepth: "derin",
  },
  "sinir-otesi-lansmanda-gumruk-darbogazi": {
    trackKey: "track-operations-recovery",
    level: 3,
    primaryCompetency: "icra kalitesi",
    secondaryCompetencies: ["senaryo planlama", "çapraz ekip hizalama"],
    estimatedDepth: "orta",
  },
};

const curatedSlugs = new Set(Object.keys(scenarioMetadataBySlug));

function createFallbackOption(professionSlug: string, stepId: string, optionIndex: number): DecisionOption {
  const templates: Record<string, Omit<DecisionOption, "id">> = {
    healthcare: {
      label: "Daha fazla veri toplanana kadar mevcut izlem planını korur, belirgin kötüleşme olursa yeniden değerlendiririm.",
      outcome: "Kısa vadede sakin görünür; ancak erken müdahale fırsatının daralmasına neden olabilir.",
      puanEtkisi: "düşük",
      score: 1,
    },
    legal: {
      label: "Ek veri gelene kadar mevcut çizgiyi korur, stratejiyi resmen değiştirmeden süreci biraz daha izlerim.",
      outcome: "Aceleyi azaltır; fakat geciken stratejik revizyon daha maliyetli olabilir.",
      puanEtkisi: "düşük",
      score: 1,
    },
    sales: {
      label: "Süreci zorlamadan mevcut temasta kalır, karşı tarafın bir sonraki hamlesini beklerim.",
      outcome: "İlişkiyi sakin tutar; ancak görünmeyen direnç kendi kendine çözülmeyebilir.",
      puanEtkisi: "düşük",
      score: 1,
    },
    hr: {
      label: "Ek veri oluşturmadan süreci mevcut çizgide tutar, daha net sinyal gelirse kararımı o zaman değiştiririm.",
      outcome: "Tarafsız görünür ama belirsizlik yönetimi zayıf kalabilir.",
      puanEtkisi: "düşük",
      score: 1,
    },
    operations: {
      label: "Durumu izleyip ekipten yeni veri bekler, şimdilik resmi yön değişikliği açıklamam.",
      outcome: "Ani gerilimi azaltır; fakat karar gecikirse maliyet büyüyebilir.",
      puanEtkisi: "düşük",
      score: 1,
    },
  };

  const template = templates[professionSlug] ?? templates.operations;
  return {
    id: `${stepId}-fallback-${optionIndex}`,
    ...template,
  };
}

function enrichCase(baseCase: FeaturedCase): FeaturedCase {
  const metadata = scenarioMetadataBySlug[baseCase.slug];
  const enrichedSteps = baseCase.sessionSteps.map((step) => {
    if (step.type !== "choice") {
      return step;
    }

    const options = [...(step.options ?? [])];
    while (options.length < 4) {
      options.push(createFallbackOption(baseCase.professionSlug, step.id, options.length + 1));
    }

    return {
      ...step,
      options,
    };
  });

  return {
    ...baseCase,
    sessionSteps: enrichedSteps,
    trackKey: metadata.trackKey,
    level: metadata.level,
    primaryCompetency: metadata.primaryCompetency,
    secondaryCompetencies: metadata.secondaryCompetencies,
    estimatedDepth: metadata.estimatedDepth,
    scenarioId: baseCase.scenarioId ?? `scenario-${baseCase.slug}`,
    scenarioVersionId: baseCase.scenarioVersionId ?? `scenario-version-${baseCase.slug}-v1`,
    versionNumber: baseCase.versionNumber ?? 1,
    changeNote: baseCase.changeNote ?? "Kürasyon sonrası profesyonel vaka seti.",
    publishedAt: baseCase.publishedAt ?? "2026-05-17T00:00:00.000Z",
  };
}

const curatedCases = featuredCases
  .filter((item) => curatedSlugs.has(item.slug))
  .map(enrichCase)
  .sort((a, b) => {
    if (a.professionSlug !== b.professionSlug) {
      return a.professionSlug.localeCompare(b.professionSlug, "tr-TR");
    }

    return (a.level ?? 0) - (b.level ?? 0);
  });

featuredCases.splice(0, featuredCases.length, ...curatedCases);

professions.forEach((profession) => {
  profession.cases = featuredCases.filter((item) => item.professionSlug === profession.slug).length;
});

const visibleCopyFixes: Array<[string, string]> = [
  ["Ã¼", "ü"],
  ["Ãœ", "Ü"],
  ["Ä±", "ı"],
  ["Ä°", "İ"],
  ["Ã¶", "ö"],
  ["Ã–", "Ö"],
  ["Ã§", "ç"],
  ["Ã‡", "Ç"],
  ["ÄŸ", "ğ"],
  ["Äž", "Ğ"],
  ["ÅŸ", "ş"],
  ["Åž", "Ş"],
  ["â€™", "’"],
  ["â€œ", "“"],
  ["â€", "”"],
  ["Â·", "·"],
  ["â€“", "–"],
  ["â€”", "—"],
  ["Ã¢", "â"],
  ["Å", "ş"],
];

function fixVisibleString(value: string) {
  return visibleCopyFixes.reduce((current, [source, target]) => current.split(source).join(target), value);
}

export function normalizeVisibleCopy<T>(value: T): T {
  if (typeof value === "string") {
    return fixVisibleString(value) as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeVisibleCopy(item)) as T;
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, entryValue]) => [
      key,
      normalizeVisibleCopy(entryValue),
    ]);

    return Object.fromEntries(entries) as T;
  }

  return value;
}

export function buildRichCaseProblemNarrative(item: FeaturedCase) {
  return normalizeVisibleCopy([
    `${item.title} vakasında kullanıcı, ilk bakışta dağınık görünen ama birlikte okunduğunda risk üreten bir tabloyla karşılaşır.`,
    `${item.summary}`,
    `Başlangıç bağlamı şudur: ${item.briefing}`,
    `Bu durumun kritikliği, ${item.hedef.toLocaleLowerCase("tr-TR")} ihtiyacından gelir.`,
    `Vaka ilerlerken ekip, zaman baskısı altında ${item.ilkAdimlar[0] ?? "durumu yeniden sınıflandırmak"} zorunda kalır.`,
    `İkinci baskı hattı ${item.ilkAdimlar[1] ?? "görünmeyen riskleri ayırmak"} üzerinden yükselir ve yüzeysel kararlar hızla pahalılaşır.`,
    `Üçüncü katmanda kullanıcıdan ${item.ilkAdimlar[2] ?? "savunulabilir bir sonraki adım kurmak"} beklenir; yalnızca doğru cevabı bilmesi yetmez.`,
    `Ters köşe burada gelir: ${item.surprise}`,
    `Bu nedenle karar kalitesi, özellikle ${item.degerlendirmeBasliklari.join(", ")} başlıklarında görünür hale gelir.`,
    `Vakanın her yeni adımı, önceki seçimin sonucunu sahaya taşır ve kullanıcıyı yeniden “Şimdi ne yaparsın?” sorusuyla baş başa bırakır.`,
  ]);
}

export function buildAdaptiveStepCopy(item: FeaturedCase, currentIndex: number, answers: Record<string, string>) {
  const step = item.sessionSteps[currentIndex];
  if (!step) {
    return null;
  }

  if (currentIndex === 0) {
    return normalizeVisibleCopy(step);
  }

  const previousStep = item.sessionSteps[currentIndex - 1];
  const previousAnswer = answers[previousStep.id];

  if (!previousAnswer) {
    return normalizeVisibleCopy(step);
  }

  if (previousStep.type === "choice") {
    const previousOption = previousStep.options?.find((option) => option.label === previousAnswer);
    if (!previousOption) {
      return normalizeVisibleCopy(step);
    }

    return normalizeVisibleCopy({
      ...step,
      title: `${step.title} · Seçiminin sonrası`,
      prompt: `${previousOption.outcome} Bu yeni tablo altında ${step.prompt.charAt(0).toLocaleLowerCase("tr-TR")}${step.prompt.slice(1)}`,
      helper: `${previousOption.label} yaklaşımını seçtin. Şimdi ölçülen şey, bu tercihin yarattığı yeni baskıyı nasıl yönettiğin.`,
      responseHint: `${step.responseHint} Önceki seçimin sonucu bu adımın bağlamını doğrudan etkiler.`,
    });
  }

  const compactAnswer =
    previousAnswer.length > 160 ? `${previousAnswer.slice(0, 157).trimEnd()}...` : previousAnswer;

  return normalizeVisibleCopy({
    ...step,
    title: `${step.title} · Savunmanın ardından`,
    prompt: `Önceki yaklaşımın şöyleydi: “${compactAnswer}” Şimdi bu savunmayı somut baskı altında ileri taşıman gerekiyor. ${step.prompt}`,
    helper: "Bu aşamada sistem, önceki niyet cümleni daralan bağlam ve daha yüksek hesap verebilirlik altında test ediyor.",
    responseHint: `${step.responseHint} Yanıtın, önceki savunmanı uygulanabilir karara çevirebilmelidir.`,
  });
}

