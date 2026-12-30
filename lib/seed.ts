import { DEMO_USER, type Row } from "./db";
import { addDays, dayKey } from "./dates";

/** Dados fictícios do modo demonstração, com datas relativas a hoje. */
export function seed(): Record<string, Row[]> {
  const today = new Date(), k = dayKey(today);
  const ago = (min: number) => new Date(Date.now() - min * 60000).toISOString();
  const act = (id: string, title: string, area: string, time: string, duration: number) =>
    ({ id, user_id: DEMO_USER, title, area, time, duration, daily: true, date: k });
  const post = (id: string, user_id: string, topic: string, min: number, body: string) => ({ id, user_id, topic, body, created_at: ago(min) });
  const reply = (user_id: string, min: number, body: string) => ({ id: crypto.randomUUID(), post_id: "p1", user_id, body, created_at: ago(min) });
  return {
    profiles: [["demo", "Marina Costa"], ["rafael", "Rafael Nunes"], ["bianca", "Bianca Torres"], ["diego", "Diego Alves"], ["larissa", "Larissa Prado"]].map(([id, name]) => ({ id, name })),
    settings: [{ user_id: DEMO_USER, onboarded: false, focus_areas: [], best_period: "Manhã", weekdays: [0, 1, 2, 3, 4], day_start: "07:30", day_end: "22:30", session_minutes: 25, reduce_motion: false, plan: "free" }],
    activities: [act("a1", "Leitura", "Pessoal", "08:00", 20), act("a2", "Estudar para a prova de estatística", "Estudos", "09:00", 25), act("a3", "Responder e-mails do estágio", "Trabalho", "11:00", 25), act("a4", "Revisar o TCC", "Estudos", "14:00", 45), act("a5", "Caminhada", "Saúde", "18:30", 30)],
    completions: [{ activity_id: "a1", user_id: DEMO_USER, date: k }],
    goals: [["Passar em estatística", "Estudos", "Revisar o capítulo 3", 60], ["Ler 12 livros em 2027", "Pessoal", "Ler 20 páginas", 8], ["Entregar o TCC até junho", "Estudos", "Revisar a introdução", 35]]
      .map(([title, area, next_step, progress], i) => ({ id: `g${i}`, user_id: DEMO_USER, title, area, next_step, progress, why: "", deadline: "" })),
    habits: ["Ler 20 minutos", "Revisar anotações", "Dormir antes das 23h", "Caminhar"].map((title, i) => ({ id: `h${i}`, user_id: DEMO_USER, title })),
    habit_logs: [1, 2, 3].map((n) => ({ habit_id: "h0", user_id: DEMO_USER, date: dayKey(addDays(today, -n)) })),
    focus_sessions: [[1, 30, "Revisar o TCC"], [2, 50, "Estudar estatística"], [3, 20, "Leitura"], [5, 45, "Revisar o TCC"]]
      .map(([n, minutes, title], i) => ({ id: `s${i}`, user_id: DEMO_USER, title, minutes, date: dayKey(addDays(today, -(n as number))) })),
    posts: [
      post("p1", "rafael", "Estudos", 25, "Travei para começar a revisão. Abri o material e li só um título. Quando vi, já tinham passado vinte minutos."),
      post("p2", "bianca", "Leitura", 60, "Troquei a meta de um capítulo por cinco páginas. Consegui ler três dias seguidos."),
      post("p3", "diego", "Trabalho", 180, "Respondi os e-mails atrasados numa sessão de 25 minutos, com o celular em outro cômodo."),
      post("p4", "larissa", "Hábitos", 1500, "Perdi dois dias de caminhada e quase desisti. Hoje voltei com dez minutos, e valeu."),
    ],
    replies: [reply("bianca", 18, "Comigo funciona deixar a página aberta na noite anterior."), reply("rafael", 15, "Boa. Vou testar amanhã antes da aula."), reply("diego", 9, "Eu coloco um cronômetro de cinco minutos. Começar fica menos pesado.")],
    follows: [{ user_id: DEMO_USER, target_id: "bianca" }, { user_id: DEMO_USER, target_id: "larissa" }],
    likes: [], saves: [], blocks: [], reports: [],
  };
}
