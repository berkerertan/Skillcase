import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { buildRichCaseProblemNarrative } from "../../src/data/mock";
import { useAppSession } from "../../src/store/app-session";
import { useContentCatalog } from "../../src/store/content-store";
import { palette } from "../../src/theme/palette";

export default function CaseDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { currentUser, toggleFavoriteCase } = useAppSession();
  const { getCaseBySlug, getRelatedCases, getTrackByCaseSlugSafe } = useContentCatalog();
  const item = getCaseBySlug(slug);
  const userHistory = Array.isArray(currentUser?.history) ? currentUser.history : [];
  const favoriteSlugs = Array.isArray(currentUser?.favoriteCaseSlugs) ? currentUser.favoriteCaseSlugs : [];

  if (!item) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Vaka bulunamadı</Text>
          <PrimaryButton label="Ana ekrana dön" onPress={() => router.replace("/panel")} />
        </View>
      </SafeAreaView>
    );
  }

  const isFavorite = favoriteSlugs.includes(item.slug);
  const isCompleted = userHistory.some((entry) => entry.caseSlug === item.slug);
  const relatedCases = getRelatedCases(item.slug, 2);
  const relatedTrack = getTrackByCaseSlugSafe(item.slug);
  const caseProblemNarrative = buildRichCaseProblemNarrative(item);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => toggleFavoriteCase(item.slug)}
              style={({ pressed }) => [styles.favoriteButton, pressed && styles.favoritePressed]}
            >
              <Feather name="star" size={16} color={isFavorite ? palette.accentDeep : palette.muted} />
            </Pressable>
            <PrimaryButton
              label="Kütüphane"
              secondary
              onPress={() => router.push("/kutuphane")}
              style={styles.libraryButton}
            />
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <Text style={styles.profession}>{item.profession}</Text>
            {isCompleted ? (
              <View style={styles.completedBadge}>
                <Text style={styles.completedText}>Tamamlandı</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.summary}>{item.summary}</Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Süre</Text>
            <Text style={styles.metaValue}>{item.duration}</Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Zorluk</Text>
            <Text style={styles.metaValue}>{item.difficulty}</Text>
          </View>
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>Adım</Text>
            <Text style={styles.metaValue}>{item.sessionSteps.length}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bu vakanın hedefi</Text>
          <Text style={styles.sectionText}>{item.hedef}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vaka problemi</Text>
          <View style={styles.problemList}>
            {caseProblemNarrative.map((entry, index) => (
              <View key={`${item.slug}-problem-${index}`} style={styles.problemCard}>
                <Text style={styles.problemIndex}>{String(index + 1).padStart(2, "0")}</Text>
                <Text style={styles.problemText}>{entry}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İlk adımlar</Text>
          <View style={styles.gainList}>
            {item.ilkAdimlar.map((step) => (
              <View key={step} style={styles.gainRow}>
                <MaterialCommunityIcons name="arrow-right-circle-outline" size={18} color={palette.accentDeep} />
                <Text style={styles.gainText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sürpriz kırılım</Text>
          <View style={styles.alertCard}>
            <Feather name="zap" size={18} color={palette.accentDeep} />
            <Text style={styles.alertText}>{item.surprise}</Text>
          </View>
        </View>

        {relatedTrack ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bağlı öğrenme yolu</Text>
            <View style={styles.trackCard}>
              <Text style={styles.trackTitle}>{relatedTrack.title}</Text>
              <Text style={styles.trackText}>
                Bu vaka, {relatedTrack.focus} odaklı eğitim hattının bir parçası. Tek bir oturum olarak
                kalmaması için rota içinden devam etmek daha doğru olur.
              </Text>
              <PrimaryButton label="Öğrenme yolunu aç" secondary onPress={() => router.push("/ogrenme-yolu")} />
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ölçülecek kazanımlar</Text>
          <View style={styles.gainList}>
            {item.kazanimlar.map((gain) => (
              <View key={gain} style={styles.gainRow}>
                <MaterialCommunityIcons name="chart-box-outline" size={18} color={palette.accentDeep} />
                <Text style={styles.gainText}>{gain}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Değerlendirme başlıkları</Text>
          <View style={styles.tagWrap}>
            {item.degerlendirmeBasliklari.map((tag) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Benzer vakalar</Text>
          <View style={styles.relatedList}>
            {relatedCases.map((caseItem) => (
              <Pressable
                key={caseItem.id}
                onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: caseItem.slug } })}
                style={({ pressed }) => [styles.relatedCard, pressed && styles.relatedPressed]}
              >
                <Text style={styles.relatedProfession}>{caseItem.profession}</Text>
                <Text style={styles.relatedTitle}>{caseItem.title}</Text>
                <Text style={styles.relatedSummary}>{caseItem.summary}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.ctaBlock}>
          <PrimaryButton
            label={isCompleted ? "Tekrar simülasyonu başlat" : "Simülasyonu başlat"}
            onPress={() => router.push({ pathname: "/simulasyon/[slug]", params: { slug: item.slug } })}
          />
          <PrimaryButton
            label="Uzmanlık alanına dön"
            secondary
            onPress={() => router.push({ pathname: "/alan/[slug]", params: { slug: item.professionSlug } })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, gap: 18, paddingBottom: 40 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  favoriteButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
  },
  favoritePressed: { opacity: 0.88 },
  libraryButton: { width: 128 },
  hero: {
    borderRadius: 24,
    padding: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 10,
  },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  profession: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  completedBadge: { backgroundColor: "#ecfdf3", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  completedText: { color: "#157347", fontSize: 12, fontWeight: "800" },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  summary: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  metaGrid: { flexDirection: "row", gap: 12 },
  metaCard: { flex: 1, minHeight: 96, backgroundColor: palette.surface, borderRadius: 20, padding: 16, justifyContent: "space-between" },
  metaLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metaValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  section: { gap: 10 },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  sectionText: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  alertCard: { flexDirection: "row", gap: 12, alignItems: "flex-start", backgroundColor: palette.badge, borderRadius: 18, padding: 16 },
  alertText: { flex: 1, color: palette.inkSoft, fontSize: 14, lineHeight: 20, fontWeight: "700" },
  problemList: { gap: 10 },
  problemCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  problemIndex: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 2,
  },
  problemText: { flex: 1, color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  gainList: { gap: 10 },
  gainRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  gainText: { flex: 1, color: palette.inkSoft, fontSize: 14, fontWeight: "700" },
  trackCard: { borderRadius: 20, backgroundColor: palette.badge, padding: 18, gap: 10 },
  trackTitle: { color: palette.ink, fontSize: 17, fontWeight: "800" },
  trackText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tagChip: { borderRadius: 999, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 12, paddingVertical: 10 },
  tagText: { color: palette.accentDeep, fontSize: 12, fontWeight: "700" },
  relatedList: { gap: 10 },
  relatedCard: { borderRadius: 18, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 16, gap: 6 },
  relatedPressed: { opacity: 0.92 },
  relatedProfession: { color: palette.accentDeep, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  relatedTitle: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  relatedSummary: { color: palette.inkSoft, fontSize: 13, lineHeight: 19 },
  ctaBlock: { gap: 12, paddingTop: 4 },
  emptyState: { flex: 1, padding: 24, justifyContent: "center", gap: 16 },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800", textAlign: "center" },
});
