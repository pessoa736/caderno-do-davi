# Roadmap — Estudos ECT

Documento vivo. Prioridade fixa: **metodologia > velocidade > aparência**. Itens com checkbox são rastreáveis; nada aqui tem prazo inventado.

> **Escopo.** Este projeto não cobre todas as matérias da ECT. Ele cobre só as que o autor está cursando no semestre 2026.2 (hoje 7: Química Geral, Estática, Cálculo II, Redes II, CTS II, Deep Learning e Expressão Gráfica), e a ordem das matérias, das etapas e dos tópicos abaixo segue a ordem em que ele as cursa, não a grade completa do curso. Item que não consta no cronograma do SIGAA da matéria fica marcado como **fora do cronograma**.

## 1. Estado atual (v0.2)

Duas matérias completas. Cada tópico é uma página com abas (Ler · Simular · Quiz · Exercícios · Curiosidades · Lua), na ordem de `docs/METODOLOGIA.md`. Programar é uma sub-categoria opcional (Lua Lab), não o modelo do site.

| Matéria | Tópicos | Questões de quiz | Exercícios | Lua Lab | Simulações |
|---|---|---|---|---|---|
| Química Geral | estrutura atômica · ligações · orbital molecular · forças intermoleculares, líquidos e sólidos · estequiometria · gases ideais · equilíbrio químico · equilíbrio ácido-base e pH · eletroquímica 1 (oxirredução) · eletroquímica 2 (pilhas, Nernst, eletrólise) | 81 | 93 | 10 | configuração eletrônica · eletronegatividade · diagrama de orbitais moleculares · célula unitária · pressão de vapor · reagente limitante · gás ideal · perturbação de equilíbrio · pH de ácido fraco · balanceamento redox · série de atividade · pilha galvânica · eletrólise (Faraday) |
| Estática | vetores de força · equilíbrio da partícula · momento · equilíbrio de corpo rígido · centro geométrico e momento estático · centroide por integração e formas irregulares · momento de inércia de área · produto de inércia e eixos principais | 56 | 24 | 8 | soma de vetores · equilíbrio de cabos · momento de força · viga biapoiada · centroide composto · faixas (forma irregular ou dada por função) · perfil I · círculo de Mohr |

Infra: Next.js 16 (App Router, SSG) · TS · Tailwind v4 · shadcn/ui · Lua 5.3 via fengari num Web Worker · API de correção · repetição espaçada local · mapas mentais SVG · E2E versionado (`npm run e2e`).

O banco da API tem 27 problemas; 18 têm versão Lua e aparecem na interface, os outros 9 só existem em JavaScript (a API os serve, a interface não).

## 2. Verificado (execução real, 02/12/2026)

