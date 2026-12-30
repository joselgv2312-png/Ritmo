"use client";
import Link from "next/link";
import { useState } from "react";
import { Header } from "@/components/ui";
import { activitiesOn, isDone, useStore } from "@/lib/store";
import { dayKey } from "@/lib/dates";

const REASONS = [
  { title: "Estou distraído no celular", sub: "Abri uma rede social e fiquei", step: "Feche o aplicativo e deixe o celular virado para baixo. Depois abra o material." },
  { title: "Estou adiando", sub: "Sei o que fazer, mas deixo para depois", step: "Escreva em uma linha a primeira coisa a fazer e faça só ela." },
  { title: "Não consigo começar", sub: "Olho para a tarefa e travo", step: "Abra o material e leia apenas o primeiro título." },
  { title: "A tarefa parece grande demais", sub: "Não sei por onde pegar", step: "Divida em três partes e anote o nome de cada uma. Não precisa resolver nenhuma ainda." },
];

/** Assistente de retomada com sugestões pré-definidas (sem IA nesta versão). */
export default function Resume() {
  const { data } = useStore();
  const next = activitiesOn(data, dayKey()).find((a) => !isDone(data, a.id));
  const [reason, setReason] = useState<number | null>(null);
  const [view, setView] = useState<"ask" | "step" | "tiny">("ask");
  const query = (m: number) => `/foco?minutos=${m}${next ? `&atividade=${next.id}` : ""}`;
  return (
    <div className="screen">
      <Header back title={view === "ask" ? "O que está te travando?" : view === "step" ? "Comece só por isto" : "Um passo ainda menor"} />
      {view === "ask" ? <>
        <p className="muted">Sem julgamento. Escolha o que mais se parece com o momento.</p>
        {REASONS.map((r, i) => <button key={r.title} className="option" aria-pressed={reason === i} onClick={() => setReason(i)}><strong className="block">{r.title}</strong><span className="muted">{r.sub}</span></button>)}
        <p className="muted mt-auto text-center">{next ? `Atividade: ${next.title}` : "Sem atividade pendente hoje."}</p>
        <button className="btn" disabled={reason === null} onClick={() => setView("step")}>Sugerir um passo</button>
      </> : <>
        <div className="card !bg-petroleo !p-6 text-gelo"><p className="micro text-ambar">{view === "tiny" ? "1 minuto" : "2 minutos"}</p>
          <p className="text-[26px] font-bold leading-8">{view === "tiny" ? "Só abra o que você vai precisar." : REASONS[reason!].step}</p>
          <p className="text-p12">{view === "tiny" ? "Se quiser parar depois, tudo bem." : "Você não precisa terminar a tarefa agora."}</p></div>
        <p className="muted">Sugestão pré-definida para esta versão.</p>
        <Link className="btn mt-auto" href={query(view === "tiny" ? 1 : 2)}>Começar agora</Link>
        {view === "step" && <button className="btn ghost" onClick={() => setView("tiny")}>Quero um passo ainda menor</button>}
      </>}
    </div>
  );
}
