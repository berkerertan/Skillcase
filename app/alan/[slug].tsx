import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { CaseCard } from "../../src/components/case-card";
import { PrimaryButton } from "../../src/components/primary-button";
import { getCasesByProfession, getProfessionBySlug } from "../../src/data/mock";
import { palette } from "../../src/theme/palette";

export default function ProfessionScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const profession = getProfessionBySlug(slug);

  if (!profession) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Uzmanlık alanı bulunamadı</Text>
          <PrimaryButton label="Ana ekrana dön" onPress={() => router.replace("/panel")} />
        </View>
      </SafeAreaView>
    );
  }

  const cases = getCasesByProfession(profession.slug);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.headerActions}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{profession.durum}</Text>
            </View>
            <PrimaryButton label="Kütüphane" secondary onPress={() => router.push("/kutuphane")} style={styles.libraryButton} />
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>{profession.title}</Text>
          <Text style={styles.heroSubtitle}>{profession.subtitle}</Text>
          <Text style={styles.heroGoal}>{profession.hedef}</Text>
        </View>

        <View style={styles.metricBand}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Hazır vaka</Text>
            <Text style={styles.metricValue}>{cases.length}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Temel odak</Text>
            <Text style={styles.metricText}>{profession.focus}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yetkinlik alanları</Text>
          <View style={styles.skillList}>
            {profession.yetkinlikler.map((item) => (
              <View key={item} style={styles.skillChip}>
                <MaterialCommunityIcons name="check-decagram-outline" size={15} color={palette.accentDeep} />
                <Text style={styles.skillText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bu alanın vakaları</Text>
          <Text style={styles.sectionHint}>Simülasyon akışı, açık yanıt ve puanlama yapısı bu kütüphane üzerinden ilerler.</Text>
          <View style={styles.caseList}>
            {cases.map((item) => (
              <CaseCard key={item.id} item={item} onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: item.slug } })} />
            ))}
          </View>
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
    gap: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  libraryButton: {
    width: 118,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.badge,
  },
  statusText: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
  },
  hero: {
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 24,
    padding: 22,
    gap: 10,
  },
  heroTitle: {
    color: palette.ink,
    fontSize: 30,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: palette.inkSoft,
    fontSize: 15,
    lineHeight: 22,
  },
  heroGoal: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  metricBand: {
    flexDirection: "row",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minHeight: 104,
    backgroundColor: palette.surface,
    borderRadius: 20,
    padding: 16,
    justifyContent: "space-between",
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  metricValue: {
    color: palette.ink,
    fontSize: 30,
    fontWeight: "800",
  },
  metricText: {
    color: palette.accentDeep,
    fontSize: 14,
    fontWeight: "700",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: "800",
  },
  sectionHint: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  skillList: {
    gap: 10,
  },
  skillChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  skillText: {
    color: palette.inkSoft,
    fontSize: 14,
    fontWeight: "700",
  },
  caseList: {
    gap: 12,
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
