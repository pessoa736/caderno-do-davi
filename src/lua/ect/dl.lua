-- ect.dl: as peças de Deep Learning, pequenas o bastante para ler inteiras.
-- Vetor é lista de números, {0.2, -1}. Matriz é lista de linhas, { {1, 2}, {3, 4} }.
local base = require "ect.base"
local dl = {}

---------------------------------------------------------------- vetores e ativações

--- Produto escalar de dois vetores.
---@param a table
---@param b table
---@return number
---@exemplo dl.escalar({1, 2}, {3, 4})
function dl.escalar(a, b)
  if type(a) ~= "table" or type(b) ~= "table" or #a == 0 then base.erro("dl.escalar recebe duas listas de números, como {0.2, -1}") end
  if #a ~= #b then base.erro("dl.escalar: os vetores têm tamanhos diferentes, " .. #a .. " e " .. #b) end
  local s = 0
  for i = 1, #a do s = s + a[i] * b[i] end
  return s
end

--- Cosseno do ângulo entre dois vetores: 1 quando apontam para o mesmo lado, −1 quando são opostos.
---@param a table
---@param b table
---@return number
---@exemplo dl.cosseno({1, 0}, {1, 1})
function dl.cosseno(a, b)
  return dl.escalar(a, b) / math.sqrt(dl.escalar(a, a) * dl.escalar(b, b))
end

--- Degrau: 1 se z ≥ 0, senão 0. É a saída do perceptron.
---@param z number
---@return number
---@exemplo dl.degrau(-0.3)
function dl.degrau(z) return z >= 0 and 1 or 0 end

--- Sigmoide: espreme qualquer número entre 0 e 1.
---@param z number
---@return number
---@exemplo dl.sigmoide(0)
function dl.sigmoide(z) return 1 / (1 + math.exp(-z)) end

--- ReLU: deixa passar o positivo e zera o negativo.
---@param z number
---@return number
---@exemplo dl.relu(-2)
function dl.relu(z) return math.max(0, z) end

--- Tangente hiperbólica: entre −1 e 1.
---@param z number
---@return number
---@exemplo dl.tanh(1)
function dl.tanh(z)
  local e = math.exp(-2 * math.abs(z))
  return (z < 0 and -1 or 1) * (1 - e) / (1 + e)
end

--- Softmax: transforma uma lista de escores em probabilidades que somam 1.
---@param z table
---@param temperatura? number perto de 0 concentra; grande espalha
---@return table
---@exemplo dl.softmax({2, 1, 0.1})
function dl.softmax(z, temperatura)
  local T, maior = temperatura or 1, math.max(table.unpack(z))
  local p, soma = {}, 0
  for i, v in ipairs(z) do
    p[i] = math.exp((v - maior) / T) -- tirar o maior não muda o resultado, e evita número gigante
    soma = soma + p[i]
  end
  for i in ipairs(p) do p[i] = p[i] / soma end
  return p
end

--- Sorteio com semente: devolve uma função que dá um número entre 0 e 1 a cada chamada, sempre na mesma sequência.
---@param semente number
---@return function
---@exemplo dl.sorteio(7)
function dl.sorteio(semente)
  local a = semente & 0xffffffff
  return function() -- mulberry32: mistura os 32 bits do contador até parecerem ao acaso
    a = (a + 0x6d2b79f5) & 0xffffffff
    local t = (a ~ (a >> 15)) * (a | 1) & 0xffffffff
    t = t ~ (t + ((t ~ (t >> 7)) * (t | 61) & 0xffffffff)) & 0xffffffff
    t = t ~ (t >> 14)
    return (t & 0x7fffffff) / 4294967296 + (t < 0 and 0.5 or t > 0x7fffffff and 0.5 or 0)
  end
end

---------------------------------------------------------------- um neurônio e uma rede

--- Treina um perceptron com a regra de correção: errou, mexe nos pesos. Devolve pesos, viés e erros por época.
---@param dados table { { {x1, x2}, alvo }, … }, com alvo 0 ou 1
---@param op? table taxa e epocas
---@return table, number, table
---@exemplo dl.perceptron{ { {0, 0}, 0 }, { {0, 1}, 0 }, { {1, 0}, 0 }, { {1, 1}, 1 } }
function dl.perceptron(dados, op)
  op = op or {}
  local w, b, erros = {}, 0, {}
  for i = 1, #dados[1][1] do w[i] = 0 end
  for epoca = 1, op.epocas or 20 do
    erros[epoca] = 0
    for _, d in ipairs(dados) do
      local x, alvo = d[1], d[2]
      local erro = alvo - dl.degrau(dl.escalar(w, x) + b)
      if erro ~= 0 then
        erros[epoca] = erros[epoca] + 1
        for i = 1, #w do w[i] = w[i] + (op.taxa or 1) * erro * x[i] end
        b = b + (op.taxa or 1) * erro
      end
    end
    if erros[epoca] == 0 then break end
  end
  return w, b, erros
end

