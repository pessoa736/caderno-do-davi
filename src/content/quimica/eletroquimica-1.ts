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
- Oxigênio: **−2**. Exceções: −1 nos peróxidos (H₂O₂, K₂O₂), −½ nos superóxidos (NaO₂) e +2 no OF₂.
- A soma dos Nox é **0** numa espécie neutra e é igual à **carga** num íon poliatômico.

O Nox de um elemento sai de uma equação do 1º grau. No K₂Cr₂O₇: 2(+1) + 2x + 7(−2) = 0, então x = **+6**. No C₂O₄²⁻: 2x + 4(−2) = −2, então x = **+3**. No NH₄⁺: x + 4(+1) = +1, então x = **−3**.

O Nox pode ser fracionário, porque é uma média: no Fe₃O₄ (magnetita) o ferro tem Nox médio +8/3.`,
    },
    {
      title: "Quem oxida e quem reduz",
      body: `Para analisar uma reação, escreva o Nox de cada elemento nos reagentes e nos produtos e compare:

1. O elemento cujo Nox **sobe** foi **oxidado**; a espécie que o contém é o **agente redutor**.
2. O elemento cujo Nox **desce** foi **reduzido**; a espécie que o contém é o **agente oxidante**.
3. O total de elétrons perdidos é igual ao total de elétrons ganhos.

Exemplo, a redução do minério de ferro: 2 Fe₂O₃ + 3 C → 4 Fe + 3 CO₂. O Fe vai de +3 a 0 (reduz): o Fe₂O₃ é o agente oxidante. O C vai de 0 a +4 (oxida): o C é o agente redutor. Conferência: 4 Fe × 3 e⁻ ganhos = 12 e⁻ e 3 C × 4 e⁻ perdidos = 12 e⁻.

> O agente é a espécie inteira (MnO₄⁻, Fe₂O₃), não só o elemento que muda de Nox.`,
    },
    {
      title: "Semirreações: conservar massa e carga",
      body: `Balancear uma equação redox é conservar duas coisas: a **massa** (os átomos de cada elemento) e a **carga**. A carga só se ajusta com **elétrons**.

A mesma reação pode ser escrita de três formas: **molecular** (como se tudo fosse molécula neutra), **iônica** (eletrólitos fortes dissociados) e **iônica simplificada**, sem os **íons espectadores**, que não participam. Exemplo da aula:

$$ \\ce{FeCl3 + SnCl2 -> FeCl2 + SnCl4}
$$ \\ce{Fe^3+ + Sn^2+ -> Fe^2+ + Sn^4+}

Separe a iônica simplificada em duas semirreações e balanceie cada uma:

$$ \\ce{Sn^2+ -> Sn^4+ + 2e-} \\qquad \\text{oxidação}
$$ \\ce{Fe^3+ + e- -> Fe^2+} \\quad (\\times 2) \\qquad \\text{redução}

Multiplique para que os elétrons se igualem, some e cancele os elétrons:

$$ \\ce{2Fe^3+ + Sn^2+ -> 2Fe^2+ + Sn^4+}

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

Exemplo da aula: Cr(OH)₃ + ClO⁻ → CrO₄²⁻ + Cl⁻. Em meio ácido, o roteiro dá:

$$ \\ce{2Cr(OH)3 + 3ClO- -> 2CrO4^2- + 3Cl- + 4H+ + H2O}

Some 4 OH⁻ aos dois lados. À direita, 4 H⁺ + 4 OH⁻ → 4 H₂O, que com a H₂O que já havia faz 5 H₂O:

$$ \\ce{2Cr(OH)3 + 3ClO- + 4OH- -> 2CrO4^2- + 3Cl- + 5H2O}

Carga: −3 − 4 = −7 à esquerda; −4 − 3 = −7 à direita.`,
    },
    {
      title: "Série de atividade dos metais",
      body: `A **série de atividade** ordena os metais pelo **poder redutor**: o mais ativo oxida com mais facilidade. Com ela se prevê, sem calcular nada, se uma reação de deslocamento ocorre.

Ordem da tabela da aula, do mais ativo ao menos ativo: Li, K, Ba, Ca, Na · Mg, Al, Zn, Cr, Fe, Cd · Co, Ni, Sn, Pb · H₂ · Cu, Ag, Hg, Pt, Au.

