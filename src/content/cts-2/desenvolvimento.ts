import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "desenvolvimento",
  title: "Desenvolvimento: Lisboa e Sen",
  summary:
    "Dois jeitos de criticar a ideia de que desenvolver é crescer: Lisboa diz que o conceito é um projeto neocolonial e deve ser abandonado; Sen diz que ele deve ser redefinido como expansão das liberdades substantivas.",
  objectives: [
    "Explicar por que, para Lisboa, o subdesenvolvimento é produto do desenvolvimento, e não a sua ausência.",
    "Explicar a tese de Sen: desenvolvimento como expansão das liberdades substantivas, com a renda como meio.",
    "Comparar as duas posições: abandonar o conceito (Lisboa) ou redefini-lo (Sen).",
    "Atribuir corretamente a cada autor as ideias e os autores que ele cita.",
    "Reconhecer as leituras erradas mais comuns dos dois textos.",
  ],
  antes: [
    { tema: "PIB e renda per capita", lembrete: "PIB é o valor do que um país produz num ano. Dividido pela população, dá a renda per capita, uma média que não mostra a desigualdade." },
    { tema: "Colonialismo e neocolonialismo", lembrete: "Domínio direto de um povo por outro. No neocolonialismo o domínio continua pela economia, sem ocupação." },
    { tema: "Expectativa de vida", lembrete: "Quantos anos vive, em média, quem nasce hoje. Mede condição de vida, e não renda." },
  ],
  hook: {
    question:
      "Um país dobra o PIB per capita em 20 anos, mas a expectativa de vida de uma parte da população não muda e o governo proíbe a imprensa de noticiar a fome numa região. Esse país se desenvolveu? Responda antes de ler, e guarde a sua resposta.",
    answer:
      "Para os dois autores da unidade, **crescer não é o mesmo que desenvolver**, mas por razões diferentes. **Sen** diria que não houve desenvolvimento pleno: a renda é só um meio, e o que conta são as liberdades substantivas (viver mais, ter voz, não passar fome). A censura é ela mesma uma privação. **Lisboa** iria mais longe: a própria pergunta \"o país se desenvolveu?\" já carrega um ideal de progresso material infinito, que ele propõe abandonar. Se a sua resposta foi \"sim, porque o PIB dobrou\", é exatamente a visão que os dois textos criticam.",
  },
  sections: [
    {
      title: "Lisboa: uma ideia subdesenvolvida",
      body: `Armando de Melo Lisboa, *Desenvolvimento, uma idéia subdesenvolvida* (Cadernos do CEAS, 1996).

**Tese:** o conceito de desenvolvimento é prisioneiro da ideia de **progresso** econômico (acúmulo infinito de bens). É um projeto **neocolonial**, insustentável e aristocrático: só poucos podem realizá-lo. Não basta pôr adjetivos (\"sustentável\", \"humano\"): é preciso **abandonar** o conceito.

- **Etimologia:** des-envolver é a negação (des) do que está envolvido e protegido.
- **Subdesenvolvimento não é ausência de desenvolvimento**: é seu **produto ou subproduto**, consequência da exploração colonial e neocolonial (Josué de Castro).
- O termo \"subdesenvolvido\" é impróprio por ser **teleológico**: trata a periferia como \"atrasada\" no mesmo caminho do centro, apagando a história que a produziu.
- O par desenvolvimento/subdesenvolvimento nasce com a **Revolução Industrial** e se dissemina com o **discurso de posse de Truman (1949)**, o Ponto Quatro.
- **Furtado:** a ideia de desenvolver mobiliza os povos da periferia a **aceitar enormes sacrifícios**.
- **Myrdal:** desenvolvimento como \"religião de Estado\"; as políticas de desenvolvimento funcionaram como **mecanismo neocolonial**.
- A **revolução verde não cumpriu as promessas**: menos alimento per capita, erosão, toxicidade, êxodo rural, concentração fundiária.
- \"A pobreza não advém da falta de recursos, mas da existência de privilégios.\"
- Os povos já foram chamados de \"rudes e bárbaros\" (século XVIII), \"atrasados\" (XIX) e \"subdesenvolvidos\" (hoje), na sequência que Lisboa toma de Hirschman: o desprezo ficou mais discreto.
- **O contrário do desenvolvimento não é o decrescimento**: é a sociedade poder se pensar por si mesma e usar a própria diversidade.
- **Economia popular não é economia informal**: é produção fora das relações mercantis, com trabalho autônomo e solidariedade, e não a \"sombra\" do mercado.
- **Desenvolvimento sustentável** virou um \"estranho consenso\", sem teoria social que o sustente; Lisboa prefere falar em **sociedade sustentável**.
- A crise da ideia de desenvolvimento é uma **crise de hegemonia**: as elites já não conseguem apresentar os próprios interesses como os do povo.
- Alternativa: **ecoenvolvimento**, no sentido de alter-nativo (o outro que é nativo, ligado à nossa casa, *eco*).`,
      pausa: { pergunta: "Para Lisboa, trocar por \"desenvolvimento sustentável\" resolve o problema?", resposta: "Não. O adjetivo tenta salvar a ideia, mas o núcleo dela, crescer sem fim, continua. Por isso ele propõe abandonar o conceito, e não completá-lo." },
    },
    {
      title: "Sen: a perspectiva da liberdade",
      body: `Amartya Sen, *Desenvolvimento como Liberdade*, cap. 1.

**Tese:** desenvolvimento é a **expansão das liberdades substantivas** das pessoas, ou seja, a remoção das privações de liberdade. Renda e PNB importam, mas como **meios**.

- **Maitreyee e Yajnavalkya** (Upanishad): \"de que me serve a riqueza, se ela não me torna imortal?\". Sen usa o diálogo para separar **rendas de realizações** e **mercadorias de capacidades**.
- **Aristóteles:** a riqueza é \"meramente útil e em proveito de alguma outra coisa\".
- **Tese de Lee** (autoritarismo favoreceria o crescimento): Sen **rejeita**; as comparações entre países não a confirmam.
- **\"Nenhuma fome coletiva jamais ocorreu numa democracia efetiva\"**: eleições e crítica pública dão aos governantes incentivo para prevenir a fome.
- As liberdades políticas importam **por si mesmas** (papel constitutivo), não só pelo efeito econômico.
- A liberdade tem dois aspectos, **processos** e **oportunidades reais**, e dois papéis, **avaliatório** e **de eficácia**.
- A pessoa é **agente** (age segundo os próprios valores), não paciente de programas.
- **Pobreza = privação de capacidades básicas**, não só renda baixa. Ex.: afro-americanos, mais ricos que os moradores de Kerala, têm menos chance de chegar à velhice. Desemprego não se resolve só com transferência de renda: é também exclusão e perda de autonomia.`,
      pausa: { pergunta: "Para Sen, a renda de um país não importa?", resposta: "Importa, como meio. Ela abre possibilidades, mas o que conta é o que as pessoas conseguem ser e fazer com ela. Duas pessoas com a mesma renda podem ter liberdades muito diferentes." },
    },
    {
      title: "Sen: processos, resultados e quem decide",
      body: `O capítulo 1 tem mais quatro ideias que costumam cair em prova.

- **Processos e oportunidades.** Olhar só os processos (o direito de votar, de trocar) é o erro dos libertários; olhar só os resultados é o dos consequencialistas. Para Sen, os dois contam.
- **Resultados de culminância × abrangentes.** O mesmo resultado obtido por livre escolha e por ordem de um ditador não vale o mesmo: o resultado abrangente inclui o processo.
- **Escravidão e consumo.** Sen cita estudos (Fogel e Engerman) segundo os quais as cestas de consumo dos escravizados do sul dos EUA eram melhores que as de trabalhadores rurais livres, e ainda assim eles fugiam. Consumo não mede a privação de liberdade.
- **Pesos e quem decide.** Pesar uma liberdade contra outra exige **valoração explícita**, e isso é uma vantagem: permite crítica pública. Não há ordenação completa e única. Se uma tradição tiver de ser sacrificada, **quem vive nela** deve participar da decisão, e não \"guardiões\" como autoridades religiosas, ditadores ou especialistas.

> \"A liberdade individual é essencialmente um produto social\": as disposições sociais ampliam as liberdades, e o uso das liberdades melhora as disposições sociais. É a mão dupla de Sen.`,
      pausa: { pergunta: "Duas pessoas têm o mesmo jantar: uma escolheu, a outra foi obrigada. Para Sen, é o mesmo resultado?", resposta: "Não. O resultado de culminância é igual, mas o abrangente inclui como se chegou lá. Perder a escolha já é uma perda, mesmo com o mesmo prato." },
    },
    {
      title: "Os dois polos",
      body: `- **Postura:** Lisboa faz crítica radical (**abandonar** o conceito); Sen faz crítica construtiva (**redefinir** o conceito).
- **Desenvolvimento é...:** para Lisboa, projeto neocolonial, miragem; para Sen, expansão das liberdades substantivas.
- **Renda:** para Lisboa, \"mais é melhor\" é o núcleo do mito; para Sen, a renda é meio para as capacidades.
- **Subdesenvolvimento:** para Lisboa, produto do desenvolvimento; para Sen, privação de capacidades.
- **Saída:** para Lisboa, ecoenvolvimento; para Sen, políticas públicas e participação que removam as privações.

**Onde concordam:** crescimento econômico **não é** desenvolvimento, e a renda não é o fim.

> Atalho de prova: palavras de Lisboa são **mito, neocolonial, sacrifício, abandono**; palavras de Sen são **capacidade, agente, privação, liberdade**.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Julgue: \"Para Lisboa, os países subdesenvolvidos estão numa etapa anterior do mesmo caminho percorrido pelos países ricos e chegarão lá com industrialização.\"",
      steps: [
        "Identifique o autor e a ideia: a frase trata o subdesenvolvimento como atraso no tempo.",
        "Lisboa chama essa visão de **teleológica** e a rejeita: o subdesenvolvimento é produto da inserção colonial na economia mundial, não uma etapa.",
        "Ele também diz que o estilo de vida dos ricos não é generalizável (\"quantos planetas a Índia precisaria?\").",
      ],
      answer: "Falsa. A afirmação descreve justamente a visão que Lisboa critica.",
      porque: { pergunta: "Por que chamar de \"atraso\" muda a análise do subdesenvolvimento?", resposta: "Porque atraso supõe uma estrada só, em que basta andar mais. Para Lisboa, a riqueza de uns e a pobreza de outros nasceram juntas, na exploração colonial: não é o começo do mesmo caminho, é o outro lado dele." },
    },
    {
      statement:
        "Julgue: \"Sen defende que transferências de renda resolvem o problema do desemprego, já que o desemprego é essencialmente perda de renda.\"",
      steps: [
        "Sen trata a pobreza como privação de capacidades, e não só de renda.",
        "Sobre o desemprego, ele diz que não é meramente deficiência de renda compensável por transferências: é fonte de exclusão social e de perda de autonomia, autoconfiança e saúde.",
      ],
      answer: "Falsa. Para Sen, o desemprego priva capacidades que a transferência de renda não devolve.",
      porque: { pergunta: "Por que uma transferência de renda não devolve tudo o que o desemprego tira?", resposta: "Porque o desemprego não tira só dinheiro. Para Sen, ele também exclui do convívio, abala a confiança e a saúde e tira autonomia. O dinheiro repõe uma parte, e as outras privações ficam." },
    },
  ],
  simulation: {
    id: "pesos-desenvolvimento",
    prompt:
      "Quatro regiões fictícias, quatro dimensões. **Preveja** qual fica em 1º lugar com pesos iguais, depois mexa nos pesos e veja a ordem trocar. Que peso você daria a cada dimensão, e quem deveria decidir isso?",
  },
  moreSimulations: [
    {
      id: "planetas",
      prompt:
        "Um mundo de brinquedo em que 20 % da população consome várias vezes mais que o resto. **Preveja** quantas Terras seriam precisas se todo o resto alcançasse o padrão dos ricos; depois mexa na adoção e no padrão e confira. É o \"quantos planetas a Índia precisaria?\" de Lisboa.",
    },
  ],
  historia: {
    marcos: [
      { quando: "Revolução Industrial", titulo: "A dupla nasce junta", texto: "Para Armando Lisboa, desenvolvimento e subdesenvolvimento surgem ao mesmo tempo, com a industrialização. O nome dado aos outros muda com a época: *rudes e bárbaros* no século XVIII, *atrasados* no XIX, *subdesenvolvidos* no XX. O desprezo, escreve ele, só ficou mais discreto." },
      { quando: "1934", titulo: "O PIB nasce com um aviso", texto: "Num relatório para o Congresso dos Estados Unidos, o economista Simon Kuznets dá forma ao conceito moderno de PIB. No mesmo texto ele avisa que o número não deve ser usado como medida de bem-estar." },
      { quando: "1944", titulo: "O aviso fica para trás", texto: "Depois da conferência de Bretton Woods, o produto passa a ser a principal medida da economia de um país, e o seu crescimento, um indicador de progresso. Crescer e desenvolver começam a soar como a mesma palavra." },
      { quando: "1949", titulo: "O Ponto Quatro", texto: "No discurso de posse, em 20 de janeiro, o presidente Harry Truman anuncia um programa de ajuda às áreas *subdesenvolvidas*. O termo se espalha. Lisboa lê esse discurso como o marco de um projeto neocolonial, porque ali a maior parte do mundo passa a ser definida pelo que lhe falta." },
      { quando: "1974", titulo: "A Belíndia", texto: "O economista Edmar Bacha conta a fábula de um país com leis e impostos de Bélgica e vida de Índia. Era o Brasil do crescimento acelerado. Lisboa retoma a imagem: a média do país crescia, e a média escondia dois países." },
      { quando: "1990", titulo: "O índice de desenvolvimento humano", texto: "O paquistanês Mahbub ul Haq lança o Relatório de Desenvolvimento Humano da ONU, com a colaboração de Amartya Sen. O IDH junta renda, educação e expectativa de vida. A intenção era tirar o foco das contas nacionais e pô-lo nas pessoas." },
      { quando: "1996", titulo: "Lisboa propõe largar a palavra", texto: "Nos *Cadernos do CEAS*, Armando Lisboa argumenta que trocar o adjetivo, para *sustentável* ou *humano*, não resolve, porque o problema está no substantivo. A alternativa dele é o ecoenvolvimento." },
      { quando: "1998–2000", titulo: "Sen propõe redefinir a palavra", texto: "Amartya Sen recebe o Nobel de Economia em 1998, e *Desenvolvimento como liberdade* sai no Brasil em 2000. Para ele a palavra se salva, desde que meça o que as pessoas podem de fato ser e fazer. É com esses dois textos lado a lado que se estuda este tópico." },
    ],
    alegorias: [
      { titulo: "O velocímetro", texto: "O PIB é como o velocímetro: diz a que velocidade o carro anda. Não diz para onde, nem quantas pessoas ficaram na estrada, nem se o tanque está no fim. Sen diria que é preciso olhar para os passageiros. Lisboa perguntaria quem escolheu a estrada.", ondeFalha: "o velocímetro pelo menos mede bem o que promete. O PIB conta como ganho o que se gasta para consertar um desastre e não conta o trabalho feito em casa sem salário. E uma viagem tem um destino só; uma sociedade tem vários, em disputa." },
      { titulo: "Duas pessoas, a mesma bicicleta", texto: "Dê a mesma bicicleta a duas pessoas. Uma sabe pedalar e tem uma rua calma. A outra nunca aprendeu, ou não pode sair sozinha. O bem é igual, e o que cada uma consegue fazer com ele não é. Essa diferença é o que Sen chama de capacidade.", ondeFalha: "na história da bicicleta parece fácil dizer quem está melhor. Com liberdades de tipos diferentes, votar, ler, não passar fome, é preciso decidir quanto vale cada uma, e Sen insiste que isso se faz em debate público, não numa fórmula." },
    ],
  },
  mindmap: {
    label: "Desenvolvimento",
    note: "Crescer não é o mesmo que desenvolver.",
    children: [
      {
        label: "Lisboa (1996)",
        note: "Crítica radical: abandonar o conceito.",
        children: [
          { label: "Subdesenv. = produto", note: "Da exploração colonial (Josué de Castro)." },
          { label: "Projeto neocolonial", note: "Truman 1949; Myrdal; Furtado." },
          { label: "Ecoenvolvimento", note: "A alternativa: o alter-nativo." },
        ],
      },
      {
        label: "Sen (cap. 1)",
        note: "Crítica construtiva: redefinir o conceito.",
        children: [
          { label: "Liberdades substantivas", note: "O fim do desenvolvimento." },
          { label: "Renda é meio", note: "Rendas ≠ realizações (Maitreyee)." },
          { label: "Fome e democracia", note: "Nenhuma fome numa democracia efetiva." },
          { label: "Pobreza = privação", note: "De capacidades, não só de renda." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Dizer que Lisboa propõe reconceituar o desenvolvimento. Ele propõe abandoná-lo.",
    "Dizer que Sen propõe um índice único de desenvolvimento. Ele recusa uma ordenação completa e única.",
    "Tratar o subdesenvolvimento como \"defasagem\" ou etapa. Lisboa chama isso de visão teleológica.",
    "Atribuir a Sen a defesa do autoritarismo em nome do crescimento (a tese de Lee). Ele a rejeita.",
    "Achar que Sen despreza a renda. Ela importa, mas como meio, numa relação de mão dupla com as capacidades.",
  ],
  curiosities: [
    "Amartya Sen recebeu o Nobel de Economia em 1998 pelas contribuições à economia do bem-estar; o estudo das fomes coletivas está entre os trabalhos dele.",
    "O programa Ponto Quatro, que Lisboa cita como marco da difusão do termo \"subdesenvolvido\", tem esse nome por ser o quarto objetivo de política externa do discurso de posse de Truman, em 20 de janeiro de 1949.",
    "\"Belíndia\", que Lisboa usa, foi popularizada em 1974 pelo economista Edmar Bacha na fábula \"O Rei da Belíndia\": um país com leis e impostos de Bélgica e realidade social de Índia.",
    "Nauru, a ilha-nação que Lisboa cita como prenúncio, teve a maior parte do interior minerada a céu aberto por cerca de um século por causa do fosfato.",
  ],
  applications: [
    {
      title: "Como medir desenvolvimento",
      text: "O IDH, que junta renda, educação e expectativa de vida, foi criado com a participação de Sen e responde à crítica de que o PIB sozinho não mede a vida das pessoas. Mesmo assim, Sen insiste que nenhum índice único esgota a questão.",
    },
    {
      title: "Projetos de engenharia",
      text: "Uma barragem ou uma estrada \"desenvolve\" uma região? A leitura de Lisboa pergunta quem paga o sacrifício (remoções, perda de modos de vida); a de Sen pergunta que capacidades a obra amplia ou tira das pessoas atingidas.",
    },
  ],
  quiz: [
    {
      id: "desenvolvimento-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual é a proposta final de Lisboa em relação ao conceito de desenvolvimento?",
      options: [
        "Reconceituá-lo como desenvolvimento sustentável.",
        "Abandoná-lo e pensar em alternativas como o ecoenvolvimento.",
        "Redefini-lo como expansão das liberdades.",
        "Medi-lo por indicadores sociais, e não pelo PIB.",
      ],
      correct: 1,
      explanation:
        "Lisboa diz que adjetivos não mudam o fundo do conceito e propõe abandoná-lo. Redefinir como liberdade é a proposta de Sen.",
    },
    {
      id: "desenvolvimento-q3",
      kind: "mcq",
      nivel: 1,
      prompt: "Para Sen, qual é o papel da renda no desenvolvimento?",
      options: [
        "É um meio para ampliar as liberdades e capacidades, e não um fim.",
        "É irrelevante, porque só as liberdades políticas importam.",
        "É o melhor indicador de desenvolvimento disponível.",
        "É o núcleo do mito do progresso, que deve ser abandonado.",
      ],
      correct: 0,
      explanation:
        "Sen não despreza a renda: ela é meio, numa relação de mão dupla com as capacidades. O \"núcleo do mito\" é a leitura de Lisboa.",
    },
    {
      id: "desenvolvimento-q8",
      kind: "mcq",
      nivel: 1,
      prompt: "Pela etimologia que Lisboa usa, o que é \"des-envolver\"?",
      options: [
        "Envolver a comunidade no planejamento da economia.",
        "O progresso técnico contínuo de uma sociedade.",
        "A negação (des) daquilo que está envolvido e protegido.",
        "A expansão das liberdades substantivas.",
      ],
      correct: 2,
      explanation:
        "O prefixo \"des\" nega o que está envolvido e protegido. É por isso que Lisboa propõe o ecoenvolvimento. Progresso técnico contínuo é justamente a ideia que ele critica, e liberdades substantivas é o vocabulário de Sen.",
    },
    {
      id: "desenvolvimento-q1",
      kind: "mcq",
      nivel: 2,
      prompt: "Para Lisboa, o que é o subdesenvolvimento?",
      options: [
        "A privação de capacidades básicas das pessoas.",
        "Uma etapa anterior que todos os países atravessam antes de se industrializar.",
        "A falta de capital e de tecnologia nos países periféricos.",
        "Um produto do próprio desenvolvimento, resultado da exploração colonial e neocolonial.",
      ],
      correct: 3,
      explanation:
        "Lisboa segue Josué de Castro: o subdesenvolvimento é subproduto do desenvolvimento. A etapa anterior é a visão teleológica que ele critica; \"privação de capacidades\" é o vocabulário de Sen.",
    },
    {
      id: "desenvolvimento-q4",
      kind: "mcq",
      nivel: 2,
      prompt: "Por que, segundo Sen, nenhuma fome coletiva ocorreu numa democracia efetiva?",
      options: [
        "Porque democracias produzem mais alimentos.",
        "Porque democracias são sempre mais ricas que ditaduras.",
        "Porque eleições e crítica pública dão aos governantes incentivo para preveni-la.",
        "Porque a imprensa livre distribui alimentos diretamente.",
      ],
      correct: 2,
      explanation:
        "O argumento é de incentivos: quem precisa vencer eleições e enfrentar a crítica não pode ignorar uma fome. Sen cita democracias pobres, como a Índia pós-independência e Botsuana, então não é questão de riqueza.",
    },
    {
      id: "desenvolvimento-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "A \"tese de Lee\" afirma que negar direitos civis e políticos estimula o crescimento. Qual é a posição de Sen?",
      options: [
        "Rejeita: as comparações entre países não confirmam a tese.",
        "Aceita para países pobres, numa fase inicial.",
        "Aceita, mas acha que o custo humano não compensa.",
        "Não discute a tese no capítulo.",
      ],
      correct: 0,
      explanation:
        "Sen diz que não há evidência de que o autoritarismo ajude o crescimento; o que ajuda é um clima econômico propício. E as liberdades políticas valem por si mesmas.",
    },
    {
      id: "desenvolvimento-q9",
      kind: "mcq",
      nivel: 2,
      prompt: "Segundo Lisboa, o par desenvolvimento/subdesenvolvimento nasce com a Revolução Industrial. E o termo \"subdesenvolvido\" se espalha a partir de:",
      options: [
        "o manifesto de Prebisch para a CEPAL, também de 1949.",
        "o discurso de posse de Truman, em 1949, que anuncia o programa Ponto Quatro.",
        "a conferência do México de 1994.",
        "o relatório que criou o IDH.",
      ],
      correct: 1,
      explanation:
        "Truman define a maior parte do mundo como \"subdesenvolvida\" e anuncia ajuda: o conceito nasce como cavalo de Troia da missão civilizadora do Ocidente. Prebisch aparece no texto por tratar a industrialização como meio; a conferência de 1994 aparece porque lá a preocupação era proteger a Terra do desenvolvimento.",
    },
    {
      id: "desenvolvimento-q6",
      kind: "mcq",
      nivel: 3,
      prompt: "O exemplo dos afro-americanos, mais ricos que os moradores de Kerala mas com menor chance de chegar à velhice, serve para mostrar que:",
      options: [
        "Transferências de renda resolvem a mortalidade.",
        "A Índia é mais desenvolvida que os Estados Unidos.",
        "A expectativa de vida depende só de genética.",
        "A renda não mede bem a privação de capacidades.",
      ],
      correct: 3,
      explanation:
        "Sen atribui a diferença a disposições sociais: saúde pública, educação, violência. A renda maior não se converteu em capacidade de viver mais.",
    },
    {
      id: "desenvolvimento-q7",
      kind: "mcq",
      nivel: 3,
      prompt: "Qual autor é citado por Lisboa para dizer que a ideia de desenvolver mobiliza os povos da periferia a aceitar enormes sacrifícios?",
      options: ["Josué de Castro", "Gunnar Myrdal", "Celso Furtado", "Aristóteles"],
      correct: 2,
      explanation:
        "É Furtado. Myrdal aparece com a \"religião de Estado\", Josué de Castro com o subdesenvolvimento como produto, e Aristóteles está no texto de Sen.",
    },
    {
      id: "desenvolvimento-q10",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Um país garante o direito de voto a todos, mas boa parte da população morre cedo por falta de saneamento e de atendimento de saúde. Nos termos de Sen, o que falta?",
      options: [
        "Processos: o direito de voto não conta como liberdade.",
        "Oportunidades reais: o aspecto de processo (o voto) está presente, mas o que as pessoas podem de fato realizar, não.",
        "Só renda: com mais renda, o resto se resolve sozinho.",
        "Nada: se o processo é livre, o resultado não importa.",
      ],
      correct: 1,
      explanation:
        "Sen separa dois aspectos da liberdade, processos e oportunidades reais, e diz que os dois importam. Olhar só o processo é o erro que ele atribui aos libertários; olhar só o resultado é o dos consequencialistas. A renda sozinha não resolve: a sobrevivência depende de disposições sociais como saúde pública.",
    },
    {
      id: "desenvolvimento-q11",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Sen cita estudos segundo os quais os escravizados do sul dos EUA tinham cestas de consumo melhores que as de trabalhadores rurais livres. Para que serve o exemplo?",
      options: [
        "Para criticar o trabalho assalariado, pior que a escravidão.",
        "Para mostrar que a escravidão era economicamente aceitável.",
        "Para provar que o consumo é a melhor medida de bem-estar.",
        "Para mostrar que a liberdade tem valor próprio: mesmo assim os escravizados fugiam, e consumo não mede a privação.",
      ],
      correct: 3,
      explanation:
        "Bons indicadores de consumo e de expectativa de vida não tornam aceitável um sistema que nega a liberdade. É o mesmo argumento da renda como meio: a privação de liberdade pesa por si, e os escravizados fugiam mesmo com consumo maior.",
    },
    {
      id: "desenvolvimento-q12",
      kind: "mcq",
      nivel: 4,
      prompt:
        "Dois países chegam ao mesmo padrão de consumo: um porque as pessoas escolheram livremente, o outro por ordem de um ditador. Para Sen:",
      options: [
        "não têm o mesmo valor: um resultado abrangente inclui o processo, e não só o resultado final (de culminância).",
        "têm o mesmo valor, porque o consumo é igual.",
        "o do ditador vale mais, porque foi mais rápido.",
        "não dá para comparar, porque Sen recusa qualquer comparação.",
      ],
      correct: 0,
      explanation:
        "Sen distingue resultados de culminância (só o fim) de resultados abrangentes (com o processo). A pessoa prefere o cenário de livre escolha mesmo com o mesmo consumo. Ele não recusa comparar: recusa só uma ordenação completa e única.",
    },
    {
      id: "desenvolvimento-q13",
      kind: "mcq",
      nivel: 4,
      prompt: "Qual destas ideias Lisboa NÃO defende?",
      options: [
        "Que a crise da ideia de desenvolvimento é uma crise de hegemonia.",
        "Que a economia popular não é a mesma coisa que economia informal.",
        "Que o estilo de vida dos países ricos não é generalizável.",
        "Que o contrário do desenvolvimento é o decrescimento econômico.",
      ],
      correct: 3,
      explanation:
        "Lisboa diz que o contrário do desenvolvimento não é o decrescimento, mas a possibilidade de a sociedade se pensar por si mesma e usar a própria diversidade. As outras três estão no texto: a economia popular produz fora das relações mercantis, o padrão dos ricos não cabe no planeta e as elites não conseguem mais apresentar seus interesses como os do povo.",
    },
    {
      id: "desenvolvimento-q14",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Um relatório propõe trocar o PIB por um novo \"índice de desenvolvimento humano e sustentável\", com pesos fixos para renda, saúde, educação e meio ambiente. Como cada autor reagiria?",
      options: [
        "Lisboa aceitaria, porque é sustentável; Sen recusaria, porque o índice inclui a renda.",
        "Os dois aplaudiriam, porque o índice inclui o meio ambiente e não só a renda.",
        "Lisboa: os adjetivos não mudam o fundo do conceito, que deve ser abandonado. Sen: um índice ajuda a chamar atenção, mas nenhuma ordenação única encerra a questão, e os pesos devem ser debatidos em público.",
        "Sen recusaria qualquer indicador; Lisboa aceitaria, desde que medido em escala local.",
      ],
      correct: 2,
      explanation:
        "Para Lisboa, humano, sustentável, local e outros adjetivos revelam a carência do conceito. Sen não despreza a renda nem indicadores, mas diz que ponderar liberdades exige valoração explícita e que não há ordenação completa. As outras opções invertem as posições: Lisboa desconfia do \"estranho consenso\" do desenvolvimento sustentável, e Sen não recusa medir.",
    },
    {
      id: "desenvolvimento-q15",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Um governo melhora por decreto a alfabetização e a saúde, sem consultar ninguém e proibindo a crítica pública. Os indicadores sobem. Pela perspectiva de Sen, o que fica faltando?",
      options: [
        "Nada: as capacidades aumentaram, e isso é tudo o que importa.",
        "A condição de agente e a liberdade política: as pessoas deveriam participar da escolha das prioridades, e essas liberdades valem por si mesmas.",
        "Renda: sem crescimento do PIB não há desenvolvimento.",
        "Tradição: Sen defende manter os modos de vida como estão.",
      ],
      correct: 1,
      explanation:
        "Sen dá às liberdades políticas um papel constitutivo, que não depende do efeito econômico, e vê a pessoa como agente, não paciente de programas. O debate público sobre valores é parte do desenvolvimento. Sen também não defende a tradição como tal: defende que quem vive nela decida.",
    },
  ],
  problemIds: [],
};
