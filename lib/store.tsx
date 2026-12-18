"use client";

/**
 * App state for the demo. Everything is kept in React state and saved to the
 * browser's localStorage, so no server or database is needed.
 *
 * Actions are async and throw an ActionError when something isn't allowed,
 * just like calls to a real API would. To add a backend later, replace the
 * body of each action with a fetch() call.
 *
 * Note: demo passwords are stored in plain text in the browser. Never do this
 * in a real application.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { avatarColors } from "@/data/constants";
import { seedRequests } from "@/data/requests";
import { seedSkills } from "@/data/skills";
import { seedUsers, type SeedUser } from "@/data/users";
import type {
  CurrentUser,
  ExchangeRequest,
  ProfileInput,
  PublicUser,
  RequestStatus,
  Skill,
  SkillInput,
} from "@/types";
import { ActionError } from "./errors";
import { hasErrors, validateRegistration, type RegisterInput } from "./validation";

export type { ProfileInput };

const STORAGE_KEY = "skills-swap:v2";

type StoredUser = SeedUser & { photo?: string };

interface PersistedState {
  users: StoredUser[];
  skills: Skill[];
  requests: ExchangeRequest[];
  sessionUserId: string | null;
}

const initialState: PersistedState = {
  users: seedUsers,
  skills: seedSkills,
  requests: seedRequests,
  sessionUserId: null,
};

interface AppContextValue {
  /** False until saved data has been loaded from the browser. */
  ready: boolean;
  currentUser: CurrentUser | null;
  skills: Skill[];
  requests: ExchangeRequest[];
  usersById: Map<string, PublicUser>;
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
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

/** A short pause so loading states are visible, like a real network call. */
const pause = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const now = () => new Date().toISOString();
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function toPublicUser({ password: _password, email: _email, ...user }: StoredUser): PublicUser {
  return user;
}

