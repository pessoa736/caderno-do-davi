import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeToggle } from "@/components/theme-toggle";
import { ReviewBadge } from "@/components/review-badge";
import { SiteFooter } from "@/components/site-footer";
import { LivroToggle } from "@/components/livro/livro-toggle";
import { Rascunho } from "@/components/rascunho/rascunho";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";

// IBM Plex: a família de terminal e manual técnico das referências retrô. O next/font baixa os
// arquivos no build e serve do próprio site, então nenhuma fonte vem de outro serviço (Termos, seção 4).
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex-sans", display: "swap" });
const plexSerif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-plex-serif", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Caderno do Davi", template: "%s · Caderno do Davi" },
  description:
    "Caderno de estudo do Davi nas matérias que ele cursa na ECT/UFRN: teoria curta, simulações, quizzes com repetição espaçada e exercícios.",
  // instalar como aplicativo no celular; os endereços lá dentro são relativos ao arquivo
  manifest: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/manifest.webmanifest`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ece3d2" },
    { media: "(prefers-color-scheme: dark)", color: "#22211f" },
  ],
};

// Aplica o tema antes da pintura (evita flash). Padrão: preferência do sistema.
// O script é uma constante escrita aqui, sem nada vindo de usuário ou de conteúdo: não há risco de XSS.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

// Largura: no celular tudo ocupa a tela. Do notebook para cima a casca vai até `max-w-shell`
// e cada página escolhe a própria largura; texto corrido fica em `max-w-3xl`, cerca de 75 caracteres por linha.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${plexSans.variable} ${plexSerif.variable} ${plexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
          <nav className="mx-auto flex h-12 max-w-shell items-center gap-1 px-3 text-sm sm:px-4 lg:px-6">
            <Link href="/" className="mr-auto whitespace-nowrap font-semibold tracking-tight">
              {/* a barra inteira pede 391 px: em celular mais estreito que isso, o nome encurta e nada sai da tela */}
              Caderno<span className="text-muted-foreground max-[404px]:hidden"> do Davi</span>
            </Link>
            <Link href="/revisao" className="relative rounded-md px-1.5 py-1.5 hover:bg-accent sm:px-2">
              Revisão
              <ReviewBadge />
            </Link>
            <Link href="/grade" className="rounded-md px-1.5 py-1.5 hover:bg-accent sm:px-2">
              Grade
            </Link>
            <Link href="/lua" className="rounded-md px-1.5 py-1.5 hover:bg-accent sm:px-2">
              Lua
            </Link>
            <Link href="/sobre" className="rounded-md px-1.5 py-1.5 hover:bg-accent max-[339px]:hidden sm:px-2">
              Sobre
            </Link>
            <LivroToggle />
            <ThemeToggle />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-shell flex-1 px-3 pb-24 pt-4 sm:px-4 lg:px-6 lg:pt-8">{children}</main>
        <SiteFooter />
        <Rascunho />
      </body>
    </html>
  );
}
