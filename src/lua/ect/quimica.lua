-- ect.quimica: as contas de Química Geral.
-- Unidades: pressão em atm, volume em L, temperatura em K, concentração em mol/L.
local base = require "ect.base"
local pede = base.pede
local quimica = {}

quimica.R = 0.082057  -- L·atm/(mol·K)
quimica.RJ = 8.314    -- J/(mol·K)
quimica.F = 96500     -- C por mol de elétrons
quimica.NA = 6.022e23 -- partículas por mol

-- massas molares, em g/mol
quimica.massas = {
  H = 1.008, He = 4.0026, Li = 6.94, Be = 9.0122, B = 10.81, C = 12.011, N = 14.007, O = 15.999, F = 18.998, Ne = 20.180,
  Na = 22.990, Mg = 24.305, Al = 26.982, Si = 28.085, P = 30.974, S = 32.06, Cl = 35.45, Ar = 39.95, K = 39.098, Ca = 40.078,
  Sc = 44.956, Ti = 47.867, V = 50.942, Cr = 51.996, Mn = 54.938, Fe = 55.845, Co = 58.933, Ni = 58.693, Cu = 63.546, Zn = 65.38,
  Ga = 69.723, Ge = 72.630, As = 74.922, Se = 78.971, Br = 79.904, Kr = 83.798, Ag = 107.87, Cd = 112.41, Sn = 118.71, I = 126.90,
  Ba = 137.33, W = 183.84, Pt = 195.08, Au = 196.97, Hg = 200.59, Pb = 207.2,
}

-- eletronegatividade de Pauling
quimica.eletronegatividade = {
  H = 2.2, Li = 0.98, Be = 1.57, B = 2.04, C = 2.55, N = 3.04, O = 3.44, F = 3.98, Na = 0.93, Mg = 1.31, Al = 1.61, Si = 1.9,
  P = 2.19, S = 2.58, Cl = 3.16, K = 0.82, Ca = 1.0, Br = 2.96, I = 2.66, Cs = 0.79,
}

-- potencial padrão de redução a 25 °C (V), elétrons da semirreação e massa molar
quimica.metais = {
  Mg = { E = -2.37, n = 2, M = 24.305 }, Al = { E = -1.66, n = 3, M = 26.982 }, Zn = { E = -0.76, n = 2, M = 65.38 },
  Cr = { E = -0.74, n = 3, M = 51.996 }, Fe = { E = -0.44, n = 2, M = 55.845 }, Ni = { E = -0.28, n = 2, M = 58.693 },
  Sn = { E = -0.14, n = 2, M = 118.71 }, Pb = { E = -0.13, n = 2, M = 207.2 }, Cu = { E = 0.34, n = 2, M = 63.546 },
  Ag = { E = 0.80, n = 1, M = 107.868 }, Au = { E = 1.50, n = 3, M = 196.967 },
}

-- ponto de ebulição a 1 atm (K) e entalpia de vaporização (J/mol)
quimica.liquidos = { agua = { Teb = 373.15, dH = 40700 }, etanol = { Teb = 351.55, dH = 38600 } }

local function tabela(quem, t, chave, oque)
  if t[chave] == nil then base.erro(quem .. ": não tenho " .. oque .. " de " .. tostring(chave)) end
  return t[chave]
end

---------------------------------------------------------------- átomos e fórmulas

local ORDEM = { "1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s" }
local CABEM = { s = 2, p = 6, d = 10 }
local EXCECOES = { -- estado fundamental medido, quando não é o do diagrama
  [24] = { ["4s"] = 1, ["3d"] = 5 }, [29] = { ["4s"] = 1, ["3d"] = 10 }, [41] = { ["5s"] = 1, ["4d"] = 4 }, [42] = { ["5s"] = 1, ["4d"] = 5 },
  [44] = { ["5s"] = 1, ["4d"] = 7 }, [45] = { ["5s"] = 1, ["4d"] = 8 }, [46] = { ["5s"] = 0, ["4d"] = 10 }, [47] = { ["5s"] = 1, ["4d"] = 10 },
}

