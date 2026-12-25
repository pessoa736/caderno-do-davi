-- ect.calculo: derivadas, integrais, sequências e séries, tudo por conta numérica.
-- Uma função entra sem parênteses: calculo.derivada(math.sin, 0). Ou escrita na hora: function(x) return x^2 end.
local base = require "ect.base"
local calculo = {}

local function funcao(quem, f)
  if type(f) ~= "function" then base.erro(quem .. ": o primeiro valor é a função, sem parênteses depois do nome") end
end

---------------------------------------------------------------- uma variável

--- Derivada de f em x.
---@param f function
---@param x number
---@return number
---@exemplo calculo.derivada(math.sin, 0)
function calculo.derivada(f, x)
  funcao("calculo.derivada", f)
  base.numero("calculo.derivada", "x", x)
  local h = 1e-4 * math.max(1, math.abs(x))
  local d, a = f(x + h), f(x - h) -- um pouco depois e um pouco antes
  local inclinacao = (8 * (d - a) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h)
  -- menor que o erro de arredondamento da própria conta: é zero
  return math.abs(inclinacao) < 1e-11 * (math.abs(d) + math.abs(a)) and 0 or inclinacao
end

--- Integral de f entre a e b (regra de Simpson).
---@param f function
---@param a number
---@param b number
---@return number
---@exemplo calculo.integral(function(x) return x^2 end, 0, 3)
function calculo.integral(f, a, b)
  funcao("calculo.integral", f)
  base.numero("calculo.integral", "a", a)
  base.numero("calculo.integral", "b", b)
  local n = 400
  local h, s = (b - a) / n, f(a) + f(b)
  for i = 1, n - 1 do s = s + (i % 2 == 1 and 4 or 2) * f(a + i * h) end
  return s * h / 3
end

--- Onde f vale zero, entre a e b. Precisa mudar de sinal no caminho.
---@param f function
---@param a number
---@param b number
---@return number
---@exemplo calculo.zero(function(x) return x^2 - 2 end, 0, 2)
function calculo.zero(f, a, b)
  funcao("calculo.zero", f)
  if f(a) * f(b) > 0 then base.erro("calculo.zero: f tem o mesmo sinal em a e em b") end
  return base.raiz(f, a, b)
end

---------------------------------------------------------------- duas variáveis

--- Derivada parcial de f(x, y) no ponto, em relação a "x" ou a "y".
---@param f function
---@param variavel string
---@param x number
---@param y number
---@return number
---@exemplo calculo.parcial(function(x, y) return x^2 * y end, "x", 1, 2)
function calculo.parcial(f, variavel, x, y)
  funcao("calculo.parcial", f)
  if variavel == "x" then return calculo.derivada(function(t) return f(t, y) end, x) end
  if variavel == "y" then return calculo.derivada(function(t) return f(x, t) end, y) end
  base.erro('calculo.parcial: diga em relação a "x" ou a "y"')
end

--- Gradiente de f no ponto: devolve fx e fy.
---@param f function
---@param x number
---@param y number
---@return number, number
---@exemplo calculo.gradiente(function(x, y) return x^2 + y^2 end, 1, 2)
function calculo.gradiente(f, x, y)
  funcao("calculo.gradiente", f)
  return calculo.parcial(f, "x", x, y), calculo.parcial(f, "y", x, y)
end

--- Derivada direcional: a inclinação de f no ponto, andando na direção do ângulo dado.
---@param f function
---@param x number
---@param y number
---@param graus number
---@return number
---@exemplo calculo.direcional(function(x, y) return x * y end, 1, 2, 45)
function calculo.direcional(f, x, y, graus)
  local fx, fy = calculo.gradiente(f, x, y)
  local a = base.numero("calculo.direcional", "o ângulo", graus) * math.pi / 180
  return fx * math.cos(a) + fy * math.sin(a)
end

--- Plano tangente a z = f(x, y) no ponto (a, b). Devolve a função L(x, y).
---@param f function
---@param a number
---@param b number
---@return function
---@exemplo calculo.planoTangente(function(x, y) return x^2 + y^2 end, 1, 1)
function calculo.planoTangente(f, a, b)
  local fx, fy = calculo.gradiente(f, a, b)
  local z = f(a, b)
  return function(x, y) return z + fx * (x - a) + fy * (y - b) end
