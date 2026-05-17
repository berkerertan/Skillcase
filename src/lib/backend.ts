export type BackendMode = "local" | "supabase";

export function hasSupabaseConfig() {
  return Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL && process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
}

export function getBackendMode(): BackendMode {
  return hasSupabaseConfig() ? "supabase" : "local";
}

export function getBackendLabel(mode: BackendMode) {
  return mode === "supabase" ? "Supabase" : "Yerel geliştirme";
}