---@class RedeNeural
---@field prever function
---@field treinar function

--- Rede com uma camada escondida (tanh) e uma saída sigmoide. Devolve rede.prever(x) e rede.treinar(dados, op).
---@param entradas number
---@param escondidos number
---@param semente? number muda os pesos do começo
---@return RedeNeural
---@exemplo dl.rede(2, 4)
function dl.rede(entradas, escondidos, semente)
  local r = dl.sorteio(semente or 1)
  local W, B, v, c = {}, {}, {}, 0 -- pesos e vieses da camada escondida; pesos e viés da saída
  for j = 1, escondidos do
    W[j], B[j], v[j] = {}, 2 * r() - 1, 2 * r() - 1
    for i = 1, entradas do W[j][i] = 2 * (2 * r() - 1) end
  end
  local rede = {}

  -- para a frente: devolve a saída e o que cada neurônio escondido deu
  local function frente(x)
    local h, z = {}, c
    for j = 1, escondidos do
      h[j] = dl.tanh(dl.escalar(W[j], x) + B[j])
      z = z + v[j] * h[j]
    end
    return dl.sigmoide(z), h
  end
  function rede.prever(x) return (frente(x)) end

  -- descida do gradiente com todos os dados de uma vez; devolve a perda (entropia cruzada) de cada época, como pontos
  function rede.treinar(dados, op)
    op = op or {}
    local taxa, perdas = op.taxa or 1, {}
    for epoca = 1, op.epocas or 200 do
      local perda, dc, dv, dB, dW = 0, 0, {}, {}, {}
      for j = 1, escondidos do
        dv[j], dB[j], dW[j] = 0, 0, {}
        for i = 1, entradas do dW[j][i] = 0 end
      end
      for _, d in ipairs(dados) do
        local x, alvo = d[1], d[2]
        local y, h = frente(x)
        local certo = alvo == 1 and y or 1 - y
        perda = perda - math.log(math.max(certo, 1e-12)) / #dados
        -- para trás: com sigmoide e entropia cruzada, o erro na saída é só (y − alvo)
        local erro = (y - alvo) / #dados
        dc = dc + erro
        for j = 1, escondidos do
          local ej = erro * v[j] * (1 - h[j] ^ 2) -- a parte do erro que cabe ao neurônio j (derivada da tanh)
          dv[j], dB[j] = dv[j] + erro * h[j], dB[j] + ej
          for i = 1, entradas do dW[j][i] = dW[j][i] + ej * x[i] end
        end
      end
      c = c - taxa * dc
      for j = 1, escondidos do
        v[j], B[j] = v[j] - taxa * dv[j], B[j] - taxa * dB[j]
        for i = 1, entradas do W[j][i] = W[j][i] - taxa * dW[j][i] end
      end
      perdas[epoca] = { epoca, perda }
    end
    return perdas
  end
  return rede
end

