"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/ui";
import { useStore } from "@/lib/store";
import { isDemo, supabase } from "@/lib/db";

/** Informações pessoais, preferências, assinatura e bloqueios. */
export default function Profile() {
  const { db, run, userId, name, settings, data } = useStore();
  const [blocked, setBlocked] = useState<Record<string, any>[]>([]);
  const ids = data.blocks.map((b) => b.target_id).join();
  useEffect(() => { if (!ids) return setBlocked([]); db.select("profiles", { in: ["id", ids.split(",")] }).then((r) => setBlocked(r.rows)); }, [ids, db]);

  /** Encerra a sessão ou reinicia a demonstração. */
  const leave = async () => {
    if (isDemo) { try { localStorage.removeItem("ritmo-demo-v1"); localStorage.removeItem("ritmo-timer"); } catch { /* nada salvo */ } }
    else await supabase().auth.signOut();
    location.assign(isDemo ? "/" : "/entrar");
  };

  return (
    <div className="screen">
      <Header back title="Perfil" />
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("name")).trim(); if (v) run(() => db.update("profiles", { id: userId }, { name: v }), "Alterações salvas"); }}>
        <label className="flex-1">Nome<input name="name" defaultValue={name} required maxLength={60} /></label><button className="btn !w-auto">Salvar</button>
      </form>
      <section className="card !bg-petroleo text-gelo"><p className="micro text-ambar">Assinatura</p><p className="text-lg font-bold">{settings.plan === "plus" ? "Plano Plus" : "Plano Free"}</p><p className="text-[13px] text-p12">A Comunidade está completa no Free e no Plus.</p></section>
      <ul className="list"><li><Link href="/objetivos" className="flex min-h-12 items-center">Meus objetivos</Link></li><li><Link href="/boas-vindas" className="flex min-h-12 items-center">Rotina e horários</Link></li></ul>
      <label className="!flex-row items-center justify-between">Reduzir animações<input type="checkbox" className="!size-6 !min-h-0 accent-petroleo" checked={!!settings.reduce_motion} onChange={(e) => run(() => db.update("settings", { user_id: userId }, { reduce_motion: e.target.checked }))} /></label>
      {blocked.length > 0 && <section><h2 className="mb-1 font-bold">Pessoas bloqueadas</h2><ul className="list">{blocked.map((p) => <li key={p.id} className="flex min-h-12 items-center justify-between">{p.name}<button className="text-[13px] font-bold" onClick={() => run(() => db.remove("blocks", { user_id: userId, target_id: p.id }), "Desbloqueado")}>Desbloquear</button></li>)}</ul></section>}
      <button className="btn outline mt-auto" onClick={leave}>{isDemo ? "Reiniciar demonstração" : "Sair"}</button>
      {isDemo && <p className="muted text-center">Modo demonstração: os dados ficam só neste navegador.</p>}
    </div>
  );
}
