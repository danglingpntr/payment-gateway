import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, setAuthToken } from "@/lib/api";

interface AuthSession {
  token: string;
  expiresAt: string;
  merchantId: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  login: (merchantId: string, apiKey: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const STORAGE_KEY = "payment-ui:session";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [session, setSession] = useState<AuthSession | null>(() => {
    const existing = readStoredSession();
    if (existing) {
      setAuthToken(existing.token);
    }
    return existing;
  });

  useEffect(() => {
    if (!session) {
      sessionStorage.removeItem(STORAGE_KEY);
      setAuthToken(null);
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setAuthToken(session.token);

    const msUntilExpiry = new Date(session.expiresAt).getTime() - Date.now();
    if (msUntilExpiry <= 0) {
      setSession(null);
      return;
    }
    const timeout = window.setTimeout(() => setSession(null), msUntilExpiry);
    return () => window.clearTimeout(timeout);
  }, [session]);

  const login = useCallback(async (merchantId: string, apiKey: string) => {
    const response = await api.auth.issueToken({ merchantId, apiKey });
    setSession({
      token: response.token,
      expiresAt: response.expiresAt,
      merchantId,
    });
  }, []);

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      login,
      logout,
      isAuthenticated: Boolean(session),
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
