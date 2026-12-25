-- ect.estatica: vetores, momentos, vigas e seções planas.
-- Ângulos em graus, no sentido anti-horário a partir do eixo x. Momento anti-horário é positivo.
local base = require "ect.base"
local pede, numero = base.pede, base.numero
local estatica = {}

local function rad(graus) return graus * math.pi / 180 end

---------------------------------------------------------------- vetores

---@class Vetor
---@field x number
---@field y number
---@field z number

-- com um vetor dá para escrever a + b, a - b, 2 * a e print(a)
local Vetor = {}

--- Vetor pelas componentes.
---@param x number
---@param y number
---@param z? number
---@return Vetor
---@exemplo estatica.vetor(3, 4)
function estatica.vetor(x, y, z)
  numero("estatica.vetor", "x", x)
  numero("estatica.vetor", "y", y)
  return setmetatable({ x = x, y = y, z = z or 0 }, Vetor)
end

local function vetor(quem, v)
  if type(v) ~= "table" then base.erro(quem .. " recebe vetores, como estatica.vetor(3, 4)") end
  local x, y = base.xy(quem, v)
  return x, y, v.z or v[3] or 0
end

Vetor.__add = function(a, b)
  local ax, ay, az = vetor("a soma", a)
  local bx, by, bz = vetor("a soma", b)
  return estatica.vetor(ax + bx, ay + by, az + bz)
end
Vetor.__unm = function(a) return estatica.vetor(-a.x, -a.y, -a.z) end
Vetor.__sub = function(a, b)
  local x, y, z = vetor("a subtração", b)
  return a + estatica.vetor(-x, -y, -z)
end
Vetor.__mul = function(k, a)
  if type(a) == "number" then k, a = a, k end
  if type(k) ~= "number" then base.erro("o * é de número com vetor; entre vetores, use estatica.escalar ou estatica.vetorial") end
  return estatica.vetor(k * a.x, k * a.y, k * a.z)
end
Vetor.__tostring = function(a)
  local xy = ("%.4g, %.4g"):format(a.x, a.y)
  return "(" .. xy .. (a.z ~= 0 and (", %.4g"):format(a.z) or "") .. ")"
end

--- Vetor pelo módulo e pelo ângulo com o eixo x.
---@param modulo number
---@param graus number
---@return Vetor
---@exemplo estatica.polar(100, 30)
function estatica.polar(modulo, graus)
  numero("estatica.polar", "o módulo", modulo)
  numero("estatica.polar", "o ângulo", graus)
  return estatica.vetor(modulo * math.cos(rad(graus)), modulo * math.sin(rad(graus)))
end

--- Módulo (tamanho) de um vetor.
---@param v Vetor
---@return number
---@exemplo estatica.modulo(estatica.vetor(3, 4))
function estatica.modulo(v)
  local x, y, z = vetor("estatica.modulo", v)
  return math.sqrt(x ^ 2 + y ^ 2 + z ^ 2)
end

--- Ângulo do vetor com o eixo x, de 0° a 360°.
---@param v Vetor
---@return number
---@exemplo estatica.angulo(estatica.vetor(-1, 1))
function estatica.angulo(v)
  local x, y = vetor("estatica.angulo", v)
  return math.atan(y, x) * 180 / math.pi % 360
end

--- Produto escalar a · b.
---@param a Vetor
---@param b Vetor
---@return number
---@exemplo estatica.escalar(estatica.vetor(1, 2), estatica.vetor(3, 4))
function estatica.escalar(a, b)
  local ax, ay, az = vetor("estatica.escalar", a)
  local bx, by, bz = vetor("estatica.escalar", b)
  return ax * bx + ay * by + az * bz
end

--- Produto vetorial a × b.
---@param a Vetor
---@param b Vetor
---@return Vetor
---@exemplo estatica.vetorial(estatica.vetor(1, 0), estatica.vetor(0, 1))
function estatica.vetorial(a, b)
  local ax, ay, az = vetor("estatica.vetorial", a)
  local bx, by, bz = vetor("estatica.vetorial", b)
  return estatica.vetor(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx)
end

