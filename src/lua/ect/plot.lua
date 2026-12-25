-- ect.plot: gráficos, tabelas e animação. Cada função só anota o que desenhar; quem desenha é a página.
local base = require "ect.base"
local plot = {}

local figura           -- o gráfico em que os desenhos caem
local quadro           -- dentro de plot.anima, eles caem no quadro da vez
local gasto = 0        -- quanto já foi para a tela: cada número conta 1, e cada desenho, 20
local LIMITE = 60000
local pecas = 0        -- gráficos e tabelas

local CORES = { tinta = true, vermelho = true, verde = true, ocre = true, azul = true, cinza = true }
local VEZ = { "vermelho", "azul", "ocre", "verde", "tinta" } -- a cor de quem não escolhe, na ordem em que aparece

--- Junta uma lista de números num texto só. O que não é finito vira um buraco na linha.
local function junta(lista)
  gasto = gasto + #lista + 20
  if gasto > LIMITE then base.erro("é coisa demais para desenhar: junte os pontos numa lista só, ou use menos") end
  local t = {}
  for i, v in ipairs(lista) do t[i] = (v == v and v < math.huge and v > -math.huge) and ("%.7g"):format(v) or "x" end
  return table.concat(t, ",")
end

local function mostra(peca)
  pecas = pecas + 1
  if pecas > 50 then base.erro("são gráficos e tabelas demais (o máximo é 50)") end
  __saida[#__saida + 1] = peca
end

local function abre()
  if not figura then
    figura = { eixos = {}, itens = {}, series = 0 }
    mostra{ figura = figura }
  end
  return figura
end

local function anota(quem, item, op, conta)
  op = op or {}
  local f = abre()
  if op.cor and not CORES[op.cor] then base.erro(quem .. ": as cores são tinta, vermelho, verde, ocre, azul e cinza") end
  if not op.cor and conta then f.series = f.series + 1 end
  item.cor = op.cor or (conta and VEZ[(f.series - 1) % #VEZ + 1]) or "tinta"
  item.nome = op.nome and tostring(op.nome)
  if op.x or op.y or op.titulo then plot.eixos{ x = op.x, y = op.y, titulo = op.titulo } end
  local destino = quadro or f.itens
  destino[#destino + 1] = item
end

local function coordenadas(quem, pontos)
  if type(pontos) ~= "table" then base.erro(quem .. " recebe uma lista de pontos: { {0, 0}, {1, 1} }") end
  local t = {}
  for _, p in ipairs(pontos) do
    local x, y = base.xy(quem, p)
    t[#t + 1], t[#t + 2] = x, y
  end
  return t
end

--- Liga os pontos com uma linha, na ordem da lista.
---@param pontos table lista de {x, y}
---@param op? table nome, cor, tracejada; x, y e titulo dão nome aos eixos e ao gráfico
---@exemplo plot.linha({ {0, 0}, {1, 1}, {2, 4} }, { nome = "x²" })
function plot.linha(pontos, op)
  anota("plot.linha", { t = "linha", p = junta(coordenadas("plot.linha", pontos)), tracejada = op and op.tracejada }, op, true)
end

--- Marca cada ponto com uma bolinha.
---@param pontos table lista de {x, y}
---@param op? table nome, cor, vazio, x, y, titulo
---@exemplo plot.pontos({ {1, 2}, {2, 3}, {3, 5} }, { nome = "medidas" })
function plot.pontos(pontos, op)
  anota("plot.pontos", { t = "pontos", p = junta(coordenadas("plot.pontos", pontos)), vazio = op and op.vazio }, op, true)
end

--- Desenha o gráfico de uma função entre a e b.
---@param f function recebe x e devolve y
---@param a number
---@param b number
---@param op? table nome, cor, tracejada, n (quantos pontos), x, y, titulo
---@exemplo plot.funcao(math.sin, 0, 2 * math.pi, { nome = "sen x" })
function plot.funcao(f, a, b, op)
  if type(f) ~= "function" then base.erro("plot.funcao: o primeiro valor é a função, sem parênteses: plot.funcao(math.sin, 0, 6)") end
  base.numero("plot.funcao", "a", a)
  base.numero("plot.funcao", "b", b)
  local n, t = op and op.n or 160, {}
  for i = 0, n do
    local x = a + (b - a) * i / n
    t[#t + 1], t[#t + 2] = x, f(x) or 0 / 0
  end
  anota("plot.funcao", { t = "linha", p = junta(t), tracejada = op and op.tracejada }, op, true)
end

--- Barras, uma por item da lista.
---@param lista table { {"nome", valor}, … } ou só { valor, … }
---@param op? table cor, x, y, titulo
---@exemplo plot.barras({ {"gato", 0.7}, {"cão", 0.2}, {"ave", 0.1} }, { y = "probabilidade" })
function plot.barras(lista, op)
  local v, nomes = {}, {}
  for i, b in ipairs(lista) do
    local nome, valor = i, b
    if type(b) == "table" then nome, valor = b[1], b[2] end
    v[i], nomes[i] = base.numero("plot.barras", "o valor da barra " .. i, valor), tostring(nome)
  end
  anota("plot.barras", { t = "barras", p = junta(v), nomes = nomes }, op, true)
end

--- Uma seta. Sai da origem, ou de op.de.
---@param v table {x, y}
---@param op? table de = {x, y}, nome, cor
---@exemplo plot.vetor({3, 2}, { nome = "F" })
function plot.vetor(v, op)
  local x, y = base.xy("plot.vetor", v)
  local x0, y0 = 0, 0
  if op and op.de then x0, y0 = base.xy("plot.vetor", op.de) end
  anota("plot.vetor", { t = "seta", p = junta({ x0, y0, x0 + x, y0 + y }) }, op, true)
end

--- Pinta por dentro o polígono que passa pelos pontos.
---@param pontos table lista de {x, y}
---@param op? table nome, cor, hachura, opaco (esconde o que está atrás), contorno = false
---@exemplo plot.area({ {0, 0}, {4, 0}, {4, 3} }, { cor = "ocre" })
function plot.area(pontos, op)
  local o = op or {}
  local item = { t = "area", p = junta(coordenadas("plot.area", pontos)), hachura = o.hachura, opaco = o.opaco }
  if o.contorno == false then item.liso = true end
  anota("plot.area", item, op, true)
end

--- Círculo de centro (x, y) e raio r.
---@param x number
---@param y number
---@param r number
---@param op? table cor, nome, cheio, tracejada
---@exemplo plot.circulo(0, 0, 2, { cheio = true })
function plot.circulo(x, y, r, op)
  local t = {}
  for i = 0, 72 do
    local a = 2 * math.pi * i / 72
    t[#t + 1], t[#t + 2] = x + r * math.cos(a), y + r * math.sin(a)
  end
  anota("plot.circulo", { t = op and op.cheio and "area" or "linha", p = junta(t), tracejada = op and op.tracejada }, op, true)
end

--- Escreve um texto no ponto (x, y) do gráfico.
---@param x number
---@param y number
---@param texto string
---@param op? table cor; caixa = true põe o texto dentro de uma caixinha
---@exemplo plot.texto(1, 2, "aqui")
function plot.texto(x, y, texto, op)
  base.numero("plot.texto", "x", x)
  base.numero("plot.texto", "y", y)
  anota("plot.texto", { t = "texto", p = junta({ x, y }), s = tostring(texto), caixa = op and op.caixa }, op)
end

--- Mapa de cores: quanto maior o valor, mais forte a cor; positivo é azul, negativo é vermelho.
---@param v table|function matriz { {1, 2}, {3, 4} }, com a primeira linha em cima, ou f(x, y)
---@param op? table numeros, linhas e colunas (nomes); com função: x0, x1, y0, y1, n
---@exemplo plot.mapa({ {1, 0}, {0, 1} }, { numeros = true })
function plot.mapa(v, op)
  op = op or {}
  local lista, l, c = {}, 0, 0
  local x0, x1, y0, y1 = op.x0 or 0, op.x1 or 1, op.y0 or 0, op.y1 or 1
  if type(v) == "function" then
    l, c = op.n or 24, op.n or 24
    for i = 1, l do
      for j = 1, c do lista[#lista + 1] = v(x0 + (j - 0.5) * (x1 - x0) / c, y1 - (i - 0.5) * (y1 - y0) / l) end
    end
  else
    l, c = #v, #v[1]
    x0, x1, y0, y1 = 0, c, 0, l
    for i = 1, l do
      for j = 1, c do lista[#lista + 1] = v[i][j] end
    end
  end
  if l * c > 4096 then base.erro("plot.mapa: no máximo 64 × 64 casas") end
  local item = { t = "mapa", p = junta(lista), l = l, c = c, onde = junta({ x0, y0, x1, y1 }), matriz = type(v) == "table" }
  item.numeros, item.linhas, item.colunas = op.numeros, op.linhas, op.colunas
  anota("plot.mapa", item, op)
end

--- Curvas de nível de f(x, y): onde a função vale sempre o mesmo.
---@param f function recebe x e y
---@param op table x0, x1, y0, y1; valores = {…} ou quantas
---@exemplo plot.niveis(function(x, y) return x^2 + y^2 end, { x0 = -2, x1 = 2, y0 = -2, y1 = 2 })
function plot.niveis(f, op)
  base.pede("plot.niveis", op, "x0", "x1", "y0", "y1")
  local n = op.n or 32
  local dx, dy = (op.x1 - op.x0) / n, (op.y1 - op.y0) / n
  local z, menor, maior = {}, math.huge, -math.huge
  for i = 0, n do
    z[i] = {}
    for j = 0, n do
      local v = f(op.x0 + i * dx, op.y0 + j * dy)
      z[i][j] = v
      if v == v then menor, maior = math.min(menor, v), math.max(maior, v) end
    end
  end
  local valores = op.valores
  if not valores then
    valores = {}
    local q = op.quantas or 9
    for k = 1, q do valores[k] = menor + (maior - menor) * k / (q + 1) end
  end
  for _, nivel in ipairs(valores) do
    local seg = {}
    -- cada quadradinho é cortado em dois triângulos; em cada um, a curva é um segmento
    local function triangulo(xa, ya, za, xb, yb, zb, xc, yc, zc)
      local p = {}
      local function lado(x1, y1, z1, x2, y2, z2)
        if (z1 < nivel) ~= (z2 < nivel) then
          local t = (nivel - z1) / (z2 - z1)
          p[#p + 1], p[#p + 2] = x1 + t * (x2 - x1), y1 + t * (y2 - y1)
        end
      end
      lado(xa, ya, za, xb, yb, zb)
      lado(xb, yb, zb, xc, yc, zc)
      lado(xc, yc, zc, xa, ya, za)
      if #p == 4 then
        for k = 1, 4 do seg[#seg + 1] = p[k] end
      end
    end
    for i = 0, n - 1 do
      local xa, xb = op.x0 + i * dx, op.x0 + (i + 1) * dx
      for j = 0, n - 1 do
        local ya, yb = op.y0 + j * dy, op.y0 + (j + 1) * dy
        local a, b, c, d = z[i][j], z[i + 1][j], z[i + 1][j + 1], z[i][j + 1]
        -- só olha de perto o quadradinho em que a curva passa
        if math.min(a, b, c, d) < nivel and math.max(a, b, c, d) >= nivel then
          triangulo(xa, ya, a, xb, ya, b, xb, yb, c)
          triangulo(xa, ya, a, xb, yb, c, xa, yb, d)
        end
      end
    end
    if #seg > 0 then
      local nome = op.nomes and ("%.3g"):format(nivel) or nil
      anota("plot.niveis", { t = "segmentos", p = junta(seg) }, { cor = op.cor or "cinza", nome = nome, x = op.x, y = op.y, titulo = op.titulo })
    end
  end
end

--- Nome e limites dos eixos do gráfico.
---@param op table x, y e titulo (textos); x0, x1, y0, y1 (limites); iguais (mesma escala nos dois), logx, logy, esconder
---@exemplo plot.eixos{ x = "tempo (s)", y = "posição (m)" }
function plot.eixos(op)
  if type(op) ~= "table" then base.erro("plot.eixos recebe os valores entre chaves: plot.eixos{ x = \"t (s)\" }") end
  local e = abre().eixos
  for k, v in pairs(op) do e[k] = v end
end

--- Começa outro gráfico, embaixo do que já existe.
---@param titulo? string
---@exemplo plot.nova("Segundo gráfico")
function plot.nova(titulo)
  figura = nil
  abre().eixos.titulo = titulo
end

--- Animação: chama a função uma vez para cada quadro, de 1 a n.
---@param n number quantos quadros, até 200
---@param desenha function recebe o número do quadro e desenha com plot
---@param op? table fps (quadros por segundo)
---@exemplo plot.anima(30, function(i) plot.pontos({ {i, i^2} }) end)
function plot.anima(n, desenha, op)
  base.numero("plot.anima", "n", n)
  if n > 200 then base.erro("plot.anima: no máximo 200 quadros") end
  local f = abre()
  f.quadros, f.fps = {}, op and op.fps or 12
  local antes = f.series -- as cores recomeçam iguais em cada quadro
  for i = 1, n do
    quadro = {}
    f.series = antes
    desenha(i)
    f.quadros[i] = quadro
  end
  quadro = nil
end

--- Tabela, com um cabeçalho e uma linha por item.
---@param cabecalho table { "x", "y" }
---@param linhas table { {1, 2}, {3, 4} }
---@exemplo plot.tabela({ "x", "x²" }, { {1, 1}, {2, 4}, {3, 9} })
function plot.tabela(cabecalho, linhas)
  local t = {}
  for i, l in ipairs(linhas) do
    t[i] = {}
    for j = 1, #cabecalho do
      local v = l[j]
      if type(v) == "number" and (v ~= v or v == math.huge or v == -math.huge) then v = v ~= v and "—" or v > 0 and "∞" or "−∞" end
      t[i][j] = v == nil and "" or type(v) == "number" and v or tostring(v)
    end
  end
  if #linhas > 500 then base.erro("plot.tabela: no máximo 500 linhas") end
  mostra{ tabela = { cabecalho = cabecalho, linhas = t } }
end

return plot
