import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "modulacao-algoritmica",
  title: "Modulação Algorítmica e Discriminação em Código",
  summary:
    "Oliveira e Cerqueira argumentam que o racismo algorítmico não é defeito acidental: sistemas de IA aprendem com dados e com escolhas de uma sociedade fundada na escravidão, e corrigi-los exige mais que ajuste técnico.",
  objectives: [
    "Explicar de onde vêm os vieses de um sistema de IA: dados, pesos, categorias, preceitos de quem constrói e o comportamento dos usuários.",
    "Relacionar o racismo algorítmico à história da escravidão, do pós-abolição e do capitalismo, como faz o texto.",
    "Explicar por que a opacidade entre entrada e saída dificulta contestar decisões automatizadas.",
    "Descrever os três pilares de uma IA de confiança e diferenciar métodos técnicos de não técnicos.",
    "Argumentar por que uma solução puramente técnica não elimina o racismo estrutural.",
  ],
  prerequisites: ["tecnologia-social"],
  antes: [
    { tema: "Aprendizado de máquina", lembrete: "O programa não recebe a regra pronta: ele a ajusta a partir de exemplos." },
    { tema: "Taxa de erro", lembrete: "Erros divididos pelo total de casos. A média pode esconder um grupo em que o erro é muito maior." },
    { tema: "Correlação", lembrete: "Duas coisas que variam juntas, como bairro e renda. Uma pode denunciar a outra." },
  ],
  hook: {
    question:
      "Um modelo de reconhecimento facial foi anunciado com \"mais de 97 % de acerto\". Ele é igualmente bom para todo mundo? Se não for, onde estaria o problema: no código, nos dados ou em quem testou?",
    answer:
      "Não é. No estudo **Gender Shades** (Buolamwini e Gebru, 2018), três sistemas comerciais erravam o gênero de homens de pele clara em no máximo **0,8 %** dos casos e o de mulheres de pele escura em até **34,7 %**. Uma base de avaliação usada por uma grande empresa para anunciar 97 % de acerto tinha mais de 77 % de homens e mais de 83 % de pessoas brancas. O problema estava nos **dados** e em **como se mediu**. \"97 %\" era a média de um grupo que não representava a população. É o que Oliveira e Cerqueira chamam de viés por **falta de representatividade nos dados**.",
  },
  sections: [
    {
      title: "IA, dados e opacidade",
      body: `O texto parte de definições simples. **Inteligência Artificial** é a parte da computação que projeta sistemas com características que associamos à inteligência humana: linguagem, aprendizado, raciocínio. Sua abordagem mais bem-sucedida, o **aprendizado de máquina**, aprende por inferência estatística a partir de um conjunto de dados.

Esses dados vêm, em grande parte, da Web. Na **Web 2.0** o usuário é ao mesmo tempo consumidor e produtor de conteúdo: cada clique e cada *like* deixa rastros e metadados que alimentam os modelos.

O problema central é a **opacidade**. De muitos sistemas de decisão automatizada só se conhece a **entrada** (*input*) e a **saída** (*output*). Para quem é afetado, o processo é uma caixa-preta, escondida atrás de termos como \"o algoritmo\" e \"a IA\". Isso torna difícil contestar uma decisão e prestar contas por ela.`,
      pausa: { pergunta: "Você foi recusado por um sistema automático. O que falta saber para poder contestar?", resposta: "Quais dados foram usados e com que critério. Só a entrada e a saída são visíveis, e sem o processo não há o que contestar. É isso que o texto chama de opacidade." },
    },
    {
      title: "Por que o algoritmo é racista?",
      body: `Segundo os autores, vieses podem surgir em vários pontos do ciclo de desenvolvimento:

- no **desequilíbrio entre os pesos** das variáveis;
- na **falta de representatividade** dos dados;
- nos **preceitos, conscientes ou não, de quem constrói** o sistema, em geral equipes pouco diversas.

A premissa do texto vai além: o comportamento racista da IA **não é só** fruto da visão de quem a construiu, mas também do que ela **aprende com os usuários**. Ela **espelha** o que está no cotidiano da sociedade.

O resultado é o **racismo algorítmico** (Tarcízio Silva): agressão, exclusão, **hiperexposição** ou **apagamento** de grupos historicamente marginalizados. É uma opressão velada, que opera \"por trás dos panos\", em escala maior, mais rápida e mais silenciosa que no mundo analógico.

> A máquina não precisa ter \"intenção\" para discriminar. O argumento é estrutural: um sistema técnico reproduz estruturas sociais que já eram racializadas.`,
      pausa: { pergunta: "Um modelo acerta 97 % no total. Ele pode errar uma em cada três vezes num grupo?", resposta: "Pode, se o grupo for pequeno na amostra. Se ele é 5 % dos testes, errar um terço dele soma menos de 2 pontos na média. Por isso se mede o erro por grupo." },
    },
    {
      title: "Raízes históricas: escravidão, pós-abolição e capitalismo",
      body: `Para responder \"por que o algoritmo é racista?\", o texto volta à história:

- O Brasil viveu **mais de três séculos e meio** de escravidão, extinta só em **13 de maio de 1888**. Foi o último país das Américas a abolir, e a abolição foi fruto de luta da população negra, não só de uma assinatura.
- No **pós-abolição**, a sociedade buscou novos controles sobre os corpos negros: criminalização da capoeira, do samba e do cidadão negro, apoiada no **racismo científico** do século XIX. O samba-enredo da Mangueira de 1988 resume: \"livre do açoite da senzala, preso na miséria da favela\".
- O **racismo estrutural** (Silvio Almeida) naturalizou até interpretações acadêmicas, como a tese, revista a partir dos anos 1980, de que os escravizados seriam incapazes de formar família.
- **Capitalismo e escravidão** (Eric Williams): o tráfico e as plantations financiaram bancos, seguradoras e a indústria inglesa.

O fio que liga isso ao presente é econômico. Nas palavras de Oliveira e Cerqueira, **\"o algoritmo quer reter a atenção do usuário\"**, porque tempo de tela vira anúncio e lucro. Personalização, vigilância e classificação têm dimensão econômica, como no \"capitalismo de vigilância\" de Zuboff.

O texto também valoriza o diálogo entre **macro-história** (estruturas) e **micro-história** (experiências, redes de solidariedade, resistência). Os escravizados nunca foram passivos.`,
    },
    {
      title: "Casos: o racismo algorítmico na prática",
      body: `Tarcízio Silva mantém uma **linha do tempo do racismo algorítmico**, com casos desde 2010. Exemplos de 2022 citados no texto:

- **Reincidência criminal:** um sistema de predição de risco nega liberdade condicional de forma desproporcional a presos negros, latinos e asiáticos.
- **Geração de imagens:** um modelo associa o termo \"gangue\" só a fotos de homens negros.
- **Deepfake:** um programador substitui a atriz negra Halle Bailey por uma atriz ruiva no trailer de A Pequena Sereia.
- **Policiamento preditivo:** a polícia de Amsterdam cria listas preditivas para vigiar jovens.

Ruha Benjamin chama isso de **\"New Jim Code\"**: códigos culturais que associam o negro ao \"criminoso\" e ao \"descartável\" ficam embutidos nas partes técnicas do sistema.

Bianca Kremer resume o efeito: as tecnologias são produzidas majoritariamente por pessoas de raça e classe bem definidas. Mesmo quando a tecnologia \"erra\", ela acerta alguém de um grupo bem definido, e perpetua a persecução penal e o superencarceramento da população negra.`,
    },
    {
      title: "É possível tornar a máquina não racista?",
      body: `O texto apresenta os marcos de governança. Para a Comissão Europeia (2019), uma **IA de confiança** se apoia em três pilares:

1. **Legal:** respeita a legislação.
2. **Ética:** observa princípios e valores éticos.
3. **Sólida, técnica e socialmente:** mesmo com boa intenção, pode causar dano não intencional.

**Métodos técnicos:** arquiteturas de IA de confiança, ética desde a concepção (*X-by-design*), métodos de explicação, testes e validação, e indicadores de qualidade.

**Métodos não técnicos:** regulamentação, códigos de conduta, normalização, certificação, responsabilização por governança, educação, participação social e **diversidade nas equipes**.

No Brasil: a Estratégia Brasileira de IA (**EBIA**, 2021) e o **PL 21/2020**, de marco legal da IA.

A conclusão dos autores é a tese central do texto: **soluções tecnológicas não bastam**, porque é preciso combater o racismo estrutural \"de dentro para fora\". Isso começa por incluir pessoas negras, periféricas, mulheres, pessoas trans, pessoas com deficiência e LGBTQIAP+ na construção da tecnologia. Iniciativas como PretaLab, PerifaCode, Minas Programam e Programaria vão nessa direção. Junto com isso, o **letramento científico e tecnológico** permite que a sociedade questione a caixa-preta, em vez de aceitar \"foi o algoritmo\" como resposta.`,
      pausa: { pergunta: "Se os dados forem corrigidos, o problema acaba?", resposta: "Para os autores, não. Dados melhores ajudam, mas a sociedade que os gera continua racializada, e o objetivo do sistema continua o mesmo. Faltam regulação, participação de quem é afetado e mudança fora da máquina." },
    },
  ],
  workedExamples: [
    {
      statement:
        "Uma empresa treina um modelo de triagem de currículos com as contratações dos últimos 15 anos. Nesse período, a maioria dos contratados para cargos técnicos era de homens brancos. O modelo não recebe raça nem gênero como entrada. Ele pode discriminar? Analise com os conceitos do texto.",
      steps: [
        "Dados: o histórico de contratações é o \"espelho\" da sociedade de que o texto fala. Se as decisões passadas foram enviesadas, o padrão aprendido também é.",
        "Retirar raça e gênero não basta. Bairro, escola, hobbies e até termos do currículo funcionam como variáveis substitutas (proxies) e carregam a mesma informação.",
        "Pesos: o modelo atribui mais peso aos traços comuns aos contratados de antes, reproduzindo o padrão de quem já estava lá.",
        "Opacidade: o candidato rejeitado só vê a saída (\"não selecionado\") e não tem como contestar o critério.",
        "Escala: um recrutador enviesado afeta dezenas de pessoas, e o sistema afeta milhares, \"de forma mais rápida e silenciosa\".",
        "Resposta dos marcos de IA de confiança: auditar os dados e as taxas de erro por grupo (testes e validação), explicar os critérios (explicabilidade), ter governança e equipes diversas. E, segundo os autores, mudar as práticas de contratação que geraram os dados.",
      ],
      answer:
        "Sim, pode. O viés vem dos dados históricos e de variáveis substitutas, não de um campo \"raça\". A correção exige auditoria e explicação, mas também mudança social e institucional, porque a técnica sozinha não resolve.",
      porque: { pergunta: "Por que tirar raça e gênero dos dados não impede a discriminação?", resposta: "Porque outras informações contam a mesma história: bairro, escola, atividades. O modelo procura o que separa contratados de não contratados, e acha de novo o mesmo grupo por outro caminho." },
    },
    {
      statement:
        "Num debate, um colega diz: \"Algoritmo é matemática, e matemática não tem preconceito. Se o sistema erra mais com pessoas negras, é só coletar mais dados e pronto.\" Responda com os argumentos de Oliveira e Cerqueira e conecte com Dagnino.",
      steps: [
        "Identifique a premissa: é a tese da **neutralidade** da técnica, a mesma que Dagnino critica com a imagem da espada.",
        "Origem dos vieses: o texto mostra que eles vêm de dados, pesos, categorias e preceitos de quem constrói. A matemática é aplicada sobre escolhas humanas.",
        "\"Mais dados\" ajuda na representatividade, mas não resolve se os dados reproduzem uma sociedade racializada, nem se o objetivo do sistema é reter atenção e lucrar.",
        "Contexto histórico: o comportamento racista vem também do que a IA aprende com usuários, numa sociedade marcada pela escravidão e pelo pós-abolição.",
        "Conclusão dos autores: solução puramente técnica não basta. São necessárias inclusão de grupos afetados, governança e regulação.",
        "Ponte com Dagnino: a C&T reflete os valores da sociedade que a produz. Mudar só a \"ferramenta\" sem mudar quem decide e para quê é como pôr autogestão numa fábrica com tecnologia convencional.",
      ],
      answer:
        "A técnica não é neutra: carrega dados, objetivos e escolhas sociais. Mais dados são necessários, mas insuficientes. É preciso incluir grupos afetados, auditar, explicar e regular.",
      porque: { pergunta: "Por que \"é só matemática\" não responde à crítica?", resposta: "Porque a conta é feita sobre escolhas de pessoas: que dados juntar, o que contar como acerto, quanto pesa cada erro. A matemática segue essas escolhas sem avisar quais foram." },
    },
  ],
  simulation: {
    id: "acuracia-grupos",
    prompt:
      "Um sistema anuncia quase 97 % de acerto. **Preveja** quanto ele pode errar para o grupo que quase não aparece na base de teste; depois mexa na composição do teste e do treino, separadamente, e veja qual das duas muda o sistema e qual só muda o número anunciado.",
  },
  moreSimulations: [
    {
      id: "variavel-substituta",
      prompt:
        "Um modelo de seleção sem a coluna \"grupo\". **Preveja** se tirar a coluna deixa as aprovações iguais; depois leve a segregação entre os bairros de 0 a 100 % e veja quando a diferença aparece.",
    },
    {
      id: "ciclo-retroalimentacao",
      prompt:
        "Dois bairros com a mesma taxa real de ocorrências e um sistema que manda patrulhas para onde há mais registros. **Preveja** se a divisão se corrige sozinha; depois mude a concentração k e a diferença inicial.",
    },
  ],
  historia: {
    marcos: [
      { quando: "1888", titulo: "Uma abolição sem o dia seguinte", texto: "Em 13 de maio o Brasil acaba com a escravidão, depois de mais de três séculos e meio, o último país das Américas a fazê-lo. O que veio foi controle: criminalização da capoeira e do samba, apoiada no racismo científico da época. Para Oliveira e Cerqueira, é nessa sociedade que os dados de hoje foram gerados." },
      { quando: "1976", titulo: "Weizenbaum avisa cedo", texto: "No livro *Computer power and human reason*, o cientista da computação Joseph Weizenbaum diz que o viés pode vir dos dados e também do modo como o programa é escrito. Um programa, para ele, é um conjunto de regras feito por gente, que impõe um jeito de resolver o problema." },
      { quando: "1988", titulo: "A pergunta em forma de samba", texto: "No centenário da Abolição, a Mangueira leva para a avenida um enredo que pergunta se a liberdade foi realidade ou ilusão. Os autores usam o samba como epígrafe: o que ele cantava sobre a rua, eles perguntam sobre o código." },
      { quando: "2016", titulo: "O risco que errava para um lado", texto: "A ProPublica investiga o COMPAS, programa que tribunais dos Estados Unidos usavam para prever reincidência. A taxa geral de acerto era parecida entre os grupos, mas réus negros eram marcados por engano como de alto risco quase duas vezes mais que réus brancos. Desde então, a pesquisa sobre justiça em algoritmos disparou." },
      { quando: "2018", titulo: "Gender Shades", texto: "Joy Buolamwini e Timnit Gebru testam sistemas comerciais que adivinham o gênero por fotos. Para homens de pele clara, o erro fica abaixo de 1 %; para mulheres de pele escura, chega a 34,7 %. A média alta escondia isso, e só apareceu quando alguém separou os números por grupo." },
      { quando: "Julho de 2018", titulo: "Parlamentares na lista de presos", texto: "A ACLU, uma organização de direitos civis, passa fotos do Congresso dos Estados Unidos por um serviço comercial de reconhecimento facial. Ele confunde 28 parlamentares com fotos de pessoas presas, e os não brancos aparecem mais do que a sua proporção." },
      { quando: "2019–2021", titulo: "As primeiras regras", texto: "A Comissão Europeia publica em 2019 os três pilares de uma IA de confiança: legal, ética e sólida. O Brasil lança a sua estratégia de inteligência artificial em 2021. Os autores acham necessário, e insuficiente: a técnica não corrige sozinha a sociedade que a alimenta." },
    ],
    alegorias: [
      { titulo: "O estagiário que só imita", texto: "Um estagiário aprende o serviço olhando quinze anos de decisões do setor. Ninguém lhe diz *prefira estes*. Ele percebe o padrão e o repete, com zelo e mais depressa. Se as decisões eram injustas, ele fica injusto sem nunca ter ouvido uma ordem.", ondeFalha: "o estagiário pode estranhar, perguntar ou se recusar. O modelo não estranha nada. E um estagiário atende dezenas de pessoas, enquanto o sistema atende milhões do mesmo jeito e no mesmo dia." },
      { titulo: "A régua feita num só tamanho", texto: "Uma fábrica testa cadeiras com pessoas de uma altura só. A nota média de conforto é ótima. Quem tem outra altura sente dor, e o relatório não mostra, porque a média foi tirada de quem estava na sala. Separar as notas por grupo é o que revela o problema.", ondeFalha: "consertar a cadeira resolve a cadeira. Com algoritmos, corrigir a amostra não basta se o sistema foi feito para vigiar um grupo: ele passaria a vigiar com mais precisão." },
    ],
  },
  mindmap: {
    label: "Modulação algorítmica",
    note: "Sistemas técnicos reproduzem estruturas sociais racializadas.",
    children: [
      {
        label: "Origem dos vieses",
        note: "Onde o racismo entra no sistema.",
        children: [
          { label: "Dados", note: "Pouco representativos ou históricos." },
          { label: "Pesos e categorias", note: "Escolhas de quem constrói." },
          { label: "Usuários", note: "A IA espelha a sociedade." },
        ],
      },
      { label: "Opacidade", note: "Só se vê entrada e saída: difícil contestar." },
      {
        label: "Raízes históricas",
        note: "Escravidão, pós-abolição, capitalismo.",
        children: [
          { label: "Racismo estrutural", note: "Naturaliza a discriminação no cotidiano." },
          { label: "Atenção = lucro", note: "O algoritmo otimiza retenção." },
        ],
      },
      {
        label: "IA de confiança",
        note: "Legal, ética e sólida.",
        children: [
          { label: "Métodos técnicos", note: "Explicação, testes, X-by-design." },
          { label: "Não técnicos", note: "Regulação, governança, diversidade." },
          { label: "Técnica não basta", note: "Incluir grupos afetados e letramento." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Achar que o algoritmo só é racista se alguém programou isso de propósito. O argumento é estrutural: dados e objetivos reproduzem a sociedade sem precisar de intenção.",
    "Achar que tirar a variável \"raça\" do modelo resolve. Outras variáveis carregam a mesma informação, e o viés pode estar nos dados históricos.",
    "Reduzir a solução a \"mais dados\" ou \"um modelo melhor\". O texto conclui que solução puramente técnica não elimina o racismo estrutural.",
    "Tratar a escravidão como passado sem efeito. O texto liga pós-abolição, criminalização da cultura negra e racismo estrutural ao presente digital.",
    "Ver os escravizados como passivos. O texto valoriza as redes de solidariedade, a família escrava e a resistência, o diálogo entre macro e micro-história.",
  ],
  curiosities: [
    "No Gender Shades (Buolamwini e Gebru, 2018), o erro de classificação de gênero chegou a 34,7 % para mulheres de pele escura, contra no máximo 0,8 % para homens de pele clara, em sistemas comerciais de grandes empresas.",
    "Os autores escrevem \"escravizado\" e \"escravizador\", e não \"escravo\" e \"senhor\", para reforçar que a condição era imposta, e não uma identidade.",
    "Em 1988, no centenário da Abolição, a Mangueira desfilou com o samba \"100 anos de liberdade, realidade ou ilusão?\". O texto o usa como epígrafe para a pergunta \"por que o algoritmo é racista?\".",
    "Um dos autores, Diego Cerqueira, é engenheiro de software e trabalhou no ITS Rio e no Ceweb.br do NIC.br. É um texto escrito a quatro mãos por um historiador e um engenheiro.",
  ],
  applications: [
    {
      title: "Auditar um modelo antes de publicar",
      text: "Em vez de reportar só a acurácia média, separe as métricas por grupo (gênero, cor, idade, região) e compare as taxas de erro. Foi esse o método do Gender Shades. Uma média alta pode esconder um grupo com erro dezenas de vezes maior. Documentar a composição do dataset e os limites de uso (datasheets e model cards) torna o sistema contestável.",
    },
    {
      title: "Reconhecimento facial em segurança pública",
      text: "Quando um sistema com erro maior para pessoas negras é usado para abordar suspeitos, o \"erro\" vira abordagem, detenção ou processo para um grupo específico. É o que Bianca Kremer descreve. Por isso o debate não é só técnico (melhorar o modelo), mas de governança: se o sistema deve ser usado, por quem, com que supervisão e com que direito de contestação.",
    },
  ],
  quiz: [
    {
      id: "modulacao-algoritmica-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Por que a opacidade dos sistemas de decisão automatizada é um problema central?",
      options: [
        "Porque torna os sistemas mais lentos.",
        "Porque impede que o sistema aprenda.",
        "Porque, conhecendo só a entrada e a saída, quem é afetado não consegue entender nem contestar a decisão, e a prestação de contas fica comprometida.",
        "Porque o código-fonte é sempre secreto por lei.",
      ],
      correct: 2,
      explanation:
        "O texto fala de sistemas \"dos quais se conhece apenas a entrada e a saída\", o que torna a decisão opaca aos afetados e dificulta a accountability. As outras opções confundem opacidade com desempenho, com aprendizado ou com uma regra jurídica que não existe.",
    },
    {
      id: "modulacao-algoritmica-q4",
      kind: "mcq",
      nivel: 1,
      prompt: "Os três pilares de uma IA de confiança, segundo a Comissão Europeia citada no texto, são:",
      options: [
        "rápida, barata e precisa",
        "legal, ética e sólida (técnica e socialmente)",
        "aberta, gratuita e descentralizada",
        "explicável, auditável e lucrativa",
      ],
      correct: 1,
      explanation:
        "Legal (respeita a lei), ética (princípios e valores) e sólida, porque mesmo com boa intenção pode causar dano não intencional. As demais misturam critérios de mercado ou de licença. A última mistura dois métodos técnicos com lucro, que não é pilar.",
    },
    {
      id: "modulacao-algoritmica-q9",
      kind: "mcq",
      nivel: 1,
      prompt: "No texto, o que é aprendizado de máquina?",
      options: [
        "A abordagem de IA mais bem-sucedida, em que o sistema aprende por inferência a partir de um conjunto de dados, com técnicas estatísticas.",
        "Um programa em que cada regra é escrita à mão pelo programador.",
        "Um robô que aprende sozinho, sem precisar de dados.",
        "O nome dado ao armazenamento de dados na Web 2.0.",
      ],
      correct: 0,
      explanation:
        "É a definição que o texto usa, a partir de Das e Behera. Por isso os dados importam tanto: o que o modelo aprende vem deles. Regras escritas à mão são justamente o que o aprendizado de máquina substitui, e nenhum sistema aprende sem dados.",
    },
    {
      id: "modulacao-algoritmica-q11",
      kind: "mcq",
      nivel: 1,
      prompt: "Por que os autores escrevem \"escravizado\" no lugar de \"escravo\"?",
      options: [
        "Para diferenciar a escravidão brasileira da africana.",
        "Porque \"escravo\" é um termo técnico de computação.",
        "Porque a norma da ABNT exige.",
        "Para reforçar que a condição era imposta, compulsória, e não uma identidade.",
      ],
      correct: 3,
      explanation:
        "As notas do texto dizem que a troca reforça o caráter compulsório da condição; pelo mesmo motivo usam \"escravizador\" no lugar de \"senhor\". As outras opções inventam motivos técnicos ou normativos.",
    },
    {
      id: "modulacao-algoritmica-q1",
      kind: "mcq",
      nivel: 2,
      prompt: "Segundo Oliveira e Cerqueira, o comportamento racista identificado na IA é fruto:",
      options: [
        "exclusivamente da intenção de programadores racistas.",
        "não só da arquitetura construída por quem a projetou, mas também do que ela aprende com os usuários: ela espelha a sociedade.",
        "de falhas aleatórias de hardware.",
        "apenas de dados insuficientes, que se resolvem coletando mais dados.",
      ],
      correct: 1,
      explanation:
        "É a premissa declarada do texto: a IA reproduz tanto a visão de quem a constrói quanto o cotidiano social que aprende. A primeira opção exige intenção, mas o argumento é estrutural. A quarta reduz tudo a quantidade de dados, quando o problema inclui o que os dados refletem e o objetivo do sistema.",
    },
    {
      id: "modulacao-algoritmica-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a ligação que o texto faz entre capitalismo e personalização algorítmica?",
      options: [
        "Nenhuma: a personalização é uma escolha técnica neutra.",
        "As plataformas personalizam para proteger a privacidade.",
        "O algoritmo busca reter a atenção do usuário, porque tempo de uso vira propaganda e lucro; o caráter econômico está embutido na customização.",
        "A personalização foi criada para combater o racismo.",
      ],
      correct: 2,
      explanation:
        "Oliveira e Cerqueira: \"O algoritmo quer reter a atenção do usuário, ou seja, seu tempo. Tempo é dinheiro.\" O texto liga isso ao capitalismo de vigilância (Zuboff) e à história de capitalismo e escravidão (Williams). Tratar a personalização como neutra é o mito que o texto desmonta.",
    },
    {
      id: "modulacao-algoritmica-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual destes é um método NÃO técnico para uma IA de confiança?",
      options: [
        "Diversidade e equipes de concepção inclusivas",
        "Testes e validação",
        "Métodos de explicação",
        "Indicadores de qualidade de serviço",
      ],
      correct: 0,
      explanation:
        "Diversidade nas equipes está entre os oito métodos não técnicos, ao lado de regulamentação, códigos de conduta, certificação, governança, educação e participação social. Explicação, testes e indicadores estão entre os cinco técnicos.",
    },
    {
      id: "modulacao-algoritmica-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "A conclusão central de Oliveira e Cerqueira é que:",
      options: [
        "com regulação adequada, o problema está resolvido.",
        "a IA deve ser proibida.",
        "basta treinar modelos maiores.",
        "soluções tecnológicas não bastam; é preciso combater o racismo estrutural, começando por incluir grupos historicamente excluídos na construção da tecnologia.",
      ],
      correct: 3,
      explanation:
        "As considerações finais dizem que soluções baseadas em tecnologia não são suficientes e defendem mudança \"de dentro para fora\", com inclusão de pessoas pretas, periféricas, mulheres, pessoas trans, PCD e LGBTQIAP+. A regulação aparece no texto, mas como parte, não como solução completa. Proibir a IA não é proposto.",
    },
    {
      id: "modulacao-algoritmica-q7",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Por que o texto recorre à história da escravidão e do pós-abolição para falar de algoritmos?",
      options: [
        "Para mostrar que algoritmos existem desde o século XIX.",
        "Porque o racismo algorítmico reflete um passado que atravessa o cotidiano racializado. Criminalização, racismo científico e racismo estrutural continuam nos dados e nas práticas que os sistemas aprendem.",
        "Porque a abolição foi causada pela tecnologia.",
        "Como digressão sem relação com o argumento.",
      ],
      correct: 1,
      explanation:
        "A história funciona como \"elemento contextualizador\": o racismo nunca deixou de estar presente, e o digital o transpõe em escala. A terceira opção é determinismo tecnológico, justamente o tipo de explicação que o curso critica.",
    },
    {
      id: "modulacao-algoritmica-q8",
      kind: "mcq",
      nivel: 3,
      prompt:
        "Conectando com Dagnino: dizer que \"algoritmo é só matemática, portanto neutro\" é um exemplo de:",
      options: [
        "adequação sociotécnica",
        "conflito aberto",
        "tese da neutralidade da C&T, criticada pelos dois textos",
        "tecnologia social",
      ],
      correct: 2,
      explanation:
        "É a imagem da espada, que serviria a qualquer um. Os dois textos mostram que a técnica carrega os valores e as estruturas da sociedade que a produz e que a alimenta com dados. Adequação sociotécnica é justamente a resposta a essa tese, não um exemplo dela.",
    },
    {
      id: "modulacao-algoritmica-q10",
      kind: "num",
      nivel: 3,
      prompt:
        "A base de teste de um sistema de reconhecimento tem 90 % de pessoas do grupo A e 10 % do grupo B. O sistema erra 1 % das vezes para A e 23 % para B. Qual acurácia média ele anuncia, em %?",
      answer: 96.8,
      tolerance: 0.002,
      unit: "%",
      explanation:
        "Erro médio = 0,9 × 1 % + 0,1 × 23 % = 0,9 % + 2,3 % = 3,2 %, então a acurácia é 96,8 %. Um número perto de 97 % convive com um erro 23 vezes maior para um grupo, porque a média pesa pela composição da base. Numa população meio a meio, a mesma máquina acertaria só 88 %. É o que o Gender Shades mostrou ao separar as métricas por grupo.",
    },
    {
      id: "modulacao-algoritmica-q12",
      kind: "mcq",
      nivel: 4,
      prompt: "Bianca Kremer diz que, \"mesmo que essa tecnologia erre, ela está acertando alguém\". O que a frase quer dizer?",
      options: [
        "Que os erros não se distribuem ao acaso: recaem sobre um grupo bem definido e reforçam a persecução penal e o superencarceramento da população negra.",
        "Que todo erro de um sistema é compensado por um acerto em outro caso.",
        "Que a tecnologia acerta na média, e por isso pode ser usada.",
        "Que o erro é sempre culpa do usuário, e não do sistema.",
      ],
      correct: 0,
      explanation:
        "O \"acertar alguém\" é atingir. Como as tecnologias são produzidas por pessoas de raça e classe bem definidas, o erro tem endereço. A terceira opção é exatamente o raciocínio da média que esconde o grupo prejudicado.",
    },
    {
      id: "modulacao-algoritmica-q13",
      kind: "num",
      nivel: 4,
      prompt:
        "Um modelo de seleção não recebe a coluna \"grupo\", só o bairro. Ele aprendeu do histórico a aprovar 40 % dos candidatos do bairro X e 10 % dos do bairro Y. Se 20 % dos candidatos do grupo B moram em X, qual é a taxa de aprovação do grupo B, em %?",
      answer: 16,
      tolerance: 0.02,
      unit: "%",
      explanation:
        "0,2 × 40 % + 0,8 × 10 % = 8 % + 8 % = 16 %. Se 80 % do grupo A mora em X, o grupo A tem 0,8 × 40 % + 0,2 × 10 % = 34 %. O bairro funciona como variável substituta do grupo: tirar a coluna não tirou o padrão dos dados.",
    },
    {
      id: "modulacao-algoritmica-q14",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Uma empresa audita seu modelo de policiamento preditivo, iguala as taxas de erro entre grupos e publica a documentação. O sistema continua sendo usado para decidir onde patrulhar, em bairros que já eram os mais vigiados. Pelo texto, isso basta?",
      options: [
        "Sim: com erro igual entre grupos, o sistema ficou neutro.",
        "Não: os métodos técnicos ajudam, mas os dados registram onde a polícia já olhava, e o uso reproduz a seletividade penal. É preciso governança, participação dos afetados e combate ao racismo estrutural.",
        "Sim, desde que o código seja aberto.",
        "Não, e a única saída é proibir qualquer IA na segurança pública.",
      ],
      correct: 1,
      explanation:
        "O texto conclui que soluções baseadas em tecnologia não bastam e cita as listas preditivas de Amsterdam como caso. Testes e documentação são métodos técnicos; faltam os não técnicos: responsabilização, participação, regulação. Proibir não é a proposta dos autores, e código aberto não resolve dado enviesado.",
    },
    {
      id: "modulacao-algoritmica-q15",
      kind: "mcq",
      nivel: 5,
      prompt:
        "Juntando Sen e Oliveira e Cerqueira: um sistema automatizado nega um benefício social, e a pessoa só recebe a mensagem \"negado\", sem saber por quê nem a quem recorrer. Que privação de liberdade, no sentido de Sen, a opacidade produz?",
      options: [
        "Uma privação de processo: a pessoa não consegue contestar nem participar da decisão, e é tratada como paciente, não como agente, além de poder perder a oportunidade real que o benefício daria.",
        "Nenhuma, se a decisão estiver certa: para Sen só o resultado conta.",
        "Só uma privação de renda, resolvida pagando o benefício depois.",
        "Nenhuma, porque Sen trata só de fome e democracia.",
      ],
      correct: 0,
      explanation:
        "Sen diz que processos e oportunidades contam, e que a pessoa deve ser agente. A opacidade de quem só vê entrada e saída tira a possibilidade de entender e contestar, mesmo que o resultado estivesse certo. Reduzir tudo à renda é o erro que Sen critica no próprio capítulo.",
    },
  ],
  problemIds: [],
};
