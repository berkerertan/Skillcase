import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

export default function ProfileScreen() {
  const { currentUser, logout } = useAppSession();

  const stats = useMemo(() => {
    if (!currentUser) {
      return { completed: 0, average: 0, strongest: "Henüz veri yok" };
    }

    const completed = currentUser.history.length;
    const average = completed
      ? Math.round(currentUser.history.reduce((sum, item) => sum + item.percentage, 0) / completed)
      : 0;
    const strongest =
      currentUser.history[0]?.competencyScores.slice().sort((a, b) => b.score - a.score)[0]?.label ?? "Henüz veri yok";

    return { completed, average, strongest };
  }, [currentUser]);

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Profil bulunamadı</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Profil</Text>
          <Text style={styles.title}>{currentUser.fullName}</Text>
          <Text style={styles.subtitle}>{currentUser.email}</Text>
          {currentUser.isDeveloper ? <Text style={styles.devBadge}>Geliştirme modu oturumu</Text> : null}
        </View>

        <View style={styles.metricBand}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Tamamlanan oturum</Text>
            <Text style={styles.metricValue}>{stats.completed}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Ortalama skor</Text>
            <Text style={styles.metricValue}>{stats.average}</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureLabel}>En güçlü görünen başlık</Text>
          <Text style={styles.featureValue}>{stats.strongest}</Text>
        </View>

        <View style={styles.historyPanel}>
          <Text style={styles.sectionTitle}>İlerleme geçmişi</Text>
          {currentUser.history.length === 0 ? (
            <Text style={styles.emptyHistory}>Henüz kayıtlı bir simülasyon oturumu yok.</Text>
          ) : (
            currentUser.history.map((item) => (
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
  hero: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 22,
    gap: 8,
  },
  eyebrow: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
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
  metricCard: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  metricLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metricValue: { color: palette.ink, fontSize: 24, fontWeight: "800" },
  featureCard: {
    borderRadius: 20,
    backgroundColor: palette.badge,
    padding: 18,
    gap: 6,
  },
  featureLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  featureValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  historyPanel: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 12,
  },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  emptyHistory: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  historyCard: {
    borderRadius: 18,
    backgroundColor: palette.surface,
    padding: 16,
    gap: 6,
  },
  historyTop: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  historyTitle: { flex: 1, color: palette.ink, fontSize: 15, fontWeight: "800" },
  historyScore: { color: palette.accentDeep, fontSize: 15, fontWeight: "800" },
  historyMeta: { color: palette.muted, fontSize: 13 },
  historyTone: { color: palette.inkSoft, fontSize: 14, lineHeight: 20 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800" },
});
