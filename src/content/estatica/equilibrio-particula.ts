import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "equilibrio-particula",
  title: "Equilíbrio de uma partícula",
  summary: "Uma partícula está em equilíbrio quando a soma vetorial das forças sobre ela é nula; o diagrama de corpo livre transforma isso em equações.",
  objectives: [
    "Desenhar o diagrama de corpo livre (DCL) de uma partícula isolando-a de cabos, molas e apoios",
    "Escrever e resolver ΣFx = 0 e ΣFy = 0 para até duas incógnitas",
    "Calcular a força em molas lineares a partir da deformação (F = k·s)",
    "Explicar por que a tração em cabos quase horizontais cresce sem limite",
    "Montar ΣF = 0 em 3D usando vetores unitários dos cabos",
  ],
  prerequisites: ["vetores-forca"],
  antes: [
    { tema: "Componentes de uma força", lembrete: "Com o ângulo medido da horizontal, Fx = F·cos θ e Fy = F·sen θ. O sinal diz o lado." },
    { tema: "Peso", lembrete: "W = m·g, para baixo, com g = 9,81 m/s². Uma massa de 10 kg pesa 98,1 N." },
    { tema: "Sistema de duas equações", lembrete: "Isole uma incógnita numa equação e ponha na outra." },
  ],
  hook: {
    question: `Um quadro de 50 N está pendurado por um fio que passa por um prego. Você estica o fio até que os dois lados fiquem quase horizontais, a 5° da horizontal. A tração no fio fica **maior ou menor que 50 N**? Quanto, aproximadamente?`,
    answer: `Muito maior: cerca de **287 N**, quase 6 vezes o peso. Só as componentes verticais das trações seguram o quadro:

$$ 2\\,T \\operatorname{sen} 5^\\circ = 50\\ \\text{N} \\;\\Rightarrow\\; T = \\dfrac{50}{2 \\cdot 0{,}0872} \\approx 287\\ \\text{N}

Quando o ângulo tende a zero, sen θ → 0 e T → ∞. Por isso nenhum varal, cabo de energia ou corda de alpinismo pode ficar perfeitamente reto sob carga.`,
  },
  sections: [
    {
      title: "Condição de equilíbrio",
      body: `**Partícula** é um modelo: todas as forças atuam no mesmo ponto (forças concorrentes), então o corpo não tende a girar e só a translação importa. Pela 1ª lei de Newton, ela está em equilíbrio (em repouso ou em MRU) se e somente se:

$$ \\sum \\mathbf F = 0

Em componentes:

$$ \\text{2D: } \\sum F_x = 0,\\ \\sum F_y = 0 \\qquad \\text{3D: } \\sum F_x = 0,\\ \\sum F_y = 0,\\ \\sum F_z = 0

Cada equação escalar resolve no máximo **uma** incógnita. Logo, uma partícula em 2D admite até 2 incógnitas; em 3D, até 3. Se houver mais, o problema não é resolúvel só com estática.

> O modelo serve para nós de cabos, anéis, ganchos e qualquer corpo cujas forças passem por um único ponto.`,
    },
    {
      title: "Diagrama de corpo livre (DCL)",
      body: `O DCL é o passo que decide se o problema dá certo. Procedimento:

1. **Isole** a partícula: desenhe-a solta, sem cabos, apoios ou vizinhos.
2. **Substitua** cada vínculo cortado pela força que ele exerce **sobre** a partícula.
3. Inclua o **peso** (W = m·g, vertical para baixo) e cargas conhecidas com valor.
4. Incógnitas recebem letra e um sentido arbitrado; se a resposta sair negativa, o sentido real é o oposto.
5. Desenhe os **eixos** e anote os ângulos com o eixo de referência.

Entram só forças **externas que atuam sobre** o corpo isolado. Forças que a partícula exerce nos outros (reações de Newton) ficam no DCL do outro corpo.

> Sem DCL, sem equação. Em prova, o DCL costuma valer parte dos pontos.`,
      pausa: { pergunta: "Dois cabos seguram uma lâmpada num nó. No DCL do nó entra a força que ele faz nos cabos?", resposta: "Não. Entram só as forças que agem sobre o nó: o peso da lâmpada e a tração de cada cabo. A força do nó nos cabos é a reação, e fica no DCL de cada cabo." },
    },
    {
      title: "Cabos, polias e molas",
      body: `**Cabo (ou fio) ideal:** sem massa e inextensível. Só **puxa** (tração T ≥ 0), sempre ao longo do próprio cabo, afastando-se da partícula.

**Polia ideal** (sem atrito, sem massa): só muda a direção do cabo; a tração é a **mesma** dos dois lados. Um mesmo cabo contínuo tem uma única incógnita T.

**Mola linear:** a força é proporcional à **deformação** s, medida em relação ao comprimento natural l₀:

$$ F = k\\,s \\qquad s = l - l_0

- k é a rigidez, em N/m.
- s > 0: mola esticada, puxa; s < 0: comprimida, empurra.

> O erro comum com molas é usar o comprimento total l no lugar da deformação l − l₀.`,
      pausa: { pergunta: "Um fio passa por uma polia ideal, e de um lado a tração é 80 N. Quanto é do outro?", resposta: "80 N. A polia sem atrito e sem massa só muda a direção do fio. Com atrito, os dois lados seriam diferentes." },
    },
    {
      title: "Resolvendo em 2D",
      body: `Com o DCL pronto, projete cada força nos eixos e escreva:

$$ \\sum F_x = 0 \\qquad \\sum F_y = 0

Para um peso W pendurado por dois cabos que formam θ₁ e θ₂ **com a horizontal** (um de cada lado):

$$ T_1 \\cos\\theta_1 = T_2 \\cos\\theta_2 \\qquad T_1 \\operatorname{sen}\\theta_1 + T_2 \\operatorname{sen}\\theta_2 = W

Resolvendo:

$$ T_1 = \\dfrac{W \\cos\\theta_2}{\\operatorname{sen}(\\theta_1 + \\theta_2)} \\qquad T_2 = \\dfrac{W \\cos\\theta_1}{\\operatorname{sen}(\\theta_1 + \\theta_2)}

Leituras importantes:

- O cabo mais **inclinado** (mais perto da vertical) carrega **mais** carga.
- Se θ₁ + θ₂ → 0 (cabos horizontais), o denominador → 0 e as trações explodem.
- Escolha eixos alinhados com incógnitas para que cada equação tenha só uma delas, quando possível.`,
      pausa: { pergunta: "Um peso está em dois cabos, um a 20° e o outro a 70° da horizontal. Qual puxa mais?", resposta: "O de 70°. As partes horizontais têm de ser iguais, T₁·cos 20° = T₂·cos 70°, e como cos 70° é menor, T₂ precisa ser maior. O cabo mais perto da vertical carrega mais." },
    },
    {
      title: "Equilíbrio em 3D",
      body: `Em 3D, escreva cada força como vetor cartesiano. Para um cabo de A até B com tração desconhecida T:

$$ \\mathbf F = T\\,\\mathbf u_{AB} = T\\,\\dfrac{\\mathbf r_{AB}}{|\\mathbf r_{AB}|}

Some tudo e iguale cada componente a zero:

$$ \\sum F_x = 0 \\qquad \\sum F_y = 0 \\qquad \\sum F_z = 0

Isso dá um sistema linear 3×3 nas trações. Resolva por substituição, Cramer ou matriz.

- Use vetores posição com coordenadas dos pontos; evite ângulos 3D sempre que possível.
- Uma força vertical conhecida (o peso) entra só em z: W = −m·g **k**.
- Se a solução de uma tração sair negativa, o cabo teria que empurrar: a geometria não é viável com cabos.

> Verificação rápida: a soma dos módulos das trações nunca é menor que o peso sustentado.`,
    },
  ],
  workedExamples: [
    {
      statement: `Uma carga de massa 100 kg está pendurada no nó A por dois cabos: AB faz 30° com a horizontal (à esquerda) e AC faz 60° com a horizontal (à direita). Determine as trações. Use g = 9,81 m/s².`,
      steps: [
        `Peso: W = 100·9,81 = 981 N.`,
        `**DCL do nó A:** W para baixo; T_AB apontando para cima e para a esquerda a 30° da horizontal; T_AC para cima e para a direita a 60° da horizontal. Eixos x para a direita, y para cima.`,
        `ΣFx = 0: −T_AB·cos 30° + T_AC·cos 60° = 0 ⇒ T_AC = T_AB·cos 30°/cos 60° = 1,732·T_AB.`,
        `ΣFy = 0: T_AB·sen 30° + T_AC·sen 60° − 981 = 0.`,
        `Substituindo: 0,5·T_AB + 1,732·0,866·T_AB = 981 ⇒ 2,0·T_AB = 981 ⇒ T_AB = 490,5 N.`,
        `T_AC = 1,732·490,5 = 849,6 N. Confere com a fórmula T₂ = W·cos 30°/sen 90° = 849,6 N.`,
        `Interpretação: o cabo a 60° (mais vertical) leva a maior parte da carga.`,
      ],
      answer: `T_AB = 490,5 N e T_AC ≈ 849,6 N.`,
      porque: { pergunta: "Por que a soma das trações, 1340 N, é maior que o peso, 981 N?", resposta: "Porque parte de cada tração é horizontal e não ajuda a segurar o peso: uma cancela a outra. Só as partes verticais somam 981 N." },
    },
    {
      statement: `Uma luminária de 10 kg está presa ao nó A. Do nó sai um cabo AC a 30° acima da horizontal, para a esquerda, e uma mola AB horizontal, para a direita, com k = 500 N/m e comprimento natural 0,40 m. Determine a tração no cabo e o comprimento esticado da mola.`,
      steps: [
        `Peso: W = 10·9,81 = 98,1 N.`,
        `**DCL do nó A:** W para baixo; T_AC para cima e para a esquerda a 30°; F_mola horizontal para a direita (mola esticada puxa).`,
        `ΣFy = 0: T_AC·sen 30° − 98,1 = 0 ⇒ T_AC = 196,2 N.`,
        `ΣFx = 0: F_mola − T_AC·cos 30° = 0 ⇒ F_mola = 196,2·0,866 = 169,9 N.`,
        `Deformação: s = F/k = 169,9/500 = 0,340 m.`,
        `Comprimento esticado: l = l₀ + s = 0,40 + 0,34 = 0,74 m.`,
      ],
      answer: `T_AC = 196,2 N; a mola fica com aproximadamente 0,74 m (deformação de 0,34 m).`,
      porque: { pergunta: "Por que começar por ΣFy, e não por ΣFx?", resposta: "Porque em y só aparece uma incógnita, T_AC: a mola é horizontal e não entra. Achada a tração, ΣFx também fica com uma incógnita só. Começar por x deixaria duas incógnitas numa equação." },
    },
  ],
  simulation: {
    id: "equilibrio-cabos",
    prompt: `Antes de mexer: com os dois cabos quase horizontais (θ₁ = θ₂ = 5°), a tração fica maior ou menor que o peso? E se um cabo estiver a 80° e o outro a 20°, qual carrega mais? Anote as previsões, teste na simulação e explique com ΣFy = 0 por que T cresce sem limite quando os ângulos → 0.`,
  },
  historia: {
    marcos: [
      { quando: "Século III a.C.", titulo: "Arquimedes e o navio", texto: "Plutarco conta que Arquimedes moveu sozinho um navio carregado, com um sistema de polias, para mostrar ao rei Hierão quanto uma força pode ser multiplicada. Verdade ou lenda, o truque é o deste tópico: cada trecho do mesmo cabo puxa com a mesma tração, e vários trechos somam." },
      { quando: "1586", titulo: "Stevin proíbe o movimento perpétuo", texto: "Simon Stevin apoia uma corrente de esferas em duas rampas de inclinações diferentes e pergunta para que lado ela anda. Para nenhum, porque andaria para sempre. É um equilíbrio deduzido sem medir nada: na rampa mais íngreme, menos esferas seguram mais esferas." },
      { quando: "1660", titulo: "Hooke e a mola", texto: "Robert Hooke descobre que a deformação de uma mola é proporcional à força. Com isso a força deixa de ser só uma sensação e passa a ser lida numa régua. A conta $F = k\\,s$ deste tópico é dele, com $s$ medido a partir do comprimento natural." },
      { quando: "1687", titulo: "Parado também é um caso", texto: "Nos *Principia*, Isaac Newton trata o repouso e o movimento uniforme como a mesma situação: a de resultante nula. $\\sum F = 0$ não é uma lei à parte da estática; é a segunda lei com aceleração zero." },
      { quando: "1690–1691", titulo: "O desafio do fio pendurado", texto: "Galileu achava que um fio preso pelas pontas formava uma parábola. Jakob Bernoulli lança o problema em 1690 e, no ano seguinte, Leibniz, Huygens e Johann Bernoulli respondem: é a catenária. A solução parte do equilíbrio de um pedacinho do fio, com duas trações e um peso." },
      { quando: "1725", titulo: "Varignon e o polígono funicular", texto: "Uma corda com pesos pendurados forma uma linha quebrada. Na obra de Pierre Varignon, cada nó dela é tratado como uma partícula em equilíbrio, e as trações saem do desenho. O método gráfico foi usado por gerações de engenheiros." },
      { quando: "1981", titulo: "O nó que ninguém isolou", texto: "As passarelas suspensas do hotel Hyatt Regency, em Kansas City, desabam e matam 114 pessoas. Uma mudança no detalhe dos tirantes tinha posto o dobro da carga numa porca. Desenhar o diagrama de corpo livre daquele nó mostraria isso." },
    ],
    alegorias: [
      { titulo: "Cabo de guerra a três", texto: "Três times puxam cordas presas à mesma argola, e a argola não sai do lugar. Ninguém precisa puxar igual: basta que a soma das três setas dê zero. Se um time sabe a própria força e os ângulos, consegue calcular a dos outros dois. São duas equações, $x$ e $y$, e por isso duas incógnitas.", ondeFalha: "a argola parada não prova que os times estão parados: ela poderia andar em velocidade constante, e a soma também seria zero. E, se houver quatro times desconhecidos no plano, as duas equações não bastam." },
      { titulo: "A rede esticada demais", texto: "Quem dorme em rede sabe: com os punhos frouxos, ela faz um V fundo e ninguém reclama. Esticada quase reta, os ganchos sofrem. O peso é o mesmo, mas só a parte vertical da tração o segura. Quanto mais deitada a corda, menor essa parte, e maior a tração necessária.", ondeFalha: "numa rede de verdade o tecido se deforma e distribui o peso, e o corpo não é um ponto. O modelo da partícula vale para o gancho e para o nó, não para quem está deitado." },
    ],
  },
  mindmap: {
    label: "Equilíbrio de partícula",
    note: "Forças concorrentes: basta ΣF = 0.",
    children: [
      {
        label: "ΣF = 0",
        note: "Uma equação escalar por eixo.",
        children: [
          { label: "2D: 2 equações", note: "Até 2 incógnitas." },
          { label: "3D: 3 equações", note: "Até 3 incógnitas." },
        ],
      },
      {
        label: "DCL",
        note: "Isolar, substituir vínculos por forças, incluir peso e eixos.",
        children: [{ label: "Só forças sobre o corpo", note: "A reação de Newton vai no DCL do outro corpo." }],
      },
      {
        label: "Elementos",
        note: "Modelos ideais de cabos, polias e molas.",
        children: [
          { label: "Cabo só puxa", note: "Tração ao longo do cabo, T ≥ 0." },
          { label: "Polia ideal: T igual", note: "Mesma tração dos dois lados." },
          { label: "Mola F = k·s", note: "s é a deformação, não o comprimento." },
        ],
      },
      {
        label: "Cabos rasos",
        note: "T = W/(2 sen θ) cresce quando θ → 0.",
      },
    ],
  },
  commonMistakes: [
    "Dividir o peso igualmente entre os cabos (W/2 cada) sem considerar os ângulos.",
    "Trocar seno e cosseno porque o ângulo foi dado em relação à vertical e não à horizontal.",
    "Usar o comprimento total da mola no lugar da deformação s = l − l₀.",
    "Colocar no DCL a força que a partícula faz no cabo, em vez da força que o cabo faz na partícula.",
    "Atribuir trações diferentes aos dois lados de uma polia ideal.",
  ],
  curiosities: [
    "Galileu sugeriu que um fio pendurado pelas pontas formaria uma parábola; em 1690 Jakob Bernoulli lançou o desafio e, em 1691, Leibniz, Huygens e Johann Bernoulli mostraram que a curva é a catenária (cosseno hiperbólico).",
    "Segundo Plutarco, Arquimedes teria movido sozinho um navio carregado usando um sistema de polias compostas, para demonstrar ao rei Hierão o ganho de força das polias.",
    "Em 1981, as passarelas suspensas do hotel Hyatt Regency, em Kansas City, desabaram matando 114 pessoas. Uma alteração no detalhe dos tirantes fez a porca de uma ligação suportar o dobro da carga prevista — um erro que um DCL do nó teria revelado.",
  ],
  applications: [
    {
      title: "Içamento com guindaste e lingas",
      text: `Ao içar uma viga com duas lingas presas ao gancho, a tração em cada linga é T = W/(2·sen θ), com θ medido da horizontal. Boas práticas de içamento evitam lingas com menos de 30° em relação à horizontal porque a tração dispara com lingas abertas.`,
    },
    {
      title: "Linhas de transmissão",
      text: `Cabos de energia são instalados com uma flecha (sag) calculada. Esticar demais reduz a flecha mas aumenta muito a tração nas torres e no próprio cabo, sobretudo no frio, quando o cabo encurta.`,
    },
    {
      title: "Sistemas de polias e talhas",
      text: `Uma talha com n trechos de cabo sustentando a carga (polias ideais) tem tração T = W/n em cada trecho. É o equilíbrio de partícula aplicado ao bloco móvel, base de elevadores de obra e equipamentos de resgate.`,
    },
  ],
  quiz: [
    {
      id: "equilibrio-particula-q2",
      kind: "num",
      nivel: 1,
      prompt: `Uma caixa de 200 N é sustentada por dois cabos simétricos, cada um a 45° da horizontal. Qual a tração em cada cabo?`,
      answer: 141.421,
      alternativas: ["100√2", "100", "50√2", "200√2"],
      tolerance: 0.01,
      unit: "N",
      explanation: "2·T·sen 45° = 200 ⇒ T = 100/sen 45° = 100√2 N (≈ 141 N). Responder 100 N é dividir o peso sem considerar o ângulo, e 50√2 N é multiplicar pelo seno em vez de dividir. Note que a soma das trações, 200√2 N, é maior que o peso: parte delas se cancela na horizontal.",
    },
    {
      id: "equilibrio-particula-q3",
      kind: "mcq",
      nivel: 1,
      prompt: `Um cabo passa por uma polia ideal (sem atrito e sem massa). Um lado do cabo é vertical e o outro forma 60° com a horizontal. Sobre as trações nos dois lados:`,
      options: [
        "São iguais",
        "O lado vertical tem tração maior",
        "O lado inclinado tem tração maior",
        "Dependem do raio da polia",
      ],
      correct: 0,
      explanation: `Polia ideal só muda a direção do cabo; somando momentos no eixo da polia sem atrito, T₁·r = T₂·r ⇒ T₁ = T₂. O ângulo altera a força **no eixo da polia**, não a tração. O raio cancela na equação.`,
    },
    {
      id: "equilibrio-particula-q5",
      kind: "mcq",
      nivel: 1,
      prompt: `Quantas equações escalares de equilíbrio independentes existem para uma **partícula em 3D**?`,
      options: ["2", "3", "6", "1"],
      correct: 1,
      explanation: `ΣFx = ΣFy = ΣFz = 0: três. Seis é o número para **corpo rígido** em 3D (forças + momentos); para partícula os momentos são automaticamente nulos porque todas as forças passam pelo mesmo ponto. Dois é o caso plano.`,
    },
    {
      id: "equilibrio-particula-q1",
      kind: "mcq",
      nivel: 2,
      prompt: `Um peso W é sustentado por dois cabos simétricos, cada um a **30° com a horizontal**. Qual a tração em cada cabo?`,
      options: ["W/2", "0,577·W", "W", "2·W"],
      correct: 2,
      explanation: `ΣFy = 0: 2·T·sen 30° = W ⇒ T = W/(2·0,5) = W. **W/2** ignora os ângulos (só valeria com cabos verticais). **0,577·W** = W/(2·cos 30°) é o erro de trocar seno por cosseno. **2·W** inverte a razão.`,
    },
    {
      id: "equilibrio-particula-q4",
      kind: "num",
      nivel: 2,
      prompt: `Uma mola de rigidez k = 800 N/m e comprimento natural 0,25 m está presa ao teto e sustenta, na vertical, uma massa de 4 kg em repouso. Qual o comprimento da mola? (g = 9,81 m/s²)`,
      answer: 0.299,
      tolerance: 0.01,
      unit: "m",
      explanation: `F = m·g = 39,24 N; s = F/k = 39,24/800 = 0,049 m; l = l₀ + s = 0,25 + 0,049 ≈ 0,299 m. Responder 0,049 m é dar só a deformação; responder 0,201 m é subtrair (mola sendo comprimida, mas ela está esticada).`,
    },
    {
      id: "equilibrio-particula-q7",
      kind: "mcq",
      nivel: 2,
      prompt: `No DCL de um anel que sustenta um peso por meio de três cabos, quais forças devem aparecer?`,
      options: [
        "As forças que o anel exerce sobre os três cabos",
        "Só o peso, porque as trações são incógnitas",
        "As trações dos cabos e também as forças internas do metal do anel",
        "As trações dos três cabos atuando sobre o anel, saindo do anel ao longo de cada cabo",
      ],
      correct: 3,
      explanation: `O DCL mostra forças **sobre** o corpo isolado; cada cabo puxa o anel na direção do cabo, afastando-se dele. As forças que o anel faz nos cabos são o par ação-reação e vão no DCL dos cabos. Forças internas se cancelam aos pares e não entram. Incógnitas também são desenhadas, com letra.`,
    },
    {
      id: "equilibrio-particula-q6",
      kind: "num",
      nivel: 3,
      prompt: `Um peso de 500 N pende de dois cabos: o cabo 1 a 30° da horizontal (à esquerda) e o cabo 2 a 60° da horizontal (à direita). Qual a tração **no cabo 1**?`,
      answer: 250,
      tolerance: 0.01,
      unit: "N",
      explanation: `T₁ = W·cos θ₂/sen(θ₁ + θ₂) = 500·cos 60°/sen 90° = 250 N. O cabo 2, mais vertical, leva T₂ = 500·cos 30° ≈ 433 N. Responder 433 N é trocar os cabos (achar que o cabo de ângulo menor carrega mais); 250 N vem de ΣFx e ΣFy juntos.`,
    },
    {
      id: "equilibrio-particula-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Um varal com uma camiseta no meio é esticado cada vez mais, até quase ficar reto. O que acontece com a tração?",
      options: [
        "Cresce sem limite: T = W/(2·sen θ), e θ vai a zero",
        "Tende à metade do peso da camiseta",
        "Diminui, porque o varal cede menos",
        "Tende ao peso da camiseta",
      ],
      correct: 0,
      explanation:
        "Só a parte vertical das trações segura o peso: 2T·sen θ = W. Com θ pequeno, essa parte é uma fração mínima de T, e T precisa ser enorme. Por isso nenhum cabo com carga fica perfeitamente reto. Metade do peso seria a resposta com os cabos na vertical.",
    },
    {
      id: "equilibrio-particula-q9",
      kind: "num",
      nivel: 4,
      prompt: "Um cabo liga dois postes a 10 m um do outro, na mesma altura. Um pássaro de 50 N pousa no meio, e o cabo desce 10 cm. Qual é a tração, em N? (despreze o peso do cabo)",
      answer: 1250,
      unit: "N",
      tolerance: 0.005,
      explanation:
        "sen θ = 0,10/√(5² + 0,10²) ≈ 0,0200. T = 50/(2 × 0,0200) ≈ 1250 N, 25 vezes o peso do pássaro. Usar 10 m no lugar dos 5 m de cada lado dobra a resposta.",
    },
    {
      id: "equilibrio-particula-q10",
      kind: "num",
      nivel: 4,
      prompt: "Um bloco de 100 N está num plano inclinado liso de 30°, seguro por um cabo HORIZONTAL. Qual é a tração no cabo?",
      answer: 57.735,
      alternativas: ["100√3/3", "200√3/3", "100√3", "50"],
      unit: "N",
      tolerance: 0.003,
      explanation:
        "Ao longo do plano: T·cos 30° = 100·sen 30°, e T = 100·tan 30° = 100√3/3 N (≈ 58 N). A normal vale 100/cos 30° = 200√3/3 N, maior que o peso, porque também segura a tração. Com o cabo paralelo ao plano seriam 50 N: esse é o valor de quem não viu para onde o cabo aponta.",
    },
    {
      id: "equilibrio-particula-q11",
      kind: "num",
      nivel: 5,
      prompt: "Um peso de 1000 N pende de um anel preso por três cabos. As direções deles, a partir do anel, são (2; −1; 2), (−2; −1; 2) e (0; 3; 4), com z para cima. Qual é a tração no terceiro cabo?",
      answer: 500,
      unit: "N",
      tolerance: 0.003,
      explanation:
        "Unitários: (2; −1; 2)/3, (−2; −1; 2)/3 e (0; 3; 4)/5. Em x: T₁ = T₂ = T. Em y: −2T/3 + 3T₃/5 = 0, então T₃ = 10T/9. Em z: 4T/3 + 4T₃/5 = 1000. Substituindo, T = 450 N e T₃ = 500 N. A soma das trações, 1400 N, passa do peso: cabos inclinados também se puxam entre si.",
    },
    {
      id: "equilibrio-particula-q12",
      kind: "num",
      nivel: 5,
      prompt: "Um cabo de 10 m liga dois ganchos separados por 6 m na horizontal, um deles 2 m mais alto que o outro. Uma roldana sem atrito corre no cabo e leva um peso de 400 N. Qual é a tração no cabo, com a roldana parada?",
      answer: 250,
      unit: "N",
      tolerance: 0.005,
      explanation:
        "A tração é a mesma dos dois lados, então, para o equilíbrio horizontal, os dois trechos fazem o mesmo ângulo θ com a horizontal. Somando as projeções dos dois trechos: 10·cos θ = 6, sen θ = 0,8. Aí 2T·sen θ = 400 e T = 250 N. O desnível só muda onde a roldana para: a tração seria a mesma com os ganchos na mesma altura.",
    },
  ],
  problemIds: ["estatica-tracoes-dois-cabos", "estatica-sistema-2x2", "estatica-mola-e-cabo", "estatica-peso-maximo", "estatica-equilibrio-3d", "estatica-gauss"],
};
