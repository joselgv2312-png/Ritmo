"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createDb, DEMO_USER, isDemo, supabase, type Db, type Row } from "./db";
import { dayKey } from "./dates";
import { seed } from "./seed";

const TABLES = ["settings", "activities", "completions", "goals", "habits", "habit_logs", "focus_sessions", "follows", "likes", "saves", "blocks"] as const;
type Data = Record<(typeof TABLES)[number], Row[]>;
type Store = {
  db: Db; data: Data; userId: string; name: string; settings: Row;
  /** Executa uma alteração, recarrega os dados e avisa em caso de falha. */
  run: (change: () => Promise<unknown>, message?: string) => Promise<boolean>;
  notify: (message: string) => void;
};
const Context = createContext<Store | null>(null);

/** Acesso ao estado do app dentro das telas. */
export const useStore = () => useContext(Context)!;

/** Atividades que valem para uma data (as diárias repetem a partir da data de criação). */
export const activitiesOn = (data: Data, date: string) =>
  data.activities.filter((a) => (a.daily ? a.date <= date : a.date === date)).sort((a, b) => a.time.localeCompare(b.time));
/** Verdadeiro se a atividade foi concluída na data. */
export const isDone = (data: Data, id: string, date = dayKey()) => data.completions.some((c) => c.activity_id === id && c.date === date);

/** Carrega os dados da pessoa e os disponibiliza para as telas. */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const db = useMemo(() => createDb(seed), []);
  const [state, setState] = useState<{ data: Data; userId: string; name: string } | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const timer = useRef<number>(undefined);

  /** Mostra um aviso curto. */
  const notify = useCallback((message: string) => {
    setToast(message); window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 3500);
  }, []);

  /** Busca as tabelas pessoais e o nome do perfil. */
  const load = useCallback(async () => {
    let userId = DEMO_USER;
    if (!isDemo) {
      const { data } = await supabase().auth.getUser();
      if (!data.user) { location.assign("/entrar"); return; }
      userId = data.user.id;
    }
    const mine = { eq: { user_id: userId } };
    const [profile, ...tables] = await Promise.all([db.select("profiles", { eq: { id: userId } }), ...TABLES.map((t) => db.select(t, mine))]);
    setState({ userId, name: profile.rows[0]?.name ?? "Pessoa", data: Object.fromEntries(TABLES.map((t, i) => [t, tables[i].rows])) as Data });
  }, [db]);

  useEffect(() => { load().catch(() => setError("Não foi possível carregar seus dados.")); }, [load]);

  const run = useCallback(async (change: () => Promise<unknown>, message?: string) => {
    try { await change(); await load(); if (message) notify(message); return true; }
    catch { notify("Não foi possível salvar. Verifique a conexão e tente de novo."); return false; }
  }, [load, notify]);

  const reduce = state?.data.settings[0]?.reduce_motion;
  useEffect(() => { document.documentElement.classList.toggle("calm", !!reduce); }, [reduce]);

  if (error) return <div className="m-auto p-6 text-center"><p>{error}</p><button className="btn mt-4" onClick={() => location.reload()}>Tentar de novo</button></div>;
  if (!state) return <p className="m-auto muted" role="status">Carregando seu dia…</p>;
  return (
    <Context.Provider value={{ db, ...state, settings: state.data.settings[0] ?? {}, run, notify }}>
      {children}
      {toast && <p role="status" className="absolute inset-x-4 bottom-24 z-20 rounded-2xl bg-petroleo px-4 py-3 text-sm text-gelo">{toast}</p>}
    </Context.Provider>
  );
}
