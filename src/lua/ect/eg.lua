-- ect.eg: vistas, perspectivas e cortes de Expressão Gráfica.
-- Em toda peça, x é a largura, y é a profundidade (0 na frente) e z é a altura (0 na base).
local base = require "ect.base"
local plot = require "ect.plot"
local eg = {}

---------------------------------------------------------------- escala

--- Medida no papel de uma medida real, na escala dada.
---@param real number
---@param escala string "1:50" reduz, "2:1" amplia
---@return number
---@exemplo eg.papel(3000, "1:50")
function eg.papel(real, escala)
  base.numero("eg.papel", "a medida", real)
  local papel, peca = tostring(escala):match("^%s*([%d.]+)%s*:%s*([%d.]+)%s*$")
  if not papel then base.erro('eg.papel: a escala vem entre aspas, como "1:50"') end
  return real * papel / peca
end

---------------------------------------------------------------- perspectivas

--- Ponto (x, y, z) da peça no desenho isométrico: os três eixos saem com a medida real, a 30° da horizontal.
---@param x number
---@param y number
---@param z number
---@return table
---@exemplo eg.isometrica(60, 40, 30)
function eg.isometrica(x, y, z)
  return { math.sqrt(3) / 2 * (x - y), (x + y) / 2 + z }
end

--- O mesmo ponto na projeção isométrica de verdade, em que tudo encolhe para 0,816 da medida.
---@param x number
---@param y number
---@param z number
---@return table
---@exemplo eg.projecao(60, 40, 30)
function eg.projecao(x, y, z)
  local p, k = eg.isometrica(x, y, z), math.sqrt(2 / 3)
  return { k * p[1], k * p[2] }
end

--- Ponto na perspectiva cavaleira: a frente sai em verdadeira grandeza e a profundidade vai inclinada e reduzida.
---@param x number
---@param y number
---@param z number
---@param graus? number inclinação da profundidade; sem isto, 45
---@param fator? number redução da profundidade; sem isto, 0.5
---@return table
---@exemplo eg.cavaleira(60, 40, 30, 45, 0.5)
function eg.cavaleira(x, y, z, graus, fator)
  local a, k = (graus or 45) * math.pi / 180, fator or 0.5
  return { x + k * y * math.cos(a), z + k * y * math.sin(a) }
end

--- Desenha um bloco retangular na perspectiva dada, com as arestas de trás tracejadas.
---@param largura number
---@param profundidade number
---@param altura number
---@param perspectiva function eg.isometrica, eg.projecao, eg.cavaleira ou uma sua
---@param op? table cor, titulo
---@exemplo eg.bloco(60, 40, 30, eg.isometrica)
function eg.bloco(largura, profundidade, altura, perspectiva, op)
  if type(perspectiva) ~= "function" then base.erro("eg.bloco: o quarto valor é a perspectiva, como eg.isometrica") end
  local L, P, A = largura, profundidade, altura
  local function linha(pontos, tracejada)
    local t = {}
    for i, p in ipairs(pontos) do t[i] = perspectiva(p[1], p[2], p[3]) end
    plot.linha(t, { cor = op and op.cor or "tinta", tracejada = tracejada })
  end
  plot.eixos{ iguais = true, esconder = true, titulo = op and op.titulo }
  -- na cavaleira se vê o lado direito; na isométrica, o esquerdo. O canto escondido é o do fundo, no lado que não se vê.
  local direita = perspectiva(0, 1, 0)[1] > perspectiva(0, 0, 0)[1]
  local visto, oculto = direita and L or 0, direita and 0 or L
  linha{ { 0, 0, 0 }, { L, 0, 0 }, { L, 0, A }, { 0, 0, A }, { 0, 0, 0 } }                                   -- frente
  linha{ { 0, 0, A }, { 0, P, A }, { L, P, A }, { L, 0, A } }                                                 -- cima
  linha{ { visto, 0, 0 }, { visto, P, 0 }, { visto, P, A } }                                                  -- lado
  linha({ { visto, P, 0 }, { oculto, P, 0 }, { oculto, P, A } }, true)
  linha({ { oculto, P, 0 }, { oculto, 0, 0 } }, true)
end

---------------------------------------------------------------- vistas de uma peça de cubinhos

---@class Peca
---@field nx number
---@field ny number
---@field nz number
---@field cheio function

