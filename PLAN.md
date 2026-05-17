# Skillcase - Proje Plani

## Ajan Baglami
Skillcase, coklu meslek alanina hitap eden ve YZ ile desteklenen mobil bir profesyonel simulasyon uygulamasidir. Profesyoneller, ogrenciler ve kurum ici egitim ekipleri icin ciddi bir karar pratigi platformu gibi hissettirmelidir.

Uygulama MedCase benzeri bir yapi izler: kullanici uzmanlik alani secer, dinamik vakalara girer, karar verir, kritik anlara yanit verir, skor alir ve profesyonel geri bildirim gorur.

Kisa gelistirme baglami `AGENT.md` dosyasinda yer alir. Bu dosya ise urun ve mimari icin daha kapsamli referanstir.

## Product Vision
Build a professional simulation platform where users practice realistic workplace cases across multiple domains.

The product should help users improve:
- decision quality
- communication
- risk awareness
- ethical judgment
- domain accuracy
- structured problem solving

The experience should be professional and credible, not casual or game-like. Gamification can exist through scores, progress, and levels, but the tone should remain serious and useful.

## Target Audience
- Professionals who want to sharpen decision-making skills.
- Students preparing for real-world professional scenarios.
- New graduates entering domain-specific roles.
- Companies or training teams that may later use custom case packs.

## Default Professions
- saglik
- hukuk
- satis
- insan kaynaklari
- proje/operasyon yonetimi

The architecture should support all of these from the start. The MVP can launch with only 2 domains containing deeper content.

## Core User Flow
1. User opens the app.
2. User signs in or creates an account.
3. User selects a profession or expertise area.
4. User sees a case library filtered by profession.
5. User starts a case.
6. App presents the context, role, actors, and objective.
7. User makes option-based decisions.
8. Critical moments ask for open-text professional responses.
9. AI may respond as a character or analyze the user's answer.
10. Scenario may introduce a surprise event or changed condition.
11. User completes the case.
12. App calculates score and sub-scores.
13. App returns a professional feedback report.
14. User progress and competency trends are updated.

## Technical Architecture
### Mobile App
- Use React Native + Expo.
- Use TypeScript.
- Use expo-router for navigation.
- Keep UI components lightweight and custom in MVP unless a strong need for a UI library appears.
- Keep screens focused on real app workflows, not marketing pages.
- Prefer readable, dense, professional layouts over decorative UI.

### Backend
- Use Supabase as the default backend.
- Use PostgreSQL for relational data.
- Use Supabase Auth for account management.
- Use Supabase Storage for images, actor avatars, profession assets, and optional case attachments.
- Use Supabase Edge Functions for AI calls and secure server-side logic.
- Avoid opening a separate monolithic backend service in the MVP unless operational complexity forces it later.
- Keep deployment simple: one Supabase project should cover auth, database, storage, and first backend functions.
- If a heavier API layer is needed later, add it only for queue-heavy AI workflows, enterprise rules, or long-running jobs.

### AI Service
- Mobile app must call our backend/API, not an AI provider directly.
- Backend owns AI provider keys, prompts, guardrails, and response validation.
- AI requests should receive scoped case context, user actions, and evaluation criteria.
- AI outputs should be stored when needed for auditability and feedback history.

### Analytics and Monitoring
- MVP can begin with event tables in Supabase.
- Track case start, case completion, decision choices, scores, and feedback generation.
- Add PostHog, Firebase Analytics, or Sentry later if product usage justifies it.

### Payments
- Payment is not required for the first implementation.
- Keep the architecture compatible with future subscriptions.
- RevenueCat or native in-app purchases can be evaluated later for premium case packs.

### Admin Panel
- Admin panel is out of MVP scope.
- Early scenario content can be managed through JSON seed files or direct database records.
- Later, a web admin panel can manage professions, scenarios, versions, scoring rules, and case publishing.

## App Modules
- Auth Module: sign up, sign in, session, profile bootstrap.
- Profession Module: profession list, selected profession, profession-based case filtering.
- Content Module: scenario metadata, categories, difficulty, estimated duration, tags.
- Scenario Engine: runs phases, nodes, decisions, open responses, and scenario state.
- Decision Engine: handles option decisions, branching, and deterministic outcomes.
- AI Service: character replies, open-response analysis, and final feedback personalization.
- Scoring Engine: calculates total score and competency sub-scores.
- Progress Module: completed cases, score history, competency trends, streaks or levels if useful.
- Subscription Module: future premium access and usage limits.

