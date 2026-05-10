import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CaseCard } from "../src/components/case-card";
import { MetricTile } from "../src/components/metric-tile";
import { PrimaryButton } from "../src/components/primary-button";
import { ProfessionCard } from "../src/components/profession-card";
import { featuredCases, professions } from "../src/data/mock";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

export default function DashboardScreen() {
  const router = useRouter();
  const { currentUser } = useAppSession();
  const spotlightCases = featuredCases.slice(0, 3);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>Skillcase</Text>
            <Text style={styles.greeting}>
              {currentUser
                ? `${currentUser.fullName.split(" ")[0]} için yeni vaka akışı hazır.`
                : "Profesyoneller için geliştirilmiş karar pratiği."}
            </Text>
          </View>
          <Pressable onPress={() => router.push("/profil")} style={({ pressed }) => [styles.avatarBadge, pressed && styles.avatarPressed]}>
            <Feather name="user" size={18} color={palette.ink} />
          </Pressable>
        </View>

        <LinearGradient colors={[palette.heroStart, palette.heroEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroLabel}>İçerik odaklı sürüm</Text>
            <Text style={styles.heroTitle}>Kütüphane, senaryo çeşitliliği ve karar kalitesi büyüyor.</Text>
            <Text style={styles.heroDescription}>
              Skillcase artık sadece tekil örnek ekranlardan oluşmuyor. Farklı uzmanlıklarda filtrelenebilir vaka
              akışı, sürpriz kırılımlar ve yetkinlik bazlı içerik katmanı ile gelişiyor.
            </Text>
          </View>

          <View style={styles.heroPanel}>
            <View style={styles.heroPanelHeader}>
              <Text style={styles.heroPanelTitle}>Bu turda öne çıkanlar</Text>
              <View style={styles.liveTag}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>güncel</Text>
              </View>
            </View>

            <View style={styles.heroPanelRow}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={18} color={palette.accentDeep} />
              <Text style={styles.heroPanelText}>Filtrelenebilir vaka kütüphanesi</Text>
            </View>
            <View style={styles.heroPanelRow}>
              <MaterialCommunityIcons name="shape-outline" size={18} color={palette.accentDeep} />
              <Text style={styles.heroPanelText}>Alan, zorluk ve format bazlı içerik ayrışması</Text>
            </View>
            <View style={styles.heroPanelRow}>
              <MaterialCommunityIcons name="flash-outline" size={18} color={palette.accentDeep} />
              <Text style={styles.heroPanelText}>Daha fazla sürpriz kırılım ve adım yapısı</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.actionRow}>
          <PrimaryButton label="Vaka kütüphanesi" onPress={() => router.push("/kutuphane")} style={styles.actionButton} />
          <PrimaryButton label="Uzmanlık seç" secondary onPress={() => router.push("/uzmanlik")} style={styles.actionButton} />
        </View>

        <View style={styles.metricsRow}>
          <MetricTile label="Aktif alan" value="5" helper="tek ortak motor" />
          <MetricTile label="Hazır vaka" value={`${featuredCases.length}`} helper="ilk içerik paketi" />
          <MetricTile label="Oturum tipi" value="2" helper="seçim + açık yanıt" />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Bugünün öne çıkan vakaları</Text>
          <Text style={styles.sectionHint}>Kütüphaneden hızlı giriş için seçilmiş üç güçlü senaryo.</Text>
        </View>

        <View style={styles.caseStack}>
          {spotlightCases.map((item) => (
            <CaseCard key={item.id} item={item} onPress={() => router.push({ pathname: "/vaka/[slug]", params: { slug: item.slug } })} />
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Uzmanlık alanları</Text>
          <Text style={styles.sectionHint}>İki güçlü alanla başla, aynı motorla kontrollü şekilde büyüt.</Text>
        </View>

        <View style={styles.professionGrid}>
          {professions.map((profession) => (
            <ProfessionCard
              key={profession.slug}
              profession={profession}
              onPress={() => router.push({ pathname: "/alan/[slug]", params: { slug: profession.slug } })}
            />
          ))}
        </View>

        <View style={styles.libraryPanel}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>İçerik kütüphanesi mantığı</Text>
            <Text style={styles.sectionHint}>Yeni eklenen ekran, içerik keşfini profil yerine merkeze alıyor.</Text>
          </View>

          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>1</Text>
            <View style={styles.flowCopy}>
              <Text style={styles.flowTitle}>Alan filtresi</Text>
              <Text style={styles.flowText}>Kullanıcı önce uzmanlığa göre kütüphaneyi daraltır.</Text>
            </View>
          </View>

          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>2</Text>
            <View style={styles.flowCopy}>
              <Text style={styles.flowTitle}>Zorluk ve arama</Text>
              <Text style={styles.flowText}>Temel, orta ve ileri vakalar hızlıca ayrışır; başlık araması desteklenir.</Text>
            </View>
          </View>

          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>3</Text>
            <View style={styles.flowCopy}>
              <Text style={styles.flowTitle}>Karar akışına geçiş</Text>
              <Text style={styles.flowText}>Seçilen vaka detay, brifing ve oturum ekranlarına kesintisiz bağlanır.</Text>
            </View>
          </View>
        </View>

        <View style={styles.feedbackPanel}>
          <View style={styles.feedbackHeader}>
            <Text style={styles.sectionTitle}>İçerik ilkeleri</Text>
            <View style={styles.feedbackChip}>
              <Text style={styles.feedbackChipText}>Profesyonel ton</Text>
            </View>
          </View>

          <Text style={styles.feedbackDescription}>
            Yeni içeriklerde amacımız, vakaları sadece çoğaltmak değil; her alan için gerçekçi baskı, iletişim riski ve
            karar sonucunu daha belirgin hissettirmek.
          </Text>

          <View style={styles.feedbackList}>
            <Text style={styles.feedbackItem}>Her vaka bir hedef, sürpriz kırılım ve ölçülecek kazanım seti taşır.</Text>
            <Text style={styles.feedbackItem}>Açık yanıt bölümleri yalnızca yazdırmak için değil, muhakemeyi görünür kılmak için kullanılır.</Text>
            <Text style={styles.feedbackItem}>Aynı senaryo motoru üzerinde farklı meslekler için kontrollü genişleme korunur.</Text>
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
    gap: 14,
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
  heroPanelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  heroPanelText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: palette.inkSoft,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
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
  professionGrid: {
    gap: 12,
  },
  caseStack: {
    gap: 12,
  },
  libraryPanel: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 20,
    gap: 14,
  },
  flowStep: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  flowIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.badge,
    color: palette.accentDeep,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 13,
    fontWeight: "800",
    overflow: "hidden",
    paddingTop: 5,
  },
  flowCopy: {
    flex: 1,
    gap: 4,
  },
  flowTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: "800",
  },
  flowText: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  feedbackPanel: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 20,
    gap: 14,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  feedbackChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: palette.badge,
  },
  feedbackChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.accentDeep,
  },
  feedbackDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: palette.inkSoft,
  },
  feedbackList: {
    gap: 10,
  },
  feedbackItem: {
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
  },
});
