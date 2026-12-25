-- ect.cts: os modelos de brinquedo de CTS II, com dados fictícios.
-- Servem para ver um argumento dos textos funcionando, não para descrever um país, um sistema ou um orçamento de verdade.
local base = require "ect.base"
local cts = {}

---------------------------------------------------------------- desenvolvimento

-- quatro regiões inventadas: renda (R$ por mês), vida (anos), escola (% alfabetizada) e voz (liberdade política, de 0 a 10)
cts.regioes = {
  A = { renda = 4000, vida = 66, escola = 85, voz = 3 },
  B = { renda = 800, vida = 75, escola = 95, voz = 8 },
  C = { renda = 2000, vida = 71, escola = 90, voz = 5 },
  D = { renda = 300, vida = 58, escola = 60, voz = 6 },
}

local function entre0e1(x) return math.max(0, math.min(1, x)) end

--- Nota de uma região, de 0 a 1: a média das quatro dimensões, com os pesos que você escolher.
---@param regiao table renda, vida, escola e voz
---@param pesos table renda, vida, escola e voz
---@return number
---@exemplo cts.indice(cts.regioes.A, { renda = 1, vida = 1, escola = 1, voz = 1 })
function cts.indice(regiao, pesos)
  base.pede("cts.indice", regiao, "renda", "vida", "escola", "voz")
  local nota = {
    renda = entre0e1(math.log(regiao.renda / 100) / math.log(50)), -- em log: o primeiro real pesa mais que o milésimo
    vida = entre0e1((regiao.vida - 50) / 35),
    escola = entre0e1(regiao.escola / 100),
    voz = entre0e1(regiao.voz / 10),
  }
  local soma, total = 0, 0
  for dimensao, peso in pairs(pesos) do
    if not nota[dimensao] then base.erro("cts.indice: as dimensões são renda, vida, escola e voz") end
    soma, total = soma + peso * nota[dimensao], total + peso
  end
  return total > 0 and soma / total or 0
end

--- Quantas Terras de hoje seriam precisas se parte do resto do mundo consumisse como os ricos (o argumento de Lisboa).
---@param adocao number de 0 a 1: que parte do resto passa ao padrão dos ricos
---@param padrao number quantas vezes os ricos consomem mais
---@param ricos? number fração de ricos na população; sem isto, 0.2
---@return number
---@exemplo cts.planetas(1, 5)
function cts.planetas(adocao, padrao, ricos)
  ricos = ricos or 0.2
  local hoje = ricos * padrao + (1 - ricos)
  return (ricos * padrao + (1 - ricos) * (adocao * padrao + 1 - adocao)) / hoje
end

---------------------------------------------------------------- tecnologia social

--- Fatia da agenda de C&T que vai para a inclusão social.
---@param s number peso dos movimentos sociais, de 0 a 1
---@param x number parte da agenda da comunidade de pesquisa já conquistada, de 0 a 1
---@return number
---@exemplo cts.agenda(0.02, 0.3)
function cts.agenda(s, x)
  local comunidade = (1 - s) / 3 -- o resto se divide igual entre comunidade, governo e empresas
  return s + comunidade * x
end

--- Custo por unidade (mil reais) da geração g de uma tecnologia, produzindo q unidades por semana.
---@param g number de 1, a mais antiga, a 4, o estado da arte
---@param q number
---@return number
---@exemplo cts.custo(4, 5)
function cts.custo(g, q)
  base.numero("cts.custo", "a geração", g)
  base.numero("cts.custo", "a quantidade", q)
  return 10 * 4 ^ (g - 1) / q + 10 / 2 ^ (g - 1) -- cada geração custa 4× mais para instalar e gasta metade por unidade
end

---------------------------------------------------------------- modulação algorítmica

--- Erro do modelo para um grupo, conforme a fatia dele nos dados de treino.
---@param fatia number de 0 a 1
---@return number
---@exemplo cts.erroGrupo(0.1)
function cts.erroGrupo(fatia)
  return 0.01 + 0.35 * (1 - math.max(0, math.min(0.5, fatia)) / 0.5) ^ 2
end

--- Acurácia que se anuncia: a média na base de teste, com cada grupo pesando o tamanho dele lá.
---@param treino number fatia do grupo 2 no treino
---@param teste number fatia do grupo 2 no teste
---@return number
---@exemplo cts.acuracia(0.1, 0.1)
function cts.acuracia(treino, teste)
  return 1 - ((1 - teste) * cts.erroGrupo(1 - treino) + teste * cts.erroGrupo(treino))
end

--- Aprovação dos grupos A e B por um modelo que só vê o bairro.
---@param segregacao number 0: bairros misturados; 1: cada grupo no seu
---@param taxaX? number aprovação no bairro X
---@param taxaY? number aprovação no bairro Y
---@return number, number
---@exemplo cts.substituta(0.6)
function cts.substituta(segregacao, taxaX, taxaY)
  taxaX, taxaY = taxaX or 0.4, taxaY or 0.1
  local a, b = (1 + segregacao) / 2, (1 - segregacao) / 2 -- fração de cada grupo que mora no bairro X
  return a * taxaX + (1 - a) * taxaY, b * taxaX + (1 - b) * taxaY
end

--- Dois bairros com o MESMO crime. Patrulha vai para onde há mais registro, e registra o que vê.
--- Devolve a fração das patrulhas no bairro 1 em cada rodada, como pontos {rodada, fração}.
---@param comeco number fração dos registros no bairro 1 no começo
---@param k number 1 divide na proporção; mais que 1 concentra
---@param rodadas number
---@return table
---@exemplo cts.ciclo(0.55, 1.5, 30)
function cts.ciclo(comeco, k, rodadas)
  local r1, r2, t = 20 * comeco, 20 * (1 - comeco), {}
  for i = 0, rodadas do
    local p = r1 ^ k / (r1 ^ k + r2 ^ k)
    t[#t + 1] = { i, p }
    r1, r2 = r1 + 10 * p, r2 + 10 * (1 - p)
  end
  return t
end

return cts
