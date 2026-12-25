import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "estequiometria",
  title: "Mol e Estequiometria",
  summary:
    "Como converter massa em quantidade de matéria, balancear equações e usar as razões molares para achar reagente limitante, excesso e rendimento.",
  objectives: [
    "Converter massa, quantidade de matéria (mol) e número de entidades usando a massa molar e a constante de Avogadro.",
    "Determinar fórmulas empírica e molecular a partir da composição percentual.",
    "Balancear equações químicas por conservação de átomos.",
    "Identificar o reagente limitante e calcular a quantidade de produto e a sobra do reagente em excesso.",
    "Calcular rendimento teórico e rendimento percentual.",
  ],
  antes: [
    { tema: "Notação científica", lembrete: "6,02 × 10²³ é 602 seguido de 21 zeros. Para multiplicar, some os expoentes; para dividir, subtraia." },
    { tema: "Algarismos significativos", lembrete: "O resultado não tem mais precisão que o dado menos preciso: 28,0 g tem 3 algarismos." },
    { tema: "Regra de três", lembrete: "Se 1 mol pesa 18 g, 0,5 mol pesa 9 g. Toda conta de estequiometria é proporção." },
    { tema: "Fórmula química", lembrete: "Em C₃H₈ há 3 átomos de C e 8 de H por molécula; 2 H₂O são duas moléculas." },
  ],
  hook: {
    question:
      "Para fazer água (2 H₂ + O₂ → 2 H₂O) você mistura 10 g de H₂ com 10 g de O₂. A equação pede o dobro de H₂. Qual reagente acaba primeiro?",
    answer:
      "Acaba o **O₂**, e sobra muito H₂. Coeficientes são razões entre **mols**, não entre massas. 10 g de H₂ são 4,96 mol (M = 2,016 g/mol), mas 10 g de O₂ são só 0,3125 mol (M = 31,998 g/mol). O O₂ consome 0,625 mol de H₂ (1,26 g) e forma 0,625 mol de água (11,26 g). Sobram 8,74 g de H₂ sem reagir.",
  },
  sections: [
    {
      title: "O mol e a massa molar",
      body: `O **mol** é a unidade SI de quantidade de matéria. Desde 2019 ele é definido fixando a constante de Avogadro:

$$ N_A = 6{,}022\\,140\\,76 \\times 10^{23}\\ \\text{mol}^{-1}\\ (\\text{exato})

A **massa molar** M (g/mol) é numericamente igual à massa atômica ou molecular em u. Ela é a ponte entre o que se pesa e o que se conta:

$$ n = \\dfrac{m}{M} \\qquad N = n\\,N_A

Exemplo: M(H₂O) = 2(1,008) + 15,999 = 18,015 g/mol. Então 9,0 g de água são 0,50 mol, ou 3,0 × 10²³ moléculas.

> Carregue as unidades em toda conta: g ÷ (g/mol) = mol. Se a unidade final não fizer sentido, a conta está errada.`,
      pausa: { pergunta: "O que pesa mais: 1 mol de H₂ ou 1 mol de O₂? E qual tem mais moléculas?", resposta: "O O₂ pesa 16 vezes mais, 32 g contra 2 g. O número de moléculas é o mesmo, 6,02 × 10²³: mol é contagem, como dúzia." },
    },
    {
      title: "Fórmula empírica e molecular",
      body: `A **fórmula empírica** dá a menor proporção inteira entre os átomos; a **molecular** dá o número real de átomos por molécula. A glicose (C₆H₁₂O₆) tem fórmula empírica CH₂O.

Roteiro a partir da composição percentual em massa:

1. Suponha 100 g de amostra: as porcentagens viram gramas.
2. Converta cada massa em mol (÷ massa molar do elemento).
3. Divida todos pelo menor valor de mol.
4. Se aparecer algo como 1,5 ou 1,33, multiplique tudo por 2 ou 3 até obter inteiros.
5. Fórmula molecular: k = M(molecular) / M(empírica), e multiplique os índices por k.

A conta inversa, de fórmula para porcentagem, serve para conferir: %X = (nₓ · Mₓ / M) × 100.`,
    },
    {
      title: "Balanceamento de equações",
      body: `Uma equação química balanceada expressa a **conservação dos átomos** (e da carga, em equações iônicas). Os coeficientes estequiométricos são as quantidades relativas em mol de cada espécie.

Método por inspeção, útil em combustões CₓHᵧ:

1. Balanceie o C pelo CO₂.
2. Balanceie o H pela H₂O.
3. Balanceie o O por último, ajustando o O₂ (frações são permitidas e depois eliminadas).

Exemplo: C₃H₈ + O₂ → CO₂ + H₂O. C: 3 CO₂. H: 8 H → 4 H₂O. O: 3·2 + 4·1 = 10 átomos → 5 O₂.

$$ \\ce{C3H8 + 5O2 -> 3CO2 + 4H2O}

> Nunca altere os índices das fórmulas para balancear: isso muda a substância. Só os coeficientes podem variar.

Para reações complexas (redox), use o método algébrico (um sistema linear nos coeficientes) ou o de semirreações.`,
      pausa: { pergunta: "Para balancear H₂ + O₂ → H₂O, por que não dá para trocar H₂O por H₂O₂?", resposta: "Porque aí é outra substância, a água oxigenada. Só os coeficientes mudam; o índice dentro da fórmula diz de que a molécula é feita." },
    },
    {
      title: "Reagente limitante e excesso",
      body: `Quando os reagentes não estão na proporção estequiométrica, um deles acaba primeiro e limita o produto. Para a reação genérica aA + bB → produtos:

1. Converta tudo para mol.
2. Divida o número de mols de cada reagente pelo seu coeficiente: n_A/a e n_B/b.
3. O **menor** quociente indica o limitante. Esse quociente é a extensão da reação ξ (em mol).
4. Produto formado: n_P = ν_P · ξ.
5. Sobra do reagente em excesso: n_B,sobra = n_B − b · ξ.

> Erro clássico: escolher o reagente com menos mols ou com menor massa sem dividir pelo coeficiente. Em N₂ + 3 H₂ → 2 NH₃, 2 mol de N₂ e 3 mol de H₂ têm o H₂ como limitante (3/3 = 1 < 2/1 = 2), mesmo havendo mais mols de H₂.`,
      pausa: { pergunta: "Há 2 mol de H₂ e 1,5 mol de O₂ para 2 H₂ + O₂ → 2 H₂O. Qual é o limitante?", resposta: "O H₂, mesmo com mais mols: 2/2 = 1 e 1,5/1 = 1,5, e o menor quociente manda. Sobra 0,5 mol de O₂." },
    },
    {
      title: "Rendimento, pureza e solução",
      body: `O **rendimento teórico** é a quantidade de produto calculada a partir do limitante, supondo conversão completa. Na prática, reações paralelas, equilíbrio, perdas na separação e reagentes impuros reduzem o resultado.

$$ \\text{rendimento (\\%)} = \\dfrac{\\text{massa obtida}}{\\text{massa teórica}} \\times 100

**Pureza:** se um minério tem 80 % de CaCO₃, apenas 0,80 da massa pesada entra na conta estequiométrica.

**Concentração molar:** em solução, c = n/V (mol/L). Assim, 0,250 L de HCl 2,00 mol/L contêm 0,500 mol de HCl.

Em processos em várias etapas, os rendimentos se multiplicam: três etapas de 90 % dão 0,9³ ≈ 73 % no total. É por isso que a indústria recicla reagentes não convertidos e otimiza cada etapa.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Na síntese da amônia, N₂ + 3 H₂ → 2 NH₃, reagem 28,0 g de N₂ com 9,0 g de H₂. Determine o reagente limitante, a massa teórica de NH₃ e a massa de reagente em excesso que sobra. Se forem obtidos 25,5 g de NH₃, qual é o rendimento? (N = 14,007; H = 1,008 g/mol)",
      steps: [
        "Massas molares: M(N₂) = 28,014 g/mol; M(H₂) = 2,016 g/mol; M(NH₃) = 14,007 + 3(1,008) = 17,031 g/mol.",
        "n(N₂) = 28,0 g ÷ 28,014 g/mol = 0,9995 mol.",
        "n(H₂) = 9,0 g ÷ 2,016 g/mol = 4,464 mol.",
        "Divida pelos coeficientes: N₂ → 0,9995/1 = 0,9995 mol; H₂ → 4,464/3 = 1,488 mol. O menor é o do N₂: ele é o limitante, e ξ = 0,9995 mol.",
        "n(NH₃) = 2 · ξ = 1,999 mol → m = 1,999 mol × 17,031 g/mol = 34,04 g (rendimento teórico).",
        "H₂ consumido = 3 · ξ = 2,9985 mol → 2,9985 × 2,016 = 6,04 g. Sobra: 9,0 − 6,04 = 2,96 g de H₂.",
        "Rendimento = 25,5 g ÷ 34,04 g × 100 = 74,9 %.",
      ],
      answer: "N₂ é o limitante; teoricamente formam-se 34,0 g de NH₃; sobram 2,96 g de H₂; rendimento de 74,9 %.",
      porque: { pergunta: "Por que o N₂ é o limitante, se há 28 g dele e só 9 g de H₂?", resposta: "Porque quem reage são moléculas, não gramas. O H₂ é tão leve que 9 g são 4,46 mol, mais que os 3 mol que 1 mol de N₂ pede. Massa só serve para comparar depois de virar mol." },
    },
    {
      statement:
        "Um composto tem 40,0 % de C, 6,71 % de H e 53,3 % de O em massa, e massa molar de 180 g/mol. Encontre as fórmulas empírica e molecular. (C = 12,011; H = 1,008; O = 15,999 g/mol)",
      steps: [
        "Base de 100 g: 40,0 g de C, 6,71 g de H e 53,3 g de O.",
        "n(C) = 40,0 ÷ 12,011 = 3,330 mol; n(H) = 6,71 ÷ 1,008 = 6,657 mol; n(O) = 53,3 ÷ 15,999 = 3,331 mol.",
        "Divida pelo menor (3,330): C 1,000; H 1,999; O 1,000.",
        "Fórmula empírica: CH₂O, com M = 12,011 + 2(1,008) + 15,999 = 30,026 g/mol.",
        "k = 180 ÷ 30,026 = 5,99 ≈ 6.",
        "Fórmula molecular: (CH₂O)₆ = C₆H₁₂O₆.",
      ],
      answer: "Empírica CH₂O; molecular C₆H₁₂O₆ (glicose ou outra hexose).",
      porque: { pergunta: "Por que dividir pelo menor número de mols?", resposta: "Porque a fórmula só quer a proporção entre os átomos. Dividindo pelo menor, ele vira 1, e os outros mostram quantas vezes maiores são: 1 C para 2 H para 1 O." },
    },
  ],
  simulation: {
    id: "reagente-limitante",
    prompt:
      "Escolha N₂ + 3 H₂ → 2 NH₃. Antes de mexer, preveja: com 2 mol de N₂ e 3 mol de H₂, quem limita e quantos mols de NH₃ se formam? Anote, ajuste os valores e confira. Depois, sem calcular, encontre uma combinação em que nada sobre e explique a regra. Por fim, na combustão do CH₄, descubra quanto O₂ é preciso para queimar 1,5 mol de CH₄ sem sobra.",
  },
  historia: {
    marcos: [
      { quando: "1789", titulo: "Lavoisier pesa antes e depois", texto: "Antoine Lavoisier publica o *Traité élémentaire de chimie*, considerado o primeiro livro-texto moderno de química, e nele enuncia a conservação da massa. Fazer química passa a exigir balança. Toda equação balanceada deste tópico é essa lei escrita com símbolos." },
      { quando: "1797–1804", titulo: "Proust e a receita fixa", texto: "Joseph Proust repete análises e chega sempre à mesma proporção: um composto tem os elementos em razões de massa definidas, venha de onde vier. Parece óbvio hoje. Na época havia quem defendesse que a composição podia variar aos poucos." },
      { quando: "1808", titulo: "Dalton e os números inteiros", texto: "No *New System of Chemical Philosophy*, John Dalton descreve as proporções múltiplas: quando dois elementos formam mais de um composto, as massas que se combinam estão em razões de números pequenos. Com átomos, isso fica natural: ou entra 1, ou entram 2." },
      { quando: "1808", titulo: "Gay-Lussac mede em volumes", texto: "No mesmo ano, Joseph Louis Gay-Lussac anuncia que os gases reagem em volumes de razão simples: duas partes de hidrogênio para uma de oxigênio na água. As massas não davam números bonitos; os volumes davam. Faltava entender por quê." },
      { quando: "1811", titulo: "Avogadro conta sem ver", texto: "Amedeo Avogadro propõe que volumes iguais de gases, na mesma temperatura e pressão, têm o mesmo número de moléculas. Então comparar volumes é contar moléculas. A ideia ficou décadas sem ser aceita, e cada químico usava os seus pesos atômicos." },
      { quando: "1860", titulo: "O congresso que arrumou as contas", texto: "Em setembro, químicos se reúnem em Karlsruhe para pôr ordem em fórmulas e pesos atômicos. Circula ali um folheto de 1858 em que Stanislao Cannizzaro mostra que a hipótese de Avogadro resolve quase tudo. A adesão veio em seguida, e as massas da tabela periódica passaram a ser as mesmas para todos." },
    ],
    alegorias: [
      { titulo: "Sanduíches para a turma", texto: "Cada misto leva 2 fatias de pão e 1 de queijo. Com 20 fatias de pão e 7 de queijo, saem 7 sanduíches e sobram 6 fatias de pão. O queijo é o limitante, mesmo havendo menos queijo que pão desde o começo: o que decide é a razão com a receita.", ondeFalha: "na cozinha dá para fazer meio sanduíche ou caprichar no queijo. Na reação a proporção não muda. E quase nunca a reação chega a 100 %: por isso existe o rendimento." },
      { titulo: "Parafusos no quilo", texto: "Quem compra mil parafusos não conta: pesa. Se 10 pesam 25 g, mil pesam 2,5 kg. A massa molar faz isso com átomos: transforma uma contagem impossível numa pesagem.", ondeFalha: "parafuso dá para contar, se alguém tiver paciência. Átomos numa pitada de sal são tantos que contar um por segundo levaria muito mais que a idade do universo." },
    ],
  },
  mindmap: {
    label: "Mol e Estequiometria",
    note: "Contar partículas pesando, e prever quanto se forma.",
    children: [
      {
        label: "Mol e massa molar",
        note: "n = m/M e N = n·N_A ligam massa, mol e entidades.",
      },
      {
        label: "Fórmulas",
        note: "Da composição percentual para a fórmula.",
        children: [
          { label: "Empírica", note: "Menor proporção inteira entre os átomos." },
          { label: "Molecular", note: "Empírica × k, com k = M/M_emp." },
        ],
      },
      {
        label: "Balanceamento",
        note: "Conservação de átomos; ajustam-se só os coeficientes.",
      },
      {
        label: "Reagente limitante",
        note: "O menor n/ν define a extensão da reação.",
        children: [
          { label: "Excesso: n − ν·ξ", note: "O que sobra do reagente não limitante." },
          { label: "Produto: ν·ξ", note: "Mols formados de cada produto." },
        ],
      },
      {
        label: "Rendimento",
        note: "Obtido ÷ teórico × 100; etapas em série se multiplicam.",
      },
    ],
  },
  commonMistakes: [
    "Usar razões de massa como se fossem os coeficientes da equação. Coeficientes são razões entre mols (ou entre moléculas).",
    "Escolher o reagente limitante pelo menor número de mols ou pela menor massa sem dividir pelo coeficiente estequiométrico.",
    "Alterar índices das fórmulas (escrever H₂O₂ no lugar de H₂O) para fechar o balanço de átomos.",
    "Calcular o produto a partir do reagente em excesso, o que superestima o rendimento teórico.",
    "Esquecer pureza ou rendimento quando o enunciado informa (por exemplo, usar a massa total de um minério com 80 % de pureza).",
  ],
  curiosities: [
    "Desde 20 de maio de 2019, o mol deixou de ser definido pela massa de 12 g de carbono-12 e passou a ser definido fixando N_A = 6,022 140 76 × 10²³ mol⁻¹ exatamente.",
    "A queima completa de 1 kg de octano (C₈H₁₈) produz cerca de 3,1 kg de CO₂. A massa aumenta porque cada carbono se combina com dois átomos de oxigênio retirados do ar.",
    "Lavoisier, cujas medições cuidadosas de massa sustentaram a lei de conservação da massa nas reações, era também coletor de impostos da Ferme générale e foi guilhotinado em 1794, durante a Revolução Francesa.",
    "Estima-se que cerca de metade do nitrogênio presente nas proteínas do corpo humano venha de amônia produzida pelo processo Haber–Bosch (estimativa de Vaclav Smil).",
  ],
  applications: [
    {
      title: "Airbag: azida de sódio",
      text: "Em muitos airbags, a ignição decompõe azida de sódio: 2 NaN₃ → 2 Na + 3 N₂. Um mol de NaN₃ (65,0 g) gera 1,5 mol de N₂, cerca de 37 L a 25 °C e 1 atm, em algumas dezenas de milissegundos. O sódio metálico formado é perigoso, então a mistura inclui KNO₃ e SiO₂, que o convertem em óxidos e, por fim, em silicato vítreo inerte. A massa de NaN₃ é dimensionada pela estequiometria para encher a bolsa até a pressão desejada.",
    },
    {
      title: "Processo Haber–Bosch",
      text: "N₂ + 3 H₂ ⇌ 2 NH₃ é conduzida a cerca de 400–500 °C e 150–300 bar, com catalisador de ferro. Por ser um equilíbrio, a conversão por passagem é baixa (da ordem de 15 %). A amônia é condensada e os gases não convertidos voltam ao reator na proporção 1 : 3. A estequiometria e o balanço de massa definem as vazões de reciclo.",
    },
    {
      title: "Razão ar-combustível em motores",
      text: "A combustão estequiométrica da gasolina exige cerca de 14,7 kg de ar por kg de combustível. Uma sonda lambda no escapamento mede o O₂ residual, e a central eletrônica ajusta a injeção para manter λ ≈ 1. Essa é a condição em que o catalisador de três vias converte CO, hidrocarbonetos e NOx com maior eficiência.",
    },
  ],
  quiz: [
    {
      id: "estequiometria-q1",
      kind: "num",
      nivel: 1,
      prompt: "Calcule a massa molar do ácido sulfúrico, H₂SO₄. (H = 1,008; S = 32,06; O = 15,999 g/mol)",
      answer: 98.072,
      tolerance: 0.005,
      unit: "g/mol",
      explanation:
        "M = 2(1,008) + 32,06 + 4(15,999) = 2,016 + 32,06 + 63,996 = 98,07 g/mol. Erros típicos: contar O só uma vez (≈ 50,1) ou usar a massa do O₂ (32) para cada oxigênio (≈ 162,1).",
    },
    {
      id: "estequiometria-q2",
      kind: "num",
      nivel: 1,
      prompt: "Quantos mols de água há em 9,0 g de H₂O? (M = 18,015 g/mol)",
      answer: 0.5,
      tolerance: 0.01,
      unit: "mol",
      explanation:
        "n = m/M = 9,0 g ÷ 18,015 g/mol = 0,50 mol. Quem multiplica (9,0 × 18 = 162) erra a análise dimensional: g × g/mol não dá mol.",
    },
    {
      id: "estequiometria-q6",
      kind: "num",
      nivel: 1,
      prompt: "O rendimento teórico de uma síntese é 50,0 g e foram obtidos 42,5 g de produto. Qual é o rendimento percentual?",
      answer: 85,
      tolerance: 0.005,
      unit: "%",
      explanation:
        "Rendimento = 42,5 ÷ 50,0 × 100 = 85,0 %. Inverter a razão (50,0/42,5 = 117,6 %) dá um valor acima de 100 %, impossível para uma conta correta (exceto com produto impuro ou úmido).",
    },
    {
      id: "estequiometria-q7",
      kind: "mcq",
      nivel: 1,
      prompt: "Quais são os menores coeficientes inteiros para C₃H₈ + O₂ → CO₂ + H₂O (na ordem)?",
      options: ["1, 3, 3, 4", "1, 5, 3, 4", "1, 10, 3, 4", "1, 5, 3, 8"],
      correct: 1,
      explanation:
        "C: 3 CO₂; H: 8 H → 4 H₂O; O à direita: 3·2 + 4 = 10 átomos → 5 O₂. Logo 1, 5, 3, 4. '1, 10, 3, 4' conta átomos de O como se fossem moléculas de O₂. '1, 3, 3, 4' balanceia o O só pelo CO₂ e esquece a água. '1, 5, 3, 8' iguala o número de moléculas de H₂O ao número de átomos de H, esquecendo que cada H₂O tem 2 H.",
    },
    {
      id: "estequiometria-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Na reação 2 H₂ + O₂ → 2 H₂O, misturam-se 3 mol de H₂ e 2 mol de O₂. Qual é o reagente limitante?",
      options: [
        "O₂, porque há menos mols dele",
        "H₂, porque 3/2 = 1,5 é menor que 2/1 = 2",
        "Nenhum, porque a mistura é estequiométrica",
        "O₂, porque a massa de 2 mol de O₂ é maior que a de 3 mol de H₂",
      ],
      correct: 1,
      explanation:
        "Divida mols por coeficientes: H₂ 3/2 = 1,5 e O₂ 2/1 = 2. O H₂ dá o menor valor e limita a reação. A primeira alternativa compara mols sem considerar os coeficientes. A terceira não verifica a proporção 2 : 1, que exigiria 4 mol de H₂ para 2 de O₂. A quarta usa massa, que não entra na comparação.",
    },
    {
      id: "estequiometria-q4",
      kind: "num",
      nivel: 2,
      prompt: "Na situação da questão anterior (3 mol de H₂ e 2 mol de O₂), quantos mols de O₂ sobram ao final?",
      answer: 0.5,
      tolerance: 0.01,
      unit: "mol",
      explanation:
        "ξ = 1,5 mol; O₂ consumido = 1 × 1,5 = 1,5 mol; sobra 2 − 1,5 = 0,5 mol. Quem responde 1 mol supõe que 3 mol de H₂ consomem 1 mol de O₂ (razão 3 : 1, errada). Quem responde 0 não percebeu que há excesso.",
    },
    {
      id: "estequiometria-q5",
      kind: "num",
      nivel: 2,
      prompt:
        "Queimam-se completamente 16,0 g de metano em excesso de O₂: CH₄ + 2 O₂ → CO₂ + 2 H₂O. Qual massa de CO₂ se forma? (C = 12,011; H = 1,008; O = 15,999 g/mol)",
      answer: 43.89,
      tolerance: 0.01,
      unit: "g",
      explanation:
        "n(CH₄) = 16,0 ÷ 16,043 = 0,9973 mol; pela razão 1 : 1, n(CO₂) = 0,9973 mol; m = 0,9973 × 44,009 = 43,9 g. Quem aplica o coeficiente 2 do O₂ ao CO₂ chega a ≈ 87,8 g. Quem iguala as massas responde 16,0 g, mas a massa se conserva no total, não por substância.",
    },
    {
      id: "estequiometria-q8",
      kind: "num",
      nivel: 3,
      prompt: "Aquecem-se 5,00 g de sulfato de cobre hidratado, CuSO₄·xH₂O, até sobrarem 3,20 g de CuSO₄. Quanto vale x? (M(CuSO₄) = 159,61; M(H₂O) = 18,015 g/mol)",
      answer: 5,
      tolerance: 0.01,
      explanation:
        "Água perdida: 1,80/18,015 = 0,0999 mol. Sal seco: 3,20/159,61 = 0,0200 mol. A razão é 4,98 ≈ 5. A conta é sempre a mesma: passar cada massa para mols e procurar a razão de números inteiros.",
    },
    {
      id: "estequiometria-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Numa síntese, A é o limitante e B sobra. Repete-se a reação com a mesma massa de A e o dobro de B. O rendimento teórico:",
      options: ["aumenta, mas menos que o dobro", "dobra", "não muda", "cai, porque sobra mais B"],
      correct: 2,
      explanation:
        "O rendimento teórico é o que se forma quando o limitante acaba, e A é o mesmo. O excesso de B pode aumentar o rendimento real, porque ajuda a reação a chegar ao fim, mas não o teórico.",
    },
    {
      id: "estequiometria-q10",
      kind: "num",
      nivel: 3,
      prompt: "25,0 mL de HCl 0,100 mol/L neutralizam 20,0 mL de uma solução de NaOH. Qual é a concentração do NaOH?",
      answer: 0.125,
      unit: "mol/L",
      tolerance: 0.002,
      explanation:
        "n(HCl) = 0,0250 × 0,100 = 2,50 × 10⁻³ mol, e a proporção é 1 : 1. c = 2,50 × 10⁻³/0,0200 = 0,125 mol/L. O NaOH gastou menos volume, então está mais concentrado: quem achar 0,080 inverteu a razão.",
    },
    {
      id: "estequiometria-q11",
      kind: "num",
      nivel: 4,
      prompt: "Misturam-se 28,0 g de N₂ e 3,00 g de H₂: N₂ + 3 H₂ → 2 NH₃. Com rendimento de 40,0 %, qual massa de NH₃ se obtém? (H = 1,008; N = 14,007 g/mol)",
      answer: 6.76,
      unit: "g",
      tolerance: 0.01,
      explanation:
        "H₂: 3,00/2,016 = 1,488 mol. Para 1 mol de N₂ seriam precisos 3 mol, então o H₂ limita, mesmo sendo o mais leve. NH₃ teórico: 1,488 × 2/3 = 0,992 mol = 16,9 g. Com 40 %: 6,76 g. Partir do N₂ dá 13,6 g, o dobro.",
    },
    {
      id: "estequiometria-q12",
      kind: "num",
      nivel: 4,
      prompt: "Um alto-forno recebe 1,00 t de minério com 70,0 % de Fe₂O₃: Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Com rendimento de 90,0 %, quantos kg de ferro saem? (Fe = 55,845; O = 15,999 g/mol)",
      answer: 440.6,
      unit: "kg",
      tolerance: 0.005,
      explanation:
        "Fe₂O₃: 700 kg. A fração de ferro nele é 2 × 55,845/159,687 = 0,6994, o que dá 489,6 kg. Com 90 %: 440,6 kg. São três fatores em série: pureza, estequiometria e rendimento. Esquecer o 2 do Fe₂O₃ dá metade.",
    },
    {
      id: "estequiometria-q13",
      kind: "num",
      nivel: 5,
      prompt: "5,00 g de uma mistura de NaHCO₃ e Na₂CO₃ são aquecidos. Só o NaHCO₃ se decompõe: 2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂. A massa cai 0,730 g. Qual é a porcentagem de NaHCO₃ na mistura? (M: NaHCO₃ 84,006; H₂O 18,015; CO₂ 44,009 g/mol)",
      answer: 39.5,
      unit: "%",
      tolerance: 0.01,
      explanation:
        "O que some é H₂O + CO₂: 62,024 g a cada 2 mol (168,01 g) de NaHCO₃. Então m = 0,730 × 168,01/62,024 = 1,977 g, e 1,977/5,00 = 39,5 %. Tomar 0,730 g como a massa do próprio NaHCO₃ dá 14,6 % e esquece que parte dele fica como Na₂CO₃.",
    },
    {
      id: "estequiometria-q14",
      kind: "num",
      nivel: 5,
      prompt: "A queima completa de 0,2000 g de um composto de C, H e O dá 0,2998 g de CO₂ e 0,0819 g de H₂O. Quantos átomos de H tem a fórmula empírica? (C = 12,011; H = 1,008; O = 15,999 g/mol)",
      answer: 4,
      tolerance: 0.001,
      explanation:
        "C: 0,2998/44,009 = 6,812 mmol (81,8 mg). H: 2 × 0,0819/18,015 = 9,092 mmol (9,17 mg). O sai por diferença: 200,0 − 81,8 − 9,17 = 109,0 mg = 6,814 mmol. Razão 1 : 1,335 : 1; multiplicando por 3, C₃H₄O₃, a fórmula empírica da vitamina C. Arredondar 1,335 para 1 é o erro que estraga a conta.",
    },
  ],
  problemIds: ["quimica-massa-molar", "quimica-reagente-limitante", "quimica-parser-formula"],
};