--- Peça de cubinhos, andar por andar, de baixo para cima. Em cada andar a primeira linha é a da frente, e # é cheio.
---@param andares table
---@return Peca
---@exemplo eg.peca{ { "###", "###" }, { "#..", "#.." } }
function eg.peca(andares)
  if type(andares) ~= "table" or type(andares[1]) ~= "table" then base.erro('eg.peca recebe andares, cada um uma lista de textos: { { "##", "##" } }') end
  local p = { nx = #andares[1][1], ny = #andares[1], nz = #andares }
  if p.nx * p.ny * p.nz > 400 then base.erro("eg.peca: no máximo 400 cubinhos") end
  function p.cheio(x, y, z)
    local linha = andares[z + 1] and andares[z + 1][y + 1]
    return x >= 0 and linha ~= nil and linha:sub(x + 1, x + 1) == "#"
  end
  return p
end

-- para cada vista: largura, altura, fundo e como ir de (u, t, fundo) até o cubinho
local function olhar(p, nome)
  if nome == "frontal" then return p.nx, p.nz, p.ny, function(u, t, f) return p.cheio(u, f, t) end end
  if nome == "superior" then return p.nx, p.ny, p.nz, function(u, t, f) return p.cheio(u, t, p.nz - 1 - f) end end
  if nome == "esquerda" then return p.ny, p.nz, p.nx, function(u, t, f) return p.cheio(f, p.ny - 1 - u, t) end end
  if nome == "direita" then return p.ny, p.nz, p.nx, function(u, t, f) return p.cheio(p.nx - 1 - f, u, t) end end
  base.erro('eg.vista: as vistas são "frontal", "superior", "esquerda" e "direita"')
end

-- entre duas colunas vizinhas de cubinhos: há aresta à vista, escondida ou nenhuma?
local function divisa(a, b, fundo)
  local fa, fb
  for f = fundo - 1, 0, -1 do
    if a(f) then fa = f end
    if b(f) then fb = f end
  end
  if fa ~= fb then return "visivel" end -- uma superfície está na frente da outra: há um degrau
  if not fa then return nil end
  for f = fa + 1, fundo do
    local q = { a(f - 1), b(f - 1), f < fundo and a(f), f < fundo and b(f) }
    local cheios = 0
    for i = 1, 4 do cheios = cheios + (q[i] and 1 or 0) end
    if cheios == 1 or cheios == 3 or (cheios == 2 and q[1] == q[4]) then return "oculta" end
  end
end

--- Linhas de uma vista, cada uma { x1, y1, x2, y2, oculta }, e a largura e a altura dela.
---@param p table peça feita com eg.peca
---@param nome string "frontal", "superior", "esquerda" ou "direita"
---@return table, number, number
---@antes local p = eg.peca{ { "###", "###" }, { "#..", "#.." } }
---@exemplo eg.vista(p, "frontal")
function eg.vista(p, nome)
  local w, h, fundo, em = olhar(p, nome)
  local linhas = {}
  local function coluna(u, t)
    return function(f) return u >= 0 and t >= 0 and u < w and t < h and em(u, t, f) end
  end
  -- anda pela divisa e junta os pedaços iguais numa linha só
  local function anda(n, tipo, faz)
    local i = 0
    while i < n do
      local t, j = tipo(i), i + 1
      while j < n and tipo(j) == t do j = j + 1 end
      if t then faz(i, j, t == "oculta") end
      i = j
    end
  end
  for u = 0, w do
    anda(h, function(t) return divisa(coluna(u - 1, t), coluna(u, t), fundo) end, function(a, b, o) linhas[#linhas + 1] = { u, a, u, b, o } end)
  end
  for t = 0, h do
    anda(w, function(u) return divisa(coluna(u, t - 1), coluna(u, t), fundo) end, function(a, b, o) linhas[#linhas + 1] = { a, t, b, t, o } end)
  end
  return linhas, w, h
end

--- Desenha as três vistas no lugar certo: no 1º diedro (ABNT) ou no 3º.
---@param p table peça feita com eg.peca
---@param diedro? number 1 ou 3; sem isto, 1
---@antes local p = eg.peca{ { "###", "###" }, { "#..", "#.." } }
---@exemplo eg.vistas(p, 1)
function eg.vistas(p, diedro)
  local primeiro = diedro ~= 3
  local folga = 2
  plot.eixos{ iguais = true, esconder = true, titulo = primeiro and "1º diedro" or "3º diedro" }
  local function poe(nome, dx, dy)
    local linhas, w, h = eg.vista(p, nome)
    for _, l in ipairs(linhas) do
      if l[5] then plot.linha({ { l[1] + dx, l[2] + dy }, { l[3] + dx, l[4] + dy } }, { cor = "tinta", tracejada = true }) end
    end
    for _, l in ipairs(linhas) do -- as cheias por último: onde coincidem, a visível ganha
      if not l[5] then plot.linha({ { l[1] + dx, l[2] + dy }, { l[3] + dx, l[4] + dy } }, { cor = "tinta" }) end
    end
    plot.texto(dx + w / 2, dy + h + 0.6, nome)
  end
  poe("frontal", 0, 0)
  -- no 1º diedro a vista vai para o lado oposto ao de quem olha: a de cima embaixo, e a da esquerda à direita
  poe("superior", 0, primeiro and -(p.ny + folga) or p.nz + folga)
  poe(primeiro and "esquerda" or "direita", p.nx + folga, 0)
end

--- Desenha a peça em perspectiva isométrica: a frente em verde, a esquerda em vermelho e o topo em ocre.
---@param p table peça feita com eg.peca
---@antes local p = eg.peca{ { "###", "###" }, { "#..", "#.." } }
---@exemplo eg.desenhar(p)
function eg.desenhar(p)
  plot.eixos{ iguais = true, esconder = true }
  local cubos = {}
  for x = 0, p.nx - 1 do
    for y = 0, p.ny - 1 do
      for z = 0, p.nz - 1 do
        if p.cheio(x, y, z) then cubos[#cubos + 1] = { x, y, z } end
      end
    end
  end
  table.sort(cubos, function(a, b) -- pinta de trás para a frente
    local fa, fb = a[1] + a[2] - a[3], b[1] + b[2] - b[3]
    if fa ~= fb then return fa > fb end
    return a[1] * 100 + a[2] * 10 + a[3] < b[1] * 100 + b[2] * 10 + b[3]
  end)
  -- cada face: a cor, para onde ela olha e os quatro cantos
  local faces = {
    { "verde", { 0, -1, 0 }, { { 0, 0, 0 }, { 1, 0, 0 }, { 1, 0, 1 }, { 0, 0, 1 } } },
    { "vermelho", { -1, 0, 0 }, { { 0, 0, 0 }, { 0, 1, 0 }, { 0, 1, 1 }, { 0, 0, 1 } } },
    { "ocre", { 0, 0, 1 }, { { 0, 0, 1 }, { 1, 0, 1 }, { 1, 1, 1 }, { 0, 1, 1 } } },
  }
  for _, c in ipairs(cubos) do
    local x, y, z = c[1], c[2], c[3]
    for _, face in ipairs(faces) do
      local cor, n, cantos = face[1], face[2], face[3]
      if not p.cheio(x + n[1], y + n[2], z + n[3]) then
        local t = {}
        for i, k in ipairs(cantos) do t[i] = eg.isometrica(x + k[1], y + k[2], z + k[3]) end
        plot.area(t, { cor = cor, opaco = true, contorno = false })
        for i = 1, 4 do
          -- o lado só é aresta se a face não continua no cubinho vizinho
          local a, b, v = cantos[i], cantos[i % 4 + 1], {}
          for k = 1, 3 do v[k] = a[k] + b[k] - cantos[1][k] - cantos[3][k] end
          local continua = p.cheio(x + v[1], y + v[2], z + v[3]) and not p.cheio(x + v[1] + n[1], y + v[2] + n[2], z + v[3] + n[3])
          if not continua then plot.linha({ t[i], t[i % 4 + 1] }, { cor = "tinta" }) end
        end
      end
    end
  end
end

---------------------------------------------------------------- cortes

--- Corta uma peça torneada pelo eixo e desenha a vista, com hachura no material. Devolve a área hachurada.
---@param trechos table da esquerda para a direita, cada um { comprimento, diâmetro externo, diâmetro do furo }
---@param op? table meio = true corta só a metade de cima; titulo
---@return number
---@exemplo eg.corte{ {20, 100, 30}, {35, 60, 30}, {15, 60, 40} }
function eg.corte(trechos, op)
  op = op or {}
  plot.eixos{ iguais = true, esconder = true, titulo = op.titulo }
  local n, x, area = #trechos, 0, 0
  local function traco(x1, y1, x2, y2) plot.linha({ { x1, y1 }, { x2, y2 } }, { cor = "tinta" }) end
  local function raios(i) -- raio de fora e do furo; antes do começo e depois do fim não há peça
    local t = trechos[i]
    return t and t[2] / 2 or 0, t and (t[3] or 0) / 2 or 0
  end
  for i = 1, n + 1 do
    local comprimento = i <= n and trechos[i][1] or 0
    local fora, furo = raios(i)
    local fora0, furo0 = raios(i - 1)
    for _, lado in ipairs{ 1, -1 } do
      local cortado = lado == 1 or not op.meio
      if i <= n and cortado then
        local a, b = lado * furo, lado * fora
        plot.area({ { x, a }, { x + comprimento, a }, { x + comprimento, b }, { x, b } }, { cor = "azul", hachura = true, contorno = false })
        area = area + comprimento * (fora - furo)
        if furo > 0 then traco(x, a, x + comprimento, a) end
      end
      if i <= n then traco(x, lado * fora, x + comprimento, lado * fora) end
      -- a linha em pé, onde o diâmetro muda
      local maior = math.max(fora, fora0)
      if i == 1 or i > n or (not cortado and fora ~= fora0) then
        traco(x, 0, x, lado * maior)
      elseif cortado then
        if fora ~= fora0 then traco(x, lado * math.min(fora, fora0), x, lado * maior) end
        if furo ~= furo0 then traco(x, 0, x, lado * math.max(furo, furo0)) end
      end
    end
    x = x + comprimento
  end
  plot.linha({ { -0.06 * x, 0 }, { 1.06 * x, 0 } }, { cor = "vermelho", tracejada = true }) -- linha de centro
  return area
end

return eg