- [x] `npm test` — 2 matérias, 18 tópicos, 137 questões, 117 exercícios, 27 problemas; `solution` == `reference` em todos os testes. Os 18 problemas Lua, montados a partir dos blocos, passam em todos os casos no fengari (node), e cada um dos 48 distratores, no lugar do bloco correspondente, quebra algum teste (distrator sem bloco correspondente vira erro do validador). Exercícios: ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico tem exercícios. Os motores de Química (`src/lib/equilibrio.ts`, `acidobase.ts`, `redox.ts`, `eletroquimica.ts`, `om.ts` e `cristal.ts`) são conferidos contra o gabarito da lista do professor (equações balanceadas, E°, ΔG°, Nernst, massas de Faraday, série de atividade), e as respostas escritas de 50 exercícios de Química são recalculadas pelo validador (pelo motor ou por conta direta). O `om.ts` reproduz ordem de ligação e desemparelhados de 14 diatômicas e íons; o `cristal.ts` calcula a densidade de 10 metais a partir da aresta medida da célula, dentro de 1 % da tabelada.
- [x] `npm run typecheck` sem erros.
- [x] `npm run build` (webpack, Termux) — 45 páginas estáticas + 3 rotas de API. O export estático do Pages (`GITHUB_PAGES=true npm run build`) gera 40 páginas em `out/`, com as 4 rotas novas de Química e sem `/api`.
- [x] API (servidor de produção local): lista os 21 problemas; `GET` não vaza `reference` nem o esperado dos testes ocultos nem a solução; resposta errada → 0/N sem solução nos 21; id inexistente → 404; corpo inválido ou número de resultados errado → 400. A varredura foi feita com os 21 problemas de então: os 4 novos de Química passam só pelo E2E do Lua Lab (Testar e Enviar), sem essa varredura.
- [x] `npm run e2e` — rodada completa de 02/12, com os 18 tópicos: **398/398 checagens**. A rodada completa anterior (16 tópicos) deu 343/347, com 4 falhas de tempo no Lua Lab que não se repetiram. As 4 que falharam (Lua Lab: `Testar`/`Enviar` sem resposta no tempo em `quimica-geometria-vsepr`, `quimica-massa-molar` e `estatica-tracoes-dois-cabos`, todos problemas antigos) passaram na reexecução só da seção `lua` (**84/84**). A rodada completa levou cerca de 25 min, contra 1 a 3 min por seção; a causa não foi investigada. Chromium headless em 412×892 com toque real (`Input.dispatchTouchEvent`), zero erro de runtime incluindo erros de Web Worker:
  - 24 rotas: sem exceção, sem rolagem horizontal (medida contra os 412 px emulados: em emulação mobile o `innerWidth` cresce junto com o conteúdo, então comparar com ele nunca dispara);
  - 18 tópicos: as 6 abas aparecem, nenhuma das 6 tem rolagem horizontal e a simulação renderiza;
  - exercícios: resposta certa abre a resolução; errada dá feedback sem entregar o resultado;
  - Lua Lab: os 18 problemas montados tocando nos blocos chegam a N/N nos testes ocultos e só então mostram a solução de referência; bloco certo + armadilha no fim não passa; no editor, laço infinito vira "Tempo esgotado" em menos de 7 s, erro de sintaxe mostra a mensagem do Lua, código válido roda;
  - simulações de seção plana (centroide composto, faixas, perfil I, círculo de Mohr): leituras conferidas contra cálculo independente em Python (x_C = 19,3 cm na placa furada; erro de área +3,13 % com 4 faixas e +0,78 % com 8; Ī_x = 449,3 cm⁴; I_máx = 492 cm⁴ a 45°), controles acionados pelo teclado no thumb do slider, e nenhum valor do quadro de leituras quebra em duas linhas;
  - simulações de Química (diagrama de OM, célula unitária, pressão de vapor, equilíbrio, pH, balanceamento redox, série de atividade, pilha galvânica e eletrólise): leituras conferidas contra Python (O₂: ordem 2 e 2 desemparelhados; B₂ muda de magnetismo sem a mistura s-p; Cu CFC → 74,05 % e ρ ≈ 8,93 g/cm³; água a 34 kPa → 71,33 °C; N₂O₄ ⇌ 2 NO₂: Q = 2K ao comprimir; acético 0,10 mol/L → pH 2,875 e 1,333 % ionizado; Zn | Cu → E° = 1,1 V e E = 1,041 V com [Cu²⁺] = 0,010 mol/L; Cu a 20 A por 30 min → 11,85 g), palpite antes do resultado e nenhum valor nem rótulo do quadro quebra em duas linhas.
- [x] Processos: o E2E sobe 1 servidor + 1 Chromium (cerca de 8 processos) e termina sem sobra. Pico total de 25 a 30 processos nas rodadas de hoje (o limite do Android é 32; não rode outros comandos em paralelo).
- [x] Segundo achado do navegador: a navegação anterior/próximo do rodapé do tópico usava botões que não quebram linha (`shrink-0`) e, com o título "Centroide por integração e formas irregulares", a página chegava a 545 px num viewport de 412. Virou links em grade de 2 colunas que quebram linha. O teste de rolagem horizontal antigo não via isso (ver acima).
- [x] Bug pego só pelo navegador: o Lua Lab estava morto no build (o worker quebrava ao carregar o fengari, e o `npm test` não vê isso porque roda no node). Corrigido com stub de módulos de node (`src/lib/node-stub.cjs` + regra no `next.config.ts`) e handshake `ready` do worker.

