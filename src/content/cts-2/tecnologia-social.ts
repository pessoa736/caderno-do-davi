import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "tecnologia-social",
  title: "Tecnologia Social e seus Desafios",
  summary:
    "Para Dagnino, a tecnologia convencional não serve à inclusão social porque carrega os valores de quem a produziu; a tecnologia social exige outro substrato científico e tecnológico, e só ganha escala se disputar a agenda da política de C&T.",
  objectives: [
    "Comparar tecnologia convencional (TC) e tecnologia social (TS) pelos critérios de Dagnino, sem reduzir a TS a \"tecnologia barata\".",
    "Explicar por que, no argumento de Dagnino, a ciência e a tecnologia não são neutras, e diferenciar neutralidade de determinismo tecnológico.",
    "Explicar a fórmula AD = c.C + g.G + e.E + s.S e o que significa aumentar S ou aumentar s.",
    "Diferenciar conflitos abertos, encobertos e latentes na formação da agenda decisória.",
    "Analisar um caso concreto, como a cisterna de placas, com os conceitos de TS e de adequação sociotécnica.",
  ],
  hook: {
    question:
      "Uma cooperativa de costureiras compra as mesmas máquinas industriais de uma grande confecção e passa a se organizar por autogestão: sem patrão, decisões em assembleia. Para Dagnino, isso basta para ela ser um empreendimento de tecnologia social?",
    answer:
      "**Não.** Para Dagnino, o problema não é só a organização do trabalho (o *orgware*). É também o **substrato tecnológico** (hardware e software) e o próprio **substrato científico** que produziu aquelas máquinas. Elas foram projetadas para grande escala, cadência ditada pela máquina, tarefas segmentadas e controle hierárquico. Operá-las sem patrão tende a recriar a figura do chefe. Ele cita a URSS dos anos 1920, que importou tecnologia capitalista e acabou criando o burocrata no lugar do patrão. Daí a frase: não basta que o empreendimento seja de cooperados e adote a autogestão, \"é necessário que disponha de TS\".",
  },
  sections: [
    {
      title: "Por que pensar em tecnologia social?",
      body: `Dagnino parte de duas hipóteses:

1. A **tecnologia convencional (TC)**, a que as empresas privadas usam, é cada vez mais eficiente para maximizar o lucro privado, e é justamente isso que limita sua eficácia para a **inclusão social (IS)**.
2. As instituições públicas que produzem conhecimento (universidades, centros de pesquisa) ainda não estão capacitadas para desenvolver a tecnologia que viabilize a IS e torne autossustentáveis os **empreendimentos autogestionários**.

Daí a necessidade de \"sensibilizar\" essas instituições, e é esse o objetivo do texto.

> Tecnologia não se reduz à máquina. Os slides da disciplina, com Pacey, falam em três dimensões: a **organizacional** (gestão e políticas públicas), a **técnica** (conhecimentos) e a **cultural** (valores e ideias). Com Morin, falam de uma relação circular entre ciência, técnica, indústria e sociedade.`,
    },
    {
      title: "Como é a tecnologia convencional",
      body: `As características da TC no texto:

- **mais poupadora de mão de obra** do que seria conveniente, porque o lucro depende de reduzir o trabalho incorporado ao produto. O próprio indicador de produtividade, produção por mão de obra ocupada, é enviesado: \"enxugar\" pessoal aumenta a produtividade;
- **escalas ótimas sempre crescentes**: não existe fábrica de automóveis no estado da arte para 5 unidades por semana, e o pequeno produtor sempre fica em desvantagem;
- **ambientalmente insustentável**: o dano ambiental e o desemprego são \"externalidades\" que não entram na conta;
- **intensiva em insumos sintéticos** de grandes empresas, o que gera dependência;
- **cadência dada pela máquina** e **controles coercitivos**, que custam produtividade;
- **segmentada** (o produtor direto não controla o processo), **alienante** (não usa a criatividade do trabalhador) e **hierarquizada** (exige a figura do chefe);
- **orientada pelo mercado de alta renda** e **monopolizada** pelas grandes empresas dos países ricos, responsáveis por mais de 95 % do gasto mundial em pesquisa.`,
    },
    {
      title: "Como é, ou deveria ser, a tecnologia social",
      body: `Por contraste, a TS deve ser:

- **adaptada ao pequeno tamanho** físico e financeiro;
- **não discriminatória**, sem a separação patrão × empregado;
- **liberadora** do potencial e da criatividade do produtor direto;
- **orientada para o mercado interno de massa**;
- **capaz de viabilizar economicamente** os empreendimentos autogestionários e as pequenas empresas.

O último ponto é decisivo. Se o empreendimento autogestionário não for sustentável diante do grande capital, ele não vira alternativa real de inclusão.

Os slides da professora resumem a TS em quatro traços: **construção participativa**, no diálogo entre saber popular e conhecimento científico; **baixo custo e simplicidade**; **reaplicabilidade**, para ser adaptada por outras comunidades; e **centralidade da autonomia**, porque o objetivo é a emancipação e não o lucro.

> TS **não é \"tecnologia pobre para pobre\"**. Baixo custo é consequência, não definição. O que a define é para quem, por quem e com quais valores ela é concebida.`,
    },
    {
      title: "Neutralidade, determinismo e a universidade",
      body: `Por que a TC não serve? Porque **C&T não é neutra**: o desenvolvimento científico e tecnológico **reflete os padrões sociais, políticos, econômicos e ecológicos** da sociedade em que acontece. Ele é desbalanceado, só faz as perguntas que consegue resolver dentro dessa sociedade e tende a inibir a mudança social.

Duas visões que Dagnino critica:

- **Neutralidade:** C&T seria livre de valores. Na versão passiva, não favorece ninguém. Na versão ativa, que se aproxima do determinismo, molda a sociedade.
- **Determinismo tecnológico:** a técnica avançaria de modo inexorável, linear e \"darwinista\", e a última tecnologia seria sempre a melhor. É a base do discurso da \"tecnologia de ponta\".

A metáfora do texto: para quem acredita na neutralidade, a ciência é a **espada** do Capitão Gancho, que serve a quem a pegar, até ao Peter Pan. Para Dagnino, ela se parece mais com a **vassoura de bruxa**, que só voa com a sua bruxa e derruba quem tentar montá-la.

A universidade reforça a TC por três mecanismos: o mito da neutralidade, o **modelo ofertista-linear** (pesquisa básica → aplicada → desenvolvimento → bem-estar) e uma agenda de pesquisa formada \"por omissão\", guiada por prestígio e por publicação no exterior. A saída proposta é uma nova cultura institucional: **adequação sociotécnica**, extensão e incubadoras de cooperativas.`,
    },
    {
      title: "Como a TS vira política pública",
      body: `No capítulo de Dagnino e Bagattolli, base do resumo expandido, a questão vira política. A **agenda decisória (AD)** da Política de Ciência, Tecnologia e Inovação (PCT&I) é uma média ponderada das agendas de quatro atores:

$$ AD = c.C + g.G + e.E + s.S

Aqui C, G, E e S são as agendas da comunidade de pesquisa, do governo, das empresas e dos movimentos sociais, e as minúsculas são o **peso político** de cada um. Pela alocação prevista pelo MCT em 2007, o termo s.S, \"C&T para o desenvolvimento social\", ficava com só **2 %**.

Há duas estratégias complementares:

- **Aumentar S:** fortalecer a agenda da TS e convencer a comunidade de pesquisa de que a inclusão oferece problemas científicos legítimos. É a força **centrípeta**, que aproxima a PCT das demandas sociais.
- **Aumentar s:** dar mais peso político aos movimentos sociais, o que implica diminuir o peso das demais agendas. É a força **centrífuga**, que afasta a PCT da ideia de que só a empresa privada transforma conhecimento em bem-estar.

A agenda resulta de três tipos de **conflito**:

1. **Abertos:** entre atores com poder semelhante, e explícitos.
2. **Encobertos:** o ator mais fraco percebe o problema, mas não consegue colocá-lo na agenda.
3. **Latentes:** mecanismos ideológicos impedem até que o mais fraco formule o problema como problema.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "A cisterna de placas de cimento de 16 mil litros, que capta água da chuva do telhado, é construída ao lado da casa por pedreiros da própria comunidade, capacitados pelo programa. Ela virou política pública com o Programa Um Milhão de Cisternas (P1MC), da Articulação Semiárido Brasileiro (ASA), iniciado em 2003. Analise o caso com os conceitos de Dagnino.",
      steps: [
        "Escala: uma cisterna por família, em vez de um grande açude, muitas vezes em terra particular. A tecnologia é adaptada ao pequeno tamanho físico e financeiro.",
        "Quem produz: pedreiros e pedreiras da comunidade, formados pelo programa, em mutirão. O conhecimento não fica monopolizado e o produtor direto controla o processo, o oposto da TC segmentada.",
        "Para quem: famílias rurais do Semiárido, para água de beber, uma necessidade do \"mercado interno de massa\", não da alta renda.",
        "Reaplicabilidade: placas pré-moldadas e técnica simples, replicadas em larga escala por outras comunidades.",
        "Autonomia: as famílias passam de dependentes, do carro-pipa e da boa vontade do dono do açude, a gestoras da própria água.",
        "Política pública: o caso mostra s.S crescendo. Um movimento social (a ASA) construiu a agenda e conseguiu transformá-la em programa de governo.",
      ],
      answer:
        "A cisterna de placas é um caso típico de TS: pequena escala, construção participativa, reaplicável e voltada à autonomia. Também ilustra o caminho de Dagnino e Bagattolli, uma agenda de movimento social que ganha peso e vira política pública.",
    },
    {
      statement:
        "Uma comunidade ribeirinha convive há décadas com água contaminada. Ninguém ali vê isso como \"problema\", porque \"sempre foi assim\" e \"é coisa de Deus\". Nenhuma demanda chega à prefeitura nem ao conselho municipal. Que tipo de conflito é esse e qual estratégia faria sentido?",
      steps: [
        "Não é conflito aberto: não há duas agendas explícitas disputando recursos.",
        "Não é encoberto: no encoberto, o grupo percebe o problema e não consegue levá-lo à agenda. Aqui ele nem é percebido.",
        "É **latente**: mecanismos ideológicos (naturalização, fatalismo) impedem que a situação seja formulada como problema pelo próprio grupo afetado.",
        "Identificar um conflito latente exige análise do contexto e das relações de poder. Não dá para vê-lo só olhando a agenda oficial.",
        "Estratégia: antes de disputar recursos (aumentar s), é preciso que o problema seja nomeado. Entram aqui educação, extensão universitária e diálogo entre saber popular e científico, e depois a construção da agenda (S) e do peso político (s).",
      ],
      answer:
        "Conflito latente. O primeiro passo é tornar o problema formulável pelo próprio grupo; só depois faz sentido disputar a agenda decisória.",
    },
  ],
  mindmap: {
    label: "Tecnologia social",
    note: "Dagnino: TC não serve à inclusão; TS exige outro substrato e outra agenda.",
    children: [
      {
        label: "TC × TS",
        note: "Duas tecnologias com valores diferentes.",
        children: [
          { label: "TC: lucro e escala", note: "Segmentada, hierárquica, poupa mão de obra." },
          { label: "TS: inclusão", note: "Pequena escala, autogestão, mercado de massa." },
          { label: "Não é \"tecnologia pobre\"", note: "Baixo custo é efeito, não definição." },
        ],
      },
      {
        label: "C&T não é neutra",
        note: "Reflete os padrões da sociedade que a produz.",
        children: [
          { label: "Espada × vassoura", note: "A ciência só voa com a \"sua\" bruxa." },
          { label: "Determinismo", note: "Mito da técnica linear e inexorável." },
          { label: "Modelo ofertista-linear", note: "Universidade só oferta; a agenda é por omissão." },
        ],
      },
      {
        label: "TS como política",
        note: "Dagnino e Bagattolli.",
        children: [
          { label: "AD = cC+gG+eE+sS", note: "Agenda = média ponderada de 4 atores." },
          { label: "Aumentar S e s", note: "Forças centrípeta e centrífuga." },
          { label: "Conflitos", note: "Aberto, encoberto e latente." },
        ],
      },
      { label: "Adequação sociotécnica", note: "Reprojetar a TC com novos valores." },
    ],
  },
  commonMistakes: [
    "Definir TS como \"tecnologia barata\" ou \"para pobre\". O texto a define pelos valores, pela escala, pela autogestão e pelo controle do produtor direto.",
    "Achar que basta mudar a gestão para autogestão. Dagnino insiste que o substrato tecnológico e o científico também precisam mudar.",
    "Confundir neutralidade com determinismo. A neutralidade diz que C&T não carrega valores; o determinismo diz que a técnica avança sozinha e molda a sociedade.",
    "Inverter S e s. S é a agenda (o conteúdo, os argumentos) e s é o peso político de quem a defende.",
    "Confundir encoberto com latente. No encoberto o grupo vê o problema e não consegue pautá-lo; no latente, nem chega a formulá-lo.",
  ],
  curiosities: [
    "As 20 empresas que mais gastam em pesquisa no mundo gastam mais que França e Grã-Bretanha juntas. Dagnino usa o dado para mostrar quão monopolizada é a produção de C&T, e quão estranha é a ideia de que ela é neutra.",
    "O texto de Dagnino foi publicado originalmente em 2004, no livro \"Tecnologia social: uma estratégia para o desenvolvimento\", e republicado depois em coletâneas de 2010 e 2014.",
    "O Programa Um Milhão de Cisternas começou em julho de 2003, criado pela ASA a partir de uma proposta de 1999. Cada cisterna de placas guarda 16 mil litros, o suficiente para uma família de até 5 pessoas atravessar uma estiagem de até 8 meses.",
    "Os slides da disciplina citam projetos locais como exemplo: o biodigestor como solução socioambiental e a automação de irrigação inteligente do NEI/UFRN.",
  ],
  applications: [
    {
      title: "Projetar como engenheiro de TS",
      text: "Antes de \"aplicar a melhor tecnologia\", pergunte quem vai operar, manter e consertar, com que recursos e com que conhecimento. Uma bomba solar que só o técnico da capital sabe consertar recria a dependência que a TS quer evitar. A adequação sociotécnica pede projetar junto com quem vai usar, em escala e com materiais que a comunidade controla.",
    },
    {
      title: "Ler uma política de C&T",
      text: "Olhar quanto do orçamento vai para cada linha (empresa, áreas estratégicas, consolidação do sistema, desenvolvimento social) é ler a fórmula AD na prática. Os 2 % de s.S em 2007 são um diagnóstico que cada edital pode atualizar: quem decide, com que critério e quem nem chegou à mesa.",
    },
  ],
  quiz: [
    {
      id: "tecnologia-social-q1",
      kind: "mcq",
      prompt: "Para Dagnino, por que a tecnologia convencional (TC) não é adequada à inclusão social?",
      options: [
        "Porque é cara demais para os pobres.",
        "Porque foi desenvolvida para maximizar o lucro privado e carrega características (escala crescente, segmentação, hierarquia, poupança de mão de obra) que limitam sua eficácia para a IS.",
        "Porque é tecnologia estrangeira.",
        "Porque é ultrapassada e precisa ser substituída por tecnologia de ponta.",
      ],
      correct: 1,
      explanation:
        "O argumento é sobre valores e características embutidos na TC, não sobre preço nem origem. \"Cara demais\" reduz TS a preço. \"Estrangeira\" troca o critério de valores por nacionalidade. A última opção é justamente o discurso determinista da \"tecnologia de ponta\" que Dagnino critica.",
    },
    {
      id: "tecnologia-social-q2",
      kind: "mcq",
      prompt:
        "Uma cooperativa adota autogestão, mas mantém as mesmas máquinas e o mesmo processo de uma fábrica convencional. Segundo Dagnino:",
      options: [
        "Já é um empreendimento de TS, porque a gestão é coletiva.",
        "Não basta: além da organização do trabalho (orgware), o substrato tecnológico e o científico também precisam ser transformados.",
        "Só será TS se o produto for vendido a baixo preço.",
        "Só será TS se o Estado financiar a cooperativa.",
      ],
      correct: 1,
      explanation:
        "É o ponto em que Dagnino diz se diferenciar da literatura de economia solidária: o problema não é só o orgware, mas o hardware, o software e a ciência que os produziu. As outras opções trocam o critério de valores e controle do produtor por gestão, preço ou fonte de financiamento.",
    },
    {
      id: "tecnologia-social-q3",
      kind: "mcq",
      prompt: "A metáfora da \"vassoura de bruxa\" serve, no texto, para mostrar que:",
      options: [
        "a ciência é perigosa e deve ser controlada.",
        "a ciência é neutra e serve a quem a manejar, como uma espada.",
        "a C&T não é neutra: produzida sob certos valores, ela funciona para quem a concebeu e \"derruba\" quem tenta usá-la para outros fins.",
        "só especialistas devem usar tecnologia.",
      ],
      correct: 2,
      explanation:
        "A espada é a imagem da neutralidade, que Dagnino rejeita. A vassoura só voa com a sua bruxa. O exemplo histórico é a tecnologia capitalista importada pela URSS, que recriou a figura do gerente e do burocrata. As outras opções leem a metáfora como alerta moral ou como elitismo técnico, que não é o argumento.",
    },
    {
      id: "tecnologia-social-q4",
      kind: "mcq",
      prompt: "O \"modelo ofertista-linear\" atribuído à universidade consiste em:",
      options: [
        "pesquisa básica → aplicada → desenvolvimento tecnológico → desenvolvimento econômico e social, com a universidade responsável só por ofertar conhecimento.",
        "a universidade pesquisar só o que a sociedade demanda.",
        "um modelo em que empresas definem a agenda de pesquisa.",
        "a extensão universitária como atividade principal.",
      ],
      correct: 0,
      explanation:
        "Nessa cadeia linear, tudo depende da pesquisa básica de excelência, e se a sociedade não usa o conhecimento \"o problema é da sociedade\". A segunda opção descreve o contrário, que é o que Dagnino propõe. A terceira confunde com a visão empresarial. A quarta é parte da saída, não o diagnóstico.",
    },
    {
      id: "tecnologia-social-q5",
      kind: "mcq",
      prompt: "Na fórmula AD = c.C + g.G + e.E + s.S, \"aumentar s\" significa:",
      options: [
        "aumentar o número de tecnologias sociais existentes.",
        "aumentar o peso político dos movimentos sociais no processo decisório da PCT&I, o que implica reduzir o peso das demais agendas.",
        "melhorar os argumentos científicos em favor da TS.",
        "aumentar o orçamento total de C&T.",
      ],
      correct: 1,
      explanation:
        "As minúsculas são pesos políticos e as maiúsculas, agendas. Melhorar os argumentos é aumentar S (força centrípeta). Aumentar s é a força centrífuga, que redistribui poder. Aumentar o orçamento total não muda os pesos relativos, e os 2 % continuariam 2 %.",
    },
    {
      id: "tecnologia-social-q6",
      kind: "mcq",
      prompt:
        "Agricultores sabem que um agrotóxico os adoece, reclamam entre si, mas não conseguem pautar o tema no conselho que decide os financiamentos de pesquisa. É um conflito:",
      options: ["aberto", "encoberto", "latente", "inexistente, porque não chegou à agenda"],
      correct: 1,
      explanation:
        "O grupo percebe o problema, mas é fraco demais para incluí-lo na agenda decisória: isso é o conflito encoberto. Seria aberto se a disputa fosse explícita entre atores de poder semelhante. Seria latente se o problema nem fosse percebido como problema. \"Inexistente\" é exatamente o engano que a categoria quer evitar.",
    },
    {
      id: "tecnologia-social-q7",
      kind: "mcq",
      prompt: "Qual destas NÃO é uma característica de TS segundo os slides e o texto?",
      options: [
        "Construção participativa, unindo saber popular e científico.",
        "Reaplicabilidade em outras comunidades.",
        "Escala ótima de produção sempre crescente.",
        "Centralidade da autonomia e da emancipação social.",
      ],
      correct: 2,
      explanation:
        "Escala ótima crescente é uma característica da TC: ela coloca o pequeno produtor sempre em desvantagem. As outras três estão literalmente na síntese dos slides.",
    },
    {
      id: "tecnologia-social-q8",
      kind: "mcq",
      prompt:
        "Para Dagnino e Bagattolli, deslocar a PCT&I em direção à TS exige:",
      options: [
        "só convencer a comunidade de pesquisa (força centrípeta).",
        "só aumentar o poder dos movimentos sociais (força centrífuga).",
        "as duas forças acionadas simultaneamente, ainda que em intensidades diferentes.",
        "esperar que o desenvolvimento tecnológico resolva naturalmente a exclusão.",
      ],
      correct: 2,
      explanation:
        "As considerações finais falam em duas forças complementares. A centrípeta nucleia o segmento da comunidade de pesquisa já simpático à TS. A centrífuga enfraquece o \"alto clero da ciência dura\" e libera recursos. Escolher só uma é ler metade da conclusão. A última opção é o determinismo que o texto rejeita.",
    },
  ],
  problemIds: [],
};
