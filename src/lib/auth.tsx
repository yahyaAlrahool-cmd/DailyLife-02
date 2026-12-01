import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { endSession, getAuthSession, getValidatedUser, isConfirmedRecovery, subscribeAuth } from "@/services/auth";
export { PASSWORD_MIN, validatePassword, validateEmail, friendlyAuthError } from "@/services/auth";

type AuthState = { user: User | null; session: Session | null; ready: boolean; recoveryReady: boolean };
const Ctx = createContext<AuthState>({ user: null, session: null, ready: false, recoveryReady: false });

/** The single auth listener for the app; keeps router + cache in sync with the session. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ user: null, session: null, ready: false, recoveryReady: false });

  useEffect(() => {
    let active = true;
    const { data: sub } = subscribeAuth((event, session) => {
      if (!active) return;
      setState((old) => ({ user: session?.user ?? null, session, ready: true, recoveryReady: !!session && (old.recoveryReady || isConfirmedRecovery(event, session)) }));
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void router.invalidate();
        if (event === "SIGNED_OUT") {
          void queryClient.cancelQueries().then(() => queryClient.clear());
        } else queryClient.invalidateQueries();
      }
    });
    void getAuthSession().then(async ({ data }) => {
      if (!data.session || !active) return;
      const validated = await getValidatedUser();
      if (!active) return;
      if (!validated.data.user) {
        await queryClient.cancelQueries();
        queryClient.clear();
        setState({ user: null, session: null, ready: true, recoveryReady: false });
        void router.invalidate();
      }
    }).catch(() => {
      if (active) setState({ user: null, session: null, ready: true, recoveryReady: false });
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [router, queryClient]);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export async function signOut(navigate: (opts: { to: "/auth"; replace: true }) => unknown, queryClient: ReturnType<typeof useQueryClient>) {
  await queryClient.cancelQueries();
  queryClient.clear();
  await endSession();
  await navigate({ to: "/auth", replace: true });
}
