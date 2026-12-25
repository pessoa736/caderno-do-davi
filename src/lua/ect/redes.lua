-- ect.redes: grafos e rotas de Redes II.
-- Um enlace é uma lista com as duas pontas e o custo: {"A", "B", 4}. Os enlaces valem nos dois sentidos.
local base = require "ect.base"
local plot = require "ect.plot"
local redes = {}

---------------------------------------------------------------- grafo

---@class Rede
---@field nos table
---@field enlaces table
---@field vizinhos table

--- Monta a rede a partir dos enlaces.
---@param enlaces table
---@return Rede
---@exemplo redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
function redes.grafo(enlaces)
  if type(enlaces) ~= "table" then base.erro('redes.grafo recebe uma lista de enlaces: { {"A", "B", 4} }') end
  local g = { nos = {}, enlaces = {}, vizinhos = {} }
  local function no(n)
    if not g.vizinhos[n] then
      g.vizinhos[n] = {}
      g.nos[#g.nos + 1] = n
    end
  end
  for i, e in ipairs(enlaces) do
    local a, b, custo = e[1], e[2], e[3] or 1
    if not a or not b then base.erro("redes.grafo: o enlace " .. i .. ' precisa das duas pontas, como {"A", "B", 4}') end
    no(a)
    no(b)
    g.vizinhos[a][b], g.vizinhos[b][a] = custo, custo
    g.enlaces[i] = { a, b, custo }
  end
  table.sort(g.nos)
  return g
end

local function rede(quem, g, n)
  if type(g) ~= "table" or not g.vizinhos then base.erro(quem .. ": o primeiro valor é a rede feita com redes.grafo") end
  if n and not g.vizinhos[n] then base.erro(quem .. ": não há roteador " .. tostring(n) .. " nesta rede") end
end

--- A mesma rede, sem o enlace entre a e b.
---@param g table
---@param a string
---@param b string
---@return Rede
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.derrubar(g, "A", "B")
function redes.derrubar(g, a, b)
  rede("redes.derrubar", g, a)
  local resto = {}
  for _, e in ipairs(g.enlaces) do
    if not (e[1] == a and e[2] == b or e[1] == b and e[2] == a) then resto[#resto + 1] = e end
  end
  return redes.grafo(resto)
end

---------------------------------------------------------------- caminhos

--- Dijkstra, o algoritmo do OSPF. Devolve a menor distância até cada nó, por onde se chega nele e a ordem em que foram fixados.
---@param g table
---@param origem string
---@return table, table, table
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.dijkstra(g, "A")
function redes.dijkstra(g, origem)
  rede("redes.dijkstra", g, origem)
  local dist, via, ordem, fixo = { [origem] = 0 }, { [origem] = false }, {}, {} -- na origem não se chega por ninguém
  while true do
    -- o mais perto entre os que ainda não foram fixados; no empate, a ordem alfabética
    local atual
    for _, n in ipairs(g.nos) do
      if dist[n] and not fixo[n] and (not atual or dist[n] < dist[atual]) then atual = n end
    end
    if not atual then return dist, via, ordem end
    fixo[atual], ordem[#ordem + 1] = true, atual
    for viz, custo in pairs(g.vizinhos[atual]) do
      local d = dist[atual] + custo
      if not fixo[viz] and (not dist[viz] or d < dist[viz]) then dist[viz], via[viz] = d, atual end
    end
  end
end

--- Bellman-Ford, a ideia do RIP: a cada rodada todos contam as distâncias aos vizinhos. Devolve as distâncias de cada rodada.
---@param g table
---@param origem string
---@return table
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.bellmanFord(g, "A")
function redes.bellmanFord(g, origem)
  rede("redes.bellmanFord", g, origem)
  local rodadas = { { [origem] = 0 } }
  while true do
    local antes, agora, mudou = rodadas[#rodadas], {}, false
    for _, n in ipairs(g.nos) do
      agora[n] = antes[n]
      for viz, custo in pairs(g.vizinhos[n]) do
        if antes[viz] and (not agora[n] or antes[viz] + custo < agora[n]) then agora[n], mudou = antes[viz] + custo, true end
      end
    end
    if not mudou then return rodadas end
    rodadas[#rodadas + 1] = agora
  end
end

--- O caminho da origem ao destino, como lista de nós. nil se não há caminho.
---@param via table o segundo valor que redes.dijkstra devolve
---@param destino string
---@return table
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@antes local _, via = redes.dijkstra(g, "A")
---@exemplo redes.caminho(via, "C")
function redes.caminho(via, destino)
  if type(via) ~= "table" then base.erro("redes.caminho: o primeiro valor é o via que redes.dijkstra devolve") end
  if via[destino] == nil then return nil end
  local c, n = { destino }, destino
  while via[n] do
    n = via[n]
    table.insert(c, 1, n)
  end
  return c
end

--- O caminho com menos saltos, que é o que o RIP escolhe: o custo não conta.
---@param g table
---@param origem string
---@param destino string
---@return table
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.menosSaltos(g, "A", "C")
function redes.menosSaltos(g, origem, destino)
  rede("redes.menosSaltos", g, origem)
  local um = {}
  for i, e in ipairs(g.enlaces) do um[i] = { e[1], e[2], 1 } end
  local _, via = redes.dijkstra(redes.grafo(um), origem)
  return redes.caminho(via, destino)
end

--- Custo de um caminho.
---@param g table
---@param caminho table
---@return number
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.custo(g, {"A", "B", "C"})
function redes.custo(g, caminho)
  rede("redes.custo", g)
  if type(caminho) ~= "table" then base.erro('redes.custo: o caminho é uma lista de nós, como {"A", "B", "C"}') end
  local soma = 0
  for i = 2, #caminho do
    local custo = g.vizinhos[caminho[i - 1]] and g.vizinhos[caminho[i - 1]][caminho[i]]
    if not custo then base.erro("redes.custo: não há enlace entre " .. tostring(caminho[i - 1]) .. " e " .. tostring(caminho[i])) end
    soma = soma + custo
  end
  return soma
end

--- Desenha a rede num círculo, com um caminho em destaque.
---@param g table
---@param caminho? table
---@param titulo? string
---@antes local g = redes.grafo{ {"A", "B", 4}, {"B", "C", 1}, {"A", "C", 7} }
---@exemplo redes.desenhar(g, {"A", "C"})
function redes.desenhar(g, caminho, titulo)
  rede("redes.desenhar", g)
  local pos, passa = {}, {}
  for i, n in ipairs(g.nos) do
    local a = math.pi / 2 - 2 * math.pi * (i - 1) / #g.nos
    pos[n] = { math.cos(a), math.sin(a) }
  end
  for i = 2, #(caminho or {}) do
    passa[caminho[i - 1] .. "|" .. caminho[i]], passa[caminho[i] .. "|" .. caminho[i - 1]] = true, true
  end
  plot.eixos{ titulo = titulo, iguais = true, esconder = true, x0 = -1.25, x1 = 1.25, y0 = -1.25, y1 = 1.25 }
  for _, e in ipairs(g.enlaces) do
    local a, b = pos[e[1]], pos[e[2]]
    plot.linha({ a, b }, { cor = passa[e[1] .. "|" .. e[2]] and "vermelho" or "cinza" })
  end
  for _, e in ipairs(g.enlaces) do
    local a, b = pos[e[1]], pos[e[2]]
    plot.texto(0.55 * a[1] + 0.45 * b[1], 0.55 * a[2] + 0.45 * b[2], e[3]) -- fora do meio, para não juntar nos cruzamentos
  end
  for _, n in ipairs(g.nos) do plot.texto(pos[n][1], pos[n][2], n, { caixa = true }) end
end

---------------------------------------------------------------- BGP e endereços

-- os critérios do BGP, na ordem; a menor nota passa
local CRITERIOS = {
  { "LOCAL_PREF maior", function(r) return -(r.localPref or 100) end },
  { "AS_PATH mais curto", function(r) return #r.asPath end },
  { "ORIGIN (i < e < ?)", function(r) return ({ i = 0, e = 1, ["?"] = 2 })[r.origem or "i"] end },
  { "MED menor", function(r) return r.med or 0 end },
  { "eBGP antes de iBGP", function(r) return r.ibgp and 1 or 0 end },
  { "métrica do IGP menor", function(r) return r.igp or 0 end },
}

--- Escolhe a melhor rota BGP. Devolve a rota, o critério que decidiu e quantas sobraram em cada um.
---@param rotas table cada uma com nome e asPath (lista de AS); localPref, origem, med, ibgp e igp são opcionais
---@return table, string, table
---@exemplo redes.bgp{ { nome = "via A", asPath = {65001, 65020} }, { nome = "via B", asPath = {65002} } }
function redes.bgp(rotas)
  local restam, etapas = rotas, {}
  for i, r in ipairs(rotas) do
    if type(r.asPath) ~= "table" then base.erro("redes.bgp: a rota " .. i .. " está sem asPath, a lista de AS por onde ela passa") end
  end
  for _, c in ipairs(CRITERIOS) do
    local nome, nota = c[1], c[2]
    local melhor = math.huge
    for _, r in ipairs(restam) do melhor = math.min(melhor, nota(r)) end
    local passam = {}
    for _, r in ipairs(restam) do
      if nota(r) == melhor then passam[#passam + 1] = r end
    end
    etapas[#etapas + 1] = { nome, #passam }
    if #passam == 1 and #restam > 1 then return passam[1], nome, etapas end
    restam = passam
  end
  return restam[1], "empate: vale o menor identificador de roteador", etapas
end

---@class Subrede
---@field rede string
---@field broadcast string
---@field mascara string
---@field hosts number

--- Endereço de rede, de broadcast, máscara e quantos hosts cabem numa sub-rede IPv4.
---@param cidr string
---@return Subrede
---@exemplo redes.subrede("192.168.10.37/26")
function redes.subrede(cidr)
  local a, b, c, d, bits = tostring(cidr):match("^(%d+)%.(%d+)%.(%d+)%.(%d+)/(%d+)$")
  bits = tonumber(bits)
  if not bits or bits > 32 then base.erro('redes.subrede recebe endereço e prefixo, como "192.168.10.37/26"') end
  -- octeto por octeto: quantos bits de rede há em cada um, e o que sobra é de host
  local r = { rede = {}, broadcast = {}, mascara = {} }
  for i, octeto in ipairs{ a, b, c, d } do
    octeto = tonumber(octeto)
    if octeto > 255 then base.erro("redes.subrede: " .. octeto .. " não cabe em um octeto") end
    local livres = 8 - math.max(0, math.min(8, bits - 8 * (i - 1)))
    local tamanho = 2 ^ livres -- de quantos em quantos as redes andam neste octeto
    r.mascara[i] = 256 - tamanho
    r.rede[i] = octeto // tamanho * tamanho
    r.broadcast[i] = r.rede[i] + tamanho - 1
  end
  for _, campo in ipairs{ "rede", "broadcast", "mascara" } do r[campo] = ("%d.%d.%d.%d"):format(table.unpack(r[campo])) end
  r.hosts = bits >= 31 and 2 ^ (32 - bits) or 2 ^ (32 - bits) - 2 -- fora o da rede e o de broadcast
  return r
end

return redes
