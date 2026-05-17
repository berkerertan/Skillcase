import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { buildAdaptiveStepCopy } from "../../src/data/mock";
import { buildAttemptSteps, buildSessionReport } from "../../src/lib/scoring";
import { supabase } from "../../src/lib/supabase";
import { useAppSession } from "../../src/store/app-session";
import { useContentCatalog } from "../../src/store/content-store";
import { palette } from "../../src/theme/palette";

type AnswerMap = Record<string, string>;

type AiDebrief = {
  summary: string;
  strengths: string[];
  missedRisks: string[];
  betterApproach: string;
  nextFocus: string;
};

export default function SimulationSessionScreen() {
  const router = useRouter();
  const { saveSession, backendMode } = useAppSession();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { getCaseBySlug, getRelatedCases, getTrackByCaseSlugSafe } = useContentCatalog();
  const item = getCaseBySlug(slug);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [draft, setDraft] = useState("");
  const [storedHistory, setStoredHistory] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<AiDebrief | null>(null);
  const [aiFeedbackMode, setAiFeedbackMode] = useState<"live" | "mock" | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const currentStep = item?.sessionSteps[currentIndex];
  const totalSteps = item?.sessionSteps.length ?? 0;
  const isLastStep = currentIndex === totalSteps - 1;
  const relatedCases = item ? getRelatedCases(item.slug, 2) : [];
  const relatedTrack = item ? getTrackByCaseSlugSafe(item.slug) : undefined;
  const previousStep = currentIndex > 0 ? item?.sessionSteps[currentIndex - 1] : undefined;
  const previousSelectedOption =
    previousStep?.type === "choice"
      ? previousStep.options?.find((option) => option.label === answers[previousStep.id])
      : undefined;
  const previousOpenAnswer = previousStep?.type === "open" ? answers[previousStep.id] : undefined;

  const completionRate = useMemo(() => {
    if (!totalSteps) {
      return 0;
    }
    return ((currentIndex + 1) / totalSteps) * 100;
  }, [currentIndex, totalSteps]);

  const report = useMemo(() => {
    if (!item) {
      return null;
    }

    return buildSessionReport(item, answers);
  }, [answers, item]);

  const displayedStep = useMemo(() => {
    if (!item || !currentStep) {
      return null;
    }

    return buildAdaptiveStepCopy(item, currentIndex, answers);
  }, [answers, currentIndex, currentStep, item]);

  const stepContext = useMemo(() => {
    if (!currentStep) {
      return null;
    }

    if (previousSelectedOption) {
      return {
        eyebrow: "Yeni tablo",
        title: "Önceki karar sahayı değiştirdi",
        quote: previousSelectedOption.label,
        detail: `Seçtiğin yaklaşım şu sonucu üretti: ${previousSelectedOption.outcome}`,
        bridge:
          "Şimdi aynı vakayı değil, kararın sonrası oluşan yeni baskı alanını yönetiyorsun.",
      };
    }

    if (previousOpenAnswer) {
      return {
        eyebrow: "Yeni tablo",
        title: "Önceki savunmanın ardından bağlam daraldı",
        quote: previousOpenAnswer,
        detail:
          "Sistem artık önceki yaklaşımını daha somut, daha dar ve daha hesap verilebilir bir uygulama penceresinde test ediyor.",
        bridge:
          "Burada ölçülen şey yalnızca niyet değil; önceki yaklaşımını yeni koşullara taşıyıp taşıyamadığın.",
      };
    }

    return {
      eyebrow: "İlk karar katmanı",
      title: "Vaka senin karar yönünle şekillenecek",
      quote: null,
      detail:
        "Bu ilk seçim, yalnızca puanı değil; bir sonraki sorunun baskısını, dilini ve öncelik sırasını da etkileyecek.",
      bridge:
        "Bariz doğru cevabı aramak yerine eksik bilgi altında en savunulabilir profesyonel yönü kurmaya odaklan.",
    };
  }, [currentStep, previousOpenAnswer, previousSelectedOption]);

  useEffect(() => {
    async function finalizeSession() {
      if (!item || !report || currentStep || storedHistory) {
        return;
      }

      let generatedFeedback: AiDebrief | null = null;
      let feedbackMode: "live" | "mock" | null = null;

      if (backendMode === "supabase" && supabase && process.env.EXPO_PUBLIC_SUPABASE_URL) {
        try {
          setAiLoading(true);
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.access_token) {
            const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ai-feedback`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                scenarioTitle: item.title,
                profession: item.profession,
                briefing: item.briefing,
                steps: item.sessionSteps.map((step) => ({
                  title: step.title,
                  type: step.type,
                  answer: answers[step.id] ?? "",
                })),
                competencyScores: report.competencyScores,
                totalScore: report.totalScore,
                userOpenResponses: item.sessionSteps
                  .filter((step) => step.type === "open")
                  .map((step) => answers[step.id] ?? "")
                  .filter(Boolean),
              }),
            });

            if (response.ok) {
              const result = (await response.json()) as {
                feedback?: AiDebrief;
                mode?: "live" | "mock";
              };
              generatedFeedback = result.feedback ?? null;
              feedbackMode = result.mode ?? null;
              setAiFeedback(generatedFeedback);
              setAiFeedbackMode(feedbackMode);
            }
          }
        } finally {
          setAiLoading(false);
        }
      }

      await saveSession({
        id: `session-${Date.now()}`,
        scenarioId: item.scenarioId ?? null,
        scenarioVersionId: item.scenarioVersionId ?? null,
        caseSlug: item.slug,
        caseTitle: item.title,
        profession: item.profession,
        percentage: report.percentage,
        totalScore: report.totalScore,
        maxScore: report.maxScore,
        summaryTone: report.summaryTone,
        completedAt: new Date().toISOString(),
        competencyScores: report.competencyScores,
        aiFeedback: generatedFeedback,
        attemptSteps: buildAttemptSteps(item, answers),
      });

      setStoredHistory(true);
    }

    finalizeSession();
  }, [answers, backendMode, currentStep, item, report, saveSession, storedHistory]);

  if (!item) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Oturum bulunamadı</Text>
          <PrimaryButton label="Panele dön" onPress={() => router.replace("/panel")} />
        </View>
      </SafeAreaView>
    );
  }

  if (!currentStep) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <BackButton onPress={() => router.back()} />

          <View style={styles.hero}>
            <Text style={styles.profession}>{item.profession}</Text>
            <Text style={styles.title}>Oturum özeti</Text>
            <Text style={styles.summary}>{item.finalCoaching}</Text>
          </View>

          <View style={styles.scorePanel}>
            <View style={styles.scoreOrb}>
              <Text style={styles.scoreValue}>{report?.percentage ?? 0}</Text>
              <Text style={styles.scoreSuffix}>/100</Text>
            </View>
            <View style={styles.scoreCopy}>
              <Text style={styles.scoreTitle}>{report?.summaryTone}</Text>
              <Text style={styles.scoreText}>
                Toplam puan: {report?.totalScore ?? 0} / {report?.maxScore ?? 0}. Bu rapor deterministik skorları,
                yetkinlik kırılımını ve varsa sunucu taraflı profesyonel debrief’i birlikte gösterir.
              </Text>
            </View>
          </View>

          <View style={styles.metricBand}>
            {report?.competencyScores.map((metric) => (
              <View key={metric.label} style={styles.metricCard}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>
                  {metric.score}/{metric.maxScore}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.feedbackCard}>
            <View style={styles.feedbackHeader}>
              <Feather name="award" size={18} color={palette.accentDeep} />
              <Text style={styles.feedbackTitle}>Güçlü taraflar</Text>
            </View>
            {report?.strengths.map((itemText) => (
              <Text key={itemText} style={styles.feedbackText}>
                {itemText}
              </Text>
            ))}
          </View>

          <View style={styles.feedbackCard}>
            <View style={styles.feedbackHeader}>
              <Feather name="alert-circle" size={18} color={palette.accentDeep} />
              <Text style={styles.feedbackTitle}>Kritik kaçırılanlar</Text>
            </View>
            {report?.criticalMisses.map((itemText) => (
              <Text key={itemText} style={styles.feedbackText}>
                {itemText}
              </Text>
            ))}
          </View>

          <View style={styles.feedbackCard}>
            <View style={styles.feedbackHeader}>
              <Feather name="corner-down-right" size={18} color={palette.accentDeep} />
              <Text style={styles.feedbackTitle}>Gelişim önerileri</Text>
            </View>
            {report?.improvements.map((itemText) => (
              <Text key={itemText} style={styles.feedbackText}>
                {itemText}
              </Text>
            ))}
            <Text style={styles.nextFocus}>{report?.nextFocus}</Text>
          </View>

          {backendMode === "supabase" ? (
            <View style={styles.feedbackCard}>
              <View style={styles.feedbackHeader}>
                <Feather name="cpu" size={18} color={palette.accentDeep} />
                <Text style={styles.feedbackTitle}>YZ destekli profesyonel debrief</Text>
              </View>
              {aiLoading ? (
                <Text style={styles.feedbackText}>Sunucu taraflı debrief hazırlanıyor.</Text>
              ) : aiFeedback ? (
                <>
                  {aiFeedbackMode ? <Text style={styles.modeText}>Mod: {aiFeedbackMode}</Text> : null}
                  <Text style={styles.feedbackText}>{aiFeedback.summary}</Text>
                  {aiFeedback.strengths.map((entry) => (
                    <Text key={entry} style={styles.feedbackText}>
                      {entry}
                    </Text>
                  ))}
                  {aiFeedback.missedRisks.map((entry) => (
                    <Text key={entry} style={styles.feedbackText}>
                      {entry}
                    </Text>
                  ))}
                  <Text style={styles.feedbackText}>{aiFeedback.betterApproach}</Text>
                  <Text style={styles.nextFocus}>{aiFeedback.nextFocus}</Text>
                </>
              ) : (
                <Text style={styles.feedbackText}>
                  Bu oturum için ek YZ değerlendirmesi henüz dönmedi. Yerel rapor kullanılmaya devam ediliyor.
                </Text>
              )}
            </View>
          ) : null}

          <View style={styles.summaryPanel}>
            <Text style={styles.summaryTitle}>Toplanan yanıtlar</Text>
            {item.sessionSteps.map((step, index) => (
              <View key={step.id} style={styles.summaryRow}>
                <Text style={styles.summaryIndex}>{String(index + 1).padStart(2, "0")}</Text>
                <View style={styles.summaryCopy}>
                  <Text style={styles.summaryQuestion}>{step.title}</Text>
                  <Text style={styles.summaryAnswer}>{answers[step.id] ?? "Yanıt yok"}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.recommendationPanel}>
            <Text style={styles.summaryTitle}>Sıradaki önerilen vakalar</Text>
            <Text style={styles.recommendationText}>
              Bu oturumun ardında aynı hatta ya da aynı uzmanlıkta yeni bir baskı katmanı taşıyan vakalar öneriliyor.
            </Text>
            <View style={styles.recommendationList}>
              {relatedCases.map((caseItem) => (
                <Pressable
                  key={caseItem.id}
                  onPress={() => router.replace({ pathname: "/vaka/[slug]", params: { slug: caseItem.slug } })}
                  style={({ pressed }) => [styles.recommendationCard, pressed && styles.recommendationCardPressed]}
                >
                  <Text style={styles.recommendationProfession}>{caseItem.profession}</Text>
                  <Text style={styles.recommendationTitle}>{caseItem.title}</Text>
                  <Text style={styles.recommendationSummary}>{caseItem.summary}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {relatedTrack ? (
            <View style={styles.trackPanel}>
              <Text style={styles.summaryTitle}>Bağlı olduğu öğrenme yolu</Text>
              <Text style={styles.trackTitle}>{relatedTrack.title}</Text>
              <Text style={styles.trackText}>
                Bu vaka, {relatedTrack.focus} odaklı pratik hattının bir parçası. Aynı hattın bir sonraki seviyesine
                geçerek karar kaliteni daha sistematik ilerletebilirsin.
              </Text>
              <PrimaryButton label="Öğrenme yolunu aç" secondary onPress={() => router.push("/ogrenme-yolu")} />
            </View>
          ) : null}

          <View style={styles.ctaBlock}>
            <PrimaryButton
              label="Benzer vakaya geç"
              onPress={() => router.replace({ pathname: "/vaka/[slug]", params: { slug: relatedCases[0]?.slug ?? item.slug } })}
            />
            <PrimaryButton
              label="Vaka detayına dön"
              secondary
              onPress={() => router.replace({ pathname: "/vaka/[slug]", params: { slug: item.slug } })}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const selectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentStep.id]: value }));
  };

  const submitCurrentStep = () => {
    if (currentStep.type === "open") {
      const trimmed = draft.trim();
      if (!trimmed) {
        return;
      }
      setAnswers((prev) => ({ ...prev, [currentStep.id]: trimmed }));
      setDraft("");
    }

    if (isLastStep) {
      setCurrentIndex(totalSteps);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
  };

  const selectedValue = answers[currentStep.id];
  const canContinue = currentStep.type === "choice" ? Boolean(selectedValue) : draft.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <BackButton onPress={() => router.back()} />
          <Text style={styles.stepMeta}>
            Adım {currentIndex + 1} / {totalSteps}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${completionRate}%` }]} />
        </View>

        {stepContext ? (
          <View style={styles.consequenceCard}>
            <Text style={styles.consequenceLabel}>{stepContext.eyebrow}</Text>
            <Text style={styles.consequenceTitle}>{stepContext.title}</Text>
            {stepContext.quote ? <Text style={styles.consequenceChoice}>{stepContext.quote}</Text> : null}
            <Text style={styles.consequenceText}>{stepContext.detail}</Text>
            <Text style={styles.consequenceFoot}>{stepContext.bridge}</Text>
          </View>
        ) : null}

        <View style={styles.hero}>
          <Text style={styles.profession}>{item.profession}</Text>
          <Text style={styles.title}>{displayedStep?.title ?? currentStep.title}</Text>
          <Text style={styles.summary}>{displayedStep?.prompt ?? currentStep.prompt}</Text>
        </View>

        <View style={styles.helperCard}>
          <Text style={styles.helperLabel}>
            {currentIndex === 0 ? "Değerlendirme ipucu" : "Bu aşamada sistem neyi test ediyor"}
          </Text>
          <Text style={styles.helperText}>{displayedStep?.helper ?? currentStep.helper}</Text>
          <Text style={styles.helperFoot}>{displayedStep?.responseHint ?? currentStep.responseHint}</Text>
        </View>

        {currentStep.type === "choice" ? (
          <View style={styles.optionList}>
            {currentStep.options?.map((option) => {
              const selected = selectedValue === option.label;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => selectOption(option.label)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    selected && styles.optionCardSelected,
                    pressed && styles.optionCardPressed,
                  ]}
                >
                  <View style={styles.optionHeader}>
                    <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>{option.label}</Text>
                    <Text style={styles.optionPuan}>{option.puanEtkisi}</Text>
                  </View>
                  <Text style={styles.optionOutcome}>{option.outcome}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.openResponseBlock}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={currentStep.placeholder}
              placeholderTextColor="#9ca3af"
              multiline
              textAlignVertical="top"
              style={styles.input}
            />
          </View>
        )}

        <View style={styles.ctaBlock}>
          <PrimaryButton
            label={isLastStep ? "Oturumu tamamla" : "Sonraki adıma geç"}
            onPress={submitCurrentStep}
            disabled={!canContinue}
          />
          <Text style={styles.microcopy}>
            Bu oturum sonunda skor, yetkinlik kırılımı ve varsa sunucu taraflı debrief aynı raporda birleşir.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, gap: 18, paddingBottom: 40 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  stepMeta: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  progressTrack: { height: 10, backgroundColor: palette.surface, borderRadius: 999, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: palette.accent, borderRadius: 999 },
  consequenceCard: { borderRadius: 20, backgroundColor: palette.badge, padding: 18, gap: 8 },
  consequenceLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  consequenceTitle: { color: palette.ink, fontSize: 15, lineHeight: 21, fontWeight: "800" },
  consequenceChoice: {
    color: palette.accentDeep,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "700",
    backgroundColor: "#fff1df",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  consequenceText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  consequenceFoot: { color: palette.muted, fontSize: 12, lineHeight: 18, fontWeight: "700" },
  hero: { borderRadius: 24, padding: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, gap: 10 },
  profession: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  summary: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  helperCard: { borderRadius: 20, backgroundColor: palette.badge, padding: 18, gap: 8 },
  helperLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  helperText: { color: palette.ink, fontSize: 14, lineHeight: 21, fontWeight: "700" },
  helperFoot: { color: palette.muted, fontSize: 13, lineHeight: 20 },
  optionList: { gap: 12 },
  optionCard: { borderRadius: 20, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 10 },
  optionCardSelected: { borderColor: palette.accentDeep, backgroundColor: "#fff1df" },
  optionCardPressed: { opacity: 0.95 },
  optionHeader: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "flex-start" },
  optionTitle: { flex: 1, color: palette.ink, fontSize: 15, lineHeight: 22, fontWeight: "700" },
  optionTitleSelected: { color: palette.accentDeep },
  optionPuan: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  optionOutcome: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  openResponseBlock: { gap: 12 },
  input: { minHeight: 180, borderRadius: 20, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 16, color: palette.ink, fontSize: 15, lineHeight: 22 },
  ctaBlock: { gap: 10 },
  microcopy: { color: palette.muted, fontSize: 13, lineHeight: 20 },
  scorePanel: { flexDirection: "row", gap: 16, alignItems: "center", borderRadius: 24, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18 },
  scoreOrb: { width: 92, height: 92, borderRadius: 46, backgroundColor: palette.badge, alignItems: "center", justifyContent: "center" },
  scoreValue: { color: palette.accentDeep, fontSize: 28, fontWeight: "800" },
  scoreSuffix: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  scoreCopy: { flex: 1, gap: 6 },
  scoreTitle: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  scoreText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  summaryPanel: { borderRadius: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 14 },
  summaryTitle: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  summaryRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  summaryIndex: { width: 32, color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  summaryCopy: { flex: 1, gap: 4 },
  summaryQuestion: { color: palette.ink, fontSize: 14, fontWeight: "800" },
  summaryAnswer: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  metricBand: { gap: 12 },
  metricCard: { backgroundColor: palette.surface, borderRadius: 18, padding: 16, gap: 6 },
  metricLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metricValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  feedbackCard: { borderRadius: 22, backgroundColor: palette.badge, padding: 18, gap: 10 },
  feedbackHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  feedbackTitle: { color: palette.ink, fontSize: 16, fontWeight: "800" },
  feedbackText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  modeText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  nextFocus: { color: palette.accentDeep, fontSize: 13, lineHeight: 20, fontWeight: "800" },
  recommendationPanel: { borderRadius: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 12 },
  recommendationText: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  recommendationList: { gap: 10 },
  trackPanel: { borderRadius: 22, backgroundColor: palette.badge, padding: 18, gap: 10 },
  trackTitle: { color: palette.ink, fontSize: 17, fontWeight: "800" },
  trackText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  recommendationCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 6 },
  recommendationCardPressed: { opacity: 0.92 },
  recommendationProfession: { color: palette.accentDeep, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  recommendationTitle: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  recommendationSummary: { color: palette.inkSoft, fontSize: 13, lineHeight: 19 },
  emptyState: { flex: 1, padding: 24, justifyContent: "center", gap: 16 },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800", textAlign: "center" },
});