--- Momento, no plano, da força F aplicada no ponto P, em relação ao ponto O. Anti-horário é positivo.
---@param F Vetor
---@param P table ponto {x, y}
---@param O? table ponto {x, y}; sem ele, a origem
---@return number
---@exemplo estatica.momento(estatica.vetor(0, -100), {2, 0})
function estatica.momento(F, P, O)
  local fx, fy = vetor("estatica.momento", F)
  local px, py = base.xy("estatica.momento", P)
  local ox, oy = base.xy("estatica.momento", O or { 0, 0 })
  return (px - ox) * fy - (py - oy) * fx
end

--- Tração nos dois cabos que seguram um peso W; cada ângulo é o do cabo com a horizontal.
---@param W number
---@param graus1 number
---@param graus2 number
---@return number, number
---@exemplo estatica.cabos(500, 30, 45)
function estatica.cabos(W, graus1, graus2)
  numero("estatica.cabos", "W", W)
  numero("estatica.cabos", "o primeiro ângulo", graus1)
  numero("estatica.cabos", "o segundo ângulo", graus2)
  local s = math.sin(rad(graus1 + graus2))
  return W * math.cos(rad(graus2)) / s, W * math.cos(rad(graus1)) / s
end

---------------------------------------------------------------- vigas

---@class Viga
---@field L number
---@field RA number
---@field RB number
---@field V function
---@field M function

--- Viga apoiada nas duas pontas. Devolve as reações RA e RB e as funções V(x) e M(x).
---@param op table L e cargas: { P, x } concentrada, { w, de, ate } distribuída, { M, x } momento; para baixo é positivo
---@return Viga
---@exemplo estatica.viga{ L = 6, cargas = { { P = 20, x = 2 }, { w = 5, de = 3, ate = 6 } } }
function estatica.viga(op)
  pede("estatica.viga", op, "L")
  local L, cargas = op.L, op.cargas or {}
  -- ΣM em A = 0 dá RB; ΣFy = 0 dá RA
  local total, momento = 0, 0
  for _, c in ipairs(cargas) do
    if c.w then
      pede("estatica.viga, carga distribuída", c, "w", "de", "ate")
      local F = c.w * (c.ate - c.de)
      total, momento = total + F, momento + F * (c.de + c.ate) / 2
    elseif c.P then
      pede("estatica.viga, carga concentrada", c, "P", "x")
      total, momento = total + c.P, momento + c.P * c.x
    else
      pede("estatica.viga, momento", c, "M", "x")
      momento = momento - c.M
    end
  end
  local viga = { L = L, RB = momento / L }
  viga.RA = total - viga.RB

  -- cortante: o que sobra das forças à esquerda de x
  function viga.V(x)
    local v = viga.RA
    for _, c in ipairs(cargas) do
      if c.w then v = v - c.w * math.max(0, math.min(x, c.ate) - c.de)
      elseif c.P and x > c.x then v = v - c.P end
    end
    return v
  end

  -- momento fletor em x, somando os momentos de tudo que está à esquerda
  function viga.M(x)
    local m = viga.RA * x
    for _, c in ipairs(cargas) do
      if c.w then
        local a = math.max(0, math.min(x, c.ate) - c.de) -- trecho carregado à esquerda de x
        m = m - c.w * a * (x - c.de - a / 2)
      elseif x > c.x then
        m = m - (c.P and c.P * (x - c.x) or c.M)
      end
    end
    return m
  end
  return viga
end

---------------------------------------------------------------- seções planas

---@class Secao
---@field A number
---@field x number
---@field y number
---@field Ix number
---@field Iy number
---@field Ixy number

