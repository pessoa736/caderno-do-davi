import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "roteamento-interior",
  title: "Roteamento Interior: RIP, OSPF e IS-IS",
  summary:
    "Dentro de um sistema autônomo, os roteadores descobrem caminhos por vetor de distância (RIP, que confia no que os vizinhos dizem) ou por estado de enlace (OSPF e IS-IS, em que cada um monta o mapa inteiro e roda Dijkstra).",
  objectives: [
    "Diferenciar IGP de EGP e vetor de distância de estado de enlace.",
    "Explicar a contagem ao infinito do RIP e como split horizon e poison reverse a atenuam.",
    "Calcular o custo OSPF de uma interface (referência ÷ banda) e o custo de um caminho.",
    "Executar Dijkstra à mão numa topologia pequena e obter o caminho escolhido pelo OSPF.",
    "Explicar áreas OSPF (área 0) e o papel de DR/BDR, e comparar OSPF com IS-IS.",
  ],
  hook: {
    question:
      "R1 alcança R5 por dois caminhos: R1–R2–R5, com 2 saltos mas o primeiro enlace lento (custo OSPF 10), ou R1–R3–R4–R2–R5, com 4 saltos todos rápidos (custo 1 cada). RIP e OSPF escolhem o mesmo caminho?",
    answer:
      "**Não.** O **RIP** conta só **saltos**: R1–R2–R5 tem 2, contra 4, e ele escolhe o caminho pelo enlace lento. O **OSPF** soma **custos** derivados da banda: R1–R2–R5 custa 10 + 1 = 11, e R1–R3–R4–R2–R5 custa 1 + 1 + 1 + 1 = 4. Ele escolhe o caminho mais longo em saltos e mais rápido de fato. A métrica define o que \"melhor caminho\" significa, e é a principal razão de o RIP ter sumido das redes de produção.",
  },
  sections: [
    {
      title: "IGP × EGP e o sistema autônomo",
      body: `Um **sistema autônomo (AS)** é um conjunto de redes sob **uma única administração técnica**, com política de roteamento própria: a rede de um provedor, de uma universidade, de uma empresa. É identificado por um **ASN**.

- **IGP (Interior Gateway Protocol):** roteamento **dentro** do AS. O objetivo é técnico: achar o melhor caminho e convergir rápido. Exemplos: RIP, OSPF, IS-IS e EIGRP (da Cisco).
- **EGP (Exterior Gateway Protocol):** roteamento **entre** ASes. O objetivo é de **política**: quem paga quem, quem confia em quem. O único em uso é o **BGP**.

**Convergência** é o tempo até todos os roteadores terem de novo uma visão consistente depois de uma mudança, como um enlace que cai. Durante a convergência pode haver laços e perda de pacotes, e por isso convergir rápido importa.

**Distância administrativa:** quando dois protocolos oferecem rota para o mesmo destino, o roteador prefere a fonte mais confiável. Valores típicos da Cisco: conectada 0, estática 1, eBGP 20, OSPF 110, IS-IS 115, RIP 120. Menor vence.`,
    },
    {
      title: "Vetor de distância e o RIP",
      body: `No **vetor de distância**, cada roteador conhece só a **distância** e o **próximo salto** para cada destino, e periodicamente envia sua tabela aos vizinhos. É o \"roteamento por boato\". A atualização segue Bellman-Ford:

$$ D(x \\to y) = \\min_{v\\ \\in\\ \\text{vizinhos}} \\left\\{ c(x,v) + D(v \\to y) \\right\\}

**RIP** (RIPv2, RFC 2453):

- métrica = **número de saltos**; **16 = infinito** (inalcançável), então o diâmetro máximo é 15 saltos;
- envia a tabela inteira a cada **30 s**, para o multicast 224.0.0.9 no RIPv2. O RIPv2 leva máscara (CIDR) e autenticação, que o RIPv1 não tinha.

**Contagem ao infinito:** se a rede atrás de A cai, B pode \"ouvir\" de C que C ainda chega lá, sem saber que o caminho de C passava pelo próprio B. B e C passam a anunciar distâncias crescentes um ao outro, 3, 4, 5…, até 16. Com atualizações a cada 30 s, isso leva minutos.

**Remédios:** **split horizon** (não anunciar uma rota de volta pela interface de onde ela veio); **poison reverse** (anunciá-la de volta com métrica 16); **triggered updates** (avisar a mudança na hora); e temporizadores de **hold-down**.`,
    },
    {
      title: "Estado de enlace e o OSPF",
      body: `No **estado de enlace**, cada roteador monta o **mapa completo** da topologia e calcula sozinho os caminhos:

1. descobre vizinhos com pacotes **Hello**;
2. **inunda** (flooding) a área com **LSAs**, que descrevem seus enlaces e custos;
3. todos ficam com a mesma **LSDB** (base de estado de enlace);
4. cada um roda **Dijkstra (SPF)** a partir de si mesmo;
5. a árvore de menor custo dá o próximo salto de cada destino.

**OSPFv2** (RFC 2328). O custo de uma interface é:

$$ \\text{custo} = \\dfrac{\\text{largura de referência}}{\\text{banda da interface}} \\quad (\\text{referência padrão } 100\\ \\text{Mb/s};\\ \\text{mínimo } 1)

Ex.: 10 Mb/s → 10; 100 Mb/s → 1; 1 Gb/s → 1. Com a referência padrão, 1 Gb/s e 10 Gb/s ficam **empatados** em 1, e por isso redes modernas aumentam a referência, por exemplo para 10 Gb/s. O custo de um caminho é a **soma** dos custos das interfaces de saída.

**Áreas:** a **área 0 (backbone)** liga todas as outras, e o tráfego entre áreas passa por ela. O **ABR** fica na fronteira entre áreas; o **ASBR** injeta rotas externas. Dividir em áreas limita o flooding e o tamanho da LSDB.

**DR/BDR:** num segmento de acesso múltiplo (Ethernet) com n roteadores, todos com todos dariam n(n−1)/2 adjacências. Elege-se um **DR** (e um **BDR** de reserva), e cada roteador forma adjacência plena só com eles.`,
    },
    {
      title: "Dijkstra à mão",
      body: `Dijkstra mantém, para cada nó, a **menor distância conhecida** a partir da origem, e a cada passo **fixa** o nó não fixado de menor distância:

1. Origem com 0, os demais com ∞.
2. Escolha o nó não fixado de menor distância e fixe-o.
3. Para cada vizinho v do nó fixado u: se d(u) + c(u,v) < d(v), atualize d(v) e anote u como predecessor.
4. Repita até fixar todos. O caminho sai seguindo os predecessores de trás para frente.

Ele só funciona com custos **não negativos**, o que é sempre o caso em OSPF. Com n roteadores, faz no máximo n fixações, e por isso o SPF é barato mesmo em redes grandes, desde que a área não seja enorme.`,
    },
    {
      title: "IS-IS e comparação",
      body: `**IS-IS** (ISO 10589, adaptado para IP pela RFC 1195) também é estado de enlace e também roda SPF. As diferenças práticas:

- roda **direto sobre a camada de enlace**, não sobre IP, o que o torna independente do protocolo de rede e fácil de estender para IPv6;
- hierarquia em **níveis**: **L1** dentro da área, **L2** no backbone e roteadores L1/L2 na fronteira;
- o equivalente ao DR é o **DIS**, sem reserva: se ele cai, elege-se outro;
- muito usado em **grandes provedores** pela simplicidade e pela escala.

Resumo:

- **RIP:** vetor de distância, saltos, máximo 15, convergência lenta, redes pequenas.
- **OSPF:** estado de enlace, custo por banda, áreas, convergência rápida, padrão aberto em empresas.
- **IS-IS:** estado de enlace, níveis L1/L2, escala de provedor.

> O vault também cita o **EIGRP**, da Cisco: vetor de distância avançado, com métrica composta e sucessor viável pré-calculado, o que dá convergência rápida.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Enlaces (custo OSPF): R1–R2 = 10, R1–R3 = 1, R3–R4 = 1, R4–R2 = 1, R2–R5 = 1, R4–R5 = 10. Rode Dijkstra a partir de R1 e dê o caminho e o custo até R5.",
      steps: [
        "Início: d(R1) = 0; os demais com ∞. Fixe R1.",
        "Vizinhos de R1: d(R2) = 10 e d(R3) = 1. O menor não fixado é R3 (1): fixe R3.",
        "Vizinhos de R3: R4 com 1 + 1 = 2 < ∞, então d(R4) = 2, via R3. O menor agora é R4 (2): fixe R4.",
        "Vizinhos de R4: R2 com 2 + 1 = 3 < 10, então d(R2) = 3, via R4. R5 com 2 + 10 = 12, então d(R5) = 12, via R4. O menor é R2 (3): fixe R2.",
        "Vizinhos de R2: R5 com 3 + 1 = 4 < 12, então d(R5) = 4, via R2. Fixe R5.",
        "Predecessores de R5: R2 → R4 → R3 → R1. Caminho R1–R3–R4–R2–R5, custo 4. O caminho direto R1–R2–R5 custaria 11.",
      ],
      answer: "Caminho R1–R3–R4–R2–R5, custo 4. O RIP escolheria R1–R2–R5, com 2 saltos e custo OSPF 11.",
    },
    {
      statement:
        "Um segmento Ethernet tem 6 roteadores OSPF. Quantas adjacências plenas haveria sem DR, e quantas há com DR e BDR?",
      steps: [
        "Sem DR, cada par de roteadores forma adjacência: n(n−1)/2.",
        "Com n = 6: 6·5/2 = 15 adjacências, cada uma trocando a LSDB inteira.",
        "Com DR e BDR, os 4 roteadores comuns (DROthers) formam adjacência plena só com o DR e o BDR: 4 × 2 = 8.",
        "Some a adjacência entre o DR e o BDR: 8 + 1 = 9.",
        "Em geral: 2(n − 2) + 1 = 2n − 3, que cresce linearmente com n, e não com n².",
      ],
      answer: "15 sem DR; 9 com DR e BDR.",
    },
  ],
  mindmap: {
    label: "Roteamento interior",
    note: "IGPs: o melhor caminho dentro de um AS.",
    children: [
      {
        label: "Vetor de distância",
        note: "Distância + próximo salto, por boato.",
        children: [
          { label: "RIP: saltos, 16 = ∞", note: "Atualiza a cada 30 s." },
          { label: "Contagem ao infinito", note: "Laço que sobe a métrica até 16." },
          { label: "Split horizon", note: "Não devolver a rota a quem a ensinou." },
        ],
      },
      {
        label: "Estado de enlace",
        note: "Mapa completo + Dijkstra.",
        children: [
          { label: "OSPF: custo = ref/banda", note: "Referência padrão 100 Mb/s." },
          { label: "Área 0", note: "Backbone que liga todas as áreas." },
          { label: "DR/BDR", note: "Reduz adjacências em LANs." },
          { label: "IS-IS: L1/L2", note: "Sobre enlace; escala de provedor." },
        ],
      },
      { label: "Convergência", note: "Tempo até a visão ficar consistente de novo." },
    ],
  },
  commonMistakes: [
    "Achar que o OSPF escolhe o caminho com menos saltos: ele soma custos de banda. Quem conta saltos é o RIP.",
    "Esquecer que, com referência de 100 Mb/s, 1 Gb/s e 10 Gb/s têm o mesmo custo (1), e o OSPF não distingue os dois.",
    "Achar que 16 saltos é alcançável no RIP: 16 é infinito; o máximo é 15.",
    "No Dijkstra, fixar um nó pela ordem em que foi visto, e não pela menor distância provisória.",
    "Confundir distância administrativa (qual protocolo é mais confiável) com métrica (qual caminho é melhor dentro de um protocolo).",
  ],
  curiosities: [
    "Edsger Dijkstra contou que concebeu o algoritmo de menor caminho em cerca de 20 minutos, num café em Amsterdam, em 1956, sem papel e caneta. Publicou-o em 1959.",
    "O infinito igual a 16 do RIP é uma escolha de projeto: um valor pequeno limita quanto tempo a contagem ao infinito pode durar, ao custo de limitar a rede a 15 saltos.",
    "O IS-IS veio do mundo OSI, não da pilha TCP/IP, e por isso roda direto sobre a camada de enlace. Foi essa independência que facilitou adotá-lo para IPv6 sem reescrever o protocolo.",
  ],
  applications: [
    {
      title: "Projeto de rede de campus",
      text: "Uma universidade com vários prédios usa OSPF com o núcleo na área 0 e cada prédio ou bloco numa área própria. Aumentar a largura de referência para 10 Gb/s ou 100 Gb/s faz o OSPF distinguir enlaces de 1, 10 e 100 Gb/s. Sem isso, todos custariam 1 e o tráfego poderia ir pelo enlace mais lento.",
    },
    {
      title: "Convergência e aplicações em tempo real",
      text: "Com timers padrão, o OSPF detecta a queda de um vizinho em dezenas de segundos (dead interval). Voz e vídeo não toleram isso. Provedores combinam OSPF ou IS-IS com BFD, que detecta falha em milissegundos, e com Fast Reroute (LFA), que pré-calcula um próximo salto alternativo e troca na hora, sem esperar o SPF.",
    },
  ],
  quiz: [
    {
      id: "roteamento-interior-q1",
      kind: "mcq",
      prompt: "Qual é a métrica do RIP?",
      options: ["Largura de banda", "Atraso", "Número de saltos", "Custo configurado pelo administrador"],
      correct: 2,
      explanation:
        "O RIP conta saltos, com 16 = infinito. Banda é a base do custo OSPF. Atraso entra na métrica composta do EIGRP. Custo configurável é o padrão do IS-IS, em que todo enlace vale 10 se nada for configurado.",
    },
    {
      id: "roteamento-interior-q2",
      kind: "num",
      prompt:
        "Com largura de referência de 100 Mb/s, qual é o custo OSPF de um caminho que passa por enlaces de 10 Mb/s, 100 Mb/s e 100 Mb/s?",
      answer: 12,
      tolerance: 0.001,
      explanation:
        "Custos: 100/10 = 10, 100/100 = 1 e 1. A soma dá 12. Quem responde 3 contou saltos (é o RIP). Quem soma as bandas inverteu a fórmula, já que custo é referência ÷ banda.",
    },
    {
      id: "roteamento-interior-q3",
      kind: "mcq",
      prompt: "O que é a contagem ao infinito?",
      options: [
        "O OSPF inundando LSAs indefinidamente.",
        "Roteadores de vetor de distância que, depois de uma queda, se anunciam mutuamente distâncias crescentes para um destino inalcançável até atingir o \"infinito\" (16 no RIP).",
        "O contador de saltos do cabeçalho IP chegando a zero.",
        "O tempo que o Dijkstra leva em redes grandes.",
      ],
      correct: 1,
      explanation:
        "É um problema típico do vetor de distância: cada um acredita no boato do outro. A terceira opção confunde com o TTL do IP, que também evita laços, mas no plano de dados. Estado de enlace não sofre disso, porque cada roteador tem o mapa completo.",
    },
    {
      id: "roteamento-interior-q4",
      kind: "mcq",
      prompt: "O split horizon consiste em:",
      options: [
        "dividir a rede em áreas",
        "não anunciar uma rota de volta pela interface de onde ela foi aprendida",
        "anunciar a rota com métrica 16 para quem a ensinou",
        "eleger um roteador designado",
      ],
      correct: 1,
      explanation:
        "O split horizon simplesmente não devolve a rota. Anunciá-la de volta com 16 é o poison reverse, uma variante mais explícita. Áreas e DR são mecanismos do OSPF, não do RIP.",
    },
    {
      id: "roteamento-interior-q5",
      kind: "mcq",
      prompt: "No OSPF, todas as áreas devem se conectar a qual área?",
      options: ["À área 1", "À área 0 (backbone)", "À área do ASBR", "A nenhuma, são independentes"],
      correct: 1,
      explanation:
        "O tráfego entre áreas passa pela área 0. O ASBR injeta rotas externas e pode estar em qualquer área, por isso a terceira opção confunde papéis. Áreas soltas, sem backbone, quebram o roteamento entre áreas.",
    },
    {
      id: "roteamento-interior-q6",
      kind: "num",
      prompt:
        "Num segmento Ethernet com 8 roteadores OSPF, quantas adjacências plenas existem com DR e BDR eleitos?",
      answer: 13,
      tolerance: 0.001,
      explanation:
        "Os DROthers são 8 − 2 = 6, cada um com 2 adjacências (DR e BDR): 12. Somando DR–BDR: 13, ou 2n − 3. Quem responde 28 usou n(n−1)/2, que é o caso sem DR.",
    },
    {
      id: "roteamento-interior-q7",
      kind: "mcq",
      prompt: "Qual característica é do IS-IS e não do OSPF?",
      options: [
        "Usar Dijkstra",
        "Ser estado de enlace",
        "Rodar diretamente sobre a camada de enlace, com hierarquia em níveis L1/L2",
        "Ter um roteador designado em LANs",
      ],
      correct: 2,
      explanation:
        "Os dois usam Dijkstra, os dois são estado de enlace e os dois elegem um designado (DR no OSPF, DIS no IS-IS). O que distingue o IS-IS é rodar fora do IP e organizar a rede em níveis, em vez de áreas em torno de uma área 0.",
    },
  ],
  problemIds: [],
};
