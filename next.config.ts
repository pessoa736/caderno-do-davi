import path from "node:path";
import type { NextConfig } from "next";

const nodeStub = path.resolve(process.cwd(), "src/lib/node-stub.cjs");

// Termux/Android não tem binário nativo do Turbopack/SWC: scripts usam --webpack (SWC via WASM).
const nextConfig: NextConfig = {
  reactStrictMode: true,
  webpack(config, { isServer }) {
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
