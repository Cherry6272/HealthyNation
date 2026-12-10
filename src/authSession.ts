import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "./supabase";
import { DEMO_CREDENTIALS, PREVIEW_CUSTOMERS } from "./data/previewData";

export type AccountRole = "admin" | "staff" | "customer";

export interface PreviewSession {
  role: AccountRole;
  email: string;
  fullName: string;
  customerId?: string;
}

const PREVIEW_STORAGE_KEY = "hn_preview_session";
const SESSION_EVENT = "hn-preview-session-change";

export function readPreviewSession(): PreviewSession | null {
  if (isSupabaseConfigured) return null;
  try {
    const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PreviewSession;
  } catch {
    return null;
  }
}

export function setPreviewSession(session: PreviewSession | null): void {
  if (isSupabaseConfigured) return;
  try {
    if (session) {
      localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(PREVIEW_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function enterPreviewAsRole(role: AccountRole, customerPhoneOrId?: string): PreviewSession | null {
  if (isSupabaseConfigured) return null;
  if (role === "admin") {
    const session: PreviewSession = {
      role: "admin",
      email: "admin@healthynation.in",
      fullName: "Healthy Nation Admin",
    };
    setPreviewSession(session);
    return session;
  }
  if (role === "staff") {
    const session: PreviewSession = {
      role: "staff",
      email: "staff@healthynation.in",
      fullName: "Café Counter Staff",
    };
    setPreviewSession(session);
    return session;
  }

  const normalized = (customerPhoneOrId || "").replace(/\D/g, "").slice(-10);
  const found =
    PREVIEW_CUSTOMERS.find(
      (c) =>
        c.id === customerPhoneOrId ||
        c.customer_code.toLowerCase() === (customerPhoneOrId || "").trim().toLowerCase() ||
        (normalized && c.phone.endsWith(normalized))
    ) || PREVIEW_CUSTOMERS[0];

  const session: PreviewSession = {
    role: "customer",
    email: found.email,
    fullName: found.full_name,
    customerId: found.id,
  };
  setPreviewSession(session);
  return session;
}

export function loginWithDemoCredentials(
  role: AccountRole,
  identifier: string,
  password: string
): { ok: true; session: PreviewSession } | { ok: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();

  if (role === "admin") {
    if (
      cleanId === DEMO_CREDENTIALS.admin.email.toLowerCase() &&
      password === DEMO_CREDENTIALS.admin.password
    ) {
      const session = enterPreviewAsRole("admin");
      if (session) return { ok: true, session };
    }
    return {
      ok: false,
      error: `Invalid admin credentials. Use ${DEMO_CREDENTIALS.admin.email} / ${DEMO_CREDENTIALS.admin.password}`,
    };
  }

  if (role === "staff") {
    if (
      cleanId === DEMO_CREDENTIALS.staff.email.toLowerCase() &&
      password === DEMO_CREDENTIALS.staff.password
    ) {
      const session = enterPreviewAsRole("staff");
      if (session) return { ok: true, session };
    }
    return {
      ok: false,
      error: `Invalid staff credentials. Use ${DEMO_CREDENTIALS.staff.email} / ${DEMO_CREDENTIALS.staff.password}`,
    };
  }

  const normalizedPhone = identifier.replace(/\D/g, "").slice(-10);
  const foundCustomer = PREVIEW_CUSTOMERS.find(
    (c) =>
      c.email.toLowerCase() === cleanId ||
      c.customer_code.toLowerCase() === cleanId ||
      (normalizedPhone.length >= 10 && c.phone.endsWith(normalizedPhone))
  );

  if (foundCustomer && password === DEMO_CREDENTIALS.customer.password) {
    const session = enterPreviewAsRole("customer", foundCustomer.id);
    if (session) return { ok: true, session };
  }

  return {
    ok: false,
    error: `Invalid customer credentials. Use ${DEMO_CREDENTIALS.customer.identifier} / ${DEMO_CREDENTIALS.customer.password}`,
  };
}

export interface ActiveSessionState {
  loading: boolean;
  mode: "supabase" | "preview";
  role: AccountRole | null;
  email: string;
  fullName: string;
  customerId?: string;
}

export function useAccountSession(): {
  session: ActiveSessionState;
  signOut: () => Promise<void>;
} {
  const [preview, setPreview] = useState<PreviewSession | null>(() => readPreviewSession());
  const [sbState, setSbState] = useState<{
    loading: boolean;
    role: AccountRole | null;
    email: string;
    fullName: string;
  }>({
    loading: isSupabaseConfigured,
    role: null,
    email: "",
    fullName: "",
  });

  useEffect(() => {
    const handlePreviewChange = () => setPreview(readPreviewSession());
    window.addEventListener(SESSION_EVENT, handlePreviewChange);
    window.addEventListener("storage", handlePreviewChange);
    return () => {
      window.removeEventListener(SESSION_EVENT, handlePreviewChange);
      window.removeEventListener("storage", handlePreviewChange);
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let alive = true;

    async function syncUser() {
      if (!supabase) return;
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!alive) return;
      if (!user) {
        setSbState({ loading: false, role: null, email: "", fullName: "" });
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role,active,full_name")
        .eq("id", user.id)
        .single();
      if (!alive) return;
      const resolvedRole: AccountRole =
        profile?.active && (profile.role === "admin" || profile.role === "staff")
          ? profile.role
          : "customer";
      setSbState({
        loading: false,
        role: resolvedRole,
        email: user.email || "",
        fullName: profile?.full_name || user.email || "Account",
      });
    }

    syncUser();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      syncUser();
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setSbState({ loading: false, role: null, email: "", fullName: "" });
    } else {
      setPreviewSession(null);
    }
  };

  if (isSupabaseConfigured) {
    return {
      session: {
        loading: sbState.loading,
        mode: "supabase",
        role: sbState.role,
        email: sbState.email,
        fullName: sbState.fullName,
      },
      signOut,
    };
  }

  return {
    session: {
      loading: false,
      mode: "preview",
      role: preview?.role || null,
      email: preview?.email || "",
      fullName: preview?.fullName || "",
      customerId: preview?.customerId,
    },
    signOut,
  };
}
