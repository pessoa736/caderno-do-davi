// Um programa de partida por tópico, para o playground de Lua (/lua/playground). Cada um já roda e já mostra alguma coisa;
// o desafio pede para prever, mexer num número e rodar de novo. As bibliotecas vêm carregadas (src/lua/ect).
// `local T = 300 -- temperatura (K): 100 a 900, passo 50` vira um controle deslizante na página.
// O `npm test` roda todos: sem erro, com saída, sem aviso do editor e com linhas de até 60 letras.

export interface Exemplo {
  desafio: string;
  codigo: string;
}

/** matéria/tópico → programa */
export const exemplos: Record<string, Exemplo> = {
  // ------------------------------------------------------------ Química
  "quimica/estrutura-atomica": {
    desafio: "Mude o Z: em qual subnível entra o último elétron?",
    codigo: `local Z = 26 -- número atômico: 1 a 56
local barras, texto = {}, {}
for i, sub in ipairs(quimica.configuracao(Z)) do
  barras[i] = sub -- {"1s", 2}, {"2s", 2}, …
  texto[i] = sub[1] .. sub[2]
end
print(table.concat(texto, " "))
plot.barras(barras, { y = "elétrons" })

-- hidrogênio: o elétron cai para o nível 2 e sai luz
for n = 3, 6 do
  local nm = quimica.linhaHidrogenio(n, 2)
  print(("queda %d → 2: %.0f nm"):format(n, nm))
end
`,
  },
  "quimica/ligacoes-quimicas": {
    desafio: "Troque um dos pares de átomos. Antes de rodar: a ligação fica mais ou menos iônica?",
    codigo: `local pares = {
  { "H", "H" }, { "C", "H" }, { "O", "H" },
  { "H", "F" }, { "Na", "Cl" },
}
local linhas = {}
for i, p in ipairs(pares) do
  local dX, ionico, tipo = quimica.ligacao(p[1], p[2])
  local nome = p[1] .. "–" .. p[2]
  linhas[i] = { nome, dX, tipo }
  plot.pontos({ { dX, 100 * ionico } }, { nome = nome })
end
plot.eixos{ x = "ΔX", y = "caráter iônico (%)", x0 = 0 }
plot.tabela({ "ligação", "ΔX", "tipo" }, linhas)
`,
  },
  "quimica/orbital-molecular": {
    desafio: "Tire um elétron do O₂ (12 → 11) e um do N₂ (10 → 9). Em qual dos dois a ligação fica mais forte?",
    codigo: `local moleculas = {
  { "Li₂", 2 }, { "B₂", 6 }, { "C₂", 8 }, { "N₂", 10 },
  { "O₂", 12 }, { "F₂", 14 }, { "Ne₂", 16 },
}
local barras, linhas = {}, {}
for i, m in ipairs(moleculas) do
  local ordem, sozinhos = quimica.ordemDeLigacao(m[2])
  local atrai = sozinhos > 0 and "sim" or "não"
  barras[i] = { m[1], ordem }
  linhas[i] = { m[1], ordem, sozinhos, atrai }
end
plot.barras(barras, { y = "ordem de ligação" })
local colunas = { "", "ordem", "e⁻ sozinhos", "ímã atrai?" }
plot.tabela(colunas, linhas)
`,
  },
  "quimica/solidos-liquidos": {
    desafio: "O líquido ferve quando a curva dele chega na pressão do ar. Na montanha, com P menor, a água ferve mais quente ou mais fria?",
    codigo: `local P = 101 -- pressão do ar (kPa): 30 a 110
local lista = {
  { "água", quimica.liquidos.agua, "azul" },
  { "etanol", quimica.liquidos.etanol, "vermelho" },
}
for _, item in ipairs(lista) do
  local nome, liquido, cor = item[1], item[2], item[3]
  local function curva(C)
    return quimica.pressaoVapor(C + 273.15, liquido)
  end
  local C = quimica.ebulicao(P, liquido) - 273.15
  plot.funcao(curva, 20, 105, { nome = nome, cor = cor })
  plot.pontos({ { C, P } }, { cor = cor })
  print(("%s ferve a %.1f °C"):format(nome, C))
end
plot.linha({ { 20, P }, { 105, P } },
  { cor = "cinza", tracejada = true })
plot.eixos{ x = "T (°C)", y = "P de vapor (kPa)", y1 = 160 }
`,
  },
  "quimica/estequiometria": {
    desafio: "N₂ + 3 H₂ → 2 NH₃. A partir de quanto H₂ a curva para de subir? Mude o N₂ e confira.",
    codigo: `local N2 = 1 -- N2 no frasco (mol): 0.5 a 3, passo 0.5
local coef = { N2 = 1, H2 = 3 }
local M = quimica.massaMolar("NH3")
local pontos = {}
for i = 0, 50 do
  local H2 = i / 5
  local quem, vezes =
    quimica.limitante(coef, { N2 = N2, H2 = H2 })
  pontos[#pontos + 1] = { H2, 2 * vezes * M }
  if H2 == 6 then print("com 6 mol de H2 acaba o", quem) end
end
plot.linha(pontos, { x = "H₂ (mol)", y = "NH₃ (g)" })
plot.eixos{ y0 = 0, y1 = 115 }
`,
  },
  "quimica/gases-ideais": {
    desafio: "Preveja: com 600 K, a curva sobe ou desce? Quanto?",
    codigo: `local T = 300 -- temperatura (K): 100 a 900, passo 50
local pontos = {}
for V = 1, 20 do
  local P = quimica.pressao{ n = 1, T = T, V = V }
  pontos[#pontos + 1] = { V, P }
end
plot.linha(pontos, { x = "V (L)", y = "P (atm)" })
plot.eixos{ y0 = 0, y1 = 75 } -- eixo parado, para comparar
print("em 10 L:", quimica.pressao{ n = 1, T = T, V = 10 })
print("em 20 L:", quimica.pressao{ n = 1, T = T, V = 20 })
`,
  },
  "quimica/equilibrio-quimico": {
    desafio: "N₂ + 3 H₂ ⇌ 2 NH₃. Ponha mais N₂ no começo: sobra mais ou menos H₂ no equilíbrio?",
    codigo: `local N2 = 1 -- N2 no começo (mol/L): 0.5 a 4, passo 0.5
local K = 0.5
local coef = { N2 = -1, H2 = -3, NH3 = 2 } -- reagente: < 0
local antes = { N2 = N2, H2 = 3, NH3 = 0 }
local depois = quimica.equilibrio(coef, antes, K)

local function barras(c, nome)
  plot.barras({
    { "N₂", c.N2 }, { "H₂", c.H2 }, { "NH₃", c.NH3 },
  }, { nome = nome, y = "mol/L" })
end
barras(antes, "no começo")
barras(depois, "no equilíbrio")
print("Q no começo:", quimica.Q(coef, antes))
print("Q no equilíbrio:", quimica.Q(coef, depois))
`,
  },
  "quimica/equilibrio-acido-base": {
    desafio: "25 mL de ácido 0,1 mol/L, pingando NaOH 0,1 mol/L. Com um ácido mais fraco (pKa maior), o pH no fim sobe ou desce?",
    codigo: `local pKa = 4.7 -- pKa do ácido: 2 a 9, passo 0.1
local pH = quimica.titulacao{
  C = 0.1, V = 25, Ka = 10 ^ -pKa, Cb = 0.1,
}
local forte = quimica.titulacao{ C = 0.1, V = 25, Cb = 0.1 }

plot.eixos{ x = "NaOH (mL)", y = "pH", y0 = 0, y1 = 14 }
plot.funcao(forte, 0, 50, { nome = "forte", cor = "cinza" })
plot.funcao(pH, 0, 50, { nome = "fraco" })
plot.pontos({ { 12.5, pH(12.5) }, { 25, pH(25) } },
  { nome = "metade e fim", cor = "tinta" })
print(("pH na metade: %.2f, que é o pKa"):format(pH(12.5)))
print(("pH no fim: %.2f"):format(pH(25)))
`,
  },
  "quimica/eletroquimica-1": {
    desafio: "MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O. Troque os dois 5 do ferro por 4: o que deixa de bater?",
    codigo: `local function conta(lado)
  local t = { carga = 0 }
  for _, e in ipairs(lado) do
    local n, formula, carga = e[1], e[2], e[3]
    for atomo, k in pairs(quimica.atomos(formula)) do
      t[atomo] = (t[atomo] or 0) + n * k
    end
    t.carga = t.carga + n * carga
  end
  return t
end
local a = conta{ {1, "MnO4", -1}, {5, "Fe", 2}, {8, "H", 1}}
local d = conta{ {1, "Mn", 2}, {5, "Fe", 3}, {4, "H2O", 0}}
local linhas = {}
for i, q in ipairs{ "Mn", "O", "Fe", "H", "carga" } do
  local bate = a[q] == d[q] and "sim" or "NÃO"
  linhas[i] = { q, a[q], d[q], bate }
end
plot.tabela({ "", "antes", "depois", "bate?" }, linhas)
`,
  },
  "quimica/eletroquimica-2": {
    desafio: "A pilha gasta: Q cresce e a voltagem cai, até zerar em Q = K. Troque os metais (Mg, Al, Zn, Fe, Ni, Pb, Cu, Ag, Au): qual par tem o maior K?",
    codigo: `local E0, anodo, catodo, n = quimica.pilha("Zn", "Cu")
print("ânodo:", anodo, "cátodo:", catodo)
print("E0 (V):", E0)

local function E(logQ)
  return quimica.nernst{ E0 = E0, n = n, Q = 10 ^ logQ }
end
local logK = calculo.zero(E, 0, 300) -- a voltagem zera aqui
plot.funcao(E, 0, 1.2 * logK, { x = "log Q", y = "E (V)" })
plot.pontos({ { logK, 0 } }, { nome = "equilíbrio: Q = K" })
print(("K = 10^%.0f"):format(logK))
`,
  },

  // ------------------------------------------------------------ Estática
  "estatica/vetores-forca": {
    desafio: "As duas forças têm 100 N. Em que ângulo a resultante também fica com 100 N?",
    codigo: `local graus = 60 -- ângulo de F2 (°): 0 a 180, passo 5
local F1 = estatica.vetor(100, 0)
local F2 = estatica.polar(100, graus)
local R = F1 + F2

plot.eixos{ iguais = true, x = "x (N)", y = "y (N)" }
plot.eixos{ x0 = -110, x1 = 220, y0 = -20, y1 = 130 }
plot.vetor(F2, { de = F1, cor = "cinza" }) -- na ponta de F1
plot.vetor(F1, { nome = "F_1", cor = "azul" })
plot.vetor(F2, { nome = "F_2", cor = "verde" })
plot.vetor(R, { nome = "R", cor = "vermelho" })
print("R =", R)
print(("módulo: %.1f N"):format(estatica.modulo(R)))
print(("ângulo: %.1f°"):format(estatica.angulo(R)))
`,
  },
  "estatica/equilibrio-particula": {
    desafio: "Uma luminária pendurada em dois cabos iguais. Cabos mais deitados puxam mais ou menos?",
    codigo: `local W = 500 -- peso (N): 100 a 1000, passo 50
local graus = 30 -- ângulo com o teto (°): 5 a 85, passo 5

local pontos = {}
for g = 5, 85 do
  local T = estatica.cabos(W, g, g)
  pontos[#pontos + 1] = { g, T }
end
plot.linha(pontos, { x = "ângulo (°)", y = "tração (N)" })
local T = estatica.cabos(W, graus, graus)
plot.pontos({ { graus, T } }, { cor = "tinta" })
print(("a %d°, cada cabo puxa %.0f N"):format(graus, T))
`,
  },
  "estatica/momento": {
    desafio: "Força de 200 N na ponta de uma chave de 30 cm. Em que ângulo ela gira mais o parafuso? E em qual não gira nada?",
    codigo: `local graus = 60 -- ângulo da força (°): 0 a 180, passo 5
local F, L = 200, 0.30
local ponta = { L, 0 }

plot.eixos{ iguais = true, esconder = true }
plot.linha({ { 0, 0 }, ponta }, { cor = "cinza" })
plot.circulo(0, 0, 0.012, { cor = "tinta", cheio = true })
plot.vetor(estatica.polar(0.15, graus),
  { de = ponta, nome = "F" })

local function M(g)
  return estatica.momento(estatica.polar(F, g), ponta)
end
plot.nova()
plot.funcao(M, 0, 180, { x = "ângulo (°)", y = "M (N·m)" })
plot.pontos({ { graus, M(graus) } }, { cor = "tinta" })
print(("M = %.1f N·m"):format(M(graus)))
`,
  },
  "estatica/equilibrio-corpo-rigido": {
    desafio: "Arraste a carga P: em que lugar os dois apoios fazem a mesma força?",
    codigo: `local x = 4 -- lugar da carga P (m): 0 a 6, passo 0.5
local viga = estatica.viga{ L = 6, cargas = {
  { P = 18, x = x },          -- concentrada (kN)
  { w = 4, de = 3, ate = 6 }, -- distribuída (kN/m)
} }
print(("RA = %.1f kN"):format(viga.RA))
print(("RB = %.1f kN"):format(viga.RB))

plot.funcao(viga.V, 0, 6, { x = "x (m)", y = "V (kN)" })
plot.nova()
plot.funcao(viga.M, 0, 6, { x = "x (m)", y = "M (kN·m)" })
`,
  },
  "estatica/centroide": {
    desafio: "O furo anda para a direita. E o centroide, vai para que lado?",
    codigo: `local furo = 30 -- lugar do furo (cm): 6 a 34
local s = estatica.secao{
  { b = 40, h = 30, x = 20, y = 15 },
  { r = 5, x = furo, y = 15, furo = true }, -- desconta
}
plot.eixos{ iguais = true, x = "x (cm)", y = "y (cm)" }
plot.area({ {0, 0}, {40, 0}, {40, 30}, {0, 30} },
  { cor = "azul" })
plot.circulo(furo, 15, 5, { cor = "azul" })
plot.pontos({ { s.x, s.y } },
  { nome = "centroide", cor = "vermelho" })
print("área (cm²):", s.A)
print(("centroide em x = %.2f cm"):format(s.x))
`,
  },
  "estatica/centroide-integracao": {
    desafio: "A área embaixo da curva, cortada em faixas. O valor exato é x = 3: quantas faixas chegam a 2 casas certas?",
    codigo: `local n = 6 -- faixas: 2 a 40, passo 2
local function f(x) return x ^ 2 / 2 end

local dx = 4 / n -- largura de cada faixa
local A, Qx, Qy = 0, 0, 0
plot.funcao(f, 0, 4, { nome = "y = x²/2", cor = "azul" })
for i = 1, n do
  local a = (i - 1) * dx
  local b = a + dx
  local x = (a + b) / 2 -- meio da faixa
  local y = f(x)
  plot.area({ {a, 0}, {b, 0}, {b, y}, {a, y} },
    { cor = "ocre" })
  A = A + y * dx
  Qy = Qy + x * y * dx -- a faixa pesa pela distância
  Qx = Qx + y / 2 * y * dx
end
plot.pontos({ { Qy / A, Qx / A } },
  { nome = "centroide", cor = "vermelho" })
print(("com %d faixas, x = %.4f"):format(n, Qy / A))
`,
  },
  "estatica/momento-inercia": {
    desafio: "As quatro seções têm 36 cm². Antes de olhar o gráfico: qual resiste mais à flexão?",
    codigo: `local formas = {
  { "deitada", { { b = 12, h = 3, x = 0, y = 0 } } },
  { "quadrada", { { b = 6, h = 6, x = 0, y = 0 } } },
  { "em pé", { { b = 3, h = 12, x = 0, y = 0 } } },
  { "perfil I", {
    { b = 12, h = 1, x = 0, y = 6.5 }, -- mesa de cima
    { b = 1, h = 12, x = 0, y = 0 },   -- alma
    { b = 12, h = 1, x = 0, y = -6.5 },
  } },
}
local barras = {}
for i, f in ipairs(formas) do
  local s = estatica.secao(f[2])
  barras[i] = { f[1], s.Ix }
  print(f[1], "área", s.A)
end
plot.barras(barras, { y = "I_x (cm⁴)" })
`,
  },
  "estatica/produto-inercia": {
    desafio: "Uma cantoneira em L, girando os eixos. Quando I_uv zera, o que acontece com I_u e I_v?",
    codigo: `local L = estatica.secao{
  { b = 10, h = 2, x = 5, y = 1 },
  { b = 2, h = 8, x = 1, y = 6 },
}
local u, v, uv = {}, {}, {}
for g = 0, 180, 5 do
  local Iu, Iv, Iuv = estatica.girar(L, g)
  u[#u + 1] = { g, Iu }
  v[#v + 1] = { g, Iv }
  uv[#uv + 1] = { g, Iuv }
end
plot.linha(u, { nome = "I_u" })
plot.linha(v, { nome = "I_v" })
plot.linha(uv, { nome = "I_uv" })
plot.eixos{ x = "giro dos eixos (°)", y = "cm⁴" }
local maior, menor, graus = estatica.principais(L)
print(("maior: %.0f cm⁴, a %.0f°"):format(maior, graus))
print(("menor: %.0f cm⁴"):format(menor))
`,
  },

  // ------------------------------------------------------------ Cálculo II
  "calculo-2/derivadas-parciais": {
    desafio: "Congelar o y corta a superfície numa fatia, e f_x é a inclinação dela. Em que x0 a tangente fica deitada?",
    codigo: `local x0 = 2 -- ponto da fatia: -2 a 2, passo 0.25
local y0 = 1.5
local function f(x, y) return x ^ 2 * y - 3 * x + y ^ 2 end

local fx = calculo.parcial(f, "x", x0, y0)
local z0 = f(x0, y0)
local function fatia(x) return f(x, y0) end
local function reta(x) return z0 + fx * (x - x0) end
plot.funcao(fatia, -2.5, 2.5, { nome = "fatia y = 1,5" })
plot.funcao(reta, -2.5, 2.5,
  { nome = "tangente", tracejada = true })
plot.pontos({ { x0, z0 } }, { cor = "tinta" })
plot.eixos{ x = "x", y = "z", y0 = -4, y1 = 16 }
print("f_x =", fx)
print("f_y =", calculo.parcial(f, "y", x0, y0))
`,
  },
  "calculo-2/gradiente-e-plano-tangente": {
    desafio: "Gire a direção u. Em qual a função sobe mais rápido? E em qual ela fica parada?",
    codigo: `local graus = 0 -- direção de u (°): 0 a 360, passo 5
local function f(x, y) return x ^ 2 / 4 + y ^ 2 end
local x, y = 1, 1

plot.eixos{ iguais = true, x = "x", y = "y" }
plot.niveis(f, { x0 = -3, x1 = 3, y0 = -2, y1 = 3 })
local gx, gy = calculo.gradiente(f, x, y)
plot.vetor({ gx, gy },
  { de = { x, y }, nome = "∇f", cor = "vermelho" })
plot.vetor(estatica.polar(1, graus),
  { de = { x, y }, nome = "u", cor = "azul" })
print("subida em u:", calculo.direcional(f, x, y, graus))
print("módulo de ∇f:", estatica.modulo{ gx, gy })
print("direção de ∇f (°):", estatica.angulo{ gx, gy })
`,
  },
  "calculo-2/extremos-e-lagrange": {
    desafio: "O maior x·y andando só em cima do círculo. No máximo, como a curva de nível encosta no círculo?",
    codigo: `local r = 2 -- raio: 1 a 3, passo 0.5
local function f(x, y) return x * y end

local maior, onde = -math.huge, nil
for graus = 0, 180 do -- testa ponto por ponto
  local p = estatica.polar(r, graus)
  local z = f(p.x, p.y)
  if z > maior then maior, onde = z, p end
end
local janela = { x0 = -3.5, x1 = 3.5, y0 = -3.5, y1 = 3.5 }
janela.quantas = 8 -- curvas de nível
plot.eixos{ iguais = true, x = "x", y = "y" }
plot.niveis(f, janela)
janela.valores, janela.cor = { maior }, "vermelho"
plot.niveis(f, janela)
plot.circulo(0, 0, r, { cor = "azul", nome = "restrição" })
plot.pontos({ onde, -onde },
  { nome = "máximo", cor = "vermelho" })
print("máximo:", maior)
print("em", onde, "e em", -onde)
`,
  },
  "calculo-2/sequencias": {
    desafio: "A partir de que n a sequência entra na faixa e não sai mais? O que acontece com esse n quando a faixa encolhe?",
    codigo: `local eps = 0.1 -- meia faixa (ε): 0.02 a 0.5, passo 0.02
local function a(n) return 1 + (-1) ^ n / n end
local L, cima, baixo = 1, 1 + eps, 1 - eps

plot.area({
  {0, baixo}, {60, baixo}, {60, cima}, {0, cima},
}, { cor = "verde", contorno = false, nome = "faixa" })
plot.pontos(calculo.termos(a, 60), { x = "n", y = "a_n" })
local N = 0
for n = 1, 1000 do
  if math.abs(a(n) - L) >= eps then N = n end
end
print("o último termo fora da faixa é o de n =", N)
`,
  },
  "calculo-2/series-e-testes": {
    desafio: "A soma de 1/n^p para de crescer? Teste p abaixo e acima de 1.",
    codigo: `local p = 2 -- expoente p: 0.5 a 3, passo 0.1
local function soma(q)
  local function termo(n) return 1 / n ^ q end
  return calculo.somas(termo, 200)
end
local s = soma(p)
plot.linha(soma(1), { nome = "p = 1", cor = "cinza" })
plot.linha(s, { nome = "p = " .. p })
plot.eixos{ x = "termos", y = "S_n", y0 = 0, y1 = 10 }
print("soma de 100 termos:", s[100][2])
print("soma de 200 termos:", s[200][2])
`,
  },
  "calculo-2/series-de-potencia-e-taylor": {
    desafio: 'Até onde o polinômio acompanha o seno? Suba o grau. Depois troque "sen" por "inv" e math.sin por 1/(1 + x²).',
    codigo: `local grau = 5 -- grau do polinômio: 1 a 19, passo 2
local P, raio = calculo.taylor("sen", grau)

local cinza = { nome = "sen x", cor = "cinza" }
plot.funcao(math.sin, -10, 10, cinza)
plot.funcao(P, -10, 10, { nome = "P_" .. grau })
plot.eixos{ x = "x", y = "y", y0 = -2, y1 = 2 }
print("P(2) =", P(2))
print("sen 2 =", math.sin(2))
print("raio de convergência:", raio)
`,
  },

  // ------------------------------------------------------------ Redes II
  "redes-2/roteamento-interior": {
    desafio: "Mude o custo de A–B para 9: por onde o OSPF passa a mandar o tráfego? E o RIP?",
    codigo: `local rede = redes.grafo{
  { "A", "B", 1 }, { "B", "C", 2 }, { "C", "E", 3 },
  { "A", "D", 5 }, { "D", "E", 7 }, { "D", "C", 1 },
}
local dist, via, ordem = redes.dijkstra(rede, "A")
for i, no in ipairs(ordem) do -- na ordem em que são fixados
  local c = table.concat(redes.caminho(via, no), " → ")
  print(i, no, "custo " .. dist[no], c)
end
local ospf = redes.caminho(via, "E")
local rip = redes.menosSaltos(rede, "A", "E")
redes.desenhar(rede, ospf, "OSPF: menor custo de A a E")
plot.nova()
redes.desenhar(rede, rip, "RIP: menos saltos de A a E")
`,
  },
  "redes-2/roteamento-exterior": {
    desafio: "Três rotas para o mesmo prefixo. Dê localPref = 200 ao provedor 1: ele ganha, mesmo com o caminho mais comprido?",
    codigo: `local rotas = {
  { nome = "provedor 1", asPath = {65001, 65010, 65020} },
  { nome = "provedor 2", med = 10, asPath = {65002, 65020}},
  { nome = "provedor 3", med = 50, asPath = {65003, 65020}},
}
local melhor, criterio, etapas = redes.bgp(rotas)
print("escolhida:", melhor.nome)
print("quem decidiu:", criterio)
plot.tabela({ "critério", "rotas que passam" }, etapas)
`,
  },

  // ------------------------------------------------------------ CTS II
  "cts-2/desenvolvimento": {
    desafio: 'Quem é "mais desenvolvida"? Mude os pesos e veja a ordem trocar. As regiões são inventadas.',
    codigo: `local renda = 1 -- peso da renda: 0 a 5
local vida = 1 -- peso da expectativa de vida: 0 a 5
local escola = 1 -- peso da alfabetização: 0 a 5
local voz = 1 -- peso da liberdade política: 0 a 5
local pesos = {
  renda = renda, vida = vida, escola = escola, voz = voz,
}
local barras = {}
for nome, regiao in pairs(cts.regioes) do
  local nota = cts.indice(regiao, pesos)
  local rotulo = nome .. " (R$ " .. regiao.renda .. ")"
  barras[#barras + 1] = { rotulo, nota }
end
table.sort(barras, function(a, b) return a[2] > b[2] end)
plot.barras(barras, { y = "nota, de 0 a 1" })
`,
  },
  "cts-2/tecnologia-social": {
    desafio: "Quem produz pouco compra qual geração de tecnologia? Os custos são inventados: a mais nova é a mais cara de instalar.",
    codigo: `local q = 5 -- unidades por semana: 1 a 60
local melhor, menor = nil, math.huge
for g = 1, 4 do
  plot.funcao(function(x) return cts.custo(g, x) end, 1, 60,
    { nome = "geração " .. g })
  local c = cts.custo(g, q)
  if c < menor then melhor, menor = g, c end
end
plot.linha({ { q, 0 }, { q, 40 } },
  { cor = "cinza", tracejada = true })
plot.eixos{ x = "unidades por semana", y0 = 0, y1 = 40 }
plot.eixos{ y = "custo por unidade (mil R$)" }
print("sai mais barata a geração", melhor)
print("cada unidade custa (mil R$)", menor)
`,
  },
  "cts-2/modulacao-algoritmica": {
    desafio: "O modelo treinou com poucos dados do grupo 2. A acurácia anunciada mostra isso? É um modelo de brinquedo.",
    codigo: `local fatia = 0.1 -- grupo 2 no treino: 0 a 0.5, passo 0.05
local e1 = 100 * cts.erroGrupo(1 - fatia)
local e2 = 100 * cts.erroGrupo(fatia)
plot.barras({ { "grupo 1", e1 }, { "grupo 2", e2 } },
  { y = "erro (%)" })
plot.eixos{ y1 = 40 }
local media = 100 * cts.acuracia(fatia, fatia)
print(("acurácia anunciada: %.1f%%"):format(media))

-- dois bairros com o mesmo crime: a patrulha vai atrás do
-- registro, e registra onde está
plot.nova("Fração das patrulhas no bairro 1")
plot.linha(cts.ciclo(0.55, 1.5, 40), { x = "rodada" })
plot.eixos{ y0 = 0, y1 = 1 }
`,
  },

  // ------------------------------------------------------------ Deep Learning
  "deep-learning/perceptron-e-mlp": {
    desafio: "O XOR com uma camada escondida. Com 1 neurônio só, a rede ainda separa os dois grupos?",
    codigo: `local escondidos = 4 -- neurônios escondidos: 1 a 6
local dados = {
  { {0, 0}, 0 }, { {0, 1}, 1 },
  { {1, 0}, 1 }, { {1, 1}, 0 },
}
local rede = dl.rede(2, escondidos, 3)
local op = { epocas = 300, taxa = 2 }
local perdas = rede.treinar(dados, op)

local function cor(x, y) -- de −1 (responde 0) a 1
  return 2 * rede.prever{ x, y } - 1
end
local janela = { x0 = -0.5, x1 = 1.5, y0 = -0.5, y1 = 1.5 }
plot.eixos{ iguais = true, titulo = "Azul: ela responde 1" }
plot.mapa(cor, janela)
for _, d in ipairs(dados) do
  plot.texto(d[1][1], d[1][2], d[2], { caixa = true })
end
plot.nova()
plot.linha(perdas, { x = "época", y = "perda" })
print("perda no fim:", perdas[#perdas][2])
`,
  },
  "deep-learning/ativacao-perda-backprop": {
    desafio: "Descida do gradiente num peso só, saindo de w = −4. Com taxa pequena, por que o começo é tão lento?",
    codigo: `local taxa = 4 -- taxa de aprendizado: 1 a 30
local function perda(w)
  return (dl.sigmoide(w) - 1) ^ 2 / 2 -- o alvo é 1
end
local passos, w = {}, -4
for i = 1, 60 do
  passos[i] = { w, perda(w) }
  w = w - taxa * calculo.derivada(perda, w)
end
plot.funcao(perda, -6, 6, { cor = "cinza" })
plot.eixos{ x = "w", y = "perda" }
plot.anima(60, function(i)
  plot.pontos({ passos[i] }, { cor = "vermelho" })
end)
print("w depois de 60 passos:", w)
`,
  },
  "deep-learning/aprendizado-por-reforco": {
    desafio: "+ é a meta, − o buraco, # uma parede e i o começo. Sem explorar (0), o agente ainda acha o caminho?",
    codigo: `local explora = 0.2 -- exploração: 0 a 0.9, passo 0.1
local mapa = {
  "...+",
  ".#.-",
  "....",
  "i...",
}
local op = { episodios = 300, explora = explora }
local valores, setas, retornos = dl.qlearning(mapa, op)

plot.mapa(valores, { titulo = "Valor e escolha por casa" })
for l, linha in ipairs(setas) do
  for c, s in ipairs(linha) do
    plot.texto(c - 0.5, #mapa - l + 0.5, s)
  end
end
plot.nova()
plot.linha(retornos, { x = "episódio", y = "retorno" })
`,
  },
  "deep-learning/modelos-pre-treinados": {
    desafio: "Um exemplo rotulado por classe: o vetor novo vai para o que aponta mais para o lado dele. Em que ângulo ele muda de classe?",
    codigo: `local graus = 40 -- direção do novo (°): 0 a 180, passo 5
local exemplos = {
  { { 0.95, 0.30 }, "gato" },
  { { 0.35, 0.94 }, "cão" },
  { { -0.90, 0.44 }, "carro" },
}
local v = estatica.polar(1, graus)
local novo = { v.x, v.y }
plot.eixos{ iguais = true, x0 = -1.3, x1 = 1.3, y0 = -0.1 }
for _, e in ipairs(exemplos) do
  plot.vetor(e[1], { nome = e[2], cor = "azul" })
  local cos = dl.cosseno(novo, e[1])
  print(e[2], ("cosseno %.2f"):format(cos))
end
plot.vetor(novo, { nome = "novo", cor = "vermelho" })
print("escolha:", (dl.vizinho(novo, exemplos)))
`,
  },
  "deep-learning/transformer-e-atencao": {
    desafio: "Cada linha é um token olhando para os outros. Troque false por true: o que some acima da diagonal?",
    codigo: `local op = { causal = false }
local tokens = { "o", "gato", "subiu", "no", "telhado" }
local vetores = {
  { 0.2, 0.1, 0.9 }, { 1.8, 0.3, 0.1 }, { 0.9, 1.6, 0.2 },
  { 0.1, 0.4, 1.0 }, { 0.7, 1.9, 0.3 },
}
local pesos = dl.atencao(vetores, vetores, vetores, op)
plot.mapa(pesos, {
  linhas = tokens, colunas = tokens, numeros = true,
})
local soma = 0
for _, p in ipairs(pesos[2]) do soma = soma + p end
print("os pesos de uma linha somam", soma)
`,
  },
  "deep-learning/vlms": {
    desafio: "O CLIP compara a imagem com cada frase, e a softmax escolhe. Temperatura maior deixa mais ou menos certeza?",
    codigo: `local T = 0.07 -- temperatura: 0.01 a 1, passo 0.01
local imagem = { 0.8, 0.5, 0.1 }
local frases = {
  { "uma foto de um gato", { 0.9, 0.4, 0.0 } },
  { "uma foto de um cão", { 0.6, 0.7, 0.2 } },
  { "uma foto de um carro", { 0.1, 0.2, 0.9 } },
}
local cos, barras = {}, {}
for i, f in ipairs(frases) do
  cos[i] = dl.cosseno(imagem, f[2])
  print(f[1], ("cosseno %.3f"):format(cos[i]))
end
for i, p in ipairs(dl.softmax(cos, T)) do
  barras[i] = { frases[i][1], p }
end
plot.barras(barras, { y = "probabilidade" })
`,
  },

  // ------------------------------------------------------------ Expressão Gráfica
  "expressao-grafica/vistas-ortograficas": {
    desafio: "Cada texto é uma fileira de cubinhos, e a primeira é a da frente. Troque um # por um ponto: qual vista muda?",
    codigo: `local peca = eg.peca{
  { "####", "####", "####" }, -- andar de baixo
  { "##..", "##..", "##.." },
  { "##..", "....", "...." }, -- andar de cima
}
eg.desenhar(peca)
plot.nova()
eg.vistas(peca, 1) -- 1º diedro, o da ABNT; troque por 3
`,
  },
  "expressao-grafica/perspectivas": {
    desafio: "O mesmo bloco de 60 × 40 × 30 mm em duas perspectivas. Em qual delas a face da frente sai sem deformar?",
    codigo: `local graus = 45 -- ângulo da cavaleira: 30 a 60, passo 15
local fator = 0.5 -- redução dela: 0.5 a 1, passo 0.1
local function cavaleira(x, y, z)
  return eg.cavaleira(x, y, z, graus, fator)
end
local iso = eg.isometrica
eg.bloco(60, 40, 30, iso, { titulo = "Isométrica" })
plot.nova()
eg.bloco(60, 40, 30, cavaleira, { titulo = "Cavaleira" })
print("os 40 mm de profundidade viram, no papel:")
print("na isométrica:", 40, "mm")
print("na cavaleira:", 40 * fator, "mm")
`,
  },
  "expressao-grafica/cortes-e-secoes": {
    desafio: "Aumente um dos furos: a área hachurada cresce ou diminui?",
    codigo: `local bucha = { -- comprimento, diâmetro de fora e do furo
  { 20, 100, 30 },
  { 35, 60, 30 },
  { 15, 60, 40 },
}
local area = eg.corte(bucha, { titulo = "Corte total" })
plot.nova()
eg.corte(bucha, { titulo = "Meio corte", meio = true })
print("hachurado no corte total (mm²):", area)
`,
  },
};
