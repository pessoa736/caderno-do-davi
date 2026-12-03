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
- Alternativa: **ecoenvolvimento**, no sentido de alter-nativo (o outro que é nativo, ligado à nossa casa, *eco*).`,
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
    },
    {
      statement:
        "Julgue: \"Sen defende que transferências de renda resolvem o problema do desemprego, já que o desemprego é essencialmente perda de renda.\"",
      steps: [
        "Sen trata a pobreza como privação de capacidades, e não só de renda.",
        "Sobre o desemprego, ele diz que não é meramente deficiência de renda compensável por transferências: é fonte de exclusão social e de perda de autonomia, autoconfiança e saúde.",
      ],
      answer: "Falsa. Para Sen, o desemprego priva capacidades que a transferência de renda não devolve.",
    },
  ],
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
      id: "desenvolvimento-q1",
      kind: "mcq",
      prompt: "Para Lisboa, o que é o subdesenvolvimento?",
      options: [
        "Um produto do próprio desenvolvimento, resultado da exploração colonial e neocolonial.",
        "Uma etapa anterior que todos os países atravessam antes de se industrializar.",
        "A falta de capital e de tecnologia nos países periféricos.",
        "A privação de capacidades básicas das pessoas.",
      ],
      correct: 0,
      explanation:
        "Lisboa segue Josué de Castro: o subdesenvolvimento é subproduto do desenvolvimento. A etapa anterior é a visão teleológica que ele critica; \"privação de capacidades\" é o vocabulário de Sen.",
    },
    {
      id: "desenvolvimento-q2",
      kind: "mcq",
      prompt: "Qual é a proposta final de Lisboa em relação ao conceito de desenvolvimento?",
      options: [
        "Abandoná-lo e pensar em alternativas como o ecoenvolvimento.",
        "Reconceituá-lo como desenvolvimento sustentável.",
        "Redefini-lo como expansão das liberdades.",
        "Medi-lo por indicadores sociais, e não pelo PIB.",
      ],
      correct: 0,
      explanation:
        "Lisboa diz que adjetivos não mudam o fundo do conceito e propõe abandoná-lo. Redefinir como liberdade é a proposta de Sen.",
    },
    {
      id: "desenvolvimento-q3",
      kind: "mcq",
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
      id: "desenvolvimento-q4",
      kind: "mcq",
      prompt: "Por que, segundo Sen, nenhuma fome coletiva ocorreu numa democracia efetiva?",
      options: [
        "Porque eleições e crítica pública dão aos governantes incentivo para preveni-la.",
        "Porque democracias são sempre mais ricas que ditaduras.",
        "Porque democracias produzem mais alimentos.",
        "Porque a imprensa livre distribui alimentos diretamente.",
      ],
      correct: 0,
      explanation:
        "O argumento é de incentivos: quem precisa vencer eleições e enfrentar a crítica não pode ignorar uma fome. Sen cita democracias pobres, como a Índia pós-independência e Botsuana, então não é questão de riqueza.",
    },
    {
      id: "desenvolvimento-q5",
      kind: "mcq",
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
      id: "desenvolvimento-q6",
      kind: "mcq",
      prompt: "O exemplo dos afro-americanos, mais ricos que os moradores de Kerala mas com menor chance de chegar à velhice, serve para mostrar que:",
      options: [
        "A renda não mede bem a privação de capacidades.",
        "A Índia é mais desenvolvida que os Estados Unidos.",
        "A expectativa de vida depende só de genética.",
        "Transferências de renda resolvem a mortalidade.",
      ],
      correct: 0,
      explanation:
        "Sen atribui a diferença a disposições sociais: saúde pública, educação, violência. A renda maior não se converteu em capacidade de viver mais.",
    },
    {
      id: "desenvolvimento-q7",
      kind: "mcq",
      prompt: "Qual autor é citado por Lisboa para dizer que a ideia de desenvolver mobiliza os povos da periferia a aceitar enormes sacrifícios?",
      options: ["Celso Furtado", "Gunnar Myrdal", "Josué de Castro", "Aristóteles"],
      correct: 0,
      explanation:
        "É Furtado. Myrdal aparece com a \"religião de Estado\", Josué de Castro com o subdesenvolvimento como produto, e Aristóteles está no texto de Sen.",
    },
  ],
  problemIds: [],
};
