"use client";
import { useState } from "react";
import { isDemo, supabase } from "@/lib/db";

/** Define uma nova senha após o link de recuperação. */
export default function NewPassword() {
  const [message, setMessage] = useState("");
  /** Atualiza a senha da sessão aberta pelo link. */
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isDemo) return setMessage("Disponível depois de configurar o Supabase.");
    const { error } = await supabase().auth.updateUser({ password: String(new FormData(e.currentTarget).get("password")) });
    if (error) setMessage("Não foi possível trocar a senha. Peça um novo link."); else location.assign("/");
  };
  return (
    <main className="screen"><h1 className="text-[26px] font-bold">Nova senha</h1>
      <form onSubmit={submit} className="flex flex-col gap-3"><label>Senha<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label><p role="status">{message}</p><button className="btn">Salvar senha</button></form>
    </main>
  );
}
