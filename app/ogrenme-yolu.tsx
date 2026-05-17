import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { useAppSession } from "../src/store/app-session";
import { useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

export default function LearningPathScreen() {
  const router = useRouter();
  const { currentUser } = useAppSession();
  const { tracks, getCaseBySlug, getRecommendedTrackForHistory } = useContentCatalog();
  const userHistory = Array.isArray(currentUser?.history) ? currentUser.history : [];

  const attemptedSlugs = userHistory.map((item) => item.caseSlug);
  const activeTrack = getRecommendedTrackForHistory(userHistory, attemptedSlugs);
  const activeTrackCompletedCount = activeTrack.levels.filter((level) =>
    attemptedSlugs.includes(level.caseSlug),
  ).length;
  const nextLevel =
    activeTrack.levels.find((level) => !attemptedSlugs.includes(level.caseSlug)) ??
    activeTrack.levels[activeTrack.levels.length - 1];

  const weakestCompetency = userHistory
    .flatMap((item) => item.competencyScores ?? [])
    .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <BackButton onPress={() => router.back()} />
          <Text style={styles.topMeta}>Öğrenme yolu</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Skillcase akışı</Text>
          <Text style={styles.title}>Vaka pratiğini tek denemeden sistematik gelişim hattına taşı.</Text>
          <Text style={styles.description}>
            Bu ekran, kullanıcının yalnızca yeni bir vaka açmasını değil; zayıf kalan yetkinliğine göre
            bir sonraki anlamlı pratiğe ilerlemesini sağlar.
          </Text>
        </View>

        <View style={styles.activePanel}>
          <View style={styles.activeHeader}>
            <View style={styles.activeTitleBlock}>
              <Text style={styles.activeLabel}>Aktif önerilen rota</Text>
              <Text style={styles.activeTitle}>{activeTrack.title}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {activeTrackCompletedCount}/{activeTrack.levels.length}
              </Text>
            </View>
          </View>

          <Text style={styles.activeSubtitle}>{activeTrack.subtitle}</Text>
          <Text style={styles.activeFocus}>Odak: {activeTrack.focus}</Text>

          <View style={styles.reasonCard}>
            <Text style={styles.reasonLabel}>
              {weakestCompetency ? "Bu rota neden önerildi?" : "Başlangıç önerisi"}
            </Text>
            <Text style={styles.reasonText}>
              {weakestCompetency ? (
                <>
                  Son oturumlarda en kırılgan görünen başlık{" "}
                  <Text style={styles.reasonStrong}>{weakestCompetency.label}</Text>. Bu nedenle sistem,
                  aynı yetkinliği kontrollü biçimde güçlendiren bir rota öneriyor.
                </>
              ) : (
                "Henüz yeterli deneme geçmişi olmadığı için çok yönlü baskı taşıyan bir rota başlangıç hattı olarak öne çıkarılıyor."
              )}
            </Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.nextLabel}>Sıradaki seviye</Text>
          <Text style={styles.nextTitle}>{nextLevel.title}</Text>
          <Text style={styles.nextText}>{nextLevel.hedef}</Text>

          <Pressable
            onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: nextLevel.caseSlug } })}
            style={({ pressed }) => [styles.primaryCta, pressed && styles.cardPressed]}
          >
            <Text style={styles.primaryCtaText}>Bu seviyeyi başlat</Text>
            <Feather name="arrow-up-right" size={16} color={palette.surfaceRaised} />
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Seviye akışı</Text>
          <Text style={styles.sectionHint}>
            Her rota, temel refleksi ölçen oturumdan daha karmaşık risk, iletişim ve öncelik baskılarına
            doğru kademeli biçimde ilerler.
          </Text>
        </View>

        <View style={styles.levelList}>
          {activeTrack.levels.map((level, index) => {
            const caseItem = getCaseBySlug(level.caseSlug);
            const completed = attemptedSlugs.includes(level.caseSlug);
            const current = nextLevel.caseSlug === level.caseSlug;

            return (
              <View
                key={`${activeTrack.id}-${level.caseSlug}`}
                style={[styles.levelCard, completed && styles.levelCardCompleted, current && styles.levelCardCurrent]}
              >
                <View style={styles.levelIndex}>
                  <Text style={styles.levelIndexText}>{index + 1}</Text>
                </View>
                <View style={styles.levelCopy}>
                  <View style={styles.levelHeader}>
                    <Text style={styles.levelTitle}>{level.title}</Text>
                    <Text style={styles.levelState}>
                      {completed ? "Tamamlandı" : current ? "Sıradaki adım" : "Beklemede"}
                    </Text>
                  </View>
                  <Text style={styles.levelGoal}>{level.hedef}</Text>
                  {caseItem ? <Text style={styles.levelSummary}>{caseItem.summary}</Text> : null}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tüm pratik rotaları</Text>
          <Text style={styles.sectionHint}>
            Rotalar uzmanlık alanına ve baskı mantığına göre ayrılır; kullanıcıyı rastgele içerik yerine
            bilinçli bir tekrar dizisine sokar.
          </Text>
        </View>

        <View style={styles.trackList}>
          {tracks.map((track) => {
            const completedCount = track.levels.filter((level) => attemptedSlugs.includes(level.caseSlug)).length;
            const firstOpenLevel =
              track.levels.find((level) => !attemptedSlugs.includes(level.caseSlug)) ??
              track.levels[track.levels.length - 1];

            return (
              <Pressable
                key={track.id}
                onPress={() =>
                  router.push({ pathname: "/vaka/[slug]", params: { slug: firstOpenLevel.caseSlug } })
                }
                style={({ pressed }) => [styles.trackCard, pressed && styles.cardPressed]}
              >
                <Text style={styles.trackTitle}>{track.title}</Text>
                <Text style={styles.trackSubtitle}>{track.subtitle}</Text>
                <Text style={styles.trackFocus}>Odak: {track.focus}</Text>
                <View style={styles.trackFooter}>
                  <Text style={styles.trackProgress}>
                    İlerleme: {completedCount}/{track.levels.length}
                  </Text>
                  <Text style={styles.trackAction}>Vakaya git</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 36, gap: 18 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topMeta: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  hero: { borderRadius: 28, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 22, gap: 10 },
  eyebrow: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  description: { color: palette.inkSoft, fontSize: 15, lineHeight: 22 },
  activePanel: { borderRadius: 28, backgroundColor: palette.badge, padding: 22, gap: 12 },
  activeHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  activeTitleBlock: { flex: 1, gap: 6 },
  activeLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  activeTitle: { color: palette.ink, fontSize: 24, lineHeight: 30, fontWeight: "800" },
  badge: { borderRadius: 999, backgroundColor: palette.surfaceRaised, paddingHorizontal: 12, paddingVertical: 8 },
  badgeText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  activeSubtitle: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  activeFocus: { color: palette.ink, fontSize: 14, lineHeight: 20, fontWeight: "700" },
  reasonCard: { borderRadius: 18, backgroundColor: palette.surfaceRaised, padding: 16, gap: 6 },
  reasonLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  reasonText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  reasonStrong: { color: palette.ink, fontWeight: "800" },
  divider: { height: 1, backgroundColor: palette.line, marginVertical: 2 },
  nextLabel: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  nextTitle: { color: palette.ink, fontSize: 18, lineHeight: 24, fontWeight: "800" },
  nextText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  primaryCta: {
    marginTop: 4,
    borderRadius: 18,
    backgroundColor: palette.accentDeep,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  primaryCtaText: { color: palette.surfaceRaised, fontSize: 15, fontWeight: "800" },
  sectionHeader: { gap: 4 },
  sectionTitle: { color: palette.ink, fontSize: 20, fontWeight: "800" },
  sectionHint: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  levelList: { gap: 12 },
  levelCard: { borderRadius: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, flexDirection: "row", gap: 14 },
  levelCardCompleted: { borderColor: "#d7c39f", backgroundColor: "#fff6ea" },
  levelCardCurrent: { borderColor: palette.accentDeep },
  levelIndex: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: palette.badge },
  levelIndexText: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  levelCopy: { flex: 1, gap: 6 },
  levelHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  levelTitle: { flex: 1, color: palette.ink, fontSize: 15, lineHeight: 22, fontWeight: "800" },
  levelState: { color: palette.accentDeep, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  levelGoal: { color: palette.inkSoft, fontSize: 14, lineHeight: 21, fontWeight: "700" },
  levelSummary: { color: palette.muted, fontSize: 13, lineHeight: 20 },
  trackList: { gap: 12 },
  trackCard: { borderRadius: 22, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.line, padding: 18, gap: 8 },
  trackTitle: { color: palette.ink, fontSize: 17, fontWeight: "800" },
  trackSubtitle: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  trackFocus: { color: palette.accentDeep, fontSize: 13, lineHeight: 20, fontWeight: "700" },
  trackFooter: { marginTop: 4, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  trackProgress: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  trackAction: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  cardPressed: { opacity: 0.94 },
});
