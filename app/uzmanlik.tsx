import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { PrimaryButton } from "../src/components/primary-button";
import { ProfessionCard } from "../src/components/profession-card";
import { professions } from "../src/data/mock";
import { useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

export default function ProfessionSelectionScreen() {
  const router = useRouter();
  const { scenarios } = useContentCatalog();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.inlineMeta}>
            <Feather name="layers" size={16} color={palette.accentDeep} />
            <Text style={styles.inlineMetaText}>5 alan, tek ortak motor</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>Uzmanlık alanını seç</Text>
          <Text style={styles.subtitle}>
            Her alan aynı simülasyon altyapısını kullanır; değişen kısım vakalar, karar kriterleri ve profesyonel geri
            bildirim tonudur.
          </Text>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Seçim mantığı</Text>
          <Text style={styles.panelText}>
            İlk yayın iki alanda daha derin içerikle ilerleyecek. Diğer alanlar şimdiden mimariye dahil olduğu için
            kütüphane büyüdükçe akışı bozmadan yeni vakalar ekleyebileceğiz.
          </Text>
        </View>

        <View style={styles.grid}>
          {professions.map((profession) => (
            <ProfessionCard
              key={profession.slug}
              profession={profession}
              caseCount={scenarios.filter((item) => item.professionSlug === profession.slug).length}
              onPress={() => router.push({ pathname: "/alan/[slug]", params: { slug: profession.slug } })}
            />
          ))}
        </View>

        <PrimaryButton label="Panele geç" secondary onPress={() => router.replace("/panel")} />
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
    paddingBottom: 36,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  inlineMeta: {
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
  inlineMetaText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.inkSoft,
  },
  hero: {
    gap: 10,
  },
  title: {
    color: palette.ink,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
  },
  subtitle: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  panel: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  panelTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  panelText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  grid: {
    gap: 12,
  },
});
