-- ect.base: o que as outras bibliotecas usam por dentro. Você não precisa chamar nada daqui.
local base = {}

--- Para com uma mensagem que aponta para a linha do SEU código, e não para dentro da biblioteca.
function base.erro(msg)
  for nivel = 2, 30 do
    local _, onde = pcall(error, "", nivel)
    if onde:match("^codigo:") then error(onde .. msg, 0) end
  end
  error(msg, 0)
end

--- Confere se vieram todos os campos pedidos, e se são números.
function base.pede(quem, op, ...)
  if type(op) ~= "table" then base.erro(quem .. " recebe os valores entre chaves: " .. quem .. "{ " .. (...) .. " = … }") end
  for _, campo in ipairs({ ... }) do
    if op[campo] == nil then base.erro(quem .. ": falta " .. campo) end
    if type(op[campo]) ~= "number" then base.erro(quem .. ": " .. campo .. " tem de ser número, e veio " .. type(op[campo])) end
  end
end

--- Confere um argumento solto.
function base.numero(quem, nome, v)
  if type(v) ~= "number" then base.erro(quem .. ": " .. nome .. " tem de ser número, e veio " .. (v == nil and "nada" or type(v))) end
  return v
end

--- Um ponto pode vir como {2, 5} ou como {x = 2, y = 5}. Devolve x e y.
function base.xy(quem, p)
  if type(p) ~= "table" then base.erro(quem .. ": cada ponto é um par, como {2, 5}") end
  local x, y = p.x or p[1], p.y or p[2]
  if type(x) ~= "number" or type(y) ~= "number" then base.erro(quem .. ": um dos pontos está sem x ou sem y") end
  return x, y
end

--- Raiz de uma função que muda de sinal entre a e b, cortando o intervalo ao meio.
function base.raiz(f, a, b)
  local subindo = f(a) < 0
  for _ = 1, 100 do
    local meio = (a + b) / 2
    if (f(meio) < 0) == subindo then a = meio else b = meio end
  end
  return (a + b) / 2
end

return base
