import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { difficultyFilters, professions, type DifficultyFilter } from "../src/data/mock";
import { useContentCatalog, type AdminScenarioItem } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

type WorkflowFilter = "all" | "live" | "published-local" | "ready" | "draft";

function getWorkflowLabel(status: WorkflowFilter | AdminScenarioItem["workflowStatus"]) {
  switch (status) {
    case "live":
      return "Canlı";
    case "published-local":
      return "Yerelde yayınlandı";
    case "ready":
      return "Yayına hazır";
    case "draft":
      return "Taslak";
    default:
      return "Tümü";
  }
}

export default function AdminScenarioLibraryScreen() {
  const router = useRouter();
  const { adminCatalog, source } = useContentCatalog();
  const [query, setQuery] = useState("");
  const [professionFilter, setProfessionFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("Tümü");
  const [workflowFilter, setWorkflowFilter] = useState<WorkflowFilter>("all");

  const workflowCounts = useMemo(() => {
    return {
      all: adminCatalog.length,
      live: adminCatalog.filter((item) => item.workflowStatus === "live").length,
      "published-local": adminCatalog.filter((item) => item.workflowStatus === "published-local").length,
      ready: adminCatalog.filter((item) => item.workflowStatus === "ready").length,
      draft: adminCatalog.filter((item) => item.workflowStatus === "draft").length,
    };
  }, [adminCatalog]);

  const filteredScenarios = useMemo(() => {
    return adminCatalog.filter((item) => {
      const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
      const matchesQuery =
        normalizedQuery.length === 0 ||
        item.title.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
        item.summary.toLocaleLowerCase("tr-TR").includes(normalizedQuery);

      const matchesProfession = professionFilter === "all" || item.professionSlug === professionFilter;
      const matchesDifficulty = difficultyFilter === "Tümü" || item.difficulty === difficultyFilter;
      const matchesWorkflow = workflowFilter === "all" || item.workflowStatus === workflowFilter;

      return matchesQuery && matchesProfession && matchesDifficulty && matchesWorkflow;
    });
  }, [adminCatalog, difficultyFilter, professionFilter, query, workflowFilter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.headerActions}>
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeText}>{source === "supabase" ? "Supabase" : "Fallback katalog"}</Text>
            </View>
            <Pressable
              onPress={() => router.push("/admin-vaka-editor")}
              style={({ pressed }) => [styles.createButton, pressed && styles.createButtonPressed]}
            >
              <Feather name="plus" size={16} color={palette.surfaceRaised} />
              <Text style={styles.createButtonText}>Yeni taslak</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>Admin vaka yönetimi</Text>
          <Text style={styles.subtitle}>
            Canlı katalog, yerel yayınlar ve editöryel taslaklar aynı yüzeyde toplanır. Amaç yalnızca içerik
            listelemek değil, vaka hattını kontrollü biçimde yayına almak.
          </Text>
        </View>

        <View style={styles.statusStrip}>
          <StatusSummary label="Toplam" value={workflowCounts.all} />
          <StatusSummary label="Canlı" value={workflowCounts.live} accent />
          <StatusSummary label="Hazır" value={workflowCounts.ready} />
          <StatusSummary label="Taslak" value={workflowCounts.draft} />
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
          <Text style={styles.sectionTitle}>Yayın durumu</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {(["all", "live", "published-local", "ready", "draft"] as const).map((status) => (
              <FilterChip
                key={status}
                label={`${getWorkflowLabel(status)} · ${workflowCounts[status]}`}
                active={workflowFilter === status}
                onPress={() => setWorkflowFilter(status)}
              />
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
          <View style={styles.filterWrap}>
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

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yayın ve taslak listesi</Text>
          <Text style={styles.sectionHint}>{filteredScenarios.length} kayıt eşleşti.</Text>

          <View style={styles.cardList}>
            {filteredScenarios.map((scenario) => {
              const openStepCount = scenario.sessionSteps.filter((step) => step.type === "open").length;
              const choiceStepCount = scenario.sessionSteps.filter((step) => step.type === "choice").length;
              const statusLabel = getWorkflowLabel(scenario.workflowStatus);

              return (
                <Pressable
                  key={`${scenario.slug}-${scenario.workflowStatus}`}
                  onPress={() => router.push({ pathname: "/admin-vaka/[slug]", params: { slug: scenario.slug } })}
                  style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                >
                  <View style={styles.cardTop}>
                    <Text style={styles.profession}>{scenario.profession}</Text>
                    <View style={styles.cardBadges}>
                      <View style={styles.statusPill}>
                        <Text style={styles.statusPillText}>{statusLabel}</Text>
                      </View>
                      <Text style={styles.cardMeta}>
                        {scenario.difficulty} · {scenario.duration}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.cardTitle}>{scenario.title}</Text>
                  <Text style={styles.cardSummary}>{scenario.summary}</Text>

                  <View style={styles.statsRow}>
                    <StatPill label={`${scenario.sessionSteps.length} adım`} />
                    <StatPill label={`${choiceStepCount} seçim`} />
                    <StatPill label={`${openStepCount} açık yanıt`} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  compact,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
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

function StatPill({ label }: { label: string }) {
  return (
    <View style={styles.statPill}>
      <Text style={styles.statPillText}>{label}</Text>
    </View>
  );
}

function StatusSummary({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <View style={[styles.summaryCard, accent && styles.summaryCardAccent]}>
      <Text style={[styles.summaryValue, accent && styles.summaryValueAccent]}>{value}</Text>
      <Text style={[styles.summaryLabel, accent && styles.summaryLabelAccent]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 18 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  metaBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.badge,
  },
  metaBadgeText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: palette.accentDeep,
  },
  createButtonPressed: { opacity: 0.9 },
  createButtonText: { color: palette.surfaceRaised, fontSize: 12, fontWeight: "800" },
  hero: { gap: 10 },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: "800" },
  subtitle: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  statusStrip: { flexDirection: "row", gap: 10 },
  summaryCard: {
    flex: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 4,
  },
  summaryCardAccent: {
    backgroundColor: palette.badge,
    borderColor: palette.heroBorder,
  },
  summaryValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  summaryValueAccent: { color: palette.accentDeep },
  summaryLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  summaryLabelAccent: { color: palette.accentDeep },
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
  searchInput: { flex: 1, color: palette.ink, fontSize: 15, paddingVertical: 0 },
  section: { gap: 10 },
  sectionTitle: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  sectionHint: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  filterRow: { gap: 10, paddingRight: 20 },
  filterWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  compactChip: { minWidth: 72, alignItems: "center" },
  chipActive: { backgroundColor: palette.badge, borderColor: palette.heroBorder },
  chipPressed: { opacity: 0.9 },
  chipText: { color: palette.inkSoft, fontSize: 13, fontWeight: "700" },
  chipTextActive: { color: palette.accentDeep },
  cardList: { gap: 12 },
  card: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 10,
  },
  cardPressed: { opacity: 0.92 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  profession: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  cardBadges: { alignItems: "flex-end", gap: 6 },
  statusPill: { borderRadius: 999, backgroundColor: palette.surface, paddingHorizontal: 10, paddingVertical: 6 },
  statusPillText: { color: palette.accentDeep, fontSize: 11, fontWeight: "800" },
  cardMeta: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  cardTitle: { color: palette.ink, fontSize: 17, lineHeight: 24, fontWeight: "800" },
  cardSummary: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statPill: { borderRadius: 999, backgroundColor: palette.surface, paddingHorizontal: 10, paddingVertical: 7 },
  statPillText: { color: palette.accentDeep, fontSize: 12, fontWeight: "700" },
});
