"use client";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PostCard, type Post } from "@/components/post";
import { Header } from "@/components/ui";
import { useStore } from "@/lib/store";
import { decorate } from "@/lib/posts";
import { ago } from "@/lib/dates";
import type { Row } from "@/lib/db";

/** Publicação aberta com respostas em formato de conversa. */
export default function Conversation() {
  const { id } = useParams<{ id: string }>();
  const { db, data, run, userId, notify } = useStore();
  const router = useRouter();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const [replies, setReplies] = useState<Row[]>([]);
  const [draft, setDraft] = useState("");
  const blocked = data.blocks.map((b) => b.target_id).join();

  /** Busca a publicação, as respostas e os nomes. */
  const load = useCallback(async () => {
    const hidden = blocked ? blocked.split(",") : [];
    const found = await db.select("posts", { eq: { id }, notIn: ["user_id", hidden] });
    const r = await db.select("replies", { eq: { post_id: id }, notIn: ["user_id", hidden], order: ["created_at", true] });
    const names = (await db.select("profiles", { in: ["id", r.rows.map((x) => x.user_id)] })).rows;
    setReplies(r.rows.map((x) => ({ ...x, author: names.find((p) => p.id === x.user_id)?.name ?? "Pessoa" })));
    setPost((await decorate(db, found.rows, hidden))[0] ?? null);
  }, [db, id, blocked]);
  useEffect(() => { load().catch(() => { setPost(null); notify("Não foi possível abrir a publicação."); }); }, [load, notify]);

  /** Envia uma resposta. */
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (body && await run(() => db.insert("replies", { post_id: id, body, user_id: userId }), "Resposta enviada")) { setDraft(""); load(); }
  };

  return (
    <div className="screen">
      <Header back title="Publicação" />
      {post === undefined ? <p className="muted" role="status">Carregando…</p> : !post ? <p>Esta publicação não está disponível.</p> : <>
        <PostCard post={post} onRemoved={() => router.replace("/comunidade")} />
        <h2 className="font-bold">{replies.length === 1 ? "1 resposta" : `${replies.length} respostas`}</h2>
        {replies.map((r) => <div key={r.id} className={`flex gap-2 ${r.user_id === post.user_id ? "ml-9" : ""}`}>
          <span className="avatar !size-8 text-xs">{r.author[0]}</span>
          <div className={`min-w-0 flex-1 rounded-2xl px-3 py-2 ${r.user_id === post.user_id ? "bg-ambar-suave" : "bg-white"}`}><p className="muted">{r.author}{r.user_id === post.user_id ? " (autor)" : ""} · {ago(r.created_at)}</p><p className="break-words">{r.body}</p></div>
        </div>)}
        <form onSubmit={send} className="mt-auto flex gap-2"><input aria-label="Escreva uma resposta" placeholder="Escreva uma resposta" maxLength={280} value={draft} onChange={(e) => setDraft(e.target.value)} /><button className="btn !w-auto" disabled={!draft.trim()}>Enviar</button></form>
      </>}
    </div>
  );
}
