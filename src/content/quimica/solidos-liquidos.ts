import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "solidos-liquidos",
  title: "Forças Intermoleculares, Líquidos e Sólidos",
  summary:
    "Das forças entre moléculas às propriedades da matéria condensada: tensão superficial, viscosidade, pressão de vapor e Clausius-Clapeyron, os quatro tipos de sólido, células unitárias cúbicas e a ligação metálica.",
  objectives: [
    "Ordenar as forças intermoleculares e usá-las para comparar pontos de ebulição, viscosidade e tensão superficial.",
    "Explicar pressão de vapor e ponto de ebulição e aplicar a equação de Clausius-Clapeyron.",
    "Classificar sólidos em iônicos, covalentes de rede, metálicos e moleculares pelas partículas e forças, e prever propriedades.",
    "Contar átomos por célula, coordenação e empacotamento das redes cúbica simples, de corpo centrado e de face centrada.",
    "Calcular aresta, raio atômico e densidade a partir da célula unitária.",
    "Explicar condutividade, brilho e ductilidade dos metais pelo modelo do mar de elétrons e distinguir ligas substitucionais de intersticiais.",
  ],
  prerequisites: ["ligacoes-quimicas"],
  antes: [
    { tema: "Polaridade", lembrete: "Molécula polar tem um lado mais positivo e outro mais negativo. H ligado a N, O ou F permite ligação de hidrogênio." },
    { tema: "Geometria do cubo", lembrete: "Diagonal da face: a√2. Diagonal do cubo: a√3. Volume: a³." },
    { tema: "Logaritmo natural", lembrete: "Se ln x = y, então x = eʸ. E ln(a/b) = ln a − ln b." },
    { tema: "Temperatura em kelvin", lembrete: "T(K) = θ(°C) + 273,15." },
  ],
  hook: {
    question:
      "Ao nível do mar a água ferve a 100 °C. No topo do Everest, onde a pressão do ar é cerca de um terço disso, ela ferve a uma temperatura maior, menor ou igual? E numa panela de pressão?",
    answer:
      "Um líquido ferve quando a sua **pressão de vapor** iguala a pressão externa. No Everest (cerca de 34 kPa) essa pressão é atingida a uma temperatura **menor**: cerca de **71 °C**, e por isso a comida demora mais para cozinhar. Na panela de pressão a pressão interna sobe até cerca de uma atmosfera acima da ambiente, e a água só ferve perto de **120 °C**, cozinhando mais rápido. A conta é a equação de Clausius-Clapeyron, que liga a pressão de vapor à temperatura.",
  },
  sections: [
    {
      title: "Forças intermoleculares",
      body: `Forças **intermoleculares** atuam *entre* moléculas e são muito mais fracas que as ligações *dentro* delas. Mesmo assim, controlam ponto de fusão, ponto de ebulição, viscosidade, tensão superficial e solubilidade. Da mais forte para a mais fraca, em geral:

1. **Íon–dipolo:** um íon e uma molécula polar (Na⁺ cercado de água numa solução).
2. **Ligação de hidrogênio:** H ligado a N, O ou F, atraído por um par livre de N, O ou F de outra molécula.
3. **Dipolo–dipolo:** entre moléculas polares.
4. **Dipolo–dipolo induzido:** uma molécula polar distorce a nuvem eletrônica de uma apolar.
5. **Dispersão de London:** dipolos instantâneos; existem em **todas** as moléculas e crescem com o número de elétrons (polarizabilidade) e com a área de contato.

A ordem 'em geral' tem exceções: moléculas grandes e apolares podem ter forças de London maiores que a dipolo–dipolo de moléculas pequenas. O I₂ é sólido à temperatura ambiente e o HCl é gás.

> "Semelhante dissolve semelhante": substâncias polares se dissolvem em solventes polares, e apolares em apolares, porque as forças entre as moléculas misturadas são parecidas com as de antes.`,
    },
    {
      title: "Propriedades dos líquidos",
      body: `- **Tensão superficial:** energia necessária para aumentar a área da superfície. As moléculas da superfície têm vizinhos só de um lado e são puxadas para dentro; o líquido tende a ter a menor área possível (gotas esféricas). Cresce com as forças intermoleculares e é alta na água.
- **Viscosidade:** resistência ao escoamento. **Aumenta** com as forças intermoleculares e com o tamanho e o entrelaçamento das moléculas; **diminui** com a temperatura.
- **Capilaridade:** a água sobe num tubo fino de vidro porque a adesão (água–vidro) supera a coesão (água–água); o mercúrio, ao contrário, desce.
- **Pressão de vapor:** num recipiente fechado, a pressão do vapor em equilíbrio com o líquido. Cresce com a temperatura e é **menor** quanto **mais fortes** as forças intermoleculares (o líquido é menos volátil).
- **Ponto de ebulição:** a temperatura em que a pressão de vapor iguala a pressão externa. O **ponto de ebulição normal** é o valor a 1 atm (101,325 kPa).`,
      pausa: { pergunta: "Por que a gota de água é redonda?", resposta: "Porque as moléculas da superfície são puxadas para dentro, e o líquido procura a menor área possível. Para o mesmo volume, a esfera é a forma de menor superfície." },
    },
    {
      title: "Equação de Clausius-Clapeyron",
      body: `A pressão de vapor cresce exponencialmente com a temperatura. Entre dois pontos:

$$ \\ln \\dfrac{P_2}{P_1} = -\\dfrac{\\Delta H_{\\text{vap}}}{R} \\left(\\dfrac{1}{T_2} - \\dfrac{1}{T_1}\\right)

ΔHvap é a entalpia de vaporização (J/mol), R = 8,314 J/(mol·K) e as temperaturas **em kelvin**. Usos:

- **Ponto de ebulição a outra pressão:** com (P₁, T₁) = (101,325 kPa, ponto de ebulição normal), isole 1/T₂.
- **Pressão de vapor a outra temperatura.**
- **ΔHvap a partir de duas medidas** de pressão de vapor.

Exemplo: água (ΔHvap = 40,7 kJ/mol, ebulição normal a 373,15 K) a 34 kPa, a pressão no topo do Everest:

$$ \\dfrac{1}{T_2} = \\dfrac{1}{373{,}15} - \\dfrac{8{,}314}{40\\,700} \\ln \\dfrac{34}{101{,}325} = 2{,}903 \\times 10^{-3}\\ \\text{K}^{-1}
$$ T_2 = 344{,}5\\ \\text{K} \\approx 71\\,^\\circ\\text{C}

> A equação supõe ΔHvap constante. Longe do ponto de referência o erro cresce: para a água a 50 °C ela dá 13,3 kPa, e o valor medido é cerca de 12,3 kPa.`,
      pausa: { pergunta: "Numa panela de pressão a água ferve acima ou abaixo de 100 °C?", resposta: "Acima. Para ferver, a pressão de vapor tem de igualar a pressão em volta. Com 2 atm lá dentro, isso só acontece perto de 120 °C, e a comida cozinha mais depressa." },
    },
    {
      title: "Quatro tipos de sólido",
      body: `Sólidos **cristalinos** têm arranjo ordenado e repetitivo; **amorfos** (vidro, muitos plásticos) não têm ordem de longo alcance e amolecem numa faixa de temperatura em vez de fundir num ponto. Os cristalinos se classificam pelas partículas e pelas forças que as unem:

- **Iônicos** (NaCl, MgO): íons unidos por atração eletrostática. Duros, quebradiços, ponto de fusão alto; conduzem eletricidade fundidos ou em solução, não no estado sólido.
- **Covalentes de rede** (diamante, SiO₂, SiC): átomos unidos por ligações covalentes numa rede contínua. Muito duros, ponto de fusão altíssimo, em geral isolantes (o grafite é a exceção conhecida).
- **Metálicos** (Fe, Cu, Al): cátions num mar de elétrons. Conduzem calor e eletricidade, têm brilho, são dúcteis e maleáveis; ponto de fusão de moderado a muito alto.
- **Moleculares** (gelo, CO₂ sólido, I₂, açúcar): moléculas unidas por forças intermoleculares. Macios, ponto de fusão baixo, não conduzem.

> Para classificar, pergunte o que ocupa os pontos da rede (íons, átomos ou moléculas) e o que os segura ali.`,
    },
    {
      title: "Célula unitária e redes cúbicas",
      body: `A **célula unitária** é o menor bloco que, repetido nas três direções, reconstrói o cristal. Existem 7 sistemas cristalinos e 14 redes de Bravais; aqui ficam as três cúbicas dos metais.

Um átomo no **vértice** é compartilhado por 8 células (conta ⅛), um na **face** por 2 (conta ½) e um no **centro** pertence só àquela célula:

- **Cúbica simples (CS):** 8 × ⅛ = **1 átomo**; coordenação **6**; contato na aresta: **a = 2r**; empacotamento **52 %**. Só o polônio (forma α) cristaliza assim.
- **Cúbica de corpo centrado (CCC):** 8 × ⅛ + 1 = **2 átomos**; coordenação **8**; contato na diagonal do cubo: **a√3 = 4r**; empacotamento **68 %**. Fe (α), Na, W, Cr.
- **Cúbica de face centrada (CFC):** 8 × ⅛ + 6 × ½ = **4 átomos**; coordenação **12**; contato na diagonal da face: **a√2 = 4r**; empacotamento **74 %**. Cu, Al, Ag, Au, Ni, Pb.

O **empacotamento** é a fração do volume da célula ocupada pelas esferas: Z · (4/3)πr³ / a³. Ele não depende do tamanho do átomo, só da rede. A **hexagonal compacta** (Mg, Zn, Ti) também chega a 74 % com coordenação 12: CFC e hexagonal compacta são as duas formas de empilhar esferas iguais da maneira mais densa possível.`,
      pausa: { pergunta: "Quantos átomos inteiros cabem numa célula cúbica de face centrada?", resposta: "Quatro: 8 vértices valendo 1/8 dão 1, e 6 faces valendo 1/2 dão 3. Cada átomo é dividido com as células vizinhas." },
    },
    {
      title: "Densidade a partir da célula",
      body: `A massa da célula é a dos Z átomos dentro dela; o volume é a³:

$$ \\rho = \\dfrac{Z\\,M}{N_A\\,a^3}

com M em g/mol, N_A = 6,022 × 10²³ mol⁻¹ e a em **cm** (1 pm = 10⁻¹⁰ cm). A aresta a vem da difração de raios X; com ela se obtém o raio atômico (pela relação de contato da rede) e a densidade, e dá até para descobrir N_A ou a massa molar de um metal desconhecido.

Exemplo, cobre (CFC, a = 361,49 pm, M = 63,546 g/mol): a³ = (3,6149 × 10⁻⁸ cm)³ = 4,724 × 10⁻²³ cm³, então ρ = 4 × 63,546 / (6,022 × 10²³ × 4,724 × 10⁻²³) = **8,94 g/cm³** (tabelado: 8,96 g/cm³).

> O erro mais comum é a conversão de unidade: em pm³ o número sai 10³⁰ vezes maior. Converta a aresta para cm **antes** de elevar ao cubo.`,
    },
    {
      title: "Ligação metálica",
      body: `No **modelo do mar de elétrons**, os metais são uma rede de cátions imersos nos elétrons de valência, que ficam **deslocalizados** pelo cristal todo. Esse modelo explica as propriedades típicas:

- **Condutividade elétrica e térmica:** os elétrons deslocalizados se movem livremente.
- **Brilho:** os elétrons livres absorvem e reemitem luz de muitas frequências.
- **Ductilidade e maleabilidade:** os planos de cátions deslizam uns sobre os outros sem quebrar ligações direcionais, porque o mar de elétrons acompanha. Num sólido iônico, o deslizamento põe íons de mesma carga lado a lado e o cristal quebra.

O modelo mais completo é o de **bandas**: os orbitais de muitos átomos formam bandas quase contínuas de níveis; num metal a banda de valência está parcialmente cheia e os elétrons mudam de nível com pouca energia.

**Ligas** misturam metais (ou um metal e um não metal):

- **Substitucional:** átomos de tamanhos parecidos trocam de lugar na rede (latão: Cu e Zn).
- **Intersticial:** átomos pequenos ocupam os vãos entre os maiores (aço: C nos interstícios do Fe). Os intrusos travam o deslizamento dos planos, e a liga fica mais dura e menos dúctil que o metal puro.`,
    },
  ],
  workedExamples: [
    {
      statement: "O tungstênio cristaliza numa rede cúbica de corpo centrado com aresta a = 316,52 pm. Calcule o raio atômico e a densidade. (M = 183,84 g/mol)",
      steps: [
        "Na CCC os átomos se tocam ao longo da diagonal do cubo: a√3 = 4r.",
        "r = a√3 / 4 = 316,52 × 1,7321 / 4 = 137,1 pm.",
        "A célula CCC contém 2 átomos (8 × ⅛ + 1).",
        "a em cm: 316,52 pm = 3,1652 × 10⁻⁸ cm, e a³ = 3,171 × 10⁻²³ cm³.",
        "ρ = Z · M / (N_A · a³) = 2 × 183,84 / (6,022 × 10²³ × 3,171 × 10⁻²³) = 19,25 g/cm³.",
        "Conferência: o valor tabelado do tungstênio é 19,25 g/cm³.",
      ],
      answer: "r ≈ 137,1 pm e ρ ≈ 19,25 g/cm³.",
      porque: { pergunta: "Por que o contato na CCC é na diagonal do cubo, e não na aresta?", resposta: "Porque o átomo do centro encosta nos dos vértices, e eles estão na direção da diagonal. Na aresta os átomos não se tocam: ela mede cerca de 2,3 raios, mais que os 2r de dois átomos encostados." },
    },
    {
      statement: "Um metal desconhecido forma rede cúbica de face centrada com a = 408,6 pm e densidade 10,5 g/cm³. Qual é a massa molar? Que metal deve ser?",
      steps: [
        "Isole M em ρ = Z · M / (N_A · a³): M = ρ · N_A · a³ / Z.",
        "a = 4,086 × 10⁻⁸ cm, e a³ = 6,822 × 10⁻²³ cm³.",
        "CFC: Z = 4.",
        "M = 10,5 × 6,022 × 10²³ × 6,822 × 10⁻²³ / 4 = 107,8 g/mol.",
        "A massa molar da prata é 107,87 g/mol, e a prata é CFC: o metal deve ser a prata.",
      ],
      answer: "M ≈ 108 g/mol: prata.",
      porque: { pergunta: "Por que a aresta foi passada para centímetros antes de elevar ao cubo?", resposta: "Porque a densidade está em g/cm³, e a unidade também é elevada ao cubo: 1 pm = 10⁻¹⁰ cm, mas 1 pm³ = 10⁻³⁰ cm³. Converter depois, só com 10⁻¹⁰, é o erro mais comum aqui." },
    },
    {
      statement: "A pressão de vapor da água é 101,325 kPa a 100 °C e 47,4 kPa a 80 °C. Estime ΔHvap pela equação de Clausius-Clapeyron.",
      steps: [
        "Temperaturas em kelvin: T₁ = 373,15 K e T₂ = 353,15 K.",
        "ln(P₂/P₁) = ln(47,4 / 101,325) = −0,7596.",
        "1/T₂ − 1/T₁ = 1/353,15 − 1/373,15 = 1,518 × 10⁻⁴ K⁻¹.",
        "ΔHvap = −R · ln(P₂/P₁) / (1/T₂ − 1/T₁) = −8,314 × (−0,7596) / 1,518 × 10⁻⁴ = 4,16 × 10⁴ J/mol.",
        "ΔHvap ≈ 41,6 kJ/mol, perto dos 40,7 kJ/mol tabelados no ponto de ebulição (ΔHvap cresce um pouco quando a temperatura cai).",
      ],
      answer: "ΔHvap ≈ 41,6 kJ/mol.",
      porque: { pergunta: "Por que dá para achar ΔHvap com duas medidas só?", resposta: "Porque ln P contra 1/T é uma reta, e dois pontos definem uma reta. A inclinação dela é −ΔHvap/R." },
    },
  ],
  simulation: {
    id: "celula-unitaria",
    prompt:
      "Escolha um metal e **preveja** quantos átomos pertencem à célula antes de ver a conta. Passe por um de cada rede (Po, Fe, Cu). Compare a densidade calculada a partir da aresta com a tabelada: por que bate tão bem? Repare que o empacotamento não muda entre metais da mesma rede, mas a densidade muda muito (Al × Au).",
  },
  moreSimulations: [
    {
      id: "pressao-vapor",
      prompt:
        "**Preveja** a temperatura de ebulição da água no topo do Everest. Depois teste a panela de pressão e arraste a pressão: a curva é a pressão de vapor, e o líquido ferve onde ela cruza a linha da pressão externa. Troque para o etanol: por que a curva dele fica acima da da água?",
    },
  ],
  historia: {
    marcos: [
      { quando: "1611", titulo: "Kepler e o floco de neve", texto: "Johannes Kepler dá a um amigo um livrinho de Ano-Novo sobre a neve de seis pontas. A hipótese dele: o floco é hexagonal porque a água é feita de esferas pequenas, empilhadas de um jeito regular. A ideia de que a forma de fora vem do arranjo de dentro estava ali, sem prova possível." },
      { quando: "1669", titulo: "Steno mede ângulos", texto: "Nicolas Steno compara cristais do mesmo material e nota que o tamanho e o número de faces mudam, mas os ângulos entre faces correspondentes são sempre os mesmos. É a primeira lei da cristalografia, e ela só faz sentido se houver uma ordem escondida." },
      { quando: "1784", titulo: "Haüy empilha tijolinhos", texto: "René Just Haüy mostra que toda face de um cristal pode ser montada empilhando blocos idênticos, com degraus pequenos demais para se ver. É o começo da célula unitária deste tópico: um pedaço que, repetido, reconstrói o cristal inteiro." },
      { quando: "1850", titulo: "Bravais conta as redes", texto: "Auguste Bravais prova que há só 14 maneiras de repetir pontos no espaço com regularidade. As três cúbicas que se estudam aqui estão entre elas. A matemática das redes ficou pronta mais de sessenta anos antes de alguém ver uma." },
      { quando: "1912", titulo: "Raios X atravessam o cristal", texto: "Numa conversa com Paul Ewald num parque de Munique, Max von Laue percebe que os raios X podem ter comprimento de onda parecido com a distância entre os átomos. Com Walter Friedrich e Paul Knipping, ele faz o teste e aparece uma figura de manchas: o cristal era mesmo uma grade regular." },
      { quando: "1913", titulo: "Os Bragg abrem o sal de cozinha", texto: "William Lawrence Bragg acha a lei que liga as manchas à distância entre planos, e com o pai, William Henry, resolve a estrutura do $\\ce{NaCl}$. A surpresa: cada íon tem seis vizinhos iguais, e não há molécula de NaCl. Em 1915 os dois dividem o Nobel de Física." },
    ],
    alegorias: [
      { titulo: "Laranjas na feira", texto: "O feirante que quer pôr mais laranjas na banca as encaixa nos vãos da camada de baixo. Sem saber, ele faz o empacotamento mais denso, 74 %, o do cobre e o do alumínio. Empilhar uma laranja exatamente em cima da outra seria a cúbica simples: 52 %, e a pilha cai.", ondeFalha: "a laranja é dura e tem borda. O átomo não tem superfície definida: o raio é a metade da distância entre vizinhos. E o que mantém os átomos no lugar é a ligação, e não a gravidade." },
      { titulo: "A festa com a porta aberta", texto: "Numa festa, sai gente o tempo todo, e quem está fora também entra. Quando a saída e a entrada empatam, a calçada fica com um número constante de pessoas. É a pressão de vapor: moléculas escapam do líquido e voltam, até empatar. Música mais animada lá dentro, forças mais fortes, menos gente na calçada.", ondeFalha: "na festa, dobrar a calçada não muda a vontade de sair. No frasco fechado, com mais espaço, evapora mais líquido até a pressão voltar ao mesmo valor. E quem manda na saída é a temperatura, não a vontade." },
    ],
  },
  mindmap: {
    label: "Matéria condensada",
    note: "Líquidos e sólidos: partículas próximas, unidas por forças.",
    children: [
      {
        label: "Forças intermoleculares",
        note: "Entre moléculas; bem mais fracas que as ligações.",
        children: [
          { label: "Ligação de H", note: "H em N, O ou F." },
          { label: "Dipolo–dipolo", note: "Moléculas polares." },
          { label: "London", note: "Todas; crescem com nº de e⁻." },
        ],
      },
      {
        label: "Líquidos",
        note: "Propriedades controladas pelas forças.",
        children: [
          { label: "Tensão e viscosidade", note: "Crescem com as forças." },
          { label: "Pressão de vapor", note: "Cai com forças fortes; sobe com T." },
          { label: "Clausius-Clapeyron", note: "ln(P₂/P₁) = −ΔH/R (1/T₂ − 1/T₁)." },
        ],
      },
      {
        label: "Tipos de sólido",
        note: "Pelas partículas e forças.",
        children: [
          { label: "Iônico · covalente", note: "NaCl · diamante, SiO₂." },
          { label: "Metálico · molecular", note: "Cu · gelo, I₂." },
        ],
      },
      {
        label: "Redes cúbicas",
        note: "ρ = Z·M / (N_A·a³).",
        children: [
          { label: "CS: 1 átomo, 52 %", note: "a = 2r; coordenação 6." },
          { label: "CCC: 2 átomos, 68 %", note: "a√3 = 4r; coordenação 8." },
          { label: "CFC: 4 átomos, 74 %", note: "a√2 = 4r; coordenação 12." },
        ],
      },
      {
        label: "Ligação metálica",
        note: "Cátions num mar de elétrons.",
        children: [
          { label: "Conduz, brilha, deforma", note: "Elétrons deslocalizados." },
          { label: "Ligas", note: "Substitucional ou intersticial." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Achar que ferver quebra ligações covalentes. Ferver separa moléculas: vence as forças intermoleculares.",
    "Dizer que forças intermoleculares fortes aumentam a pressão de vapor. É o contrário: o líquido evapora menos.",
    "Usar °C na equação de Clausius-Clapeyron. As temperaturas vão em kelvin.",
    "Contar um átomo do vértice inteiro: ele vale ⅛ na célula (e o da face vale ½).",
    "Trocar as relações de contato: CS na aresta (a = 2r), CCC na diagonal do cubo (a√3 = 4r), CFC na diagonal da face (a√2 = 4r).",
    "Elevar a aresta ao cubo em pm e dividir com N_A sem converter para cm: a densidade sai 10³⁰ vezes errada.",
    "Classificar SiO₂ como molecular por causa da fórmula. É covalente de rede: não existem moléculas de SiO₂ isoladas no quartzo.",
    "Pensar que o empacotamento depende do tamanho do átomo. Depende só da rede.",
  ],
  curiosities: [
    "O polônio, na forma α, é o único elemento conhecido que cristaliza em rede cúbica simples com um átomo por ponto da rede, com aresta de 335,2 pm.",
    "O gálio funde a 29,76 °C, abaixo da temperatura do corpo humano, e esse ponto de fusão é usado como referência de temperatura.",
    "O tungstênio tem o ponto de fusão mais alto de todos os elementos conhecidos: 3 422 °C à pressão padrão.",
    "William Lawrence Bragg dividiu com o pai o Nobel de Física de 1915 pela análise de estruturas cristalinas com raios X, aos 25 anos. É até hoje o mais jovem laureado do Nobel em ciências.",
    "Os insetos do gênero Gerridae (alfaiates, ou patinadores) andam sobre a água graças à alta tensão superficial dela e às pernas longas e hidrofóbicas.",
  ],
  applications: [
    {
      title: "Panela de pressão",
      text: "A válvula mantém a pressão interna cerca de uma atmosfera acima da ambiente. Pela equação de Clausius-Clapeyron, a água só ferve perto de 120 °C (o valor citado para panelas de pressão vai de 100 a 121 °C), e o cozimento leva entre metade e um quarto do tempo.",
    },
    {
      title: "Aço: liga intersticial",
      text: "Átomos de carbono, bem menores que os de ferro, ocupam os vãos da rede do ferro. Eles travam o deslizamento dos planos de átomos, e o aço fica muito mais duro e resistente que o ferro puro, ao custo de alguma ductilidade.",
    },
    {
      title: "Diamante em ferramentas de corte",
      text: "Sólido covalente de rede: cada C ligado a quatro outros numa rede contínua. Tem a maior dureza e a maior condutividade térmica entre os materiais naturais, por isso é usado em ferramentas de corte e de polimento.",
    },
  ],
  quiz: [
    {
      id: "solidos-liquidos-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual destas substâncias tem o maior ponto de ebulição?",
      options: ["CH₄", "H₂S", "Ne", "H₂O"],
      correct: 3,
      explanation:
        "A água forma ligações de hidrogênio (H ligado a O), as forças intermoleculares mais fortes da lista. O H₂S é polar mas quase não forma ligação de H; CH₄ e Ne têm só forças de London fracas. Massa molar maior (H₂S) não basta quando a força dominante é outra.",
    },
    {
      id: "solidos-liquidos-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "O quartzo (SiO₂) é duro e funde acima de 1 600 °C. Que tipo de sólido ele é?",
      options: ["Molecular", "Iônico", "Covalente de rede", "Metálico"],
      correct: 2,
      explanation:
        "Cada Si se liga covalentemente a 4 O e cada O a 2 Si, numa rede contínua: não há moléculas de SiO₂ isoladas. Dureza e fusão altíssima são típicas de sólido covalente de rede. 'Molecular' é a confusão com o CO₂, cuja fórmula parece a mesma mas forma moléculas.",
    },
    {
      id: "solidos-liquidos-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "O que acontece com a viscosidade de um óleo quando ele é aquecido?",
      options: ["Diminui, porque a agitação térmica vence mais facilmente as forças intermoleculares", "Aumenta, porque as moléculas se agitam mais", "Não muda: viscosidade é constante", "Primeiro aumenta e depois diminui"],
      correct: 0,
      explanation:
        "Com mais energia cinética as moléculas deslizam umas sobre as outras com mais facilidade: a viscosidade cai (por isso o óleo de cozinha escorre melhor quente). 'Aumenta' confunde agitação com atrito; a viscosidade depende da temperatura.",
    },
    {
      id: "solidos-liquidos-q9",
      kind: "mcq",
      nivel: 1,
      prompt: "No aço, átomos de carbono ocupam os vãos entre os átomos de ferro. Que tipo de liga é essa?",
      options: ["Substitucional", "Intersticial", "Composto iônico", "Sólido molecular"],
      correct: 1,
      explanation:
        "Átomos pequenos nos interstícios da rede do metal formam uma liga intersticial. Na substitucional, átomos de tamanho parecido trocam de lugar (latão: Cu e Zn).",
    },
    {
      id: "solidos-liquidos-q3",
      kind: "num",
      nivel: 2,
      prompt: "Quantos átomos pertencem a uma célula unitária cúbica de face centrada?",
      answer: 4,
      tolerance: 0.01,
      unit: "átomos",
      explanation:
        "8 vértices × ⅛ + 6 faces × ½ = 1 + 3 = 4. Quem conta 14 está somando átomos inteiros, sem dividir os que são compartilhados com as células vizinhas.",
    },
    {
      id: "solidos-liquidos-q4",
      kind: "num",
      nivel: 2,
      prompt: "Qual é a eficiência de empacotamento da rede cúbica de corpo centrado?",
      answer: 0.680175,
      alternativas: ["π√3/8", "π√2/6", "π/6", "π√3/16"],
      tolerance: 0.01,
      explanation:
        "Z = 2 e a√3 = 4r: 2 · (4/3)πr³ / (4r/√3)³ = π√3/8, ou 68 %. A CS tem π/6, 52 %, e a CFC, π√2/6, 74 %. Contar um átomo só por célula dá π√3/16.",
    },
    {
      id: "solidos-liquidos-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que os metais conduzem eletricidade no estado sólido e o NaCl não?",
      options: [
        "Porque os metais têm íons livres",
        "Porque os metais têm ligações de hidrogênio",
        "Porque o NaCl é covalente",
        "Porque nos metais os elétrons de valência estão deslocalizados e se movem livremente pelo cristal",
      ],
      correct: 3,
      explanation:
        "No metal, os elétrons do mar eletrônico se movem com um campo aplicado. No NaCl sólido os íons estão presos na rede, e só conduzem quando ficam livres (fundido ou em solução). O NaCl é iônico, não covalente.",
    },
    {
      id: "solidos-liquidos-q7",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o número de coordenação (vizinhos mais próximos) de um átomo numa rede cúbica de corpo centrado?",
      answer: 8,
      tolerance: 0.01,
      explanation:
        "O átomo do centro toca os 8 dos vértices (ao longo das diagonais do cubo). Na CS são 6 e na CFC 12.",
    },
    {
      id: "solidos-liquidos-q8",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que a comida cozinha mais rápido numa panela de pressão?",
      options: [
        "Porque a pressão quebra as moléculas dos alimentos",
        "Porque a água ferve mais cedo, a uma temperatura menor",
        "Porque com pressão maior a água só ferve numa temperatura maior, perto de 120 °C",
        "Porque o vapor não escapa e a água não ferve",
      ],
      correct: 2,
      explanation:
        "A água ferve quando a pressão de vapor iguala a externa. Com cerca de 1 atm a mais, isso só ocorre perto de 120 °C, e a água líquida mais quente cozinha mais rápido. 'Ferve mais cedo' é o que acontece no alto de uma montanha, com pressão menor.",
    },
    {
      id: "solidos-liquidos-q10",
      kind: "mcq",
      nivel: 3,
      prompt: "O pentano e o neopentano têm a mesma fórmula, C₅H₁₂, mas fervem a 36 °C e a 9,5 °C. O que explica a diferença?",
      options: [
        "O pentano é comprido e encosta mais nas vizinhas; o neopentano é quase uma bola e tem menos área de contato",
        "O pentano é polar, e o neopentano é apolar",
        "O pentano forma ligações de hidrogênio",
        "O neopentano tem ligações C–C mais fracas, que se quebram antes",
      ],
      correct: 0,
      explanation:
        "As duas são apolares, com o mesmo número de elétrons, e só têm forças de London, que crescem com a área de contato. C–H não faz ligação de hidrogênio. E ferver não quebra ligação C–C: só separa as moléculas umas das outras.",
    },
    {
      id: "solidos-liquidos-q11",
      kind: "num",
      nivel: 3,
      prompt: "O NaCl tem 4 pares Na⁺/Cl⁻ por célula cúbica, com aresta de 564,0 pm. Qual é a densidade, em g/cm³? (M = 58,44 g/mol; N_A = 6,022 × 10²³ mol⁻¹)",
      answer: 2.164,
      unit: "g/cm³",
      tolerance: 0.005,
      explanation:
        "a³ = (5,640 × 10⁻⁸ cm)³ = 1,794 × 10⁻²² cm³. ρ = 4 × 58,44 / (6,022 × 10²³ × 1,794 × 10⁻²²) ≈ 2,16 g/cm³, igual ao valor medido. Usar 8 no lugar de 4 conta os íons em vez dos pares e dobra o resultado.",
    },
    {
      id: "solidos-liquidos-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "Um frasco fechado tem água líquida em equilíbrio com o vapor. Dobra-se o volume do frasco, a temperatura constante, e ainda sobra líquido. Depois de um tempo, a pressão do vapor é:",
      options: [
        "metade da de antes, pela lei de Boyle",
        "a mesma de antes",
        "o dobro, porque evaporou mais água",
        "um valor entre a metade e a de antes",
      ],
      correct: 1,
      explanation:
        "Enquanto houver líquido, evapora água até a pressão voltar ao valor de equilíbrio, que só depende da temperatura. Boyle vale para uma quantidade fixa de gás, e aqui a quantidade de vapor dobra. Só quando o líquido acaba a pressão começa a cair com o volume.",
    },
    {
      id: "solidos-liquidos-q13",
      kind: "num",
      nivel: 4,
      prompt: "Uma sala fechada de 30 m³ está a 25 °C com umidade relativa de 40 %. Quantos gramas de água evaporam até o ar ficar saturado? (pressão de vapor da água a 25 °C: 3,17 kPa; R = 8,314 J/(mol·K); M = 18,02 g/mol)",
      answer: 414.8,
      unit: "g",
      tolerance: 0.01,
      explanation:
        "Faltam 60 % da pressão de vapor: 0,60 × 3170 = 1902 Pa. n = PV/RT = 1902 × 30/(8,314 × 298,15) ≈ 23,0 mol, ou 415 g. Um balde com 1 kg de água não seca nessa sala. Usar 3170 Pa inteiros ignora o vapor que já estava no ar.",
    },
    {
      id: "solidos-liquidos-q14",
      kind: "num",
      nivel: 5,
      prompt: "A 912 °C o ferro passa de CCC para CFC. Se o raio dos átomos não mudasse, quanto o volume diminuiria, em %?",
      answer: 8.14,
      unit: "%",
      tolerance: 0.01,
      explanation:
        "Volume por átomo. CCC: a = 4r/√3, e a³/2 = 6,158 r³. CFC: a = 2√2·r, e a³/4 = 5,657 r³. Variação: 5,657/6,158 − 1 = −8,1 %. Pelos empacotamentos dá no mesmo: 1 − 0,680/0,740. A contração real é menor, porque o raio cresce um pouco quando a coordenação vai de 8 para 12.",
    },
    {
      id: "solidos-liquidos-q15",
      kind: "num",
      nivel: 5,
      prompt: "No ferro CFC (raio atômico de 127 pm), o maior vão entre os átomos fica no centro da célula, cercado por 6 átomos. Qual é o raio, em pm, da maior esfera que cabe ali sem empurrar os vizinhos?",
      answer: 52.6,
      unit: "pm",
      tolerance: 0.01,
      explanation:
        "Na aresta da célula cabem dois raios de ferro e o diâmetro do vão: a = 2R + 2r. Como a = 2√2·R, r = (√2 − 1)·R = 0,414 × 127 ≈ 52,6 pm. O carbono tem raio de cerca de 77 pm: ele entra, mas deforma a rede, e é essa deformação que endurece o aço.",
    },
  ],
  problemIds: ["quimica-densidade-cristal"],
};
