"use client";
import Link from "next/link";
import { useState } from "react";
import { isDemo, supabase } from "@/lib/db";

/** Entrar, criar conta e pedir nova senha (Supabase Auth). */
export default function SignIn() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  /** Envia o formulário para o Supabase Auth. */
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setMessage("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const auth = supabase().auth;
    try {
      if (mode === "in") {
        const { error } = await auth.signInWithPassword({ email: f.email, password: f.password });
        if (error) return setMessage("E-mail ou senha incorretos, ou e-mail ainda não confirmado.");
        location.assign("/");
      } else if (mode === "up") {
        const { data, error } = await auth.signUp({ email: f.email, password: f.password, options: { data: { name: f.name }, emailRedirectTo: `${location.origin}/auth/callback` } });
        if (error) return setMessage("Não foi possível criar a conta. Confira o e-mail e use uma senha mais forte.");
        if (data.session) location.assign("/"); else setMessage("Se o e-mail puder ser cadastrado, você receberá um link de confirmação.");
      } else {
        await auth.resetPasswordForEmail(f.email, { redirectTo: `${location.origin}/auth/callback?next=/redefinir-senha` });
        setMessage("Se houver uma conta com este e-mail, o link chega em instantes.");
      }
    } finally { setBusy(false); }
  };

  return (
    <main className="screen overflow-y-auto">
      <h1 className="mt-10 text-[34px] font-extrabold">RITMO</h1>
      {isDemo ? <><p>O Supabase ainda não está configurado. O app abre em modo demonstração.</p><Link className="btn mt-auto" href="/">Abrir a demonstração</Link></> :
        <form onSubmit={submit} className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{mode === "in" ? "Entrar" : mode === "up" ? "Criar conta" : "Recuperar senha"}</h2>
          {mode === "up" && <label>Nome<input name="name" required maxLength={60} autoComplete="name" /></label>}
          <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
          {mode !== "reset" && <label>Senha<input name="password" type="password" required minLength={8} autoComplete={mode === "up" ? "new-password" : "current-password"} /></label>}
          <p role="status" className="text-[13px] font-bold">{message}</p>
          <button className="btn" disabled={busy}>{busy ? "Aguarde…" : mode === "in" ? "Entrar" : mode === "up" ? "Criar minha conta" : "Enviar link"}</button>
          <button type="button" className="btn ghost" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMessage(""); }}>{mode === "in" ? "Criar uma conta" : "Já tenho uma conta"}</button>
          {mode === "in" && <button type="button" className="btn ghost" onClick={() => setMode("reset")}>Esqueci a senha</button>}
        </form>}
    </main>
  );
}
