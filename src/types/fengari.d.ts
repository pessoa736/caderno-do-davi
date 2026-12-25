declare module "fengari";
// Peças internas da VM que os tetos de memória usam (src/lib/lua-harness.ts).
declare module "fengari/src/lstring.js" {
  export const TString: { prototype: object };
}
declare module "fengari/src/lapi.js" {
  const lapi: { lua_pushcfunction(L: unknown, f: unknown): void };
  export default lapi;
}
