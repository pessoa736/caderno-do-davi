import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeToggle } from "@/components/theme-toggle";
import { ReviewBadge } from "@/components/review-badge";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "Estudos ECT", template: "%s · Estudos ECT" },
  description: "Química Geral e Estática em nível superior: teoria curta, simulações, quizzes com repetição espaçada e problemas de programação.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Aplica o tema antes da pintura (evita flash). Padrão: preferência do sistema.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <nav className="mx-auto flex h-12 max-w-3xl items-center gap-1 px-3 text-sm">
            <Link href="/" className="mr-auto font-semibold tracking-tight">
              Estudos<span className="text-muted-foreground">ECT</span>
            </Link>
            <Link href="/revisao" className="relative rounded-md px-2 py-1.5 hover:bg-accent">
              Revisão
              <ReviewBadge />
            </Link>
            <Link href="/playground" className="rounded-md px-2 py-1.5 hover:bg-accent">
              Lua
            </Link>
            <ThemeToggle />
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-3 pb-24 pt-4 sm:px-4">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
