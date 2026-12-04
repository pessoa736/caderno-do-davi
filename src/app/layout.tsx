import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeToggle } from "@/components/theme-toggle";
import { ReviewBadge } from "@/components/review-badge";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "Estudos ECT", template: "%s · Estudos ECT" },
  description:
    "As matérias do semestre da ECT/UFRN em nível superior: teoria curta, simulações, quizzes com repetição espaçada, exercícios e problemas em Lua.",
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
// O script é uma constante escrita aqui, sem nada vindo de usuário ou de conteúdo: não há risco de XSS.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

// Largura: no celular tudo ocupa a tela. Do notebook para cima a casca vai até `max-w-shell`
// e cada página escolhe a própria largura; texto corrido fica em `max-w-3xl`, cerca de 75 caracteres por linha.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <nav className="mx-auto flex h-12 max-w-shell items-center gap-1 px-3 text-sm sm:px-4 lg:px-6">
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
            <Link href="/sobre" className="rounded-md px-2 py-1.5 hover:bg-accent">
              Sobre
            </Link>
            <ThemeToggle />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-shell flex-1 px-3 pb-24 pt-4 sm:px-4 lg:px-6 lg:pt-8">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
