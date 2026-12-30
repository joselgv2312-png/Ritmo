"use client";
import { Header } from "@/components/ui";

const RULES = [["Respeite as pessoas", "Discorde da ideia sem atacar quem escreveu."], ["Conte a sua experiência", "Evite cobrar ou comparar o ritmo dos outros."], ["Proteja a privacidade", "Não exponha dados pessoais, seus ou de terceiros."], ["Sem spam ou golpes", "Não publique propaganda repetida nem links suspeitos."], ["Cuidado com saúde", "Relatos pessoais não substituem um profissional."]];

/** Regras da comunidade. */
export default function Rules() {
  return (
    <div className="screen">
      <Header back title="Regras da comunidade" />
      {RULES.map(([t, d], i) => <section key={t} className="card !flex-row gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ambar text-xs font-bold">{i + 1}</span><div><h2 className="font-bold">{t}</h2><p className="muted">{d}</p></div></section>)}
      <p className="muted">Para denunciar ou bloquear, toque nos três pontos de uma publicação. Disponível nos planos Free e Plus.</p>
    </div>
  );
}
