import { Feather } from "@expo/vector-icons";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

export default function AdminScreen() {
  const { currentUser, allUsers, appSettings, toggleAppSetting, clearUserHistory, removeUser, logout } = useAppSession();

  const metrics = useMemo(() => {
    const nonAdminUsers = allUsers.filter((user) => user.role !== "admin");
    const totalSessions = nonAdminUsers.reduce((sum, user) => sum + user.history.length, 0);
    const averageScoreBase = nonAdminUsers.flatMap((user) => user.history);
    const averageScore = averageScoreBase.length
      ? Math.round(averageScoreBase.reduce((sum, item) => sum + item.percentage, 0) / averageScoreBase.length)
      : 0;

    return {
      totalUsers: nonAdminUsers.length,
      totalSessions,
      averageScore,
    };
  }, [allUsers]);

  const recentUsers = allUsers
    .filter((user) => user.role !== "admin")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.eyebrow}>Admin Paneli</Text>
              <Text style={styles.title}>Skillcase kontrol merkezi</Text>
            </View>
            <View style={styles.adminBadge}>
              <Feather name="shield" size={15} color={palette.accentDeep} />
              <Text style={styles.adminBadgeText}>{currentUser?.fullName ?? "Admin"}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>
            Bu alan vaka içeriklerinden bağımsızdır. Amaç uygulama ayarlarını, kullanıcı akışını ve yerel test kontrolünü tek yüz üzerinden yönetmek.
          </Text>
        </View>

        <View style={styles.metricBand}>
          <MetricCard label="Kullanıcı" value={`${metrics.totalUsers}`} helper="admin hariç" />
          <MetricCard label="Toplam oturum" value={`${metrics.totalSessions}`} helper="kaydedilmiş deneme" />
          <MetricCard label="Ortalama skor" value={`${metrics.averageScore}`} helper="tüm kullanıcılar" />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Uygulama kontrolleri</Text>
          <ControlRow
            title="Bakım modu"
            description="Giriş ekranında durum göstergesi olarak görünür; operasyonel testlerde kullanılabilir."
            value={appSettings.maintenanceMode}
            onValueChange={() => toggleAppSetting("maintenanceMode")}
          />
          <ControlRow
            title="Yeni kullanıcı kaydı"
            description="Kapandığında kayıt ekranı yeni kullanıcı oluşturmaz."
            value={appSettings.registrationOpen}
            onValueChange={() => toggleAppSetting("registrationOpen")}
          />
          <ControlRow
            title="İçgörü paneli"
            description="Admin yüzünde operasyon metriklerini görünür tutar."
            value={appSettings.insightsPanelEnabled}
            onValueChange={() => toggleAppSetting("insightsPanelEnabled")}
          />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Kullanıcı kontrolü</Text>
          {recentUsers.length === 0 ? (
            <Text style={styles.emptyText}>Henüz yönetilecek kayıtlı kullanıcı yok.</Text>
          ) : (
            recentUsers.map((user) => (
              <View key={user.id} style={styles.userCard}>
                <View style={styles.userTop}>
                  <View style={styles.userCopy}>
                    <Text style={styles.userName}>{user.fullName}</Text>
                    <Text style={styles.userMeta}>
                      {user.email} · {user.role === "developer" ? "Geliştirme modu" : "Standart kullanıcı"}
                    </Text>
                  </View>
                  <Text style={styles.userScore}>{user.history.length} oturum</Text>
                </View>

                <View style={styles.userActions}>
                  <PrimaryButton
                    label="Geçmişi temizle"
                    secondary
                    onPress={() => clearUserHistory(user.id)}
                    style={styles.userActionButton}
                  />
                  <PrimaryButton
                    label="Kullanıcıyı sil"
                    secondary
                    onPress={() => removeUser(user.id)}
                    style={styles.userActionButton}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Oturum notu</Text>
          <Text style={styles.noteText}>
            Admin paneli şu aşamada yerel test amaçlı çalışıyor. Vaka yönetimi, içerik editörü veya kurumsal raporlama bu yüzün dışında tutuldu; burada yalnızca uygulama ve kullanıcı kontrolü var.
          </Text>
        </View>

        <PrimaryButton label="Admin oturumunu kapat" secondary onPress={logout} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function ControlRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: () => void;
}) {
  return (
    <View style={styles.controlRow}>
      <View style={styles.controlCopy}>
        <Text style={styles.controlTitle}>{title}</Text>
        <Text style={styles.controlDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        thumbColor={value ? "#fff7ed" : "#ffffff"}
        trackColor={{ false: "#e5d4be", true: palette.accent }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },
  hero: {
    borderRadius: 26,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.heroBorder,
    padding: 22,
    gap: 12,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  eyebrow: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  title: {
    marginTop: 6,
    color: palette.ink,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: palette.badge,
  },
  adminBadgeText: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
  },
  metricBand: {
    flexDirection: "row",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: palette.surface,
    padding: 16,
    gap: 6,
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  metricValue: {
    color: palette.ink,
    fontSize: 26,
    fontWeight: "800",
  },
  metricHelper: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  sectionCard: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 14,
  },
  sectionTitle: {
    color: palette.ink,
    fontSize: 19,
    fontWeight: "800",
  },
  controlRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 4,
  },
  controlCopy: {
    flex: 1,
    gap: 4,
  },
  controlTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: "800",
  },
  controlDescription: {
    color: palette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  emptyText: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  userCard: {
    borderRadius: 18,
    backgroundColor: palette.surface,
    padding: 16,
    gap: 12,
  },
  userTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
  },
  userCopy: {
    flex: 1,
    gap: 4,
  },
  userName: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: "800",
  },
  userMeta: {
    color: palette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  userScore: {
    color: palette.accentDeep,
    fontSize: 13,
    fontWeight: "800",
  },
  userActions: {
    flexDirection: "row",
    gap: 10,
  },
  userActionButton: {
    flex: 1,
  },
  noteText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 21,
  },
});
