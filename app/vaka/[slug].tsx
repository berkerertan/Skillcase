import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../src/components/back-button";
import { PrimaryButton } from "../../src/components/primary-button";
import { getCaseBySlug } from "../../src/data/mock";
import { palette } from "../../src/theme/palette";

export default function CaseDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const item = getCaseBySlug(slug);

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <PrimaryButton label="Kütüphane" secondary onPress={() => router.push("/kutuphane")} style={styles.libraryButton} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.profession}>{item.profession}</Text>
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
          <Text style={styles.sectionTitle}>Vaka brifingi</Text>
          <Text style={styles.sectionText}>{item.briefing}</Text>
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

        <View style={styles.ctaBlock}>
          <PrimaryButton
            label="Simülasyonu başlat"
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
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    padding: 20,
    gap: 18,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  libraryButton: {
    width: 128,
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
  metaGrid: {
    flexDirection: "row",
    gap: 12,
  },
  metaCard: {
    flex: 1,
    minHeight: 96,
    backgroundColor: palette.surface,
    borderRadius: 20,
    padding: 16,
    justifyContent: "space-between",
  },
  metaLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  metaValue: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: "800",
  },
  sectionText: {
    color: palette.inkSoft,
    fontSize: 15,
    lineHeight: 22,
  },
  alertCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    backgroundColor: palette.badge,
    borderRadius: 18,
    padding: 16,
  },
  alertText: {
    flex: 1,
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
  },
  gainList: {
    gap: 10,
  },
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
  gainText: {
    color: palette.inkSoft,
    fontSize: 14,
    fontWeight: "700",
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tagChip: {
    borderRadius: 999,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tagText: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  ctaBlock: {
    gap: 12,
    paddingTop: 4,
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
