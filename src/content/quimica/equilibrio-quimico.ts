import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "equilibrio-quimico",
  title: "Equilíbrio Químico",
  summary:
    "Em sistema fechado, uma reação reversível chega a um estado dinâmico descrito por K: comparar Q com K diz o sentido da reação, a tabela ICE dá as concentrações e Le Chatelier prevê as perturbações.",
  objectives: [
    "Explicar por que, no equilíbrio, as concentrações são constantes enquanto as reações direta e inversa continuam ocorrendo.",
    "Escrever Kc e Kp de reações homogêneas e heterogêneas, deixando de fora sólidos e líquidos puros.",
    "Converter Kc em Kp com Kp = Kc(RT)^Δn e ajustar K quando a equação é invertida, multiplicada ou somada.",
    "Calcular K a partir das concentrações de equilíbrio e as concentrações de equilíbrio a partir de K, com a tabela ICE.",
    "Comparar Q com K para prever o sentido em que uma mistura evolui.",
    "Aplicar o princípio de Le Chatelier a concentração, volume/pressão, temperatura e catalisador, dizendo quando K muda.",
  ],
  prerequisites: ["estequiometria", "gases-ideais"],
  antes: [
    { tema: "Concentração", lembrete: "[A] = n/V, em mol/L." },
    { tema: "Proporção da equação", lembrete: "Em N₂ + 3 H₂ ⇌ 2 NH₃, gastar x de N₂ gasta 3x de H₂ e forma 2x de NH₃." },
    { tema: "Equação do 2º grau", lembrete: "ax² + bx + c = 0 dá x = [−b ± √(b² − 4ac)]/(2a)." },
    { tema: "Pressão parcial", lembrete: "P = nRT/V, para cada gás da mistura." },
  ],
  hook: {
    question:
      "Você fecha N₂O₄ (incolor) num frasco. Aos poucos o gás fica marrom-avermelhado, por causa do NO₂, e depois de um tempo a cor para de mudar. Isso significa que a reação parou?",
    answer:
      "**Não.** A cor constante mostra que as **concentrações** pararam de mudar, não que as moléculas pararam de reagir. No **equilíbrio dinâmico**, o N₂O₄ continua se decompondo em NO₂ e o NO₂ continua se recombinando, e as duas velocidades são **iguais**: o que se forma de um lado desaparece do outro. Por isso, partindo só de N₂O₄ ou só de NO₂ (com os mesmos átomos de N), o sistema fechado chega à mesma composição na mesma temperatura.",
  },
  sections: [
    {
      title: "Equilíbrio dinâmico",
      body: `Uma reação **reversível** (⇌) ocorre nos dois sentidos. Num **sistema fechado**, as concentrações mudam até que a velocidade da reação direta se iguale à da inversa. Daí em diante nada muda na escala visível (cor, pressão, concentração), mas **as duas reações continuam**.

Duas consequências importantes:

- A composição de equilíbrio depende da temperatura e das quantidades totais, não do caminho: partindo dos reagentes ou dos produtos, chega-se ao mesmo ponto.
- Equilíbrio não significa "metade reagentes, metade produtos". A posição pode estar muito perto dos produtos (K grande) ou dos reagentes (K pequeno).

> Só há equilíbrio verdadeiro em sistema **fechado**. Se um produto sai (um gás que escapa, por exemplo), a reação continua avançando para a direita.`,
      pausa: { pergunta: "Um frasco começa só com reagente e outro só com produto, com os mesmos átomos. No fim, eles ficam diferentes?", resposta: "Não, chegam à mesma composição. O equilíbrio depende da temperatura e das quantidades totais, e não do lado de onde se partiu." },
    },
    {
      title: "A constante de equilíbrio: Kc e Kp",
      body: `Para a reação geral aA + bB ⇌ cC + dD, a constante de equilíbrio em termos de concentração (mol/L) é

$$ K_c = \\dfrac{[\\mathrm C]^c\\,[\\mathrm D]^d}{[\\mathrm A]^a\\,[\\mathrm B]^b}

Em fase gasosa, usa-se também a de pressões parciais (atm):

$$ K_p = \\dfrac{P_{\\mathrm C}^{\\,c}\\,P_{\\mathrm D}^{\\,d}}{P_{\\mathrm A}^{\\,a}\\,P_{\\mathrm B}^{\\,b}}

As duas se relacionam por

$$ K_p = K_c\\,(RT)^{\\Delta n}
$$ \\Delta n = \\textstyle\\sum \\text{coef. gasosos dos produtos} - \\sum \\text{coef. gasosos dos reagentes}

com R = 0,082057 L·atm/(mol·K) e T em kelvin. Se Δn = 0, Kp = Kc.

- **K não tem unidade.** Em termodinâmica, K é definido com atividades: cada concentração é dividida por 1 M e cada pressão por 1 atm, o que elimina as unidades sem mudar os números.
- **K grande (≫ 1):** no equilíbrio há mais produtos. **K pequeno (≪ 1):** há mais reagentes. K diz **onde** o equilíbrio está, não **quão rápido** se chega lá.
- K depende da equação como foi escrita e da temperatura, e de mais nada.`,
    },
    {
      title: "Equilíbrio heterogêneo",
      body: `Quando há mais de uma fase, **sólidos e líquidos puros não entram** em K: a atividade deles vale 1 (a concentração de um sólido é uma propriedade intensiva, não depende da massa). O mesmo vale para a água quando ela é o solvente de uma solução diluída.

- CaCO₃(s) ⇌ CaO(s) + CO₂(g)  →  Kp = P(CO₂)  e  Kc = [CO₂]
- NH₄Cl(s) ⇌ NH₃(g) + HCl(g)  →  Kc = [NH₃][HCl]
- Fe₃O₄(s) + 4 H₂(g) ⇌ 3 Fe(s) + 4 H₂O(g)  →  Kc = [H₂O]⁴ / [H₂]⁴

Consequência prática: no primeiro exemplo, adicionar ou retirar CaCO₃ ou CaO **não desloca** o equilíbrio, desde que sobre um pouco de cada sólido. Só mudar o CO₂ (ou a temperatura) desloca.`,
    },
    {
      title: "Manipulando K",
      body: `K pertence à equação **como está escrita**. Se a equação muda, K muda:

- **Inverter** a equação: K' = 1/K.
- **Multiplicar** os coeficientes por n: K' = K^n (dobrar → K²; tomar a metade → √K).
- **Somar** duas equações: K = K₁ · K₂.

Exemplo: se 2 SO₂ + O₂ ⇌ 2 SO₃ tem Kc = 280 numa certa temperatura, então 2 SO₃ ⇌ 2 SO₂ + O₂ tem 1/280 = 3,57 × 10⁻³, e SO₂ + ½ O₂ ⇌ SO₃ tem √280 = 16,7.

> Ao citar um valor de K, cite a equação. K = 280 com 2 SO₃ e K = 16,7 com 1 SO₃ descrevem a mesma reação.`,
      pausa: { pergunta: "Se o K de A ⇌ B é 4, quanto vale o K de 2 B ⇌ 2 A?", resposta: "1/16. Inverter dá 1/4, e dobrar os coeficientes eleva ao quadrado." },
    },
    {
      title: "Quociente de reação Q: para onde a reação vai?",
      body: `Q tem a mesma forma de K, mas com as concentrações (ou pressões) de **qualquer instante**, em equilíbrio ou não:

$$ Q = \\dfrac{[\\mathrm C]^c\\,[\\mathrm D]^d}{[\\mathrm A]^a\\,[\\mathrm B]^b} \\quad (\\text{valores do instante})

Compare Q com K:

- **Q < K:** há produto de menos; a reação avança para a **direita** (forma produtos).
- **Q > K:** há produto demais; a reação avança para a **esquerda** (forma reagentes).
- **Q = K:** o sistema está em **equilíbrio**.

A reação sempre anda no sentido que aproxima Q de K. Em termos de energia livre, ΔG = RT ln(Q/K): negativo quando Q < K (espontânea para a direita), zero no equilíbrio.`,
    },
    {
      title: "Tabela ICE: concentrações de equilíbrio a partir de K",
      body: `Roteiro para achar as concentrações finais:

1. Escreva a equação balanceada e a expressão de K.
2. Monte a tabela **I**nicial, **V**ariação (*change*) e **E**quilíbrio. A variação é proporcional aos coeficientes: −a·x para os reagentes, +c·x para os produtos.
3. Substitua as linhas de equilíbrio em K e resolva para x.
4. Descarte raízes que deixam alguma concentração negativa.
5. Confira: recalcule Q com os valores achados. Deve dar K.

Dois atalhos:

- Se os dois reagentes de A + B ⇌ 2C começam com a mesma concentração, o denominador é um quadrado perfeito: tire a raiz dos dois lados e evite a equação de 2º grau.
- Se K é muito pequeno e a reação parte dos reagentes, x é pequeno: aproxime C₀ − x ≈ C₀ e **confira** se x < 5 % de C₀. Se não for, resolva a equação completa.`,
    },
    {
      title: "Princípio de Le Chatelier",
      body: `"Se um sistema em equilíbrio é perturbado, ele se ajusta de modo a minimizar a perturbação." Em termos de Q e K:

- **Concentração:** mudar uma concentração muda Q e deixa K igual. Mais reagente (ou menos produto) → Q < K → desloca para produtos. Mais produto (ou menos reagente) → Q > K → desloca para reagentes.
- **Volume e pressão (gases):** comprimir (V menor, P maior) desloca para o lado com **menos mols de gás**; expandir desloca para o lado com mais mols. Se Δn = 0, nada muda. Ao dividir V por 2 todas as concentrações dobram e Q fica multiplicado por 2^Δn.
- **Gás inerte a volume constante:** nada muda, porque as pressões parciais dos participantes continuam as mesmas e Q continua igual a K. (A pressão total constante, o volume cresce e o equilíbrio vai para o lado com mais mols de gás.)
- **Temperatura:** é a **única perturbação que muda K**. Endotérmica (ΔH > 0): aquecer aumenta K e desloca para produtos. Exotérmica (ΔH < 0): aquecer diminui K e desloca para reagentes. Resfriar faz o contrário.
- **Catalisador:** acelera os dois sentidos do mesmo modo. Não muda K nem a composição de equilíbrio, só o tempo para chegar lá.

> Regra de bolso: concentração, volume e pressão **deslocam o equilíbrio mudando Q**. Só a temperatura muda o próprio K.`,
      pausa: { pergunta: "Você comprime N₂O₄(g) ⇌ 2 NO₂(g). Para que lado o equilíbrio vai, e o K muda?", resposta: "Para o N₂O₄, o lado com menos mols de gás. O K não muda: só a temperatura muda K." },
    },
    {
      title: "K e energia livre",
      body: `A constante de equilíbrio e a energia livre padrão de reação se relacionam por

$$ \\Delta G^\\circ = -RT \\ln K

K > 1 corresponde a ΔG° < 0 (produtos favorecidos) e K < 1 a ΔG° > 0. Com K = 1,0 × 10⁵ a 298 K, ΔG° = −8,314 × 298,15 × ln(10⁵) ≈ −28,5 kJ/mol.

A mesma relação reaparece em Eletroquímica 2, onde ΔG° = −nFE°: por isso o potencial padrão de uma pilha e a constante de equilíbrio da sua reação estão ligados.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Num frasco de 1,00 L a 448 °C colocam-se 0,500 mol de H₂ e 0,500 mol de I₂. A reação H₂(g) + I₂(g) ⇌ 2 HI(g) tem Kc = 50,5 nessa temperatura. Calcule as concentrações de equilíbrio.",
      steps: [
        "Concentrações iniciais: [H₂]₀ = [I₂]₀ = 0,500 mol/L e [HI]₀ = 0 (volume de 1,00 L).",
        "Tabela ICE, com x o quanto de H₂ reage. H₂: 0,500 → −x → 0,500 − x. I₂: igual. HI: 0 → +2x → 2x (o coeficiente 2 dobra a variação).",
        "Kc = [HI]² / ([H₂][I₂]) = (2x)² / (0,500 − x)² = 50,5.",
        "Os dois reagentes começam com a mesma concentração, então o denominador é um quadrado perfeito. Tire a raiz dos dois lados: 2x / (0,500 − x) = √50,5 = 7,106.",
        "Isole x: 2x = 7,106 × 0,500 − 7,106 x → 9,106 x = 3,553 → x = 0,390.",
        "[H₂] = [I₂] = 0,500 − 0,390 = 0,110 mol/L e [HI] = 2 × 0,390 = 0,780 mol/L.",
        "Verificação: Q = 0,780² / 0,110² = 50,5. Confere com K (a pequena diferença é arredondamento).",
      ],
      answer: "[H₂] = [I₂] ≈ 0,110 mol/L e [HI] ≈ 0,780 mol/L.",
      porque: { pergunta: "Por que dá para tirar a raiz dos dois lados, em vez de usar a fórmula do 2º grau?", resposta: "Porque H₂ e I₂ começaram iguais e reagem 1 para 1, então continuam iguais: o denominador é um quadrado perfeito, (0,500 − x)². Com quantidades diferentes, o atalho não vale." },
    },
    {
      statement:
        "O PCl₅ se decompõe: PCl₅(g) ⇌ PCl₃(g) + Cl₂(g). A 523 K, Kc = 0,0245. Um frasco contém inicialmente 0,100 mol/L de PCl₅ e nada dos produtos. Calcule as concentrações de equilíbrio, o grau de dissociação e Kp.",
      steps: [
        "ICE com x = quanto de PCl₅ se decompõe. PCl₅: 0,100 → −x → 0,100 − x. PCl₃: 0 → +x → x. Cl₂: 0 → +x → x.",
        "Kc = [PCl₃][Cl₂] / [PCl₅] = x² / (0,100 − x) = 0,0245.",
        "Tentativa de aproximar 0,100 − x ≈ 0,100: x ≈ √(0,0245 × 0,100) = 0,0495. Isso é 49,5 % de 0,100, muito acima do limite de 5 %. A aproximação **não vale**.",
        "Resolva sem aproximar: x² + 0,0245 x − 0,00245 = 0.",
        "x = [−0,0245 + √(0,0245² + 4 × 0,00245)] / 2 = (−0,0245 + 0,1020) / 2 = 0,0387. A outra raiz, −0,0632, daria concentração negativa e é descartada.",
        "[PCl₃] = [Cl₂] = 0,0387 mol/L e [PCl₅] = 0,100 − 0,0387 = 0,0613 mol/L. Grau de dissociação: 0,0387 / 0,100 = 38,7 %.",
        "Δn = (1 + 1) − 1 = +1, então Kp = Kc · RT = 0,0245 × 0,082057 × 523 = 1,05.",
      ],
      answer: "[PCl₅] ≈ 0,0613 mol/L; [PCl₃] = [Cl₂] ≈ 0,0387 mol/L; 38,7 % dissociado; Kp ≈ 1,05.",
      porque: { pergunta: "Por que a outra raiz, −0,0632, foi jogada fora?", resposta: "Porque x é a concentração de PCl₃, e concentração não pode ser negativa. A equação dá as duas raízes sem saber de química; quem escolhe é você." },
    },
  ],
  simulation: {
    id: "equilibrio-perturbacao",
    prompt:
      "Com a síntese da amônia em equilíbrio (N₂ + 3 H₂ ⇌ 2 NH₃), preveja: se você **adicionar H₂**, para onde vai a reação? E se **comprimir** o gás (V ÷ 2)? E se **aquecer** (T + 50 K)? Toque numa perturbação, dê o palpite e só depois veja o Q. Troque para N₂O₄ ⇌ 2 NO₂ e repita a compressão: o resultado inverte? Por quê? Por fim, diga qual das perturbações mudou o valor de K.",
  },
  historia: {
    marcos: [
      { quando: "1864", titulo: "Guldberg e Waage escrevem a lei", texto: "Os noruegueses Cato Guldberg e Peter Waage propõem a lei da ação das massas, a partir das ideias de Claude Louis Berthollet: o que uma reação faz depende das quantidades presentes, e não só da afinidade entre as substâncias. É a origem da fração com produtos em cima e reagentes embaixo." },
      { quando: "1876", titulo: "Gibbs e a energia livre", texto: "Josiah Willard Gibbs publica *On the Equilibrium of Heterogeneous Substances* e introduz a energia livre. O equilíbrio passa a ter um motivo: é o ponto mais baixo dela. É dessa ideia que vem $\\Delta G^\\circ = -RT\\ln K$, a conta que fecha este tópico." },
      { quando: "1884", titulo: "Van 't Hoff olha o movimento", texto: "Jacobus van 't Hoff publica *Études de dynamique chimique*. Ele trata o equilíbrio como algo que se move, com a reação indo nos dois sentidos, e estuda o que a temperatura faz com ele. A seta dupla ⇌ carrega essa ideia." },
      { quando: "1884–1885", titulo: "Le Chatelier generaliza", texto: "Henry Louis Le Chatelier estende o raciocínio de van 't Hoff da temperatura para a pressão e dá ao princípio uma forma geral: perturbado, o sistema se ajusta contra a perturbação. É uma frase fácil de lembrar, e que às vezes engana. Comparar $Q$ com $K$ não engana." },
      { quando: "1909–1913", titulo: "Haber e Bosch tiram pão do ar", texto: "Fritz Haber mostra a síntese da amônia em laboratório em 1909, e Carl Bosch a leva à escala industrial; a fábrica de Oppau abre em 1913. O projeto é um exercício deste tópico: pressão alta desloca para o $\\ce{NH3}$, calor desloca para o lado errado mas acelera, e um catalisador compra tempo." },
    ],
    alegorias: [
      { titulo: "Subir a escada rolante que desce", texto: "Você sobe os degraus na mesma velocidade em que eles descem. Quem olha de fora vê uma pessoa parada no meio, mas ninguém está parado. É o equilíbrio dinâmico: as duas reações continuam, e a composição não muda. Se a escada acelera, você sai do lugar até achar outro ritmo.", ondeFalha: "na escada, a altura em que você fica é qualquer uma. Na reação não é: $K$ decide o ponto, e se chega ao mesmo lugar partindo de cima ou de baixo." },
      { titulo: "Dois quartos e uma porta", texto: "Num quarto há 100 pessoas, no outro, nenhuma, e a porta fica aberta. No começo quase todos os que passam vão num sentido só. Com o tempo as passagens empatam. Se um quarto é mais agradável, o empate acontece com mais gente nele: é o $K$ grande.", ondeFalha: "as pessoas não se transformam ao passar pela porta, e uma vale uma. Na reação os coeficientes contam: em $\\ce{N2O4 <=> 2NO2}$, cada um que passa vira dois, e por isso o tamanho do recipiente muda o resultado." },
    ],
  },
  mindmap: {
    label: "Equilíbrio químico",
    note: "Reação reversível em sistema fechado: velocidades iguais e concentrações constantes.",
    children: [
      {
        label: "Equilíbrio dinâmico",
        note: "As duas reações continuam; só as concentrações param de mudar.",
        children: [
          { label: "v direta = v inversa", note: "É isso que define o equilíbrio." },
          { label: "Sistema fechado", note: "Se um produto escapa, não há equilíbrio." },
        ],
      },
      {
        label: "Constante K",
        note: "Só depende da equação como escrita e da temperatura.",
        children: [
          { label: "Kc e Kp", note: "Produtos sobre reagentes, elevados aos coeficientes." },
          { label: "Kp = Kc(RT)^Δn", note: "Δn conta só os gases." },
          { label: "Sólido e líquido fora", note: "Atividade 1: não entram em K." },
          { label: "Inverter: 1/K; ×n: K^n", note: "Somar equações multiplica os K." },
        ],
      },
      {
        label: "Q × K",
        note: "Q usa as concentrações do instante.",
        children: [
          { label: "Q < K: direita", note: "Falta produto." },
          { label: "Q > K: esquerda", note: "Sobra produto." },
          { label: "Q = K: equilíbrio", note: "Nada muda." },
        ],
      },
      {
        label: "Tabela ICE",
        note: "Inicial, Variação, Equilíbrio.",
        children: [
          { label: "Variação: ±coef · x", note: "Proporcional aos coeficientes." },
          { label: "Aproximação: x < 5 %", note: "Só vale se x for pequeno frente a C₀." },
        ],
      },
      {
        label: "Le Chatelier",
        note: "O sistema reage para minimizar a perturbação.",
        children: [
          { label: "Concentração: muda Q", note: "K continua igual." },
          { label: "Volume: lado com menos mols", note: "Comprimir favorece o lado com menos mols de gás." },
          { label: "Temperatura: muda K", note: "Única perturbação que muda K." },
          { label: "Catalisador: nada", note: "Só acelera a chegada ao equilíbrio." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Incluir sólidos e líquidos puros em K (ou esquecer que a água solvente também fica de fora).",
    "Inverter a razão: K é produtos sobre reagentes, cada um elevado ao seu coeficiente.",
    "Usar Kp = Kc sem checar Δn (só vale se Δn = 0), ou usar T em °C em (RT)^Δn.",
    "Esquecer de ajustar K quando a equação é invertida (1/K) ou multiplicada (K^n).",
    "Dizer que um catalisador desloca o equilíbrio ou muda K.",
    "Achar que comprimir desloca qualquer equilíbrio gasoso: se Δn = 0, nada acontece.",
    "Ficar com a raiz da equação do 2º grau que dá concentração negativa, ou aproximar sem conferir o limite de 5 %.",
    "Confundir Q com K: Q usa as concentrações do instante; K só as do equilíbrio.",
  ],
  curiosities: [
    "Henry Louis Le Chatelier enunciou o princípio em 1884, estendendo o raciocínio de van 't Hoff sobre o efeito da temperatura para o da pressão.",
    "Fritz Haber mostrou a síntese da amônia em laboratório em 1909; Carl Bosch a levou à escala industrial na BASF, e a primeira fábrica (Oppau) abriu em 1913. Haber ganhou o Nobel de Química de 1918 e Bosch o de 1931.",
    "Soluções concentradas de cloreto de cobalto(II) são vermelhas à temperatura ambiente e ficam azuis ao aquecer. O equilíbrio [Co(H₂O)₆]²⁺ (rosa) + 4 Cl⁻ ⇌ [CoCl₄]²⁻ (azul) + 6 H₂O é endotérmico para a direita, e por isso aquecer desloca para o azul: é Le Chatelier em cores.",
    "Ao abrir um refrigerante, a pressão parcial de CO₂ sobre o líquido cai quase a zero. O equilíbrio CO₂(aq) ⇌ CO₂(g) se desloca para o gás, e as bolhas são o resultado.",
  ],
  applications: [
    {
      title: "Amônia e fertilizantes: um compromisso entre K e velocidade",
      text: "N₂ + 3 H₂ ⇌ 2 NH₃ é exotérmica (ΔH = −92 kJ por mol de N₂) e reduz o número de mols de gás de 4 para 2. Le Chatelier indica baixa temperatura e alta pressão. Só que a frio a reação é lenta demais. A indústria usa catalisador de ferro a cerca de 500 °C e 200 bar (20 MPa), aceitando um K menor em troca de velocidade, e retira o NH₃ por condensação, reciclando o gás que não reagiu, o que empurra o equilíbrio para a direita.",
    },
    {
      title: "Ácido sulfúrico: processo de contato",
      text: "A etapa 2 SO₂ + O₂ ⇌ 2 SO₃ é exotérmica e reduz o número de mols de gás de 3 para 2. Usa-se pentóxido de vanádio (V₂O₅) como catalisador a cerca de 450 °C e 1–2 atm: temperatura alta o suficiente para a reação andar, pressão baixa porque o K já favorece o SO₃ e comprimir sairia caro.",
    },
    {
      title: "Hemoglobina e altitude",
      text: "Hb + O₂ ⇌ HbO₂. Com a altitude, a pressão total cai e a pressão parcial de O₂ cai junto (a fração de O₂ no ar continua a mesma). Pelo princípio de Le Chatelier, o equilíbrio se desloca para a esquerda, e há menos O₂ ligado à hemoglobina. O organismo compensa ao longo de dias ou semanas produzindo mais hemácias.",
    },
  ],
  quiz: [
    {
      id: "equilibrio-quimico-q7",
      kind: "mcq",
      nivel: 1,
      prompt: "Adiciona-se um catalisador a um sistema em equilíbrio. O que acontece com K e com as concentrações de equilíbrio?",
      options: [
        "K aumenta e o sistema se desloca para os produtos",
        "K diminui e o sistema se desloca para os reagentes",
        "Nada muda em K nem nas concentrações de equilíbrio; só o tempo para chegar a elas",
        "Q fica menor que K, e a reação avança para a direita",
      ],
      correct: 2,
      explanation:
        "O catalisador abaixa a barreira dos dois sentidos na mesma proporção: a velocidade de ida e a de volta aumentam igual. Por isso K e a composição de equilíbrio ficam como estavam, e o sistema só chega lá mais rápido. As outras opções atribuem ao catalisador um efeito que só a temperatura (sobre K) ou a concentração (sobre Q) têm.",
    },
    {
      id: "equilibrio-quimico-q8",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual das mudanças abaixo altera o valor da constante de equilíbrio K de uma reação?",
      options: ["adicionar reagente", "diminuir o volume do recipiente", "adicionar um catalisador", "mudar a temperatura"],
      correct: 3,
      explanation:
        "K depende só da reação (como escrita) e da temperatura. Adicionar reagente e mudar o volume alteram Q e deslocam o equilíbrio, mas K continua o mesmo. O catalisador não muda nem K nem a posição do equilíbrio.",
    },
    {
      id: "equilibrio-quimico-q1",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual é a expressão de Kc para Fe₃O₄(s) + 4 H₂(g) ⇌ 3 Fe(s) + 4 H₂O(g)?",
      options: ["Kc = [H₂O]⁴ / [H₂]⁴", "Kc = [Fe]³[H₂O]⁴ / ([Fe₃O₄][H₂]⁴)", "Kc = [H₂]⁴ / [H₂O]⁴", "Kc = [H₂O] / [H₂]"],
      correct: 0,
      explanation:
        "Fe₃O₄ e Fe são sólidos puros (atividade 1) e ficam fora; produtos no numerador, reagentes no denominador, cada um elevado ao coeficiente. A segunda opção inclui os sólidos. A terceira inverte produtos e reagentes. A quarta esquece os expoentes.",
    },
    {
      id: "equilibrio-quimico-q3",
      kind: "mcq",
      nivel: 2,
      prompt:
        "N₂ + 3 H₂ ⇌ 2 NH₃ tem Kc = 0,50 numa certa temperatura. Uma mistura tem [N₂] = [H₂] = [NH₃] = 0,50 mol/L. Para onde a reação evolui?",
      options: ["Para a direita (forma mais NH₃)", "Está em equilíbrio", "Para a esquerda (forma mais N₂ e H₂)", "Não dá para saber sem a pressão"],
      correct: 2,
      explanation:
        "Q = [NH₃]² / ([N₂][H₂]³) = 0,50² / (0,50 × 0,50³) = 0,25 / 0,0625 = 4,0. Como Q > K (0,50), há produto demais e a reação anda para a esquerda. Quem escolhe a direita compara só as concentrações iguais e conclui que 'falta' amônia; quem diz 'em equilíbrio' supõe que concentrações iguais significam equilíbrio. Q e K são suficientes: a pressão não é necessária.",
    },
    {
      id: "equilibrio-quimico-q5",
      kind: "mcq",
      nivel: 2,
      prompt: "2 NO(g) + O₂(g) ⇌ 2 NO₂(g) está em equilíbrio num cilindro com êmbolo. Comprimindo o gás (V menor, T constante), o equilíbrio…",
      options: [
        "desloca para NO e O₂ e K aumenta",
        "desloca para NO₂ (menos mols de gás) e K não muda",
        "não desloca, porque pressão não afeta equilíbrio",
        "desloca para NO e O₂ e K não muda",
      ],
      correct: 1,
      explanation:
        "Δn = 2 − 3 = −1: o lado dos reagentes tem 3 mols de gás e o dos produtos tem 2. Ao dividir V por 2, Q fica multiplicado por 2⁻¹ = ½ e passa a ser menor que K, então a reação anda para a direita, para o lado com menos mols. K só muda com a temperatura. A terceira opção vale apenas quando Δn = 0.",
    },
    {
      id: "equilibrio-quimico-q6",
      kind: "mcq",
      nivel: 2,
      prompt: "N₂ + 3 H₂ ⇌ 2 NH₃ é exotérmica (ΔH < 0). Aumentando a temperatura de um sistema em equilíbrio:",
      options: [
        "desloca para NH₃ e K aumenta",
        "desloca para N₂ e H₂ e K diminui",
        "desloca para N₂ e H₂, mas K não muda",
        "não desloca: a temperatura só afeta a velocidade",
      ],
      correct: 1,
      explanation:
        "Aquecer favorece o sentido que absorve calor, o inverso (endotérmico), então a mistura vai para N₂ e H₂ e o valor de K diminui. A temperatura é justamente a perturbação que muda K, o que descarta a terceira e a quarta opções. A primeira confunde aquecer com favorecer a reação direta.",
    },
    {
      id: "equilibrio-quimico-q2",
      kind: "num",
      nivel: 3,
      prompt: "A 1000 K, a reação 2 SO₃(g) ⇌ 2 SO₂(g) + O₂(g) tem Kc = 0,0200. Calcule Kp. (R = 0,082057 L·atm/(mol·K))",
      answer: 1.641,
      tolerance: 0.01,
      explanation:
        "Δn = (2 + 1) − 2 = +1, então Kp = Kc · RT = 0,0200 × 0,082057 × 1000 = 1,64. Quem iguala Kp a Kc ignora o Δn e responde 0,0200. Quem usa T em °C (727) obtém 1,19.",
    },
    {
      id: "equilibrio-quimico-q4",
      kind: "num",
      nivel: 3,
      prompt: "Dado N₂O₄(g) ⇌ 2 NO₂(g) com Kc = 4,6 × 10⁻³ a 25 °C, qual é o Kc de NO₂(g) ⇌ ½ N₂O₄(g)?",
      answer: 14.74,
      tolerance: 0.01,
      explanation:
        "Inverter a equação dá 1/(4,6 × 10⁻³) = 217,4; dividir todos os coeficientes por 2 tira a raiz: √217,4 = 14,7. Quem só inverte responde 217; quem só tira a raiz sem inverter responde 0,068; quem divide K por 2 obtém 2,3 × 10⁻³.",
    },
    {
      id: "equilibrio-quimico-q9",
      kind: "num",
      nivel: 3,
      prompt: "Numa certa temperatura, N₂ + O₂ ⇌ 2 NO tem K₁ = 4,0 × 10⁻³¹ e 2 NO + O₂ ⇌ 2 NO₂ tem K₂ = 2,0 × 10¹². Qual é o K de N₂ + 2 O₂ ⇌ 2 NO₂, em unidades de 10⁻¹⁹?",
      answer: 8,
      unit: "× 10⁻¹⁹",
      tolerance: 0.005,
      explanation:
        "A equação pedida é a soma das duas, e ao somar equações os K se multiplicam: 4,0 × 10⁻³¹ × 2,0 × 10¹² = 8,0 × 10⁻¹⁹. Somar os K daria 2,0 × 10¹², como se a primeira etapa, quase impossível, não contasse.",
    },
    {
      id: "equilibrio-quimico-q10",
      kind: "num",
      nivel: 4,
      prompt: "N₂O₄(g) ⇌ 2 NO₂(g) tem Kp = 0,113 a 25 °C. Que porcentagem do N₂O₄ está dissociada se a pressão total é 1,00 atm?",
      answer: 16.6,
      unit: "%",
      tolerance: 0.01,
      explanation:
        "Com 1 mol inicial e fração α: 1 − α de N₂O₄ e 2α de NO₂, total 1 + α. Kp = [2α/(1 + α)]²·P / [(1 − α)/(1 + α)] = 4α²P/(1 − α²). Então α = √(0,113/4,113) = 0,166. A pressão total entra na conta: a 10 atm, α cai para 5,3 %.",
    },
    {
      id: "equilibrio-quimico-q11",
      kind: "mcq",
      nivel: 4,
      prompt: "N₂O₄(g) ⇌ 2 NO₂(g) está em equilíbrio num cilindro com êmbolo solto. Injeta-se argônio, mantendo T e a pressão total. O equilíbrio:",
      options: [
        "desloca para o NO₂, e K aumenta",
        "não se desloca, porque o argônio não reage",
        "desloca para o N₂O₄, porque entrou mais gás",
        "desloca para o NO₂",
      ],
      correct: 3,
      explanation:
        "Para manter a pressão total, o êmbolo sobe: o volume cresce e as pressões parciais dos dois gases caem, como numa expansão. Q fica menor que K, e o sistema vai para o lado com mais mols de gás. Em recipiente rígido a resposta seria “não se desloca”: ali as pressões parciais não mudam. K só muda com T.",
    },
    {
      id: "equilibrio-quimico-q12",
      kind: "num",
      nivel: 5,
      prompt: "NH₄HS(s) ⇌ NH₃(g) + H₂S(g) tem Kp = 0,108 a 25 °C. Num frasco que já tem NH₃ a 0,500 atm põe-se NH₄HS em excesso. Qual é a pressão total no equilíbrio, em atm?",
      answer: 0.826,
      unit: "atm",
      tolerance: 0.005,
      explanation:
        "O sólido não entra em Kp. Se x é a pressão de H₂S, (0,500 + x)·x = 0,108, e x = 0,163 atm. Total: 0,500 + 2 × 0,163 = 0,826 atm. No frasco vazio, x seria √0,108 = 0,329: o NH₃ que já estava lá segura a decomposição pela metade. Somar x uma vez só, esquecendo o NH₃ novo, dá 0,663.",
    },
    {
      id: "equilibrio-quimico-q13",
      kind: "mcq",
      nivel: 5,
      prompt: "N₂ + 3 H₂ ⇌ 2 NH₃ está em equilíbrio num cilindro com êmbolo solto, a T e P constantes, e mais da metade dos mols é N₂. Injeta-se um pouco mais de N₂. O que acontece?",
      options: [
        "Desloca para os reagentes: o volume cresce, dilui H₂ e NH₃, e Q passa de K",
        "Desloca para o NH₃, como sempre que se acrescenta reagente",
        "Nada muda, porque T e P são constantes",
        "K diminui, e por isso forma menos NH₃",
      ],
      correct: 0,
      explanation:
        "Em mols, Q = n²(NH₃)·n²(total) / [n(N₂)·n³(H₂)·P²]. Pôr N₂ aumenta n(N₂), que baixa Q, e n(total), que sobe Q ao quadrado. Quando o N₂ já é mais da metade, o segundo efeito ganha e Q > K. A frase “acrescentar reagente desloca para produtos” vale a volume constante. Quem compara Q com K não erra nenhum dos dois casos.",
    },
  ],
  problemIds: ["quimica-equilibrio-ice"],
};
