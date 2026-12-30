"use client";
import { useState } from "react";
import { Header, Progress, Sheet } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Cadastro e gerenciamento de objetivos. */
export default function Goals() {
  const { data, db, run, userId } = useStore();
  const [editing, setEditing] = useState<Record<string, any> | null>(null);

  /** Cria ou atualiza o objetivo do formulário. */
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!f.title.trim()) return;
    const row = { ...f, title: f.title.trim(), progress: Number(f.progress) };
    if (await run(() => editing!.id ? db.update("goals", { id: editing!.id }, row) : db.insert("goals", { ...row, user_id: userId }), "Objetivo salvo")) setEditing(null);
  };

  return (
    <div className="screen">
      <Header back title="Seus objetivos" sub={`${data.goals.length} em andamento`} />
      {data.goals.map((g) => <button key={g.id} className="card text-left" onClick={() => setEditing(g)}>
        <span className="micro text-p60">{g.area}</span><strong className="text-lg">{g.title}</strong><Progress value={g.progress} />
        <span className="muted">{g.next_step ? `Próximo passo: ${g.next_step}` : "Toque para definir o próximo passo"}</span>
      </button>)}
      {!data.goals.length && <p className="muted text-center">Crie o primeiro objetivo para acompanhar o avanço.</p>}
      <button className="btn mt-auto" onClick={() => setEditing({})}>Novo objetivo</button>
      {editing && <Sheet title={editing.id ? "Editar objetivo" : "Novo objetivo"} onClose={() => setEditing(null)}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label>O que você quer alcançar?<input name="title" required maxLength={120} defaultValue={editing.title} /></label>
          <label>Por que isso importa?<input name="why" defaultValue={editing.why} /></label>
          <label>Prazo<input name="deadline" defaultValue={editing.deadline} placeholder="Ex.: junho" /></label>
          <label>Primeiro passo<input name="next_step" defaultValue={editing.next_step} /></label>
          <label>Área<select name="area" defaultValue={editing.area ?? "Estudos"}>{["Estudos", "Trabalho", "Saúde", "Pessoal"].map((a) => <option key={a}>{a}</option>)}</select></label>
          <label>Progresso (%)<input type="number" name="progress" min={0} max={100} defaultValue={editing.progress ?? 0} /></label>
          <button className="btn">Salvar objetivo</button>
        </form>
        {editing.id && <button className="btn outline" onClick={async () => { if (window.confirm("Excluir este objetivo?") && await run(() => db.remove("goals", { id: editing.id }))) setEditing(null); }}>Excluir objetivo</button>}
      </Sheet>}
    </div>
  );
}
