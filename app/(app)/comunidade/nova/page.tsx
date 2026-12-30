"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Header } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Criação de publicação com assunto. */
export default function NewPost() {
  const { db, run, userId } = useStore();
  const router = useRouter();
  const [topic, setTopic] = useState("Estudos");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  /** Publica e volta ao feed. */
  const publish = async (e: React.FormEvent) => {
    e.preventDefault(); setSending(true);
    if (await run(() => db.insert("posts", { topic, body: body.trim(), user_id: userId }), "Sua publicação foi enviada")) router.replace("/comunidade");
    else setSending(false);
  };
  return (
    <form className="screen" onSubmit={publish}>
      <Header back title="Nova publicação" />
      <p className="muted">Conte o que você tentou. Pode ajudar quem está começando.</p>
      <div className="flex flex-wrap gap-2">{["Estudos", "Leitura", "Trabalho", "Hábitos", "Retomada"].map((t) => <button type="button" key={t} className="choice" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}</div>
      <label>Sua experiência<textarea rows={6} maxLength={280} value={body} onChange={(e) => setBody(e.target.value)} /></label>
      <p className="muted">{body.length} de 280 caracteres. Não publique telefone, endereço ou outros dados pessoais.</p>
      <Link href="/comunidade/regras" className="font-bold">Ler as regras da comunidade</Link>
      <button className="btn mt-auto" disabled={!body.trim() || sending}>{sending ? "Publicando…" : "Publicar"}</button>
    </form>
  );
}