function toCurrentUser({ password: _password, ...user }: StoredUser): CurrentUser {
  return user;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [ready, setReady] = useState(false);
  // Always-current copy of the state for checks inside async actions.
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...initialState, ...(JSON.parse(raw) as PersistedState) });
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const usersById = useMemo(
    () => new Map(state.users.map((u) => [u.id, toPublicUser(u)])),
    [state.users],
  );

  const sessionUser = state.users.find((u) => u.id === state.sessionUserId);
  const currentUser = useMemo(() => (sessionUser ? toCurrentUser(sessionUser) : null), [sessionUser]);

  /** Returns the logged-in user's id, or throws. */
  const requireUserId = () => {
    const id = stateRef.current.sessionUserId;
    if (!id) throw new ActionError("Please log in to continue.");
    return id;
  };

  const login = useCallback(async (email: string, password: string) => {
    await pause();
    const normalized = email.trim().toLowerCase();
    const user = stateRef.current.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || user.password !== password) {
      throw new ActionError("That email and password combination doesn't match an account.");
    }
    setState((s) => ({ ...s, sessionUserId: user.id }));
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    await pause();
    const errors = validateRegistration(input);
    const email = input.email.trim().toLowerCase();
    if (stateRef.current.users.some((u) => u.email.toLowerCase() === email)) {
      errors.email = "An account with this email already exists.";
    }
    if (hasErrors(errors)) throw new ActionError("Please check the highlighted fields.", errors);

    const user: StoredUser = {
      id: newId("u"),
      name: input.name.trim(),
      email,
      password: input.password,
      avatarColor: avatarColors[stateRef.current.users.length % avatarColors.length]!,
      bio: "",
      location: "",
      offers: [],
      wantsToLearn: [],
      joinedAt: now(),
    };
    setState((s) => ({ ...s, users: [...s.users, user], sessionUserId: user.id }));
    return toCurrentUser(user);
  }, []);

  const logout = useCallback(async () => {
    setState((s) => ({ ...s, sessionUserId: null }));
  }, []);

  const addSkill = useCallback(async (input: SkillInput) => {
    const userId = requireUserId();
    await pause();
    const skill: Skill = { ...input, id: newId("s"), providerId: userId, createdAt: now() };
    setState((s) => ({ ...s, skills: [skill, ...s.skills] }));
    return skill;
  }, []);

  const ownSkill = (id: string) => {
    const userId = requireUserId();
    const skill = stateRef.current.skills.find((s) => s.id === id);
    if (!skill) throw new ActionError("Skill not found.");
    if (skill.providerId !== userId) throw new ActionError("You can only change your own skills.");
    return skill;
  };

  const updateSkill = useCallback(async (id: string, input: SkillInput) => {
    ownSkill(id);
    await pause();
    setState((s) => ({ ...s, skills: s.skills.map((sk) => (sk.id === id ? { ...sk, ...input } : sk)) }));
  }, []);

  const deleteSkill = useCallback(async (id: string) => {
    ownSkill(id);
    await pause();
    setState((s) => ({
      ...s,
      skills: s.skills.filter((sk) => sk.id !== id),
      requests: s.requests.filter((r) => r.skillId !== id),
    }));
  }, []);

  const createRequest = useCallback(async (skillId: string, introduction: string, offer: string) => {
    const userId = requireUserId();
    const { skills, requests } = stateRef.current;
    const skill = skills.find((s) => s.id === skillId);
    if (!skill) throw new ActionError("This skill no longer exists.");
    if (skill.providerId === userId) throw new ActionError("You can't request an exchange for your own skill.");
    const open = requests.find(
      (r) => r.skillId === skillId && r.requesterId === userId && (r.status === "Pending" || r.status === "Accepted"),
    );
    if (open) throw new ActionError(`You already have a ${open.status.toLowerCase()} request for this skill.`);

    await pause(500);
    const time = now();
    const request: ExchangeRequest = {
      id: newId("r"),
      skillId,
      requesterId: userId,
      providerId: skill.providerId,
      introduction: introduction.trim(),
      offer: offer.trim(),
      status: "Pending",
      createdAt: time,
      updatedAt: time,
    };
    setState((s) => ({ ...s, requests: [request, ...s.requests] }));
  }, []);

  /**
   * Allowed status changes:
   * - Pending  -> Accepted / Rejected   (only the person offering the skill)
   * - Accepted -> Completed             (either person)
   */
  const setRequestStatus = useCallback(async (id: string, status: RequestStatus) => {
    const userId = requireUserId();
    const request = stateRef.current.requests.find((r) => r.id === id);
    if (!request || (request.providerId !== userId && request.requesterId !== userId)) {
      throw new ActionError("Request not found.");
    }
    const allowed =
      (request.status === "Pending" && (status === "Accepted" || status === "Rejected") && request.providerId === userId) ||
      (request.status === "Accepted" && status === "Completed");
    if (!allowed) throw new ActionError(`This request can't be changed to ${status.toLowerCase()}.`);

    await pause(250);
    setState((s) => ({
      ...s,
      requests: s.requests.map((r) => (r.id === id ? { ...r, status, updatedAt: now() } : r)),
    }));
  }, []);

  const cancelRequest = useCallback(async (id: string) => {
    const userId = requireUserId();
    const request = stateRef.current.requests.find((r) => r.id === id);
    if (!request || request.requesterId !== userId) throw new ActionError("Only the person who sent a request can withdraw it.");
    if (request.status !== "Pending") throw new ActionError("Only pending requests can be withdrawn.");
    await pause(250);
    setState((s) => ({ ...s, requests: s.requests.filter((r) => r.id !== id) }));
  }, []);

  const updateProfile = useCallback(async (input: ProfileInput) => {
    const userId = requireUserId();
    if (input.name.trim().length < 2) {
      throw new ActionError("Please check the highlighted fields.", { name: "Please enter your full name." });
    }
    await pause();
    setState((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, ...input } : u)) }));
  }, []);

  const resetDemo = useCallback(() => setState(initialState), []);

  const value: AppContextValue = {
    ready,
    currentUser,
    skills: state.skills,
    requests: state.requests,
    usersById,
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
    resetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