## 3. Implementado mas não verificado

- [ ] Toque com dedo no aparelho (o E2E usa eventos de toque do CDP em emulação mobile, não o dedo) — inclui os sliders das simulações.
- [ ] Lua Lab fora do Chromium (Firefox/Safari mobile).
- [ ] Tema claro/escuro visualmente em todas as simulações.
- [ ] Revisão espaçada ao longo de dias reais (lógica revisada, não exercitada com o relógio).
- [ ] Acessibilidade: leitor de tela, foco por teclado nas simulações, contraste.
- [ ] Desempenho medido (Lighthouse/Web Vitals) — a arquitetura favorece (SSG + simulação em chunk separado), mas não há número.
- [ ] Conteúdo novo de Química (equilíbrio, ácido-base, eletroquímica 1 e 2): números conferidos contra o gabarito da lista do professor (`npm test`) e em Python, mas texto escrito por IA e sem revisão humana contra os slides. As 6 simulações novas foram vistas só em screenshots do E2E (412×892), sem o dedo no aparelho.

## 4. Riscos e pontos de atenção

- **Conteúdo escrito com IA**: números foram recalculados (exercícios e quiz conferidos em Python na escrita), mas precisa de revisão humana contra as ementas da ECT/UFRN e as listas dos professores. Curiosidades a conferir: ponte Rio–Niterói (classificação do vão), foto da ponte Forth com Kaichi Watanabe (1887), desafio da catenária (1690/1691), fração de N proteico vindo do Haber–Bosch (estimativa de Smil). Nos tópicos de centroide e inércia, as curiosidades com nome ou data (Arquimedes, Fosbury, Gömböc, Kepler e a regra de Simpson, tábua babilônica de Ossendrijver, Mohr 1882, Euler e Chandler, Galileu, raio metacêntrico, centro de gravidade a 55–57 % da altura) foram conferidas na Wikipédia em inglês e no artigo da Science; ficam sem fonte: o balanceamento de roda (contrapesos nos dois lados do aro), o centro de gravidade mais alto em criança pequena (só slides de cinesiologia) e o segmento de parábola de Arquimedes (Livro II).
- **Química, Unidade 3 (curiosidades e aplicações)**: datas e nomes conferidos na Wikipédia em inglês — Sørensen (1909, Laboratório Carlsberg; notação atual em 1924), Daniell (1836; 1,10 V), Davy (K e Na em 1807; Ca, Sr, Ba, Mg e B em 1808; proteção catódica em 1824, HMS Samarang), Hall e Héroult (1886; 940–980 °C), Planté (1859), Haber–Bosch, Le Chatelier (1884), processo de contato, pH do suco gástrico (1 a 3), cor da hortênsia e chuva ácida (pH 4–5). Nos tópicos de orbital molecular e de sólidos/líquidos, conferidos na Wikipédia em inglês: O₂ líquido preso entre os polos de um ímã, Mulliken (Nobel de 1966), polônio α em rede cúbica simples (a = 335,2 pm), gálio (29,76 °C), tungstênio (3 422 °C), W. L. Bragg (Nobel de 1915 aos 25 anos), Everest (34 kPa e 71 °C), panela de pressão (100–121 °C), Gerridae e diamante. **Sem slides do professor no vault para as Unidades 1 e 2** (as pastas `sources/` estão vazias): esses dois tópicos seguem o resumo da unidade no vault e os livros-texto, não o material da aula. Ficam sem fonte consultada: a faixa de pH da piscina (7,2–7,8) e o pKa ≈ 7,5 do HOCl, a cor laranja → verde do bafômetro de dicromato e os textos de antiácido e calagem (conhecimento geral). A lista de eletroquímica do professor tem dois pontos que não batem com o cálculo: 5b (CrO₄⁻ no lugar de CrO₄²⁻) e item 12 (2,36 V, que é 2,3657 V cortado).
- O fengari no navegador depende de um stub dos módulos de node (`src/lib/node-stub.cjs`, regra do `next.config.ts`). Atualizar Next ou fengari pode quebrar o worker sem o `npm test` perceber; o `npm run e2e` pega.
- Questões numéricas com sinal (convenção de momento/força) exigem sinal correto; o placeholder avisa, mas pode frustrar.
- Progresso só no `localStorage`: trocar de navegador/celular perde tudo.
- Notas dos testes ocultos aparecem quando o caso falha (servem de dica — decisão consciente).
- A API ainda devolve `starter` em JavaScript e guarda 9 problemas sem versão Lua (lixo de uma fase anterior).

