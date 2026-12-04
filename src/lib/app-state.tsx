import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { MapLayer } from "./catalog";
import { emptyFilters, type Filters } from "./np-logic";

// Screen state (theme, filters, pop-ups, messages) plus the signed-in session.
// Business data is read and written through src/lib/data.ts.

export type Profile = "cidadao" | "gestor";

export type ModalState =
  | { type: "opportunity"; id: string }
  | { type: "opportunityForm"; id: string | null }
  | { type: "course"; id: string }
  | { type: "courseForm"; id: string | null }
  | { type: "service"; id: string }
  | { type: "serviceForm"; id: string }
  | { type: "request"; id: string }
  | { type: "notification"; id: string }
  | { type: "profileForm" }
  | { type: "region"; id: string }
  | { type: "report"; title: string }
  | { type: "menu" }
  | null;

type State = {
  theme: "light" | "dark";
  reduce: boolean;
  welcome: boolean;
  introShown: boolean;
  filters: Filters;
  mapLayer: MapLayer;
  modal: ModalState;
  toast: string | null;
};

type Auth = { ready: boolean; session: Session | null };

const initialState = (): State => ({
  theme: "light",
  reduce: false,
  welcome: true,
  introShown: false,
  filters: emptyFilters(),
  mapLayer: "Oportunidades",
  modal: null,
  toast: null,
});

function useAppStore() {
  const [state, setState] = useState<State>(initialState);
  const [auth, setAuth] = useState<Auth>({ ready: false, session: null });
  const qc = useQueryClient();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAuth({ ready: true, session });
      if (event === "SIGNED_IN" || event === "USER_UPDATED") void qc.invalidateQueries();
    });
    void supabase.auth.getSession().then(({ data: d }) => setAuth({ ready: true, session: d.session }));
    return () => data.subscription.unsubscribe();
  }, [qc]);

  const patch = useCallback((p: Partial<State> | ((s: State) => Partial<State>)) => {
    setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));
  }, []);

  const toast = useCallback(
    (message: string) => {
      patch({ toast: message });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => patch({ toast: null }), 4200);
    },
    [patch],
  );

  const actions = useMemo(
    () => ({
      toast,
      openModal(modal: Exclude<ModalState, null>) {
        if (typeof document !== "undefined") lastFocus.current = document.activeElement as HTMLElement | null;
        patch({ modal });
      },
      closeModal() {
        patch({ modal: null });
        setTimeout(() => lastFocus.current?.focus?.(), 0);
      },
      async logout() {
        await qc.cancelQueries();
        qc.clear();
        await supabase.auth.signOut();
        setState((s) => ({ ...initialState(), theme: s.theme, reduce: s.reduce, introShown: true, welcome: false }));
        toast("Sessão encerrada.");
      },
      closeWelcome() {
        patch({ welcome: false });
      },
      finishIntro() {
        patch({ introShown: true });
      },
      setFilter(key: keyof Filters, value: string) {
        patch((s) => ({ filters: { ...s.filters, [key]: value } }));
      },
      clearFilters() {
        patch({ filters: emptyFilters() });
        toast("Filtros limpos.");
      },
      setMapLayer(mapLayer: MapLayer) {
        patch({ mapLayer });
      },
      toggleTheme() {
        patch((s) => ({ theme: s.theme === "light" ? "dark" : "light" }));
      },
      toggleReduce() {
        setState((s) => {
          const reduce = !s.reduce;
          setTimeout(() => toast(reduce ? "Animações reduzidas." : "Animações restauradas."), 0);
          return { ...s, reduce };
        });
      },
    }),
    [patch, toast, qc],
  );

  return { state, auth, actions };
}

type Store = ReturnType<typeof useAppStore>;
const AppContext = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useAppStore();
  const { theme, reduce, modal } = store.state;
  const { closeModal, closeWelcome } = store.actions;
  const welcome = store.state.welcome;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("reduce", reduce);
  }, [theme, reduce]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modal) closeModal();
      else if (welcome) closeWelcome();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modal, welcome, closeModal, closeWelcome]);

  return <AppContext.Provider value={store}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
