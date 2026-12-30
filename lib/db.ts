import { createBrowserClient } from "@supabase/ssr";

export type Row = Record<string, any>;
export type Query = { eq?: Row; in?: [string, unknown[]]; notIn?: [string, string[]]; order?: [string, boolean]; range?: [number, number] };

/** Contrato de dados usado pelas telas: igual no modo demonstração e no Supabase. */
export interface Db {
  select(table: string, q?: Query): Promise<{ rows: Row[]; count: number }>;
  insert(table: string, row: Row): Promise<void>;
  update(table: string, match: Row, patch: Row): Promise<void>;
  remove(table: string, match: Row): Promise<void>;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const isDemo = !url || !key;

/** Cliente Supabase do navegador. Só chame quando isDemo for falso. */
export const supabase = () => createBrowserClient(url!, key!);

/** Implementação sobre PostgreSQL. A segurança vem das políticas RLS, não destes filtros. */
function supabaseDb(): Db {
  const client = supabase();
  /** Converte erro do banco em exceção. */
  const check = <T extends { error: { message: string } | null }>(r: T) => { if (r.error) throw new Error(r.error.message); return r; };
  return {
    async select(table, q = {}) {
      let s: any = client.from(table).select("*", { count: "exact" });
      for (const [c, v] of Object.entries(q.eq ?? {})) s = s.eq(c, v);
      if (q.in) s = s.in(q.in[0], q.in[1]);
      if (q.notIn?.[1].length) s = s.not(q.notIn[0], "in", `(${q.notIn[1].join(",")})`);
      if (q.order) s = s.order(q.order[0], { ascending: q.order[1] });
      if (q.range) s = s.range(q.range[0], q.range[1]);
      const r = check(await s) as any;
      return { rows: r.data ?? [], count: r.count ?? 0 };
    },
    // 23505 = registro repetido (curtida ou denúncia já feita): não é falha para a pessoa.
    async insert(table, row) { const r = await client.from(table).insert(row); if (r.error?.code !== "23505") check(r); },
    async update(table, match, patch) { check(await client.from(table).update(patch).match(match)); },
    async remove(table, match) { check(await client.from(table).delete().match(match)); },
  };
}

export const DEMO_USER = "demo";

/** Implementação de demonstração: guarda tudo no navegador, com dados fictícios. */
function demoDb(seed: () => Record<string, Row[]>): Db {
  const KEY = "ritmo-demo-v1";
  let data: Record<string, Row[]> | null = null;
  /** Carrega os dados salvos ou cria os de exemplo. */
  const load = () => {
    if (data) return data;
    try { data = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* armazenamento indisponível */ }
    return (data ??= seed());
  };
  /** Persiste, quando o navegador permite. */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* segue em memória */ } };
  /** Verdadeiro quando a linha atende a todos os campos pedidos. */
  const matches = (row: Row, m: Row) => Object.entries(m).every(([k, v]) => row[k] === v);
  return {
    async select(table, q = {}) {
      let rows = [...(load()[table] ?? [])].filter((r) => matches(r, q.eq ?? {}));
      if (q.in) rows = rows.filter((r) => q.in![1].includes(r[q.in![0]]));
      if (q.notIn) rows = rows.filter((r) => !q.notIn![1].includes(r[q.notIn![0]]));
      if (q.order) { const [c, asc] = q.order; rows.sort((a, b) => String(a[c]).localeCompare(String(b[c])) * (asc ? 1 : -1)); }
      const count = rows.length;
      if (q.range) rows = rows.slice(q.range[0], q.range[1] + 1);
      return { rows: structuredClone(rows), count };
    },
    async insert(table, row) {
      (load()[table] ??= []).push({ id: crypto.randomUUID(), user_id: DEMO_USER, created_at: new Date().toISOString(), ...row });
      save();
    },
    async update(table, match, patch) { (load()[table] ?? []).filter((r) => matches(r, match)).forEach((r) => Object.assign(r, patch)); save(); },
    async remove(table, match) { load()[table] = (load()[table] ?? []).filter((r) => !matches(r, match)); save(); },
  };
}

/** Escolhe a implementação conforme as variáveis de ambiente. */
export const createDb = (seed: () => Record<string, Row[]>): Db => (isDemo ? demoDb(seed) : supabaseDb());
