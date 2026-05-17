import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { CaseCard } from "../src/components/case-card";
import { difficultyFilters, professions, type DifficultyFilter } from "../src/data/mock";
import { useAppSession } from "../src/store/app-session";
import { useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

type StatusFilter = "Tümü" | "Favoriler" | "Tamamlanan" | "Önerilen";

export default function LibraryScreen() {
  const router = useRouter();
  const { currentUser, toggleFavoriteCase } = useAppSession();
  const { scenarios, getRecommendedCase } = useContentCatalog();
  const userHistory = Array.isArray(currentUser?.history) ? currentUser.history : [];
  const [query, setQuery] = useState("");
  const [professionFilter, setProfessionFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("Tümü");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Tümü");

  const attemptedSlugs = userHistory.map((item) => item.caseSlug);
  const favoriteSlugs = currentUser?.favoriteCaseSlugs ?? [];
  const recommendedCase = getRecommendedCase(attemptedSlugs);

  const filteredCases = useMemo(() => {
    return scenarios.filter((item) => {
      const matchesQuery =
        query.trim().length === 0 ||
        item.title.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")) ||
        item.summary.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"));

      const matchesProfession = professionFilter === "all" || item.professionSlug === professionFilter;
      const matchesDifficulty = difficultyFilter === "Tümü" || item.difficulty === difficultyFilter;
      const matchesStatus =
        statusFilter === "Tümü" ||
        (statusFilter === "Favoriler" && favoriteSlugs.includes(item.slug)) ||
        (statusFilter === "Tamamlanan" && attemptedSlugs.includes(item.slug)) ||
        (statusFilter === "Önerilen" && item.slug === recommendedCase.slug);

      return matchesQuery && matchesProfession && matchesDifficulty && matchesStatus;
    });
  }, [attemptedSlugs, difficultyFilter, favoriteSlugs, professionFilter, query, recommendedCase.slug, scenarios, statusFilter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.counterBadge}>
            <Feather name="book-open" size={16} color={palette.accentDeep} />
            <Text style={styles.counterText}>{filteredCases.length} vaka</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>Vaka kütüphanesi</Text>
          <Text style={styles.subtitle}>
            Uzmanlık, zorluk ve durum filtresiyle doğru vakayı hızlı bul. Buradan favori tekrarları,
            tamamlananları ve sistemin önerdiği bir sonraki vakayı da ayırabiliyoruz.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Feather name="search" size={18} color={palette.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Vaka ara"
            placeholderTextColor={palette.muted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Durum filtresi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {(["Tümü", "Favoriler", "Tamamlanan", "Önerilen"] as StatusFilter[]).map((item) => (
              <FilterChip key={item} label={item} active={statusFilter === item} onPress={() => setStatusFilter(item)} />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Uzmanlık filtresi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            <FilterChip label="Tümü" active={professionFilter === "all"} onPress={() => setProfessionFilter("all")} />
            {professions.map((profession) => (
              <FilterChip
                key={profession.slug}
                label={profession.title}
                active={professionFilter === profession.slug}
                onPress={() => setProfessionFilter(profession.slug)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Zorluk filtresi</Text>
          <View style={styles.levelRow}>
            {difficultyFilters.map((item) => (
              <FilterChip
                key={item}
                label={item}
                active={difficultyFilter === item}
                onPress={() => setDifficultyFilter(item)}
                compact
              />
            ))}
          </View>
        </View>

        <View style={styles.infoBand}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Format</Text>
            <Text style={styles.infoValue}>Seçim + açık yanıt</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Öneri mantığı</Text>
            <Text style={styles.infoValue}>Geçmişe göre yönlenen akış</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sonuçlar</Text>
          <Text style={styles.sectionHint}>
            Karttan detay sayfasına, oradan brifing ve oturuma geçebilirsin.
          </Text>

          <View style={styles.caseStack}>
            {filteredCases.length > 0 ? (
              filteredCases.map((item) => (
                <CaseCard
                  key={item.id}
                  item={item}
                  isFavorite={favoriteSlugs.includes(item.slug)}
                  isCompleted={attemptedSlugs.includes(item.slug)}
                  onToggleFavorite={() => toggleFavoriteCase(item.slug)}
                  onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: item.slug } })}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>Filtrelere uyan vaka bulunamadı</Text>
                <Text style={styles.emptyText}>
                  Aramayı sadeleştir ya da farklı bir alan seçerek tekrar dene.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type FilterChipProps = {
  label: string;
  active: boolean;
  compact?: boolean;
  onPress: () => void;
};

function FilterChip({ label, active, compact, onPress }: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.compactChip,
        active && styles.chipActive,
        pressed && styles.chipPressed,
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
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
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  counterBadge: {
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
  counterText: {
    color: palette.inkSoft,
    fontSize: 12,
    fontWeight: "700",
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
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchInput: {
    flex: 1,
    color: palette.ink,
    fontSize: 15,
    paddingVertical: 0,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionHint: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  filterRow: {
    gap: 10,
    paddingRight: 20,
  },
  levelRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  compactChip: {
    minWidth: 72,
    alignItems: "center",
  },
  chipActive: {
    backgroundColor: palette.badge,
    borderColor: palette.heroBorder,
  },
  chipPressed: {
    opacity: 0.9,
  },
  chipText: {
    color: palette.inkSoft,
    fontSize: 13,
    fontWeight: "700",
  },
  chipTextActive: {
    color: palette.accentDeep,
  },
  infoBand: {
    flexDirection: "row",
    gap: 12,
  },
  infoItem: {
    flex: 1,
    minHeight: 94,
    borderRadius: 20,
    backgroundColor: palette.surface,
    padding: 16,
    justifyContent: "space-between",
  },
  infoLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  infoValue: {
    color: palette.ink,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "800",
  },
  caseStack: {
    gap: 12,
  },
  emptyState: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 20,
    gap: 8,
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  emptyText: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
