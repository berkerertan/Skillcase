import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { getCaseBySlug } from "../../src/data/mock";
import { buildSessionReport } from "../../src/lib/scoring";
import { useAppSession } from "../../src/store/app-session";
import { palette } from "../../src/theme/palette";

type AnswerMap = Record<string, string>;

export default function SimulationSessionScreen() {
  const router = useRouter();
  const { saveSession } = useAppSession();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const item = getCaseBySlug(slug);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [draft, setDraft] = useState("");
  const [storedHistory, setStoredHistory] = useState(false);

  const currentStep = item?.sessionSteps[currentIndex];
  const totalSteps = item?.sessionSteps.length ?? 0;
  const isLastStep = currentIndex === totalSteps - 1;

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

  useEffect(() => {
    if (!item || !report || currentStep || storedHistory) {
      return;
    }

    saveSession({
      id: `session-${Date.now()}`,
      caseSlug: item.slug,
      caseTitle: item.title,
      profession: item.profession,
      percentage: report.percentage,
      totalScore: report.totalScore,
      maxScore: report.maxScore,
      summaryTone: report.summaryTone,
      completedAt: new Date().toISOString(),
      competencyScores: report.competencyScores,
    });
    setStoredHistory(true);
  }, [currentStep, item, report, saveSession, storedHistory]);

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
                Toplam puan: {report?.totalScore ?? 0} / {report?.maxScore ?? 0}. Aşağıda yetkinlik bazlı kırılımı ve
                oturum notlarını görebilirsin.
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
              <Feather name="corner-down-right" size={18} color={palette.accentDeep} />
              <Text style={styles.feedbackTitle}>Gelişim önerileri</Text>
            </View>
            {report?.improvements.map((itemText) => (
              <Text key={itemText} style={styles.feedbackText}>
                {itemText}
              </Text>
            ))}
          </View>

          <View style={styles.summaryPanel}>
            <Text style={styles.summaryTitle}>Toplanan yanıtlar</Text>
            {item.sessionSteps.map((step, index) => (
              <View key={step.id} style={styles.summaryRow}>
                <Text style={styles.summaryIndex}>0{index + 1}</Text>
                <View style={styles.summaryCopy}>
                  <Text style={styles.summaryQuestion}>{step.title}</Text>
                  <Text style={styles.summaryAnswer}>{answers[step.id] ?? "Yanıt yok"}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.ctaBlock}>
            <PrimaryButton
              label="Vaka detayına dön"
              secondary
              onPress={() => router.replace({ pathname: "/vaka/[slug]", params: { slug: item.slug } })}
            />
            <PrimaryButton label="Profili aç" onPress={() => router.replace("/profil")} />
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

        <View style={styles.hero}>
          <Text style={styles.profession}>{item.profession}</Text>
          <Text style={styles.title}>{currentStep.title}</Text>
          <Text style={styles.summary}>{currentStep.prompt}</Text>
        </View>

        <View style={styles.helperCard}>
          <Text style={styles.helperLabel}>Değerlendirme ipucu</Text>
          <Text style={styles.helperText}>{currentStep.helper}</Text>
          <Text style={styles.helperFoot}>{currentStep.responseHint}</Text>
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
            Bu akışta seçimlerini yerel oturum durumunda tutuyoruz. Sonraki fazda sunucu taraflı puanlama ve kayıt
            sistemi bağlanacak.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    padding: 20,
    gap: 18,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  stepMeta: {
    color: palette.accentDeep,
    fontSize: 13,
    fontWeight: "800",
  },
  progressTrack: {
    height: 10,
    backgroundColor: palette.surface,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: palette.accent,
    borderRadius: 999,
  },
  hero: {
    borderRadius: 24,
    padding: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 10,
  },
  profession: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  title: {
    color: palette.ink,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
  },
  summary: {
    color: palette.inkSoft,
    fontSize: 15,
    lineHeight: 22,
  },
  helperCard: {
    borderRadius: 20,
    backgroundColor: palette.badge,
    padding: 18,
    gap: 8,
  },
  helperLabel: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  helperText: {
    color: palette.ink,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "700",
  },
  helperFoot: {
    color: palette.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  optionList: {
    gap: 12,
  },
  optionCard: {
    borderRadius: 20,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 10,
  },
  optionCardSelected: {
    borderColor: palette.accentDeep,
    backgroundColor: "#fff1df",
  },
  optionCardPressed: {
    opacity: 0.95,
  },
  optionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
  },
  optionTitle: {
    flex: 1,
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
  },
  optionTitleSelected: {
    color: palette.accentDeep,
  },
  optionPuan: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  optionOutcome: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  openResponseBlock: {
    gap: 12,
  },
  input: {
    minHeight: 180,
    borderRadius: 20,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 16,
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  ctaBlock: {
    gap: 10,
  },
  microcopy: {
    color: palette.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  scorePanel: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
  },
  scoreOrb: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: palette.badge,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreValue: {
    color: palette.accentDeep,
    fontSize: 28,
    fontWeight: "800",
  },
  scoreSuffix: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  scoreCopy: {
    flex: 1,
    gap: 6,
  },
  scoreTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  scoreText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  summaryPanel: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 14,
  },
  summaryTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  summaryIndex: {
    width: 32,
    color: palette.accentDeep,
    fontSize: 13,
    fontWeight: "800",
  },
  summaryCopy: {
    flex: 1,
    gap: 4,
  },
  summaryQuestion: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: "800",
  },
  summaryAnswer: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  metricBand: {
    gap: 12,
  },
  metricCard: {
    backgroundColor: palette.surface,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  metricValue: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  feedbackCard: {
    borderRadius: 22,
    backgroundColor: palette.badge,
    padding: 18,
    gap: 10,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  feedbackTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  feedbackText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  emptyState: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    gap: 16,
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
});