## 5. Lacunas de engenharia

- [x] E2E versionado no repo (`scripts/e2e/`, `npm run e2e`), com limpeza garantida e recusa a rodar contra build velho ou porta ocupada.
- [x] `"type": "module"` no package.json.
- [x] Validar a estrutura de `src/content/exercises.ts` no `npm test` (ids únicos, resposta finita, tolerância > 0, resolução não vazia, todo tópico com exercícios). A conferência numérica das 36 respostas foi feita em Python na escrita e não está no repo.
- [x] CI (GitHub Actions): `.github/workflows/nextjs.yml` roda `npm test` e `npm run typecheck` antes do build e só publica no GitHub Pages se os dois passarem. O Node subiu de 20 para 24, porque o `npm test` roda `.ts` direto no node e o 20 não remove tipos. **Não verificado no GitHub**: o arquivo foi editado localmente e ainda não passou por um push.
- [x] Deploy estático no GitHub Pages: https://pessoa736.github.io/estudos-ect/ respondeu 200 em 02/12, com 12 tópicos (a Química da Unidade 3 ainda não foi enviada). Não há API no Pages; pelo código, o `Enviar` do Lua Lab fica desligado lá (não testei no ar). Vercel só se a correção no servidor fizer falta.
- [ ] Rate limit simples na rota `submit` se for público (só vale fora do Pages, onde há API).

## 6. UX/UI — pendências (adiadas de propósito, conteúdo vem antes)

- [ ] Barra de abas do tópico: 6 abas passam dos 412 px e a última (Lua) some no scroll horizontal. Testar só ícone nas inativas, grade 3×2 ou degradê nas bordas.
- [ ] Home: o texto da trilha ainda cita "programar" como etapa; reescrever como etapa opcional (Lua).
- [ ] Mapa mental no primeiro viewport do celular corta nós à direita: ajustar zoom/ajuste à largura.
- [ ] Lua Lab: avaliar se a barra fixa (Testar/Enviar/Dica) atrapalha a leitura dos blocos em telas pequenas (ela sobrepõe o conteúdo enquanto rola).
- [ ] Rota `/playground` e item "Lua" do menu: renomear a rota para `/lua`.
- [ ] Favicon (hoje `/favicon.ico` dá 404).
- [ ] Passar a skill `ui-ux-pro-max` (arquivada no Hermes, aguardando o Davi decidir reativar) em todas as telas.

## 7. Próximas etapas

