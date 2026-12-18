"use client";

/**
 * Client-side app state, loaded from and saved to the Skills Swap API.
 * Every action calls the server and then refreshes the affected data, so
 * what you see always matches the database.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  CurrentUser,
  ExchangeRequest,
  ProfileInput,
  PublicUser,
  RequestStatus,
  Skill,
  SkillInput,
} from "@/types";
import { api, ApiError } from "./api";
import type { RegisterInput } from "./validation";

export type { ProfileInput };

interface AppContextValue {
  /** False until the first load from the server has finished. */
  ready: boolean;
  /** Set when the first load failed (for example, the database is down). */
  loadError: string | null;
  currentUser: CurrentUser | null;
  skills: Skill[];
  requests: ExchangeRequest[];
  usersById: Map<string, PublicUser>;
  reload: () => Promise<void>;
  /** All actions throw an ApiError (with field errors) when the server refuses. */
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<CurrentUser>;
  logout: () => Promise<void>;
  addSkill: (input: SkillInput) => Promise<Skill>;
  updateSkill: (id: string, input: SkillInput) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  createRequest: (skillId: string, introduction: string, offer: string) => Promise<void>;
  setRequestStatus: (id: string, status: RequestStatus) => Promise<void>;
  cancelRequest: (id: string) => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

type UsersPayload = { users: PublicUser[] };

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [requests, setRequests] = useState<ExchangeRequest[]>([]);
  const [knownUsers, setKnownUsers] = useState<Map<string, PublicUser>>(new Map());

  const rememberUsers = useCallback((users: PublicUser[]) => {
    setKnownUsers((prev) => {
      const next = new Map(prev);
      for (const u of users) next.set(u.id, u);
      return next;
    });
  }, []);

  const loadSkills = useCallback(async () => {
    const data = await api<{ skills: Skill[] } & UsersPayload>("/skills");
    rememberUsers(data.users);
    setSkills(data.skills);
  }, [rememberUsers]);

  const loadRequests = useCallback(async () => {
    const data = await api<{ requests: ExchangeRequest[] } & UsersPayload>("/requests");
    rememberUsers(data.users);
    setRequests(data.requests);
  }, [rememberUsers]);

  const reload = useCallback(async () => {
    try {
      const [{ user }] = await Promise.all([api<{ user: CurrentUser | null }>("/auth/me"), loadSkills()]);
      setCurrentUser(user);
      if (user) await loadRequests();
      else setRequests([]);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : "Couldn't load Skills Swap.");
    } finally {
      setReady(true);
    }
  }, [loadSkills, loadRequests]);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Pick up new requests (e.g. someone accepted yours) when you come back to the tab.
  useEffect(() => {
    if (!currentUser) return;
    const onFocus = () => void loadRequests().catch(() => {});
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [currentUser, loadRequests]);

  const usersById = useMemo(() => {
    const map = new Map(knownUsers);
    if (currentUser) map.set(currentUser.id, currentUser);
    return map;
  }, [knownUsers, currentUser]);

  const signedIn = useCallback(
    async (user: CurrentUser) => {
      setCurrentUser(user);
      await loadRequests();
    },
    [loadRequests],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const { user } = await api<{ user: CurrentUser }>("/auth/login", { method: "POST", body: { email, password } });
      await signedIn(user);
    },
    [signedIn],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const { user } = await api<{ user: CurrentUser }>("/auth/register", { method: "POST", body: input });
      await signedIn(user);
      return user;
    },
    [signedIn],
  );

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setCurrentUser(null);
    setRequests([]);
  }, []);

  const addSkill = useCallback(
    async (input: SkillInput) => {
      const { skill } = await api<{ skill: Skill }>("/skills", { method: "POST", body: input });
      setSkills((prev) => [skill, ...prev]);
      return skill;
    },
    [],
  );

  const updateSkill = useCallback(async (id: string, input: SkillInput) => {
    const { skill } = await api<{ skill: Skill }>(`/skills/${id}`, { method: "PATCH", body: input });
    setSkills((prev) => prev.map((s) => (s.id === id ? skill : s)));
  }, []);

  const deleteSkill = useCallback(async (id: string) => {
    await api(`/skills/${id}`, { method: "DELETE" });
    setSkills((prev) => prev.filter((s) => s.id !== id));
    setRequests((prev) => prev.filter((r) => r.skillId !== id));
  }, []);

  const createRequest = useCallback(
    async (skillId: string, introduction: string, offer: string) => {
      await api("/requests", { method: "POST", body: { skillId, introduction, offer } });
      await loadRequests();
    },
    [loadRequests],
  );

  const setRequestStatus = useCallback(async (id: string, status: RequestStatus) => {
    const { request } = await api<{ request: ExchangeRequest }>(`/requests/${id}`, { method: "PATCH", body: { status } });
    setRequests((prev) => prev.map((r) => (r.id === id ? request : r)));
  }, []);

  const cancelRequest = useCallback(async (id: string) => {
    await api(`/requests/${id}`, { method: "DELETE" });
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateProfile = useCallback(async (input: ProfileInput) => {
    const { user } = await api<{ user: CurrentUser }>("/profile", {
      method: "PATCH",
      body: { ...input, photo: input.photo ?? null },
    });
    setCurrentUser(user);
  }, []);

  const value: AppContextValue = {
    ready,
    loadError,
    currentUser,
    skills,
    requests,
    usersById,
    reload,
    login,
    register,
    logout,
    addSkill,
    updateSkill,
    deleteSkill,
    createRequest,
    setRequestStatus,
    cancelRequest,
    updateProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