## Scenario Schema
Scenario content must be structured and versioned.

Recommended top-level structure:
- `meta`: title, profession, difficulty, duration, tags, category.
- `context`: opening situation, user role, constraints, initial facts.
- `actors`: people, organizations, patients, customers, managers, or opposing parties.
- `objectives`: success goals and expected professional outcomes.
- `phases`: ordered scenario stages.
- `decision_points`: multiple-choice or option-based decisions.
- `open_response_points`: moments where user writes a longer professional answer.
- `twists`: surprise developments or condition changes.
- `evaluation_rules`: deterministic scoring criteria and expected actions.
- `feedback_template`: structure for final professional feedback.

Scenario records should separate metadata from versioned scenario content. User attempts must reference the scenario version played.

## Scenario Content Standards
- Every case must sound like it belongs to a real professional environment, not a simplified teaching toy.
- Vocabulary must match the profession. Use domain-specific language, realistic stakeholder framing, and credible operational detail.
- The opening case problem should usually be written as a dense 8-10 sentence narrative or equivalent structured block that explains:
  - what is happening
  - why it started
  - why it is now critical
  - how it is progressing
  - which stakeholders are affected
  - what hidden risk or ambiguity is present
- Cases must challenge judgment, prioritization, communication, and tradeoff management at the same time.
- The user should feel cognitive pressure: incomplete information, timing pressure, conflicting incentives, and second-order consequences.
- Cases should not feel shallow or obvious. At least one layer of ambiguity, hidden risk, or non-obvious stakeholder tension should exist.
- Some scenarios should contain a controlled "reverse angle" moment where the seemingly correct path creates a new complication.
- Open-response prompts must invite structured professional reasoning, not generic motivational language.
- Choice options must avoid cartoonishly right or wrong wording. Even weaker options should sound superficially plausible.
- Core case interaction pattern:
  - present the opening case problem
  - ask a 4-5 option decision question
  - show the consequence of the selected option
  - evolve the next question based on that consequence
  - repeat with a mix of choice and open-response questions depending on difficulty
- Final coaching should reflect expert-level expectations and explain why a stronger path is stronger.
- New case content should be reviewed against this standard before being accepted into the library.

## Data Model Direction
Expected core tables:
- `users`
- `profiles`
- `professions`
- `scenarios`
- `scenario_versions`
- `scenario_attempts`
- `attempt_steps`
- `scores`
- `feedback_reports`

`scenarios` should hold stable metadata. `scenario_versions` should hold versioned JSON content. `scenario_attempts` should record user sessions and link to the exact version.

## AI Rules
- AI is controlled support, not the source of truth.
- AI may generate character responses.
- AI may analyze open-text answers.
- AI may identify missing risks or weak reasoning.
- AI may personalize final feedback.
- AI must not fully control scenario branching.
- AI must not be the only scorer.
- AI must not invent professional rules without scenario criteria.
- AI prompts and keys must never be shipped in the mobile app.
- AI should operate within explicit case context and evaluation rules.

Preferred model: deterministic scenario and scoring core, AI-powered expression and coaching layer.

## Scoring and Feedback
Total score should be calculated out of 100.

Recommended sub-scores:
- problem analysis
- decision quality
- communication
- risk awareness
- ethical judgment
- domain accuracy
- efficiency

Final feedback should include:
- total score
- sub-score breakdown
- what the user did well
- what the user missed
- ideal or stronger approach
- next improvement recommendation
- optional similar case recommendation

Feedback tone must be professional, direct, and educational. It should not shame the user or feel like a casual game result.

## Hard Rules
- One app, multiple professions.
- Shared scenario engine.
- Profession-specific behavior belongs in content, config, rules, and evaluation criteria.
- Do not embed case content directly in screen logic.
- Do not expose AI secrets or prompts in the mobile app.
- Keep deterministic scoring as the main scoring authority.
- Use AI to enrich interaction and feedback.
- Keep UI calm, premium, fast, and readable.
- Avoid building admin panel, enterprise features, multiplayer, and certificates in MVP.
- Any new profession should be addable without rewriting the app core.
- Case writing quality is a product rule, not a nice-to-have. Scenarios must feel professional, layered, and mentally demanding.

## Roadmap
### Phase 1: Project Memory and Decisions
- Create `AGENT.md`.
- Create `PLAN.md`.
- Lock product direction, architecture, and hard rules.