- **Regra do deslocamento:** um metal sólido reduz o íon de qualquer metal que esteja **abaixo** dele na série. O contrário não ocorre.
- **Regra do hidrogênio:** os metais **acima do H₂** reagem com ácido e liberam H₂ (Zn + 2 H⁺ → Zn²⁺ + H₂). Cu, Ag, Hg, Pt e Au não reagem.
- **Zonas da tabela:** de Li a Na reagem com água fria e liberam H₂; de Mg a Cd, com vapor de água; de Co a Pb, com ácidos; de Cu a Au, nem com água nem com ácidos.

Da aula: ZnSO₄ + Cu → ? O Cu está **abaixo** do Zn: **não ocorre**. Ag₂SO₄ + Cu → ? O Cu está **acima** da Ag: ocorre, Cu + Ag₂SO₄ → CuSO₄ + 2 Ag. O prego de ferro em CuSO₄: Fe + CuSO₄ → FeSO₄ + Cu. Em sulfato de alumínio, nada: o Fe está abaixo do Al.

Mais ativo também quer dizer que reage mais depressa com o H⁺. No capítulo seguinte esta mesma ordem reaparece como potencial de redução crescente.`,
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
      statement: "Balanceie em meio ácido: H₂SO₃(aq) + MnO₄⁻(aq) → SO₄²⁻(aq) + Mn²⁺(aq).",
      steps: [
        "Separe em duas semirreações. Oxidação: H₂SO₃ → SO₄²⁻ (o S vai de +4 a +6). Redução: MnO₄⁻ → Mn²⁺ (o Mn vai de +7 a +2).",
        "Oxidação. O S já está balanceado. O: 3 à esquerda e 4 à direita, então 1 H₂O à esquerda: H₂SO₃ + H₂O → SO₄²⁻. H: 2 + 2 = 4 à esquerda, então 4 H⁺ à direita. Carga: esquerda 0; direita −2 + 4 = +2; 2 e⁻ à direita. H₂SO₃ + H₂O → SO₄²⁻ + 4 H⁺ + 2 e⁻.",
        "Redução (a do permanganato, como na teoria): MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O.",
        "Iguale os elétrons: mmc(2, 5) = 10. Oxidação × 5: 5 H₂SO₃ + 5 H₂O → 5 SO₄²⁻ + 20 H⁺ + 10 e⁻. Redução × 2: 2 MnO₄⁻ + 16 H⁺ + 10 e⁻ → 2 Mn²⁺ + 8 H₂O.",
        "Some e cancele os 10 e⁻: 5 H₂SO₃ + 2 MnO₄⁻ + 5 H₂O + 16 H⁺ → 5 SO₄²⁻ + 2 Mn²⁺ + 8 H₂O + 20 H⁺.",
        "Simplifique: 5 H₂O saem dos dois lados (restam 3 H₂O à direita) e 16 H⁺ saem dos dois lados (restam 4 H⁺ à direita).",
        "Confira. H: 10 à esquerda e 4 + 6 = 10 à direita. O: 15 + 8 = 23 à esquerda e 20 + 3 = 23 à direita. Carga: −2 à esquerda e −10 + 4 + 4 = −2 à direita.",
      ],
      answer: "5 H₂SO₃ + 2 MnO₄⁻ → 5 SO₄²⁻ + 2 Mn²⁺ + 4 H⁺ + 3 H₂O. Agente oxidante: MnO₄⁻. Agente redutor: H₂SO₃. Elétrons transferidos: 10.",
    },
    {
      statement: "Balanceie em meio básico: C₂O₄²⁻(aq) + MnO₄⁻(aq) → CO₃²⁻(aq) + MnO₂(s).",
      steps: [
        "Balanceie como em meio ácido. Oxidação: C₂O₄²⁻ → CO₃²⁻. C: 2 CO₃²⁻ à direita. O: 4 à esquerda e 6 à direita, então 2 H₂O à esquerda. H: 4 H⁺ à direita. Carga: esquerda −2; direita −4 + 4 = 0; 2 e⁻ à direita. C₂O₄²⁻ + 2 H₂O → 2 CO₃²⁻ + 4 H⁺ + 2 e⁻.",
        "Redução: MnO₄⁻ → MnO₂. O: 4 à esquerda e 2 à direita, então 2 H₂O à direita. H: 4 H⁺ à esquerda. Carga: esquerda −1 + 4 = +3; direita 0; 3 e⁻ à esquerda. MnO₄⁻ + 4 H⁺ + 3 e⁻ → MnO₂ + 2 H₂O.",
        "mmc(2, 3) = 6. Oxidação × 3: 3 C₂O₄²⁻ + 6 H₂O → 6 CO₃²⁻ + 12 H⁺ + 6 e⁻. Redução × 2: 2 MnO₄⁻ + 8 H⁺ + 6 e⁻ → 2 MnO₂ + 4 H₂O.",
        "Some e simplifique: 4 H₂O saem dos dois lados (restam 2 H₂O à esquerda) e 8 H⁺ saem dos dois lados (restam 4 H⁺ à direita): 3 C₂O₄²⁻ + 2 MnO₄⁻ + 2 H₂O → 6 CO₃²⁻ + 2 MnO₂ + 4 H⁺.",
        "Passe para meio básico: some 4 OH⁻ aos dois lados. À direita, 4 H⁺ + 4 OH⁻ → 4 H₂O: 3 C₂O₄²⁻ + 2 MnO₄⁻ + 2 H₂O + 4 OH⁻ → 6 CO₃²⁻ + 2 MnO₂ + 4 H₂O.",
        "Cancele 2 H₂O dos dois lados. Confira a carga: −6 − 2 − 4 = −12 à esquerda e −12 à direita; não restou H⁺.",
      ],
      answer: "4 OH⁻ + 3 C₂O₄²⁻ + 2 MnO₄⁻ → 6 CO₃²⁻ + 2 MnO₂ + 2 H₂O. Agente oxidante: MnO₄⁻. Agente redutor: C₂O₄²⁻. Elétrons transferidos: 6.",
    },
    {
      statement:
        "Quantos gramas de sulfito de sódio, Na₂SO₃, reagem por completo com 12,4 g de dicromato de potássio, K₂Cr₂O₇, em solução ácida? Os produtos incluem íons sulfato e cromo(III). M(K₂Cr₂O₇) = 294,2 g/mol e M(Na₂SO₃) = 126,1 g/mol.",
      steps: [
        "Equação iônica: SO₃²⁻ + Cr₂O₇²⁻ → SO₄²⁻ + Cr³⁺ (o Na⁺ e o K⁺ são espectadores).",
        "Oxidação: SO₃²⁻ + H₂O → SO₄²⁻ + 2 H⁺ + 2 e⁻. Redução: Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O.",
        "mmc(2, 6) = 6: oxidação × 3, redução × 1. Somando e simplificando: 3 SO₃²⁻ + Cr₂O₇²⁻ + 8 H⁺ → 3 SO₄²⁻ + 2 Cr³⁺ + 4 H₂O. A proporção é 3 mol de sulfito para 1 mol de dicromato.",
        "n(K₂Cr₂O₇) = 12,4 g ÷ 294,2 g/mol = 0,04215 mol.",
        "n(Na₂SO₃) = 3 × 0,04215 mol = 0,1264 mol.",
        "m(Na₂SO₃) = 0,1264 mol × 126,1 g/mol = 15,9 g.",
      ],
      answer: "Cerca de 15,9 g de Na₂SO₃.",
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
        "Escolha um metal sólido e uma solução (um íon ou um ácido) e **preveja** se há reação olhando só a ordem da série. Teste os casos da aula: Cu + Zn²⁺, Cu + Ag⁺, Fe + Cu²⁺ e Fe + Al³⁺. Depois escolha H⁺ (ácido) como solução e descubra quais metais reagem com ácido: em que ponto da série fica o limite?",
    },
  ],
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
    "No NaO₂ (superóxido de sódio) o oxigênio tem Nox −½. Nox fracionário parece estranho, mas vem da conta: Na é +1 e os dois O somam −1.",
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
      prompt: "Na reação 2 Mg + O₂ → 2 MgO, qual espécie é o agente redutor?",
      options: ["O₂, porque é reduzido", "Mg, porque é oxidado", "MgO, porque é o produto", "Nenhuma: não há transferência de elétrons"],
      correct: 1,
      explanation:
        "O Mg vai de 0 a +2: perde elétrons e oxida. Por isso é o agente **redutor** (ele reduz o O₂). O O₂ vai de 0 a −2: é reduzido e é o agente oxidante. Marcar O₂ confunde 'o que é reduzido' com 'o agente redutor'. O MgO é produto: nem oxidante nem redutor. E há transferência de 4 e⁻ por O₂.",
    },
    {
      id: "eletroquimica-1-q2",
      kind: "num",
      prompt: "Qual é o Nox médio do enxofre no íon tiossulfato, S₂O₃²⁻?",
      answer: 2,
      tolerance: 0.01,
      unit: "(Nox)",
      explanation:
        "A soma dos Nox é a carga do íon: 2x + 3(−2) = −2, então 2x = 4 e x = +2. É um valor médio entre os dois enxofres. Quem esquece de multiplicar por 2 (são dois átomos de S) obtém +4; quem usa a carga 2+ no lugar de 2− também chega a +4.",
    },
    {
      id: "eletroquimica-1-q3",
      kind: "mcq",
      prompt: "Em qual destas espécies o oxigênio tem Nox −1?",
      options: ["H₂O", "H₂O₂", "CO₂", "Fe₂O₃"],
      correct: 1,
      explanation:
        "No peróxido de hidrogênio, H₂O₂: 2(+1) + 2x = 0, então x = −1 (a ligação O–O não conta como transferência). Em H₂O, CO₂ e Fe₂O₃ o oxigênio é −2, o valor usual.",
    },
    {
      id: "eletroquimica-1-q4",
      kind: "mcq",
      prompt: "Na reação Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s), o que acontece com o íon Ag⁺?",
      options: ["Oxida e é o agente redutor", "Reduz e é o agente oxidante", "Oxida e é o agente oxidante", "Reduz e é o agente redutor"],
      correct: 1,
      explanation:
        "O Ag⁺ vai de +1 a 0: ganha um elétron, **reduz**. Quem reduz é, ao mesmo tempo, o agente **oxidante** (ele oxida o Cu). As opções que juntam 'oxida' com 'agente oxidante', ou 'reduz' com 'agente redutor', misturam o papel na reação com o nome do agente: são sempre opostos.",
    },
    {
      id: "eletroquimica-1-q5",
      kind: "num",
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
      prompt: "No roteiro de meio ácido, o que se faz logo depois de balancear os átomos que não são O nem H?",
      options: ["Balancear o H com H⁺", "Balancear o O com H₂O", "Balancear a carga com e⁻", "Igualar os elétrons das duas semirreações"],
      correct: 1,
      explanation:
        "Primeiro o O, com H₂O; só depois o H, com H⁺; a carga com e⁻ vem por último, e só então se igualam os elétrons. A ordem importa porque as H₂O do passo do O trazem hidrogênios que precisam ser contados no passo do H.",
    },
    {
      id: "eletroquimica-1-q7",
      kind: "mcq",
      prompt: "Uma equação balanceada em meio ácido tem 6 H⁺ do lado esquerdo. Como convertê-la para meio básico?",
      options: [
        "Somar 6 OH⁻ aos dois lados e juntar H⁺ + OH⁻ em 6 H₂O do lado em que está o H⁺",
        "Trocar cada H⁺ por um OH⁻ e manter o resto",
        "Somar 6 OH⁻ só ao lado direito",
        "Dividir toda a equação por 6",
      ],
      correct: 0,
      explanation:
        "Somar o mesmo número de OH⁻ aos dois lados preserva o balanço; no lado do H⁺, os 6 H⁺ + 6 OH⁻ viram 6 H₂O, e depois se simplifica a água. Trocar H⁺ por OH⁻ muda a carga; somar OH⁻ só de um lado desbalanceia a carga e os átomos; dividir por 6 não elimina o H⁺.",
    },
    {
      id: "eletroquimica-1-q8",
      kind: "mcq",
      prompt: "Pela série de atividade, qual destas reações ocorre?",
      options: ["Cu + ZnSO₄ → CuSO₄ + Zn", "Zn + CuSO₄ → ZnSO₄ + Cu", "Ag + CuSO₄ → Ag₂SO₄ + Cu", "Au + HCl → AuCl₃ + H₂"],
      correct: 1,
      explanation:
        "O Zn está **acima** do Cu na série: é mais redutor, e desloca o Cu²⁺. As outras três vão no sentido contrário: Cu está abaixo do Zn, Ag está abaixo do Cu, e Au está abaixo do H₂, então não reage com ácido.",
    },
    {
      id: "eletroquimica-1-q9",
      kind: "num",
      prompt: "Em meio ácido, a reação Cu + NO₃⁻ → Cu²⁺ + NO balanceada consome quantos mols de H⁺ para 3 mol de Cu?",
      answer: 8,
      tolerance: 0.01,
      unit: "mol de H⁺",
      explanation:
        "Oxidação: Cu → Cu²⁺ + 2 e⁻ (× 3). Redução: NO₃⁻ + 4 H⁺ + 3 e⁻ → NO + 2 H₂O (× 2). Somando: 3 Cu + 2 NO₃⁻ + 8 H⁺ → 3 Cu²⁺ + 2 NO + 4 H₂O. Os 8 H⁺ são os 2 × 4 da redução multiplicada por 2. Quem responde 4 esqueceu de multiplicar a redução pelo mmc.",
    },
  ],
  problemIds: ["quimica-redox-multiplicadores"],
};