--- Distribuição eletrônica do átomo neutro, em ordem de energia: { {"1s", 2}, {"2s", 2}, … }.
---@param Z number número atômico, de 1 a 56
---@return table
---@exemplo quimica.configuracao(26)
function quimica.configuracao(Z)
  base.numero("quimica.configuracao", "Z", Z)
  if Z < 1 or Z > 56 then base.erro("quimica.configuracao vai de Z = 1 a Z = 56") end
  local resta, conf = Z, {}
  for _, sub in ipairs(ORDEM) do
    local e = math.min(resta, CABEM[sub:sub(2, 2)])
    resta = resta - e
    if EXCECOES[Z] and EXCECOES[Z][sub] then e = EXCECOES[Z][sub] end
    if e > 0 then conf[#conf + 1] = { sub, e } end
  end
  return conf
end

--- Comprimento de onda (nm) do fóton quando o elétron do hidrogênio cai do nível ni para o nf.
---@param ni number
---@param nf number
---@return number
---@exemplo quimica.linhaHidrogenio(3, 2)
function quimica.linhaHidrogenio(ni, nf)
  base.numero("quimica.linhaHidrogenio", "ni", ni)
  base.numero("quimica.linhaHidrogenio", "nf", nf)
  local energia = 13.6 * math.abs(1 / nf ^ 2 - 1 / ni ^ 2) -- eV
  return 1239.84 / energia
end

--- Quantos átomos de cada elemento há numa fórmula.
---@param formula string
---@return table
---@exemplo quimica.atomos("Ca3(PO4)2")
function quimica.atomos(formula)
  if type(formula) ~= "string" then base.erro("quimica.atomos recebe a fórmula entre aspas: quimica.atomos(\"H2O\")") end
  local i = 1
  local function numero()
    local n = formula:match("^%d+", i) or ""
    i = i + #n
    return tonumber(n) or 1
  end
  local function grupo()
    local total = {}
    while i <= #formula and formula:sub(i, i) ~= ")" do
      local parte
      if formula:sub(i, i) == "(" then
        i = i + 1
        parte = grupo()
        if formula:sub(i, i) ~= ")" then base.erro("faltou fechar um parêntese em " .. formula) end
        i = i + 1
      else
        local el = formula:match("^%u%l?", i)
        if not el then base.erro("não entendi a fórmula " .. formula .. " a partir da letra " .. i) end
        i = i + #el
        parte = { [el] = 1 }
      end
      local vezes = numero()
      for el, n in pairs(parte) do total[el] = (total[el] or 0) + n * vezes end
    end
    return total
  end
  local r = grupo()
  if i <= #formula then base.erro("sobrou um parêntese em " .. formula) end
  return r
end

--- Massa molar de uma substância, em g/mol.
---@param formula string
---@return number
---@exemplo quimica.massaMolar("H2SO4")
function quimica.massaMolar(formula)
  local soma = 0
  for el, n in pairs(quimica.atomos(formula)) do soma = soma + n * tabela("quimica.massaMolar", quimica.massas, el, "a massa") end
  return soma
end

--- Diferença de eletronegatividade, caráter iônico (de 0 a 1) e tipo da ligação entre dois átomos.
---@param a string
---@param b string
---@return number, number, string
---@exemplo quimica.ligacao("Na", "Cl")
function quimica.ligacao(a, b)
  local X = quimica.eletronegatividade
  local d = math.abs(tabela("quimica.ligacao", X, a, "a eletronegatividade") - tabela("quimica.ligacao", X, b, "a eletronegatividade"))
  local tipo = d < 0.4 and "covalente apolar" or d <= 1.7 and "covalente polar" or "iônica"
  return d, 1 - math.exp(-d ^ 2 / 4), tipo
end

--- Ordem de ligação e elétrons desemparelhados de uma molécula diatômica do 2º período (orbitais moleculares).
---@param n number elétrons de valência da molécula: 10 no N₂, 12 no O₂
---@return number, number
---@exemplo quimica.ordemDeLigacao(12)
function quimica.ordemDeLigacao(n)
  base.numero("quimica.ordemDeLigacao", "n", n)
  -- cada nível: quantos orbitais iguais tem, e se é ligante; até 10 elétrons o π2p vem antes do σ2p
  local s2, s2x, s, p, px, sx = { 1, true }, { 1, false }, { 1, true }, { 2, true }, { 2, false }, { 1, false }
  local niveis = n <= 10 and { s2, s2x, p, s, px, sx } or { s2, s2x, s, p, px, sx }
  local ligantes, antiligantes, sozinhos = 0, 0, 0
  for _, nivel in ipairs(niveis) do
    local orbitais, liga = nivel[1], nivel[2]
    local e = math.min(n, 2 * orbitais)
    n = n - e
    if liga then ligantes = ligantes + e else antiligantes = antiligantes + e end
    sozinhos = sozinhos + (e <= orbitais and e or 2 * orbitais - e) -- Hund: um em cada orbital antes de emparelhar
  end
  return (ligantes - antiligantes) / 2, sozinhos
end

---------------------------------------------------------------- gases e líquidos

--- Pressão de um gás ideal, em atm: P = nRT/V.
---@param gas table n (mol), T (K), V (L)
---@return number
---@exemplo quimica.pressao{ n = 1, T = 300, V = 24.6 }
function quimica.pressao(gas)
  pede("quimica.pressao", gas, "n", "T", "V")
  return gas.n * quimica.R * gas.T / gas.V
end

--- Volume de um gás ideal, em L: V = nRT/P.
---@param gas table n (mol), T (K), P (atm)
---@return number
---@exemplo quimica.volume{ n = 1, T = 273.15, P = 1 }
function quimica.volume(gas)
  pede("quimica.volume", gas, "n", "T", "P")
  return gas.n * quimica.R * gas.T / gas.P
end

--- Quantidade de um gás ideal, em mol: n = PV/RT.
---@param gas table P (atm), V (L), T (K)
---@return number
---@exemplo quimica.mols{ P = 1, V = 10, T = 300 }
function quimica.mols(gas)
  pede("quimica.mols", gas, "P", "V", "T")
  return gas.P * gas.V / (quimica.R * gas.T)
end

--- Pressão de vapor de um líquido, em kPa (Clausius-Clapeyron).
---@param T number temperatura em K
---@param liquido? table Teb e dH; sem isto, água
---@return number
---@exemplo quimica.pressaoVapor(298.15, quimica.liquidos.etanol)
function quimica.pressaoVapor(T, liquido)
  base.numero("quimica.pressaoVapor", "T", T)
  local l = liquido or quimica.liquidos.agua
  return 101.325 * math.exp(-l.dH / quimica.RJ * (1 / T - 1 / l.Teb))
end

--- Temperatura (K) em que o líquido ferve sob a pressão P, em kPa.
---@param P number
---@param liquido? table Teb e dH; sem isto, água
---@return number
---@exemplo quimica.ebulicao(34)
function quimica.ebulicao(P, liquido)
  base.numero("quimica.ebulicao", "P", P)
  local l = liquido or quimica.liquidos.agua
  return 1 / (1 / l.Teb - quimica.RJ * math.log(P / 101.325) / l.dH)
end

--- Densidade de um cristal cúbico, em g/cm³: ρ = Z·M / (NA·a³).
---@param cel table Z (átomos por célula), M (g/mol), a (aresta em pm)
---@return number
---@exemplo quimica.densidade{ Z = 4, M = 63.546, a = 361.49 }
function quimica.densidade(cel)
  pede("quimica.densidade", cel, "Z", "M", "a")
  return cel.Z * cel.M / (quimica.NA * (cel.a * 1e-10) ^ 3)
end

---------------------------------------------------------------- reações e equilíbrio

--- Quem acaba primeiro. Devolve o nome do limitante e quantas "vezes" a reação anda, em mol.
---@param coef table coeficiente de cada reagente
---@param mols table quantidade de cada um, em mol
---@return string, number
---@exemplo quimica.limitante({ N2 = 1, H2 = 3 }, { N2 = 2, H2 = 3 })
function quimica.limitante(coef, mols)
  local qual, menor
  for nome, c in pairs(coef) do
    local vezes = base.numero("quimica.limitante", "a quantidade de " .. nome, mols[nome]) / c
    if not menor or vezes < menor or (vezes == menor and nome < qual) then qual, menor = nome, vezes end
  end
  return qual, menor
end

--- Quociente de reação Q. Coeficiente negativo é reagente, e positivo é produto.
---@param coef table
---@param c table concentrações, em mol/L
---@return number
---@exemplo quimica.Q({ N2 = -1, H2 = -3, NH3 = 2 }, { N2 = 1, H2 = 1, NH3 = 0.5 })
function quimica.Q(coef, c)
  local q = 1
  for nome, n in pairs(coef) do q = q * base.numero("quimica.Q", "a concentração de " .. nome, c[nome]) ^ n end
  return q
end

--- Concentrações no equilíbrio, saindo de c0. Coeficiente negativo é reagente, e positivo é produto.
---@param coef table
---@param c0 table concentrações no começo, em mol/L
---@param K number
---@return table
---@exemplo quimica.equilibrio({ N2 = -1, H2 = -3, NH3 = 2 }, { N2 = 1, H2 = 3, NH3 = 0 }, 0.5)
function quimica.equilibrio(coef, c0, K)
  base.numero("quimica.equilibrio", "K", K)
  -- a reação anda x: cada espécie vira c0 + n·x. O x não pode deixar nada negativo.
  local menor, maior = -math.huge, math.huge
  for nome, n in pairs(coef) do
    base.numero("quimica.equilibrio", "a concentração de " .. nome, c0[nome])
    if n > 0 then menor = math.max(menor, -c0[nome] / n) else maior = math.min(maior, c0[nome] / -n) end
  end
  if menor == -math.huge or maior == math.huge then base.erro("quimica.equilibrio precisa de um reagente (coeficiente negativo) e de um produto (positivo)") end
  local function em(x)
    local c = {}
    for nome, n in pairs(coef) do c[nome] = c0[nome] + n * x end
    return c
  end
  local x = base.raiz(function(x)
    local ln = 0 -- ln Q cresce com x, de −∞ a +∞: só há um lugar em que Q = K
    for nome, c in pairs(em(x)) do ln = ln + coef[nome] * (c > 0 and math.log(c) or -1e6) end
    return ln - math.log(K)
  end, menor, maior)
  return em(x)
end

---------------------------------------------------------------- ácidos e bases

quimica.Kw = 1e-14 -- produto iônico da água a 25 °C

--- pH de um ácido de concentração C. Sem Ka, o ácido é forte.
---@param C number mol/L
---@param Ka? number
---@return number
---@exemplo quimica.pHAcido(0.1, 1.8e-5)
function quimica.pHAcido(C, Ka)
  return quimica.titulacao{ C = C, V = 1, Ka = Ka, Cb = 1 }(0)
end

--- pH de uma base de concentração C. Sem Kb, a base é forte.
---@param C number mol/L
---@param Kb? number
---@return number
---@exemplo quimica.pHBase(0.1, 1.8e-5)
function quimica.pHBase(C, Kb)
  base.numero("quimica.pHBase", "C", C)
  return 14 - quimica.pHAcido(C, Kb) -- a mesma conta, com OH⁻ no lugar de H⁺
end

--- Titulação de um ácido por uma base forte. Devolve uma função: o pH depois de pingar Vb da base.
---@param op table C e V do ácido, Ka (sem Ka, ácido forte), Cb da base; volumes na mesma unidade
---@return function
---@exemplo quimica.titulacao{ C = 0.1, V = 25, Ka = 1.8e-5, Cb = 0.1 }
function quimica.titulacao(op)
  pede("quimica.titulacao", op, "C", "V", "Cb")
  local Ka = op.Ka or math.huge
  return function(Vb)
    local total = op.V + Vb
    local acido, sodio = op.C * op.V / total, op.Cb * Vb / total
    -- cargas: [H⁺] + [Na⁺] = [OH⁻] + [A⁻]. Só um pH fecha essa conta.
    return base.raiz(function(pH)
      local H = 10 ^ -pH
      local A = Ka == math.huge and acido or acido * Ka / (Ka + H)
      return quimica.Kw / H + A - H - sodio
    end, -2, 16)
  end
end

---------------------------------------------------------------- eletroquímica

--- Potencial da pilha fora do padrão, em V (Nernst): E = E0 − (RT/nF)·ln Q.
---@param op table E0 (V), n (elétrons), Q; T em K, se não for 298,15
---@return number
---@exemplo quimica.nernst{ E0 = 1.10, n = 2, Q = 100 }
function quimica.nernst(op)
  pede("quimica.nernst", op, "E0", "n", "Q")
  return op.E0 - quimica.RJ * (op.T or 298.15) / (op.n * quimica.F) * math.log(op.Q)
end

--- Pilha de dois metais. Devolve E° (V), quem é o ânodo, quem é o cátodo e quantos elétrons passam.
---@param a string
---@param b string
---@return number, string, string, number
---@exemplo quimica.pilha("Zn", "Cu")
function quimica.pilha(a, b)
  local A, B = tabela("quimica.pilha", quimica.metais, a, "o potencial"), tabela("quimica.pilha", quimica.metais, b, "o potencial")
  if A.E > B.E then a, b, A, B = b, a, B, A end -- o de menor potencial oxida: é o ânodo
  local n = A.n
  while n % B.n ~= 0 do n = n + A.n end -- menor múltiplo comum
  return B.E - A.E, a, b, n
end

--- Massa depositada na eletrólise, em g (Faraday): m = M·I·t / (n·F).
---@param op table I (A), t (s), M (g/mol), n (elétrons por íon)
---@return number
---@exemplo quimica.faraday{ I = 20, t = 1800, M = 63.546, n = 2 }
function quimica.faraday(op)
  pede("quimica.faraday", op, "I", "t", "M", "n")
  return op.M * op.I * op.t / (op.n * quimica.F)
end

return quimica