end

--- Teste da segunda derivada num ponto crítico: devolve "mínimo", "máximo", "sela" ou "inconclusivo", e o D.
---@param f function
---@param x number
---@param y number
---@return string, number
---@exemplo calculo.critico(function(x, y) return x^2 - y^2 end, 0, 0)
function calculo.critico(f, x, y)
  funcao("calculo.critico", f)
  local h, z = 1e-3, f(x, y)
  local fxx = (f(x + h, y) - 2 * z + f(x - h, y)) / h ^ 2
  local fyy = (f(x, y + h) - 2 * z + f(x, y - h)) / h ^ 2
  local fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ^ 2)
  local D = fxx * fyy - fxy ^ 2
  if math.abs(D) < 1e-6 * (1 + math.abs(fxx * fyy)) then return "inconclusivo", D end
  return D < 0 and "sela" or fxx > 0 and "mínimo" or "máximo", D
end

---------------------------------------------------------------- sequências e séries

--- Os n primeiros termos de uma sequência, como pontos {n, a(n)}.
---@param a function recebe n
---@param n number
---@return table
---@exemplo calculo.termos(function(n) return 1 / n end, 20)
function calculo.termos(a, n)
  funcao("calculo.termos", a)
  local t = {}
  for k = 1, base.numero("calculo.termos", "n", n) do t[k] = { k, a(k) } end
  return t
end

--- Os n primeiros termos da recorrência que começa em a1 e segue com g, como pontos {n, a(n)}.
---@param g function o próximo termo a partir do atual
---@param a1 number
---@param n number
---@return table
---@exemplo calculo.recorrencia(function(a) return math.sqrt(2 + a) end, 0, 10)
function calculo.recorrencia(g, a1, n)
  funcao("calculo.recorrencia", g)
  local t, a = {}, a1
  for k = 1, base.numero("calculo.recorrencia", "n", n) do
    t[k] = { k, a }
    a = g(a)
  end
  return t
end

--- Somas parciais de uma série, como pontos {n, Sn}: S1 é o primeiro termo.
---@param termo function recebe n, a partir de 1
---@param n number
---@return table
---@exemplo calculo.somas(function(n) return 1 / n^2 end, 50)
function calculo.somas(termo, n)
  funcao("calculo.somas", termo)
  local t, s = {}, 0
  for k = 1, base.numero("calculo.somas", "n", n) do
    s = s + termo(k)
    t[k] = { k, s }
  end
  return t
end

-- coeficiente de x^k na série em torno de 0, e o raio de convergência
local SERIES = {
  exp = { function(k, fatorial) return 1 / fatorial end, math.huge },
  sen = { function(k, fatorial) return k % 2 == 1 and (-1) ^ ((k - 1) // 2) / fatorial or 0 end, math.huge },
  cos = { function(k, fatorial) return k % 2 == 0 and (-1) ^ (k // 2) / fatorial or 0 end, math.huge },
  ln = { function(k) return k > 0 and (-1) ^ (k + 1) / k or 0 end, 1 },            -- ln(1 + x)
  inv = { function(k) return k % 2 == 0 and (-1) ^ (k // 2) or 0 end, 1 },         -- 1/(1 + x²)
  geo = { function() return 1 end, 1 },                                             -- 1/(1 − x)
}

--- Polinômio de Taylor em torno de 0. Devolve a função P(x) e o raio de convergência da série.
---@param nome string "exp", "sen", "cos", "ln" para ln(1 + x), "inv" para 1/(1 + x²) ou "geo" para 1/(1 − x)
---@param grau number
---@return function, number
---@exemplo calculo.taylor("sen", 5)
function calculo.taylor(nome, grau)
  local s = SERIES[nome]
  if not s then base.erro('calculo.taylor conhece "exp", "sen", "cos", "ln", "inv" e "geo"') end
  local c, fatorial = {}, 1.0 -- com casa decimal, para não estourar o inteiro
  for k = 0, base.numero("calculo.taylor", "o grau", grau) do
    if k > 0 then fatorial = fatorial * k end
    c[k] = s[1](k, fatorial)
  end
  return function(x)
    local soma = 0
    for k = grau, 0, -1 do soma = soma * x + c[k] end
    return soma
  end, s[2]
end

return calculo
