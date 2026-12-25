import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "gases-ideais",
  title: "Gases Ideais e Teoria Cinética",
  summary:
    "A equação PV = nRT, as misturas de Dalton e a teoria cinética explicam o comportamento dos gases; o modelo de van der Waals corrige os desvios reais.",
  objectives: [
    "Calcular P, V, n ou T com PV = nRT, convertendo unidades e usando a constante R adequada.",
    "Calcular pressões parciais e frações molares em misturas (lei de Dalton).",
    "Determinar a massa molar de um gás a partir da densidade.",
    "Calcular a velocidade quadrática média e explicar por que a energia cinética média depende só de T.",
    "Explicar quando e por que um gás real se desvia do comportamento ideal.",
  ],
  prerequisites: ["estequiometria"],
  antes: [
    { tema: "Mol", lembrete: "n = m/M. Um mol tem 6,02 × 10²³ moléculas." },
    { tema: "Temperatura em kelvin", lembrete: "T(K) = θ(°C) + 273,15. No zero kelvin a pressão do gás ideal seria zero." },
    { tema: "Proporção direta e inversa", lembrete: "Se V dobra quando T dobra, são diretas. Se P dobra quando V cai pela metade, são inversas, e PV não muda." },
    { tema: "Energia cinética", lembrete: "½·m·v². Com a mesma energia, quem tem menos massa anda mais rápido." },
  ],
  hook: {
    question:
      "Um recipiente a 25 °C contém H₂ e O₂ misturados. As moléculas de qual gás têm maior energia cinética média? E quais se movem mais rápido?",
    answer:
      "A energia cinética média é **a mesma**: ela depende só da temperatura, Ē_c = (3/2)kT por molécula. Mas as moléculas de H₂ são **cerca de 4 vezes mais rápidas**: com a mesma ½mv², a mais leve compensa com v maior. u_rms ∝ 1/√M, e √(32,0/2,016) ≈ 3,98. A 25 °C, u_rms(H₂) ≈ 1920 m/s e u_rms(O₂) ≈ 482 m/s.",
  },
  sections: [
    {
      title: "Variáveis de estado e unidades",
      body: `Um gás em equilíbrio é descrito por quatro variáveis: pressão P, volume V, temperatura T e quantidade n.

- **Pressão:** 1 atm = 101 325 Pa = 1,01325 bar = 760 mmHg.
- **Volume:** 1 m³ = 1000 L; 1 L = 1 dm³.
- **Temperatura:** sempre em **kelvin** nas leis dos gases: T(K) = θ(°C) + 273,15.
- **Constante dos gases:** R = 0,082057 L·atm/(mol·K) = 8,314 J/(mol·K) = 8,314 Pa·m³/(mol·K).

> A unidade de R tem de combinar com as de P e V. Com P em atm e V em L, use 0,082057. Com P em Pa e V em m³, use 8,314.

Usar °C é o erro mais frequente: de 20 °C para 40 °C a temperatura absoluta sobe só 6,8 % (293,15 K → 313,15 K), não dobra.`,
    },
    {
      title: "A equação do gás ideal",
      body: `$$ PV = nRT

As leis empíricas são casos particulares:

- **Boyle** (n, T fixos): PV = constante, P ∝ 1/V.
- **Charles** (n, P fixos): V ∝ T.
- **Gay-Lussac** (n, V fixos): P ∝ T.
- **Avogadro** (P, T fixos): V ∝ n.

Comparando dois estados do mesmo gás: P₁V₁/T₁ = P₂V₂/T₂.

**Volume molar:** a 0 °C e 1 atm, V/n = RT/P = 22,41 L/mol; a 25 °C e 1 atm, 24,47 L/mol.

**Densidade e massa molar:** como n = m/M,

$$ M = \\dfrac{\\rho RT}{P}

o que permite identificar um gás pesando um volume conhecido.`,
      pausa: { pergunta: "Um gás num cilindro com êmbolo vai de 20 °C para 40 °C, com a pressão constante. O volume dobra?", resposta: "Não. A proporção é em kelvin: de 293 K para 313 K, o volume cresce cerca de 7 %." },
    },
    {
      title: "Misturas: lei de Dalton",
      body: `Em uma mistura de gases ideais, cada componente se comporta como se estivesse sozinho no recipiente. A **pressão parcial** de i é a pressão que ele exerceria sozinho:

$$ P_i = \\dfrac{n_i RT}{V} \\qquad P_{\\text{total}} = \\sum P_i

Com a **fração molar** xᵢ = nᵢ/n_total:

$$ P_i = x_i\\,P_{\\text{total}}

O ar seco tem cerca de 78 % de N₂, 21 % de O₂ e 0,9 % de Ar em mols. Ao nível do mar, P(O₂) ≈ 0,21 atm.

> Gás coletado sobre água contém vapor de água: P(gás seco) = P_total − P(H₂O) na temperatura da coleta (≈ 23,8 mmHg a 25 °C).

Nas reações com gases, a estequiometria continua em mols: pela lei de Avogadro, nas mesmas P e T, a razão entre volumes é igual à razão entre mols.`,
      pausa: { pergunta: "Num frasco com N₂ a 1 atm entra O₂ até o total chegar a 1,5 atm, sem mudar o volume nem a temperatura. A pressão parcial do N₂ muda?", resposta: "Não, continua 1 atm: a quantidade de N₂, o volume e a temperatura são os mesmos. O O₂ responde pelo 0,5 atm a mais." },
    },
    {
      title: "Teoria cinética dos gases",
      body: `Hipóteses: moléculas pontuais em movimento aleatório, colisões elásticas e nenhuma interação entre colisões. A pressão é a taxa de transferência de momento para as paredes. Daí se obtém:

$$ PV = \\tfrac13\\,N m \\langle v^2 \\rangle

Comparando com PV = nRT, a energia cinética média de translação é:

$$ \\bar E_c = \\tfrac32\\,kT\\ \\text{por molécula}
$$ k = R/N_A = 1{,}380\\,649 \\times 10^{-23}\\ \\text{J/K}

Logo T mede a energia cinética média, e todos os gases à mesma T têm a mesma Ē_c. A velocidade quadrática média é:

$$ u_{\\text{rms}} = \\sqrt{\\dfrac{3RT}{M}} \\quad \\text{com } M \\text{ em kg/mol}

Para N₂ a 25 °C: √(3 · 8,314 · 298,15 / 0,028014) ≈ 515 m/s. Dobrar T multiplica u_rms por √2 ≈ 1,41.

**Lei de Graham:** a taxa de efusão é proporcional a 1/√M.`,
    },
    {
      title: "Gases reais e van der Waals",
      body: `O fator de compressibilidade mede o desvio do comportamento ideal:

$$ Z = \\dfrac{PV}{nRT} \\qquad (Z = 1 \\text{ no gás ideal})

O gás ideal falha quando as moléculas ficam próximas: **alta pressão e baixa temperatura**. Dois efeitos competem:

- **Atrações** reduzem a força dos impactos na parede → Z < 1 (dominam em pressões moderadas).
- **Volume próprio** das moléculas reduz o espaço livre → Z > 1 (domina em pressões muito altas).

A equação de **van der Waals** corrige os dois:

$$ \\left(P + \\dfrac{a\\,n^2}{V^2}\\right)(V - nb) = nRT

O parâmetro *a* mede as atrações (grande para gases polares ou com muitos elétrons, como NH₃ e CO₂). O parâmetro *b* é o volume excluído por mol. Perto da condensação, nenhum modelo simples basta, e a engenharia usa equações de estado mais completas ou tabelas.`,
      pausa: { pergunta: "Quando um gás real se parece mais com o ideal: quente e a baixa pressão, ou frio e comprimido?", resposta: "Quente e a baixa pressão. As moléculas ficam longe umas das outras e rápidas, e as atrações e o volume próprio quase não contam." },
    },
  ],
  workedExamples: [
    {
      statement:
        "Um cilindro rígido de 10,0 L contém 2,00 mol de O₂ a 27 °C. (a) Qual é a pressão? (b) O cilindro é aquecido a 127 °C. Qual é a nova pressão? Use R = 0,082057 L·atm/(mol·K).",
      steps: [
        "Converta a temperatura: T₁ = 27 + 273,15 = 300,15 K.",
        "Isole P: P₁ = nRT₁/V.",
        "P₁ = (2,00 mol)(0,082057 L·atm/(mol·K))(300,15 K) ÷ 10,0 L. As unidades mol, K e L se cancelam e resta atm.",
        "P₁ = 49,26 L·atm ÷ 10,0 L = 4,93 atm.",
        "Cilindro rígido: V e n fixos, então P/T é constante. T₂ = 127 + 273,15 = 400,15 K.",
        "P₂ = P₁ · T₂/T₁ = 4,93 atm × 400,15/300,15 = 6,57 atm.",
        "Verificação: a temperatura absoluta subiu 33 %, e a pressão também. Usar °C daria 127/27 ≈ 4,7 vezes, um absurdo.",
      ],
      answer: "(a) P₁ ≈ 4,93 atm; (b) P₂ ≈ 6,57 atm.",
      porque: { pergunta: "Por que usar a razão P₂/P₁ = T₂/T₁ em vez de calcular nRT/V de novo?", resposta: "As duas contas dão o mesmo. Como n, R e V não mudam, eles se cancelam na divisão, e sobra só a temperatura. Fica mais curto e mostra o que importa: a pressão seguiu o kelvin." },
    },
    {
      statement:
        "Uma mistura de 0,200 mol de N₂ e 0,0500 mol de O₂ ocupa 5,00 L a 25 °C. Calcule a pressão total, a pressão parcial de cada gás e o u_rms do N₂. (R = 0,082057 L·atm/(mol·K) = 8,314 J/(mol·K); M(N₂) = 28,014 g/mol)",
      steps: [
        "n_total = 0,200 + 0,0500 = 0,250 mol; T = 298,15 K.",
        "P_total = n_total RT/V = 0,250 × 0,082057 × 298,15 ÷ 5,00 = 1,223 atm.",
        "Frações molares: x(N₂) = 0,200/0,250 = 0,800; x(O₂) = 0,200.",
        "P(N₂) = 0,800 × 1,223 = 0,979 atm; P(O₂) = 0,200 × 1,223 = 0,245 atm. Soma: 1,223 atm.",
        "Para u_rms, M em kg/mol: M(N₂) = 0,028014 kg/mol.",
        "u_rms = √(3 × 8,314 J/(mol·K) × 298,15 K ÷ 0,028014 kg/mol) = √(2,655 × 10⁵ m²/s²) ≈ 515 m/s. (J/kg = m²/s².)",
      ],
      answer: "P_total ≈ 1,22 atm; P(N₂) ≈ 0,979 atm; P(O₂) ≈ 0,245 atm; u_rms(N₂) ≈ 515 m/s.",
      porque: { pergunta: "Por que a massa molar entra em kg/mol no u_rms?", resposta: "Porque R = 8,314 J/(mol·K), e 1 J = 1 kg·m²/s². Com M em gramas a velocidade sairia cerca de 16 m/s, e não 515 m/s." },
    },
  ],
  simulation: {
    id: "gas-ideal",
    prompt:
      "Antes de mexer, com n e V fixos, preveja: se T passar de 300 K para 600 K, o que acontece com P? E a velocidade das partículas, dobra também? Anote. Agora mova o slider de T e observe a pressão e as partículas. Explique por que P dobra, mas a velocidade cresce só √2 ≈ 1,41 vez. Depois, mantendo T, reduza V à metade e compare o efeito com o de dobrar n.",
  },
  historia: {
    marcos: [
      { quando: "1662", titulo: "Boyle aperta o ar", texto: "Robert Boyle apresenta a relação entre pressão e volume de um gás a temperatura constante: um dobra, o outro cai à metade. O ar deixa de ser um assunto de filosofia e vira medida em tubo de vidro. É a primeira peça da equação $PV = nRT$." },
      { quando: "1801–1802", titulo: "Gay-Lussac aquece o ar", texto: "Joseph Louis Gay-Lussac conclui que todos os gases se expandem igualmente com o mesmo aumento de temperatura. A lei levou depois o nome de Jacques Charles. Em 1804 Gay-Lussac sobe num balão a mais de 7 000 metros para estudar a atmosfera de perto." },
      { quando: "1803", titulo: "Dalton separa a mistura", texto: "John Dalton propõe que, numa mistura, cada gás faz a sua própria pressão, como se os outros não estivessem lá. A pressão total é a soma. É a lei das pressões parciais, que se usa sempre que um gás é coletado sobre água." },
      { quando: "1811", titulo: "Avogadro põe o n na conta", texto: "Amedeo Avogadro propõe que volumes iguais, na mesma pressão e temperatura, têm o mesmo número de moléculas, seja qual for o gás. O que importa é quantas são, e não o que são. É por isso que $R$ é a mesma constante para o hélio e para o gás carbônico." },
      { quando: "1848", titulo: "Kelvin acha o zero", texto: "William Thomson, o Lord Kelvin, estabelece o conceito de zero absoluto, a temperatura em que o movimento das moléculas cessaria. Medida a partir dali, a temperatura finalmente é proporcional ao volume. É o motivo de toda conta deste tópico pedir kelvin." },
      { quando: "1910", titulo: "O Nobel dos gases de verdade", texto: "Johannes Diderik van der Waals recebe o Nobel de Física pela equação de estado que leva o seu nome. Ela admite o que o gás ideal ignora: moléculas ocupam espaço e se atraem. Com duas correções, a mesma equação dá conta de o gás virar líquido." },
    ],
    alegorias: [
      { titulo: "Bolinhas numa caixa agitada", texto: "Imagine uma caixa com bolinhas de pingue-pongue, sacudida sem parar. A pressão é o barulho das batidas na parede. Caixa menor: elas batem mais vezes. Sacudir mais forte: cada batida é mais forte. Mais bolinhas: mais batidas. São as três leis juntas.", ondeFalha: "as bolinhas param quando a mão para, porque perdem energia nas batidas. As moléculas não param: as colisões são elásticas, e o movimento é a própria temperatura." },
      { titulo: "O estacionamento", texto: "Num estacionamento enorme com três carros, o tamanho dos carros não importa: é o gás ideal. Lotado, cada carro ocupa um espaço que os outros não têm: é o $b$ de van der Waals. E, se amigos tendem a parar perto uns dos outros, isso é o $a$.", ondeFalha: "carro parado não faz pressão. No gás o que se sente na parede são moléculas em movimento, e a atração entre elas diminui a força de cada batida em vez de juntar grupos fixos." },
    ],
  },
  mindmap: {
    label: "Gases Ideais",
    note: "PV = nRT liga as quatro variáveis de estado de um gás.",
    children: [
      {
        label: "PV = nRT",
        note: "T sempre em kelvin; R compatível com as unidades.",
        children: [
          { label: "Boyle, Charles, Avogadro", note: "Casos com duas variáveis fixas." },
          { label: "M = ρRT/P", note: "Massa molar a partir da densidade." },
        ],
      },
      {
        label: "Lei de Dalton",
        note: "Pᵢ = xᵢ·P_total; as pressões parciais se somam.",
      },
      {
        label: "Teoria cinética",
        note: "T mede a energia cinética média das moléculas.",
        children: [
          { label: "Ē_c = (3/2)kT", note: "Mesma T, mesma energia média." },
          { label: "u_rms = √(3RT/M)", note: "Moléculas leves são mais rápidas." },
        ],
      },
      {
        label: "Gases reais",
        note: "Desvios a alta P e baixa T.",
        children: [
          { label: "Z = PV/nRT", note: "Mede o desvio do comportamento ideal." },
          { label: "van der Waals: a e b", note: "a corrige atrações; b, o volume próprio." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Usar temperatura em °C em PV = nRT ou em razões como P₁/T₁ = P₂/T₂.",
    "Misturar unidades de R: usar 8,314 com P em atm e V em L, ou 0,082057 com Pa e m³.",
    "Usar M em g/mol em u_rms = √(3RT/M) com R = 8,314 J/(mol·K). M precisa estar em kg/mol, senão o resultado sai √1000 ≈ 31,6 vezes menor.",
    "Achar que, à mesma temperatura, moléculas mais pesadas têm mais energia cinética. A energia média é igual; só a velocidade muda.",
    "Ignorar o vapor de água ao coletar um gás sobre água.",
  ],
  curiosities: [
    "O zero absoluto, 0 K, corresponde exatamente a −273,15 °C. Desde 2019 o kelvin é definido fixando a constante de Boltzmann em k = 1,380 649 × 10⁻²³ J/K.",
    "A velocidade quadrática média do N₂ a 25 °C (≈ 515 m/s) é maior que a velocidade do som no ar (≈ 346 m/s). Faz sentido: o som se propaga por colisões entre moléculas, que não podem transmitir a perturbação mais rápido do que se movem.",
    "No Projeto Manhattan, o urânio foi enriquecido por difusão gasosa de UF₆. Pela lei de Graham, ²³⁵UF₆ efunde só cerca de 1,0043 vez mais rápido que ²³⁸UF₆, por isso eram necessárias mais de mil etapas em cascata.",
    "Johannes Diderik van der Waals recebeu o Nobel de Física de 1910 pela equação de estado de gases e líquidos.",
  ],
  applications: [
    {
      title: "Mergulho e pressões parciais",
      text: "Na água do mar, a pressão absoluta aumenta cerca de 1 atm a cada 10 m. Respirando ar, P(O₂) = 0,21 × P_total. O limite usual de 1,4 atm de P(O₂), acima do qual cresce o risco de toxicidade do oxigênio, é atingido por volta de 57 m. Nesse ponto a narcose por N₂ já é significativa (começa em torno de 30 m). Por isso mergulhos profundos usam misturas com hélio (trimix), calculadas pela lei de Dalton.",
    },
    {
      title: "Hidrogênio veicular a 700 bar",
      text: "Carros a célula de combustível armazenam H₂ em tanques de compósito a 70 MPa. Nessa pressão o gás é bem não ideal: Z ≈ 1,4 a 1,5 à temperatura ambiente, e a densidade real (≈ 40 kg/m³) fica bem abaixo dos ≈ 59 kg/m³ previstos por PV = nRT. Dimensionar o tanque com o modelo ideal superestimaria a autonomia em cerca de 45 %.",
    },
    {
      title: "Calibração de pneus",
      text: "Com o volume quase constante, P ∝ T. Rodar aquece o ar do pneu: passar de 20 °C para 50 °C (293 → 323 K) aumenta a pressão absoluta em cerca de 10 %. Por isso fabricantes especificam a calibração com o pneu frio. O manômetro mede pressão relativa à atmosfera, então a conta deve usar a pressão absoluta (manométrica + ≈ 1 atm).",
    },
  ],
  quiz: [
    {
      id: "gases-ideais-q1",
      kind: "num",
      nivel: 1,
      prompt: "Qual é o volume ocupado por 0,500 mol de um gás ideal a 25 °C e 1,00 atm? (R = 0,082057 L·atm/(mol·K))",
      answer: 12.23,
      tolerance: 0.01,
      unit: "L",
      explanation:
        "V = nRT/P = 0,500 × 0,082057 × 298,15 ÷ 1,00 = 12,2 L. Usar 25 em vez de 298,15 dá 1,03 L, porque a temperatura em °C entrou na conta. Usar o volume molar a 0 °C (22,41 L/mol) dá 11,2 L, pois ignora a temperatura do enunciado.",
    },
    {
      id: "gases-ideais-q3",
      kind: "num",
      nivel: 1,
      prompt: "Uma mistura de He e Ne está a 2,00 atm, e a fração molar de He é 0,25. Qual é a pressão parcial do He?",
      answer: 0.5,
      tolerance: 0.01,
      unit: "atm",
      explanation:
        "P(He) = x(He) · P_total = 0,25 × 2,00 = 0,50 atm. Quem divide a pressão igualmente entre os dois gases (1,00 atm) supõe que cada gás contribui igual, independentemente da quantidade.",
    },
    {
      id: "gases-ideais-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "Em que condições um gás real se aproxima mais do comportamento ideal?",
      options: [
        "Baixa temperatura e baixa pressão",
        "Baixa temperatura e alta pressão",
        "Alta temperatura e alta pressão",
        "Alta temperatura e baixa pressão",
      ],
      correct: 3,
      explanation:
        "Com P baixa, as moléculas ficam distantes (volume próprio desprezível). Com T alta, a energia cinética supera as atrações. Baixa T com alta P é a condição oposta, perto da liquefação. Alta P sempre torna o volume próprio relevante. Baixa T aumenta o peso das atrações, mesmo com P baixa.",
    },
    {
      id: "gases-ideais-q2",
      kind: "mcq",
      nivel: 2,
      prompt: "Um gás em recipiente rígido é aquecido de 20 °C para 40 °C. A pressão:",
      options: ["dobra", "não muda, pois o volume é fixo", "aumenta cerca de 7 %", "cai pela metade"],
      correct: 2,
      explanation:
        "P ∝ T absoluta: 313,15/293,15 = 1,068, ou seja, +6,8 %. 'Dobra' é o erro de usar a razão em Celsius (40/20). 'Não muda' confunde volume fixo com pressão fixa. 'Cai pela metade' inverte a proporcionalidade, como se valesse P ∝ 1/T.",
    },
    {
      id: "gases-ideais-q4",
      kind: "num",
      nivel: 2,
      prompt:
        "À mesma temperatura, quantas vezes a velocidade quadrática média do H₂ (2,016 g/mol) é maior que a do O₂ (31,998 g/mol)?",
      answer: 3.984,
      tolerance: 0.01,
      explanation:
        "u_rms ∝ 1/√M: u(H₂)/u(O₂) = √(31,998/2,016) = √15,87 = 3,98. Quem responde ≈ 15,9 usou a razão das massas sem a raiz, como se a energia cinética média não fosse a mesma. Quem responde 1 confundiu igualdade de energia cinética com igualdade de velocidade.",
    },
    {
      id: "gases-ideais-q6",
      kind: "num",
      nivel: 2,
      prompt:
        "Um gás tem densidade de 1,25 g/L a 0 °C e 1,00 atm. Qual é a massa molar? (R = 0,082057 L·atm/(mol·K))",
      answer: 28.02,
      tolerance: 0.01,
      unit: "g/mol",
      explanation:
        "M = ρRT/P = 1,25 g/L × 0,082057 L·atm/(mol·K) × 273,15 K ÷ 1,00 atm = 28,0 g/mol (compatível com N₂ ou CO). Usar T = 0 °C anula a conta (M = 0). Inverter para P/(ρRT) dá 0,036, com unidade sem sentido.",
    },
    {
      id: "gases-ideais-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "Na equação de van der Waals, (P + an²/V²)(V − nb) = nRT, o termo **b** corrige:",
      options: [
        "o volume ocupado pelas próprias moléculas",
        "as atrações entre as moléculas",
        "a variação da massa molar com a temperatura",
        "as colisões inelásticas com a parede",
      ],
      correct: 0,
      explanation:
        "nb é o volume excluído: o espaço realmente disponível ao movimento é V − nb. As atrações estão no termo a (an²/V²), que se soma à pressão medida porque as atrações reduzem a força dos impactos. Massa molar não varia com T, e o modelo mantém as colisões elásticas.",
    },
    {
      id: "gases-ideais-q8",
      kind: "num",
      nivel: 3,
      prompt: "Coletam-se 245 mL de H₂ sobre água, a 25 °C e pressão total de 750 mmHg. A pressão de vapor da água nessa temperatura é 23,8 mmHg. Quantos milimols de H₂ foram coletados? (R = 0,082057 L·atm/(mol·K))",
      answer: 9.57,
      unit: "mmol",
      tolerance: 0.01,
      explanation:
        "O H₂ responde por 750 − 23,8 = 726,2 mmHg = 0,9555 atm. n = PV/RT = 0,9555 × 0,245/(0,082057 × 298,15) = 9,57 × 10⁻³ mol. Com os 750 mmHg inteiros sai 9,88 mmol, que inclui a água como se fosse H₂.",
    },
    {
      id: "gases-ideais-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Dois balões iguais, na mesma temperatura e pressão, têm um He e o outro Ar. O que é igual nos dois?",
      options: [
        "A massa de gás e a velocidade média",
        "O número de moléculas e a energia cinética média",
        "A velocidade média e a densidade",
        "Só o volume: o Ar tem mais moléculas, porque é mais pesado",
      ],
      correct: 1,
      explanation:
        "Mesmos P, V e T dão o mesmo n (Avogadro), e a energia cinética média só depende de T. Como o He é 10 vezes mais leve, para ter a mesma energia ele anda cerca de 3 vezes mais rápido. Massa e densidade são maiores no de Ar.",
    },
    {
      id: "gases-ideais-q10",
      kind: "num",
      nivel: 4,
      prompt: "Um gás X escapa por um furo minúsculo com 0,707 da taxa do O₂, nas mesmas condições. Qual é a massa molar de X? (M(O₂) = 32,00 g/mol)",
      answer: 64,
      unit: "g/mol",
      tolerance: 0.01,
      explanation:
        "Lei de Graham: taxa(X)/taxa(O₂) = √(32,00/M). Elevando ao quadrado: 0,500 = 32,00/M, e M = 64,0 g/mol, a do SO₂. Quem não eleva ao quadrado acha 45,3.",
    },
    {
      id: "gases-ideais-q11",
      kind: "num",
      nivel: 4,
      prompt: "Que volume de hélio, a 25 °C e 1 atm, sustenta no ar 75 kg de carga (pessoa, cesto e lona)? Use M(ar) = 28,96 e M(He) = 4,003 g/mol; R = 8,314 J/(mol·K); 1 atm = 101 325 Pa.",
      answer: 73.5,
      unit: "m³",
      tolerance: 0.01,
      explanation:
        "Cada m³ tem P/RT = 101 325/(8,314 × 298,15) = 40,88 mol. O empuxo é o ar deslocado menos o hélio: (28,96 − 4,00) × 40,88 = 1020 g por m³. V = 75/1,020 ≈ 73,5 m³, um cubo de 4,2 m de lado. Com H₂ o ganho seria só de 8 %: o que sustenta é o ar que sai, e não a leveza do gás.",
    },
    {
      id: "gases-ideais-q12",
      kind: "num",
      nivel: 5,
      prompt: "Dois balões de vidro iguais, ligados por um tubo fino, têm ar a 1,00 atm e 300 K. Um deles é aquecido a 600 K e o outro fica a 300 K. Qual é a nova pressão, em atm?",
      answer: 1.333,
      unit: "atm",
      tolerance: 0.005,
      explanation:
        "A pressão é a mesma nos dois, mas o ar migra para o balão frio. O total de mols não muda: 2·P₀V/(R·300) = PV/(R·600) + PV/(R·300). Logo P = (2/300)/(1/600 + 1/300) = 4/3 ≈ 1,33 atm. Usar a temperatura média, 450 K, dá 1,50 e supõe que cada balão ficou com metade do ar.",
    },
    {
      id: "gases-ideais-q13",
      kind: "num",
      nivel: 5,
      prompt: "Pela equação de van der Waals, em baixa pressão Z ≈ 1 + (b − a/RT)·P/(RT). Em que temperatura as atrações e o volume próprio do N₂ se compensam? (a = 1,390 L²·atm/mol²; b = 0,03913 L/mol; R = 0,082057 L·atm/(mol·K))",
      answer: 433,
      unit: "K",
      tolerance: 0.01,
      explanation:
        "Z = 1 quando b = a/(RT), ou T = a/(R·b) = 1,390/(0,082057 × 0,03913) ≈ 433 K. É a temperatura de Boyle. Abaixo dela as atrações ganham e Z < 1; acima, ganha o volume próprio e Z > 1. O valor medido para o N₂ é menor, 327 K: van der Waals acerta a ideia, mas não o número.",
    },
  ],
  problemIds: ["quimica-pressao-gas-ideal", "quimica-mistura-dalton"],
};
