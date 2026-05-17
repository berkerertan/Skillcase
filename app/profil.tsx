import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { PrimaryButton } from "../src/components/primary-button";
import { getBackendLabel } from "../src/lib/backend";
import { useAppSession } from "../src/store/app-session";
import { useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

function getWeekStart(date: Date) {
  const nextDate = new Date(date);
  const day = nextDate.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  nextDate.setDate(nextDate.getDate() + diff);
  nextDate.setHours(0, 0, 0, 0);
  return nextDate;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { currentUser, backendMode, setWeeklyGoal, logout } = useAppSession();
  const { getCaseBySlug, getRecommendedTrackForHistory } = useContentCatalog();

  const stats = useMemo(() => {
    if (!currentUser) {
      return {
        completed: 0,
        average: 0,
        strongest: "Henüz veri yok",
        weeklyCompleted: 0,
        lastSevenAverage: 0,
        deepCasesCompleted: 0,
        areaSummaries: [] as Array<{ profession: string; average: number; count: number }>,
        weakestCompetency: "Henüz veri yok",
      };
    }

    const history = Array.isArray(currentUser.history) ? currentUser.history : [];
    const completed = history.length;
    const average = completed
      ? Math.round(history.reduce((sum, item) => sum + item.percentage, 0) / completed)
      : 0;
    const strongest =
      (history[0]?.competencyScores ?? []).slice().sort((a, b) => b.score - a.score)[0]?.label ??
      "Henüz veri yok";
    const weekStart = getWeekStart(new Date());
    const weeklyCompleted = history.filter((item) => new Date(item.completedAt) >= weekStart).length;
    const lastSeven = history.slice(0, 7);
    const lastSevenAverage = lastSeven.length
      ? Math.round(lastSeven.reduce((sum, item) => sum + item.percentage, 0) / lastSeven.length)
      : 0;
    const deepCasesCompleted = history.filter(
      (item) => getCaseBySlug(item.caseSlug)?.estimatedDepth === "derin",
    ).length;

    const areaMap = new Map<string, { total: number; count: number }>();
    history.forEach((item) => {
      const current = areaMap.get(item.profession) ?? { total: 0, count: 0 };
      current.total += item.percentage;
      current.count += 1;
      areaMap.set(item.profession, current);
    });

    const areaSummaries = Array.from(areaMap.entries())
      .map(([profession, value]) => ({
        profession,
        average: Math.round(value.total / value.count),
        count: value.count,
      }))
      .sort((a, b) => b.count - a.count);

    const weakestCompetency =
      history
        .flatMap((item) => item.competencyScores ?? [])
        .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0]?.label ?? "Henüz veri yok";

    return {
      completed,
      average,
      strongest,
      weeklyCompleted,
      lastSevenAverage,
      deepCasesCompleted,
      areaSummaries,
      weakestCompetency,
    };
  }, [currentUser, getCaseBySlug]);

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Profil bulunamadı</Text>
        </View>
      </SafeAreaView>
    );
  }

  const userHistory = Array.isArray(currentUser.history) ? currentUser.history : [];
  const weeklyGoal = currentUser.weeklyGoal;
  const weeklyProgress = Math.min(100, Math.round((stats.weeklyCompleted / weeklyGoal) * 100));
  const favoriteCases = currentUser.favoriteCaseSlugs
    .map((slug) => getCaseBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const recommendedTrack = getRecommendedTrackForHistory(
    userHistory,
    userHistory.map((item) => item.caseSlug),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.backendBadge}>
            <Feather name="database" size={15} color={palette.accentDeep} />
            <Text style={styles.backendText}>{getBackendLabel(backendMode)}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Profil</Text>
          <Text style={styles.title}>{currentUser.fullName}</Text>
          <Text style={styles.subtitle}>{currentUser.email}</Text>
          {currentUser.isDeveloper ? <Text style={styles.devBadge}>Geliştirme modu oturumu</Text> : null}
        </View>

        <View style={styles.metricBand}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Toplam oturum</Text>
            <Text style={styles.metricValue}>{stats.completed}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Genel ortalama</Text>
            <Text style={styles.metricValue}>{stats.average}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Derin vaka</Text>
            <Text style={styles.metricValue}>{stats.deepCasesCompleted}</Text>
          </View>
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <View>
              <Text style={styles.goalLabel}>Haftalık hedef</Text>
              <Text style={styles.goalTitle}>
                {stats.weeklyCompleted} / {weeklyGoal} oturum
              </Text>
            </View>
            <View style={styles.goalActions}>
              <Pressable
                onPress={() => setWeeklyGoal(Math.max(1, weeklyGoal - 1))}
                style={({ pressed }) => [styles.goalButton, pressed && styles.goalPressed]}
              >
                <Feather name="minus" size={16} color={palette.accentDeep} />
              </Pressable>
              <Pressable
                onPress={() => setWeeklyGoal(Math.min(12, weeklyGoal + 1))}
                style={({ pressed }) => [styles.goalButton, pressed && styles.goalPressed]}
              >
                <Feather name="plus" size={16} color={palette.accentDeep} />
              </Pressable>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${weeklyProgress}%` }]} />
          </View>
          <Text style={styles.goalText}>
            Haftalık hedef, uygulamayı tek denemelik kullanım yerine ritmik profesyonel pratiğe dönüştürür.
          </Text>
        </View>

        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <Text style={styles.featureLabel}>Son 7 oturum ortalaması</Text>
            <Text style={styles.featureValue}>{stats.lastSevenAverage}</Text>
          </View>
          <View style={styles.featureCard}>
            <Text style={styles.featureLabel}>En güçlü görünen başlık</Text>
            <Text style={styles.featureValue}>{stats.strongest}</Text>
          </View>
          <View style={styles.featureCard}>
            <Text style={styles.featureLabel}>En çok zorlayan başlık</Text>
            <Text style={styles.featureValue}>{stats.weakestCompetency}</Text>
          </View>
        </View>

        <View style={styles.strategyCard}>
          <Text style={styles.strategyLabel}>Önerilen sonraki rota</Text>
          <Text style={styles.strategyTitle}>{recommendedTrack.title}</Text>
          <Text style={styles.strategyText}>
            {recommendedTrack.focus} ekseninde ilerleyen bu rota, son performansın içindeki en kritik zayıf
            alanı sistematik biçimde toparlamak için öneriliyor.
          </Text>
        </View>

        <View style={styles.favoritePanel}>
          <Text style={styles.sectionTitle}>Alan bazlı performans</Text>
          {stats.areaSummaries.length === 0 ? (
            <Text style={styles.emptyHistory}>Henüz alan bazlı analiz üretecek kadar kayıt yok.</Text>
          ) : (
            stats.areaSummaries.map((item) => (
              <View key={item.profession} style={styles.areaCard}>
                <View style={styles.areaTop}>
                  <Text style={styles.areaProfession}>{item.profession}</Text>
                  <Text style={styles.areaAverage}>{item.average}/100</Text>
                </View>
                <Text style={styles.areaMeta}>{item.count} tamamlanmış oturum</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.favoritePanel}>
          <Text style={styles.sectionTitle}>Favori tekrar listesi</Text>
          {favoriteCases.length === 0 ? (
            <Text style={styles.emptyHistory}>Henüz favorilere alınmış vaka yok.</Text>
          ) : (
            favoriteCases.map((item) => (
              <View key={item.id} style={styles.favoriteCard}>
                <Text style={styles.favoriteProfession}>{item.profession}</Text>
                <Text style={styles.favoriteTitle}>{item.title}</Text>
                <Text style={styles.favoriteSummary}>{item.summary}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.historyPanel}>
          <Text style={styles.sectionTitle}>İlerleme geçmişi</Text>
          {userHistory.length === 0 ? (
            <Text style={styles.emptyHistory}>Henüz kayıtlı bir simülasyon oturumu yok.</Text>
          ) : (
            userHistory.map((item) => (
              <View key={item.id} style={styles.historyCard}>
                <View style={styles.historyTop}>
                  <Text style={styles.historyTitle}>{item.caseTitle}</Text>
                  <Text style={styles.historyScore}>{item.percentage}/100</Text>
                </View>
                <Text style={styles.historyMeta}>
                  {item.profession} · {new Date(item.completedAt).toLocaleDateString("tr-TR")}
                </Text>
                <Text style={styles.historyTone}>{item.summaryTone}</Text>
              </View>
            ))
          )}
        </View>

        <PrimaryButton label="Çıkış yap" secondary onPress={logout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 18 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  backendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
  },
  backendText: { color: palette.inkSoft, fontSize: 12, fontWeight: "700" },
  hero: { borderRadius: 24, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 22, gap: 8 },
  eyebrow: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { color: palette.ink, fontSize: 30, fontWeight: "800" },
  subtitle: { color: palette.muted, fontSize: 15 },
  devBadge: {
    alignSelf: "flex-start",
    backgroundColor: palette.badge,
    color: palette.accentDeep,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: "800",
  },
  metricBand: { flexDirection: "row", gap: 12 },
  metricCard: { flex: 1, backgroundColor: palette.surface, borderRadius: 18, padding: 16, gap: 6 },
  metricLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metricValue: { color: palette.ink, fontSize: 24, fontWeight: "800" },
  goalCard: { borderRadius: 20, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 12 },
  goalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  goalLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  goalTitle: { marginTop: 4, color: palette.ink, fontSize: 22, fontWeight: "800" },
  goalActions: { flexDirection: "row", gap: 8 },
  goalButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: palette.badge, alignItems: "center", justifyContent: "center" },
  goalPressed: { opacity: 0.88 },
  progressTrack: { height: 10, borderRadius: 999, backgroundColor: palette.surface, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999, backgroundColor: palette.accent },
  goalText: { color: palette.inkSoft, fontSize: 14, lineHeight: 20 },
  featureGrid: { gap: 12 },
  featureCard: { borderRadius: 20, backgroundColor: palette.badge, padding: 18, gap: 6 },
  featureLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  featureValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  strategyCard: { borderRadius: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 8 },
  strategyLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  strategyTitle: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  strategyText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  favoritePanel: { borderRadius: 24, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 12 },
  areaCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 6 },
  areaTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  areaProfession: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  areaAverage: { color: palette.accentDeep, fontSize: 15, fontWeight: "800" },
  areaMeta: { color: palette.inkSoft, fontSize: 13 },
  favoriteCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 6 },
  favoriteProfession: { color: palette.accentDeep, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  favoriteTitle: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  favoriteSummary: { color: palette.inkSoft, fontSize: 13, lineHeight: 19 },
  historyPanel: { borderRadius: 24, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 12 },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  emptyHistory: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  historyCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 6 },
  historyTop: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  historyTitle: { flex: 1, color: palette.ink, fontSize: 15, fontWeight: "800" },
  historyScore: { color: palette.accentDeep, fontSize: 15, fontWeight: "800" },
  historyMeta: { color: palette.muted, fontSize: 13 },
  historyTone: { color: palette.inkSoft, fontSize: 14, lineHeight: 20 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800" },
});
