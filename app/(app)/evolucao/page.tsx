"use client";
import { Header } from "@/components/ui";
import { useStore } from "@/lib/store";
import { addDays, dayKey, fmt } from "@/lib/dates";

/** Gráfico, estatísticas e histórico dos últimos sete dias. */
export default function Progressing() {
  const { data } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const from = dayKey(days[0]);
  const sessions = data.focus_sessions.filter((s) => s.date >= from).sort((a, b) => b.date.localeCompare(a.date));
  const perDay = days.map((d) => sessions.filter((s) => s.date === dayKey(d)).reduce((n, s) => n + s.minutes, 0));
  const total = perDay.reduce((a, b) => a + b, 0), max = Math.max(...perDay, 1);
  return (
    <div className="screen">
      <Header avatar title="Sua evolução" sub="Últimos 7 dias" />
      <section className="card !bg-petroleo text-gelo"><p className="micro text-ambar">Tempo em foco</p><p className="text-[26px] font-bold">{Math.floor(total / 60)} h {total % 60} min</p>
        <ul className="flex h-40 items-end justify-between text-[11px] text-p12">{days.map((d, i) => <li key={dayKey(d)} className="flex h-full w-8 flex-col items-center justify-end gap-1" aria-label={`${fmt(d, { weekday: "long" })}: ${perDay[i]} minutos`}>
          <span>{perDay[i]}</span><i className={`w-5 rounded-md ${perDay[i] === max ? "bg-ambar" : "bg-p60"}`} style={{ height: `${Math.max(2, (perDay[i] / max) * 68)}%` }} /><span>{fmt(d, { weekday: "narrow" })}</span></li>)}</ul></section>
      <div className="grid grid-cols-2 gap-2.5">{[[sessions.length, "sessões"], [data.completions.filter((c) => c.date >= from).length, "atividades concluídas"]].map(([n, l]) => <div key={l} className="card"><strong className="text-2xl">{n}</strong><span className="muted">{l}</span></div>)}</div>
      <h2 className="font-bold">Histórico</h2>
      {sessions.length ? <ul className="list">{sessions.slice(0, 8).map((s) => <li key={s.id} className="flex min-h-13 items-center justify-between gap-3 py-2"><span>{s.title}<span className="muted block first-letter:uppercase">{fmt(new Date(`${s.date}T12:00`), { weekday: "long" })}</span></span><strong>{s.minutes} min</strong></li>)}</ul>
        : <p className="muted">Sua primeira sessão de foco aparece aqui.</p>}
    </div>
  );
}
