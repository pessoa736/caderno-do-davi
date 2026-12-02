"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export interface TabDef {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

const Ctx = createContext<{ tabs: TabDef[]; go: (id: string) => void }>({ tabs: [], go: () => {} });

/** Abas do tópico, sincronizadas com o #hash (links e "voltar" funcionam). */
export function TopicTabs({ tabs, children }: { tabs: TabDef[]; children: React.ReactNode }) {
  const [tab, setTab] = useState(tabs[0].id);
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (tabs.some((t) => t.id === h)) setTab(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [tabs]);
  const go = (id: string) => {
    setTab(id);
    history.replaceState(null, "", "#" + id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <Ctx.Provider value={{ tabs, go }}>
      <Tabs value={tab} onValueChange={go} className="gap-4">
        <div className="sticky top-12 z-30 -mx-3 border-b bg-background/95 px-3 py-2 backdrop-blur sm:-mx-4 sm:px-4">
          <div className="overflow-x-auto [scrollbar-width:none]">
            <TabsList className="h-11 w-max">
              {tabs.map((t) => (
                <TabsTrigger key={t.id} value={t.id} className="h-9 gap-1.5 px-3 text-[13px]">
                  {t.icon}
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>
        {children}
      </Tabs>
    </Ctx.Provider>
  );
}

/** Botão "próxima etapa" no fim de cada aba: mantém a sequência didática sem obrigar. */
export function NextTab({ from }: { from: string }) {
  const { tabs, go } = useContext(Ctx);
  const i = tabs.findIndex((t) => t.id === from);
  const next = tabs[i + 1];
  if (!next) return null;
  return (
    <div className="flex justify-end border-t pt-4">
      <Button onClick={() => go(next.id)} className="h-11">
        Próxima etapa: {next.label} <ChevronRight />
      </Button>
    </div>
  );
}
