import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "orbital-molecular",
  title: "Teoria do Orbital Molecular",
  summary:
    "Orbitais atômicos se combinam em orbitais moleculares ligantes e antiligantes que pertencem à molécula inteira: daí saem a ordem de ligação, a estabilidade e o magnetismo de diatômicas como O₂ e N₂.",
  objectives: [
    "Explicar como dois orbitais atômicos formam um orbital molecular ligante e um antiligante.",
    "Montar o diagrama de orbitais moleculares de diatômicas do 1º e 2º períodos, com e sem a mistura s-p.",
    "Calcular a ordem de ligação e relacioná-la à estabilidade, à força e ao comprimento da ligação.",
    "Prever se uma molécula ou íon diatômico é paramagnético ou diamagnético.",
    "Explicar por que o O₂ é paramagnético, o que a estrutura de Lewis não prevê, e por que He₂ e Ne₂ não existem como moléculas estáveis.",
  ],
  prerequisites: ["estrutura-atomica", "ligacoes-quimicas"],
  antes: [
    { tema: "Configuração eletrônica", lembrete: "Encha por ordem de energia, no máximo 2 elétrons por orbital, e um em cada orbital de mesma energia antes de formar par (Hund)." },
    { tema: "Ondas se somam", lembrete: "Duas ondas em fase se reforçam; fora de fase, se cancelam. Com os orbitais é igual." },
    { tema: "Elétrons de valência", lembrete: "Do B ao F, no 2º período: B 3, C 4, N 5, O 6, F 7." },
  ],
  hook: {
    question:
      "A estrutura de Lewis do O₂ é O=O, com todos os elétrons emparelhados. Mas oxigênio líquido despejado entre os polos de um ímã forte fica preso ali, suspenso. O que a estrutura de Lewis está deixando de mostrar?",
    answer:
      "Ficar preso no ímã é sinal de **elétrons desemparelhados** (paramagnetismo), e a estrutura de Lewis desenha todos emparelhados. A teoria do orbital molecular resolve: os 12 elétrons de valência do O₂ ocupam orbitais da molécula inteira, e os dois últimos caem em dois orbitais π* de mesma energia, **um em cada** (regra de Hund). Resultado: ordem de ligação 2 (a dupla da estrutura de Lewis) **e** 2 elétrons desemparelhados. A teoria acerta as duas coisas ao mesmo tempo.",
  },
  sections: [
    {
      title: "Orbitais que pertencem à molécula",
      body: `Na teoria da ligação de valência (TLV), a ligação é a sobreposição de orbitais de dois átomos, e cada par de elétrons fica entre dois núcleos. Na **teoria do orbital molecular (TOM)**, os orbitais atômicos se combinam e formam **orbitais moleculares (OM)** que se espalham pela molécula inteira.

Regras da combinação:

- **n orbitais atômicos formam n orbitais moleculares.** Dois 1s formam um σ1s e um σ*1s.
- **Ligante** (σ, π): as ondas se somam entre os núcleos (interferência construtiva). A densidade eletrônica entre os núcleos aumenta e a **energia fica abaixo** da dos orbitais atômicos de origem. Elétron aqui **estabiliza** a molécula.
- **Antiligante** (σ*, π*): as ondas se subtraem e surge um **plano nodal** entre os núcleos. A **energia fica acima** da dos orbitais de origem. Elétron aqui **desestabiliza**.
- **Não ligante:** orbital que praticamente não se combina; fica com energia parecida com a do orbital atômico.

Os elétrons ocupam os OM pelas mesmas regras dos átomos: **Aufbau** (do de menor energia para o de maior), **Pauli** (no máximo 2 por orbital, com spins opostos) e **Hund** (em orbitais de mesma energia, um elétron em cada antes de emparelhar).`,
    },
    {
      title: "Ordem de ligação",
      body: `$$ \\text{ordem de ligação} = \\dfrac{e^-_{\\text{ligantes}} - e^-_{\\text{antiligantes}}}{2}

- **Ordem > 0:** a molécula é mais estável que os átomos separados e pode existir.
- **Ordem = 0:** não há ganho; a molécula não se forma de modo estável (He₂, Be₂, Ne₂).
- **Ordem fracionária** é permitida (H₂⁺: ½; O₂⁺: 2½).

Quanto **maior** a ordem de ligação, **mais forte** e **mais curta** a ligação, comparando o mesmo par de átomos: O₂⁺ (2½) > O₂ (2) > O₂⁻ (1½) > O₂²⁻ (1).

Exemplo do 1º período. H₂: 2 elétrons, ambos no σ1s, ordem (2 − 0)/2 = **1**. He₂: 4 elétrons, σ1s² σ*1s², ordem (2 − 2)/2 = **0**: o antiligante desfaz o ganho do ligante, e por isso o hélio é monoatômico.`,
      pausa: { pergunta: "O He₂ teria 4 elétrons. Qual seria a ordem de ligação, e o que isso diz?", resposta: "(2 − 2)/2 = 0. O que os dois ligantes ganham, os dois antiligantes desfazem: a molécula não é mais estável que dois átomos soltos, e o hélio fica monoatômico." },
    },
    {
      title: "Diatômicas do 2º período",
      body: `Na camada de valência, os 2s formam σ2s e σ*2s, e os 2p formam um par σ2p/σ*2p (ao longo do eixo) e dois pares π2p/π*2p (laterais, de mesma energia). Os elétrons do 1s são internos: formam σ1s e σ*1s cheios, que se cancelam na ordem de ligação, e costumam ser omitidos.

A ordem dos níveis depende do elemento:

$$ \\ce{Li2} \\text{ a } \\ce{N2}:\\quad \\sigma_{2s} < \\sigma^*_{2s} < \\pi_{2p} = \\pi_{2p} < \\sigma_{2p} < \\pi^*_{2p} = \\pi^*_{2p} < \\sigma^*_{2p}
$$ \\ce{O2} \\text{ a } \\ce{Ne2}:\\quad \\sigma_{2s} < \\sigma^*_{2s} < \\sigma_{2p} < \\pi_{2p} = \\pi_{2p} < \\pi^*_{2p} = \\pi^*_{2p} < \\sigma^*_{2p}

Do lítio ao nitrogênio, 2s e 2p têm energias próximas e se misturam (**mistura s-p**), o que empurra o σ2p para cima do π2p. Do oxigênio em diante a diferença 2s–2p é grande e a mistura fica pequena.

Resultado para as neutras, com elétrons de valência:

- Li₂ (2): ordem 1 · Be₂ (4): ordem 0 · B₂ (6): ordem 1, **paramagnética**
- C₂ (8): ordem 2 · N₂ (10): ordem **3** · O₂ (12): ordem 2, **paramagnética**
- F₂ (14): ordem 1 · Ne₂ (16): ordem 0

> A troca de ordem não muda a ordem de ligação de nenhuma diatômica neutra, mas muda o magnetismo do B₂ e do C₂. Experimentalmente o B₂ é paramagnético e o C₂ é diamagnético: só a ordem com mistura s-p explica os dois.`,
    },
    {
      title: "Magnetismo",
      body: `- **Paramagnética:** tem elétrons desemparelhados; é **atraída** por um campo magnético. Ex.: O₂, B₂, O₂⁺, O₂⁻, N₂⁺.
- **Diamagnética:** todos os elétrons emparelhados; é levemente **repelida** pelo campo. Ex.: N₂, F₂, C₂, O₂²⁻.

Para contar desemparelhados, olhe o último nível ocupado. Num par degenerado (π ou π*) com 2 elétrons, Hund manda um em cada orbital: **2 desemparelhados**. Com 3 elétrons, sobra 1; com 4, nenhum.

O O₂ é o caso clássico: σ2s² σ*2s² σ2p² π2p⁴ π*2p². Os dois elétrons nos π* ficam em orbitais diferentes, com spins paralelos.`,
      pausa: { pergunta: "Um par de orbitais π* com 3 elétrons deixa quantos desemparelhados?", resposta: "Um. São dois orbitais: um fica com um par e o outro com um elétron só. Com 2 elétrons seriam dois desemparelhados, e com 4, nenhum." },
    },
    {
      title: "Íons e espécies isoeletrônicas",
      body: `Para um íon, some (ânion) ou tire (cátion) elétrons e preencha de novo:

- Tirar um elétron **ligante** enfraquece a ligação: N₂ (3) → N₂⁺ (2½).
- Tirar um elétron **antiligante** fortalece: O₂ (2) → O₂⁺ (2½).
- Pôr elétrons em antiligantes enfraquece: O₂ (2) → O₂⁻ (1½, superóxido) → O₂²⁻ (1, peróxido).

Espécies com o mesmo número de elétrons de valência e a mesma ordem dos níveis têm a mesma ordem de ligação: N₂, CO e CN⁻ têm 10 elétrons de valência e ordem **3**. (Em heteronucleares os orbitais ficam desiguais, mas a contagem da ordem de ligação funciona igual.)`,
      pausa: { pergunta: "Tirar um elétron do N₂ enfraquece a ligação; do O₂, fortalece. Por quê?", resposta: "Depende de onde ele sai. No N₂ sai de um orbital ligante, que segurava a molécula. No O₂ sai de um π*, antiligante, que atrapalhava." },
    },
    {
      title: "TLV × TOM",
      body: `- A **TLV** (com hibridização) é ótima para geometria e para desenhar ligações localizadas entre pares de átomos.
- A **TOM** trata os elétrons como da molécula inteira. Explica o que a TLV não explica: paramagnetismo do O₂, ordens fracionárias de íons, a existência do H₂⁺ (um elétron só) e a ausência do He₂.
- O preço é que, para moléculas grandes, o diagrama de OM não se faz de cabeça.

> Na prova, a pergunta típica de TOM pede: o diagrama, a ordem de ligação, o magnetismo e uma comparação de força ou de comprimento entre espécies parecidas.`,
    },
  ],
  workedExamples: [
    {
      statement: "Monte a configuração de orbitais moleculares do O₂ (só valência), calcule a ordem de ligação e diga se a molécula é paramagnética.",
      steps: [
        "Elétrons de valência: o O tem 6 (2s² 2p⁴), então o O₂ tem 12.",
        "Ordem dos níveis para O₂ (sem mistura s-p): σ2s < σ*2s < σ2p < π2p < π*2p < σ*2p.",
        "Preencha: σ2s² σ*2s² σ2p² π2p⁴ π*2p². Os π e os π* têm 2 orbitais cada (capacidade 4).",
        "Ligantes: 2 (σ2s) + 2 (σ2p) + 4 (π2p) = 8. Antiligantes: 2 (σ*2s) + 2 (π*2p) = 4.",
        "Ordem = (8 − 4)/2 = **2**: a ligação dupla da estrutura de Lewis.",
        "Os 2 elétrons nos π* ficam um em cada orbital (Hund): **2 desemparelhados**, então o O₂ é **paramagnético**.",
      ],
      answer: "σ2s² σ*2s² σ2p² π2p⁴ π*2p²; ordem 2; paramagnético, com 2 elétrons desemparelhados.",
      porque: { pergunta: "Por que os dois últimos elétrons do O₂ não formam um par?", resposta: "Porque há dois orbitais π* com a mesma energia. Um elétron em cada um, com o mesmo spin, sofre menos repulsão que os dois juntos. Por isso o O₂ é atraído por ímã, o que a estrutura de Lewis não mostra." },
    },
    {
      statement: "Ordene O₂⁺, O₂, O₂⁻ e O₂²⁻ por força de ligação e por comprimento de ligação, e diga quais são paramagnéticos.",
      steps: [
        "Elétrons de valência: O₂⁺ 11, O₂ 12, O₂⁻ 13, O₂²⁻ 14. Todos usam a mesma ordem de níveis do O₂.",
        "Os elétrons além de 10 vão para os π*: O₂⁺ tem 1 elétron em π*, O₂ tem 2, O₂⁻ tem 3, O₂²⁻ tem 4.",
        "Ligantes = 8 em todos. Antiligantes = 2 (σ*2s) + elétrons em π*: 3, 4, 5, 6.",
        "Ordens: O₂⁺ (8 − 3)/2 = 2½; O₂ 2; O₂⁻ 1½; O₂²⁻ 1.",
        "Força: O₂⁺ > O₂ > O₂⁻ > O₂²⁻. Comprimento: o inverso, O₂⁺ é a mais curta e O₂²⁻ a mais longa.",
        "Desemparelhados no par π*: 1 elétron → 1; 2 → 2; 3 → 1; 4 → 0. Paramagnéticos: O₂⁺, O₂ e O₂⁻. O peróxido O₂²⁻ é diamagnético.",
      ],
      answer: "Força: O₂⁺ > O₂ > O₂⁻ > O₂²⁻ (ordens 2½, 2, 1½, 1); comprimento na ordem inversa; paramagnéticos: O₂⁺, O₂ e O₂⁻.",
      porque: { pergunta: "Por que a ligação enfraquece do O₂⁺ para o O₂²⁻?", resposta: "Porque os elétrons que entram vão para os π*, que são antiligantes. Os ligantes ficam em 8 nos quatro casos; só os antiligantes aumentam, de 3 para 6, e a ordem cai." },
    },
    {
      statement: "O B₂ tem 6 elétrons de valência e é paramagnético. Mostre que só a ordem de níveis com mistura s-p explica isso.",
      steps: [
        "Com mistura s-p (π2p abaixo de σ2p): σ2s² σ*2s² π2p². Os 2 elétrons ficam um em cada π (Hund): 2 desemparelhados → paramagnético.",
        "Sem mistura (σ2p abaixo de π2p): σ2s² σ*2s² σ2p². O σ2p tem um orbital só, então os 2 elétrons emparelham → diamagnético.",
        "A ordem de ligação é a mesma nos dois casos: (4 − 2)/2 = 1.",
        "O experimento diz paramagnético: a ordem correta para o B₂ é a com mistura s-p.",
      ],
      answer: "Só com π2p abaixo de σ2p o B₂ fica com 2 elétrons desemparelhados; nos dois casos a ordem de ligação é 1.",
      porque: { pergunta: "Por que a ordem de ligação não decide entre os dois diagramas do B₂?", resposta: "Porque ela conta quantos elétrons são ligantes, e não em que orbital ligante eles estão: dá 1 dos dois jeitos. O que muda é o magnetismo, e é ele que separa os dois." },
    },
  ],
  simulation: {
    id: "diagrama-om",
    prompt:
      "Escolha uma molécula e **preveja** se ela é paramagnética antes de ver o diagrama. Comece pelo O₂ e pelo N₂. Depois percorra O₂⁺, O₂⁻ e O₂²⁻: o que acontece com a ordem de ligação quando entra um elétron num π*? Por fim, no B₂ e no C₂, use o botão de trocar a ordem dos níveis e veja qual ordem bate com o magnetismo medido.",
  },
  historia: {
    marcos: [
      { quando: "1925", titulo: "Hund olha para fora", texto: "Friedrich Hund publica a regra da máxima multiplicidade e observa que são os elétrons de valência, e não os internos, que ocupam os orbitais da molécula. As duas ideias estão neste tópico: Hund decide como encher os π* do $\\ce{O2}$, e os elétrons do 1s ficam de fora do diagrama." },
      { quando: "1926", titulo: "Uma equação para o elétron", texto: "Erwin Schrödinger escreve a equação de onda e recupera o espectro do hidrogênio. Ondas se somam e se cancelam. Se o elétron é descrito por uma, dois átomos próximos têm de interferir um no outro: é a semente dos orbitais ligante e antiligante." },
      { quando: "1927", titulo: "Os elétrons são da molécula", texto: "Robert Mulliken, com Hund, desenvolve a teoria do orbital molecular. A mudança é de ponto de vista: em vez de elétrons presos entre dois átomos, estados que se espalham pela molécula inteira. No mesmo ano saía a descrição rival, a ligação de valência de Heitler e London." },
      { quando: "1929", titulo: "Somar orbitais atômicos", texto: "John Lennard-Jones apresenta a aproximação usada até hoje para montar o diagrama: o orbital molecular como combinação linear de orbitais atômicos. É daí que vem a regra de que $n$ orbitais atômicos dão $n$ orbitais moleculares." },
      { quando: "1938", titulo: "A primeira conta precisa", texto: "Charles Coulson faz o primeiro cálculo preciso de uma função de onda de orbital molecular, para a molécula mais simples, o $\\ce{H2}$. Tinham se passado mais de dez anos desde a ideia. O problema não era a teoria, era a conta, feita sem computador." },
      { quando: "1951–1966", titulo: "Do papel ao computador", texto: "Clemens Roothaan e George Hall chegam, em separado, às equações que dão base firme ao método e o deixam pronto para ser programado. Em 1966 Mulliken recebe o Nobel de Química. Hoje, calcular orbitais moleculares é rotina em qualquer laboratório." },
    ],
    alegorias: [
      { titulo: "Duas ondas na mesma piscina", texto: "Jogue duas pedras. Onde as cristas se encontram, a água sobe mais: é o orbital ligante, com mais elétron entre os núcleos. Onde a crista de uma encontra o vale da outra, a água fica parada: é o plano nodal do antiligante.", ondeFalha: "na piscina as ondas passam e acabam. No orbital elas são estacionárias, e não é água que sobe: é a chance de achar o elétron. Além disso, a interferência muda a energia, e é isso que segura ou separa os átomos." },
      { titulo: "A república", texto: "Numa república, a geladeira e a sala são de todos, e não de quem dorme mais perto. Na TOM, os elétrons de valência moram na molécula. Alguns moradores ajudam a manter a casa de pé (ligantes), outros atrapalham (antiligantes), e a ordem de ligação é o saldo.", ondeFalha: "morador muda de quarto quando quer. O elétron só pode ocupar os níveis permitidos, no máximo dois por orbital, e sempre a partir do mais baixo." },
    ],
  },
  mindmap: {
    label: "Orbital molecular",
    note: "Orbitais da molécula inteira, formados pela combinação de orbitais atômicos.",
    children: [
      {
        label: "Combinação",
        note: "n orbitais atômicos → n orbitais moleculares.",
        children: [
          { label: "Ligante (σ, π)", note: "Energia menor; estabiliza." },
          { label: "Antiligante (σ*, π*)", note: "Plano nodal; energia maior; desestabiliza." },
        ],
      },
      {
        label: "Preenchimento",
        note: "Aufbau, Pauli e Hund, como nos átomos.",
        children: [
          { label: "Li₂–N₂: π abaixo de σ2p", note: "Mistura s-p." },
          { label: "O₂–Ne₂: σ2p abaixo de π", note: "Sem mistura relevante." },
        ],
      },
      {
        label: "Ordem de ligação",
        note: "(ligantes − antiligantes) / 2.",
        children: [
          { label: "0: não existe", note: "He₂, Be₂, Ne₂." },
          { label: "Maior = mais forte", note: "E mais curta." },
          { label: "Pode ser fracionária", note: "O₂⁺: 2½." },
        ],
      },
      {
        label: "Magnetismo",
        note: "Depende de elétrons desemparelhados.",
        children: [
          { label: "Paramagnética", note: "Desemparelhados: O₂, B₂." },
          { label: "Diamagnética", note: "Todos emparelhados: N₂, F₂." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Contar os elétrons do 1s junto com a valência e errar a ordem de ligação. Os pares σ1s e σ*1s se cancelam: use só a valência, ou conte os quatro.",
    "Usar a ordem de níveis do O₂ para B₂, C₂ e N₂ (ou vice-versa). A ordem de ligação sai igual, mas o magnetismo do B₂ e do C₂ sai errado.",
    "Emparelhar os elétrons num par π ou π* antes de pôr um em cada orbital: viola a regra de Hund e apaga o paramagnetismo do O₂.",
    "Esquecer que π e π* comportam 4 elétrons (são dois orbitais de mesma energia), e σ só 2.",
    "Achar que mais elétrons sempre fortalecem a ligação. Elétron em antiligante enfraquece: O₂⁻ é mais fraca que O₂.",
    "Somar em vez de subtrair na ordem de ligação, ou esquecer de dividir por 2.",
    "Confundir paramagnético (atraído pelo ímã, tem desemparelhados) com diamagnético.",
  ],
  curiosities: [
    "O oxigênio líquido é fortemente paramagnético: pode ficar suspenso entre os polos de um ímã em ferradura potente. É a demonstração clássica de que o O₂ tem elétrons desemparelhados.",
    "Robert S. Mulliken, o principal responsável pelo desenvolvimento inicial da teoria do orbital molecular, recebeu o Nobel de Química em 1966.",
    "O hélio não forma a molécula He₂ estável: na TOM, o He₂ teria tantos elétrons antiligantes quanto ligantes, e a ordem de ligação seria zero. O mesmo vale para Be₂ e Ne₂.",
  ],
  applications: [
    {
      title: "Por que o N₂ do ar é tão pouco reativo",
      text: "A ordem de ligação 3 do N₂ é a mais alta entre as diatômicas do 2º período. Quebrar essa ligação tripla custa muita energia, e por isso fixar o nitrogênio do ar exige condições duras (o processo Haber–Bosch usa alta pressão, alta temperatura e catalisador).",
    },
    {
      title: "Superóxido e peróxido",
      text: "O superóxido (O₂⁻, ordem 1½, paramagnético) e o peróxido (O₂²⁻, ordem 1, diamagnético) aparecem em compostos como NaO₂ e H₂O₂. Os elétrons extras entram em orbitais π* e enfraquecem a ligação O–O, o que ajuda a explicar por que esses compostos são oxidantes reativos.",
    },
    {
      title: "Isoeletrônicos com ligação tripla",
      text: "CO e CN⁻ têm os mesmos 10 elétrons de valência do N₂ e também ordem de ligação 3. Mesmo com orbitais desiguais (heteronucleares), a contagem de ligantes e antiligantes é a mesma.",
    },
  ],
  quiz: [
    {
      id: "orbital-molecular-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "O que caracteriza um orbital molecular antiligante?",
      options: [
        "Tem energia menor que os orbitais atômicos de origem",
        "Só pode ter um elétron",
        "Tem um plano nodal entre os núcleos e energia maior que os orbitais de origem",
        "Só existe em moléculas paramagnéticas",
      ],
      correct: 2,
      explanation:
        "No antiligante as ondas se subtraem entre os núcleos: surge um plano nodal e a energia fica acima da dos orbitais atômicos. Elétrons ali desestabilizam a molécula. Energia menor é a do ligante; o antiligante comporta 2 elétrons como qualquer orbital; e ele existe em toda molécula (vazio ou não).",
    },
    {
      id: "orbital-molecular-q6",
      kind: "mcq",
      nivel: 1,
      prompt: "Por que o He₂ não existe como molécula estável?",
      options: [
        "Porque o hélio não tem elétrons de valência",
        "Porque os dois núcleos se atraem demais",
        "Porque o hélio é um gás nobre e não tem orbitais 1s",
        "Porque os 2 elétrons no σ*1s cancelam os 2 do σ1s: ordem de ligação 0",
      ],
      correct: 3,
      explanation:
        "He₂ teria σ1s² σ*1s²: (2 − 2)/2 = 0, sem ganho de energia em relação a dois átomos separados. O hélio tem elétrons (1s²); 'gás nobre' é uma descrição, não a explicação; e núcleos se repelem.",
    },
    {
      id: "orbital-molecular-q2",
      kind: "num",
      nivel: 2,
      prompt: "Qual é a ordem de ligação do N₂?",
      answer: 3,
      tolerance: 0.01,
      explanation:
        "10 elétrons de valência: σ2s² σ*2s² π2p⁴ σ2p². Ligantes 8, antiligantes 2: (8 − 2)/2 = 3. Quem soma os do σ*2s como ligantes chega a 5; quem esquece de dividir por 2 chega a 6.",
    },
    {
      id: "orbital-molecular-q3",
      kind: "num",
      nivel: 2,
      prompt: "Qual é a ordem de ligação do íon superóxido, O₂⁻?",
      answer: 1.5,
      tolerance: 0.01,
      explanation:
        "13 elétrons de valência: σ2s² σ*2s² σ2p² π2p⁴ π*2p³. Ligantes 8, antiligantes 5: (8 − 5)/2 = 1,5. O elétron extra entrou num π* e enfraqueceu a ligação em relação ao O₂ (ordem 2).",
    },
    {
      id: "orbital-molecular-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual destas moléculas é paramagnética?",
      options: ["O₂", "F₂", "N₂", "C₂"],
      correct: 0,
      explanation:
        "O O₂ tem 2 elétrons nos π*2p, um em cada orbital: 2 desemparelhados. N₂ e F₂ têm tudo emparelhado. O C₂, com a ordem de níveis correta (mistura s-p), tem π2p⁴ completo e é diamagnético.",
    },
    {
      id: "orbital-molecular-q8",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a principal vantagem da TOM sobre a estrutura de Lewis no caso do O₂?",
      options: [
        "Prevê que o O₂ tem ligação tripla",
        "Prevê ao mesmo tempo a ligação dupla e os 2 elétrons desemparelhados (paramagnetismo)",
        "Prevê que o O₂ é diamagnético",
        "Prevê a geometria angular do O₂",
      ],
      correct: 1,
      explanation:
        "A TOM dá ordem 2 (a dupla de Lewis) e 2 elétrons desemparelhados nos π*, o que explica o O₂ líquido preso num ímã. Lewis desenha todos emparelhados. Uma diatômica é sempre linear, então não há geometria angular a prever.",
    },
    {
      id: "orbital-molecular-q5",
      kind: "mcq",
      nivel: 3,
      prompt: "Ordene a força da ligação O–O em O₂⁺, O₂ e O₂⁻.",
      options: ["O₂⁻ > O₂ > O₂⁺", "O₂ > O₂⁺ > O₂⁻", "As três são iguais: é a mesma ligação dupla", "O₂⁺ > O₂ > O₂⁻"],
      correct: 3,
      explanation:
        "Ordens: O₂⁺ 2½, O₂ 2, O₂⁻ 1½. Tirar um elétron do π* (antiligante) fortalece; pôr um enfraquece. Quem pensa que 'mais elétrons = mais ligação' inverte a ordem; a estrutura de Lewis não distingue as três.",
    },
    {
      id: "orbital-molecular-q7",
      kind: "num",
      nivel: 3,
      prompt: "Quantos elétrons desemparelhados tem o B₂ (com a ordem de níveis correta para ele)?",
      answer: 2,
      tolerance: 0.01,
      unit: "e⁻",
      explanation:
        "6 elétrons de valência; com mistura s-p: σ2s² σ*2s² π2p². Os dois elétrons nos π ficam um em cada orbital (Hund): 2 desemparelhados, e o B₂ é paramagnético, como se mede. Com a ordem do O₂ (σ2p abaixo de π) daria 0.",
    },
    {
      id: "orbital-molecular-q9",
      kind: "num",
      nivel: 3,
      prompt: "O NO tem 11 elétrons de valência. Usando a ordem de níveis das diatômicas até o N₂, qual é a ordem de ligação?",
      answer: 2.5,
      unit: "(ordem)",
      tolerance: 0.001,
      explanation:
        "São 8 elétrons ligantes (σ2s, π2p, σ2p) e 3 antiligantes (2 no σ*2s e 1 no π*2p): (8 − 3)/2 = 2,5. O elétron que sobra está num antiligante, sozinho, e por isso o NO é um radical paramagnético.",
    },
    {
      id: "orbital-molecular-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "Tirar um elétron do NO encurta a ligação (115 → 106 pm); tirar um do N₂ alonga (110 → 112 pm). Por quê?",
      options: [
        "Todo cátion é menor que a molécula neutra; o N₂ é uma exceção experimental",
        "No NO sai um elétron ligante, e no N₂, um antiligante",
        "No NO sai um elétron antiligante, e no N₂, um ligante",
        "O NO tem número ímpar de elétrons, e emparelhar sempre encurta a ligação",
      ],
      correct: 2,
      explanation:
        "O elétron mais alto do NO está num π*: sem ele a ordem sobe de 2,5 para 3. O mais alto do N₂ está num σ2p ligante: sem ele a ordem cai de 3 para 2,5. O que decide é o orbital de onde o elétron sai, e não a carga.",
    },
    {
      id: "orbital-molecular-q12",
      kind: "num",
      nivel: 4,
      prompt: "O carbeto de cálcio, CaC₂, tem o íon C₂²⁻. Qual é a ordem de ligação nesse íon?",
      answer: 3,
      unit: "(ordem)",
      tolerance: 0.001,
      explanation:
        "C₂ tem 8 elétrons de valência; com mais 2 são 10, como no N₂: ordem 3. Os dois elétrons a mais entram no σ2p, que é ligante. É por isso que, com água, o carbeto libera acetileno, H–C≡C–H.",
    },
    {
      id: "orbital-molecular-q11",
      kind: "mcq",
      nivel: 5,
      prompt: "A molécula O₂ perde um elétron com 12,1 eV, menos que o átomo O (13,6 eV). A N₂ precisa de 15,6 eV, mais que o átomo N (14,5 eV). O que explica?",
      options: [
        "O elétron sai de um π* no O₂, acima dos 2p do átomo, e de um orbital ligante no N₂, abaixo deles",
        "A ligação do O₂ é dupla, mais fraca que a tripla, e por isso solta elétrons mais fácil",
        "O O₂ é paramagnético, e elétron desemparelhado não tem energia de ligação com o núcleo",
        "O oxigênio é mais eletronegativo que o nitrogênio",
      ],
      correct: 0,
      explanation:
        "O diagrama de OM mostra a escada: antiligante fica acima dos orbitais atômicos de origem, ligante fica abaixo. Tirar do π* é mais barato que tirar do átomo; tirar do σ ou π ligante é mais caro. A força da ligação não responde: ela diz quanto custa separar os átomos, não quanto custa tirar um elétron.",
    },
    {
      id: "orbital-molecular-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "Se não houvesse mistura s-p e o σ2p ficasse abaixo do π2p em todo o 2º período, o que a TOM preveria para B₂ e C₂?",
      options: [
        "B₂ e C₂ paramagnéticas",
        "B₂ diamagnética e C₂ paramagnética, o contrário do que se mede",
        "B₂ e C₂ com ordens de ligação trocadas",
        "Nada mudaria: a ordem de ligação seria a mesma",
      ],
      correct: 1,
      explanation:
        "Sem mistura, o B₂ poria os 2 últimos elétrons juntos no σ2p, sem desemparelhados, e o C₂ poria σ2p² e um elétron em cada π2p, com 2 desemparelhados. O experimento mostra B₂ paramagnética e C₂ diamagnética. As ordens de ligação continuariam 1 e 2: só o magnetismo denuncia a ordem errada.",
    },
  ],
  problemIds: ["quimica-ordem-ligacao"],
};
