"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Header, Icon } from "@/components/ui";
import { activitiesOn, isDone, useStore } from "@/lib/store";
import { dayKey } from "@/lib/dates";

type Run = { title: string; activityId: string; minutes: number; endsAt: number | null; leftMs: number; userId: string };
const KEY = "ritmo-timer";

/** Anel de 60 marcas que se preenche conforme o tempo passa. */
function Ring({ filled, dark, children }: { filled: number; dark?: boolean; children: React.ReactNode }) {
  return (
    <div className="relative mx-auto size-64 shrink-0">
      <svg viewBox="0 0 264 264" aria-hidden>{Array.from({ length: 60 }, (_, i) => <line key={i} x1="132" y1="4" x2="132" y2={i % 5 ? 18 : 28} transform={`rotate(${i * 6} 132 132)`} strokeWidth="5" strokeLinecap="round" className={i < filled ? "stroke-ambar" : dark ? "stroke-p80" : "stroke-p12"} />)}</svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  );
}

/** Modo concentração: preparar, contar, pausar e concluir. */
function Focus() {
  const { data, db, run, settings, userId } = useStore();
  const params = useSearchParams();
  const today = dayKey(), pending = activitiesOn(data, today).filter((a) => !isDone(data, a.id));
  const [timer, setTimer] = useState<Run | null>(() => {
    try { const t = JSON.parse(localStorage.getItem(KEY) ?? "null"); return t?.userId === userId ? t : null; } catch { return null; }
  });
  const [choice, setChoice] = useState(params.get("atividade") ?? pending[0]?.id ?? "");
  const [minutes, setMinutes] = useState(Number(params.get("minutos")) || settings.session_minutes || 25);
  const [finished, setFinished] = useState<{ title: string; minutes: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const saving = useRef(false);

  /** Atualiza o cronômetro e guarda o estado para sobreviver à navegação. */
  const update = (t: Run | null) => { setTimer(t); setNow(Date.now()); try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); } catch { /* sem armazenamento */ } };
  const left = timer ? Math.max(0, timer.endsAt ? timer.endsAt - now : timer.leftMs) : 0;

  /** Registra a sessão e conclui a atividade, se o tempo previsto foi cumprido. */
  const finish = async () => {
    if (!timer || saving.current) return;
    saving.current = true;
    const spent = Math.max(1, Math.round((timer.minutes * 60000 - left) / 60000));
    const activity = data.activities.find((a) => a.id === timer.activityId);
    const ok = await run(async () => {
      await db.insert("focus_sessions", { title: timer.title, minutes: spent, date: today, user_id: userId });
      if (activity && left === 0 && spent >= activity.duration && !isDone(data, activity.id)) await db.insert("completions", { activity_id: activity.id, date: today, user_id: userId });
    });
    if (ok) { setFinished({ title: timer.title, minutes: spent }); update(null); }
    saving.current = false;
  };

  useEffect(() => { if (!timer?.endsAt) return; const i = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(i); }, [timer?.endsAt]);
  useEffect(() => { if (timer?.endsAt && left === 0) finish(); }, [left, timer?.endsAt]); // eslint-disable-line

  if (finished) return (
    <div className="screen text-center">
      <Ring filled={60}><span className="grid size-24 place-items-center rounded-full bg-petroleo text-ambar"><Icon name="check" size={48} /></span></Ring>
      <h1 className="text-[26px] font-bold">Sessão concluída</h1><p className="muted">{finished.minutes} min dedicados a: {finished.title}</p>
      <Link href="/" className="btn mt-auto">Voltar ao início</Link><button className="btn ghost" onClick={() => setFinished(null)}>Fazer outra sessão</button>
    </div>
  );
  if (timer) {
    const s = Math.ceil(left / 1000), total = timer.minutes * 60000;
    return (
      <div className="screen items-stretch bg-petroleo text-center text-gelo">
        <p className="micro text-ambar">{timer.endsAt ? "Em foco" : "Sessão pausada"}</p><h1 className="text-lg font-bold">{timer.title}</h1>
        <div className="my-auto"><Ring dark filled={Math.floor(((total - left) / total) * 60)}><span role="timer" className="text-[56px] font-extrabold leading-[64px] tabular-nums">{String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}</span><span className="text-[13px] text-p12">de {timer.minutes} min</span></Ring></div>
        <p className="text-p12">{timer.endsAt ? "O celular pode esperar até o fim da sessão." : "Respire. Seu tempo está guardado."}</p>
        <button className="btn" onClick={() => update(timer.endsAt ? { ...timer, endsAt: null, leftMs: left } : { ...timer, endsAt: Date.now() + left })}>{timer.endsAt ? "Pausar" : "Continuar"}</button>
        <button className="btn outline !border-p60 !text-gelo" onClick={finish}>Concluir sessão</button>
        <button className="btn ghost !text-gelo" onClick={() => update(null)}>Descartar</button>
      </div>
    );
  }
  const title = data.activities.find((a) => a.id === choice)?.title ?? "Sessão livre";
  return (
    <div className="screen">
      <Header avatar title="Foco" sub="Uma atividade de cada vez" />
      <label>Atividade<select value={choice} onChange={(e) => setChoice(e.target.value)}><option value="">Sessão livre</option>{pending.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select></label>
      <Ring filled={0}><span className="text-[56px] font-extrabold leading-[64px]">{minutes}:00</span><span className="muted">minutos</span></Ring>
      <div className="grid grid-cols-3 gap-2">{[15, 25, 45].map((m) => <button key={m} className="choice" aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}</div>
      <button className="btn mt-auto" onClick={() => update({ title, activityId: choice, minutes, endsAt: Date.now() + minutes * 60000, leftMs: 0, userId })}>Iniciar sessão</button>
    </div>
  );
}

/** Página do foco (Suspense exigido pela leitura da URL). */
export default function Page() { return <Suspense><Focus /></Suspense>; }
