import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "eletroquimica-1",
  title: "Eletroquímica 1: Oxirredução e Balanceamento",
  summary:
    "Reações redox como transferência de elétrons: número de oxidação, agentes oxidante e redutor, balanceamento pelo método das semirreações (meio ácido e básico) e série de atividade dos metais.",
  objectives: [
    "Determinar o número de oxidação (Nox) de cada elemento em compostos e íons com as regras de Nox.",
    "Identificar a espécie oxidada, a reduzida, o agente oxidante e o agente redutor pela variação do Nox.",
    "Escrever e balancear semirreações, igualar os elétrons pelo mmc e somar as duas.",
    "Balancear equações redox em meio ácido (H₂O e H⁺) e em meio básico (OH⁻), conferindo átomos e carga.",
    "Usar a série de atividade para prever se um metal desloca outro metal ou o H₂ de um ácido.",
    "Resolver estequiometria de reações redox a partir da equação balanceada.",
  ],
  prerequisites: ["estequiometria", "ligacoes-quimicas"],
  antes: [
    { tema: "Íons e elétrons", lembrete: "Perder elétrons deixa o átomo mais positivo: Zn → Zn²⁺ + 2 e⁻." },
    { tema: "Balancear uma equação", lembrete: "O número de átomos de cada elemento tem de ser igual dos dois lados." },
    { tema: "Eletronegatividade", lembrete: "Numa ligação, os elétrons ficam mais perto do átomo mais eletronegativo. Do maior para o menor: F, O, N e Cl, C, H." },
    { tema: "Mínimo múltiplo comum", lembrete: "mmc(2, 5) = 10. Serve para igualar os elétrons das duas semirreações." },
  ],
  hook: {
    question:
      "Um prego de ferro mergulhado numa solução azul de sulfato de cobre sai coberto de uma camada avermelhada, e a solução perde a cor azul. Já num prego mergulhado em sulfato de alumínio, nada acontece. O que o ferro e o cobre trocam entre si? E por que o alumínio não participa?",
    answer:
      "O ferro **cede elétrons** aos íons Cu²⁺: Fe → Fe²⁺ + 2 e⁻ e Cu²⁺ + 2 e⁻ → Cu. O cobre metálico se deposita no prego (a cor avermelhada) e o Cu²⁺ azul some da solução. É uma reação de **oxirredução**: o ferro oxida e o Cu²⁺ reduz. Com Al³⁺ nada acontece porque o ferro é **menos ativo** que o alumínio: está abaixo dele na série de atividade e não consegue forçar o Al³⁺ a ganhar elétrons. Equação: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s).",
  },
  sections: [
    {
      title: "Reações redox: transferência de elétrons",
      body: `Uma reação de **oxirredução** (redox) é uma reação com **transferência de elétrons**. Ela ocorre sempre em duas etapas simultâneas, as **semirreações**:

- **Oxidação:** a espécie **perde** elétrons e o seu Nox **aumenta**.
- **Redução:** a espécie **ganha** elétrons e o seu Nox **diminui**.

Os elétrons perdidos por uma espécie são exatamente os ganhos pela outra: no balanço final não sobra elétron livre.

- **Agente redutor:** a espécie que **é oxidada**. Ela doa elétrons e, com isso, reduz a outra.
- **Agente oxidante:** a espécie que **é reduzida**. Ela recebe elétrons e, com isso, oxida a outra.

Exemplo, a luz branca intensa de um fogo de artifício: 2 Mg + O₂ → 2 MgO. Semirreações: Mg → Mg²⁺ + 2 e⁻ (oxidação; o Mg é o agente redutor) e O₂ + 4 e⁻ → 2 O²⁻ (redução; o O₂ é o agente oxidante). Cada O₂ recebe 4 e⁻, que vêm de 2 Mg.

> 'Oxidar' vem de 'reagir com oxigênio', mas o conceito não exige oxigênio: Fe³⁺ → Fe²⁺ é redução e Sn²⁺ → Sn⁴⁺ é oxidação. O que conta são os elétrons.`,
    },
    {
      title: "Número de oxidação (Nox)",
      body: `O **Nox** é a carga que o átomo teria se todas as suas ligações fossem completamente iônicas. Ele é a contabilidade dos elétrons de uma redox. **Nox não é carga elétrica:** o Nox se escreve com o sinal na frente (+1) e a carga de um íon com o sinal atrás (1+).

Regras. Quando duas brigam, vale a que vem antes (no NaH o Na é +1, então o H é −1):

- Átomo em substância simples: **0** (Fe, O₂, P₄, Cl₂).
- Íon monoatômico: Nox igual à carga (Na⁺: +1; Fe³⁺: +3; Cl⁻: −1).
- Metais alcalinos: **+1**. Alcalino-terrosos: **+2**. Alumínio: **+3**.
- Flúor: **−1**. Os outros halogênios são −1, exceto quando ligados a oxigênio ou a um halogênio mais eletronegativo (no ClO₃⁻, o Cl é +5).
- Hidrogênio: **+1** (−1 nos hidretos metálicos, como o NaH).
- Oxigênio: **−2**. Exceções: −1 nos peróxidos (H₂O₂, Na₂O₂), −½ nos superóxidos (KO₂) e +2 no OF₂.
- A soma dos Nox é **0** numa espécie neutra e é igual à **carga** num íon poliatômico.

O Nox de um elemento sai de uma equação do 1º grau. No K₂Cr₂O₇: 2(+1) + 2x + 7(−2) = 0, então x = **+6**. No C₂O₄²⁻: 2x + 4(−2) = −2, então x = **+3**. No NH₄⁺: x + 4(+1) = +1, então x = **−3**.

O Nox pode ser fracionário, porque é uma média: no Fe₃O₄ (magnetita) o ferro tem Nox médio +8/3.`,
      pausa: { pergunta: "Qual é o Nox do Mn em MnO₄⁻?", resposta: "+7. Cada O vale −2, somando −8, e a carga total é −1: x − 8 = −1." },
    },
    {
      title: "Quem oxida e quem reduz",
      body: `Para analisar uma reação, escreva o Nox de cada elemento nos reagentes e nos produtos e compare:

1. O elemento cujo Nox **sobe** foi **oxidado**; a espécie que o contém é o **agente redutor**.
2. O elemento cujo Nox **desce** foi **reduzido**; a espécie que o contém é o **agente oxidante**.
3. O total de elétrons perdidos é igual ao total de elétrons ganhos.

Exemplo, a redução do minério de ferro: 2 Fe₂O₃ + 3 C → 4 Fe + 3 CO₂. O Fe vai de +3 a 0 (reduz): o Fe₂O₃ é o agente oxidante. O C vai de 0 a +4 (oxida): o C é o agente redutor. Conferência: 4 Fe × 3 e⁻ ganhos = 12 e⁻ e 3 C × 4 e⁻ perdidos = 12 e⁻.

> O agente é a espécie inteira (MnO₄⁻, Fe₂O₃), não só o elemento que muda de Nox.`,
      pausa: { pergunta: "Quem sofre oxidação é o agente oxidante ou o redutor?", resposta: "O redutor. Ele perde elétrons, e é isso que reduz o outro. O nome diz o que a espécie faz com a outra, e não o que acontece com ela." },
    },
    {
      title: "Semirreações: conservar massa e carga",
      body: `Balancear uma equação redox é conservar duas coisas: a **massa** (os átomos de cada elemento) e a **carga**. A carga só se ajusta com **elétrons**.

A mesma reação pode ser escrita de três formas: **molecular** (como se tudo fosse molécula neutra), **iônica** (eletrólitos fortes dissociados) e **iônica simplificada**, sem os **íons espectadores**, que não participam. Exemplo, um fio de cobre em solução de nitrato de prata:

$$ \\ce{Cu + AgNO3 -> Cu(NO3)2 + Ag}
$$ \\ce{Cu + Ag+ -> Cu^2+ + Ag}

O NO₃⁻ é espectador e sai. Separe a iônica simplificada em duas semirreações e balanceie cada uma:

$$ \\ce{Cu -> Cu^2+ + 2e-} \\qquad \\text{oxidação}
$$ \\ce{Ag+ + e- -> Ag} \\quad (\\times 2) \\qquad \\text{redução}

Multiplique para que os elétrons se igualem, some e cancele os elétrons:

$$ \\ce{Cu + 2Ag+ -> Cu^2+ + 2Ag}

Outro exemplo: Zn + Cr³⁺ → Cr + Zn²⁺. Oxidação: Zn → Zn²⁺ + 2 e⁻ (× 3). Redução: Cr³⁺ + 3 e⁻ → Cr (× 2). Resultado: 3 Zn + 2 Cr³⁺ → 2 Cr + 3 Zn²⁺. Cada multiplicador é o mmc dos elétrons dividido pelos elétrons da própria semirreação: mmc(2, 3) = 6, então 6/2 = 3 e 6/3 = 2.`,
    },
    {
      title: "Meio ácido: roteiro de seis passos",
      body: `Em solução aquosa, H₂O, H⁺ e OH⁻ participam da reação. Em meio **ácido**, use este roteiro em cada semirreação:

1. Balanceie os átomos que **não** são O nem H.
2. Balanceie o **O** com moléculas de **H₂O**.
3. Balanceie o **H** com íons **H⁺**.
4. Balanceie a **carga** com **elétrons**.
5. **Iguale** os elétrons das duas semirreações (mmc) e **some** as duas.
6. Cancele os e⁻ e simplifique as H₂O e os H⁺ que aparecem nos dois lados.

A ordem importa: as H₂O do passo 2 trazem hidrogênios, que só então são contados no passo 3.

Exemplo, a semirreação do permanganato, MnO₄⁻ → Mn²⁺. O Mn já está balanceado. O: 4 átomos à esquerda, então 4 H₂O à direita. H: 8 H nas 4 H₂O, então 8 H⁺ à esquerda. Carga: esquerda −1 + 8 = +7; direita +2; faltam 5 e⁻ à esquerda.

$$ \\ce{MnO4- + 8H+ + 5e- -> Mn^2+ + 4H2O}

Confira sempre no fim: mesmos átomos e mesma carga nos dois lados.`,
    },
    {
      title: "Meio básico: balanceie como ácido e neutralize",
      body: `Em meio **básico** não há H⁺ em quantidade apreciável, e a equação final não deve tê-lo. Balanceie como se fosse ácido e depois converta:

1. Balanceie a equação inteira em meio ácido (roteiro anterior).
2. Some aos dois lados tantos **OH⁻** quantos forem os **H⁺**.
3. Do lado em que há H⁺ e OH⁻, junte-os: H⁺ + OH⁻ → H₂O.
4. Simplifique as H₂O repetidas.

Somar o mesmo tanto de OH⁻ aos dois lados não altera o balanço, e H⁺ + OH⁻ → H₂O só mostra a água se formando.

Exemplo: o dióxido de cloro vira clorito com água oxigenada, ClO₂ + H₂O₂ → ClO₂⁻ + O₂. Em meio ácido, o roteiro dá:

$$ \\ce{2ClO2 + H2O2 -> 2ClO2- + O2 + 2H+}

Some 2 OH⁻ aos dois lados. À direita, 2 H⁺ + 2 OH⁻ → 2 H₂O:

$$ \\ce{2ClO2 + H2O2 + 2OH- -> 2ClO2- + O2 + 2H2O}

Carga: −2 à esquerda; −2 à direita.`,
    },
    {
      title: "Série de atividade dos metais",
      body: `A **série de atividade** ordena os metais pelo **poder redutor**: o mais ativo oxida com mais facilidade. Com ela se prevê, sem calcular nada, se uma reação de deslocamento ocorre.

Ordem usual, do mais ativo ao menos ativo: Li, K, Ba, Ca, Na · Mg, Al, Zn, Cr, Fe, Cd · Co, Ni, Sn, Pb · H₂ · Cu, Ag, Hg, Pt, Au.

- **Regra do deslocamento:** um metal sólido reduz o íon de qualquer metal que esteja **abaixo** dele na série. O contrário não ocorre.
- **Regra do hidrogênio:** os metais **acima do H₂** reagem com ácido e liberam H₂ (Zn + 2 H⁺ → Zn²⁺ + H₂). Cu, Ag, Hg, Pt e Au não reagem.
- **Zonas da tabela:** de Li a Na reagem com água fria e liberam H₂; de Mg a Cd, com vapor de água; de Co a Pb, com ácidos; de Cu a Au, nem com água nem com ácidos.

Exemplos: Sn em solução de ZnSO₄ → ? O Sn está **abaixo** do Zn: **não ocorre**. Ni em Pb(NO₃)₂ → ? O Ni está **acima** do Pb: ocorre, Ni + Pb²⁺ → Ni²⁺ + Pb. O prego de ferro em CuSO₄: Fe + CuSO₄ → FeSO₄ + Cu. Em sulfato de alumínio, nada: o Fe está abaixo do Al.

Mais ativo também quer dizer que reage mais depressa com o H⁺. No capítulo seguinte esta mesma ordem reaparece como potencial de redução crescente.`,
      pausa: { pergunta: "Um fio de cobre é posto numa solução de Zn²⁺. Acontece alguma coisa?", resposta: "Nada. O cobre está abaixo do zinco na série e não consegue entregar elétrons a ele. Ao contrário, zinco metálico em solução de Cu²⁺ reage sozinho." },
    },
    {
      title: "Estequiometria de reações redox",
      body: `Depois de balanceada, a equação redox é tratada como qualquer outra na estequiometria: os coeficientes dão a proporção em mol.

1. Balanceie a equação (meio ácido ou básico). Sem o balanço, a proporção sai errada.
2. Converta a massa dada em mol (massa ÷ massa molar).
3. Use os coeficientes para passar de mol de uma espécie a mol da outra.
4. Converta o resultado em massa.

Os íons espectadores (Na⁺, K⁺) entram na massa molar do composto, mas não na semirreação. Se o enunciado dá Na₂SO₃, quem reage é o SO₃²⁻, e a proporção 1 : 1 entre Na₂SO₃ e SO₃²⁻ preserva as contas.`,
    },
  ],
  workedExamples: [
    {
      statement: "Balanceie em meio ácido: H₂O₂(aq) + MnO₄⁻(aq) → O₂(g) + Mn²⁺(aq).",
      steps: [
        "Separe em duas semirreações. Oxidação: H₂O₂ → O₂ (o O vai de −1 a 0). Redução: MnO₄⁻ → Mn²⁺ (o Mn vai de +7 a +2).",
        "Oxidação. O O já está balanceado: 2 de cada lado. H: 2 à esquerda, então 2 H⁺ à direita. Carga: esquerda 0; direita +2; 2 e⁻ à direita. H₂O₂ → O₂ + 2 H⁺ + 2 e⁻.",
        "Redução (a do permanganato, como na teoria): MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O.",
        "Iguale os elétrons: mmc(2, 5) = 10. Oxidação × 5: 5 H₂O₂ → 5 O₂ + 10 H⁺ + 10 e⁻. Redução × 2: 2 MnO₄⁻ + 16 H⁺ + 10 e⁻ → 2 Mn²⁺ + 8 H₂O.",
        "Some e cancele os 10 e⁻: 5 H₂O₂ + 2 MnO₄⁻ + 16 H⁺ → 5 O₂ + 2 Mn²⁺ + 8 H₂O + 10 H⁺.",
        "Simplifique: 10 H⁺ saem dos dois lados e restam 6 H⁺ à esquerda.",
        "Confira. H: 10 + 6 = 16 à esquerda e 16 à direita. O: 10 + 8 = 18 à esquerda e 10 + 8 = 18 à direita. Carga: −2 + 6 = +4 à esquerda e +4 à direita.",
      ],
      answer: "5 H₂O₂ + 2 MnO₄⁻ + 6 H⁺ → 5 O₂ + 2 Mn²⁺ + 8 H₂O. Agente oxidante: MnO₄⁻. Agente redutor: H₂O₂. Elétrons transferidos: 10.",
      porque: { pergunta: "Por que multiplicar uma semirreação por 5 e a outra por 2?", resposta: "Porque os elétrons que um lado perde são os que o outro ganha. Cada H₂O₂ solta 2 e cada MnO₄⁻ pega 5: só com 10 e 10 a conta fecha, sem sobrar elétron." },
    },
    {
      statement: "Balanceie em meio básico: CrO₄²⁻(aq) + S²⁻(aq) → Cr(OH)₃(s) + S(s).",
      steps: [
        "Balanceie como em meio ácido. Redução: CrO₄²⁻ → Cr(OH)₃. O Cr já está balanceado. O: 4 à esquerda e 3 à direita, então 1 H₂O à direita. H: 3 + 2 = 5 à direita, então 5 H⁺ à esquerda. Carga: esquerda −2 + 5 = +3; direita 0; 3 e⁻ à esquerda. CrO₄²⁻ + 5 H⁺ + 3 e⁻ → Cr(OH)₃ + H₂O.",
        "Oxidação: S²⁻ → S + 2 e⁻.",
        "mmc(3, 2) = 6. Redução × 2: 2 CrO₄²⁻ + 10 H⁺ + 6 e⁻ → 2 Cr(OH)₃ + 2 H₂O. Oxidação × 3: 3 S²⁻ → 3 S + 6 e⁻.",
        "Some: 2 CrO₄²⁻ + 3 S²⁻ + 10 H⁺ → 2 Cr(OH)₃ + 3 S + 2 H₂O.",
        "Passe para meio básico: some 10 OH⁻ aos dois lados. À esquerda, 10 H⁺ + 10 OH⁻ → 10 H₂O: 2 CrO₄²⁻ + 3 S²⁻ + 10 H₂O → 2 Cr(OH)₃ + 3 S + 2 H₂O + 10 OH⁻.",
        "Cancele 2 H₂O dos dois lados. Confira a carga: −4 − 6 = −10 à esquerda e −10 à direita; não restou H⁺.",
      ],
      answer: "2 CrO₄²⁻ + 3 S²⁻ + 8 H₂O → 2 Cr(OH)₃ + 3 S + 10 OH⁻. Agente oxidante: CrO₄²⁻. Agente redutor: S²⁻. Elétrons transferidos: 6.",
      porque: { pergunta: "Por que somar OH⁻ dos dois lados, e não só do lado do H⁺?", resposta: "Porque a equação só continua certa se os dois lados recebem a mesma coisa. Do lado do H⁺, os dois viram água; do outro, o OH⁻ aparece na resposta, como deve ser em meio básico." },
    },
    {
      statement:
        "Uma amostra de água oxigenada consome 0,790 g de permanganato de potássio, KMnO₄, em solução ácida. Que massa de H₂O₂ havia na amostra? Use a equação do primeiro exemplo. M(KMnO₄) = 158,03 g/mol e M(H₂O₂) = 34,01 g/mol.",
      steps: [
        "Equação balanceada: 5 H₂O₂ + 2 MnO₄⁻ + 6 H⁺ → 5 O₂ + 2 Mn²⁺ + 8 H₂O (o K⁺ é espectador). A proporção é 5 mol de H₂O₂ para 2 mol de permanganato.",
        "n(KMnO₄) = 0,790 g ÷ 158,03 g/mol = 0,004999 mol.",
        "n(H₂O₂) = (5/2) × 0,004999 mol = 0,01250 mol.",
        "m(H₂O₂) = 0,01250 mol × 34,01 g/mol = 0,425 g.",
      ],
      answer: "Cerca de 0,425 g de H₂O₂.",
      porque: { pergunta: "Por que o K⁺ fica fora do balanço, mas entra na massa?", resposta: "Porque ele não muda de Nox, é espectador. Só que veio junto no frasco: os 0,790 g pesados são de KMnO₄, e não de MnO₄⁻. Por isso se usa a massa molar do sal inteiro." },
    },
  ],
  simulation: {
    id: "balanceamento-redox",
    prompt:
      "Escolha uma reação e **preveja** o agente oxidante antes de abrir os passos. Depois acompanhe o roteiro: veja o que muda entre os cinco estados de cada semirreação (átomos, O, H, carga) e como o mmc dos elétrons define os multiplicadores. Em meio básico, procure de onde saem os OH⁻ e a água final. Repare que a conferência final sempre fecha átomos e carga.",
  },
  moreSimulations: [
    {
      id: "serie-atividade",
      prompt:
        "Escolha um metal sólido e uma solução (um íon ou um ácido) e **preveja** se há reação olhando só a ordem da série. Teste alguns pares: Cu + Zn²⁺, Cu + Ag⁺, Fe + Cu²⁺ e Fe + Al³⁺. Depois escolha H⁺ (ácido) como solução e descubra quais metais reagem com ácido: em que ponto da série fica o limite?",
    },
  ],
  historia: {
    marcos: [
      { quando: "1779", titulo: "Oxidar era juntar oxigênio", texto: "Antoine Lavoisier dá nome ao oxigênio e usa *oxidação* para a reação de uma substância com ele. Por muito tempo o termo quis dizer só isso. A palavra ficou, o sentido cresceu, e é por isso que hoje se fala em oxidação sem nenhum oxigênio por perto." },
      { quando: "1783", titulo: "O fim do flogisto", texto: "Nas *Réflexions sur le phlogistique*, Lavoisier mostra que a teoria aceita da combustão se contradiz. Ela dizia que o metal, ao queimar, perdia uma substância, o flogisto. Mas ele fica mais pesado. A explicação que sobra é que ele ganha alguma coisa do ar." },
      { quando: "1807", titulo: "Davy usa a pilha como redutor", texto: "Humphry Davy passa corrente por soda e potassa cáusticas e isola o sódio e o potássio. Nenhum redutor químico da época conseguia tirá-los dos compostos. Com a eletricidade fornecendo os elétrons, conseguiu-se: os dois estão no topo da série de atividade." },
      { quando: "1897", titulo: "O elétron aparece", texto: "J. J. Thomson mostra que os raios catódicos são partículas negativas. Só depois disso dá para dizer o que a oxidação é de verdade: perder elétrons, com ou sem oxigênio na história. As semirreações deste tópico, com o $\\ce{e-}$ escrito, dependem dessa descoberta." },
      { quando: "1938", titulo: "O estado de oxidação ganha nome", texto: "Wendell Latimer populariza, num livro sobre potenciais eletroquímicos, a expressão *oxidation state*. A contabilidade que se faz com o Nox é essa: uma carga de mentira que serve para achar quantos elétrons trocaram de mão." },
      { quando: "1990", titulo: "As regras em ordem", texto: "A IUPAC, que cuida da linguagem da química, adota um conjunto de regras para determinar o estado de oxidação. É a lista deste tópico, em que a regra de cima vence a de baixo. É uma convenção, e por isso dá para aplicá-la sem conhecer a molécula por dentro." },
    ],
    alegorias: [
      { titulo: "A transferência bancária", texto: "Todo valor que sai de uma conta entra em outra. O redutor é quem paga, o oxidante é quem recebe, e o extrato só fecha se a soma dos débitos for igual à dos créditos. Balancear pelas semirreações é conferir os dois extratos.", ondeFalha: "dinheiro pode ficar parado no meio do caminho. Elétron, em solução, não: não existe elétron sobrando na equação final. E o nome confunde: quem paga elétrons é o que *oxida*." },
      { titulo: "Dividir a conta do restaurante", texto: "No Nox, cada ligação é uma conta que, em vez de dividida, vai inteira para o mais eletronegativo. É injusto, mas é simples, e todos fazem do mesmo jeito. No fim, a soma tem de bater com a carga da espécie.", ondeFalha: "na molécula de verdade a conta é dividida. O carbono do $\\ce{CO2}$ não tem carga 4+: o Nox +4 é o resultado de uma regra, e não uma medida." },
    ],
  },
  mindmap: {
    label: "Reação redox",
    note: "Transferência de elétrons: oxidação e redução sempre juntas.",
    children: [
      {
        label: "Número de oxidação",
        note: "Carga que o átomo teria se a ligação fosse 100 % iônica.",
        children: [
          { label: "Sobe = oxida", note: "Perde elétrons; a espécie é o agente redutor." },
          { label: "Desce = reduz", note: "Ganha elétrons; a espécie é o agente oxidante." },
          { label: "Soma = carga da espécie", note: "0 se neutra." },
        ],
      },
      {
        label: "Semirreações",
        note: "Duas etapas: uma perde e a outra ganha elétrons.",
        children: [
          { label: "Conservar massa e carga", note: "A carga só se ajusta com e⁻." },
          { label: "Igualar e⁻ pelo mmc", note: "Multiplicador = mmc ÷ e⁻ da semirreação." },
          { label: "Somar e cancelar e⁻", note: "No fim, conferir átomos e carga." },
        ],
      },
      {
        label: "Meio ácido",
        note: "Roteiro: átomos, O, H, carga.",
        children: [
          { label: "O → H₂O", note: "Primeiro o oxigênio." },
          { label: "H → H⁺", note: "Depois o hidrogênio." },
          { label: "Carga → e⁻", note: "Por último, a carga." },
        ],
      },
      {
        label: "Meio básico",
        note: "Balanceie como ácido e neutralize o H⁺.",
        children: [
          { label: "+ OH⁻ nos dois lados", note: "Tantos quantos forem os H⁺." },
          { label: "H⁺ + OH⁻ → H₂O", note: "Depois simplifique a água." },
        ],
      },
      {
        label: "Série de atividade",
        note: "Ordem do poder redutor dos metais.",
        children: [
          { label: "Acima desloca abaixo", note: "O contrário não ocorre." },
          { label: "Acima do H₂: ácido", note: "Reage e libera H₂." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Confundir os papéis: o agente oxidante é o que **é reduzido**, e o agente redutor é o que **é oxidado**.",
    "Tomar Nox por carga. No Cr₂O₇²⁻ a carga é 2− e o Nox do Cr é +6; em peróxidos o O é −1 e não −2.",
    "Esquecer que o Nox é por átomo: no Cr₂O₇²⁻ são dois Cr, então 2x + 7(−2) = −2 e x = +6.",
    "Ajustar a carga com H⁺ ou OH⁻. Só os elétrons mudam a carga sem mexer nos átomos.",
    "Não igualar os elétrons antes de somar, ou multiplicar cada semirreação pelos elétrons da outra sem simplificar pelo mmc.",
    "Deixar H⁺ na equação final de meio básico (ou OH⁻ na de meio ácido).",
    "Em meio básico, somar OH⁻ só de um lado: ele vai aos **dois** lados, na mesma quantidade dos H⁺.",
    "Ler a série de atividade ao contrário. O metal que está **abaixo** não desloca o de cima: Cu + ZnSO₄ não reage.",
    "Fazer a estequiometria com a equação não balanceada: a proporção em mol sai errada.",
  ],
  curiosities: [
    "O termo 'redução' vem da metalurgia: aquecer um minério metálico (um óxido, por exemplo) para obter o metal fazia a massa diminuir, e o minério era 'reduzido' a metal. Lavoisier mostrou que a perda de massa era oxigênio saindo como gás; só depois se entendeu que o átomo do metal ganha elétrons.",
    "O Nox pode ser fracionário porque é uma média entre átomos do mesmo elemento. Na magnetita, Fe₃O₄, o ferro tem Nox médio +8/3: dois Fe³⁺ e um Fe²⁺.",
    "Os bafômetros mais antigos faziam o ar da respiração passar por uma solução de dicromato de potássio, que oxida o etanol a ácido acético e muda de cor no processo; um feixe de luz e um detector medem a mudança. O nome Breathalyzer é marca de aparelhos criados por Robert Borkenstein nos anos 1950.",
    "No KO₂, o superóxido de potássio usado para regenerar o oxigênio em equipamentos de respiração de circuito fechado, o oxigênio tem Nox −½. Nox fracionário parece estranho, mas vem da conta: K é +1 e os dois O somam −1.",
  ],
  applications: [
    {
      title: "Bafômetro de dicromato",
      text: "O etanol do ar expirado reduz o dicromato em meio ácido: 3 CH₃CH₂OH + 2 Cr₂O₇²⁻ + 16 H⁺ → 3 CH₃COOH + 4 Cr³⁺ + 11 H₂O. O Cr passa de +6 a +3 (ganha 3 e⁻ por Cr) e o C do álcool sobe de Nox ao virar ácido acético. A cor da solução muda (do laranja do dicromato para o verde do Cr³⁺), e a intensidade da mudança indica a quantidade de etanol.",
    },
    {
      title: "Metal desloca metal: o prego no sulfato de cobre",
      text: "Fe + CuSO₄ → FeSO₄ + Cu. O ferro está acima do cobre na série de atividade, então oxida e reduz o Cu²⁺: o cobre se deposita no prego e o azul da solução desaparece. Num prego em sulfato de alumínio nada ocorre, porque o ferro está abaixo do alumínio.",
    },
    {
      title: "Fogos de artifício",
      text: "A luz branca intensa vem da queima do magnésio: 2 Mg + O₂ → 2 MgO. Cada Mg cede 2 e⁻ ao oxigênio, e a reação libera muita energia como luz e calor.",
    },
  ],
  quiz: [
    {
      id: "eletroquimica-1-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Na reação 2 Mg + O₂ → 2 MgO, qual espécie é o agente redutor?",
      options: ["O₂, porque é reduzido", "Mg, porque é oxidado", "MgO, porque é o produto", "Nenhuma: não há transferência de elétrons"],
      correct: 1,
      explanation:
        "O Mg vai de 0 a +2: perde elétrons e oxida. Por isso é o agente **redutor** (ele reduz o O₂). O O₂ vai de 0 a −2: é reduzido e é o agente oxidante. Marcar O₂ confunde 'o que é reduzido' com 'o agente redutor'. O MgO é produto: nem oxidante nem redutor. E há transferência de 4 e⁻ por O₂.",
    },
    {
      id: "eletroquimica-1-q3",
      kind: "mcq",
      nivel: 1,
      prompt: "Em qual destas espécies o oxigênio tem Nox −1?",
      options: ["H₂O", "CO₂", "H₂O₂", "Fe₂O₃"],
      correct: 2,
      explanation:
        "No peróxido de hidrogênio, H₂O₂: 2(+1) + 2x = 0, então x = −1 (a ligação O–O não conta como transferência). Em H₂O, CO₂ e Fe₂O₃ o oxigênio é −2, o valor usual.",
    },
    {
      id: "eletroquimica-1-q2",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o Nox médio do enxofre no íon tiossulfato, S₂O₃²⁻?",
      answer: 2,
      tolerance: 0.01,
      unit: "(Nox)",
      explanation:
        "A soma dos Nox é a carga do íon: 2x + 3(−2) = −2, então 2x = 4 e x = +2. É um valor médio entre os dois enxofres. Quem esquece de multiplicar por 2 (são dois átomos de S) obtém +4; quem usa a carga 2+ no lugar de 2− também chega a +4.",
    },
    {
      id: "eletroquimica-1-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Na reação Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s), o que acontece com o íon Ag⁺?",
      options: ["Oxida e é o agente redutor", "Reduz e é o agente redutor", "Oxida e é o agente oxidante", "Reduz e é o agente oxidante"],
      correct: 3,
      explanation:
        "O Ag⁺ vai de +1 a 0: ganha um elétron, **reduz**. Quem reduz é, ao mesmo tempo, o agente **oxidante** (ele oxida o Cu). As opções que juntam 'oxida' com 'agente oxidante', ou 'reduz' com 'agente redutor', misturam o papel na reação com o nome do agente: são sempre opostos.",
    },
    {
      id: "eletroquimica-1-q5",
      kind: "num",
      nivel: 2,
      prompt: "Quantos elétrons cada íon MnO₄⁻ recebe ao virar Mn²⁺ em meio ácido?",
      answer: 5,
      tolerance: 0.01,
      unit: "e⁻",
      explanation:
        "O Mn vai de +7 a +2: cada Mn ganha 5 e⁻. Pelo roteiro: MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O (carga: −1 + 8 − 5 = +2). Quem responde 4 conta os oxigênios; quem responde 8, os H⁺.",
    },
    {
      id: "eletroquimica-1-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "No roteiro de meio ácido, o que se faz logo depois de balancear os átomos que não são O nem H?",
      options: ["Balancear o O com H₂O", "Balancear o H com H⁺", "Balancear a carga com e⁻", "Igualar os elétrons das duas semirreações"],
      correct: 0,
      explanation:
        "Primeiro o O, com H₂O; só depois o H, com H⁺; a carga com e⁻ vem por último, e só então se igualam os elétrons. A ordem importa porque as H₂O do passo do O trazem hidrogênios que precisam ser contados no passo do H.",
    },
    {
      id: "eletroquimica-1-q8",
      kind: "mcq",
      nivel: 2,
      prompt: "Pela série de atividade, qual destas reações ocorre?",
      options: ["Cu + ZnSO₄ → CuSO₄ + Zn", "Zn + CuSO₄ → ZnSO₄ + Cu", "Ag + CuSO₄ → Ag₂SO₄ + Cu", "Au + HCl → AuCl₃ + H₂"],
      correct: 1,
      explanation:
        "O Zn está **acima** do Cu na série: é mais redutor, e desloca o Cu²⁺. As outras três vão no sentido contrário: Cu está abaixo do Zn, Ag está abaixo do Cu, e Au está abaixo do H₂, então não reage com ácido.",
    },
    {
      id: "eletroquimica-1-q7",
      kind: "mcq",
      nivel: 3,
      prompt: "Uma equação balanceada em meio ácido tem 6 H⁺ do lado esquerdo. Como convertê-la para meio básico?",
      options: [
        "Dividir toda a equação por 6",
        "Trocar cada H⁺ por um OH⁻ e manter o resto",
        "Somar 6 OH⁻ só ao lado direito",
        "Somar 6 OH⁻ aos dois lados e juntar H⁺ + OH⁻ em 6 H₂O do lado em que está o H⁺",
      ],
      correct: 3,
      explanation:
        "Somar o mesmo número de OH⁻ aos dois lados preserva o balanço; no lado do H⁺, os 6 H⁺ + 6 OH⁻ viram 6 H₂O, e depois se simplifica a água. Trocar H⁺ por OH⁻ muda a carga; somar OH⁻ só de um lado desbalanceia a carga e os átomos; dividir por 6 não elimina o H⁺.",
    },
    {
      id: "eletroquimica-1-q9",
      kind: "num",
      nivel: 3,
      prompt: "Em meio ácido, a reação Zn + NO₃⁻ → Zn²⁺ + NH₄⁺ balanceada consome quantos mols de H⁺ para 4 mol de Zn?",
      answer: 10,
      tolerance: 0.01,
      unit: "mol de H⁺",
      explanation:
        "Oxidação: Zn → Zn²⁺ + 2 e⁻ (× 4). Redução: o N vai de +5 a −3 e ganha 8 e⁻: NO₃⁻ + 10 H⁺ + 8 e⁻ → NH₄⁺ + 3 H₂O. Somando: 4 Zn + NO₃⁻ + 10 H⁺ → 4 Zn²⁺ + NH₄⁺ + 3 H₂O. Dos 10 H⁺, 6 viram água e 4 ficam no NH₄⁺. Quem esquece os 4 H do amônio responde 6.",
    },
    {
      id: "eletroquimica-1-q10",
      kind: "num",
      nivel: 3,
      prompt: "Qual é o Nox médio do carbono no etanol, C₂H₅OH?",
      answer: -2,
      unit: "(Nox)",
      tolerance: 0.001,
      explanation:
        "C₂H₆O: 2x + 6(+1) + (−2) = 0, então x = −2. Os dois carbonos não são iguais: o do CH₃ tem −3 e o do CH₂OH, −1. O Nox médio basta para contar elétrons, e é por isso que ele pode até ser fracionário.",
    },
    {
      id: "eletroquimica-1-q11",
      kind: "num",
      nivel: 4,
      prompt: "Balanceie em meio ácido: MnO₄⁻ + H₂O₂ → Mn²⁺ + O₂. Qual é a soma de todos os coeficientes (menores inteiros), contando H⁺ e H₂O?",
      answer: 28,
      unit: "(soma)",
      tolerance: 0.001,
      explanation:
        "Redução: MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O (× 2). Oxidação: H₂O₂ → O₂ + 2 H⁺ + 2 e⁻ (× 5). Soma: 2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 5 O₂ + 8 H₂O, e 2 + 5 + 6 + 2 + 5 + 8 = 28. Aqui a água oxigenada é o redutor: o O dela vai de −1 a 0.",
    },
    {
      id: "eletroquimica-1-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "Ao borbulhar cloro em soda fria forma-se água sanitária: Cl₂ + 2 OH⁻ → Cl⁻ + ClO⁻ + H₂O. Quem é o oxidante e quem é o redutor?",
      options: [
        "O Cl₂ faz os dois papéis: um Cl vai de 0 a −1 e o outro, de 0 a +1",
        "O Cl₂ é o oxidante e o OH⁻ é o redutor",
        "O OH⁻ é o oxidante e o Cl₂ é o redutor",
        "Não é redox: é uma reação ácido-base",
      ],
      correct: 0,
      explanation:
        "O Nox do O (−2) e o do H (+1) não mudam, então o OH⁻ não troca elétrons. Quem muda é só o cloro, e nos dois sentidos: isso se chama desproporcionamento. A presença de OH⁻ faz parecer ácido-base, mas o que decide é se algum Nox muda.",
    },
    {
      id: "eletroquimica-1-q13",
      kind: "num",
      nivel: 5,
      prompt: "Em meio básico, o alumínio reduz o nitrato: Al + NO₃⁻ → Al(OH)₄⁻ + NH₃. Na equação balanceada com menores inteiros, qual é o coeficiente do OH⁻?",
      answer: 5,
      unit: "OH⁻",
      tolerance: 0.001,
      explanation:
        "Al → +3 perde 3 e⁻; N vai de +5 a −3 e ganha 8 e⁻: 8 Al para 3 NO₃⁻. Carga: à direita, 8 Al(OH)₄⁻ dá −8; à esquerda, 3 NO₃⁻ dá −3, e faltam 5 OH⁻. Fechando com água: 8 Al + 3 NO₃⁻ + 5 OH⁻ + 18 H₂O → 8 Al(OH)₄⁻ + 3 NH₃. Confira o O: 9 + 5 + 18 = 32 = 8 × 4.",
    },
    {
      id: "eletroquimica-1-q14",
      kind: "num",
      nivel: 5,
      prompt: "Dissolve-se 1,000 g de minério, e todo o ferro vira Fe²⁺. A titulação gasta 25,0 mL de KMnO₄ 0,0200 mol/L em meio ácido (Fe²⁺ → Fe³⁺, MnO₄⁻ → Mn²⁺). Qual é a porcentagem de ferro no minério? (Fe = 55,845 g/mol)",
      answer: 13.96,
      unit: "%",
      tolerance: 0.005,
      explanation:
        "Cada MnO₄⁻ recebe 5 e⁻ e cada Fe²⁺ dá 1: a razão é 5 Fe²⁺ : 1 MnO₄⁻. n(MnO₄⁻) = 5,00 × 10⁻⁴ mol, n(Fe) = 2,50 × 10⁻³ mol = 0,1396 g, ou 13,96 %. Com a razão 1 : 1 sai 2,8 %: em titulação redox, quem manda na proporção são os elétrons.",
    },
  ],
  problemIds: ["quimica-redox-multiplicadores"],
};
