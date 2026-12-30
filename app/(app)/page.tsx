"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Avatar, Beats, Icon, Progress } from "@/components/ui";
import { activitiesOn, isDone, useStore } from "@/lib/store";
import { dayKey } from "@/lib/dates";

/** Tela inicial: próxima atividade, retomada, progresso e objetivos. */
export default function Home() {
  const { data, name, settings, userId, db, run } = useStore();
  const router = useRouter();
  useEffect(() => { if (!settings.onboarded) router.replace("/boas-vindas"); }, [settings.onboarded, router]);
  const today = dayKey(), list = activitiesOn(data, today);
  const done = list.filter((a) => isDone(data, a.id)).length;
  const next = list.find((a) => !isDone(data, a.id));
  const hour = new Date().getHours();

  /** Marca ou desmarca uma atividade de hoje. */
  const toggle = (id: string) => run(() => isDone(data, id)
    ? db.remove("completions", { activity_id: id, date: today, user_id: userId })
    : db.insert("completions", { activity_id: id, date: today, user_id: userId }));

  return (
    <div className="screen">
      <header className="flex items-center gap-3">
        <div className="flex-1"><h1 className="text-[26px] font-bold leading-8">{hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite"}, {name.split(" ")[0]}</h1><p className="muted">Comece pequeno. O resto vem depois.</p></div>
        <Avatar />
      </header>
      <section className="card !bg-petroleo text-gelo" aria-label="Próxima atividade">
        {next ? <>
          <p className="micro text-ambar">A seguir · {next.time}</p><h2 className="text-lg font-bold">{next.title}</h2><p className="text-[13px] text-p12">{next.duration} min · {next.area}</p>
          <Link className="btn" href={`/foco?atividade=${next.id}`}>Começar agora</Link>
        </> : <>
          <h2 className="text-lg font-bold">{list.length ? "Tudo concluído por hoje" : "Nada planejado para hoje"}</h2>
          <Link className="btn" href="/planejar">{list.length ? "Ver a semana" : "Adicionar atividade"}</Link>
        </>}
      </section>
      <Link href="/retomada" className="flex items-center gap-3 rounded-[18px] border border-ambar bg-ambar-suave p-3.5">
        <span className="flex-1"><strong className="block">Travou para começar?</strong><span className="muted !text-p80">Vamos achar um passo pequeno.</span></span><Icon name="chev" />
      </Link>
      {list.length > 0 && <section className="flex flex-col gap-2">
        <div className="flex justify-between"><h2 className="font-bold">Hoje</h2><span className="muted">{done} de {list.length} concluídas</span></div>
        <Beats total={list.length} done={done} />
        <ul className="list">{list.map((a) => { const ok = isDone(data, a.id); return (
          <li key={a.id} className="flex min-h-12 items-center gap-2">
            <button className="-ml-2 grid size-11 place-items-center" aria-pressed={ok} aria-label={`Concluir ${a.title}`} onClick={() => toggle(a.id)}><span className={`grid size-6 place-items-center rounded-full border ${ok ? "border-ambar bg-ambar" : "border-p30"}`}>{ok && <Icon name="check" size={14} />}</span></button>
            <span className={`flex-1 ${ok ? "text-p60 line-through" : ""}`}>{a.title}</span><span className="muted">{a.time}</span>
          </li>); })}</ul>
      </section>}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between"><h2 className="font-bold">Objetivos em andamento</h2><Link href="/objetivos" className="text-[13px] font-bold">Ver todos</Link></div>
        {data.goals.slice(0, 2).map((g) => <div key={g.id} className="card"><span className="text-[13px] font-semibold">{g.title}</span><Progress value={g.progress} /></div>)}
        {!data.goals.length && <p className="muted">Você ainda não criou objetivos.</p>}
      </section>
    </div>
  );
}
