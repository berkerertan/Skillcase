import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

type StoredState = {
  users: UserProfile[];
  currentUserId: string | null;
  appSettings?: AppSettings;
};

export type UserRole = "member" | "developer" | "admin";

export type AppSettings = {
  maintenanceMode: boolean;
  registrationOpen: boolean;
  insightsPanelEnabled: boolean;
};

export type SessionHistoryEntry = {
  id: string;
  caseSlug: string;
  caseTitle: string;
  profession: string;
  percentage: number;
  totalScore: number;
  maxScore: number;
  summaryTone: string;
  completedAt: string;
  competencyScores: Array<{
    label: string;
    score: number;
    maxScore: number;
  }>;
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  createdAt: string;
  history: SessionHistoryEntry[];
  role: UserRole;
  isDeveloper?: boolean;
};

type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type AuthResult = {
  ok: boolean;
  message?: string;
  route?: "/panel" | "/admin";
};

type AppSessionContextValue = {
  loading: boolean;
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  appSettings: AppSettings;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  login: (payload: LoginPayload) => Promise<AuthResult>;
  continueAsDeveloper: () => Promise<"/panel">;
  continueAsAdmin: () => Promise<"/admin">;
  logout: () => Promise<void>;
  saveSession: (entry: SessionHistoryEntry) => Promise<void>;
  toggleAppSetting: (key: keyof AppSettings) => Promise<void>;
  clearUserHistory: (userId: string) => Promise<void>;
  removeUser: (userId: string) => Promise<void>;
};

const STORAGE_KEY = "skillcase-app-session";

const defaultSettings: AppSettings = {
  maintenanceMode: false,
  registrationOpen: true,
  insightsPanelEnabled: true,
};

const AppSessionContext = createContext<AppSessionContextValue | null>(null);

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getRouteForRole(role: UserRole): "/panel" | "/admin" {
  return role === "admin" ? "/admin" : "/panel";
}

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    async function hydrate() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setLoading(false);
          return;
        }

        const parsed = JSON.parse(raw) as StoredState;
        setUsers(parsed.users ?? []);
        setCurrentUserId(parsed.currentUserId ?? null);
        setAppSettings(parsed.appSettings ?? defaultSettings);
      } finally {
        setLoading(false);
      }
    }

    hydrate();
  }, []);

  const persist = async (
    nextUsers: UserProfile[],
    nextCurrentUserId: string | null,
    nextSettings: AppSettings = appSettings,
  ) => {
    const payload: StoredState = {
      users: nextUsers,
      currentUserId: nextCurrentUserId,
      appSettings: nextSettings,
    };

    setUsers(nextUsers);
    setCurrentUserId(nextCurrentUserId);
    setAppSettings(nextSettings);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  };

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) ?? null,
    [currentUserId, users],
  );

  const register = async ({ fullName, email, password }: RegisterPayload): Promise<AuthResult> => {
    const trimmedName = fullName.trim();
    const normalizedEmail = normalizeEmail(email);
    const trimmedPassword = password.trim();

    if (!appSettings.registrationOpen) {
      return { ok: false, message: "Yeni kayıtlar şu anda kapalı." };
    }

    if (!trimmedName || !normalizedEmail || !trimmedPassword) {
      return { ok: false, message: "Tüm alanları doldurman gerekiyor." };
    }

    const exists = users.some((user) => normalizeEmail(user.email) === normalizedEmail);
    if (exists) {
      return { ok: false, message: "Bu e-posta ile daha önce hesap oluşturulmuş." };
    }

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      fullName: trimmedName,
      email: normalizedEmail,
      password: trimmedPassword,
      createdAt: new Date().toISOString(),
      history: [],
      role: "member",
    };

    const nextUsers = [...users, newUser];
    await persist(nextUsers, newUser.id);
    return { ok: true, route: "/panel" };
  };

  const login = async ({ email, password }: LoginPayload): Promise<AuthResult> => {
    const normalizedEmail = normalizeEmail(email);
    const trimmedPassword = password.trim();
    const user = users.find(
      (entry) => normalizeEmail(entry.email) === normalizedEmail && entry.password === trimmedPassword,
    );

    if (!user) {
      return { ok: false, message: "E-posta veya şifre eşleşmedi." };
    }

    await persist(users, user.id);
    return { ok: true, route: getRouteForRole(user.role) };
  };

  const continueAsDeveloper = async (): Promise<"/panel"> => {
    const existingDeveloper = users.find((user) => user.role === "developer");

    if (existingDeveloper) {
      await persist(users, existingDeveloper.id);
      return "/panel";
    }

    const developerUser: UserProfile = {
      id: "developer-preview-user",
      fullName: "Geliştirme Modu",
      email: "dev@skillcase.local",
      password: "dev-mode",
      createdAt: new Date().toISOString(),
      history: [],
      role: "developer",
      isDeveloper: true,
    };

    const nextUsers = [...users, developerUser];
    await persist(nextUsers, developerUser.id);
    return "/panel";
  };

  const continueAsAdmin = async (): Promise<"/admin"> => {
    const existingAdmin = users.find((user) => user.role === "admin");

    if (existingAdmin) {
      await persist(users, existingAdmin.id);
      return "/admin";
    }

    const adminUser: UserProfile = {
      id: "admin-control-user",
      fullName: "Skillcase Admin",
      email: "admin@skillcase.local",
      password: "admin-mode",
      createdAt: new Date().toISOString(),
      history: [],
      role: "admin",
    };

    const nextUsers = [...users, adminUser];
    await persist(nextUsers, adminUser.id);
    return "/admin";
  };

  const logout = async () => {
    await persist(users, null);
  };

  const saveSession = async (entry: SessionHistoryEntry) => {
    if (!currentUser || currentUser.role === "admin") {
      return;
    }

    const nextUsers = users.map((user) =>
      user.id === currentUser.id
        ? {
            ...user,
            history: [entry, ...user.history],
          }
        : user,
    );

    await persist(nextUsers, currentUser.id);
  };

  const toggleAppSetting = async (key: keyof AppSettings) => {
    const nextSettings = {
      ...appSettings,
      [key]: !appSettings[key],
    };

    await persist(users, currentUserId, nextSettings);
  };

  const clearUserHistory = async (userId: string) => {
    const nextUsers = users.map((user) =>
      user.id === userId
        ? {
            ...user,
            history: [],
          }
        : user,
    );

    await persist(nextUsers, currentUserId);
  };

  const removeUser = async (userId: string) => {
    if (userId === currentUserId) {
      return;
    }

    const nextUsers = users.filter((user) => user.id !== userId);
    await persist(nextUsers, currentUserId);
  };

  const value: AppSessionContextValue = {
    loading,
    currentUser,
    allUsers: users,
    appSettings,
    register,
    login,
    continueAsDeveloper,
    continueAsAdmin,
    logout,
    saveSession,
    toggleAppSetting,
    clearUserHistory,
    removeUser,
  };

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession() {
  const context = useContext(AppSessionContext);
  if (!context) {
    throw new Error("useAppSession must be used inside AppSessionProvider");
  }

  return context;
}