### Etapa A — fechar Química e Estática
- [ ] Química: termoquímica (Hess, entalpia de formação) + sim de calorimetria. **Fora do cronograma**: as aulas 01–23 de Química Geral 2026.2 no SIGAA não incluem.
- [x] Química: equilíbrio químico (Kc, Kp, Q, tabela ICE, Le Chatelier) + sim de perturbação, 10 exercícios e problema Lua (`quimica-equilibrio-ice`).
- [x] Química: equilíbrio ácido-base e pH (Kw, Ka, Kb, tabela ICE) + sim de pH, 11 exercícios e problema Lua (`quimica-ph-acido-fraco`). Não estava na lista original; a lista de equilíbrio e a revisão da Unidade 3 no vault pedem.
- [x] Química: Eletroquímica 1 (Nox, balanceamento por semirreações em meio ácido e básico, série de atividade) e 2 (pilhas, E°, ΔG°, K, Nernst, eletrólise, Faraday) + 4 sims, 23 exercícios e 2 problemas Lua.
- [ ] Química: cinética (lei de velocidade, Arrhenius). **Fora do cronograma** (idem).
- [x] Química: lacunas frente ao cronograma do SIGAA fechadas com 2 tópicos, na ordem das aulas: **Teoria do Orbital Molecular** (aula 08; sim de diagrama de OM, 8 exercícios, problema Lua `quimica-ordem-ligacao`) e **Forças Intermoleculares, Líquidos e Sólidos** (aulas 09–12, com ligação metálica; sims de célula unitária e de pressão de vapor, 9 exercícios, problema Lua `quimica-densidade-cristal`). Os dois entram entre ligações e estequiometria. O tópico de gases ideais continua, embora gases não conste nas aulas 01–23.
- [ ] Estática: treliças (método dos nós/seções) + sim de treliça. **Fora do cronograma**: Estática 2026.2 tem só a Unidade 1 (vetores, equilíbrio de ponto material, momento, redução de sistemas) e a Unidade 2 (propriedades geométricas e inércia).
- [x] Estática: centro geométrico, momento estático, centroide por integração e de formas irregulares, momentos e produto de inércia (4 tópicos, 4 sims, 4 problemas Lua).
- [ ] Estática: atrito seco + sim de plano inclinado. **Fora do cronograma** (idem).
- [ ] Estática: esforços internos / diagramas V e M com carga distribuída. **Fora do cronograma** (idem).
- **Saída:** cada tópico com quiz ≥ 6, 3 exercícios, 1 problema Lua, `npm test` e `npm run e2e` verdes.

### Etapa B — demais matérias do semestre (mesma trilha)
- [ ] Cálculo II (sims: séries, campos de direção de EDO, superfícies).
- [ ] Deep Learning (sims: descida do gradiente, perceptron, backprop passo a passo — encaixa bem no Lua Lab).
- [ ] Redes II (sims: janela TCP, roteamento, subnetting no Lua Lab).
- [ ] Expressão Gráfica (sims: projeções ortogonais, vistas).
- [ ] CTS II (sem sims numéricas: estudos de caso + quizzes de argumentação).

### Etapa C — Lua Lab
- [ ] Versão Lua dos 9 problemas que ficaram só em JavaScript, ou aposentá-los e limpar `starter`/banco.
- [ ] Problemas "debug": código com bug plantado para corrigir.
- [ ] Blocos com indentação a montar (Parsons com indentação) e versão adaptativa que oferece menos blocos após erros.
- Decisão de 02/12: programação só em Lua, pseudocódigo ou blocos, com foco em toque. Python/Pyodide e CodeMirror saem do escopo.

### Etapa D — metodologia, refinamentos
- [ ] Exemplos com passos apagados progressivamente (faded examples).
- [ ] "Explique com suas palavras" (autoexplicação) após cada exemplo.
- [ ] Exportar/importar progresso (JSON) para trocar de aparelho.
- [ ] PWA offline (estudar no ônibus sem internet).

### Etapa E — página de apoio (só depois da revisão humana do conteúdo; o deploy no Pages já existe)
Fica depois da revisão humana (seção 8): pedir dinheiro por um site cujo conteúdo ainda não foi revisado gasta a confiança que ele precisa para valer a pena.

