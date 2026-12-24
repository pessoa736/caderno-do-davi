declare module "fengari";
// Peças internas da VM que o teto de texto usa (src/lib/lua-harness.ts).
declare module "fengari/src/lobject.js" {
  export const TValue: { prototype: { vslen(): number } };
}
declare module "fengari/src/ldebug.js" {
  export const luaG_runerror: (L: unknown, msg: Uint8Array) => void;
}
