"use client";
import { StoreProvider } from "@/lib/store";
import { TabBar } from "@/components/ui";

/** Moldura das telas autenticadas. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <StoreProvider><main className="flex-1 overflow-y-auto">{children}</main><TabBar /></StoreProvider>;
}
