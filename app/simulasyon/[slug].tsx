import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { buildRichCaseProblemNarrative } from "../../src/data/mock";
import { useContentCatalog } from "../../src/store/content-store";
import { palette } from "../../src/theme/palette";

export default function SimulationBriefScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { getCaseBySlug } = useContentCatalog();
  const item = getCaseBySlug(slug);
  const caseProblemNarrative = item ? buildRichCaseProblemNarrative(item) : [];

  if (!item) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Simülasyon bulunamadı</Text>
          <PrimaryButton label="Panele dön" onPress={() => router.replace("/panel")} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton onPress={() => router.back()} />

        <View style={styles.hero}>
          <Text style={styles.profession}>{item.profession}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.summary}>
            Bu oturum, yoğun bağlamlı bir vaka problemiyle başlar. İlk kararların sonucu bir sonraki sorunun
            çerçevesini ve baskısını değiştirir.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vaka problemi</Text>
          <View style={styles.problemList}>
            {caseProblemNarrative.map((entry, index) => (
              <View key={`${item.slug}-problem-${index}`} style={styles.problemRow}>
                <Text style={styles.problemIndex}>{String(index + 1).padStart(2, "0")}</Text>
                <Text style={styles.problemText}>{entry}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.statusRow}>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Mod</Text>
            <Text style={styles.statusValue}>{item.format}</Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Süre</Text>
            <Text style={styles.statusValue}>{item.duration}</Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Zorluk</Text>
            <Text style={styles.statusValue}>{item.difficulty}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İlk karar turunda senden beklenenler</Text>
          <View style={styles.listBlock}>
            {item.ilkAdimlar.map((step, index) => (
              <View key={step} style={styles.stepRow}>
                <Text style={styles.stepIndex}>0{index + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Puanlama odağı</Text>
          <View style={styles.metricList}>
            {item.degerlendirmeBasliklari.map((metric) => (
              <View key={metric} style={styles.metricChip}>
                <MaterialCommunityIcons name="star-four-points-circle-outline" size={16} color={palette.accentDeep} />
                <Text style={styles.metricText}>{metric}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Simülasyon mantığı</Text>
          <View style={styles.infoCard}>
            <Feather name="cpu" size={18} color={palette.accentDeep} />
            <Text style={styles.infoText}>
              Bu akışta karar adımları oynanabilir durumda. Seçenekli ve açık yanıtlı sorular boyunca ilerleyecek,
              ardından oturum özeti ve puan kırılımını göreceksin.
            </Text>
          </View>
        </View>

        <View style={styles.ctaBlock}>
          <PrimaryButton label="Simülasyonu başlat" onPress={() => router.push({ pathname: "/oturum/[slug]", params: { slug: item.slug } })} />
          <PrimaryButton label="Panele dön" secondary onPress={() => router.replace("/panel")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, gap: 18, paddingBottom: 40 },
  hero: { borderRadius: 24, padding: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, gap: 10 },
  profession: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  summary: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  statusRow: { flexDirection: "row", gap: 12 },
  statusCard: { flex: 1, minHeight: 92, backgroundColor: palette.surface, borderRadius: 18, padding: 14, justifyContent: "space-between" },
  statusLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  statusValue: { color: palette.ink, fontSize: 16, fontWeight: "800" },
  section: { gap: 10 },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  problemList: { gap: 10 },
  problemRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  problemIndex: { color: palette.accentDeep, fontSize: 13, fontWeight: "800", marginTop: 1 },
  problemText: { flex: 1, color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  listBlock: { gap: 10 },
  stepRow: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14 },
  stepIndex: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  stepText: { flex: 1, color: palette.inkSoft, fontSize: 14, lineHeight: 20 },
  metricList: { gap: 10 },
  metricChip: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: palette.badge, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14 },
  metricText: { color: palette.inkSoft, fontSize: 14, fontWeight: "700" },
  infoCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: palette.surfaceRaised, borderRadius: 18, borderWidth: 1, borderColor: palette.line, padding: 16 },
  infoText: { flex: 1, color: palette.muted, fontSize: 14, lineHeight: 21 },
  ctaBlock: { gap: 12, paddingTop: 4 },
  emptyState: { flex: 1, padding: 24, justifyContent: "center", gap: 16 },
  emptyTitle: { color: palette.ink, fontSize: 22, fontWeight: "800", textAlign: "center" },
});
