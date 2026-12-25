import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "estrutura-atomica",
  title: "Estrutura Atômica e Tabela Periódica",
  summary:
    "Como os números quânticos e as regras de preenchimento determinam a configuração eletrônica e, a partir dela, as tendências periódicas.",
  objectives: [
    "Escrever conjuntos válidos de números quânticos e identificar conjuntos proibidos.",
    "Escrever a configuração eletrônica de átomos e íons até Z = 56, incluindo as exceções Cr e Cu.",
    "Calcular a carga nuclear efetiva pelas regras de Slater para um elétron de valência.",
    "Prever e explicar tendências de raio atômico, energia de ionização e eletronegatividade.",
    "Determinar período, grupo e número de elétrons desemparelhados a partir da configuração.",
  ],
  antes: [
    { tema: "Carga elétrica", lembrete: "Cargas opostas se atraem, iguais se repelem, e a força cai com o quadrado da distância (lei de Coulomb)." },
    { tema: "Número atômico", lembrete: "Z é o número de prótons. No átomo neutro, é também o número de elétrons." },
    { tema: "Íon", lembrete: "Cátion perdeu elétrons: Fe³⁺ tem 3 a menos. Ânion ganhou: Cl⁻ tem 1 a mais." },
    { tema: "Energia e estabilidade", lembrete: "Quanto menor a energia de um elétron, mais preso ele está e mais difícil é arrancá-lo." },
  ],
  hook: {
    question:
      "No potássio e no cálcio, o subnível 4s é preenchido **antes** do 3d. Então, quando o ferro (Z = 26, [Ar] 3d⁶ 4s²) perde dois elétrons para formar Fe²⁺, de onde eles saem: do 3d ou do 4s?",
    answer:
      "Saem do **4s**: Fe²⁺ é [Ar] 3d⁶. A ordem de preenchimento (Aufbau) não é a ordem de energia no átomo já formado. Depois que os orbitais 3d estão ocupados, eles ficam mais próximos do núcleo e mais estabilizados; o 4s é o orbital mais externo (maior n) e é o primeiro a perder elétrons. Regra prática: em metais de transição, ionize primeiro o subnível de maior n.",
  },
  sections: [
    {
      title: "Números quânticos: o endereço do elétron",
      body: `A equação de Schrödinger para o átomo de hidrogênio produz orbitais caracterizados por três números quânticos; o spin acrescenta um quarto.

- **n** (principal) = 1, 2, 3, ... — define a camada e, em boa parte, a energia e o tamanho do orbital.
- **l** (azimutal) = 0, 1, ..., n − 1 — define o subnível e a forma: l = 0 (s), 1 (p), 2 (d), 3 (f).
- **mₗ** (magnético) = −l, ..., 0, ..., +l — orientação; há 2l + 1 orbitais por subnível.
- **mₛ** (spin) = +½ ou −½.

Consequências diretas: um subnível comporta 2(2l + 1) elétrons (s = 2, p = 6, d = 10, f = 14) e uma camada comporta 2n² elétrons.

> Um conjunto como (n = 2, l = 2) é proibido: l precisa ser menor que n. Não existe "2d".`,
      pausa: { pergunta: "Existe orbital 2d? E 3f?", resposta: "Nenhum dos dois. O l vai só até n − 1: na camada 2 há s e p, e na camada 3, s, p e d. O primeiro d é o 3d, e o primeiro f, o 4f." },
    },
    {
      title: "Aufbau, Pauli e Hund",
      body: `Três regras constroem o estado fundamental:

1. **Aufbau (regra de Madelung):** preencha em ordem crescente de n + l; em empate, menor n primeiro. Isso gera a ordem do diagrama de Pauling: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p...
2. **Exclusão de Pauli:** dois elétrons no mesmo átomo não podem ter os quatro números quânticos iguais, logo cada orbital tem no máximo 2 elétrons, com spins opostos.
3. **Hund:** em orbitais degenerados (mesma energia), os elétrons ocupam orbitais diferentes com spins paralelos antes de emparelhar. Isso minimiza a repulsão e maximiza a energia de troca.

Exemplo: N (Z = 7) = 1s² 2s² 2p³, com os três elétrons 2p desemparelhados.

A abreviação com gás nobre ([Ne] 3s¹ para o Na) destaca o que importa para a química: os elétrons de valência.`,
      pausa: { pergunta: "Três elétrons entram num subnível p vazio. Quantos ficam desemparelhados?", resposta: "Três. Pela regra de Hund, um vai para cada orbital p, com o mesmo spin, antes de se formar qualquer par. É o caso do nitrogênio." },
    },
    {
      title: "Carga nuclear efetiva e blindagem",
      body: `Um elétron externo não "sente" a carga total +Z do núcleo, porque os elétrons internos a blindam. Define-se:

$$ Z_{\\text{ef}} = Z - S

onde S é a constante de blindagem. As **regras de Slater** dão uma estimativa para elétrons s e p de valência:

- outros elétrons do mesmo grupo (ns, np): 0,35 cada (0,30 para 1s);
- elétrons na camada n − 1: 0,85 cada;
- elétrons em n − 2 ou abaixo: 1,00 cada.

Ao longo de um período, Z cresce de 1 em 1, mas a blindagem dos elétrons da mesma camada é fraca (0,35). Resultado: Z_ef cresce de forma acentuada da esquerda para a direita. Descendo um grupo, entra uma camada nova, e Z_ef varia pouco enquanto a distância ao núcleo aumenta muito.

> Penetração: elétrons s chegam mais perto do núcleo que p, que chegam mais perto que d. Por isso, em átomos multieletrônicos, 2s < 2p em energia.`,
    },
    {
      title: "Tendências periódicas",
      body: `Quase todas as tendências saem de dois fatores: Z_ef e n do elétron mais externo.

- **Raio atômico:** diminui ao longo do período (Z_ef maior puxa a nuvem) e aumenta descendo o grupo (nova camada).
- **Energia de ionização (EI₁):** aumenta ao longo do período e diminui descendo o grupo. Exceções instrutivas: B < Be (o elétron 2p é menos penetrante que o 2s) e O < N (no O, o quarto elétron 2p entra emparelhado e sofre repulsão extra).
- **Afinidade eletrônica:** em geral mais exotérmica para a direita, com irregularidades (gases nobres e grupo 2 não têm tendência a aceitar elétron).
- **Eletronegatividade:** cresce para a direita e para cima; o F é o mais eletronegativo (3,98 na escala de Pauling).

Íons: cátions são menores que o átomo de origem (perdem a camada externa ou ficam com mais prótons por elétron); ânions são maiores.`,
      pausa: { pergunta: "O Na⁺ é maior ou menor que o Na?", resposta: "Menor. O Na perde o único elétron da camada 3, e a camada mais externa passa a ser a 2, mais perto do núcleo e menos blindada." },
    },
    {
      title: "Período, grupo e exceções",
      body: `A configuração diz a posição na tabela:

- **Período** = maior n ocupado.
- **Bloco** = subnível que recebe o último elétron pelo Aufbau (s, p, d ou f).
- **Grupo** (1–18): bloco s → número de elétrons ns; bloco p → 12 + elétrons np; bloco d → elétrons ns + (n − 1)d.

Exceções importantes: **Cr** = [Ar] 3d⁵ 4s¹ e **Cu** = [Ar] 3d¹⁰ 4s¹ (e o mesmo em Mo, Ag). A diferença de energia entre 4s e 3d é pequena, e subníveis d semipreenchidos ou completos ganham estabilidade pela energia de troca e pela menor repulsão. A regra de Madelung é empírica: ela acerta a maioria, não todos.

Para íons de metais de transição, remova primeiro os elétrons ns: Cu⁺ = [Ar] 3d¹⁰, Fe³⁺ = [Ar] 3d⁵.`,
    },
  ],
  workedExamples: [
    {
      statement: "Escreva as configurações do Fe (Z = 26) e do Fe³⁺ e conte os elétrons desemparelhados de cada um.",
      steps: [
        "Distribua 26 elétrons pela ordem de Madelung: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶ (2 + 2 + 6 + 2 + 6 + 2 + 6 = 26).",
        "Abrevie com o gás nobre anterior (Ar, Z = 18): Fe = [Ar] 3d⁶ 4s².",
        "Para formar Fe³⁺, retire 3 elétrons começando pelo maior n: primeiro os dois 4s, depois um 3d.",
        "Fe³⁺ = [Ar] 3d⁵.",
        "Desemparelhados no Fe: pela regra de Hund, 6 elétrons em 5 orbitais d → 5 entram sozinhos e 1 emparelha → 4 desemparelhados (os 4s² estão emparelhados).",
        "Desemparelhados no Fe³⁺: 5 elétrons em 5 orbitais d, um em cada → 5 desemparelhados.",
      ],
      answer:
        "Fe = [Ar] 3d⁶ 4s² (4 desemparelhados); Fe³⁺ = [Ar] 3d⁵ (5 desemparelhados). O Fe³⁺ é fortemente paramagnético.",
      porque: { pergunta: "Por que os elétrons saem do 4s antes do 3d, se o 4s foi preenchido primeiro?", resposta: "Porque o 4s está, em média, mais longe do núcleo e, com o 3d já ocupado, passa a ter energia maior: sai primeiro quem tem o maior n. A ordem de encher serve para montar o átomo, não para arrancar elétrons." },
    },
    {
      statement:
        "Use as regras de Slater para estimar Z_ef sobre o elétron de valência do Na (Z = 11, elétron 3s) e sobre um elétron 3p do Cl (Z = 17). O que isso explica?",
      steps: [
        "Na = 1s² 2s² 2p⁶ 3s¹. Não há outros elétrons na camada 3: contribuição 0.",
        "Camada n − 1 (2s² 2p⁶): 8 elétrons × 0,85 = 6,80.",
        "Camada n − 2 (1s²): 2 elétrons × 1,00 = 2,00. Total S = 8,80.",
        "Z_ef(Na) = 11 − 8,80 = 2,2.",
        "Cl = 1s² 2s² 2p⁶ 3s² 3p⁵. Outros elétrons da camada 3: 6 × 0,35 = 2,10.",
        "Camada 2: 8 × 0,85 = 6,80; camada 1: 2 × 1,00 = 2,00. Total S = 10,90.",
        "Z_ef(Cl) = 17 − 10,90 = 6,1.",
      ],
      answer:
        "Z_ef ≈ 2,2 no Na e ≈ 6,1 no Cl. Mesma camada de valência (n = 3), mas o Cl atrai seus elétrons quase três vezes mais: por isso é bem menor (raio covalente do Cl ≈ 99 pm; raio metálico do Na ≈ 186 pm), tem energia de ionização muito maior e é muito mais eletronegativo.",
      porque: { pergunta: "Por que o Cl é menor que o Na, se tem mais elétrons?", resposta: "Porque os elétrons a mais entram na mesma camada e quase não se blindam. A carga efetiva passa de 2,2 para 6,1, e o núcleo puxa a camada 3 com muito mais força." },
    },
  ],
  simulation: {
    id: "configuracao-eletronica",
    prompt:
      "Antes de mexer, preveja: o 19º elétron (K, Z = 19) vai para o 3d ou para o 4s? E qual será a configuração do Cr (Z = 24) — [Ar] 3d⁴ 4s² como manda o diagrama? Anote as previsões. Agora mova o slider até 19 e depois até 24 e compare. Explique o primeiro caso com a regra n + l e o segundo com a estabilidade do subnível d semipreenchido. Por fim, encontre outro Z com exceção do mesmo tipo.",
  },
  historia: {
    marcos: [
      { quando: "1803–1808", titulo: "Dalton volta ao átomo", texto: "John Dalton propõe que a matéria é feita de átomos indivisíveis, e que os de cada elemento têm o seu próprio peso. Em 1808 ele publica a ideia no *New System of Chemical Philosophy*. O átomo de Dalton é uma bolinha sem partes. Servia para fazer contas de massa, mas não dizia por que o sódio e o cloro são tão diferentes." },
      { quando: "1869", titulo: "Mendeleev arruma o que ainda não se entendia", texto: "Dmitri Mendeleev publica uma tabela com os 66 elementos conhecidos. Em 1871 ele aposta alto: descreve elementos que ninguém tinha visto, nos lugares vazios. O gálio aparece em 1875, o escândio em 1879 e o germânio em 1886. A tabela acertava, e ninguém sabia o motivo da repetição. A resposta estava nos elétrons, que ainda não tinham sido descobertos." },
      { quando: "1897", titulo: "Thomson acha um pedaço do átomo", texto: "J. J. Thomson mostra que os raios catódicos se desviam em campos elétricos e magnéticos, e conclui que são partículas negativas: os elétrons. O átomo tinha partes. Em 1904 ele propõe o modelo do pudim de ameixas, com os elétrons espalhados dentro de uma carga positiva." },
      { quando: "1913", titulo: "Bohr só permite algumas órbitas", texto: "Depois de Planck (1900) mostrar que a energia vem em pacotes, $E = h\\nu$, e de Rutherford achar um núcleo pequeno e positivo, Niels Bohr junta as duas coisas: o elétron só pode estar a certas distâncias do núcleo, cada uma com a sua energia. É daí que sai o $n$ das contas deste tópico." },
      { quando: "1925", titulo: "Pauli e Hund escrevem as regras da casa", texto: "Wolfgang Pauli enuncia a exclusão: dois elétrons não podem ocupar o mesmo estado, e o estado tem quatro números quânticos. No mesmo ano, Friedrich Hund publica a regra da máxima multiplicidade. As duas regras que se usam para preencher orbitais têm a mesma idade." },
      { quando: "1926", titulo: "Schrödinger troca a órbita pela onda", texto: "Louis de Broglie tinha sugerido, em 1923, que o elétron em movimento se associa a uma onda. Erwin Schrödinger escreve a equação dessa onda, e ela devolve as linhas do espectro do hidrogênio. A órbita vira orbital: em vez de um caminho, uma região. Os números $n$, $l$ e $m_l$ saem da equação, sem serem postos à mão." },
    ],
    alegorias: [
      { titulo: "O endereço num prédio", texto: "Os números quânticos são um endereço: $n$ é o andar, $l$ o tipo de apartamento, $m_l$ a porta e $m_s$ qual das duas camas. A exclusão de Pauli diz que não há dois moradores com o mesmo endereço completo. E o andar $n$ só tem $n$ tipos de apartamento: por isso não existe 2d.", ondeFalha: "o morador está num lugar do quarto, mesmo que ninguém saiba qual. O elétron não tem posição definida: o orbital é a própria descrição dele. E no prédio os andares são igualmente espaçados; no átomo, ficam cada vez mais juntos." },
      { titulo: "Bancos de ônibus", texto: "Num ônibus com bancos duplos vazios, cada pessoa que entra senta sozinha. Só quando todos os bancos têm alguém é que começam a dividir. É a regra de Hund: um elétron em cada orbital de mesma energia antes de emparelhar.", ondeFalha: "no ônibus é gosto; no átomo é energia, porque dois elétrons no mesmo orbital se repelem mais. E a regra exige spins paralelos, que não têm nada de parecido entre passageiros." },
    ],
  },
  mindmap: {
    label: "Estrutura Atômica",
    note: "A configuração eletrônica explica a posição e as propriedades dos elementos.",
    children: [
      {
        label: "Números quânticos",
        note: "n, l, mₗ e mₛ definem o estado de cada elétron.",
        children: [
          { label: "n: camada", note: "Energia e tamanho do orbital." },
          { label: "l: forma (s, p, d, f)", note: "l vai de 0 até n − 1." },
          { label: "mₗ e mₛ", note: "Orientação do orbital e spin ±½." },
        ],
      },
      {
        label: "Regras de preenchimento",
        note: "Aufbau, Pauli e Hund geram o estado fundamental.",
        children: [
          { label: "Aufbau: n + l", note: "Menor n + l primeiro; empate, menor n." },
          { label: "Pauli: 2 por orbital", note: "Nenhum par de elétrons com os 4 números iguais." },
          { label: "Hund: spins paralelos", note: "Ocupe orbitais vazios antes de emparelhar." },
          { label: "Exceções: Cr, Cu", note: "d⁵ e d¹⁰ ganham estabilidade extra." },
        ],
      },
      {
        label: "Carga nuclear efetiva",
        note: "Z_ef = Z − S mede a atração líquida sobre o elétron.",
      },
      {
        label: "Tendências periódicas",
        note: "Raio, energia de ionização e eletronegatividade seguem Z_ef e n.",
        children: [
          { label: "Raio: ← e ↓ aumenta", note: "Cresce para a esquerda e para baixo." },
          { label: "EI: → e ↑ aumenta", note: "Exceções em B/Be e O/N." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Remover elétrons 3d antes dos 4s ao formar cátions de metais de transição. Íons perdem primeiro os elétrons de maior n.",
    "Achar que l pode ser igual a n (escrever 1p ou 2d). O valor máximo é l = n − 1.",
    "Emparelhar elétrons em orbitais p ou d antes de ocupar todos os orbitais vazios, violando a regra de Hund.",
    "Generalizar a tendência de energia de ionização sem exceções: O tem EI₁ menor que N, e B menor que Be.",
    "Confundir o número de elétrons da camada (2n²) com o de um subnível (2(2l + 1)).",
  ],
  curiosities: [
    "O hélio foi identificado em 1868 por uma linha amarela no espectro do Sol, observada durante um eclipse, antes de ser isolado na Terra por William Ramsay em 1895. O nome vem de hélios, Sol em grego.",
    "O segundo do SI é definido fixando a frequência da transição hiperfina do estado fundamental do césio-133 em exatamente 9 192 631 770 Hz.",
    "A cor amarela do ouro é um efeito relativístico: os elétrons internos se movem a uma fração considerável da velocidade da luz, o orbital 6s contrai e o 5d expande, e a absorção 5d → 6s passa a ocorrer na região azul do visível. A prata, sem esse efeito tão intenso, absorve no ultravioleta e parece incolor.",
    "O princípio de exclusão de Pauli sustenta as estrelas anãs brancas: a pressão de degenerescência dos elétrons impede o colapso gravitacional enquanto a massa estiver abaixo do limite de Chandrasekhar (cerca de 1,4 massa solar).",
  ],
  applications: [
    {
      title: "Dopagem de semicondutores",
      text: "O silício tem 4 elétrons de valência (3s² 3p²). Substituir alguns átomos de Si por fósforo (5 elétrons de valência) sobra um elétron por dopante: semicondutor tipo n. Usar boro (3 elétrons de valência) cria lacunas: tipo p. A junção p–n é a base de diodos, transistores, LEDs e células solares.",
    },
    {
      title: "Relógios atômicos e GPS",
      text: "Transições entre níveis de energia atômicos têm frequências extremamente estáveis. Satélites GPS carregam relógios atômicos (de césio ou rubídio); um erro de 1 μs no tempo corresponde a cerca de 300 m de erro de posição, porque o sinal viaja à velocidade da luz.",
    },
    {
      title: "Espectroscopia de emissão na análise de materiais",
      text: "Cada elemento emite em comprimentos de onda característicos, determinados pelas diferenças de energia entre seus níveis. Técnicas como ICP-OES quantificam metais em ligas, águas e alimentos em concentrações da ordem de partes por bilhão. O teste de chama (Na amarelo, Cu verde-azulado, Sr vermelho) é a versão qualitativa da mesma ideia.",
    },
  ],
  quiz: [
    {
      id: "estrutura-atomica-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual conjunto de números quânticos (n, l, mₗ, mₛ) é **proibido**?",
      options: ["(3, 2, −2, +½)", "(2, 1, −1, −½)", "(4, 0, 0, −½)", "(2, 2, 0, +½)"],
      correct: 3,
      explanation:
        "Em (2, 2, 0, +½), l = 2 não é permitido para n = 2, pois l vai só até n − 1 = 1 (não existe subnível 2d). (3, 2, −2, +½) é um elétron 3d válido, já que |mₗ| ≤ l. (4, 0, 0, −½) é um 4s. (2, 1, −1, −½) é um 2p. Quem marca outra alternativa geralmente confunde a restrição de mₗ (−l a +l) com a de l (0 a n − 1).",
    },
    {
      id: "estrutura-atomica-q2",
      kind: "num",
      nivel: 1,
      prompt: "Quantos elétrons, no máximo, cabem na camada n = 3?",
      answer: 18,
      tolerance: 0.001,
      unit: "elétrons",
      explanation:
        "Capacidade da camada = 2n² = 2·9 = 18 (3s: 2, 3p: 6, 3d: 10). Quem responde 8 confunde com a 'regra do octeto' ou com o número de elétrons do 3º período (que não preenche o 3d). Quem responde 9 conta orbitais (n² = 9) e esquece que cada orbital tem 2 elétrons.",
    },
    {
      id: "estrutura-atomica-q4",
      kind: "num",
      nivel: 1,
      prompt: "Quantos elétrons desemparelhados o nitrogênio (Z = 7) possui no estado fundamental?",
      answer: 3,
      tolerance: 0.001,
      explanation:
        "N = 1s² 2s² 2p³. Pela regra de Hund, os três elétrons 2p ocupam os três orbitais p separadamente, com spins paralelos: 3 desemparelhados. Quem responde 1 emparelhou dois elétrons em um orbital p, violando Hund. Quem responde 5 conta todos os elétrons de valência (2s² 2p³), mas os 2s estão emparelhados.",
    },
    {
      id: "estrutura-atomica-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a configuração eletrônica do cobre (Z = 29) no estado fundamental?",
      options: ["[Ar] 3d⁹ 4s²", "[Ar] 3d¹⁰ 4s¹", "[Ar] 4s² 4p⁶ 3d¹", "[Ar] 3d¹⁰ 4p¹"],
      correct: 1,
      explanation:
        "O Cu é uma exceção: [Ar] 3d¹⁰ 4s¹, porque o subnível d completo é estabilizado e 4s e 3d têm energias muito próximas. [Ar] 3d⁹ 4s² é o que a regra de Madelung prevê sem considerar a exceção. A terceira alternativa preenche 4p antes de 3d (ignora n + l). A quarta coloca um elétron em 4p, de energia mais alta que 4s.",
    },
    {
      id: "estrutura-atomica-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a configuração do íon Fe²⁺ (Fe: Z = 26)?",
      options: ["[Ar] 3d⁶", "[Ar] 3d⁴ 4s²", "[Ar] 3d⁵ 4s¹", "[Ar] 3d⁶ 4s²"],
      correct: 0,
      explanation:
        "Fe = [Ar] 3d⁶ 4s². Em metais de transição, os elétrons de maior n (4s) saem primeiro: Fe²⁺ = [Ar] 3d⁶. A alternativa [Ar] 3d⁴ 4s² retira os elétrons na ordem inversa do Aufbau (último a entrar, primeiro a sair), que é o erro mais comum. [Ar] 3d⁵ 4s¹ mistura as duas ideias. [Ar] 3d⁶ 4s² é o átomo neutro.",
    },
    {
      id: "estrutura-atomica-q5",
      kind: "mcq",
      nivel: 3,
      prompt: "Comparando a primeira energia de ionização do nitrogênio e do oxigênio:",
      options: [
        "O > N, porque o O tem Z_ef maior e a tendência no período é sempre crescente",
        "N > O, porque no O o quarto elétron 2p está emparelhado e sofre repulsão extra",
        "N = O, porque ambos removem um elétron 2p",
        "N > O, porque o N tem raio atômico menor",
      ],
      correct: 1,
      explanation:
        "EI₁(N) = 1402 kJ/mol e EI₁(O) = 1314 kJ/mol. No O (2p⁴), um orbital p tem dois elétrons, e a repulsão entre eles facilita a remoção de um deles. A primeira alternativa aplica a tendência geral sem considerar a exceção. A terceira ignora que a energia depende do ambiente eletrônico, não só do subnível. A quarta erra o fato: o O é menor que o N.",
    },
    {
      id: "estrutura-atomica-q6",
      kind: "num",
      nivel: 3,
      prompt:
        "Use as regras de Slater para estimar Z_ef sobre um elétron 2p do oxigênio (Z = 8, 1s² 2s² 2p⁴). Mesmo grupo (2s, 2p): 0,35; camada 1s: 0,85.",
      answer: 4.55,
      tolerance: 0.02,
      explanation:
        "Outros elétrons da camada 2: 5 (não se conta o próprio elétron) × 0,35 = 1,75. Elétrons 1s: 2 × 0,85 = 1,70. S = 3,45 e Z_ef = 8 − 3,45 = 4,55. Erros comuns: contar 6 elétrons na camada 2 (incluindo o próprio), o que dá 4,20, ou usar 1,00 para os 1s (dá 4,25).",
    },
    {
      id: "estrutura-atomica-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "O²⁻, F⁻, Na⁺ e Mg²⁺ têm 10 elétrons cada. Qual é a ordem do maior para o menor raio?",
      options: [
        "Na⁺ > Mg²⁺ > O²⁻ > F⁻",
        "Mg²⁺ > Na⁺ > F⁻ > O²⁻",
        "O²⁻ > F⁻ > Na⁺ > Mg²⁺",
        "Os quatro têm o mesmo raio, porque têm o mesmo número de elétrons",
      ],
      correct: 2,
      explanation:
        "A nuvem é a mesma, 1s² 2s² 2p⁶, mas o núcleo muda: de Z = 8 a Z = 12 ele puxa cada vez mais, e o íon encolhe. Pôr Na⁺ e Mg²⁺ na frente é pensar nos átomos neutros, que têm a camada n = 3; os íons já a perderam.",
    },
    {
      id: "estrutura-atomica-q9",
      kind: "num",
      nivel: 4,
      prompt: "Uma amostra de hidrogênio no estado fundamental absorve fótons de 12,75 eV. Ao voltar ao estado fundamental, por qualquer caminho, quantas linhas diferentes ela pode emitir? Use Eₙ = −13,6 eV / n².",
      answer: 6,
      unit: "linhas",
      tolerance: 0.001,
      explanation:
        "A energia final é −13,6 + 12,75 = −0,85 eV = −13,6/16, ou seja, n = 4. Do nível 4 para baixo há 4·3/2 = 6 pares de níveis: 4→3, 4→2, 4→1, 3→2, 3→1 e 2→1. Contar só 4→1 supõe que todo átomo volta num salto só.",
    },
    {
      id: "estrutura-atomica-q10",
      kind: "mcq",
      nivel: 4,
      prompt: "As quatro primeiras energias de ionização de um elemento são 578, 1817, 2745 e 11 577 kJ/mol. Em que grupo da tabela ele está?",
      options: [
        "Grupo 1, porque a primeira energia é a menor",
        "Grupo 14, porque foram dados quatro valores",
        "Grupo 4, porque o 4º elétron é o mais difícil de tirar",
        "Grupo 13, porque o salto vem depois do 3º elétron",
      ],
      correct: 3,
      explanation:
        "A energia sobe sempre, mas entre a 3ª e a 4ª ela é multiplicada por mais de 4: o 4º elétron já sai de uma camada interna. São 3 elétrons de valência, ns² np¹, grupo 13 (é o alumínio). A primeira ser a menor vale para qualquer elemento.",
    },
    {
      id: "estrutura-atomica-q11",
      kind: "num",
      nivel: 4,
      prompt: "Pelas regras de Slater, qual é o Z_ef sobre o elétron 4s do potássio (Z = 19, 1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹)?",
      answer: 2.2,
      tolerance: 0.01,
      explanation:
        "Camada n − 1 (3s e 3p): 8 × 0,85 = 6,80. Camadas mais internas: 10 × 1,00 = 10. S = 16,8 e Z_ef = 19 − 16,8 = 2,2. O elétron sente pouco mais de 2 prótons dos 19, e por isso o potássio o perde tão fácil. Usar 0,35 para o 3s e o 3p dá Z_ef = 6,2 e erra a camada.",
    },
    {
      id: "estrutura-atomica-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "No potássio, o último elétron vai para o 4s, e não para o 3d. No ferro, os primeiros elétrons a sair são os 4s, e não os 3d. Como as duas coisas podem ser verdade?",
      options: [
        "A ordem das energias depende da carga do núcleo e de quem já está no 3d: com o 3d ocupado, o 4s fica mais alto",
        "A regra de Madelung vale para tirar elétrons, e não para colocar",
        "O ferro é exceção ao Aufbau, como o cromo e o cobre",
        "O 4s sempre tem energia maior que o 3d, e o potássio é que é a exceção",
      ],
      correct: 0,
      explanation:
        "No K e no Ca o 3d está vazio e o 4s, mais penetrante, fica abaixo. Do Sc em diante, a carga maior puxa o 3d para perto do núcleo, e o 4s, que é o mais externo, passa a ser o mais fácil de tirar: Fe²⁺ = [Ar] 3d⁶. O ferro segue o Aufbau; o que muda é que a ordem de encher não é a ordem de esvaziar.",
    },
    {
      id: "estrutura-atomica-q13",
      kind: "num",
      nivel: 5,
      prompt: "Estime a primeira energia de ionização do hélio. Cada elétron tem energia −13,6·Z_ef²/n² eV; no He, a blindagem de um 1s sobre o outro é 0,30 (Slater). Compare a energia total do He com a do He⁺.",
      answer: 24.21,
      unit: "eV",
      tolerance: 0.01,
      explanation:
        "He: Z_ef = 2 − 0,30 = 1,70, energia total 2 × (−13,6 × 1,70²) = −78,6 eV. He⁺: um elétron só, sem blindagem, −13,6 × 2² = −54,4 eV. A diferença é 24,2 eV; o valor medido é 24,6 eV. Usar só −13,6 × 1,70² = −39,3 eV esquece que o elétron que fica desce de energia quando o outro sai.",
    },
  ],
  problemIds: ["quimica-linha-hidrogenio", "quimica-configuracao-eletronica"],
};
