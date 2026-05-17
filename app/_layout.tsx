import { Redirect, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

import { AppSessionProvider, useAppSession } from "../src/store/app-session";
import { ContentCatalogProvider, useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

function AppGuard() {
  const { loading, currentUser } = useAppSession();
  const { loading: contentLoading } = useContentCatalog();
  const segments = useSegments();
  const rootSegment = segments[0];
  const isPublic = rootSegment === "giris" || rootSegment === "kayit";
  const isAdminRoute =
    rootSegment === "admin" ||
    rootSegment === "admin-vakalar" ||
    rootSegment === "admin-vaka" ||
    rootSegment === "admin-vaka-editor";

  if (loading || contentLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: palette.canvas,
          gap: 10,
        }}
      >
        <Text style={{ color: palette.accentDeep, fontSize: 14, fontWeight: "800" }}>
          Skillcase hazırlanıyor
        </Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>
          Oturum, uygulama ayarları ve vaka kataloğu yükleniyor.
        </Text>
      </View>
    );
  }

  if (!currentUser && !isPublic) {
    return <Redirect href="/giris" />;
  }

  if (currentUser && isPublic) {
    return <Redirect href={currentUser.role === "admin" ? "/admin" : "/panel"} />;
  }

  if (currentUser?.role === "admin" && !isAdminRoute) {
    return <Redirect href="/admin" />;
  }

  if (currentUser && currentUser.role !== "admin" && isAdminRoute) {
    return <Redirect href="/panel" />;
  }

  return (
    <>
      <StatusBar style="dark" backgroundColor={palette.canvas} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: palette.canvas,
          },
          animation: "fade",
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppSessionProvider>
      <ContentCatalogProvider>
        <AppGuard />
      </ContentCatalogProvider>
    </AppSessionProvider>
  );
}