- [ ] Página `/apoiar`, estática (cabe no GitHub Pages; links com `next/link`, por causa do `basePath`). Sem API, sem script de terceiros, sem rastreamento.
- [ ] Texto curto que não cobra nada de ninguém (rascunho abaixo).
- [ ] Pix com chave aleatória (não expõe CPF nem e-mail), QR code e "copia e cola" na própria página, qualquer valor. Plataforma externa (Ko-fi, Apoia.se, GitHub Sponsors) só se um dia quiser apoio recorrente ou de fora do Brasil: conferir taxas e se aceitam Pix antes de escolher.
- [ ] Um único link de perfil (GitHub `pessoa736` ou Instagram/X `@pessoa736`; escolher um só).
- [ ] Rodapé mínimo, que hoje não existe: "Metodologia · Código no GitHub · Apoiar o projeto", em texto pequeno e apagado, fora da barra fixa do topo. O apoio entra como um dos links de "sobre o projeto"; um rodapé só com o pedido vira espaço de anúncio.
- **Saída:** a página existe e o rodapé aponta para ela; mais nada no site muda.

Como colocar sem forçar:
- Só texto. Sem botão colorido, ícone, animação, selo ou contador; o mesmo peso visual dos outros links do rodapé. Nada no cabeçalho, que é a navegação de estudo (Revisão, Lua, tema).
- Nada dentro da trilha de estudo: sem pop-up, banner, barra fixa nem pedido depois do quiz ou entre as abas. Quem está no meio de um exercício não é interrompido, o que casa com a regra do projeto de não ter gamificação vazia.
- Sem lembrete: o site não guarda "já viu o pedido", não conta visitas e não repete.
- Sem meta de arrecadação, barra de progresso nem mural de apoiadores (pressão social). Agradecimento público só com o consentimento de cada pessoa.
- A brincadeira do "me pague um café" fica na própria página, para quem já decidiu clicar. O link do rodapé é neutro ("Apoiar o projeto").
- Na página, as formas gratuitas de ajudar têm o mesmo peso da doação: avisar de um erro no conteúdo e mostrar o site a um colega.
- Troca aceita: sendo tão quieto, arrecada pouco. O objetivo é manter o site atualizado, não maximizar doação.

Rascunho do texto da página:
> **Apoiar o projeto**
> O Estudos ECT é gratuito e vai continuar sendo: sem anúncio, sem login, nada atrás de pagamento.
> Eu faço sozinho, entre as aulas, e atualizo a cada semestre. Se o site te ajudou e você quer ajudar a mantê-lo atualizado, dá pra contribuir com o valor que quiser, quando quiser. Não contribuir está totalmente ok. Avisar de um erro no conteúdo ou mostrar o site pra um colega também ajuda muito.
> Quer me pagar um café? A chave Pix está aqui: [QR code] [copia e cola] · [meu perfil]

Antes de ativar:
- [ ] Conferir o que muda ao receber doação como pessoa física (imposto de renda e imposto estadual sobre doação). Não é aconselhamento: é ir ver antes.
- [ ] Deixar escrito que o projeto é independente, sem vínculo oficial com a UFRN/ECT, e sem usar logo ou marca da universidade.
- [ ] Os enunciados e as listas dos professores que serviram de fonte dos números estão reescritos com texto próprio e citados. Pedir dinheiro em cima de material dos outros é o pior jeito de começar.

## 8. Critério de aceite do MVP

- [x] 2 matérias com trilha completa, quizzes, exercícios, simulações, mapas e Lua Lab.
- [x] Funciona em viewport de celular sem rolagem horizontal da página.
- [x] Build de produção, validador de conteúdo e E2E verdes.
- [ ] Revisão humana do conteúdo contra as ementas.
- [x] Deploy público: https://pessoa736.github.io/estudos-ect/ responde 200 (curl no celular, 02/12). Não conferi num navegador do aparelho, e a Unidade 3 de Química ainda não foi para o repositório.
