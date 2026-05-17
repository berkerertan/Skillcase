import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CaseCard } from "../src/components/case-card";
import { MetricTile } from "../src/components/metric-tile";
import { PrimaryButton } from "../src/components/primary-button";
import { ProfessionCard } from "../src/components/profession-card";
import { professions } from "../src/data/mock";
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

export default function DashboardScreen() {
  const router = useRouter();
  const { currentUser, setWeeklyGoal, toggleFavoriteCase } = useAppSession();
  const { scenarios, tracks, getCaseBySlug, getRecommendedCase, getRecommendedTrackForHistory } =
    useContentCatalog();
  const userHistory = Array.isArray(currentUser?.history) ? currentUser.history : [];

  const attemptedSlugs = userHistory.map((item) => item.caseSlug);
  const recommendedCase = getRecommendedCase(attemptedSlugs);
  const recommendedTrack = getRecommendedTrackForHistory(userHistory, attemptedSlugs);
  const lastSession = userHistory[0];
  const spotlightCases = scenarios.slice(0, 3);
  const favoriteCases = (currentUser?.favoriteCaseSlugs ?? [])
    .map((slug) => getCaseBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 2);

  const weekStart = getWeekStart(new Date());
  const weeklyCompleted = userHistory.filter((item) => new Date(item.completedAt) >= weekStart).length;
  const weeklyGoal = currentUser?.weeklyGoal ?? 4;
  const weeklyProgress = Math.min(100, Math.round((weeklyCompleted / weeklyGoal) * 100));
  const nextGoal = Math.min(12, weeklyGoal + 1);
  const previousGoal = Math.max(1, weeklyGoal - 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>Skillcase</Text>
            <Text style={styles.greeting}>
              {currentUser
                ? `${currentUser.fullName.split(" ")[0]} için yeni pratik akışı hazır.`
                : "Profesyoneller için geliştirilmiş karar pratiği."}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/profil")}
            style={({ pressed }) => [styles.avatarBadge, pressed && styles.avatarPressed]}
          >
            <Feather name="user" size={18} color={palette.ink} />
          </Pressable>
        </View>

        <LinearGradient
          colors={[palette.heroStart, palette.heroEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroCopy}>
            <Text style={styles.heroLabel}>Günün pratiği</Text>
            <Text style={styles.heroTitle}>Her açılışta seni bir sonraki anlamlı vakaya taşı.</Text>
            <Text style={styles.heroDescription}>
              Ana panel artık yalnızca vaka göstermiyor. Günlük öneri, öğrenme hattı, haftalık hedef
              ve tekrar pratiği aynı akışta buluşuyor.
            </Text>
          </View>

          <View style={styles.heroPanel}>
            <View style={styles.heroPanelHeader}>
              <Text style={styles.heroPanelTitle}>Bugünkü öneri</Text>
              <View style={styles.liveTag}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>hazır</Text>
              </View>
            </View>

            <Text style={styles.recommendedProfession}>{recommendedCase.profession}</Text>
            <Text style={styles.recommendedTitle}>{recommendedCase.title}</Text>
            <Text style={styles.recommendedText}>{recommendedCase.summary}</Text>

            <View style={styles.heroPanelMeta}>
              <Text style={styles.heroPanelMetaText}>{recommendedCase.duration}</Text>
              <Text style={styles.heroPanelMetaText}>{recommendedCase.difficulty}</Text>
              <Text style={styles.heroPanelMetaText}>{recommendedCase.format}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.actionRow}>
          <PrimaryButton
            label="Bugünkü vakayı başlat"
            onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: recommendedCase.slug } })}
            style={styles.actionButton}
          />
          <PrimaryButton
            label="Vaka kütüphanesi"
            secondary
            onPress={() => router.push("/kutuphane")}
            style={styles.actionButton}
          />
        </View>

        <View style={styles.metricsRow}>
          <MetricTile label="Aktif alan" value="5" helper="tek ortak motor" />
          <MetricTile label="Hazır vaka" value={`${scenarios.length}`} helper="katalogda canlı" />
          <MetricTile label="Öğrenme rotası" value={`${tracks.length}`} helper="metadata temelli" />
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <View>
              <Text style={styles.goalLabel}>Haftalık hedef</Text>
              <Text style={styles.goalTitle}>
                {weeklyCompleted} / {weeklyGoal} oturum
              </Text>
            </View>

            <View style={styles.goalActions}>
              <Pressable
                onPress={() => setWeeklyGoal(previousGoal)}
                style={({ pressed }) => [styles.goalStepButton, pressed && styles.goalStepPressed]}
              >
                <Feather name="minus" size={16} color={palette.accentDeep} />
              </Pressable>
              <Pressable
                onPress={() => setWeeklyGoal(nextGoal)}
                style={({ pressed }) => [styles.goalStepButton, pressed && styles.goalStepPressed]}
              >
                <Feather name="plus" size={16} color={palette.accentDeep} />
              </Pressable>
            </View>
          </View>

          <Text style={styles.goalText}>
            Kullanıcıyı tekil kullanım yerine ritmik pratiğe taşımak için haftalık hedef görünür tutulur.
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${weeklyProgress}%` }]} />
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/ogrenme-yolu")}
          style={({ pressed }) => [styles.trackBanner, pressed && styles.trackBannerPressed]}
        >
          <View style={styles.trackBannerCopy}>
            <Text style={styles.trackBannerLabel}>Öğrenme yolu</Text>
            <Text style={styles.trackBannerTitle}>{recommendedTrack.title}</Text>
            <Text style={styles.trackBannerText}>
              {recommendedTrack.focus} odaklı bu rota, geçmiş performansa göre seni sıradaki mantıklı
              seviyeye taşır.
            </Text>
          </View>
          <Feather name="arrow-right" size={18} color={palette.accentDeep} />
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Bugünkü brifing</Text>
          <Text style={styles.sectionHint}>
            Son oturumdan çıkan ihtiyacı ve yeni vaka önerisini aynı kısa özet içinde topluyoruz.
          </Text>
        </View>

        <View style={styles.briefingCard}>
          <View style={styles.briefingRow}>
            <MaterialCommunityIcons name="radar" size={18} color={palette.accentDeep} />
            <Text style={styles.briefingTitle}>Bir sonraki odak alanı</Text>
          </View>
          <Text style={styles.briefingText}>
            {lastSession
              ? `${lastSession.summaryTone} sonrasında tekrar için ${
                  lastSession.competencyScores.slice().sort((a, b) => a.score - b.score)[0]?.label ??
                  "karar netliği"
                } boyutunu güçlendiren bir vaka öne çıkıyor.`
              : "Henüz kayıtlı oturum yok. Başlangıç için karar baskısı ile iletişim dengesini aynı anda ölçen bir vaka öne çıkarılıyor."}
          </Text>
          <View style={styles.briefingDivider} />
          <Text style={styles.briefingRecommendation}>
            Önerilen sıra: {recommendedCase.profession} · {recommendedCase.title}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Favori tekrar alanı</Text>
          <Text style={styles.sectionHint}>
            Kullanıcının geri dönmek istediği vakaları ayrı kısa bir liste olarak tutuyoruz.
          </Text>
        </View>

        {favoriteCases.length > 0 ? (
          <View style={styles.caseStack}>
            {favoriteCases.map((item) => (
              <CaseCard
                key={item.id}
                item={item}
                isFavorite
                isCompleted={attemptedSlugs.includes(item.slug)}
                onToggleFavorite={() => toggleFavoriteCase(item.slug)}
                onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: item.slug } })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Henüz favori vaka yok</Text>
            <Text style={styles.emptyText}>
              Kütüphanede yıldız verdiğin vakalar burada görünür. Bu alan tekrar pratiğinin ana giriş
              noktalarından biri olacak.
            </Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Bugünün öne çıkan vakaları</Text>
          <Text style={styles.sectionHint}>
            Kütüphaneden hızlı giriş için seçilmiş güçlü senaryolar.
          </Text>
        </View>

        <View style={styles.caseStack}>
          {spotlightCases.map((item) => (
            <CaseCard
              key={item.id}
              item={item}
              isFavorite={currentUser?.favoriteCaseSlugs.includes(item.slug)}
              isCompleted={attemptedSlugs.includes(item.slug)}
              onToggleFavorite={() => toggleFavoriteCase(item.slug)}
              onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: item.slug } })}
            />
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Uzmanlık alanları</Text>
          <Text style={styles.sectionHint}>
            Aynı simülasyon motoruyla farklı profesyonel baskı alanlarına kontrollü biçimde genişliyoruz.
          </Text>
        </View>

        <View style={styles.professionGrid}>
          {professions.map((profession) => (
            <ProfessionCard
              key={profession.slug}
              profession={profession}
              caseCount={scenarios.filter((item) => item.professionSlug === profession.slug).length}
              onPress={() => router.push({ pathname: "/alan/[slug]", params: { slug: profession.slug } })}
            />
          ))}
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
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 22,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: palette.accentDeep,
  },
  greeting: {
    marginTop: 6,
    maxWidth: 250,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    color: palette.ink,
  },
  avatarBadge: {
    height: 44,
    width: 44,
    borderRadius: 22,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.line,
  },
  avatarPressed: {
    opacity: 0.9,
  },
  hero: {
    borderRadius: 28,
    padding: 22,
    gap: 20,
    borderWidth: 1,
    borderColor: palette.heroBorder,
  },
  heroCopy: {
    gap: 10,
  },
  heroLabel: {
    alignSelf: "flex-start",
    backgroundColor: palette.heroTag,
    color: palette.accentDeep,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: "700",
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    color: palette.ink,
  },
  heroDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: palette.muted,
  },
  heroPanel: {
    backgroundColor: palette.surfaceRaised,
    borderRadius: 22,
    padding: 18,
    gap: 12,
  },
  heroPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroPanelTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: palette.ink,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: palette.heroTag,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: palette.accent,
  },
  liveText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.accentDeep,
    textTransform: "uppercase",
  },
  recommendedProfession: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  recommendedTitle: {
    color: palette.ink,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
  },
  recommendedText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  heroPanelMeta: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  heroPanelMetaText: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
  },
  goalCard: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 12,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  goalLabel: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  goalTitle: {
    marginTop: 4,
    color: palette.ink,
    fontSize: 22,
    fontWeight: "800",
  },
  goalActions: {
    flexDirection: "row",
    gap: 8,
  },
  goalStepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.badge,
    alignItems: "center",
    justifyContent: "center",
  },
  goalStepPressed: {
    opacity: 0.9,
  },
  goalText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: palette.surface,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: palette.accent,
  },
  trackBanner: {
    borderRadius: 24,
    backgroundColor: palette.badge,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  trackBannerPressed: {
    opacity: 0.95,
  },
  trackBannerCopy: {
    flex: 1,
    gap: 6,
  },
  trackBannerLabel: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  trackBannerTitle: {
    color: palette.ink,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "800",
  },
  trackBannerText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: palette.ink,
  },
  sectionHint: {
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
  },
  briefingCard: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 20,
    gap: 10,
  },
  briefingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  briefingTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  briefingText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  briefingDivider: {
    height: 1,
    backgroundColor: palette.line,
    marginVertical: 2,
  },
  briefingRecommendation: {
    color: palette.accentDeep,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "800",
  },
  caseStack: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 8,
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  professionGrid: {
    gap: 12,
  },
});
