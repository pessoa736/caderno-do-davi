import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "eletroquimica-2",
  title: "Eletroquímica 2: Pilhas, Potenciais e Eletrólise",
  summary:
    "Células voltaicas e eletrolíticas: montagem e diagrama da pilha, potencial padrão, ΔG° e K, equação de Nernst, eletrólise e leis de Faraday, baterias e corrosão.",
  objectives: [
    "Identificar ânodo, cátodo, polaridade e sentido dos elétrons numa célula voltaica e escrever o diagrama da célula.",
    "Calcular E°cel = E°cátodo − E°ânodo com a tabela de potenciais de redução e prever a espontaneidade.",
    "Relacionar E°, ΔG° = −nFE° e a constante de equilíbrio K.",
    "Aplicar a equação de Nernst para a fem fora das condições padrão.",
    "Distinguir célula voltaica de eletrolítica e calcular massa, tempo ou corrente com as leis de Faraday.",
    "Explicar baterias primárias e secundárias, a célula a combustível e a proteção catódica contra a corrosão.",
  ],
  prerequisites: ["eletroquimica-1", "equilibrio-quimico"],
  antes: [
    { tema: "Semirreações", lembrete: "Oxidação perde elétrons, redução ganha. No balanço final os elétrons se cancelam." },
    { tema: "Carga, corrente e tempo", lembrete: "Q = I·t: 1 ampère durante 1 segundo leva 1 coulomb." },
    { tema: "Volt", lembrete: "1 V = 1 J/C: é a energia que cada coulomb ganha ou perde." },
    { tema: "Quociente de reação", lembrete: "Tem a forma de K, com as concentrações do momento: produtos sobre reagentes." },
  ],
  hook: {
    question:
      "Zinco metálico mergulhado numa solução de Cu²⁺ reage sozinho: o Zn se dissolve e o cobre se deposita. Mas toda a energia da reação se perde como calor na própria solução. Como fazer essa mesma reação acender uma lâmpada? E se, em vez disso, você ligar uma fonte e empurrar a reação no sentido contrário, o que passa a acontecer?",
    answer:
      "Para aproveitar a energia, **separe as semirreações**: o Zn oxida num béquer (o ânodo) e o Cu²⁺ reduz no outro (o cátodo); os elétrons passam por um fio externo, onde alimentam a lâmpada, e uma **ponte salina** fecha o circuito de íons. É a célula **voltaica**: uma reação espontânea gera eletricidade, e E° = E°cátodo − E°ânodo = 0,34 − (−0,76) = **1,10 V**. Com uma fonte externa maior que isso, o sentido se inverte: Cu → Cu²⁺ e Zn²⁺ → Zn. Essa é a célula **eletrolítica**: a eletricidade força uma reação não espontânea.",
  },
  sections: [
    {
      title: "Célula voltaica (galvânica)",
      body: `A **eletroquímica** estuda a interconversão entre energia elétrica e energia química. Todos os processos são redox:

- **Célula voltaica (galvânica):** uma reação espontânea é convertida em eletricidade.
- **Célula eletrolítica:** a eletricidade é usada para forçar uma reação não espontânea.

Com o Zn e o Cu²⁺ na mesma solução, os elétrons passam direto e a energia vira calor. Para gerar corrente, as semirreações são separadas fisicamente: cada uma ocorre numa **meia célula** (um eletrodo numa solução). Um **circuito externo** leva os elétrons, e uma **ponte salina** (um eletrólito, com cátions e ânions) fecha o circuito e mantém as cargas das soluções equilibradas.

$$ \\text{Ânodo } (-):\\quad \\ce{Zn(s) -> Zn^2+(aq) + 2e-}
$$ \\text{Cátodo } (+):\\quad \\ce{Cu^2+(aq) + 2e- -> Cu(s)}

- O **ânodo** é onde ocorre a **oxidação**. Na pilha é o polo **negativo**, e o eletrodo **perde massa**.
- O **cátodo** é onde ocorre a **redução**. Na pilha é o polo **positivo**, e o eletrodo **ganha massa**.
- No fio, os elétrons vão **do ânodo para o cátodo**. Na ponte salina, os ânions seguem para o ânodo e os cátions para o cátodo.

> Para lembrar: **Ân**odo e **Ox**idação começam com vogal; **Cát**odo e **Red**ução, com consoante.`,
      pausa: { pergunta: "Se você tirar a ponte salina, a lâmpada apaga. Por quê?", resposta: "Porque a carga se acumula: sobram íons positivos do lado do ânodo e faltam do lado do cátodo, e os elétrons param. A ponte deixa os íons passarem e mantém cada lado neutro." },
    },
    {
      title: "Diagrama de célula e eletrodos inertes",
      body: `O **diagrama de célula** resume a pilha: ânodo à esquerda e cátodo à direita, na ordem das semirreações.

$$ \\ce{Zn(s)} \\mid \\ce{Zn^2+(aq)} \\parallel \\ce{Cu^2+(aq)} \\mid \\ce{Cu(s)}

- A barra simples │ marca o **limite de fase** entre componentes da mesma meia célula.
- A barra dupla ║ marca a ponte salina: as meias células estão fisicamente separadas.
- A **vírgula** separa componentes na mesma fase, como Fe²⁺(aq), Fe³⁺(aq).
- Concentrações, quando dadas, vêm entre parênteses; sem informação, assume-se 1 mol/L.

Um eletrodo **ativo** participa da reação (Zn, Cu). Quando nenhum componente serve de eletrodo (como I⁻ e I₂, ou MnO₄⁻ e Mn²⁺), usa-se um eletrodo **inerte**, de platina ou grafite, que só fornece a superfície para a reação e deve ser indicado no diagrama:

$$ \\text{grafite} \\mid \\ce{I-(aq)} \\mid \\ce{I2(s)} \\parallel \\ce{MnO4-(aq)}, \\ce{H+(aq)}, \\ce{Mn^2+(aq)} \\mid \\text{grafite}

Exemplo: um eletrodo de Ni em NiSO₄ e um de Ag em AgNO₃, com o Ni negativo em relação à Ag. O Ni é o ânodo: Ni → Ni²⁺ + 2 e⁻. A Ag⁺ reduz: Ag⁺ + e⁻ → Ag. Equação global: Ni + 2 Ag⁺ → Ni²⁺ + 2 Ag. Diagrama: Ni(s) │ Ni²⁺(aq) ║ Ag⁺(aq) │ Ag(s).`,
    },
    {
      title: "Potencial padrão de redução",
      body: `A diferença de potencial entre os dois eletrodos é a **fem** (força eletromotriz), tensão ou voltagem da célula. 1 V = 1 J/C: cada coulomb que passa recebe 1 J de energia. Os elétrons vão do ânodo ao cátodo porque a energia potencial por carga é menor no cátodo.

Em **condições padrão** (soluções a 1 mol/L, gases a 1 atm, 25 °C) a fem é o potencial padrão **E°cel**. Por convenção só se tabelam potenciais de **redução**, E°red, medidos em relação ao **eletrodo padrão de hidrogênio** (EPH), cujo potencial é definido como zero:

$$ \\ce{2H+}(\\text{aq, 1 M}) + \\ce{2e-} \\to \\ce{H2}(\\text{g, 1 atm}) \\qquad E^\\circ = 0{,}00\\ \\text{V}

Ligando o Zn ao EPH, o Zn é o ânodo e a pilha marca 0,76 V. Como 0,76 = 0 − E°red(Zn), segue que E°red(Zn²⁺/Zn) = −0,76 V.

$$ E^\\circ_{\\text{cel}} = E^\\circ_{\\text{red}}(\\text{cátodo}) - E^\\circ_{\\text{red}}(\\text{ânodo})

- **E°cel > 0:** reação espontânea. **E°cel < 0:** não espontânea.
- Quanto mais positivo o E°red, mais forte o **agente oxidante** (a espécie à esquerda da seta: o F₂ no topo da tabela). Quanto mais negativo, mais forte o **agente redutor** (a espécie à direita: o Li no fundo).
- Uma redox espontânea ocorre entre um oxidante e qualquer redutor que esteja **abaixo** dele na tabela.
- **E° é propriedade intensiva:** ao multiplicar uma semirreação para igualar os elétrons, nunca se multiplica o E° pelos coeficientes.

Exemplos com a tabela abaixo: Cu²⁺/Fe: 0,34 − (−0,44) = 0,78 V (2 e⁻). Ag⁺/Ni: 0,80 − (−0,28) = 1,08 V (2 e⁻). Cl₂/Zn: 1,36 − (−0,76) = 2,12 V (2 e⁻). Ordem decrescente de agente oxidante para Cl₂ (1,36 V), Fe³⁺ (0,77 V) e Ni²⁺ (−0,28 V): Cl₂ > Fe³⁺ > Ni²⁺.`,
      pausa: { pergunta: "A semirreação da prata foi multiplicada por 2 para igualar os elétrons. O E° dela também dobra?", resposta: "Não. O potencial é energia por coulomb: dobrar a reação dobra a energia e a carga, e a razão fica igual. O ΔG°, sim, dobra." },
    },
    {
      title: "Tabela de potenciais de redução",
      body: `Potenciais padrão de redução a 25 °C, em volts, do mais oxidante (topo) ao mais redutor (fim):

- F₂ + 2 e⁻ → 2 F⁻: +2,87
- MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O: +1,51
- Cl₂ + 2 e⁻ → 2 Cl⁻: +1,36
- Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O: +1,33
- O₂ + 4 H⁺ + 4 e⁻ → 2 H₂O: +1,23
- Br₂ + 2 e⁻ → 2 Br⁻: +1,06
- NO₃⁻ + 4 H⁺ + 3 e⁻ → NO + 2 H₂O: +0,96
- Ag⁺ + e⁻ → Ag: +0,80
- Fe³⁺ + e⁻ → Fe²⁺: +0,77
- I₂ + 2 e⁻ → 2 I⁻: +0,54
- O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻: +0,40
- Cu²⁺ + 2 e⁻ → Cu: +0,34
- 2 H⁺ + 2 e⁻ → H₂: 0 (definido)
- Ni²⁺ + 2 e⁻ → Ni: −0,28
- Fe²⁺ + 2 e⁻ → Fe: −0,44
- Zn²⁺ + 2 e⁻ → Zn: −0,76
- 2 H₂O + 2 e⁻ → H₂ + 2 OH⁻: −0,83
- Al³⁺ + 3 e⁻ → Al: −1,66
- Na⁺ + e⁻ → Na: −2,71
- Li⁺ + e⁻ → Li: −3,05

> Tabelas de livros diferentes divergem na segunda casa decimal (o Br₂ aparece com 1,06 ou 1,07 V, o I₂ com 0,53 ou 0,54 V). Use sempre os dados que o enunciado fornece.`,
    },
    {
      title: "ΔG°, K e a fem",
      body: `O sinal da fem e o da energia livre dizem a mesma coisa sobre a espontaneidade. A T e p constantes:

$$ \\Delta G = -nFE
$$ \\Delta G^\\circ = -nFE^\\circ

n é o número (positivo, sem unidade) de elétrons transferidos na equação **balanceada**, e F é a constante de Faraday, a carga de 1 mol de elétrons: 1 F = 96 500 C/mol = 96 500 J/(V·mol). Nas contas é comum usar 96 500; o valor mais preciso é 96 485. **E > 0 e ΔG < 0** indicam reação espontânea.

Exemplo: 2 Cu + O₂ + 4 H⁺ → 2 Cu²⁺ + 2 H₂O. E° = 1,23 − 0,34 = +0,89 V e n = 4, então ΔG° = −4 · 96 500 · 0,89 = −3,44 × 10⁵ J/mol ≈ −344 kJ/mol: espontânea.

No equilíbrio, ΔG° = −RT ln K. Igualando a −nFE°, a fem padrão se liga à constante de equilíbrio:

$$ E^\\circ = \\dfrac{RT}{nF} \\ln K \\qquad \\text{a } 25\\,^\\circ\\text{C}:\\ \\log K = \\dfrac{n\\,E^\\circ}{0{,}0592}

Para a pilha de Daniell, E° = 1,10 V e n = 2: log K = 2 × 1,10 / 0,0592 ≈ 37, então K ≈ 10³⁷. A reação Zn + Cu²⁺ vai praticamente até o fim.`,
    },
    {
      title: "Equação de Nernst",
      body: `Fora das condições padrão a fem depende das concentrações. Juntando ΔG = ΔG° + RT ln Q com ΔG = −nFE e ΔG° = −nFE°, e dividindo por −nF:

$$ E = E^\\circ - \\dfrac{RT}{nF} \\ln Q
$$ \\text{a } 25\\,^\\circ\\text{C}:\\quad E = E^\\circ - \\dfrac{0{,}0592}{n} \\log Q

Q é o quociente de reação (produtos sobre reagentes; sólidos e líquidos puros ficam de fora). Com a pilha em funcionamento, os elétrons vão do ânodo ao cátodo, forma-se produto e o reagente é consumido: **Q aumenta e E diminui** até o equilíbrio, onde **Q = K e E = 0**. A pilha 'acabou'.

- Q = 1: E = E°. Q < 1 (mais reagente): E > E°. Q > 1 (mais produto): E < E°.
- Atenção à constante: com **ln**, RT/F = 0,0257 V; com **log**, 0,0257 × 2,303 = 0,0592 V.

Exemplo: Daniell com [Zn²⁺] = 1,0 mol/L e [Cu²⁺] = 0,010 mol/L. Q = [Zn²⁺]/[Cu²⁺] = 100, então E = 1,10 − (0,0592/2) · log 100 = 1,10 − 0,0592 = **1,04 V**.`,
      pausa: { pergunta: "Uma pilha funciona até parar. Quanto valem E e Q nessa hora?", resposta: "E = 0 e Q = K: a reação chegou ao equilíbrio. É isso que se chama de pilha gasta." },
    },
    {
      title: "Célula eletrolítica",
      body: `Na **célula eletrolítica**, a energia de uma fonte externa força uma reação redox **não espontânea** a acontecer. Como na pilha, a **oxidação ocorre no ânodo** e a **redução no cátodo**, e os elétrons fluem do ânodo para o cátodo. A diferença é a polaridade: a fonte externa empurra elétrons para o cátodo, que fica **negativo**, e os retira do ânodo, que fica **positivo**.

Exemplo, o par Cu e Ni (0,34 V e −0,28 V, que dá 0,62 V):

- **Voltaica** (Ni + Cu²⁺ → Ni²⁺ + Cu): ânodo Ni (oxidação, polo −), cátodo Cu (redução, polo +), E° = +0,62 V.
- **Eletrolítica** (Cu + Ni²⁺ → Cu²⁺ + Ni): ânodo Cu (oxidação, polo +), cátodo Ni (redução, polo −), E° = −0,62 V. A fonte tem de fornecer pelo menos 0,62 V.

Usos: separar elementos de seus compostos (eletrólise do NaCl fundido), gerar H₂ a partir da água, extrair e purificar metais de minérios e a **galvanoplastia**, que deposita uma camada fina de um metal sobre outro para melhorar o aspecto ou a resistência à corrosão.`,
    },
    {
      title: "Leis de Faraday: quanto se deposita",
      body: `Faraday mostrou que a massa que se forma ou se consome num eletrodo é proporcional à **quantidade de eletricidade** transferida e à **massa molar** da substância. Para reduzir 1 mol de Mg²⁺ são necessários 2 mol de elétrons: Mg²⁺ + 2 e⁻ → Mg.

$$ Q\\ (\\text{C}) = I\\ (\\text{A}) \\times t\\ (\\text{s})
$$ n(e^-) = \\dfrac{Q}{F} \\qquad F = 96\\,500\\ \\text{C/mol}
$$ m = \\dfrac{n(e^-)}{z} \\times M

z é o número de elétrons por íon (Mg²⁺: 2; Al³⁺: 3; Ag⁺: 1) e M é a massa molar. Roteiro: corrente e tempo → carga → mol de elétrons → mol de substância (pela semirreação) → massa.

Exemplo: 1,50 A durante 2,00 h em CaCl₂ fundido. t = 7 200 s; Q = 1,50 × 7 200 = 10 800 C; n(e⁻) = 10 800 / 96 500 = 0,1119 mol. Cátodo: Ca²⁺ + 2 e⁻ → Ca, então 0,0560 mol de Ca = 2,24 g. Ânodo: 2 Cl⁻ → Cl₂ + 2 e⁻, então 0,0560 mol de Cl₂ = 3,97 g.

> O tempo entra em **segundos** (A × s = C). E a massa por mol de elétrons é M/z: 9,0 g para o Al, 31,8 g para o Cu e 107,9 g para a Ag.`,
    },
    {
      title: "Baterias e células a combustível",
      body: `Uma **bateria** é uma célula voltaica (ou várias em série) usada como fonte de corrente a potencial constante. É autônoma: não precisa de ponte salina nem de componentes auxiliares.

- **Primária:** não recarregável; acaba quando a reação atinge o equilíbrio.
- **Secundária (acumulador):** recarregável; uma corrente externa inverte as reações dos eletrodos e restaura os reagentes.

Exemplos:

- **Pilha alcalina (primária):** ânodo Zn + 2 OH⁻ → ZnO + H₂O + 2 e⁻; cátodo MnO₂ + 2 H₂O + 2 e⁻ → Mn(OH)₂ + 2 OH⁻; global Zn + MnO₂ + H₂O → ZnO + Mn(OH)₂, 1,5 V.
- **Prata (primária):** Zn + Ag₂O → ZnO + 2 Ag, 1,6 V. A de mercúrio usa HgO como oxidante e dá 1,3 V.
- **Chumbo-ácido (secundária):** descarga PbO₂ + Pb + 2 H₂SO₄ → 2 PbSO₄ + 2 H₂O, 2,1 V por célula; a recarga inverte a reação.
- **Níquel–hidreto metálico (secundária):** MH + NiO(OH) → M + Ni(OH)₂, 1,4 V.
- **Célula a combustível:** um combustível (em geral H₂) oxida no ânodo e o O₂ reduz no cátodo. Em meio ácido, 2 H₂ + O₂ → 2 H₂O, E = 1,23 V.`,
    },
    {
      title: "Corrosão e proteção catódica",
      body: `**Corrosão** é a deterioração de metais por um processo eletroquímico: o metal faz o papel de ânodo (oxida) e, em geral, o oxidante é o O₂ do ar em presença de água. O contato do ferro com um metal **menos ativo**, como o cobre, **acelera** a corrosão do ferro, que passa a ser o ânodo.

Na **proteção catódica** um metal **mais ativo** que o ferro (zinco, magnésio ou alumínio) fica em contato elétrico com ele e age como ânodo: é o zinco que oxida, no lugar do ferro. Por isso se prendem blocos desses metais ao casco de navios e a tubulações, e se galvaniza (reveste com zinco) o ferro. A conta é a da tabela: Zn (−0,76 V) oxida antes do Fe (−0,44 V).`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Uma pilha tem um eletrodo de cromo em Cr(NO₃)₃ e um de cobre em Cu(NO₃)₂, com ponte salina de KNO₃. Escreva as semirreações, a equação global e o diagrama; calcule E° e ΔG°. (E°red: Cr³⁺/Cr = −0,74 V; Cu²⁺/Cu = +0,34 V)",
      steps: [
        "O ânodo é o de **menor** E°red: o Cr (−0,74 V) oxida. O cátodo é o Cu (+0,34 V): o Cu²⁺ reduz.",
        "Semirreações: Cr → Cr³⁺ + 3 e⁻ (ânodo) e Cu²⁺ + 2 e⁻ → Cu (cátodo).",
        "Iguale os elétrons: mmc(3, 2) = 6. Ânodo × 2 e cátodo × 3. Equação global: 2 Cr + 3 Cu²⁺ → 2 Cr³⁺ + 3 Cu, com n = 6 e⁻.",
        "Diagrama: Cr(s) │ Cr³⁺(aq) ║ Cu²⁺(aq) │ Cu(s).",
        "E° = E°cátodo − E°ânodo = 0,34 − (−0,74) = **+1,08 V**. Positivo: espontânea. Não se multiplica o E° por 2 nem por 3.",
        "ΔG° = −n F E° = −6 × 96 500 × 1,08 = −6,25 × 10⁵ J/mol = **−625 kJ/mol**.",
      ],
      answer: "2 Cr + 3 Cu²⁺ → 2 Cr³⁺ + 3 Cu; Cr(s) │ Cr³⁺(aq) ║ Cu²⁺(aq) │ Cu(s); E° = +1,08 V; ΔG° ≈ −625 kJ/mol.",
      porque: { pergunta: "Por que o cromo é o ânodo, e não o cobre?", resposta: "Porque ele tem o menor potencial de redução: dos dois, é o que menos segura elétrons. Se fosse o contrário, E° daria −1,08 V, e a pilha não funcionaria sozinha." },
    },
    {
      statement:
        "Calcule a fem a 298 K da pilha 2 Al(s) + 3 Ni²⁺(aq) → 2 Al³⁺(aq) + 3 Ni(s), com E° = 1,38 V, quando [Al³⁺] = 0,20 mol/L e [Ni²⁺] = 0,010 mol/L.",
      steps: [
        "Elétrons: 2 Al cedem 3 e⁻ cada, então n = 6.",
        "Q = produtos / reagentes, sem os metais sólidos: Q = [Al³⁺]² / [Ni²⁺]³. Cada concentração vai elevada ao seu coeficiente.",
        "Q = 0,20² / 0,010³ = 0,040 / 1,0 × 10⁻⁶ = 4,0 × 10⁴.",
        "log Q = log(4,0 × 10⁴) = 4,60.",
        "E = E° − (0,0592 / n) log Q = 1,38 − (0,0592 / 6)(4,60) = 1,38 − 0,045 = **1,33 V**.",
        "Conferência: Q > 1 (produto em excesso, reagente escasso) deixa a pilha abaixo do padrão, então E < E° = 1,38 V.",
      ],
      answer: "E ≈ 1,33 V.",
      porque: { pergunta: "Por que a fem ficou menor que 1,38 V?", resposta: "Porque há pouco Ni²⁺, que é o reagente: a reação tem menos força para seguir do que nas condições padrão. Na equação, Q > 1 faz o termo do log descontar." },
    },
    {
      statement:
        "A eletrólise de NaCl fundido forma sódio no cátodo: Na⁺ + e⁻ → Na. (a) Que massa de Na se forma com 15,0 A durante 3,00 × 10³ s? (b) Quantos segundos são necessários para formar 5,00 g de Na com a mesma corrente? (M(Na) = 22,99 g/mol)",
      steps: [
        "(a) Carga: Q = I · t = 15,0 A × 3,00 × 10³ s = 4,50 × 10⁴ C.",
        "n(e⁻) = 4,50 × 10⁴ C ÷ 96 500 C/mol = 0,4663 mol.",
        "Cada Na⁺ consome 1 e⁻: n(Na) = 0,4663 mol, e m = 0,4663 × 22,99 = **10,7 g**.",
        "(b) n(Na) = 5,00 g ÷ 22,99 g/mol = 0,2175 mol, então n(e⁻) = 0,2175 mol.",
        "Q = 0,2175 mol × 96 500 C/mol = 2,099 × 10⁴ C.",
        "t = Q ÷ I = 2,099 × 10⁴ C ÷ 15,0 A = **1,40 × 10³ s** (cerca de 23 min).",
      ],
      answer: "(a) 10,7 g de Na. (b) 1,40 × 10³ s.",
      porque: { pergunta: "Por que o número de mols de sódio é igual ao de elétrons?", resposta: "Porque cada Na⁺ precisa de um elétron só para virar Na. Com Mg²⁺ seriam dois por átomo, e a mesma carga formaria metade dos mols." },
    },
  ],
  simulation: {
    id: "pilha-galvanica",
    prompt:
      "Escolha dois metais e **preveja** qual será o ânodo. Confira com o E°red de cada um: o ânodo é o de menor E°. Depois mexa nas concentrações: com [íon do ânodo] muito maior que [íon do cátodo], o que acontece com E? Procure um par de metais com E° pequeno (Sn e Pb, por exemplo) e veja se dá para inverter o sinal de E só com as concentrações.",
  },
  moreSimulations: [
    {
      id: "eletrolise-faraday",
      prompt:
        "**Preveja** o efeito de dobrar a corrente e confira. Depois resolva o desafio: com a corrente marcada, quanto tempo é preciso para depositar 10 g? Faça a conta no papel (t = m · z · F / (M · I)) e use o botão de conta só para conferir. Troque de metal e veja por que o alumínio exige tanta carga por grama.",
    },
  ],
  historia: {
    marcos: [
      { quando: "1800", titulo: "Volta empilha discos", texto: "Alessandro Volta alterna discos de cobre ou prata com discos de zinco, separados por pano molhado em salmoura, e liga as pontas com um fio: passa corrente. Ele tinha investigado a *eletricidade animal* de Luigi Galvani e concluído que ela vinha do contato entre dois metais, e que a perna da rã só a denunciava. O nome *pilha* vem do empilhamento." },
      { quando: "1800", titulo: "A água se parte em dois gases", texto: "No mesmo ano, William Nicholson e Anthony Carlisle ligam uma pilha à água e veem sair hidrogênio de um fio e oxigênio do outro. É a primeira eletrólise: a mesma química, empurrada no sentido contrário." },
      { quando: "1833", titulo: "Faraday conta elétrons sem saber", texto: "Michael Faraday anuncia que a quantidade de substância decomposta é proporcional à carga que passou. O elétron só seria descoberto em 1897, mas a lei já dizia que a eletricidade vem em porções. As contas de massa depositada deste tópico são dele." },
      { quando: "1836", titulo: "Daniell faz uma pilha que não cansa", texto: "A pilha de Volta perdia força depressa. John Frederic Daniell separa o zinco e o cobre em duas soluções e obtém uma tensão estável. É a pilha dos exercícios, com $E^\\circ = 1{,}10$ V." },
      { quando: "1859", titulo: "Planté recarrega", texto: "O físico francês Gaston Planté inventa a bateria de chumbo-ácido, o primeiro tipo recarregável. A mesma célula ora é galvânica, ora é eletrolítica, conforme quem empurra os elétrons. Ela ainda dá a partida em muitos carros." },
      { quando: "1886", titulo: "O alumínio fica barato", texto: "Charles Martin Hall, nos Estados Unidos, e Paul Héroult, na França, os dois com 22 anos, descobrem em separado como obter alumínio por eletrólise da alumina dissolvida em criolita fundida. São 3 mols de elétrons para cada mol de metal, e é isso que faz do alumínio um grande consumidor de energia elétrica." },
    ],
    alegorias: [
      { titulo: "Desnível de um rio", texto: "O potencial é a altura do terreno. A água desce sozinha do alto para o baixo, e no caminho gira uma roda: é a pilha. Bombear de volta para cima gasta energia: é a eletrólise. O $E^\\circ$ da célula é a diferença entre as duas alturas, e por isso não se multiplica quando se dobra a quantidade de água.", ondeFalha: "a altura do terreno não muda enquanto a água corre. Na pilha as concentrações mudam, o desnível diminui e chega a zero: é a equação de Nernst, e a pilha que acabou." },
      { titulo: "O pedágio", texto: "Faraday cobra por elétron, como um pedágio que cobra por eixo. Um íon $\\ce{Ag+}$ paga 1, um $\\ce{Cu^2+}$ paga 2 e um $\\ce{Al^3+}$ paga 3. Com a mesma arrecadação, a mesma carga, passam 6 pratas, 3 cobres ou 2 alumínios.", ondeFalha: "o pedágio conta veículos, e a balança pesa. Para ir de mols a gramas ainda falta a massa molar: 6 mols de prata pesam muito mais que 2 de alumínio." },
    ],
  },
  mindmap: {
    label: "Eletroquímica",
    note: "Energia química ↔ energia elétrica, sempre por reações redox.",
    children: [
      {
        label: "Célula voltaica",
        note: "Reação espontânea gera eletricidade.",
        children: [
          { label: "Ânodo (−): oxidação", note: "O eletrodo perde massa." },
          { label: "Cátodo (+): redução", note: "O eletrodo ganha massa." },
          { label: "Ponte salina", note: "Fecha o circuito e equilibra as cargas." },
          { label: "e⁻: ânodo → cátodo", note: "No circuito externo." },
        ],
      },
      {
        label: "Potencial padrão",
        note: "Tabelado só como redução, relativo ao EPH (0,00 V).",
        children: [
          { label: "E°cel = E°cat − E°an", note: "Ambos de redução." },
          { label: "E° > 0: espontânea", note: "E° < 0: não espontânea." },
          { label: "E° não se multiplica", note: "É propriedade intensiva." },
        ],
      },
      {
        label: "Energia livre e K",
        note: "A fem mede a espontaneidade e o equilíbrio.",
        children: [
          { label: "ΔG° = −nFE°", note: "F = 96 500 C/mol." },
          { label: "log K = nE° / 0,0592", note: "A 25 °C." },
        ],
      },
      {
        label: "Nernst",
        note: "A fem muda com as concentrações.",
        children: [
          { label: "E = E° − (RT/nF) ln Q", note: "A 25 °C: 0,0592/n · log Q." },
          { label: "Q cresce, E cai", note: "Com a pilha em uso." },
          { label: "Equilíbrio: Q = K, E = 0", note: "A pilha acabou." },
        ],
      },
      {
        label: "Eletrólise",
        note: "A eletricidade força a reação não espontânea.",
        children: [
          { label: "Ânodo (+), cátodo (−)", note: "Oxidação ainda é no ânodo." },
          { label: "Faraday: Q = I · t", note: "n(e⁻) = Q/F; m = n(e⁻)/z · M." },
        ],
      },
      {
        label: "Baterias e corrosão",
        note: "Aplicações das pilhas.",
        children: [
          { label: "Primária × secundária", note: "Recarregável ou não." },
          { label: "Proteção catódica", note: "Metal mais ativo vira ânodo de sacrifício." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Trocar ânodo e cátodo: o ânodo é onde há **oxidação** em qualquer célula. Na pilha ele é o polo negativo; na eletrolítica, o positivo.",
    "Inverter a subtração: E°cel = E°cátodo − E°ânodo, os dois de **redução**. Se der negativo, a reação escrita não é a espontânea.",
    "Multiplicar o E° pelos coeficientes da equação. E° é intensivo; é o ΔG° que depende de n.",
    "Usar o n de uma semirreação só, em vez do n da equação balanceada (o mmc dos elétrons), em ΔG° = −nFE°.",
    "Esquecer a unidade: n F E° sai em J/mol. Divida por 1 000 para kJ/mol.",
    "Em Nernst: inverter Q, incluir sólidos e líquidos puros em Q, ou misturar as constantes (0,0257 é para ln; 0,0592, para log).",
    "Achar que toda carga deposita a mesma massa: m = (n(e⁻)/z) · M. Para a mesma carga, o Al³⁺ deposita bem menos massa que a Ag⁺.",
    "Deixar o tempo em minutos ou horas: A × s = C, então converta para segundos.",
    "Pensar que a pilha 'acaba' quando falta um reagente. Ela para quando Q = K (E = 0), mesmo que ainda sobre reagente.",
  ],
  curiosities: [
    "A pilha de Daniell foi inventada em 1836 por John Frederic Daniell, e o potencial padrão dela, a 25 °C, é 1,10 V: exatamente a diferença entre o Cu²⁺/Cu (+0,34 V) e o Zn²⁺/Zn (−0,76 V) da tabela.",
    "Humphry Davy isolou o potássio e o sódio em 1807, usando eletricidade, e no ano seguinte o cálcio, o estrôncio, o bário, o magnésio e o boro. Os íons desses metais têm E°red muito negativo (Na⁺: −2,71 V e Li⁺: −3,05 V na tabela): são muito difíceis de reduzir, e foi a eletrólise que forneceu a energia necessária.",
    "O processo de obtenção do alumínio por eletrólise foi descoberto de forma independente e quase simultânea, em 1886, por Charles Martin Hall (EUA) e Paul Héroult (França), ambos com 22 anos. A alumina é dissolvida em criolita fundida e eletrolisada a 940–980 °C.",
    "A proteção catódica foi descrita por Humphry Davy em trabalhos apresentados à Royal Society, em 1824, e a primeira aplicação foi no navio HMS Samarang, no mesmo ano.",
    "A bateria de chumbo-ácido foi inventada em 1859 pelo físico francês Gaston Planté e foi o primeiro tipo de bateria recarregável.",
  ],
  applications: [
    {
      title: "Galvanoplastia: depositar metal com a corrente",
      text: "O objeto a revestir é o cátodo e a solução contém íons do metal. A massa depositada sai da lei de Faraday: com 2,0 A durante 30 min, m = (63,55 × 2,0 × 1 800) / (2 × 96 500) ≈ 1,19 g de cobre. Dobrar o tempo ou a corrente dobra a camada.",
    },
    {
      title: "Produção de alumínio",
      text: "Al³⁺ + 3 e⁻ → Al: 1 kg de alumínio (37,06 mol) exige 111,2 mol de elétrons, ou 1,07 × 10⁷ C (cerca de 2 980 A·h). O Al tem apenas 9,0 g por mol de elétrons (M/z = 27/3), contra 107,9 g da prata, por isso a eletrólise do alumínio consome tanta eletricidade por quilo.",
    },
    {
      title: "Bateria de carro e ânodo de sacrifício",
      text: "A bateria de chumbo-ácido tem 2,1 V por célula; seis células em série dão cerca de 12 V (6 × 2,1 = 12,6 V). Já o ferro de cascos e tubulações é protegido ligando-o a blocos de zinco ou magnésio: o metal mais ativo (menor E°red) oxida no lugar do ferro.",
    },
  ],
  quiz: [
    {
      id: "eletroquimica-2-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Numa pilha de Zn e Cu, qual afirmação está correta?",
      options: [
        "O Zn é o cátodo e ganha massa",
        "Os elétrons fluem do Cu para o Zn no fio externo",
        "O Zn é o ânodo, é o polo negativo e perde massa",
        "O ânodo é o polo positivo, onde ocorre a redução",
      ],
      correct: 2,
      explanation:
        "O Zn tem E°red menor (−0,76 V contra +0,34 V): oxida, então é o **ânodo**; na pilha o ânodo é o polo **negativo** e perde massa (Zn → Zn²⁺ + 2 e⁻). Os elétrons vão do ânodo (Zn) ao cátodo (Cu). Quem diz que o ânodo é positivo está descrevendo a célula eletrolítica, e não a pilha; e a redução é no cátodo.",
    },
    {
      id: "eletroquimica-2-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual é a função da ponte salina?",
      options: [
        "Levar os elétrons de uma meia célula à outra",
        "Impedir que o ânodo se dissolva",
        "Aumentar a fem da pilha",
        "Fechar o circuito e manter as cargas das soluções equilibradas, com migração de íons",
      ],
      correct: 3,
      explanation:
        "Os elétrons seguem pelo fio externo, não pela ponte. A ponte tem eletrólito: ânions migram para o ânodo (onde se formam cátions) e cátions para o cátodo (onde os cátions são consumidos), de modo que as soluções ficam neutras e a corrente continua. Ela não eleva a fem, e o ânodo se dissolve justamente porque a reação ocorre.",
    },
    {
      id: "eletroquimica-2-q8",
      kind: "mcq",
      nivel: 1,
      prompt: "Numa célula eletrolítica, qual é a polaridade do ânodo e do cátodo?",
      options: ["Ânodo positivo e cátodo negativo", "Ânodo negativo e cátodo positivo", "Os dois positivos", "Depende do eletrólito: não há regra"],
      correct: 0,
      explanation:
        "A fonte externa retira elétrons do ânodo (que fica **positivo**) e os empurra para o cátodo (que fica **negativo**). A oxidação continua sendo no ânodo, e a redução no cátodo, e os elétrons fluem do ânodo ao cátodo. É o oposto da pilha: lá o ânodo é negativo.",
    },
    {
      id: "eletroquimica-2-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é o diagrama de célula correto para a pilha Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)?",
      options: [
        "Cu(s) │ Cu²⁺(aq) ║ Zn²⁺(aq) │ Zn(s)",
        "Zn(s) │ Zn²⁺(aq) ║ Cu²⁺(aq) │ Cu(s)",
        "Zn²⁺(aq) │ Zn(s) ║ Cu(s) │ Cu²⁺(aq)",
        "Zn(s) ║ Zn²⁺(aq) │ Cu²⁺(aq) ║ Cu(s)",
      ],
      correct: 1,
      explanation:
        "O ânodo (oxidação, Zn) vai à esquerda e o cátodo (redução, Cu²⁺/Cu) à direita, cada meia célula na ordem da sua semirreação (sólido │ íon) e a barra dupla ║ no meio, no lugar da ponte salina. A primeira opção trocou os lados; a terceira inverteu a ordem dentro das meias células; a quarta pôs ║ no lugar errado.",
    },
    {
      id: "eletroquimica-2-q4",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o E° da pilha Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s)? (E°red: Ag⁺/Ag = +0,80 V; Cu²⁺/Cu = +0,34 V)",
      answer: 0.46,
      tolerance: 0.01,
      unit: "V",
      explanation:
        "O Ag⁺ reduz (cátodo, +0,80 V) e o Cu oxida (ânodo, +0,34 V): E° = 0,80 − 0,34 = **0,46 V**. Quem multiplica o 0,80 por 2 (porque há 2 Ag⁺) obtém 1,26 V: E° é intensivo e não depende dos coeficientes. Quem subtrai ao contrário obtém −0,46 V.",
    },
    {
      id: "eletroquimica-2-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Uma pilha tem E° = +0,50 V. O que se conclui sobre ΔG° e K?",
      options: ["ΔG° > 0 e K < 1", "ΔG° = 0 e K = 1", "ΔG° < 0 e K > 1", "ΔG° < 0 e K < 1"],
      correct: 2,
      explanation:
        "ΔG° = −nFE° é negativo quando E° > 0, e ΔG° = −RT ln K então dá ln K > 0, ou seja, K > 1: os produtos são favorecidos. ΔG° > 0 com K < 1 seria o caso de E° < 0. ΔG° = 0 e K = 1 só ocorrem se E° = 0. ΔG° < 0 com K < 1 contradiz ΔG° = −RT ln K.",
    },
    {
      id: "eletroquimica-2-q9",
      kind: "num",
      nivel: 2,
      prompt: "Quantos mols de elétrons são necessários para depositar 1 mol de alumínio a partir de Al³⁺?",
      answer: 3,
      tolerance: 0.01,
      unit: "mol de e⁻",
      explanation:
        "Al³⁺ + 3 e⁻ → Al: são 3 mol de e⁻ por mol de Al, ou seja, 3 × 96 500 C. Por isso o Al deposita só 27/3 = 9,0 g por mol de elétrons, contra 107,9 g da Ag⁺ (1 e⁻ por íon).",
    },
    {
      id: "eletroquimica-2-q10",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual metal serve de ânodo de sacrifício para proteger o ferro (E°red Fe²⁺/Fe = −0,44 V)?",
      options: ["Cu (+0,34 V)", "Zn (−0,76 V)", "Ag (+0,80 V)", "Sn (−0,14 V)"],
      correct: 1,
      explanation:
        "O protetor precisa oxidar mais facilmente que o ferro, ou seja, ter E°red **menor**: o Zn (−0,76 V). Com Cu, Ag ou Sn (E°red maiores) é o ferro que passa a ser o ânodo e corrói mais depressa, como no contato do ferro com o cobre.",
    },
    {
      id: "eletroquimica-2-q6",
      kind: "mcq",
      nivel: 3,
      prompt: "Uma pilha em funcionamento chega ao equilíbrio. Qual é o valor da fem e de Q?",
      options: ["E = E°, com Q = 1", "E = 0, com Q = 1", "E máxima, com Q = 0", "E = 0, com Q = K"],
      correct: 3,
      explanation:
        "No equilíbrio ΔG = 0, então E = 0, e Q já cresceu até K. Com Q = 1 a fem é a padrão, E = E°; e E = 0 com Q = 1 só valeria se E° = 0.",
    },
    {
      id: "eletroquimica-2-q7",
      kind: "num",
      nivel: 3,
      prompt: "A pilha de Daniell (E° = 1,10 V, n = 2) opera com [Zn²⁺]/[Cu²⁺] = 1,0 × 10⁴. Qual é a fem a 25 °C? Use 0,0592 V.",
      answer: 0.98,
      tolerance: 0.01,
      unit: "V",
      explanation:
        "Q = 1,0 × 10⁴, log Q = 4. E = E° − (0,0592/n) log Q = 1,10 − (0,0592/2) × 4 = 1,10 − 0,118 = **0,98 V**. Quem esquece de dividir por n obtém 0,86 V; quem inverte Q obtém 1,22 V.",
    },
    {
      id: "eletroquimica-2-q11",
      kind: "num",
      nivel: 3,
      prompt: "Duas cubas ligadas em série recebem a mesma corrente: uma tem Ag⁺ e a outra, Cu²⁺. Depositam-se 2,16 g de prata. Quantos gramas de cobre se depositam? (Ag = 107,87; Cu = 63,55 g/mol)",
      answer: 0.636,
      unit: "g",
      tolerance: 0.005,
      explanation:
        "A carga é a mesma nas duas. Prata: 2,16/107,87 = 0,0200 mol, com 1 e⁻ cada: 0,0200 mol de elétrons. O cobre pede 2 e⁻: 0,0100 mol = 0,636 g. Igualar os mols de metal, e não os de elétrons, dá o dobro.",
    },
    {
      id: "eletroquimica-2-q12",
      kind: "num",
      nivel: 4,
      prompt: "Uma pilha tem cobre nos dois lados: Cu │ Cu²⁺(0,010 mol/L) ║ Cu²⁺(1,0 mol/L) │ Cu. Qual é a fem a 25 °C? (Use 0,0592 V)",
      answer: 0.0592,
      unit: "V",
      tolerance: 0.0005,
      explanation:
        "E° = 0, porque os eletrodos são iguais, mas a pilha funciona: E = 0 − (0,0592/2)·log(0,010/1,0) = 0,0592 V. O cobre se dissolve onde a solução é diluída e se deposita onde é concentrada, até as duas ficarem iguais. A diferença de concentração, sozinha, já é uma fonte de energia.",
    },
    {
      id: "eletroquimica-2-q13",
      kind: "mcq",
      nivel: 4,
      prompt: "Na eletrólise de salmoura (NaCl em água), o que se forma no cátodo? (E°red: Na⁺/Na = −2,71 V; H₂O/H₂ = −0,83 V)",
      options: [
        "H₂, porque a água é reduzida com mais facilidade que o Na⁺",
        "Na metálico, porque o Na⁺ é o cátion do sal",
        "Cl₂, porque o Cl⁻ vai para o cátodo",
        "O₂, porque a água se decompõe",
      ],
      correct: 0,
      explanation:
        "No cátodo reduz quem tem o maior E°red, e −0,83 V ganha de −2,71 V. Forma-se H₂ e sobra OH⁻: é assim que se fabrica a soda. Para obter sódio é preciso NaCl fundido, sem água. O Cl₂ sai no ânodo, onde há oxidação.",
    },
    {
      id: "eletroquimica-2-q14",
      kind: "num",
      nivel: 5,
      prompt: "Dados E°(Fe³⁺/Fe²⁺) = +0,77 V e E°(Fe²⁺/Fe) = −0,44 V, qual é o E° de Fe³⁺ + 3 e⁻ → Fe, em V?",
      answer: -0.037,
      unit: "V",
      tolerance: 0.002,
      explanation:
        "Potencial não se soma; ΔG° sim. ΔG° = −F·(1 × 0,77 + 2 × (−0,44)) = +0,11·F, e isso é igual a −3·F·E°. Logo E° = −0,11/3 = −0,037 V. Somar direto dá +0,33 V, com o sinal errado. Só se subtraem potenciais numa pilha porque ali os elétrons se cancelam.",
    },
    {
      id: "eletroquimica-2-q15",
      kind: "num",
      nivel: 5,
      prompt: "AgCl(s) + e⁻ → Ag(s) + Cl⁻ tem E° = +0,22 V, e Ag⁺ + e⁻ → Ag tem E° = +0,80 V. Qual é o pKps (−log Kps) do AgCl a 25 °C? (Use 0,0592 V)",
      answer: 9.8,
      unit: "(pKps)",
      tolerance: 0.005,
      explanation:
        "A primeira semirreação menos a segunda dá AgCl(s) → Ag⁺ + Cl⁻, com E° = 0,22 − 0,80 = −0,58 V e n = 1. log Kps = −0,58/0,0592 = −9,80, ou Kps ≈ 1,6 × 10⁻¹⁰. Uma medida de tensão dá uma concentração de 10⁻⁵ mol/L, pequena demais para pesar: é assim que se medem muitos Kps.",
    },
  ],
  problemIds: ["quimica-nernst"],
};
