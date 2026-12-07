import { create } from "zustand";
import { api, refreshSession } from "./api";
import { deleteSecret, getSecret, setSecret } from "./storage";

const ACCESS = "tarjuman.access";
const REFRESH = "tarjuman.refresh";
const USER = "tarjuman.user";

export type SessionUser = { id: string; email: string; name: string; role: string; workspaceId: string };

type AuthState = {
  ready: boolean;
  access: string | null;
  refresh: string | null;
  user: SessionUser | null;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, workspaceName: string) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  logout: () => Promise<void>;
};

function parseUser(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export const useAuth = create<AuthState>((set, get) => ({
  ready: false,
  access: null,
  refresh: null,
  user: null,
  error: null,

  hydrate: async () => {
    const [access, refresh, user] = await Promise.all([getSecret(ACCESS), getSecret(REFRESH), getSecret(USER)]);
    set({ access, refresh, user: parseUser(user), ready: true });
  },

  login: async (email, password) => {
    set({ error: null });
    const tokens = await api().login({ email, password });
    const me = await api(tokens.access_token).me();
    const user: SessionUser = {
      id: tokens.user_id,
      email: me.user?.email ?? email,
      name: me.user?.name ?? email,
      role: me.role,
      workspaceId: tokens.workspace_id,
    };
    await Promise.all([setSecret(ACCESS, tokens.access_token), setSecret(REFRESH, tokens.refresh_token), setSecret(USER, JSON.stringify(user))]);
    set({ access: tokens.access_token, refresh: tokens.refresh_token, user });
  },

  register: async (email, password, name, workspaceName) => {
    set({ error: null });
    const res = await api().register({ email, password, name, workspace_name: workspaceName });
    const user: SessionUser = {
      id: res.tokens.user_id,
      email: res.user.email,
      name: res.user.name,
      role: "owner",
      workspaceId: res.tokens.workspace_id,
    };
    await Promise.all([setSecret(ACCESS, res.tokens.access_token), setSecret(REFRESH, res.tokens.refresh_token), setSecret(USER, JSON.stringify(user))]);
    set({ access: res.tokens.access_token, refresh: res.tokens.refresh_token, user });
  },

  refreshSession: async () => {
    const refresh = get().refresh;
    if (!refresh) return false;
    try {
      const tokens = await refreshSession(refresh);
      await Promise.all([setSecret(ACCESS, tokens.access_token), setSecret(REFRESH, tokens.refresh_token)]);
      set({ access: tokens.access_token, refresh: tokens.refresh_token });
      return true;
    } catch {
      return false;
    }
  },

  logout: async () => {
    const refresh = get().refresh;
    if (refresh) {
      try {
        await api(get().access).logout(refresh);
      } catch {
      }
    }
    await Promise.all([deleteSecret(ACCESS), deleteSecret(REFRESH), deleteSecret(USER)]);
    set({ access: null, refresh: null, user: null });
  },
}));