--- Convolução 2D: passa o filtro pela imagem e devolve o mapa de características.
---@param imagem table matriz
---@param filtro table matriz
---@param op? table passo e borda (linhas de zeros em volta)
---@return table
---@exemplo dl.convolucao({ {0, 0, 1}, {0, 1, 1}, {1, 1, 1} }, { {-1, 1} })
function dl.convolucao(imagem, filtro, op)
  op = op or {}
  local passo, borda, saida = op.passo or 1, op.borda or 0, {}
  for i = 1 - borda, #imagem - #filtro + 1 + borda, passo do
    local linha = {}
    for j = 1 - borda, #imagem[1] - #filtro[1] + 1 + borda, passo do
      local s = 0
      for a = 1, #filtro do
        for b = 1, #filtro[1] do
          local l = imagem[i + a - 1]
          s = s + (l and l[j + b - 1] or 0) * filtro[a][b]
        end
      end
      linha[#linha + 1] = s
    end
    saida[#saida + 1] = linha
  end
  return saida
end

---------------------------------------------------------------- atenção

--- Atenção: cada consulta olha para todas as chaves. Devolve a matriz de pesos e as saídas.
---@param Q table uma consulta por linha
---@param K table uma chave por linha
---@param V? table um valor por linha; sem isto, os próprios K
---@param op? table escalar = false tira a divisão por √d; causal = true esconde o que vem depois
---@return table, table
---@exemplo dl.atencao({ {1, 0} }, { {1, 0}, {0, 1} })
function dl.atencao(Q, K, V, op)
  op, V = op or {}, V or K
  local raiz = op.escalar == false and 1 or math.sqrt(#Q[1])
  local pesos, saida = {}, {}
  for i, q in ipairs(Q) do
    local escores = {}
    for j, k in ipairs(K) do escores[j] = op.causal and j > i and -1e9 or dl.escalar(q, k) / raiz end
    pesos[i], saida[i] = dl.softmax(escores), {}
    for d = 1, #V[1] do
      local s = 0
      for j = 1, #V do s = s + pesos[i][j] * V[j][d] end
      saida[i][d] = s
    end
  end
  return pesos, saida
end

---------------------------------------------------------------- comparar e recompensar

--- IoU de dois retângulos { x0, y0, x1, y1 }: a parte em comum sobre a parte coberta por qualquer um dos dois.
---@param a table
---@param b table
---@return number
---@exemplo dl.iou({0, 0, 2, 2}, {1, 0, 3, 2})
function dl.iou(a, b)
  local largura = math.max(0, math.min(a[3], b[3]) - math.max(a[1], b[1]))
  local altura = math.max(0, math.min(a[4], b[4]) - math.max(a[2], b[2]))
  local comum = largura * altura
  return comum / ((a[3] - a[1]) * (a[4] - a[2]) + (b[3] - b[1]) * (b[4] - b[2]) - comum)
end

--- Vizinho mais próximo: a classe do exemplo que mais aponta para o lado de x, e o cosseno com ele.
---@param x table
---@param exemplos table { { {v1, v2}, "classe" }, … }
---@return string, number
---@exemplo dl.vizinho({1, 0.2}, { { {1, 0}, "gato" }, { {0, 1}, "cão" } })
function dl.vizinho(x, exemplos)
  local classe, melhor = nil, -math.huge
  for _, e in ipairs(exemplos) do
    local cos = dl.cosseno(x, e[1])
    if cos > melhor then classe, melhor = e[2], cos end
  end
  return classe, melhor
end

--- Retorno descontado: cada passo a mais vale gama vezes menos.
---@param recompensas table
---@param gama number
---@return number
---@exemplo dl.retorno({0, 0, 1}, 0.9)
function dl.retorno(recompensas, gama)
  local g = 0
  for t = #recompensas, 1, -1 do g = recompensas[t] + gama * g end
  return g
end

local PASSOS = { { -1, 0, "↑" }, { 0, 1, "→" }, { 1, 0, "↓" }, { 0, -1, "←" } }

--- Q-learning num labirinto desenhado com letras: i começo, + meta, - buraco, # parede, . livre.
--- Devolve o valor de cada casa, a seta que o agente seguiria em cada uma e o retorno de cada episódio, como pontos.
---@param mapa table lista de textos, um por linha
---@param op? table episodios, alfa, gama, explora, custo (de cada passo), semente
---@return table, table, table
---@exemplo dl.qlearning({ "...+", ".#.-", "....", "i..." })
function dl.qlearning(mapa, op)
  op = op or {}
  local alfa, gama, explora, custo = op.alfa or 0.5, op.gama or 0.9, op.explora or 0.2, op.custo or -0.04
  local r, Q, li, ci = dl.sorteio(op.semente or 1), {}, nil, nil
  for l, linha in ipairs(mapa) do
    Q[l] = {}
    for c = 1, #linha do
      Q[l][c] = { 0, 0, 0, 0 }
      if linha:sub(c, c) == "i" then li, ci = l, c end
    end
  end
  if not li then base.erro("dl.qlearning: o mapa precisa de um i, onde o agente começa") end
  local function casa(l, c) return mapa[l] and c >= 1 and mapa[l]:sub(c, c) or "" end
  local function melhor(q, sorteia)
    local maior, iguais = math.max(table.unpack(q)), {}
    for a = 1, 4 do
      if q[a] >= maior - 1e-12 then iguais[#iguais + 1] = a end
    end
    return iguais[sorteia and math.floor(r() * #iguais) + 1 or 1], maior
  end

  local retornos = {}
  for episodio = 1, op.episodios or 200 do
    local l, c, total, vale = li, ci, 0, 1
    for _ = 1, 100 do
      local a = r() < explora and math.floor(r() * 4) + 1 or melhor(Q[l][c], true)
      local l2, c2 = l + PASSOS[a][1], c + PASSOS[a][2]
      local onde = casa(l2, c2)
      if onde == "" or onde == "#" then l2, c2, onde = l, c, casa(l, c) end -- borda e parede: fica onde está
      local ganho = onde == "+" and 1 or onde == "-" and -1 or custo
      local fim = onde == "+" or onde == "-"
      local _, adiante = melhor(Q[l2][c2])
      Q[l][c][a] = Q[l][c][a] + alfa * (ganho + (fim and 0 or gama * adiante) - Q[l][c][a])
      total, vale, l, c = total + vale * ganho, vale * gama, l2, c2
      if fim then break end
    end
    retornos[episodio] = { episodio, total }
  end

  local valores, setas = {}, {}
  for l, linha in ipairs(mapa) do
    valores[l], setas[l] = {}, {}
    for c = 1, #linha do
      local qual, onde = nil, casa(l, c)
      qual, valores[l][c] = melhor(Q[l][c])
      setas[l][c] = onde == "+" and "+1" or onde == "-" and "−1" or onde == "#" and "■" or PASSOS[qual][3]
      if onde == "+" or onde == "-" then valores[l][c] = onde == "+" and 1 or -1 end
    end
  end
  return valores, setas, retornos
end

return dl
