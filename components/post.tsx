"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon, Sheet } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ago } from "@/lib/dates";

export type Post = { id: string; user_id: string; topic: string; body: string; created_at: string; author: string; replies: number };
const REASONS = ["Ofensa ou assédio", "Spam ou golpe", "Exposição de dados pessoais", "Informação perigosa", "Outro motivo"];

/** Publicação com curtir, responder, salvar, compartilhar, seguir e segurança. */
export function PostCard({ post, onRemoved }: { post: Post; onRemoved?: () => void }) {
  const { data, db, run, userId, notify } = useStore();
  const [menu, setMenu] = useState<"main" | "report" | "block" | null>(null);
  const mine = post.user_id === userId;
  const has = (t: "likes" | "saves") => data[t].some((r) => r.post_id === post.id);
  const following = data.follows.some((f) => f.target_id === post.user_id);
  /** Liga ou desliga curtida ou item salvo. */
  const toggle = (t: "likes" | "saves") => run(() => has(t) ? db.remove(t, { post_id: post.id, user_id: userId }) : db.insert(t, { post_id: post.id, user_id: userId }));
  /** Copia o endereço da publicação. */
  const share = async () => {
    const url = `${location.origin}/comunidade/${post.id}`;
    try { await navigator.clipboard.writeText(url); notify("Link copiado"); } catch { notify(url); }
  };
  return (
    <article className="card">
      <div className="flex items-center gap-2">
        <span className="avatar !size-9">{post.author[0]}</span>
        <div className="min-w-0 flex-1"><strong className="block truncate">{post.author}</strong><span className="muted">{post.topic} · {ago(post.created_at)}</span></div>
        {!mine && <button aria-pressed={following} className="min-h-8 rounded-full border border-petroleo bg-petroleo px-3.5 text-xs font-bold text-gelo aria-pressed:border-p30 aria-pressed:bg-transparent aria-pressed:text-petroleo"
          onClick={() => run(() => following ? db.remove("follows", { user_id: userId, target_id: post.user_id }) : db.insert("follows", { user_id: userId, target_id: post.user_id }))}>{following ? "Seguindo" : "Seguir"}</button>}
        <button className="grid h-11 w-8 place-items-center" aria-label="Opções da publicação" onClick={() => setMenu("main")}><Icon name="more" /></button>
      </div>
      <Link href={`/comunidade/${post.id}`} className="whitespace-pre-wrap break-words">{post.body}</Link>
      <div className="flex flex-wrap justify-between">
        <button className="action" aria-pressed={has("likes")} onClick={() => toggle("likes")}><Icon name="heart" size={16} filled={has("likes")} />{has("likes") ? "Curtido" : "Curtir"}</button>
        <Link className="action" href={`/comunidade/${post.id}`} aria-label={`Responder. ${post.replies} respostas`}><Icon name="reply" size={16} />{post.replies}</Link>
        <button className="action" aria-pressed={has("saves")} onClick={() => toggle("saves")}><Icon name="save" size={16} filled={has("saves")} />{has("saves") ? "Salvo" : "Salvar"}</button>
        <button className="action" onClick={share}><Icon name="share" size={16} />Compartilhar</button>
      </div>
      {menu && <Sheet title={menu === "report" ? "Denunciar publicação" : menu === "block" ? `Bloquear ${post.author}?` : "Opções"} onClose={() => setMenu(null)}>
        {menu === "main" && (mine ? <button className="option font-bold" onClick={async () => { if (await run(() => db.remove("posts", { id: post.id }), "Publicação excluída")) { setMenu(null); onRemoved?.(); } }}>Excluir publicação</button> : <>
          <button className="option font-bold" onClick={() => setMenu("report")}>Denunciar publicação</button>
          <button className="option font-bold" onClick={() => setMenu("block")}>Bloquear {post.author}</button>
          <Link className="option font-bold" href="/comunidade/regras">Regras da comunidade</Link>
        </>)}
        {menu === "report" && REASONS.map((reason) => <button key={reason} className="option font-semibold" onClick={async () => {
          if (await run(() => db.insert("reports", { post_id: post.id, reason, user_id: userId }), "Denúncia registrada")) setMenu(null);
        }}>{reason}</button>)}
        {menu === "block" && <><p className="muted">Vocês deixam de ver as publicações e respostas um do outro. Dá para desfazer no Perfil.</p>
          <button className="btn" onClick={async () => { if (await run(() => db.insert("blocks", { user_id: userId, target_id: post.user_id }), "Pessoa bloqueada")) { setMenu(null); onRemoved?.(); } }}>Bloquear</button></>}
      </Sheet>}
    </article>
  );
}
