// Stub dos módulos de node que o fengari cita em ramos "só com Node" (io, os, tmp, readline-sync).
// No bundle do navegador o Next define `process`, então o fengari entra nesses ramos e os `require`
// do topo executam: sem stub, o `tmp` quebra ao ler fs.constants.O_CREAT e o Worker morre mudo.
// O harness só usa math/string/table/pcall, então nada daqui é chamado de fato: qualquer
// função que o fengari chame no carregamento (ex.: readlineSync.setDefaultOptions) vira no-op.
const base = { constants: {}, platform: () => "browser", tmpdir: () => "/tmp", sep: "/" };
module.exports = new Proxy(base, {
  get: (t, k) => (k in t || typeof k !== "string" || k.startsWith("__") || k === "then" ? t[k] : () => undefined),
});
