import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { useContentCatalog } from "../../src/store/content-store";
import { palette } from "../../src/theme/palette";

function getScenarioAuditScore({
  totalSteps,
  openSteps,
  gains,
  headings,
  surpriseLength,
}: {
  totalSteps: number;
  openSteps: number;
  gains: number;
  headings: number;
  surpriseLength: number;
}) {
  let score = 0;
  if (totalSteps >= 2) score += 1;
  if (openSteps >= 1) score += 1;
  if (gains >= 3) score += 1;
  if (headings >= 3) score += 1;
  if (surpriseLength >= 100) score += 1;
  return score;
}

function getWorkflowLabel(status: "live" | "published-local" | "ready" | "draft") {
  switch (status) {
    case "live":
      return "Canlı";
    case "published-local":
      return "Yerelde yayınlandı";
    case "ready":
      return "Yayına hazır";
    case "draft":
    default:
      return "Taslak";
  }
}

export default function AdminScenarioDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { getAdminScenarioBySlug, deleteDraft, publishDraft, publishDraftToSupabase, source } = useContentCatalog();
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const item = getAdminScenarioBySlug(slug);

  const statusLabel = useMemo(() => (item ? getWorkflowLabel(item.workflowStatus) : ""), [item]);

  if (!item) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Vaka bulunamadı</Text>
          <PrimaryButton label="Vaka yönetimine dön" onPress={() => router.replace("/admin-vakalar")} />
        </View>
      </SafeAreaView>
    );
  }

  const openStepCount = item.sessionSteps.filter((step) => step.type === "open").length;
  const choiceStepCount = item.sessionSteps.filter((step) => step.type === "choice").length;
  const auditScore = getScenarioAuditScore({
    totalSteps: item.sessionSteps.length,
    openSteps: openStepCount,
    gains: item.kazanimlar.length,
    headings: item.degerlendirmeBasliklari.length,
    surpriseLength: item.surprise.length,
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceBadgeText}>{statusLabel}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.profession}>{item.profession}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.summary}>{item.summary}</Text>
        </View>

        {notice ? (
          <View style={styles.noticeCard}>
            <Feather name="check-circle" size={16} color={palette.success} />
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Feather name="alert-circle" size={16} color={palette.accentDeep} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.metricsGrid}>
          <MetricCard label="Toplam adım" value={`${item.sessionSteps.length}`} helper="senaryo akışı" />
          <MetricCard label="Açık yanıt" value={`${openStepCount}`} helper="derin değerlendirme" />
          <MetricCard label="Audit skoru" value={`${auditScore}/5`} helper="içerik derinliği" />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Kalite işaretleri</Text>
          <ChecklistRow label="En az iki adımlı akış" success={item.sessionSteps.length >= 2} />
          <ChecklistRow label="En az bir açık yanıt adımı" success={openStepCount >= 1} />
          <ChecklistRow label="Üç veya daha fazla kazanım" success={item.kazanimlar.length >= 3} />
          <ChecklistRow
            label="Üç veya daha fazla değerlendirme başlığı"
            success={item.degerlendirmeBasliklari.length >= 3}
          />
          <ChecklistRow label="Güçlü sürpriz kırılım" success={item.surprise.length >= 100} />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Editöryel durum</Text>
          <StatusRow label="Yayın kaynağı" value={item.adminSource === "draft" ? "Yerel taslak" : "Canlı katalog"} />
          <StatusRow label="İş akışı durumu" value={statusLabel} />
          <StatusRow label="Sürüm" value={item.versionNumber ? `v${item.versionNumber}` : "Yerel taslak"} />
          <StatusRow label="Track" value={item.trackKey ?? "Tanımsız"} />
          <StatusRow label="Ana yetkinlik" value={item.primaryCompetency ?? "Tanımsız"} />
          <StatusRow label="Derinlik" value={item.estimatedDepth ?? "orta"} />
          <StatusRow label="Karar adımı" value={`${choiceStepCount}`} />
          <StatusRow label="Açık yanıt adımı" value={`${openStepCount}`} />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Briefing ve hedef</Text>
          <Text style={styles.paragraph}>{item.hedef}</Text>
          <Text style={styles.paragraph}>{item.briefing}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>İlk adımlar</Text>
          {item.ilkAdimlar.map((step) => (
            <View key={step} style={styles.inlineRow}>
              <MaterialCommunityIcons name="arrow-right-circle-outline" size={18} color={palette.accentDeep} />
              <Text style={styles.inlineText}>{step}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Sürpriz kırılım</Text>
          <Text style={styles.paragraph}>{item.surprise}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Adım denetimi</Text>
          {item.sessionSteps.map((step, index) => (
            <View key={step.id} style={styles.stepCard}>
              <View style={styles.stepTop}>
                <Text style={styles.stepIndex}>{String(index + 1).padStart(2, "0")}</Text>
                <Text style={styles.stepType}>{step.type === "open" ? "Açık yanıt" : "Seçimli karar"}</Text>
              </View>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepText}>{step.prompt}</Text>
              <Text style={styles.stepHint}>{step.helper}</Text>
              {step.options?.length ? (
                <View style={styles.optionList}>
                  {step.options.map((option) => (
                    <View key={option.id} style={styles.optionCard}>
                      <Text style={styles.optionLabel}>{option.label}</Text>
                      <Text style={styles.optionOutcome}>{option.outcome}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Final koçluk metni</Text>
          <Text style={styles.paragraph}>{item.finalCoaching}</Text>
          {item.changeNote ? <Text style={styles.paragraph}>Değişiklik notu: {item.changeNote}</Text> : null}
        </View>

        <View style={styles.ctaBlock}>
          <PrimaryButton
            label="Editörde aç"
            onPress={() => router.push({ pathname: "/admin-vaka-editor", params: { slug: item.slug } })}
          />
          {item.adminSource === "draft" && item.workflowStatus !== "published-local" ? (
            <PrimaryButton
              label="Yerelde yayınla"
              secondary
              onPress={async () => {
                setNotice(null);
                setError(null);
                await publishDraft(item.slug);
                setNotice("Taslak yerel katalogda yayına alındı.");
                router.replace({ pathname: "/admin-vaka/[slug]", params: { slug: item.slug } });
              }}
            />
          ) : null}
          {item.adminSource === "draft" && source === "supabase" ? (
            <PrimaryButton
              label="Supabase'e yayınla"
              secondary
              onPress={async () => {
                setNotice(null);
                setError(null);
                const result = await publishDraftToSupabase(item.slug);
                if (result.ok) {
                  setNotice("Vaka Supabase kataloguna başarıyla gönderildi.");
                  router.replace("/admin-vakalar");
                } else {
                  setError(result.message ?? "Supabase yayını başarısız oldu.");
                }
              }}
            />
          ) : null}
          {item.adminSource === "draft" ? (
            <PrimaryButton
              label="Taslağı sil"
              secondary
              onPress={async () => {
                await deleteDraft(item.slug);
                router.replace("/admin-vakalar");
              }}
            />
          ) : null}
          <PrimaryButton label="Admin vaka listesine dön" secondary onPress={() => router.replace("/admin-vakalar")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function ChecklistRow({ label, success }: { label: string; success: boolean }) {
  return (
    <View style={styles.checkRow}>
      <Feather
        name={success ? "check-circle" : "alert-circle"}
        size={18}
        color={success ? palette.success : palette.accentDeep}
      />
      <Text style={styles.checkText}>{label}</Text>
    </View>
  );
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusRowLabel}>{label}</Text>
      <Text style={styles.statusRowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 18 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  sourceBadge: { borderRadius: 999, backgroundColor: palette.badge, paddingHorizontal: 12, paddingVertical: 8 },
  sourceBadgeText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  hero: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 22,
    gap: 10,
  },
  profession: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  summary: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  noticeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 18,
    backgroundColor: "#effcf6",
    borderWidth: 1,
    borderColor: "#b7ebd0",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  noticeText: { color: "#087443", fontSize: 13, lineHeight: 18, fontWeight: "700", flex: 1 },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 18,
    backgroundColor: "#fff1ec",
    borderWidth: 1,
    borderColor: "#ffd2c2",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  errorText: { color: "#b42318", fontSize: 13, lineHeight: 18, fontWeight: "700", flex: 1 },
  metricsGrid: { flexDirection: "row", gap: 12 },
  metricCard: { flex: 1, borderRadius: 20, backgroundColor: palette.surface, padding: 16, gap: 6 },
  metricLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metricValue: { color: palette.ink, fontSize: 24, fontWeight: "800" },
  metricHelper: { color: palette.accentDeep, fontSize: 12, fontWeight: "700" },
  sectionCard: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 12,
  },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: "800" },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkText: { color: palette.inkSoft, fontSize: 14, lineHeight: 20, flex: 1 },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
  },
  statusRowLabel: { color: palette.muted, fontSize: 13, fontWeight: "700" },
  statusRowValue: { color: palette.ink, fontSize: 13, fontWeight: "800", flexShrink: 1, textAlign: "right" },
  paragraph: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  inlineRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  inlineText: { color: palette.inkSoft, fontSize: 14, lineHeight: 20, flex: 1 },
  stepCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 8 },
  stepTop: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "center" },
  stepIndex: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  stepType: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  stepTitle: { color: palette.ink, fontSize: 16, fontWeight: "800" },
  stepText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  stepHint: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  optionList: { gap: 8, paddingTop: 4 },
  optionCard: {
    borderRadius: 14,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 12,
    gap: 4,
  },
  optionLabel: { color: palette.ink, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  optionOutcome: { color: palette.muted, fontSize: 12, lineHeight: 18 },
  ctaBlock: { gap: 10 },
  emptyState: { flex: 1, padding: 24, justifyContent: "center", gap: 16 },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800", textAlign: "center" },
});
