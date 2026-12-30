"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";

const PATHS = {
  home: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5", cal: "M4 4.5h16V21H4zM4 10h16M8 2.5v4M16 2.5v4",
  focus: "M12 3a9 9 0 1 0 .01 0M12 8.5a3.5 3.5 0 1 0 .01 0", chat: "M4 5h13v9H9l-4 3.500V14H4zM20 9v10l-4-3h-4",
  chart: "M4 21V11M10 21V4M16 21v-7M22 21V8", back: "M15 5l-7 7 7 7", chev: "M9 5l7 7-7 7", check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14", more: "M5 12h.01M12 12h.01M19 12h.01", shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z",
  heart: "M12 20s-7.500-4.600-9-9.300C2 7.400 4.200 5 7 5c2 0 3.600 1 5 3 1.400-2 3-3 5-3 2.800 0 5 2.400 4 5.700-1.500 4.700-9 9.300-9 9.300z",
  save: "M6 4h12v17l-6-4.500L6 21z", reply: "M3 5h18v12h-9l-5 4v-4H3z", share: "M12 15V4M8 7.500l4-4 4 4M5 12v8h14v-8",
};
export type IconName = keyof typeof PATHS;

/** Ícone de linha decorativo. */
export function Icon({ name, size = 20, filled }: { name: IconName; size?: number; filled?: boolean }) {
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>;
}

/** Acesso ao Perfil pelo avatar do cabeçalho. */
export function Avatar() {
  const { name } = useStore();
  return <Link href="/perfil" className="avatar" aria-label="Abrir perfil">{name[0]}</Link>;
}

/** Cabeçalho das telas, com voltar opcional. */
export function Header({ title, sub, back, avatar, children }: { title: string; sub?: string; back?: boolean; avatar?: boolean; children?: React.ReactNode }) {
  const router = useRouter();
  return (
    <header className="flex items-center gap-3">
      {back && <button className="icon-btn" aria-label="Voltar" onClick={() => router.back()}><Icon name="back" /></button>}
      <div className="min-w-0 flex-1"><h1 className="text-[26px] font-bold leading-8">{title}</h1>{sub && <p className="muted">{sub}</p>}</div>
      {children}{avatar && <Avatar />}
    </header>
  );
}

/** Barras em ritmo: a assinatura visual do RITMO. */
export function Beats({ total, done }: { total: number; done: number }) {
  const heights = [60, 100, 74, 100, 60, 90, 70];
  return <div className="flex h-8 items-end gap-1.5" role="img" aria-label={`${done} de ${total}`}>{Array.from({ length: total }, (_, i) => <i key={i} className={`flex-1 rounded transition-colors duration-500 ${i < done ? "bg-ambar" : "bg-p12"}`} style={{ height: `${heights[i % 7]}%` }} />)}</div>;
}

/** Barra de progresso simples. */
export const Progress = ({ value }: { value: number }) => (
  <div className="h-2 overflow-hidden rounded bg-p12" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-ambar transition-all duration-500" style={{ width: `${value}%` }} /></div>
);

/** Folha inferior acessível, baseada em <dialog>. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex flex-col gap-3 p-6"><h2 className="text-lg font-bold">{title}</h2>{children}<button className="btn ghost" onClick={onClose}>Fechar</button></div>
    </dialog>
  );
}

const TABS: [string, string, IconName][] = [["/", "Início", "home"], ["/planejar", "Planejar", "cal"], ["/foco", "Foco", "focus"], ["/comunidade", "Comunidade", "chat"], ["/evolucao", "Evolução", "chart"]];

/** Barra inferior com as cinco áreas. */
export function TabBar() {
  const path = usePathname();
  if (path === "/boas-vindas") return null;
  return (
    <nav aria-label="Navegação principal" className="grid grid-cols-5 border-t border-p12 bg-white px-1.5 pb-3 pt-2">
      {TABS.map(([href, label, icon]) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${on ? "text-petroleo" : "text-p60"}`}><span className={`grid h-8 w-12 place-items-center rounded-full ${on ? "bg-ambar" : ""}`}><Icon name={icon} /></span>{label}</Link>;
      })}
    </nav>
  );
}
