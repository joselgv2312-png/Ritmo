"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PostCard, type Post } from "@/components/post";
import { Header, Icon } from "@/components/ui";
import { useStore } from "@/lib/store";
import { decorate } from "@/lib/posts";

const SIZE = 3;
const TOPICS = ["Estudos", "Leitura", "Trabalho", "Hábitos", "Retomada"];

/** Feed paginado com filtros Recentes, Seguindo e Temas. */
export default function Community() {
  const { db, data, notify } = useStore();
  const [tab, setTab] = useState("Recentes");
  const [topic, setTopic] = useState("");
  const [page, setPage] = useState(0);
  const [feed, setFeed] = useState<{ posts: Post[]; count: number } | null>(null);
  const following = data.follows.map((f) => f.target_id).join();
  const blocked = data.blocks.map((b) => b.target_id).join();
  const listing = tab !== "Temas" || !!topic;

  useEffect(() => {
    let active = true;
    const hidden = blocked ? blocked.split(",") : [];
    (async () => {
      const r = tab === "Seguindo" && !following ? { rows: [], count: 0 } : await db.select("posts", {
        eq: topic ? { topic } : undefined, in: tab === "Seguindo" ? ["user_id", following.split(",")] : undefined,
        notIn: ["user_id", hidden], order: ["created_at", false], range: [page * SIZE, page * SIZE + SIZE - 1],
      });
      const posts = await decorate(db, r.rows, hidden);
      if (active) setFeed({ posts, count: r.count });
    })().catch(() => notify("Não foi possível carregar as publicações."));
    return () => { active = false; };
  }, [db, data, tab, topic, page, following, blocked, notify]);

  /** Troca o filtro e volta à primeira página. */
  const open = (t: string, subject = "") => { setTab(t); setTopic(subject); setPage(0); setFeed(null); };
  const pages = Math.max(1, Math.ceil((feed?.count ?? 0) / SIZE));

  return (
    <div className="screen">
      <Header avatar title="Comunidade" sub="Experiências de quem está tentando"><Link href="/comunidade/regras" className="icon-btn" aria-label="Regras da comunidade"><Icon name="shield" /></Link></Header>
      <Link href="/comunidade/nova" className="flex min-h-13 items-center gap-2.5 rounded-2xl border border-ambar bg-ambar-suave px-3 font-semibold"><span className="grid size-8 place-items-center rounded-full bg-ambar"><Icon name="plus" size={18} /></span>Compartilhe uma experiência</Link>
      <div className="segmented">{["Recentes", "Seguindo", "Temas"].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => open(t)}>{t}</button>)}</div>
      {!listing ? <ul className="list">{TOPICS.map((t) => <li key={t}><button className="flex min-h-14 w-full items-center justify-between font-bold" onClick={() => open("Temas", t)}>{t}<Icon name="chev" /></button></li>)}</ul>
        : !feed ? <p className="muted text-center" role="status">Carregando…</p> : <>
          {topic && <h2 className="font-bold">{topic}</h2>}
          {feed.posts.map((p) => <PostCard key={p.id} post={p} />)}
          {!feed.posts.length && <p className="muted text-center">{tab === "Seguindo" ? "Siga alguém para ver publicações aqui." : "Ainda não há publicações. A sua pode ser a primeira."}</p>}
          {pages > 1 && <nav className="mt-auto flex items-center justify-between" aria-label="Páginas">
            <button className="btn outline !w-28" disabled={page === 0} onClick={() => { setFeed(null); setPage(page - 1); }}>Anterior</button><span className="muted">Página {page + 1} de {pages}</span>
            <button className="btn outline !w-28" disabled={page + 1 >= pages} onClick={() => { setFeed(null); setPage(page + 1); }}>Próxima</button></nav>}
          {page + 1 >= pages && feed.posts.length > 0 && <p className="muted text-center">Você viu tudo por agora.</p>}
        </>}
    </div>
  );
}
