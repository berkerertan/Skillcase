with inserted_scenarios as (
  insert into public.scenarios (
    slug,
    profession,
    profession_slug,
    title,
    summary,
    duration,
    difficulty,
    format,
    track_key,
    level,
    primary_competency,
    secondary_competencies,
    estimated_depth,
    sort_order
  )
  values
    (
      'gece-nobetinde-kotulesme',
      'Sağlık',
      'healthcare',
      'Gece nöbetinde sessiz kötüleşme',
      'Serviste stabil kabul edilen hasta, dağınık sinyallerle kötüleşmeye başlıyor.',
      '12 dk',
      'İleri',
      'Hibrit',
      'track-healthcare-escalation',
      1,
      'klinik muhakeme',
      array['erken eskalasyon', 'hasta ve ekip iletişimi'],
      'derin',
      10
    ),
    (
      'gec-aciklanan-delil',
      'Hukuk',
      'legal',
      'Geç açıklanan delilin stratejiyi kırması',
      'Dosya stratejisi sabitlenmişken yeni delil geliyor ve tüm dengeyi bozuyor.',
      '10 dk',
      'Orta',
      'Karar ağacı + açık yanıt',
      'track-legal-risk',
      1,
      'stratejik muhakeme',
      array['delil değerlendirme', 'müvekkil yönetimi'],
      'orta',
      20
    ),
    (
      'sepsis-yaniti-yaniltici-rahatlama',
      'Sağlık',
      'healthcare',
      'Sepsis yanıtında yanıltıcı rahatlama',
      'İlk müdahale sonrası görünen toparlanma, ikinci dalga kötüleşmeyi gizleyebilir.',
      '15 dk',
      'İleri',
      'Hibrit',
      'track-healthcare-escalation',
      3,
      'yeniden değerlendirme',
      array['sepsis farkındalığı', 'ekip savunuculuğu'],
      'derin',
      30
    ),
    (
      'ihtiyati-tedbirde-eksik-belge-baskisi',
      'Hukuk',
      'legal',
      'İhtiyati tedbirde eksik belge baskısı',
      'Acil başvuru baskısı varken eksik belge, usul güvenliğini zedeliyor.',
      '14 dk',
      'İleri',
      'Karar ağacı + açık yanıt',
      'track-legal-risk',
      2,
      'usul stratejisi',
      array['belge değerlendirme', 'müvekkil iletişimi'],
      'derin',
      25
    )
  on conflict (slug) do update
  set
    profession = excluded.profession,
    profession_slug = excluded.profession_slug,
    title = excluded.title,
    summary = excluded.summary,
    duration = excluded.duration,
    difficulty = excluded.difficulty,
    format = excluded.format,
    track_key = excluded.track_key,
    level = excluded.level,
    primary_competency = excluded.primary_competency,
    secondary_competencies = excluded.secondary_competencies,
    estimated_depth = excluded.estimated_depth
  returning id, slug
),
inserted_versions as (
  insert into public.scenario_versions (
    scenario_id,
    version_number,
    status,
    content_json,
    change_note
  )
  select
    inserted_scenarios.id,
    1,
    'published',
    case inserted_scenarios.slug
      when 'gece-nobetinde-kotulesme' then
        jsonb_build_object(
          'hedef', 'Belirsiz ama ilerleyici kötüleşmeyi gecikmeden tanımak ve savunulabilir bir ilk yaklaşım kurmak.',
          'surprise', 'Laboratuvar sonucu gecikiyor; hasta yakını yeni bir ilaç öyküsü paylaşıyor.',
          'kazanimlar', jsonb_build_array('klinik önceliklendirme', 'erken eskalasyon', 'stres altında iletişim'),
          'briefing', 'Gece vardiyasında ekip çekirdeği dar ve erken çerçeveleme kritik.',
          'ilkAdimlar', jsonb_build_array('örüntüyü yeniden kur', 'geri dönülemez riskleri ayır', 'ekibi doğru eşiğe taşı'),
          'degerlendirmeBasliklari', jsonb_build_array('klinik muhakeme', 'risk farkındalığı', 'iletişim netliği'),
          'sessionSteps', jsonb_build_array(
            jsonb_build_object(
              'id', 's1',
              'title', 'İlk klinik çerçeve',
              'prompt', 'Hasta taşikardik ve yüzeyel soluyor. İlk çerçeveyi nasıl kurarsın?',
              'type', 'choice',
              'helper', 'Tanı koymaktan önce yanlış güven duygusunu kırman gerekir.',
              'responseHint', 'Erken yeniden sınıflandırma ölçülür.',
              'options', jsonb_build_array(
                jsonb_build_object('id', 'rapid-reframe', 'label', 'ABC yaklaşımıyla trendleri birlikte değerlendiririm.', 'outcome', 'Erken bozulma sinyali görünür olur.', 'puanEtkisi', 'yüksek', 'score', 5),
                jsonb_build_object('id', 'wait-objective', 'label', 'Yeni veri gelene kadar izlem planını korurum.', 'outcome', 'Zaman penceresi daralabilir.', 'puanEtkisi', 'düşük', 'score', 1)
              )
            ),
            jsonb_build_object(
              'id', 's2',
              'title', 'Eskalasyon dili',
              'prompt', 'Kıdemliye yapacağın bildirimi nasıl kurarsın?',
              'type', 'open',
              'helper', 'Risk hipotezini ve neden şimdi destek istediğini görünür kıl.',
              'placeholder', 'Son 15 dakikadaki klinik değişimi şu çerçevede görüyorum...',
              'responseHint', 'Durum özeti ve gerekçelendirme birlikte değerlendirilir.'
            )
          ),
          'finalCoaching', 'Güçlü performans, dramatik çöküşü beklemeden bozulma örüntüsünü tanıyabilmektir.',
          'trackKey', 'track-healthcare-escalation',
          'level', 1,
          'primaryCompetency', 'klinik muhakeme',
          'secondaryCompetencies', jsonb_build_array('erken eskalasyon', 'hasta ve ekip iletişimi'),
          'estimatedDepth', 'derin'
        )
      when 'gec-aciklanan-delil' then
        jsonb_build_object(
          'hedef', 'Yeni delili yalnızca belge olarak değil, dava mimarisi ve müvekkil ilişkisiyle birlikte yönetmek.',
          'surprise', 'Karşı taraf, bilginin sızması halinde itibar baskısını ima ediyor.',
          'kazanimlar', jsonb_build_array('usul riski okuması', 'strateji revizyonu', 'müvekkil güveni'),
          'briefing', 'Yeni delil yalnızca hukuki argümanı değil dosyanın anlatı bütünlüğünü de etkiliyor.',
          'ilkAdimlar', jsonb_build_array('maddi ve usul etkisini ayır', 'neyin net olduğunu belirle', 'baskı alanını stratejiye çevir'),
          'degerlendirmeBasliklari', jsonb_build_array('stratejik muhakeme', 'delil değerlendirme', 'müvekkil yönetimi'),
          'sessionSteps', jsonb_build_array(
            jsonb_build_object(
              'id', 'l1',
              'title', 'İlk sınıflandırma',
              'prompt', 'Yeni delilin etkisini hangi çerçevede sınıflandırırsın?',
              'type', 'choice',
              'helper', 'Mesele delilin iyi ya da kötü olması değil; hangi yapı taşlarını oynattığıdır.',
              'responseHint', 'Stratejik yeniden sınıflandırma ölçülür.',
              'options', jsonb_build_array(
                jsonb_build_object('id', 'material-procedural', 'label', 'Maddi ve usul etkisini birlikte sınıflandırırım.', 'outcome', 'Dosya mimarisini yeniden okumaya başlarsın.', 'puanEtkisi', 'yüksek', 'score', 5),
                jsonb_build_object('id', 'narrow-content', 'label', 'Belgenin içeriğine odaklanır, stratejiyi sonra değerlendiririm.', 'outcome', 'Stratejik zaman kaybı doğabilir.', 'puanEtkisi', 'orta', 'score', 3)
              )
            ),
            jsonb_build_object(
              'id', 'l2',
              'title', 'Müvekkile ilk temas',
              'prompt', 'Müvekkile ilk kısa bilgilendirmede kontrol hissini nasıl korursun?',
              'type', 'open',
              'helper', 'Gelişmeyi saklama ama doğrulanmamış sonucu kesinleştirme.',
              'placeholder', 'Yeni gelişmenin olası etkisini şu üç başlıkta görüyorum...',
              'responseHint', 'Müvekkil güveni ve ihtiyatlı dil birlikte değerlendirilir.'
            )
          ),
          'finalCoaching', 'Güçlü hukuk performansı, yeni delili sadece belge olarak okumamakla başlar.',
          'trackKey', 'track-legal-risk',
          'level', 1,
          'primaryCompetency', 'stratejik muhakeme',
          'secondaryCompetencies', jsonb_build_array('delil değerlendirme', 'müvekkil yönetimi'),
          'estimatedDepth', 'orta'
        )
      when 'sepsis-yaniti-yaniltici-rahatlama' then
        jsonb_build_object(
          'hedef', 'İlk iyileşme sinyalini nihai stabilizasyon sanmadan, yeniden kötüleşme riskini öngören izlem ve iletişim planı kurmak.',
          'surprise', 'Laktat düşmüyor; aynı anda alt seviyeli yatağa çıkarma baskısı oluşuyor.',
          'kazanimlar', jsonb_build_array('yeniden değerlendirme disiplini', 'sepsis farkındalığı', 'ekip savunuculuğu'),
          'briefing', 'İlk tedavi sonrası görünen rahatlama, gerçek fizyolojik toparlanmayı maskeleyebilir.',
          'ilkAdimlar', jsonb_build_array('görüntü ile fizyolojiyi ayır', 'yeniden kötüleşme eşiğini kur', 'güvenli yatış kararını savun'),
          'degerlendirmeBasliklari', jsonb_build_array('klinik önceliklendirme', 'yeniden değerlendirme', 'savunuculuk'),
          'sessionSteps', jsonb_build_array(
            jsonb_build_object(
              'id', 'hc3-1',
              'title', 'Toparlanma yorumunu kurma',
              'prompt', 'Hasta ilk müdahaleden sonra daha sakin görünürken tabloyu nasıl yeniden sınıflandırırsın?',
              'type', 'choice',
              'helper', 'Görünen rahatlama ile fizyolojik düzelmeyi aynı şey sanmak ikinci risk halkasını kaçırmana yol açabilir.',
              'responseHint', 'Erken iyileşme ile kalıcı stabilizasyonu ayırma becerisi ölçülür.',
              'options', jsonb_build_array(
                jsonb_build_object('id', 'trend-first', 'label', 'Vital trend, perfüzyon, laktat ve idrar çıkışını birlikte okuyup iyileşmenin kalıcılığını yeniden çerçevelerim.', 'outcome', 'Görüntüye değil fizyolojik örüntüye odaklanırsın.', 'puanEtkisi', 'yüksek', 'score', 5),
                jsonb_build_object('id', 'visual-comfort', 'label', 'Klinik görünüm daha iyi olduğu için müdahaleyi başarılı kabul ederim.', 'outcome', 'İkinci dalga kötüleşme riski arka planda büyüyebilir.', 'puanEtkisi', 'orta-altı', 'score', 2)
              )
            ),
            jsonb_build_object(
              'id', 'hc3-2',
              'title', 'Yatak baskısına yanıt',
              'prompt', 'Alt seviyeli yatağa çıkarma baskısı oluştuğunda nasıl bir savunma kurarsın?',
              'type', 'open',
              'helper', 'Kararını yalnızca his üzerinden değil; risk eşiği ve kısa süreli izlem planı üzerinden savun.',
              'placeholder', 'Şu an görünen rahatlamaya rağmen laktat ve perfüzyon dinamiği güvenli alt basamak için yeterli değil...',
              'responseHint', 'Risk savunusu ve ekip dili birlikte değerlendirilir.'
            )
          ),
          'finalCoaching', 'Güçlü performans, ilk rahatlama işaretine kapılıp resmi kapatmamakla ortaya çıkar.',
          'trackKey', 'track-healthcare-escalation',
          'level', 3,
          'primaryCompetency', 'yeniden değerlendirme',
          'secondaryCompetencies', jsonb_build_array('sepsis farkındalığı', 'ekip savunuculuğu'),
          'estimatedDepth', 'derin'
        )
      when 'ihtiyati-tedbirde-eksik-belge-baskisi' then
        jsonb_build_object(
          'hedef', 'Acil hukuki aksiyon baskısı altında eksik belgeyle hareket etmenin usul, itibar ve müvekkil ilişkisi maliyetini birlikte yönetmek.',
          'surprise', 'Eksik kalan belgenin birkaç saat içinde gelebileceği söylenirken, sosyal medyada teyitsiz bir hamle bilgisi dolaşıyor.',
          'kazanimlar', jsonb_build_array('usul güvenliği', 'belge yeterliliği', 'acil karar muhakemesi'),
          'briefing', 'Tedbir başvurusu acil görünüyor; ancak kritik belge seti tamamlanmış değil.',
          'ilkAdimlar', jsonb_build_array('eksik belgenin etkisini netleştir', 'aciliyet ile ret riski dengesini kur', 'müvekkile gerçek takası anlat'),
          'degerlendirmeBasliklari', jsonb_build_array('usul stratejisi', 'belge değerlendirme', 'müvekkil iletişimi'),
          'sessionSteps', jsonb_build_array(
            jsonb_build_object(
              'id', 'l3-1',
              'title', 'Başvuru eşiği',
              'prompt', 'Eksik belge varken tedbir başvurusuna hangi mantıkla karar verirsin?',
              'type', 'choice',
              'helper', 'Soru yalnızca bugün mü yarın mı değil; ret sonrası ikinci derece etkiyi de tartmayı gerektirir.',
              'responseHint', 'Usul güvenliği ile aciliyet dengesini kurma becerisi ölçülür.',
              'options', jsonb_build_array(
                jsonb_build_object('id', 'map-gaps-first', 'label', 'Eksik belgenin hangi unsuru zayıflattığını çıkarır, başvurunun bugünkü ve birkaç saat sonraki güç farkını netleştiririm.', 'outcome', 'Acele ile pasiflik arasındaki kararı çıplak risklerle tartarsın.', 'puanEtkisi', 'yüksek', 'score', 5),
                jsonb_build_object('id', 'rush-now', 'label', 'Karşı tarafın olası hamlesini öne koyar, belge eksikliğine rağmen derhal başvuru yaparım.', 'outcome', 'Atak görünür; ancak ret halinde maliyet büyüyebilir.', 'puanEtkisi', 'orta', 'score', 2)
              )
            ),
            jsonb_build_object(
              'id', 'l3-2',
              'title', 'Müvekkile çerçeve',
              'prompt', 'Müvekkile, hemen başvuru isteğinin neden düşündüğü kadar basit olmadığını nasıl anlatırsın?',
              'type', 'open',
              'helper', 'Tonun frenleyici ama pasif görünmemeli; risk, ihtimal ve alternatif planı aynı çerçevede sun.',
              'placeholder', 'Acil hareket etme refleksini anlıyorum; ancak şu belge eksikliği başvurunun yalnızca gücünü değil ret halinde sonraki zemini de etkileyebilir...',
              'responseHint', 'Risk iletişimi ve stratejik güven verme birlikte değerlendirilir.'
            )
          ),
          'finalCoaching', 'İyi hukuk performansı, eksik kayıtla hareket etmenin görünmeyen maliyetini de hesaplayabilmektir.',
          'trackKey', 'track-legal-risk',
          'level', 2,
          'primaryCompetency', 'usul stratejisi',
          'secondaryCompetencies', jsonb_build_array('belge değerlendirme', 'müvekkil iletişimi'),
          'estimatedDepth', 'derin'
        )
      else '{}'::jsonb
    end,
    'İlk yayın seed kaydı'
  from inserted_scenarios
  on conflict do nothing
  returning id, scenario_id
)
update public.scenarios s
set
  current_version_id = v.id,
  published_at = now()
from inserted_versions v
where s.id = v.scenario_id;
