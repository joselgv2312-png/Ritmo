"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Beats } from "@/components/ui";
import { useStore } from "@/lib/store";

const AREAS = ["Estudar com constância", "Ler mais", "Avançar no trabalho", "Cuidar da saúde", "Concluir um projeto pessoal"];

/** Onboarding: apresentação, objetivos e rotina. */
export default function Welcome() {
  const { db, run, userId, settings } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [areas, setAreas] = useState<string[]>(settings.focus_areas ?? []);
  const [period, setPeriod] = useState<string>(settings.best_period ?? "Manhã");
  const [days, setDays] = useState<number[]>(settings.weekdays ?? [0, 1, 2, 3, 4]);
  const [start, setStart] = useState<string>(settings.day_start ?? "07:30");
  const [end, setEnd] = useState<string>(settings.day_end ?? "22:30");
  const [minutes, setMinutes] = useState<number>(settings.session_minutes ?? 25);

  /** Grava as preferências e abre o dia. */
  const finish = async () => {
    const ok = await run(() => db.update("settings", { user_id: userId }, { onboarded: true, focus_areas: areas, best_period: period, weekdays: days, day_start: start, day_end: end, session_minutes: minutes }));
    if (ok) router.replace("/");
  };

  if (step === 0) return (
    <div className="screen !justify-end bg-petroleo text-gelo">
      <div className="flex h-20 items-end gap-3" aria-hidden>{[43, 78, 57, 100].map((h, i) => <i key={h} className={`w-4 rounded-full ${i === 3 ? "bg-ambar" : "bg-gelo"}`} style={{ height: `${h}%` }} />)}</div>
      <h1 className="text-[34px] font-extrabold leading-10">RITMO</h1>
      <p className="text-[26px] font-bold leading-8 text-ambar">Comece pelo próximo passo.</p>
      <p className="mb-24 text-p12">Organize seu dia, foque no que importa e retome quando a distração aparecer.</p>
      <button className="btn" onClick={() => setStep(1)}>Configurar minha rotina</button>
    </div>
  );
  return (
    <div className="screen">
      <button className="self-start text-[13px] font-bold" onClick={() => setStep(step - 1)}>Voltar</button>
      <Beats total={2} done={step} />
      {step === 1 ? <>
        <h1 className="text-[26px] font-bold leading-8">O que você quer fazer acontecer?</h1>
        <p className="muted">Escolha até três. Dá para mudar depois.</p>
        {AREAS.map((a) => <button key={a} className="option font-semibold" aria-pressed={areas.includes(a)} onClick={() => setAreas(areas.includes(a) ? areas.filter((x) => x !== a) : areas.length < 3 ? [...areas, a] : areas)}>{a}</button>)}
        <button className="btn mt-auto" disabled={!areas.length} onClick={() => setStep(2)}>Continuar</button>
      </> : <>
        <h1 className="text-[26px] font-bold leading-8">Como é a sua rotina?</h1>
        <p className="font-bold">Quando você costuma render melhor?</p>
        <div className="grid grid-cols-3 gap-2">{["Manhã", "Tarde", "Noite"].map((p) => <button key={p} className="choice" aria-pressed={period === p} onClick={() => setPeriod(p)}>{p}</button>)}</div>
        <p className="font-bold">Dias da semana</p>
        <div className="grid grid-cols-7 gap-1">{["S", "T", "Q", "Q", "S", "S", "D"].map((d, i) => <button key={i} className="choice !px-0" aria-label={["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][i]} aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])}>{d}</button>)}</div>
        <div className="grid grid-cols-2 gap-2"><label>Começo do dia<input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label><label>Fim do dia<input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label></div>
        <label>Sessão de foco<select value={minutes} onChange={(e) => setMinutes(+e.target.value)}>{[15, 25, 45].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
        <button className="btn mt-auto" onClick={finish}>Ver meu dia</button>
      </>}
    </div>
  );
}
