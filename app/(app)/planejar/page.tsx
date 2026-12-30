"use client";
import { useState } from "react";
import { Header, Sheet } from "@/components/ui";
import { activitiesOn, isDone, useStore } from "@/lib/store";
import { addDays, dayKey, fmt, weekDays } from "@/lib/dates";

/** Planejamento: agenda do dia, visão da semana e hábitos. */
export default function Plan() {
  const { data, db, run, userId } = useStore();
  const [tab, setTab] = useState("Dia");
  const [day, setDay] = useState(dayKey());
  const [sheet, setSheet] = useState<"activity" | "habit" | null>(null);
  const week = weekDays(), today = dayKey();

  /** Salva o formulário de atividade ou de hábito. */
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const title = f.title.trim();
    if (!title) return;
    const ok = await run(() => sheet === "habit" ? db.insert("habits", { title, user_id: userId })
      : db.insert("activities", { title, area: f.area, time: f.time, duration: Number(f.duration), date: f.date, daily: f.daily === "on", user_id: userId }), "Salvo");
    if (ok) setSheet(null);
  };

  return (
    <div className="screen">
      <Header avatar title="Planejar" sub={fmt(new Date(), { weekday: "long", day: "numeric", month: "long" })} />
      <div className="segmented">{["Dia", "Semana", "Hábitos"].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === "Dia" && <>
        <div className="grid grid-cols-7 gap-1">{week.map((d) => <button key={dayKey(d)} className="choice flex flex-col items-center !px-0 py-1" aria-pressed={day === dayKey(d)} aria-label={fmt(d, { weekday: "long", day: "numeric" })} onClick={() => setDay(dayKey(d))}><span className="micro">{fmt(d, { weekday: "narrow" })}</span>{d.getDate()}</button>)}</div>
        {activitiesOn(data, day).map((a) => <div key={a.id} className="card !flex-row items-center">
          <span className="muted w-11">{a.time}</span><div className="flex-1"><strong className={isDone(data, a.id, day) ? "text-p60 line-through" : ""}>{a.title}</strong><p className="muted">{a.duration} min · {a.area}{a.daily ? " · todo dia" : ""}</p></div>
          <button className="min-h-11 text-[13px] font-bold" aria-label={`Excluir ${a.title}`} onClick={() => window.confirm(a.daily ? "Excluir esta atividade diária de todos os dias?" : "Excluir esta atividade?") && run(() => db.remove("activities", { id: a.id }), "Atividade excluída")}>Excluir</button>
        </div>)}
        {!activitiesOn(data, day).length && <p className="muted text-center">Dia livre. Adicione algo se quiser.</p>}
        <button className="btn outline mt-auto" onClick={() => setSheet("activity")}>Adicionar atividade</button>
      </>}
      {tab === "Semana" && <ul className="list">{week.map((d) => { const items = activitiesOn(data, dayKey(d)); return (
        <li key={dayKey(d)}><button className="flex min-h-16 w-full items-center gap-3 text-left" onClick={() => { setDay(dayKey(d)); setTab("Dia"); }}>
          <strong className="w-16 capitalize">{fmt(d, { weekday: "short" }).replace(".", "")} {d.getDate()}</strong><span className="muted flex-1">{items.map((a) => a.title).join(", ") || "Dia livre"}</span></button></li>); })}</ul>}
      {tab === "Hábitos" && <>
        {data.habits.map((h) => <div key={h.id} className="card">
          <div className="flex justify-between"><strong>{h.title}</strong><button className="text-[13px] font-bold" onClick={() => window.confirm("Excluir este hábito e o histórico dele?") && run(() => db.remove("habits", { id: h.id }))}>Excluir</button></div>
          <div className="grid grid-cols-7 gap-1">{week.map((d) => { const k = dayKey(d), on = data.habit_logs.some((l) => l.habit_id === h.id && l.date === k); return (
            <button key={k} disabled={k > today} aria-pressed={on} aria-label={`${h.title}, ${fmt(d, { weekday: "long" })}`} className={`h-11 rounded-[10px] text-[11px] font-bold disabled:opacity-40 ${on ? "bg-ambar" : "bg-p06 text-p60"} ${k === today ? "border border-petroleo" : ""}`}
              onClick={() => run(() => on ? db.remove("habit_logs", { habit_id: h.id, date: k }) : db.insert("habit_logs", { habit_id: h.id, date: k, user_id: userId }))}>{fmt(d, { weekday: "narrow" })}</button>); })}</div>
        </div>)}
        {!data.habits.length && <p className="muted text-center">Nenhum hábito ainda.</p>}
        <button className="btn outline mt-auto" onClick={() => setSheet("habit")}>Novo hábito</button>
      </>}
      {sheet && <Sheet title={sheet === "habit" ? "Novo hábito" : "Nova atividade"} onClose={() => setSheet(null)}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label>{sheet === "habit" ? "Hábito" : "Atividade"}<input name="title" required maxLength={80} /></label>
          {sheet === "activity" && <>
            <label>Dia<input type="date" name="date" required defaultValue={day} min={dayKey(addDays(new Date(), -30))} /></label>
            <div className="grid grid-cols-2 gap-2"><label>Horário<input type="time" name="time" required defaultValue="10:00" /></label><label>Duração (min)<input type="number" name="duration" required min={1} max={600} defaultValue={25} /></label></div>
            <label>Área<select name="area">{["Estudos", "Trabalho", "Saúde", "Pessoal"].map((a) => <option key={a}>{a}</option>)}</select></label>
            <label className="!flex-row items-center"><input type="checkbox" name="daily" className="!size-5 !min-h-0" />Repetir todo dia</label>
          </>}
          <button className="btn">Salvar</button>
        </form>
      </Sheet>}
    </div>
  );
}
