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
  antes: [
    { tema: "Endereço e prefixo", lembrete: "192.0.2.0/24 é um bloco de endereços: os 24 primeiros bits são iguais em todos, e os 8 últimos variam." },
    { tema: "Tabela de rotas", lembrete: "O roteador olha o destino do pacote, procura na tabela e manda para o próximo salto." },
    { tema: "Grafo", lembrete: "Nós ligados por enlaces com custo. O melhor caminho é o de menor soma, e não o de menos enlaces." },
    { tema: "Banda", lembrete: "1 Gb/s = 1000 Mb/s. No OSPF, enlace mais rápido tem custo menor." },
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
      pausa: { pergunta: "No RIP, por que o infinito é 16, um número tão pequeno?", resposta: "Para a contagem ao infinito acabar logo. Quando uma rede cai, dois roteadores podem ir somando 1 ao engano do outro; com 16, isso para em poucos anúncios. O preço é não passar de 15 saltos." },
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
      pausa: { pergunta: "Com a referência padrão de 100 Mb/s, o OSPF prefere um enlace de 10 Gb/s a um de 1 Gb/s?", resposta: "Não vê diferença: os dois dão custo 1, que é o mínimo. Por isso se aumenta a largura de referência, a mesma em todos os roteadores." },
    },
    {
      title: "Dijkstra à mão",
      body: `Dijkstra mantém, para cada nó, a **menor distância conhecida** a partir da origem, e a cada passo **fixa** o nó não fixado de menor distância:

1. Origem com 0, os demais com ∞.
2. Escolha o nó não fixado de menor distância e fixe-o.
3. Para cada vizinho v do nó fixado u: se d(u) + c(u,v) < d(v), atualize d(v) e anote u como predecessor.
4. Repita até fixar todos. O caminho sai seguindo os predecessores de trás para frente.

Ele só funciona com custos **não negativos**, o que é sempre o caso em OSPF. Com n roteadores, faz no máximo n fixações, e por isso o SPF é barato mesmo em redes grandes, desde que a área não seja enorme.`,
      pausa: { pergunta: "No Dijkstra, um nó já fixado com distância 3 pode baixar para 2 depois?", resposta: "Não. Ele foi fixado por ser o menor de todos os que faltavam, e os custos não são negativos: qualquer caminho por outro nó já começa com 3 ou mais." },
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

> O **EIGRP**, da Cisco, é um vetor de distância avançado: tem métrica composta e um sucessor viável já calculado, o que dá convergência rápida.`,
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
      porque: { pergunta: "Por que a distância de R2 mudou de 10 para 3 no meio da conta?", resposta: "Porque 10 era só a melhor opção conhecida até ali, a do enlace direto. Quando R4 foi fixado com 2, apareceu um caminho por ele: 2 + 1 = 3. Enquanto o nó não é fixado, a distância dele é provisória." },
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
      porque: { pergunta: "Por que o DR reduz tanto as adjacências?", resposta: "Porque ninguém mais precisa trocar a base com todo mundo: cada roteador entrega a sua ao DR e recebe dele a de todos. O total passa a crescer com n, e não com n²." },
    },
  ],
  simulation: {
    id: "dijkstra-ospf",
    prompt:
      "Qual roteador é fixado logo depois de R1? E o caminho final até R5 passa pelo enlace direto R1–R2? Responda antes de avançar os passos.",
  },
  historia: {
    marcos: [
      { quando: "1956–1959", titulo: "Dijkstra num café", texto: "Edsger Dijkstra acha o algoritmo do menor caminho em uns vinte minutos, num café de Amsterdam, sem papel, e o publica em 1959. Trinta anos depois, OSPF e IS-IS rodariam essa conta em cada roteador." },
      { quando: "1969", titulo: "A ARPANET pergunta ao vizinho", texto: "A rede que deu origem à internet começa a funcionar e usa roteamento por vetor de distância, com a ideia de Bellman e Ford: cada nó pergunta aos vizinhos a que distância estão os destinos e soma um passo. É simples, e a má notícia demora a chegar." },
      { quando: "Meados dos anos 1970", titulo: "A Xerox cria o avô do RIP", texto: "Para a sua rede experimental, a Xerox desenvolve um protocolo de informação de gateways, o GWINFO, que depois vira o RIP da família de protocolos XNS. É dele que descende o RIP das redes IP, com a mesma ideia: contar saltos e contar aos vizinhos." },
      { quando: "Junho de 1988", titulo: "O RIP vira documento", texto: "A RFC 1058 descreve o que já estava em uso: anúncio a cada 30 segundos, contagem de saltos e o 16 como infinito. O limite de 15 saltos já estava ali, e é o que tira o RIP das redes grandes." },
      { quando: "1989", titulo: "OSPF: todos com o mesmo mapa", texto: "Sai a primeira versão do OSPF, na RFC 1131. Em vez de repetir o que ouviu dizer, cada roteador conta a todos quais são as próprias ligações. Com o mapa completo, cada um calcula o seu caminho com Dijkstra." },
      { quando: "1990–1992", titulo: "IS-IS chega por outro caminho", texto: "Na Digital, uma equipe cria o IS-IS para a DECnet, e a ISO o padroniza em 1992. Uma RFC de 1990 tinha publicado um rascunho em vez da versão final, e acabou marcada como histórica. Ele nasceu para a pilha OSI, não para o IP, e acabou nas redes de grandes provedores." },
      { quando: "1998", titulo: "As versões de hoje", texto: "Em abril sai a RFC 2328, do OSPF versão 2; em novembro, a RFC 2453, do RIP versão 2. Os dois documentos continuam sendo a referência do que um roteador faz numa rede IPv4." },
    ],
    alegorias: [
      { titulo: "Placas de estrada e mapa", texto: "Com vetor de distância, você anda pelas placas: *Natal, 120 km, por ali*. Não sabe o que há no caminho e confia em quem pôs a placa. Com estado de enlace, cada motorista tem o mapa inteiro e traça a própria rota. Se uma ponte cai, quem tem mapa desvia na hora; quem segue placas espera que alguém as troque.", ondeFalha: "placa de estrada não conversa com placa. No RIP, elas se copiam umas às outras, e é daí que vem a contagem ao infinito: duas placas podem apontar uma para a outra. E o mapa do OSPF precisa ser igual para todos, senão as rotas se cruzam em laço." },
      { titulo: "O boato no corredor", texto: "*Ouvi dizer que a sala 9 fica a três portas daqui.* Você passa adiante: *a quatro*. Se a sala 9 fecha, alguém ainda diz *a três*, você corrige para quatro, ele ouve você e corrige para cinco. Ninguém mente, e o número cresce sozinho. O horizonte dividido é a regra de não contar a novidade para quem a contou a você.", ondeFalha: "no corredor alguém acaba indo ver. No RIP ninguém vai: só o limite de 16 encerra a conversa. E a regra do horizonte dividido resolve o boato entre dois vizinhos, mas não entre três em volta." },
    ],
  },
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
      nivel: 1,
      prompt: "Qual é a métrica do RIP?",
      options: ["Largura de banda", "Atraso", "Número de saltos", "Custo configurado pelo administrador"],
      correct: 2,
      explanation:
        "O RIP conta saltos, com 16 = infinito. Banda é a base do custo OSPF. Atraso entra na métrica composta do EIGRP. Custo configurável é o padrão do IS-IS, em que todo enlace vale 10 se nada for configurado.",
    },
    {
      id: "roteamento-interior-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "No OSPF, todas as áreas devem se conectar a qual área?",
      options: ["À área 1", "À área 0 (backbone)", "À área do ASBR", "A nenhuma, são independentes"],
      correct: 1,
      explanation:
        "O tráfego entre áreas passa pela área 0. O ASBR injeta rotas externas e pode estar em qualquer área, por isso a terceira opção confunde papéis. Áreas soltas, sem backbone, quebram o roteamento entre áreas.",
    },
    {
      id: "roteamento-interior-q2",
      kind: "num",
      nivel: 2,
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
      nivel: 2,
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
      nivel: 2,
      prompt: "O split horizon consiste em:",
      options: [
        "não anunciar uma rota de volta pela interface de onde ela foi aprendida",
        "dividir a rede em áreas",
        "anunciar a rota com métrica 16 para quem a ensinou",
        "eleger um roteador designado",
      ],
      correct: 0,
      explanation:
        "O split horizon simplesmente não devolve a rota. Anunciá-la de volta com 16 é o poison reverse, uma variante mais explícita. Áreas e DR são mecanismos do OSPF, não do RIP.",
    },
    {
      id: "roteamento-interior-q6",
      kind: "num",
      nivel: 2,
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
      nivel: 2,
      prompt: "Qual característica é do IS-IS e não do OSPF?",
      options: [
        "Usar Dijkstra",
        "Ser estado de enlace",
        "Ter um roteador designado em LANs",
        "Rodar diretamente sobre a camada de enlace, com hierarquia em níveis L1/L2",
      ],
      correct: 3,
      explanation:
        "Os dois usam Dijkstra, os dois são estado de enlace e os dois elegem um designado (DR no OSPF, DIS no IS-IS). O que distingue o IS-IS é rodar fora do IP e organizar a rede em níveis, em vez de áreas em torno de uma área 0.",
    },
    {
      id: "roteamento-interior-q8",
      kind: "num",
      nivel: 3,
      prompt: "Com largura de referência de 100 Gb/s, qual é o custo OSPF de um caminho que sai por interfaces de 1 Gb/s, 10 Gb/s e 10 Gb/s?",
      answer: 120,
      tolerance: 0.001,
      explanation:
        "100/1 = 100, mais 100/10 = 10 duas vezes: 120. Com a referência padrão, de 100 Mb/s, os três enlaces teriam custo 1, e o caminho, 3: o OSPF não veria diferença entre 1 e 10 Gb/s. A referência tem de ser a mesma em todos os roteadores.",
    },
    {
      id: "roteamento-interior-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "O SPF de um roteador OSPF acha dois caminhos com o mesmo custo total até um destino. O que ele faz?",
      options: [
        "Instala os dois e divide o tráfego entre eles",
        "Escolhe o de menos saltos",
        "Escolhe o que tem o enlace mais rápido",
        "Descarta os dois até um deles mudar",
      ],
      correct: 0,
      explanation:
        "Empate de custo dá balanceamento de carga: é o ECMP (*equal-cost multipath*). Em geral cada fluxo segue por um caminho só, para os pacotes não chegarem fora de ordem. Saltos são a métrica do RIP; a velocidade dos enlaces já entrou no custo.",
    },
    {
      id: "roteamento-interior-q10",
      kind: "num",
      nivel: 4,
      prompt: "Enlaces e custos: A–B 4, A–C 2, C–B 1, B–D 5, C–D 8, D–E 3, B–E 10. Qual é o custo do melhor caminho de A até E?",
      answer: 11,
      tolerance: 0.001,
      explanation:
        "Dijkstra fixa C (2), depois B por C (3), D por B (8) e E por D (11). O caminho é A–C–B–D–E. O enlace direto A–B, de custo 4, perde para o desvio por C, e B–E, de custo 10, daria 13. Parar na primeira distância achada para E dá a resposta errada: ela só vale quando E é fixado.",
    },
    {
      id: "roteamento-interior-q11",
      kind: "mcq",
      nivel: 4,
      prompt: "No OSPF o custo é o da interface de SAÍDA. No enlace entre R1 e R2, R1 usa custo 100 e R2 usa custo 1. O que pode acontecer?",
      options: [
        "O enlace vira de mão única",
        "O enlace não sobe, porque os custos têm de ser iguais",
        "Os dois passam a usar a média, 50",
        "A ida e a volta de uma conversa seguem caminhos diferentes",
      ],
      correct: 3,
      explanation:
        "R1 evita o enlace, R2 o prefere, e o roteamento fica assimétrico. O OSPF aceita isso: na LSDB cada ponta anuncia o próprio custo. Funciona, mas confunde quem mede atraso ou usa firewall que precisa ver os dois sentidos. O que tem de ser igual para os vizinhos conversarem são os temporizadores e a área.",
    },
    {
      id: "roteamento-interior-q12",
      kind: "num",
      nivel: 5,
      prompt: "RIP numa linha A–B–C, sem split horizon. A rede N está ligada a A: o B marca 2 saltos e o C, 3. O enlace A–B cai. A cada 30 s o B recebe um anúncio de C, e entre dois deles C recebe um de B. Quantos anúncios de C o B recebe até marcar 16?",
      answer: 7,
      unit: "anúncios",
      tolerance: 0.001,
      explanation:
        "O B acredita em C e soma 1: 3 + 1 = 4. O C ouve 4 e vai a 5; o B, a 6; e assim por diante. O B marca 4, 6, 8, 10, 12, 14 e 16: são 7 anúncios, uns 3 minutos mandando pacotes de um para o outro. O infinito é 16, e não um número grande, justamente para isso acabar.",
    },
    {
      id: "roteamento-interior-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "Por que o split horizon não acaba com todos os laços do vetor de distância?",
      options: [
        "Porque ele atrasa a convergência e cria laços novos",
        "Porque ele só funciona com máscara de sub-rede",
        "Num ciclo de três ou mais roteadores, a rota velha dá a volta e chega por outro vizinho, sem quebrar a regra",
        "Porque o OSPF ignora o split horizon",
      ],
      correct: 2,
      explanation:
        "A regra só proíbe devolver a rota pela interface de onde ela veio. Com B, C e D em triângulo, o B perde a rota e avisa os dois, mas o aviso a D atrasa. O C ouve de D a rota velha, que D tinha aprendido de B, e a passa adiante para B. Ninguém devolveu a rota pela interface de onde ela veio, e o boato deu a volta. O estado de enlace não tem esse problema porque cada um vê o mapa, e não o boato.",
    },
  ],
  problemIds: [],
};
