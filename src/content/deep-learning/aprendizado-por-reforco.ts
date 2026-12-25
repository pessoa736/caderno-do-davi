import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "aprendizado-por-reforco",
  title: "Aprendizado por Reforço",
  summary:
    "No aprendizado por reforço não há rótulo: um agente age, recebe recompensas às vezes atrasadas e aprende uma política que maximiza o retorno descontado. O Q-learning estima o valor de cada ação pela equação de Bellman, corrigindo a tabela a cada passo.",
  objectives: [
    "Descrever um problema como processo de decisão de Markov: estados, ações, transição, recompensa e desconto.",
    "Calcular o retorno descontado de uma sequência de recompensas e o horizonte efetivo 1/(1 − γ).",
    "Escrever a equação de Bellman para V* e Q* e usá-la para achar o valor de um estado num caminho conhecido.",
    "Executar à mão uma atualização de Q-learning e explicar o papel de α, γ e ε.",
    "Explicar o que o DQN e o Double DQN acrescentam ao Q-learning tabular.",
    "Descrever o gradiente de política (REINFORCE, linha de base, PPO) e como RLHF e GRPO usam reforço em modelos de linguagem.",
  ],
  prerequisites: ["ativacao-perda-backprop"],
  antes: [
    { tema: "Valor esperado", lembrete: "Média dos resultados, cada um pesado pela sua probabilidade." },
    { tema: "Soma geométrica infinita", lembrete: "1 + γ + γ² + … = 1/(1 − γ), para 0 ≤ γ < 1." },
    { tema: "Taxa de aprendizado", lembrete: "Quanto se anda por vez na direção que melhora: pouco é lento, demais fica instável." },
  ],
  hook: {
    question:
      "Um robô só ganha +10 quando chega à tomada, na 20ª ação. Com desconto γ = 0,9 (cada passo de atraso vale 10 % menos), quanto vale esse prêmio visto do ponto de partida?",
    answer:
      "Vale **10 · 0,9¹⁹ ≈ 1,35**: a primeira recompensa não é descontada, a 20ª é descontada 19 vezes. Um prêmio grande e distante pode valer menos que um pequeno e próximo, e é isso que o γ decide. Esse é o problema central do aprendizado por reforço: o sinal chega tarde, e o agente precisa descobrir **quais** das 20 ações levaram a ele. Na aprendizagem supervisionada cada exemplo traz a resposta certa; aqui não há resposta, só o resultado lá na frente.",
  },
  sections: [
    {
      title: "O problema: agente, ambiente e recompensa",
      body: `Um **agente** observa o **estado** sₜ do ambiente, escolhe uma **ação** aₜ, e o ambiente responde com uma **recompensa** rₜ₊₁ e um novo estado sₜ₊₁. O objetivo é escolher ações que tragam muita recompensa **no total**, não só agora.

Três diferenças para a aprendizagem supervisionada:

- **Não há rótulo:** ninguém diz qual ação era a certa, só quanto de recompensa veio.
- **A recompensa pode atrasar:** num jogo, o +1 da vitória chega depois de centenas de jogadas.
- **Os dados dependem do agente:** o que ele vê amanhã depende do que fez hoje, então os exemplos não são independentes.

O modelo matemático é o **processo de decisão de Markov** (MDP): estados S, ações A, probabilidade de transição P(s′ | s, a), recompensa R e desconto γ. A **propriedade de Markov** diz que o futuro depende só do estado atual, não do caminho até ele. Se o estado não carrega a informação necessária (velocidade de uma bola numa foto só, por exemplo), empilham-se observações, como o DQN fez com 4 quadros do Atari.`,
    },
    {
      title: "Retorno, política e valor",
      body: `O **retorno** a partir do instante t soma as recompensas futuras, cada uma descontada pelo atraso:

$$ G_t = r_{t+1} + \\gamma\\, r_{t+2} + \\gamma^2 r_{t+3} + \\dots = \\sum_{k=0}^{\\infty} \\gamma^k\\, r_{t+k+1}

Com 0 ≤ γ < 1 a soma converge. Com recompensa constante r em todo passo, G = r/(1 − γ), e **1/(1 − γ)** funciona como um horizonte efetivo: γ = 0,9 olha uns 10 passos à frente; γ = 0,99, uns 100.

Uma **política** π diz que ação tomar em cada estado. Duas funções medem o quão bom é seguir π:

- **V^π(s):** retorno esperado partindo de s.
- **Q^π(s, a):** retorno esperado tomando a em s e seguindo π depois.

Os valores ótimos obedecem à **equação de Bellman**: o valor de agora é a recompensa imediata mais o valor descontado de onde se chega.

$$ Q^*(s,a) = \\mathbb{E}\\big[\\, r + \\gamma \\max_{a'} Q^*(s', a') \\,\\big]

Sabendo Q*, a política ótima é gulosa: em cada estado, escolha a ação de maior Q*.`,
      pausa: { pergunta: "Com γ = 0, o que o agente leva em conta?", resposta: "Só a próxima recompensa: tudo o que vem depois é multiplicado por zero. Com γ perto de 1, ele enxerga longe." },
    },
    {
      title: "Q-learning",
      body: `Quando o agente não conhece P nem R, ele aprende Q por tentativa. A cada passo (s, a, r, s′), compara o que achava, Q(s, a), com o que acabou de ver, o **alvo** r + γ maxₐ′ Q(s′, a′), e anda um pouco na direção do alvo:

$$ Q(s,a) \\leftarrow Q(s,a) + \\alpha\\,\\big[\\, r + \\gamma \\max_{a'} Q(s',a') - Q(s,a) \\,\\big]

- **α** (taxa de aprendizado): quanto da diferença é corrigido por vez.
- **γ** (desconto): quanto o futuro pesa.
- O termo entre colchetes é o **erro de diferença temporal** (TD). Se s′ é terminal, o alvo é só r.

Para descobrir caminhos bons, o agente precisa às vezes fazer coisas que ainda acha piores. A regra **ε-greedy** escolhe uma ação aleatória com probabilidade ε e a melhor conhecida no resto do tempo. Sem exploração, o agente pode ficar preso no primeiro caminho que funcionou. Com exploração demais, nunca aproveita o que aprendeu.

> O Q-learning é **off-policy**: aprende o valor da política gulosa mesmo agindo com ε-greedy, porque o alvo usa o max, e não a ação que de fato vai tomar. Watkins e Dayan mostraram em 1992 que, numa tabela, ele converge para Q* se todo par (s, a) for visitado infinitas vezes e α diminuir do jeito certo.`,
      pausa: { pergunta: "Um agente que sempre escolhe a ação de maior Q pode nunca achar a melhor. Por quê?", resposta: "Porque ele só repete o que já conhece. Uma ação nunca testada fica com o Q do começo, e ele não descobre que ela é melhor. O ε-guloso separa uma parte das jogadas para testar." },
    },
    {
      title: "Do tabular ao profundo: DQN",
      body: `Uma tabela Q só funciona com poucos estados. Uma tela do Atari em 84 × 84 pixels, 4 quadros e 256 tons tem 256^28 224 estados possíveis, um número com quase 68 mil dígitos. E num ambiente como o CartPole (equilibrar uma haste num carrinho), o estado é feito de números contínuos: posição, velocidade, ângulo e velocidade angular. A saída é **aproximar Q com uma rede neural**, Q(s, a; θ).

Vista assim, a regra do Q-learning vira uma perda de regressão: a rede deve prever o alvo y = r + γ maxₐ′ Q(s′, a′), e o passo é a descida do gradiente de (y − Q(s, a; θ))². O alvo usa a própria rede (é *bootstrapping*), e isso deixa o treino instável. O **DQN** (Mnih et al., 2015) jogou 49 jogos de Atari com a mesma rede graças a dois truques:

- **replay de experiência:** os passos vão para uma memória e o treino sorteia lotes dela, quebrando a correlação entre passos seguidos;
- **rede-alvo:** o alvo usa uma cópia da rede atualizada só de tempos em tempos, para não fugir a cada passo.

O max do alvo tende a **superestimar**: se as estimativas têm ruído, o maior delas é otimista. O **Double DQN** escolhe a ação com a rede atual e avalia o valor dela com a rede-alvo, separando a escolha da avaliação.`,
      pausa: { pergunta: "Por que o DQN troca a tabela por uma rede?", resposta: "Porque há estados demais para ter uma linha cada, e quase nenhum se repete. A rede dá valores parecidos para estados parecidos e aproveita o que aprendeu em outros." },
    },
    {
      title: "Gradiente de política, PPO, AlphaGo e RL em LLMs",
      body: `Outra família aprende a **política diretamente**: uma rede dá a probabilidade de cada ação, π(a | s; θ), e sobe o gradiente do retorno esperado. No **REINFORCE**, depois de cada episódio, aumenta-se a probabilidade das ações tomadas na proporção do retorno que veio depois delas:

$$ \\theta \\leftarrow \\theta + \\eta\\, G_t\\, \\nabla_\\theta \\ln \\pi(a_t \\mid s_t; \\theta)

Esse gradiente é muito ruidoso. Subtrair uma **linha de base** b(s) de Gₜ não muda a média e reduz o ruído; se a linha de base é um V(s) aprendido por outra rede, o método é **ator-crítico** (o ator é a política, o crítico avalia). O **PPO** (2017), hoje o padrão, limita quanto a política muda por atualização: a razão entre a probabilidade nova e a antiga é cortada no intervalo [1 − ε, 1 + ε], em geral com ε = 0,2.

- **AlphaGo** (2016) juntou uma rede de política, que sugere jogadas, uma rede de valor, que avalia posições, e uma busca em árvore que usa as duas. O AlphaZero depois aprendeu só jogando contra si mesmo.
- **RLHF:** pessoas comparam respostas de um modelo de linguagem, um modelo de recompensa aprende a imitar essas preferências, e o PPO maximiza essa recompensa.
- **GRPO** (2024): para cada pergunta, o modelo gera um grupo de respostas; a média das recompensas do grupo faz o papel da linha de base, sem crítico. Com **recompensas verificáveis** (a conta deu certo? o código passou nos testes?), dispensa até o modelo de recompensa.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Uma atualização de Q-learning: Q(s, a) = 0,5. O agente toma a, recebe r = −0,04 e chega em s′, onde o maior Q é 0,8. Com α = 0,5 e γ = 0,9, qual o novo Q(s, a)?",
      steps: [
        "Alvo: r + γ·maxQ(s′) = −0,04 + 0,9·0,8 = −0,04 + 0,72 = 0,68.",
        "Erro TD: alvo − Q(s, a) = 0,68 − 0,5 = 0,18. Positivo: a ação foi melhor do que o agente achava.",
        "Correção: α·erro = 0,5·0,18 = 0,09.",
        "Novo Q(s, a) = 0,5 + 0,09 = 0,59.",
        "Com α = 1 o Q iria direto ao alvo, 0,68; com α = 0,1, só a 0,518. α pequeno é mais lento e menos sensível a um passo de sorte.",
      ],
      answer: "Q(s, a) = 0,59.",
      porque: { pergunta: "Por que o novo Q não foi direto para 0,68?", resposta: "Porque α = 0,5 anda só metade do caminho. O que aconteceu uma vez pode ter sido sorte; corrigindo aos poucos, o Q vira uma média das experiências." },
    },
    {
      statement:
        "No mundo de grade da simulação, o melhor caminho do início à meta tem 6 passos: os 5 primeiros custam −0,04 cada e o 6º, que entra na meta, dá +1. Qual é V*(início) com γ = 0,9? E com γ = 0,99?",
      steps: [
        "G = −0,04·(1 + γ + γ² + γ³ + γ⁴) + γ⁵·1.",
        "Com γ = 0,9: a soma 1 + 0,9 + 0,81 + 0,729 + 0,6561 = 4,0951; parte do custo: −0,04·4,0951 = −0,1638.",
        "Prêmio: 0,9⁵ = 0,59049. V* = 0,59049 − 0,1638 ≈ 0,4267.",
        "Com γ = 0,99: soma ≈ 4,9010, custo ≈ −0,1960; prêmio 0,99⁵ ≈ 0,9510; V* ≈ 0,7550.",
        "Com γ maior o prêmio distante pesa mais, e o valor do início sobe. A política ótima, aqui, é a mesma nos dois casos.",
      ],
      answer: "V*(início) ≈ 0,4267 com γ = 0,9 e ≈ 0,7550 com γ = 0,99.",
      porque: { pergunta: "Por que o valor do início sobe quando γ vai de 0,9 para 0,99?", resposta: "Porque o prêmio do 6º passo é descontado 5 vezes: 0,9⁵ ≈ 0,59, e 0,99⁵ ≈ 0,95. Com pouco desconto, ele chega quase inteiro." },
    },
  ],
  simulation: {
    id: "q-learning-grade",
    prompt:
      "Rode alguns episódios e veja o valor se espalhar da meta para trás, casa a casa. Zere com ε = 0 e compare: sem exploração, o agente pode nunca achar a meta.",
  },
  moreSimulations: [
    {
      id: "retorno-descontado",
      prompt: "Escolha um cenário e mexa em γ. Com γ pequeno, só o que vem logo importa; perto de 1, o prêmio do fim domina.",
    },
  ],
  historia: {
    marcos: [
      { quando: "Anos 1950", titulo: "Bellman divide o problema", texto: "Richard Bellman cria a programação dinâmica: o valor de uma situação é a recompensa de agora mais o valor da próxima. Um problema longo vira muitos problemas de um passo. É a equação que leva o nome dele, e o resto deste tópico é jeito de resolvê-la." },
      { quando: "1959", titulo: "Samuel joga damas com a máquina", texto: "Arthur Samuel publica o trabalho sobre um programa de damas que melhora jogando, na IBM, e cria o termo *machine learning*. O programa ajustava a própria avaliação das posições. Chegou a dar trabalho a um bom amador." },
      { quando: "1963", titulo: "Caixas de fósforo que aprendem", texto: "Donald Michie monta uma *máquina* com 304 caixas de fósforo e contas, que aprende a jogar o jogo da velha. É aprendizado por reforço sem nenhum computador: a ideia não depende de eletrônica, só de guardar o que deu certo em cada situação." },
      { quando: "1989", titulo: "Watkins e o Q-learning", texto: "Na tese *Learning from delayed rewards*, Chris Watkins propõe aprender direto o valor de cada ação em cada estado, sem conhecer as regras do ambiente. Em 1992, ele e Peter Dayan provam que o método converge." },
      { quando: "1992", titulo: "O gamão ensina teoria aos humanos", texto: "Gerald Tesauro, na IBM, treina o TD-Gammon jogando contra si mesmo. Ele chega ao nível dos melhores jogadores e usa jogadas que as pessoas não tinham explorado. É dos primeiros sucessos de reforço com rede neural." },
      { quando: "2015", titulo: "Atari pelos pixels", texto: "O DQN, publicado na *Nature*, aprende 49 jogos de Atari vendo só a tela e o placar, com a mesma rede em todos. É o Q-learning de 1989 com uma rede profunda no lugar da tabela." },
      { quando: "2016", titulo: "AlphaGo", texto: "O programa da DeepMind vence Lee Sedol por 4 a 1 no go, combinando redes neurais, busca em árvore e aprendizado por reforço. O jogo tem posições demais para qualquer tabela: o valor precisa ser estimado, e não guardado." },
      { quando: "2017–2022", titulo: "Do videogame à conversa", texto: "Em 2017 sai o PPO, um jeito estável de melhorar uma política aos poucos. Em 2022, o InstructGPT o usa para ajustar um modelo de linguagem, com uma recompensa aprendida de comparações feitas por pessoas. O placar virou a opinião de gente." },
    ],
    alegorias: [
      { titulo: "Ensinar um cachorro", texto: "O cachorro senta, ganha petisco. Ninguém explica a regra: ele tenta coisas e repete o que deu certo. O petisco é a recompensa, sentar é a ação, e o comando é o estado. Se o petisco demora, fica difícil saber por que ele veio, e esse é o problema da recompensa atrasada.", ondeFalha: "o cachorro já nasce sabendo muita coisa e aprende com poucas tentativas. Um agente começa do zero e pode precisar de milhões. E ele maximiza exatamente o que foi medido, mesmo que não seja o que você queria." },
      { titulo: "Escolher restaurante", texto: "Ir sempre ao favorito é explorar o que já se sabe. Experimentar um novo pode dar errado, e é o único jeito de descobrir um melhor. O $\\varepsilon$-guloso é a regra de quem vai ao favorito em 9 de cada 10 noites e, na outra, sorteia.", ondeFalha: "o restaurante de hoje não muda os que existem amanhã. No aprendizado por reforço, a ação muda o estado: uma escolha ruim agora pode fechar portas, e por isso o valor olha para o futuro." },
    ],
  },
  mindmap: {
    label: "Aprendizado por reforço",
    note: "Aprender a agir pela recompensa, sem rótulo.",
    children: [
      {
        label: "MDP",
        note: "Estados, ações, transição, recompensa e γ.",
        children: [
          { label: "Propriedade de Markov", note: "O futuro só depende do estado atual." },
          { label: "Recompensa atrasada", note: "O sinal chega depois das ações que o causaram." },
        ],
      },
      {
        label: "Valor",
        note: "Retorno esperado.",
        children: [
          { label: "G = Σ γᵏ r", note: "Horizonte efetivo ≈ 1/(1 − γ)." },
          { label: "Bellman", note: "Q* = r + γ max Q*(s′)." },
        ],
      },
      {
        label: "Q-learning",
        note: "Corrige Q na direção do alvo TD.",
        children: [
          { label: "α, γ, ε", note: "Passo, desconto e exploração." },
          { label: "Off-policy", note: "Aprende a gulosa agindo com ε-greedy." },
        ],
      },
      {
        label: "Profundo",
        note: "Rede no lugar da tabela, ou política direta.",
        children: [
          { label: "DQN", note: "Replay, rede-alvo; Double DQN contra a superestimação." },
          { label: "REINFORCE e PPO", note: "Sobe o gradiente do retorno; PPO limita o passo." },
          { label: "RLHF e GRPO", note: "Reforço no ajuste de modelos de linguagem." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Descontar a primeira recompensa: em G = Σ γᵏ rₜ₊ₖ₊₁, a primeira entra com γ⁰ = 1.",
    "Usar no alvo o Q da ação que o agente vai tomar em s′ em vez do maior Q de s′: isso é o SARSA, outro algoritmo. O Q-learning usa o max.",
    "Continuar somando γ·maxQ(s′) quando s′ é terminal: depois do fim não há futuro, e o alvo é só r.",
    "Zerar a exploração cedo demais (ε = 0): o agente fica preso no primeiro caminho que deu certo e nunca descobre um melhor.",
    "Achar que γ maior é sempre melhor: γ perto de 1 deixa o problema mais difícil de aprender, porque o alvo depende de muitos passos à frente.",
    "Confundir recompensa com retorno: a recompensa é o número de um passo; o retorno soma as recompensas futuras descontadas.",
  ],
  curiosities: [
    "A equação de Bellman leva o nome de Richard Bellman, que criou a programação dinâmica nos anos 1950. O Q-learning é de Chris Watkins, na tese de doutorado de 1989.",
    "O DQN, publicado na Nature em 2015, aprendeu 49 jogos de Atari vendo só os pixels e o placar, com a mesma rede e os mesmos hiperparâmetros em todos.",
    "Em 2016 o AlphaGo, que combina redes neurais, busca em árvore e aprendizado por reforço, venceu Lee Sedol por 4 a 1 no Go.",
    "O InstructGPT (2022), antecessor direto do ChatGPT, foi ajustado com RLHF: um modelo de recompensa treinado com comparações feitas por pessoas, maximizado com PPO.",
  ],
  applications: [
    {
      title: "Controle de robôs e de sistemas",
      text: "Andar, pegar objetos e controlar o ar-condicionado de um centro de dados podem ser escritos como MDPs: o estado vem dos sensores, a ação é o comando e a recompensa mede o objetivo (avançar sem cair, gastar menos energia). Como errar no mundo real custa caro, boa parte do treino é feita em simulação, e o desafio passa a ser a diferença entre o simulador e a realidade.",
    },
    {
      title: "Desenhar a recompensa",
      text: "O agente otimiza exatamente o número que recebe, não o que o projetista quis dizer. Um agente premiado por pontos num jogo de corrida pode descobrir que rodar em círculo pegando bônus rende mais que terminar a corrida. Escolher a recompensa é parte do projeto, e o RLHF existe em parte porque \"uma resposta boa\" é difícil de escrever como fórmula.",
    },
  ],
  quiz: [
    {
      id: "aprendizado-por-reforco-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "O que diferencia o aprendizado por reforço da aprendizagem supervisionada?",
      options: [
        "Só funciona com imagens.",
        "Não há função de perda nem otimização.",
        "Não há rótulo com a ação certa: o agente recebe recompensas, às vezes atrasadas, pelas consequências do que fez.",
        "Os dados são rotulados por pessoas a cada passo.",
      ],
      correct: 2,
      explanation:
        "O sinal é uma recompensa, não a resposta certa, e ela pode chegar muito depois da ação. Há otimização, sim (do retorno). Funciona com qualquer estado, não só imagem. Rótulo humano a cada passo seria supervisionado.",
    },
    {
      id: "aprendizado-por-reforco-q2",
      kind: "num",
      nivel: 1,
      prompt: "Recompensas 1, 1, 1 nos três primeiros passos e depois o episódio termina. Com γ = 0,9, qual é o retorno G a partir do início?",
      answer: 2.71,
      tolerance: 0.002,
      explanation:
        "G = 1 + 0,9·1 + 0,9²·1 = 1 + 0,9 + 0,81 = 2,71. Quem desconta já a primeira (0,9 + 0,81 + 0,729) obtém 2,439. Quem soma sem desconto obtém 3.",
    },
    {
      id: "aprendizado-por-reforco-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Na regra ε-greedy com ε = 0,1, o agente:",
      options: [
        "desconta o futuro em 10 %",
        "escolhe sempre a de maior Q e muda Q em 10 %",
        "explora em 90 % das vezes",
        "escolhe uma ação aleatória em 10 % das vezes e a de maior Q no resto",
      ],
      correct: 3,
      explanation:
        "ε é a probabilidade de explorar. Mudar Q em uma fração é o papel de α; descontar o futuro é o papel de γ. Explorar 90 % seria ε = 0,9.",
    },
    {
      id: "aprendizado-por-reforco-q4",
      kind: "num",
      nivel: 2,
      prompt: "Com recompensa 2 em todo passo, para sempre, e γ = 0,95, qual é o retorno G?",
      answer: 40,
      tolerance: 0.001,
      explanation:
        "Série geométrica: G = r/(1 − γ) = 2/0,05 = 40. O horizonte efetivo 1/(1 − γ) = 20 passos, cada um valendo 2. Quem faz 2/0,95 trocou γ por 1 − γ.",
    },
    {
      id: "aprendizado-por-reforco-q5",
      kind: "num",
      nivel: 3,
      prompt: "Q(s, a) = 0,2; r = 0; o maior Q em s′ é 0,6; γ = 0,9; α = 0,1. Qual o novo Q(s, a) depois da atualização de Q-learning?",
      answer: 0.234,
      tolerance: 0.002,
      explanation:
        "Alvo = 0 + 0,9·0,6 = 0,54; erro = 0,54 − 0,2 = 0,34; Q ← 0,2 + 0,1·0,34 = 0,234. Quem usa o alvo sem α vai a 0,54. Quem esquece o γ usa alvo 0,6 e chega a 0,24.",
    },
    {
      id: "aprendizado-por-reforco-q6",
      kind: "mcq",
      nivel: 3,
      prompt: "Na atualização do Q-learning, quando s′ é um estado terminal, o alvo é:",
      options: ["só r", "r + γ·maxQ(s′)", "γ·maxQ(s′)", "zero"],
      correct: 0,
      explanation:
        "Depois do fim não há mais recompensas, então o valor do futuro é 0 e o alvo é r. Somar γ·maxQ(s′) usaria um valor que nunca será recebido; o Q de um terminal nem deveria ser aprendido. Alvo zero ignoraria a própria recompensa final, que muitas vezes é o prêmio inteiro.",
    },
    {
      id: "aprendizado-por-reforco-q7",
      kind: "num",
      nivel: 3,
      prompt: "Com ε = 0,1 e 4 ações, qual é a probabilidade de o agente ε-greedy tomar a ação gulosa? Dê em porcentagem.",
      answer: 92.5,
      tolerance: 0.002,
      unit: "%",
      explanation:
        "Ela é escolhida nos 90 % gulosos e também em 1/4 dos 10 % aleatórios: 0,9 + 0,1/4 = 0,925. Quem responde 90 % esqueceu que a exploração também pode sortear a melhor ação.",
    },
    {
      id: "aprendizado-por-reforco-q8",
      kind: "mcq",
      nivel: 4,
      prompt: "Por que se diz que o Q-learning é off-policy?",
      options: [
        "Porque ele não usa política nenhuma para agir.",
        "Porque o alvo usa max Q(s′), o valor da política gulosa, mesmo que o agente aja com ε-greedy.",
        "Porque só aprende com dados de outro agente.",
        "Porque dispensa a equação de Bellman.",
      ],
      correct: 1,
      explanation:
        "Ele aprende o valor de uma política (a gulosa) enquanto age com outra (a ε-greedy). Isso deixa reaproveitar experiência antiga, como no replay do DQN. Ele age, sim, com uma política; pode aprender com dados próprios; e o alvo é justamente Bellman.",
    },
    {
      id: "aprendizado-por-reforco-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma cadeia s₁ → s₂ → s₃ → fim. As duas primeiras transições dão recompensa 0 e a terceira, que termina, dá 10. Com γ = 0,9, quanto vale V(s₁)?",
      answer: 8.1,
      tolerance: 0.002,
      explanation:
        "V(s₃) = 10 (a recompensa de sair de s₃); V(s₂) = 0 + 0,9·10 = 9; V(s₁) = 0 + 0,9·9 = 8,1. É Bellman de trás para frente, o mesmo jeito em que o valor se espalha na simulação. Quem obtém 7,29 descontou uma vez a mais.",
    },
    {
      id: "aprendizado-por-reforco-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "No DQN, para que serve o replay de experiência?",
      options: [
        "Para treinar com lotes sorteados de passos antigos, quebrando a correlação entre passos seguidos e reaproveitando cada experiência várias vezes.",
        "Para repetir o jogo do começo quando o agente perde.",
        "Para aumentar o ε ao longo do tempo.",
        "Para calcular o gradiente sem backpropagation.",
      ],
      correct: 0,
      explanation:
        "Passos seguidos são muito parecidos, e treinar em sequência faz a rede esquecer o resto. Sorteando de uma memória, os lotes ficam mais parecidos com dados independentes. Recomeçar o jogo é o fim do episódio; ε é ajustado à parte; o gradiente continua vindo do backpropagation.",
    },
    {
      id: "aprendizado-por-reforco-q13",
      kind: "mcq",
      nivel: 4,
      prompt: "O que o Double DQN muda no alvo do DQN, e por quê?",
      options: [
        "Dobra o γ para enxergar mais longe.",
        "Usa duas vezes mais episódios por atualização.",
        "Escolhe a melhor ação de s′ com a rede atual e avalia o Q dela com a rede-alvo, porque o max sobre estimativas com ruído superestima.",
        "Treina duas redes em jogos diferentes.",
      ],
      correct: 2,
      explanation:
        "Se cada Q estimado tem ruído, o maior deles tende a ser um erro para cima. Separar quem escolhe de quem avalia corta esse viés. Não tem relação com número de episódios, com γ nem com jogos diferentes.",
    },
    {
      id: "aprendizado-por-reforco-q14",
      kind: "num",
      nivel: 4,
      prompt:
        "No GRPO, a vantagem de cada resposta é (r − média do grupo)/desvio do grupo. Quatro respostas à mesma pergunta tiveram recompensas 1, 0, 0 e 1 (certa ou errada). Usando o desvio populacional (dividindo por 4), qual é a vantagem da primeira resposta?",
      answer: 1,
      tolerance: 0.001,
      explanation:
        "Média 0,5; desvio = √[(0,25 + 0,25 + 0,25 + 0,25)/4] = 0,5; vantagem = (1 − 0,5)/0,5 = 1. As erradas ficam com −1: o modelo é empurrado para as certas e para longe das erradas, sem precisar de um crítico. Quem esquece a média usa 1/0,5 = 2.",
    },
    {
      id: "aprendizado-por-reforco-q11",
      kind: "num",
      nivel: 5,
      prompt:
        "A entrada do DQN é 4 quadros de 84 × 84 pixels, cada pixel com 256 tons. O número de estados possíveis é 256^(84·84·4). Quantos dígitos esse número tem, aproximadamente? (Dê log₁₀ dele.)",
      answer: 67970,
      tolerance: 0.001,
      explanation:
        "84·84·4 = 28 224 pixels; log₁₀(256^28 224) = 28 224 · log₁₀ 256 ≈ 28 224 · 2,4082 ≈ 67 970. Uma tabela Q nunca caberia: é por isso que a rede generaliza entre telas parecidas. Quem faz 28 224 · 256 multiplicou em vez de elevar.",
    },
    {
      id: "aprendizado-por-reforco-q12",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Num mundo de grade, cada passo custa −0,04 e a meta dá +1. Um agente com γ = 0,9 aprendeu bem. Se o custo por passo virar −0,5, o que tende a acontecer perto de um buraco que dá −1?",
      options: [
        "A meta deixa de valer +1.",
        "Nada muda, porque o γ é o mesmo.",
        "O agente passa a andar mais devagar e com mais cuidado.",
        "O agente pode preferir cair no buraco, porque terminar logo com −1 sai mais barato que andar vários passos a −0,5.",
      ],
      correct: 3,
      explanation:
        "Três passos a −0,5 já custam mais que o −1 do buraco. O agente otimiza o número que recebe, e a política ótima muda com a recompensa, mesmo com γ igual. \"Mais cuidado\" é o efeito de um custo menor, não maior. A meta continua +1; só ficou cara de alcançar. É o problema de desenhar a recompensa.",
    },
  ],
  problemIds: ["dl-q-learning"],
};
