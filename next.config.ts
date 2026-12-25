import path from "node:path";
import type { NextConfig } from "next";

const nodeStub = path.resolve(process.cwd(), "src/lib/node-stub.cjs");
const isGithubPages = process.env.GITHUB_PAGES === "true";
const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const basePath = isGithubPages && repository && !repository.endsWith(".github.io") ? `/${repository}` : "";

// Termux/Android não tem binário nativo do Turbopack/SWC: scripts usam --webpack (SWC via WASM).
const nextConfig: NextConfig = {
  reactStrictMode: true,
  // prefixo do GitHub Pages para arquivos de public/ citados à mão, como o src dos vídeos
  // e o botão "Estudar sem internet", que só existe no site estático: a lista de arquivos sai do build dele
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SEM_INTERNET: isGithubPages ? "1" : "" },
  ...(isGithubPages
    ? {
        output: "export" as const,
        pageExtensions: ["tsx", "jsx"],
        images: { unoptimized: true },
        ...(basePath ? { basePath, assetPrefix: `${basePath}/` } : {}),
      }
    : {}),
  webpack(config, { isServer }) {
    // as bibliotecas do playground (src/lua/ect/*.lua) entram na página como texto: quem lê é a VM de Lua, e a pessoa
    config.module.rules.push({ test: /\.lua$/, type: "asset/source" });
    if (!isServer) {
      // fengari (Lua em JS) cita módulos de node em ramos que só rodam no node, mas no bundle do
      // navegador o `process` existe e esses ramos executam. Só dentro do fengari, aponta tudo para um stub.
      config.module.rules.push({
        include: /node_modules[\\/](fengari|tmp|readline-sync)[\\/]/,
        resolve: {
          alias: { fs: nodeStub, os: nodeStub, path: nodeStub, child_process: nodeStub, tmp: nodeStub, "readline-sync": nodeStub, crypto: nodeStub },
        },
      });
    }
    return config;
  },
};

export default nextConfig;