### Phase 2: Mobile App Skeleton
- Initialize Expo + TypeScript.
- Add expo-router.
- Establish basic navigation.
- Create app theme and shared UI primitives.
- Add initial screens for onboarding, auth placeholder, profession selection, case list, case detail, simulation, feedback, and progress.

### Phase 3: Backend Foundation
- Set up Supabase.
- Add auth.
- Create initial database schema.
- Add profession and scenario seed data.
- Connect app to Supabase.

### Phase 4: Scenario Engine
- Define TypeScript scenario types.
- Implement scenario state machine or node runner.
- Support option decisions, open-response points, twists, and completion.
- Record attempt steps.

### Phase 5: Scoring and Feedback
- Implement deterministic scoring.
- Add sub-score calculation.
- Generate structured feedback reports.
- Store feedback history.

### Phase 6: AI Integration
- Add backend AI endpoint.
- Add character reply generation.
- Add open-response analysis.
- Add AI-assisted final feedback.
- Add mock AI mode for local development and tests.

### Phase 7: Progress and Beta
- Add progress dashboard.
- Add completed cases and score history.
- Polish UX.
- Add beta content for 2 professions.
- Prepare TestFlight or early mobile beta.

## Testing Strategy
- Run TypeScript typecheck before shipping implementation changes.
- Unit test scenario engine behavior.
- Unit test deterministic scoring rules.
- Use mocked AI responses for repeatable AI service tests.
- Manually test onboarding, profession selection, case start, decision flow, open response, final score, and progress update.
- Verify old attempts remain linked to the scenario version used at play time.

## MVP Scope
Included:
- mobile app skeleton
- auth-ready architecture
- profession selection
- case library
- structured simulation flow
- option decisions
- open response points
- scoring
- feedback
- progress tracking
- AI-ready backend path

Excluded from first build:
- full admin panel
- enterprise dashboard
- multiplayer or team simulation
- certificates
- advanced subscription mechanics
- fully AI-generated scenarios without editorial review

## Oncelikli Backlog
### Dilim 1
- Gercek auth hazirligi: Supabase istemcisi, env yapisi, hibrit local fallback
- Oturum gecmisi yapisi ve backend senkronuna hazir save flow
- Ogrenme yolu ekrani ve performansa gore rota onerisi
- Vaka kutuphanesinde favori, tamamlanan ve onerilen filtreleri
- Haftalik hedef ve pratik ritmini gosterir panel kartlari

### Dilim 2
- Supabase project baglantisi ve `scenario_attempts` / `attempt_steps` tablolarina gercek yazma
- `profiles` tablosundan kullanici bilgisi cekme
- Mock vaka verilerini `scenarios` + `scenario_versions` + `published_scenarios` view yapisina tasima
- Her uzmanlik alani icin temel, orta ve ileri seviye vaka rotalari
- Vaka detay ekraninda favori, tekrar oynama ve benzer vaka aksiyonlarini guclendirme

### Dilim 3
- Edge Function uzerinden YZ destekli debrief servisi
- Acik metin yanitlar icin backend destekli analiz
- Yetkinlik bazli daha zengin gelisim panosu
- Kurumlar icin icerik paketleme mantigi
- Gelismis admin paneli ve vaka yonetimi

### Dilim 4
- Admin editoryel is akisi: taslak, yayina hazir, yerelde yayinlandi, canli durumlari
- Mobil icinden vaka editoru, denetim skoru ve yayin geri bildirimleri
- Supabase admin rolune bagli vaka yayinlama yetkisi
- Katalog filtreleri, durum sayaclari ve icerik kalite kontrol adimlari

## Mevcut Backend Durumu
- `profiles` tablosu kullanici tercihleri, haftalik hedef ve favori vakalari tutar.
- `scenarios` tablosu yalnizca stabil metadata tutar.
- `scenario_versions` tablosu her vakanin JSON icerigini ve yayin durumunu tutar.
- `current_version_id`, canli katalogda gorunen versiyonu isaret eder.
- `published_scenarios` view, mobil uygulamanin okudugu yayina hazir katalog katmanidir.
- `scenario_attempts` tablosu tamamlanan oturumlarin ozet skorunu ve YZ debrief bilgisini saklar.
- `attempt_steps` tablosu secim ve acik yanit adimlarini oturum bazinda saklar.

## Isimlendirme
Urun adi: Skillcase.

Marka artik sabittir; teknik olarak farkli bir tanim gerekmiyorsa bundan sonraki uygulama iskeleti, paket metadata'si ve arayuz metinleri varsayilan olarak `Skillcase` adini kullanmalidir.