--- Área, centroide e inércia de uma seção feita de partes. Furo é parte com furo = true.
---@param partes table retângulo { b, h, x, y } e círculo { r, x, y }, com (x, y) no centro de cada um
---@return Secao
---@exemplo estatica.secao{ { b = 40, h = 30, x = 20, y = 15 }, { r = 5, x = 30, y = 15, furo = true } }
function estatica.secao(partes)
  if type(partes) ~= "table" or type(partes[1]) ~= "table" then base.erro("estatica.secao recebe uma lista de partes: { { b = 4, h = 2, x = 2, y = 1 } }") end
  local s = { A = 0, x = 0, y = 0, Ix = 0, Iy = 0, Ixy = 0 }
  local lista = {}
  for i, p in ipairs(partes) do
    local q = { x = p.x, y = p.y }
    if p.r then
      pede("estatica.secao, círculo", p, "r", "x", "y")
      q.A, q.Ix, q.Iy = math.pi * p.r ^ 2, math.pi * p.r ^ 4 / 4, math.pi * p.r ^ 4 / 4
    else
      pede("estatica.secao, retângulo", p, "b", "h", "x", "y")
      q.A, q.Ix, q.Iy = p.b * p.h, p.b * p.h ^ 3 / 12, p.h * p.b ^ 3 / 12
    end
    if p.furo then q.A, q.Ix, q.Iy = -q.A, -q.Ix, -q.Iy end -- furo entra com sinal negativo em tudo
    lista[i] = q
    s.A, s.x, s.y = s.A + q.A, s.x + q.A * q.x, s.y + q.A * q.y
  end
  s.x, s.y = s.x / s.A, s.y / s.A
  -- Steiner: cada parte leva a inércia própria mais A·d²
  for _, q in ipairs(lista) do
    s.Ix = s.Ix + q.Ix + q.A * (q.y - s.y) ^ 2
    s.Iy = s.Iy + q.Iy + q.A * (q.x - s.x) ^ 2
    s.Ixy = s.Ixy + q.A * (q.x - s.x) * (q.y - s.y)
  end
  return s
end

--- Área, centroide e inércia de um polígono qualquer, pelos vértices em ordem.
---@param pontos table lista de {x, y}
---@return Secao
---@exemplo estatica.poligono{ {0, 0}, {6, 0}, {0, 3} }
function estatica.poligono(pontos)
  local A, Sx, Sy, Ix, Iy, Ixy = 0, 0, 0, 0, 0, 0
  for i = 1, #pontos do
    local x1, y1 = base.xy("estatica.poligono", pontos[i])
    local x2, y2 = base.xy("estatica.poligono", pontos[i % #pontos + 1])
    local c = x1 * y2 - x2 * y1 -- o dobro da área do triângulo com a origem
    A, Sx, Sy = A + c / 2, Sx + c * (y1 + y2) / 6, Sy + c * (x1 + x2) / 6
    Ix = Ix + c * (y1 ^ 2 + y1 * y2 + y2 ^ 2) / 12
    Iy = Iy + c * (x1 ^ 2 + x1 * x2 + x2 ^ 2) / 12
    Ixy = Ixy + c * (x1 * y2 + 2 * x1 * y1 + 2 * x2 * y2 + x2 * y1) / 24
  end
  if A < 0 then A, Sx, Sy, Ix, Iy, Ixy = -A, -Sx, -Sy, -Ix, -Iy, -Ixy end -- vértices no sentido horário
  local x, y = Sy / A, Sx / A
  return { A = A, x = x, y = y, Ix = Ix - A * y ^ 2, Iy = Iy - A * x ^ 2, Ixy = Ixy - A * x * y }
end

--- Inércia nos eixos girados: devolve Iu, Iv e Iuv.
---@param s Secao
---@param graus number
---@return number, number, number
---@exemplo estatica.girar(estatica.secao{ { b = 2, h = 8, x = 1, y = 4 } }, 30)
function estatica.girar(s, graus)
  pede("estatica.girar", s, "Ix", "Iy", "Ixy")
  numero("estatica.girar", "o ângulo", graus)
  local media, meia, c, sen = (s.Ix + s.Iy) / 2, (s.Ix - s.Iy) / 2, math.cos(rad(2 * graus)), math.sin(rad(2 * graus))
  return media + meia * c - s.Ixy * sen, media - meia * c + s.Ixy * sen, meia * sen + s.Ixy * c
end

--- Inércia máxima, inércia mínima e o ângulo do eixo da máxima, em graus.
---@param s Secao
---@return number, number, number
---@exemplo estatica.principais(estatica.secao{ { b = 10, h = 2, x = 5, y = 1 }, { b = 2, h = 8, x = 1, y = 6 } })
function estatica.principais(s)
  pede("estatica.principais", s, "Ix", "Iy", "Ixy")
  local media = (s.Ix + s.Iy) / 2
  local raio = math.sqrt(((s.Ix - s.Iy) / 2) ^ 2 + s.Ixy ^ 2) -- raio do círculo de Mohr
  return media + raio, media - raio, math.atan(-2 * s.Ixy, s.Ix - s.Iy) * 90 / math.pi
end

return estatica
