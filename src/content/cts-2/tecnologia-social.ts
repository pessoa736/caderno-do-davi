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
  antes: [
    { tema: "Autogestão", lembrete: "Os próprios trabalhadores decidem e dividem o resultado, sem patrão." },
    { tema: "Externalidade", lembrete: "Custo que uma empresa gera e não paga, como a poluição de um rio que sobra para a cidade." },
    { tema: "Produtividade", lembrete: "Quanto se produz por trabalhador. Sobe também quando se demite." },
    { tema: "Escala", lembrete: "Produzir muito barateia cada unidade. Escala ótima é o tamanho em que o custo é o menor." },
  ],
  hook: {
    question:
      "Uma cooperativa de costureiras compra as mesmas máquinas industriais de uma grande confecção e passa a se organizar por autogestão: sem patrão, decisões em assembleia. Para Dagnino, isso basta para ela ser um empreendimento de tecnologia social?",
    answer:
      "**Não.** Para Dagnino, o problema não é só a organização do trabalho (o *orgware*). É também o **substrato tecnológico**, hardware e software, e o **substrato científico** por trás daquelas máquinas. Elas foram projetadas para grande escala, cadência ditada pela máquina, tarefas segmentadas e controle hierárquico. Operá-las sem patrão tende a recriar a figura do chefe. Ele cita a URSS dos anos 1920, que importou tecnologia capitalista e acabou criando o burocrata no lugar do patrão. Daí a frase: não basta que o empreendimento seja de cooperados e adote a autogestão, \"é necessário que disponha de TS\".",
  },
  sections: [
    {
      title: "Por que pensar em tecnologia social?",
      body: `Dagnino parte de duas hipóteses:

1. A **tecnologia convencional (TC)**, a que as empresas privadas usam, é cada vez mais eficiente para maximizar o lucro privado, e é justamente isso que limita sua eficácia para a **inclusão social (IS)**.
2. As instituições públicas que produzem conhecimento (universidades, centros de pesquisa) ainda não estão capacitadas para desenvolver a tecnologia que viabilize a IS e torne autossustentáveis os **empreendimentos autogestionários**.

Daí a necessidade de \"sensibilizar\" essas instituições, e é esse o objetivo do texto.

> Tecnologia não se reduz à máquina. Arnold Pacey, em *The Culture of Technology* (1983), descreve a prática tecnológica em três aspectos: o **organizacional** (gestão, mercado, políticas públicas), o **técnico** (conhecimentos, ferramentas) e o **cultural** (valores e ideias). Olhar só o aspecto técnico é o que faz a tecnologia parecer neutra.`,
    },
    {
      title: "Como é a tecnologia convencional",
      body: `As características da TC no texto:

- **poupa mão de obra além da conta**, porque o lucro depende de reduzir o trabalho incorporado ao produto. O próprio indicador de produtividade, produção por mão de obra ocupada, é enviesado: \"enxugar\" pessoal aumenta a produtividade;
- **escalas ótimas sempre crescentes**: não existe fábrica de automóveis no estado da arte para 5 unidades por semana, e o pequeno produtor sempre fica em desvantagem;
- **ambientalmente insustentável**: o dano ambiental e o desemprego são \"externalidades\" que não entram na conta;
- **intensiva em insumos sintéticos** de grandes empresas, o que gera dependência;
- **cadência dada pela máquina** e **controles coercitivos**, que custam produtividade;
- **segmentada** (o produtor direto não controla o processo), **alienante** (não usa a criatividade do trabalhador) e **hierarquizada** (exige a figura do chefe);
- **orientada pelo mercado de alta renda** e **monopolizada** pelas grandes empresas dos países ricos, responsáveis por mais de 95 % do gasto mundial em pesquisa.`,
      pausa: { pergunta: "Uma fábrica demite metade do pessoal e mantém a produção. O que acontece com a produtividade, e o que Dagnino critica nisso?", resposta: "Ela dobra. A crítica é que o indicador trata como ganho o que, para a sociedade, é desemprego: o custo saiu da conta da empresa e foi para fora." },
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

Dagnino lista como a TS é, ou deveria ser: **adaptada a pequeno tamanho**; **liberadora do potencial e da criatividade do produtor direto**; **não discriminatória** entre patrão e empregado; **capaz de viabilizar economicamente** os empreendimentos autogestionários e as pequenas empresas; e **orientada para o mercado interno de massa**. Cada traço é o avesso de um traço da TC.

> TS **não é \"tecnologia pobre para pobre\"**. Baixo custo é consequência, não definição. O que a define é para quem, por quem e com quais valores ela é concebida.`,
    },
    {
      title: "Neutralidade, determinismo e a universidade",
      body: `Por que a TC não serve? Porque **C&T não é neutra**: o desenvolvimento científico e tecnológico **carrega as marcas da sociedade que o produz**: os padrões sociais, políticos, econômicos e ecológicos dela. Ele é desbalanceado, só faz as perguntas que consegue resolver dentro dessa sociedade e tende a inibir a mudança social.

Duas visões que Dagnino critica:

- **Neutralidade:** C&T seria livre de valores. Na versão passiva, não favorece ninguém. Na versão ativa, que se aproxima do determinismo, molda a sociedade: é a frase de que o capitalismo veio da máquina a vapor, como o feudalismo teria vindo do estribo e do arado.
- **Determinismo tecnológico:** a técnica avançaria de modo inexorável, linear e \"darwinista\", e a última tecnologia seria sempre a melhor. É a base do discurso da \"tecnologia de ponta\".

A posição de Dagnino é a da **construção social** da C&T (Hughes, Bijker, Feenberg): é o contexto social, econômico e político que determina o tipo de conhecimento gerado. Na universidade, porém, a maioria dos professores, de direita ou de esquerda, vê a ciência como neutra e intrinsecamente positiva.

A metáfora do texto: para quem acredita na neutralidade, a ciência é a **espada** do Capitão Gancho, que serve a quem a pegar, até ao Peter Pan. Para Dagnino, ela se parece mais com a **vassoura de bruxa**, que só voa com a sua bruxa e derruba quem tentar montá-la.

A universidade reforça a TC por três mecanismos: o mito da neutralidade, o **modelo ofertista-linear** (pesquisa básica → aplicada → desenvolvimento → bem-estar) e uma agenda de pesquisa formada \"por omissão\", guiada por prestígio e por publicação no exterior. A saída proposta é uma nova cultura institucional: **adequação sociotécnica**, extensão e incubadoras de cooperativas.`,
      pausa: { pergunta: "Se a tecnologia não é neutra, basta trocar o dono da máquina?", resposta: "Para Dagnino, não. A máquina foi feita para um jeito de produzir, com chefe, ritmo imposto e tarefa repartida, e leva isso junto. É preciso refazer a tecnologia, e não só a propriedade dela." },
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
3. **Latentes:** mecanismos ideológicos impedem até que o mais fraco formule o problema como problema.

Por trás das agendas está o **modelo cognitivo** da política: o jeito como o ator dominante descreve, explica e prescreve. Na PCT latino-americana, esse ator é a comunidade de pesquisa, e o modelo dela (neutralidade, determinismo, \"excelência\") virou o da política inteira. Por isso os autores dizem que não basta defender melhor a agenda da TS: é preciso diminuir o peso dos outros atores e **mudar o próprio modelo cognitivo**, que define tanto as agendas quanto os pesos.`,
      pausa: { pergunta: "Na conta da agenda decisória, o que muda quando só o peso s cresce?", resposta: "Os movimentos sociais passam a contar mais na decisão, com a mesma agenda de antes. Como os pesos dividem um todo, o dos outros atores diminui." },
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
      porque: { pergunta: "Por que um grande açude não faria o mesmo papel da cisterna?", resposta: "Porque mudaria quem controla a água. Muitos açudes ficam em terra particular, e a família continuaria dependendo de alguém. A cisterna é da casa, feita e cuidada por quem usa: a escolha técnica mudou a relação de poder." },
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
      porque: { pergunta: "Por que não adianta começar pedindo mais verba?", resposta: "Porque ninguém ali chama a água de problema, e sem problema não há demanda para receber verba. No conflito latente, o primeiro passo é a própria comunidade dar nome ao que vive; a disputa por recursos vem depois." },
    },
  ],
  simulation: {
    id: "agenda-decisoria",
    prompt:
      "A agenda decisória da PCT como média ponderada de quatro agendas, começando com os 2 % de Dagnino e Bagattolli. **Preveja** o que acontece com a fatia da C&T social se o orçamento dobrar; depois acione a força centrípeta, a centrífuga e as duas juntas, e compare.",
  },
  moreSimulations: [
    {
      id: "escala-otima",
      prompt:
        "Quatro gerações de uma tecnologia, cada uma mais cara de instalar e mais barata por unidade. **Preveja** qual geração sai mais barata para uma cooperativa que produz 5 unidades por semana; depois leve o volume até o da grande empresa e veja a resposta mudar.",
    },
  ],
  historia: {
    marcos: [
      { quando: "1965–1966", titulo: "Schumacher critica a ajuda em grande escala", texto: "No jornal *The Observer*, o economista E. F. Schumacher aponta o problema de transferir tecnologia de grande porte para países sem recursos para absorvê-la. No ano seguinte ele funda um grupo para desenvolver tecnologia *intermediária*, a organização que hoje se chama Practical Action." },
      { quando: "1973", titulo: "O pequeno é bonito", texto: "Schumacher publica *Small is beautiful* e leva a ideia de tecnologia apropriada ao grande público: pequena, barata, que use gente em vez de dispensá-la e que caiba no lugar. Ele creditava parte dessas ideias a Gandhi." },
      { quando: "1983", titulo: "Técnica é mais que máquina", texto: "Em *The culture of technology*, Arnold Pacey descreve a prática tecnológica com três lados: o técnico, o organizacional e o cultural. Olhar só para o primeiro faz a tecnologia parecer neutra. Os outros dois mostram de quem ela é." },
      { quando: "1999–2003", titulo: "Um milhão de cisternas", texto: "A Articulação Semiárido propõe em 1999, e começa em julho de 2003, um programa de cisternas para o sertão. Cada uma guarda 16 mil litros de chuva, o bastante para uma família de cinco pessoas atravessar até oito meses de seca. Quem constrói são pedreiros da própria comunidade, capacitados pelo programa." },
      { quando: "2004", titulo: "Dagnino e os desafios", texto: "Renato Dagnino publica *A tecnologia social e seus desafios*. Para ele, não basta que a tecnologia seja pequena e barata. Ela precisa tornar viável o empreendimento sem patrão, e as universidades, do jeito que são, não sabem fazer isso." },
      { quando: "2007–2010", titulo: "Quanto vale na conta", texto: "Na distribuição de recursos prevista pelo ministério em 2007, a parte de ciência e tecnologia para o desenvolvimento social fica com cerca de 2 %. Dagnino e Carolina Bagattolli tratam disso no capítulo publicado em 2010: para virar política pública, a tecnologia social precisa disputar a agenda." },
    ],
    alegorias: [
      { titulo: "Roupa de loja e roupa sob medida", texto: "A tecnologia convencional é uma roupa feita para um corpo só, o da grande empresa. Quem tem outro corpo recebe a mesma peça com a barra feita. A tecnologia social tira as medidas de quem vai vestir e costura junto com ele.", ondeFalha: "a costureira faz a roupa e entrega. Na tecnologia social, quem usa também desenha, produz e decide; se só recebe pronto, mesmo que sirva bem, voltou a ser cliente." },
      { titulo: "A receita do restaurante", texto: "Uma receita feita para um fogão industrial, com dez ajudantes, não dá certo na cozinha de casa cortando as quantidades por vinte. Muda o forno, muda o tempo, muda quem lava a louça. É a adequação sociotécnica: refazer a receita, e não encolhê-la.", ondeFalha: "na cozinha o objetivo é o mesmo prato. Dagnino diz que o objetivo também muda: uma técnica pensada para dar lucro e dispensar gente carrega isso no desenho, e trocar o tamanho não troca o propósito." },
    ],
  },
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
    "Juntas, as 20 empresas que mais investem em pesquisa no mundo gastam mais do que França e Grã-Bretanha. Dagnino usa o dado para mostrar quão monopolizada é a produção de C&T, e quão estranha é a ideia de que ela é neutra.",
    "O texto de Dagnino foi publicado originalmente em 2004, no livro \"Tecnologia social: uma estratégia para o desenvolvimento\", e republicado depois em coletâneas de 2010 e 2014.",
    "O Programa Um Milhão de Cisternas começou em julho de 2003, criado pela ASA a partir de uma proposta de 1999. Cada cisterna de placas guarda 16 mil litros, o suficiente para uma família de até 5 pessoas atravessar uma estiagem de até 8 meses.",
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
      nivel: 1,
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
      id: "tecnologia-social-q7",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual destas NÃO é uma característica de TS segundo Dagnino?",
      options: [
        "Adaptada a pequeno tamanho.",
        "Liberadora da criatividade do produtor direto.",
        "Orientada para o mercado interno de massa.",
        "Escala ótima de produção sempre crescente.",
      ],
      correct: 3,
      explanation:
        "Escala ótima crescente é uma característica da TC: ela coloca o pequeno produtor sempre em desvantagem. As outras três estão na lista de Dagnino sobre como a TS é, ou deveria ser.",
    },
    {
      id: "tecnologia-social-q9",
      kind: "mcq",
      nivel: 1,
      prompt: "Na fórmula AD = c.C + g.G + e.E + s.S, o que representam as letras maiúsculas C, G, E e S?",
      options: [
        "O peso político de cada um desses quatro atores.",
        "As agendas da comunidade de pesquisa, do governo, das empresas e dos movimentos sociais.",
        "Os custos de cada linha do orçamento de C&T.",
        "Quatro setores da economia: comércio, governo, exportação e serviços.",
      ],
      correct: 1,
      explanation:
        "As maiúsculas são as agendas (o que cada ator quer pôr na política) e as minúsculas são os pesos relativos, o poder político de cada um. Inverter as duas é o erro mais comum, e é ele que confunde \"aumentar S\" com \"aumentar s\".",
    },
    {
      id: "tecnologia-social-q3",
      kind: "mcq",
      nivel: 2,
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
      nivel: 2,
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
      id: "tecnologia-social-q10",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que Dagnino diz que o indicador usual de produtividade, produção por mão de obra ocupada, não é neutro?",
      options: [
        "Porque ele ignora o preço das máquinas importadas.",
        "Porque ele é calculado em dólar, e não em reais.",
        "Porque ele mede só a produção agrícola.",
        "Porque uma empresa que \"enxuga\" pessoal parece mais produtiva, mesmo que só tenha passado a tarefa de dois para um trabalhador.",
      ],
      correct: 3,
      explanation:
        "Diminuir o denominador aumenta a \"produtividade\". Medido em dinheiro, o viés piora: trocar trabalhadores antigos por mais baratos também conta como ganho. Daí a conclusão de que os indicadores para avaliar tecnologias autogestionárias terão de ser outros.",
    },
    {
      id: "tecnologia-social-q13",
      kind: "mcq",
      nivel: 2,
      prompt: "Dagnino diz que a agenda de pesquisa da universidade é formada \"por omissão\". O que isso significa?",
      options: [
        "Que o governo decide toda a agenda e a universidade só executa.",
        "Que a universidade omite os resultados das pesquisas à sociedade.",
        "Que não há uma agenda programada: o resultado é um conjunto amorfo de projetos, decidido por prestígio, que acaba sempre aderente à TC.",
        "Que a universidade se recusa a fazer pesquisa aplicada.",
      ],
      correct: 2,
      explanation:
        "Sem planejamento, o que vale é o faro, o prestígio e o poder de quem lidera, e a publicação no exterior. A soma dos projetos vira a política \"por default\". É por isso que Dagnino acha possível introduzir ali \"uma cunha de racionalidade\" a favor da TS.",
    },
    {
      id: "tecnologia-social-q2",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Uma cooperativa adota autogestão, mas mantém as mesmas máquinas e o mesmo processo de uma fábrica convencional. Segundo Dagnino:",
      options: [
        "Não basta: além da organização do trabalho (orgware), o substrato tecnológico e o científico também precisam ser transformados.",
        "Já é um empreendimento de TS, porque a gestão é coletiva.",
        "Só será TS se o produto for vendido a baixo preço.",
        "Só será TS se o Estado financiar a cooperativa.",
      ],
      correct: 0,
      explanation:
        "É o ponto em que Dagnino diz se diferenciar da literatura de economia solidária: o problema não é só o orgware, mas o hardware, o software e a ciência que os produziu. As outras opções trocam o critério de valores e controle do produtor por gestão, preço ou fonte de financiamento.",
    },
    {
      id: "tecnologia-social-q5",
      kind: "mcq",
      nivel: 3,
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
      nivel: 3,
      prompt:
        "Agricultores sabem que um agrotóxico os adoece, reclamam entre si, mas não conseguem pautar o tema no conselho que decide os financiamentos de pesquisa. É um conflito:",
      options: ["aberto", "inexistente, porque não chegou à agenda", "latente", "encoberto"],
      correct: 3,
      explanation:
        "O grupo percebe o problema, mas é fraco demais para incluí-lo na agenda decisória: isso é o conflito encoberto. Seria aberto se a disputa fosse explícita entre atores de poder semelhante. Seria latente se o problema nem fosse percebido como problema. \"Inexistente\" é exatamente o engano que a categoria quer evitar.",
    },
    {
      id: "tecnologia-social-q11",
      kind: "mcq",
      nivel: 3,
      prompt:
        "\"O capitalismo surgiu por causa da máquina a vapor, assim como o feudalismo foi viabilizado pelo estribo e pelo arado.\" Para Dagnino, essa frase exemplifica:",
      options: [
        "a neutralidade na versão ativa, que se aproxima do determinismo tecnológico: a técnica determina a forma da sociedade.",
        "a neutralidade na versão passiva: a técnica não favorece ninguém.",
        "a adequação sociotécnica.",
        "a construção social da tecnologia, de Bijker e Feenberg.",
      ],
      correct: 0,
      explanation:
        "Na versão ativa, a C&T, vista como livre de valores, determinaria a dinâmica social: a sucessão dos modos de produção viria do desenvolvimento das forças produtivas. A versão passiva diz o oposto, que a técnica não muda nada. A construção social, que Dagnino aceita, é a tese contrária: é a sociedade que molda a C&T.",
    },
    {
      id: "tecnologia-social-q8",
      kind: "mcq",
      nivel: 4,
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
    {
      id: "tecnologia-social-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "Por que, segundo Dagnino, a tecnologia capitalista importada pela URSS nos anos 1920 acabou criando a figura do burocrata?",
      options: [
        "Porque, segmentada e hierarquizada, ela exigia alguém que controlasse o processo inteiro; sem patrão, surgiu um sucedâneo do gerente, que reproduziu a diferenciação social.",
        "Porque os engenheiros soviéticos não sabiam operar as máquinas.",
        "Porque a tecnologia era neutra e serviu igualmente bem ao socialismo.",
        "Porque o Estado proibiu a importação de mais máquinas.",
      ],
      correct: 0,
      explanation:
        "É a vassoura de bruxa na história: a tecnologia trazia embutida a necessidade de um chefe. Autores marxistas críticos do socialismo real leem a degeneração burocrática do Estado soviético como efeito disso. A terceira opção é a tese da neutralidade, que o exemplo serve para derrubar.",
    },
    {
      id: "tecnologia-social-q14",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Uma prefeitura compra, para uma cooperativa de catadores, prensas de altíssima capacidade que só a assistência técnica do fabricante sabe consertar, e cria um conselho em que os catadores votam como usá-las. Pela análise de Dagnino:",
      options: [
        "É TS, porque o dinheiro é público.",
        "É TS, porque as decisões são coletivas.",
        "Mudou o orgware, mas o substrato tecnológico continua de TC: escala crescente, dependência de quem conserta, controle fora do produtor direto. Falta adequação sociotécnica.",
        "O único problema é as prensas serem importadas; uma marca nacional resolveria.",
      ],
      correct: 2,
      explanation:
        "O conselho democratiza a gestão, mas Dagnino insiste que não basta ser de cooperados nem adotar a autogestão: é preciso dispor de TS. A máquina desenhada para grande escala, cuja manutenção o produtor não controla, recria a dependência. Origem nacional ou estrangeira e fonte do dinheiro não são o critério.",
    },
    {
      id: "tecnologia-social-q15",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Movimentos de agricultores familiares ganham assento no conselho que divide recursos de pesquisa, mas lá dentro continuam valendo só a \"excelência\" e a publicação no exterior como critério. Segundo Dagnino e Bagattolli, o que aconteceu e o que falta?",
      options: [
        "Cresceu S, a agenda; falta só mais orçamento.",
        "Cresceu s (força centrífuga), mas o modelo cognitivo da PCT, o da comunidade de pesquisa, não mudou; falta a força centrípeta, convencer pesquisadores de que essas demandas são problemas científicos legítimos.",
        "Nada mudou, porque assento em conselho não altera pesos.",
        "Já basta: com assento no conselho, a TS virou política pública.",
      ],
      correct: 1,
      explanation:
        "Ter voz aumenta o peso s, mas o modelo cognitivo do ator dominante define o que conta como boa pesquisa e filtra a agenda S. O texto diz que é preciso alterar o próprio modelo cognitivo da PCT e acionar as duas forças juntas. Mais orçamento não muda proporções, e dizer que nada mudou ignora que o peso político cresceu.",
    },
  ],
  problemIds: [],
};
