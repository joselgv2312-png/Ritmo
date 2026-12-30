"use client";
import type { Db, Row } from "./db";
import type { Post } from "@/components/post";

/** Acrescenta o nome de quem escreveu e o total de respostas visíveis. */
export async function decorate(db: Db, posts: Row[], blocked: string[]): Promise<Post[]> {
  if (!posts.length) return [];
  const [profiles, replies] = await Promise.all([
    db.select("profiles", { in: ["id", posts.map((p) => p.user_id)] }),
    db.select("replies", { in: ["post_id", posts.map((p) => p.id)], notIn: ["user_id", blocked] }),
  ]);
  return posts.map((p) => ({ ...p, author: profiles.rows.find((x) => x.id === p.user_id)?.name ?? "Pessoa", replies: replies.rows.filter((r) => r.post_id === p.id).length }) as Post);
}
