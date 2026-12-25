import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "equilibrio-acido-base",
  title: "Equilíbrio Ácido-Base e pH",
  summary:
    "Ácidos e bases (Arrhenius, Brønsted–Lowry, Lewis), pares conjugados, Kw, pH e pOH, e o cálculo de ácidos e bases fortes e fracos com Ka, Kb e a tabela ICE.",
  objectives: [
    "Classificar ácidos e bases segundo Arrhenius, Brønsted–Lowry e Lewis e identificar pares conjugados e espécies anfipróticas.",
    "Comparar a força de ácidos e bases (Ka, Kb) e prever o sentido de uma reação ácido-base.",
    "Converter entre pH, pOH, [H⁺] e [OH⁻] com Kw = 1,0 × 10⁻¹⁴ e pH + pOH = 14 (25 °C).",
    "Calcular o pH de ácidos e bases fortes respeitando a estequiometria (Ba(OH)₂ libera 2 OH⁻).",
    "Calcular pH, Ka ou Kb e porcentagem de ionização de ácidos e bases fracos com a tabela ICE e o critério de 5 %.",
    "Relacionar Ka e Kb de um par conjugado (Ka · Kb = Kw).",
  ],
  prerequisites: ["equilibrio-quimico", "estequiometria"],
  antes: [
    { tema: "Logaritmo na base 10", lembrete: "log 10ⁿ = n, e log(a·b) = log a + log b. Por isso cada unidade de pH vale 10 vezes." },
    { tema: "Constante de equilíbrio", lembrete: "Produtos sobre reagentes, cada um elevado ao coeficiente. A água, que é o solvente, fica de fora." },
    { tema: "Tabela ICE", lembrete: "Início, variação e equilíbrio, uma coluna por espécie." },
  ],
  hook: {
    question:
      "Duas soluções têm a mesma concentração, 0,10 mol/L: uma de HCl e outra de ácido acético (o ácido do vinagre, Ka = 1,8 × 10⁻⁵). O pH é o mesmo? Se não, quantas vezes a solução de HCl tem mais H⁺?",
    answer:
      "**Não.** O HCl é ácido forte: ioniza por completo, então [H⁺] = 0,10 mol/L e pH = 1,00. O ácido acético é fraco: só uma fração ioniza. Com Ka = 1,8 × 10⁻⁵, [H⁺] ≈ √(Ka · C₀) = √(1,8 × 10⁻⁵ × 0,10) = 1,3 × 10⁻³ mol/L, ou seja, pH ≈ 2,9, e apenas 1,3 % das moléculas ionizam. A solução de HCl tem cerca de **75 vezes** mais H⁺ (0,10 / 1,34 × 10⁻³). Mesma concentração não quer dizer mesma acidez: força é sobre ionização, não sobre quantidade dissolvida.",
  },
  sections: [
    {
      title: "Três definições de ácido e base",
      body: `- **Arrhenius:** ácido libera H⁺ (ou H₃O⁺) em água; base libera OH⁻. Só vale em solução aquosa, e a amônia (NH₃), que não tem OH⁻ na fórmula, fica sem classificação.
- **Brønsted–Lowry:** ácido **doa** próton (H⁺); base **recebe** próton. Vale em qualquer solvente e explica NH₃ + H₂O ⇌ NH₄⁺ + OH⁻: a amônia recebe um próton da água.
- **Lewis:** ácido **recebe** um par de elétrons; base **doa** um par de elétrons. É a mais geral: BF₃ + :NH₃ → F₃B–NH₃ é uma reação ácido-base sem H⁺ nenhum, e cátions metálicos como Fe³⁺, Al³⁺ e Cu²⁺ são ácidos de Lewis.

Uma definição inclui a anterior: toda base de Arrhenius é de Brønsted e toda base de Brønsted é de Lewis (tem um par de elétrons para doar ao próton).

Exemplo de Lewis: Cu²⁺ + 4 NH₃ → [Cu(NH₃)₄]²⁺, de cor azul intensa. A amônia fornece os pares e forma ligações covalentes coordenadas com o cátion.`,
    },
    {
      title: "Pares conjugados e anfiprotismo",
      body: `Ao doar um próton, o ácido vira sua **base conjugada**; ao receber um, a base vira seu **ácido conjugado**. Os dois membros de um par diferem de um H⁺:

- HF / F⁻
- CH₃COOH / CH₃COO⁻
- NH₄⁺ / NH₃
- H₃O⁺ / H₂O e H₂O / OH⁻

Uma espécie **anfiprótica** (ou anfótera) age como ácido ou como base conforme a reação: H₂O, HCO₃⁻, HSO₄⁻, H₂PO₄⁻.

**Forças relativas:** quanto mais forte o ácido, mais fraca a sua base conjugada, e vice-versa. Em qualquer reação ácido-base, o equilíbrio favorece a transferência do próton para a **base mais forte**; os produtos são o ácido e a base mais **fracos**.

- **Ácido forte** (HCl, HBr, HI, HNO₃, HClO₄, H₂SO₄ na 1ª ionização): transferência completa, praticamente nenhuma molécula sem ionizar. A base conjugada (Cl⁻, NO₃⁻...) é desprezível como base.
- **Ácido fraco** (HF, HCN, CH₃COOH): transferência parcial; a solução tem a mistura do ácido e da base conjugada.
- **Acidez desprezível:** a substância tem H, mas não se comporta como ácido em água. A base conjugada é fortíssima e reage por completo com a água (O²⁻, H⁻, NH₂⁻).`,
      pausa: { pergunta: "Qual é a base conjugada do HSO₄⁻? E o ácido conjugado?", resposta: "SO₄²⁻ e H₂SO₄. Tirar um H⁺ dá a base conjugada; pôr um H⁺ dá o ácido conjugado. Quem pode fazer os dois é anfiprótico." },
    },
    {
      title: "Água, Kw, pH e pOH",
      body: `A água se autoioniza: 2 H₂O ⇌ H₃O⁺ + OH⁻. Como a água é o solvente (atividade 1), a constante é o **produto iônico da água**:

$$ K_w = [\\ce{H+}][\\ce{OH-}] = 1{,}0 \\times 10^{-14} \\quad (25\\,^\\circ\\text{C})

Na água pura, [H⁺] = [OH⁻] = 1,0 × 10⁻⁷ mol/L. Em escala logarítmica:

$$ \\text{pH} = -\\log\\,[\\ce{H+}] \\qquad \\text{pOH} = -\\log\\,[\\ce{OH-}]
$$ \\text{pH} + \\text{pOH} = 14 \\quad (25\\,^\\circ\\text{C})

- pH < 7: solução **ácida** ([H⁺] > [OH⁻]); pH = 7: neutra; pH > 7: **básica**.
- Cada unidade de pH é um fator 10 em [H⁺]: pH 3 tem 100 vezes mais H⁺ que pH 5.
- Kw cresce com a temperatura (a autoionização é endotérmica, e o pKw cai). Neutro significa [H⁺] = [OH⁻], e então o pH neutro é ½ pKw: em água mais quente o pH neutro fica abaixo de 7, e a água continua neutra.

> Para converter: [H⁺] = 10^(−pH). Para [OH⁻], use Kw: [OH⁻] = 1,0 × 10⁻¹⁴ / [H⁺] (ou pOH = 14 − pH).`,
      pausa: { pergunta: "O pH caiu de 5 para 3. Quantas vezes a concentração de H⁺ aumentou?", resposta: "100 vezes: são duas unidades, e cada uma vale um fator de 10." },
    },
    {
      title: "Ácidos e bases fortes",
      body: `Ácidos e bases fortes são eletrólitos fortes: ionizam por completo. Numa solução de ácido forte, praticamente todo o H⁺ vem do próprio ácido, então [H⁺] sai direto da concentração, **respeitando a estequiometria**:

- HNO₃ 4,0 × 10⁻³ mol/L → [H⁺] = 4,0 × 10⁻³ → pH = 2,40.
- Ca(OH)₂ 5,0 × 10⁻³ mol/L → [OH⁻] = 2 × 5,0 × 10⁻³ = 1,0 × 10⁻² → pOH = 2,00 → pH = 12,00.

Bases fortes: hidróxidos de metais alcalinos (LiOH, NaOH, KOH...) e dos alcalino-terrosos mais pesados (Ca(OH)₂, Sr(OH)₂, Ba(OH)₂).

> Cuidado com soluções muito diluídas: se o ácido forte está em concentração da ordem de 10⁻⁷ mol/L ou menor, a água passa a contribuir com H⁺ e a conta direta falha. Uma solução de HCl 1 × 10⁻⁸ mol/L tem pH ≈ 6,98, e não 8: acrescentar ácido nunca deixa a água básica.`,
    },
    {
      title: "Ácidos e bases fracos: Ka, Kb e tabela ICE",
      body: `Ácidos e bases fracos ionizam-se **parcialmente**: HA + H₂O ⇌ H₃O⁺ + A⁻ e B + H₂O ⇌ BH⁺ + OH⁻. As constantes de equilíbrio são

$$ K_a = \\dfrac{[\\ce{H+}][\\ce{A-}]}{[\\ce{HA}]} \\qquad K_b = \\dfrac{[\\ce{BH+}][\\ce{OH-}]}{[\\ce{B}]}

Quanto maior Ka (ou Kb), mais forte o ácido (ou a base) e maior a ionização. Roteiro para um ácido fraco de concentração C₀:

1. Tabela ICE: [HA] vai de C₀ a C₀ − x; [H⁺] e [A⁻] vão de 0 a x (despreze o H⁺ da água).
2. Ka = x² / (C₀ − x).
3. **Aproximação:** se x é pequeno, C₀ − x ≈ C₀ e x = √(Ka · C₀). **Confira** se x < 5 % de C₀.
4. Se falhar, resolva a equação completa x² + Ka·x − Ka·C₀ = 0, cuja raiz positiva é x = [−Ka + √(Ka² + 4·Ka·C₀)] / 2.
5. pH = −log x. Para uma base fraca, x = [OH⁻], pOH = −log x e pH = 14 − pOH.

A **porcentagem de ionização** é (x / C₀) × 100 %. Ela **cresce com a diluição**: o ácido acético 0,10 mol/L ioniza 1,3 %, mas a 0,0010 mol/L ioniza 12,5 %. A [H⁺] cai, mas uma fração maior das moléculas ioniza (efeito Le Chatelier: diluir desloca para o lado com mais partículas).

Para obter Ka a partir de um pH medido: [H⁺] = 10^(−pH) e Ka = [H⁺]² / (C₀ − [H⁺]).`,
      pausa: { pergunta: "Duas soluções têm pH 3, uma de ácido forte e outra de ácido fraco. Em qual há mais ácido dissolvido?", resposta: "Na do ácido fraco. Só uma parte dele se ioniza, e é preciso muito mais ácido para chegar aos mesmos 10⁻³ mol/L de H⁺." },
    },
    {
      title: "Ka, Kb e o par conjugado",
      body: `Para um ácido fraco HA e a sua base conjugada A⁻:

$$ K_a\\,K_b = K_w \\qquad \\text{p}K_a + \\text{p}K_b = 14

Ka grande implica Kb pequeno, e vice-versa. O íon acetato (CH₃COO⁻), base conjugada do ácido acético (Ka = 1,8 × 10⁻⁵), tem Kb = 1,0 × 10⁻¹⁴ / 1,8 × 10⁻⁵ = 5,6 × 10⁻¹⁰: uma base fraca, mas suficiente para deixar levemente básica uma solução de acetato de sódio. Já Cl⁻ e NO₃⁻, bases conjugadas de ácidos fortes, são tão fracas que não alteram o pH.`,
    },
  ],
  workedExamples: [
    {
      statement:
        "Dissolvem-se 0,730 g de HCl (ácido forte) em água até completar 500 mL. Calcule o pH. Em seguida a solução é diluída 100 vezes. Qual passa a ser o pH? (M(HCl) = 36,46 g/mol)",
      steps: [
        "n(HCl) = 0,730 g ÷ 36,46 g/mol = 0,0200 mol.",
        "C = n/V = 0,0200 mol ÷ 0,500 L = 0,0400 mol/L.",
        "Ácido forte: ioniza por completo, então [H⁺] = C = 0,0400 mol/L.",
        "pH = −log(0,0400) = 1,40.",
        "Diluir 100 vezes: [H⁺] = 4,00 × 10⁻⁴ mol/L → pH = −log(4,00 × 10⁻⁴) = 3,40.",
        "Conferência: diluir 100 = 10² vezes sobe o pH em 2 unidades (1,40 → 3,40). Isso só vale para ácido forte e solução não tão diluída que a água importe.",
      ],
      answer: "pH = 1,40; depois da diluição, pH = 3,40.",
      porque: { pergunta: "Por que diluir 100 vezes não dividiu o pH por 100?", resposta: "Porque o pH é um logaritmo. Dividir [H⁺] por 100 soma 2 ao pH, que vai de 1,40 para 3,40." },
    },
    {
      statement:
        "Uma solução de ácido acético (Ka = 1,8 × 10⁻⁵) tem concentração inicial de 0,20 mol/L. Calcule o pH, a porcentagem de ionização e as concentrações de CH₃COOH e CH₃COO⁻ no equilíbrio.",
      steps: [
        "ICE: CH₃COOH: 0,20 → −x → 0,20 − x; H⁺ e CH₃COO⁻: 0 → +x → x.",
        "Ka = x² / (0,20 − x) = 1,8 × 10⁻⁵.",
        "Aproximação 0,20 − x ≈ 0,20: x = √(1,8 × 10⁻⁵ × 0,20) = √(3,6 × 10⁻⁶) = 1,9 × 10⁻³ mol/L.",
        "Conferência do critério: x / C₀ = 1,9 × 10⁻³ / 0,20 = 0,95 % < 5 %. A aproximação vale.",
        "pH = −log(1,9 × 10⁻³) = 2,72.",
        "[CH₃COO⁻] = [H⁺] = 1,9 × 10⁻³ mol/L e [CH₃COOH] = 0,20 − 0,0019 = 0,198 mol/L. Porcentagem de ionização: 0,95 %.",
      ],
      answer: "pH ≈ 2,72; 0,95 % ionizado; [CH₃COO⁻] ≈ 1,9 × 10⁻³ mol/L; [CH₃COOH] ≈ 0,198 mol/L.",
      porque: { pergunta: "Por que deu para trocar 0,20 − x por 0,20?", resposta: "Porque x é menos de 1 % de 0,20, e tirar isso quase não muda o número. A conta foi feita supondo que x era pequeno, e no fim se conferiu que era mesmo." },
    },
    {
      statement:
        "A metilamina, CH₃NH₂, é uma base fraca com Kb = 4,4 × 10⁻⁴. Calcule o pH de uma solução 0,20 mol/L e verifique se a aproximação é aceitável.",
      steps: [
        "Equilíbrio: CH₃NH₂ + H₂O ⇌ CH₃NH₃⁺ + OH⁻. ICE: base: 0,20 − x; [CH₃NH₃⁺] = [OH⁻] = x.",
        "Kb = x² / (0,20 − x) = 4,4 × 10⁻⁴. Aproximando 0,20 − x ≈ 0,20: x = √(4,4 × 10⁻⁴ × 0,20) = √(8,8 × 10⁻⁵) = 9,4 × 10⁻³ mol/L.",
        "Critério: x / C₀ = 9,4 × 10⁻³ / 0,20 = 4,7 %. Está abaixo de 5 %, mas por pouco.",
        "pOH = −log(9,4 × 10⁻³) = 2,03 e pH = 14 − 2,03 = 11,97.",
        "Sem aproximar: x² + 4,4 × 10⁻⁴ x − 8,8 × 10⁻⁵ = 0 → x = 9,16 × 10⁻³ → pOH = 2,04 e pH = 11,96. A diferença é de 0,01 unidade de pH: a aproximação foi aceitável.",
      ],
      answer: "pH ≈ 11,97 (11,96 sem aproximação); a aproximação é aceitável, com x / C₀ = 4,7 %.",
      porque: { pergunta: "Por que a conta achou primeiro o pOH, e não o pH?", resposta: "Porque a metilamina é uma base: o que ela forma na água é OH⁻, e x é [OH⁻]. O pH sai depois, por 14 − pOH. Chamar −log x de pH daria 2,03, um valor ácido, impossível para uma base." },
    },
  ],
  simulation: {
    id: "ph-acido-fraco",
    prompt:
      "Com o ácido acético a 0,10 mol/L, preveja: se você diluir 100 vezes (0,0010 mol/L), o pH sobe 2 unidades, como no ácido forte? E a porcentagem ionizada, sobe ou desce? Mova o controle de concentração e confira. Depois olhe a leitura 'x/C₀ aprox.': em que concentração o critério de 5 % deixa de valer? Por fim troque para o HCl e compare como o pH muda com a diluição.",
  },
  historia: {
    marcos: [
      { quando: "1778–1779", titulo: "Lavoisier erra com estilo", texto: "Antoine Lavoisier conclui que a parte do ar responsável pela combustão é também a origem da acidez, e a batiza de *oxigênio*, do grego *formador de ácidos*. A teoria estava errada, e o nome ficou. É por isso que o elemento se chama assim." },
      { quando: "1810", titulo: "Davy e um ácido sem oxigênio", texto: "Humphry Davy argumenta que o cloro é um elemento, e lhe dá o nome atual. A consequência é séria: se o cloro é elemento, o ácido clorídrico é só hidrogênio e cloro. Havia ácido sem oxigênio nenhum." },
      { quando: "1838", titulo: "Liebig aponta para o hidrogênio", texto: "Justus von Liebig propõe que ácido é um composto com hidrogênio que pode ser trocado por um metal. É o que se vê quando o zinco borbulha num ácido e solta $\\ce{H2}$. O hidrogênio assume o papel que era do oxigênio." },
      { quando: "1884", titulo: "Arrhenius e os íons soltos", texto: "Svante Arrhenius explica por que certas soluções conduzem eletricidade: a substância já está separada em íons na água. Ácido é o que libera $\\ce{H+}$; base, o que libera $\\ce{OH-}$. Na mesma teoria, a própria água se ioniza um pouco, e daí vem o $K_w$." },
      { quando: "1909", titulo: "Sørensen inventa o pH", texto: "No Laboratório Carlsberg, na Dinamarca, Søren Sørensen precisa falar de concentrações como 0,0000001 sem contar zeros. A solução é usar o expoente. Em 1924 a definição foi revista, para combinar com as medidas feitas com eletrodos." },
      { quando: "1923", titulo: "Três nomes no mesmo ano", texto: "Johannes Brønsted, na Dinamarca, e Thomas Martin Lowry, na Inglaterra, propõem em separado que ácido doa próton e base recebe. No mesmo ano, Gilbert N. Lewis amplia: ácido é quem aceita um par de elétrons. As duas definições se completam, e as duas estão na primeira seção deste tópico." },
    ],
    alegorias: [
      { titulo: "Batata quente", texto: "O próton é a batata: o ácido é quem está com ela e quer passar, e a base é quem aceita pegar. Quem passou a batata agora pode recebê-la de volta: virou a base conjugada. Se o ácido passa com muita facilidade, a base conjugada dele quase não a quer de volta.", ondeFalha: "na brincadeira a batata para com alguém. Na solução ela passa sem parar, nos dois sentidos, e o que fica constante é quantas estão de cada lado." },
      { titulo: "A escala dos terremotos", texto: "Um terremoto de magnitude 7 não é um pouco mais forte que um de 5: a amplitude do tremor é 100 vezes maior, porque a escala é logarítmica. O pH também: pH 3 tem 100 vezes mais $\\ce{H+}$ que pH 5. Passar de 6 para 5 numa lagoa parece pouco, e é 10 vezes mais ácido.", ondeFalha: "na magnitude, número maior é tremor mais forte. No pH é o contrário: número menor é mais ácido, por causa do sinal de menos na definição." },
    ],
  },
  mindmap: {
    label: "Ácido-base e pH",
    note: "Transferência de prótons em água; o equilíbrio vai para o ácido e a base mais fracos.",
    children: [
      {
        label: "Definições",
        note: "Cada uma inclui a anterior.",
        children: [
          { label: "Arrhenius: H⁺ / OH⁻", note: "Só em água." },
          { label: "Brønsted: doa/recebe H⁺", note: "Define pares conjugados." },
          { label: "Lewis: par de elétrons", note: "Ácido recebe o par; base doa." },
        ],
      },
      {
        label: "Pares conjugados",
        note: "Diferem de um H⁺.",
        children: [
          { label: "Ácido forte → base fraca", note: "E vice-versa." },
          { label: "Anfiprótico", note: "H₂O, HCO₃⁻: ácido e base." },
          { label: "Ka · Kb = Kw", note: "Para o mesmo par." },
        ],
      },
      {
        label: "Água e pH",
        note: "Kw = 1,0 × 10⁻¹⁴ a 25 °C.",
        children: [
          { label: "Kw = [H⁺][OH⁻]", note: "Produto iônico da água." },
          { label: "pH + pOH = 14", note: "A 25 °C." },
          { label: "pH = −log [H⁺]", note: "Cada unidade vale um fator 10." },
        ],
      },
      {
        label: "Ácidos/bases fortes",
        note: "Ionização total.",
        children: [
          { label: "[H⁺] = C · (nº de H⁺)", note: "Ba(OH)₂ libera 2 OH⁻." },
          { label: "Água só importa < 10⁻⁶ M", note: "Em soluções muito diluídas." },
        ],
      },
      {
        label: "Ácidos/bases fracos",
        note: "Ionização parcial.",
        children: [
          { label: "Ka = x²/(C₀ − x)", note: "Tabela ICE." },
          { label: "x < 5 % de C₀", note: "Critério da aproximação." },
          { label: "% ionização cresce na diluição", note: "x / C₀ × 100 %." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Esquecer a estequiometria: Ca(OH)₂ e Ba(OH)₂ liberam 2 OH⁻ por fórmula, então [OH⁻] = 2C.",
    "Calcular pH = −log[OH⁻] em solução básica. O que se obtém com [OH⁻] é o pOH; pH = 14 − pOH.",
    "Usar x = √(Ka · C₀) sem conferir o limite de 5 %. Com Ka grande ou C₀ pequeno a aproximação falha.",
    "Chamar de 'fraco' o ácido diluído e de 'forte' o concentrado. Força é grau de ionização; concentração é quantidade dissolvida.",
    "Achar que pH 7 é neutro em qualquer temperatura: neutro é [H⁺] = [OH⁻].",
    "Associar Ka grande a base conjugada forte. É o contrário: ácido forte tem base conjugada fraca.",
    "Inverter o sinal do expoente ao passar de pH para concentração: pH 3 é [H⁺] = 10⁻³ mol/L, e não 10³.",
    "Em soluções de ácido forte muito diluídas (≲ 10⁻⁶ mol/L), ignorar a contribuição da água.",
  ],
  curiosities: [
    "O pH foi introduzido em 1909 pelo químico dinamarquês Søren Sørensen, no Laboratório Carlsberg, com o H escrito como subscrito do p minúsculo. Em 1924 a definição foi revista para o pH moderno, de modo a acomodar medidas feitas com células eletroquímicas.",
    "O ácido secretado pelas células do estômago chega a pH 0,8; diluído no lúmen, o suco gástrico humano fica entre pH 1 e 3, bem mais ácido que o da maioria dos outros animais e parecido com o de carnívoros que comem carniça.",
    "A cor das hortênsias (Hydrangea macrophylla) depende do pH do solo: solo ácido (pH abaixo de 7) costuma dar flores mais azuis, e solo alcalino (pH acima de 7), flores rosa ou até vermelhas. A mudança vem do pigmento das flores na presença de íons alumínio que a planta pode absorver.",
    "A chuva ácida tem em média pH entre 4 e 5, enquanto a maior parte das águas, inclusive a potável, fica entre 6,5 e 8,5.",
  ],
  applications: [
    {
      title: "Cloro de piscina: pH decide quanto desinfetante sobra",
      text: "O cloro age como ácido hipocloroso: HOCl ⇌ H⁺ + OCl⁻, com pKa ≈ 7,5. O HOCl é a forma que desinfeta melhor. Pela relação de pares conjugados, em pH = pKa metade do cloro está como HOCl, e em pH 8,5 só cerca de 9 %. Por isso piscinas são mantidas perto de pH 7,2 a 7,8.",
    },
    {
      title: "Antiácidos: bases fracas contra o HCl do estômago",
      text: "Mg(OH)₂, Al(OH)₃ e NaHCO₃ reagem com o H⁺ em excesso do estômago (pH 1 a 3). Como são bases fracas ou pouco solúveis, elevam o pH aos poucos sem deixá-lo fortemente básico, o que um hidróxido forte como o NaOH faria.",
    },
    {
      title: "Calagem do solo",
      text: "Solos ácidos limitam o crescimento de várias culturas. A calagem espalha CaCO₃ ou Ca(OH)₂ para elevar o pH: o carbonato é a base conjugada de um ácido fraco e consome H⁺ do solo (CO₃²⁻ + 2 H⁺ → H₂O + CO₂). O acompanhamento é feito medindo o pH do solo.",
    },
  ],
  quiz: [
    {
      id: "equilibrio-acido-base-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "O BF₃ reage com a amônia formando F₃B–NH₃, sem transferência de H⁺. Segundo qual definição o BF₃ é um ácido?",
      options: ["Arrhenius", "Brønsted–Lowry", "Lewis", "Nenhuma: não é uma reação ácido-base"],
      correct: 2,
      explanation:
        "O BF₃ tem um orbital vazio e **recebe** o par de elétrons do N da amônia: é ácido de Lewis. Não libera H⁺ nem OH⁻ (Arrhenius) e não doa próton (Brønsted–Lowry). A reação é ácido-base sim, na definição mais geral.",
    },
    {
      id: "equilibrio-acido-base-q2",
      kind: "mcq",
      nivel: 1,
      prompt: "Qual é a base conjugada do íon amônio, NH₄⁺?",
      options: ["NH₃", "NH₄OH", "NH₂⁻", "NH₅²⁺"],
      correct: 0,
      explanation:
        "A base conjugada se forma quando o ácido **perde um** H⁺: NH₄⁺ → NH₃ + H⁺. NH₂⁻ perdeu dois prótons: é a base conjugada do NH₃, não do NH₄⁺. NH₄OH é só outra forma de escrever amônia em água, e quem o escolhe confunde 'base conjugada' com 'base de Arrhenius'. NH₅²⁺ seria o NH₄⁺ ganhando um próton, o sentido oposto.",
    },
    {
      id: "equilibrio-acido-base-q3",
      kind: "mcq",
      nivel: 2,
      prompt: "HF tem Ka = 6,8 × 10⁻⁴ e HCN tem Ka = 4,9 × 10⁻¹⁰. Qual das bases conjugadas, F⁻ ou CN⁻, é a mais forte?",
      options: ["F⁻, porque o HF é o ácido mais forte", "CN⁻, porque o HCN é o ácido mais fraco", "As duas são igualmente fortes", "Nenhuma das duas se comporta como base"],
      correct: 1,
      explanation:
        "Quanto mais fraco o ácido, mais forte a base conjugada. O HCN, com Ka muito menor, retém o próton, então o CN⁻ tem forte tendência a recebê-lo de volta: Kb(CN⁻) = Kw/Ka = 2,0 × 10⁻⁵, contra 1,5 × 10⁻¹¹ do F⁻. Quem escolhe F⁻ associa ácido forte a base conjugada forte, o contrário do correto.",
    },
    {
      id: "equilibrio-acido-base-q4",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o pH de uma solução de Ca(OH)₂ 0,0050 mol/L a 25 °C? (base forte; considere a dissociação completa)",
      answer: 12,
      tolerance: 0.01,
      explanation:
        "Ca(OH)₂ → Ca²⁺ + 2 OH⁻, então [OH⁻] = 2 × 0,0050 = 0,010 mol/L, pOH = 2,00 e pH = 14 − 2,00 = 12,00. Quem esquece o fator 2 usa [OH⁻] = 0,0050 e obtém pH 11,70. Quem calcula −log[OH⁻] e para aí responde 2,00 (que é o pOH).",
    },
    {
      id: "equilibrio-acido-base-q5",
      kind: "num",
      nivel: 2,
      prompt: "Uma amostra tem pH = 8,40. Qual é [H⁺], em unidades de 10⁻⁹ mol/L?",
      answer: 3.981,
      tolerance: 0.02,
      explanation:
        "[H⁺] = 10^(−8,40) = 3,98 × 10⁻⁹ mol/L, ou seja, 3,98 em unidades de 10⁻⁹. Se você obteve 2,5 × 10⁸ ou 8,40 × 10⁻⁹, trocou o sinal do expoente ou copiou o valor do pH em vez de elevar 10 a ele.",
    },
    {
      id: "equilibrio-acido-base-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "Ao diluir uma solução de ácido fraco, o que acontece com a porcentagem de ionização?",
      options: ["Fica igual, porque depende só do ácido", "Diminui", "Fica igual, porque Ka não muda", "Aumenta"],
      correct: 3,
      explanation:
        "Ka é constante, mas a diluição reduz Q abaixo de Ka e o equilíbrio HA ⇌ H⁺ + A⁻ se desloca para o lado com mais partículas: a fração ionizada **cresce** (x/C₀ ≈ √(Ka/C₀)). A [H⁺] total ainda cai. 'Fica igual' confunde constância de Ka com constância da fração ionizada.",
    },
    {
      id: "equilibrio-acido-base-q9",
      kind: "num",
      nivel: 2,
      prompt: "Qual é o Kb do íon CN⁻ (base conjugada do HCN, Ka = 4,9 × 10⁻¹⁰), em unidades de 10⁻⁵?",
      answer: 2.041,
      tolerance: 0.02,
      explanation:
        "Para um par conjugado, Ka · Kb = Kw. Kb = 1,0 × 10⁻¹⁴ / 4,9 × 10⁻¹⁰ = 2,04 × 10⁻⁵. Quem divide Ka por Kw obtém 4,9 × 10⁴, valor absurdo para uma base fraca.",
    },
    {
      id: "equilibrio-acido-base-q6",
      kind: "num",
      nivel: 3,
      prompt: "Calcule o pH de uma solução 0,10 mol/L de um ácido fraco HA com Ka = 1,0 × 10⁻⁶.",
      answer: 3.5,
      tolerance: 0.01,
      explanation:
        "x = √(Ka · C₀) = √(1,0 × 10⁻⁶ × 0,10) = √(1,0 × 10⁻⁷) = 3,2 × 10⁻⁴ mol/L; x / C₀ = 0,32 % < 5 %, então a aproximação vale. pH = −log(3,2 × 10⁻⁴) = 3,50. Quem usa [H⁺] = C₀ (como se fosse forte) obtém pH 1,00.",
    },
    {
      id: "equilibrio-acido-base-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Qual é o pH de uma solução de HCl 1,0 × 10⁻⁸ mol/L a 25 °C?",
      options: ["8,00", "Exatamente 7,00", "Aproximadamente 6,98", "6,00"],
      correct: 2,
      explanation:
        "A água já fornece 1,0 × 10⁻⁷ mol/L de H⁺, bem mais que o HCl. Resolvendo [H⁺] = C + Kw/[H⁺], resulta [H⁺] = 1,05 × 10⁻⁷ mol/L e pH = 6,98: ligeiramente ácida. 8,00 sai de −log(10⁻⁸) direto, o que daria uma solução básica por adição de ácido. 6,00 vem de confundir pH + pOH = 14 com subtração.",
    },
    {
      id: "equilibrio-acido-base-q10",
      kind: "mcq",
      nivel: 3,
      prompt: "A 60 °C a água pura tem pH de cerca de 6,5. Nessa temperatura ela está:",
      options: [
        "neutra, porque [H⁺] = [OH⁻]; só o Kw é maior",
        "ligeiramente ácida, porque o pH é menor que 7",
        "ligeiramente básica, porque o aquecimento expulsa H⁺",
        "com mais H⁺ que OH⁻, porque a autoionização é endotérmica",
      ],
      correct: 0,
      explanation:
        "Neutro quer dizer [H⁺] = [OH⁻], e na água pura eles sempre se formam aos pares. O 7 só vale a 25 °C, quando Kw = 10⁻¹⁴. A 60 °C o Kw é cerca de 10 vezes maior, e o pH neutro cai para ½·pKw ≈ 6,5.",
    },
    {
      id: "equilibrio-acido-base-q11",
      kind: "num",
      nivel: 4,
      prompt: "Misturam-se 50,0 mL de HCl 0,100 mol/L e 30,0 mL de NaOH 0,150 mol/L. Qual é o pH da mistura?",
      answer: 2.2,
      unit: "(pH)",
      tolerance: 0.01,
      explanation:
        "H⁺: 5,00 mmol; OH⁻: 4,50 mmol. Sobram 0,50 mmol de H⁺ em 80,0 mL: 6,25 × 10⁻³ mol/L, e pH = 2,20. Quem esquece de somar os volumes acha 2,00. E repare: 90 % do ácido foi neutralizado, e o pH só foi de 1,0 a 2,2.",
    },
    {
      id: "equilibrio-acido-base-q12",
      kind: "num",
      nivel: 4,
      prompt: "Qual é o pH de uma solução de NaCN 0,10 mol/L a 25 °C? (Ka do HCN = 4,9 × 10⁻¹⁰)",
      answer: 11.15,
      unit: "(pH)",
      tolerance: 0.005,
      explanation:
        "O Na⁺ não reage; o CN⁻ é a base conjugada de um ácido fraco, com Kb = 10⁻¹⁴/4,9 × 10⁻¹⁰ = 2,04 × 10⁻⁵. [OH⁻] ≈ √(2,04 × 10⁻⁵ × 0,10) = 1,43 × 10⁻³, pOH = 2,85 e pH = 11,15. Sal não é sinônimo de solução neutra: depende de quem são os pais dos íons.",
    },
    {
      id: "equilibrio-acido-base-q13",
      kind: "num",
      nivel: 5,
      prompt: "Misturam-se 100 mL de CH₃COOH 0,20 mol/L (Ka = 1,8 × 10⁻⁵) e 50 mL de NaOH 0,20 mol/L. Qual é o pH?",
      answer: 4.74,
      unit: "(pH)",
      tolerance: 0.005,
      explanation:
        "O NaOH (10 mmol) neutraliza metade do ácido (20 mmol): sobram 10 mmol de CH₃COOH e 10 mmol de CH₃COO⁻. Com as duas concentrações iguais, Ka = [H⁺]·[A⁻]/[HA] = [H⁺], e pH = pKa = 4,74. O volume se cancela. É assim que se lê o Ka numa curva de titulação: no meio do caminho até a neutralização.",
    },
    {
      id: "equilibrio-acido-base-q14",
      kind: "num",
      nivel: 5,
      prompt: "O H₂SO₄ é forte na 1ª ionização, e na 2ª tem Ka₂ = 1,2 × 10⁻². Qual é o pH de uma solução de H₂SO₄ 0,010 mol/L?",
      answer: 1.84,
      unit: "(pH)",
      tolerance: 0.005,
      explanation:
        "A 1ª dá 0,010 de H⁺ e 0,010 de HSO₄⁻. Na 2ª, (0,010 + x)·x/(0,010 − x) = 0,012, e x = 0,0045. [H⁺] = 0,0145 e pH = 1,84. Só a 1ª daria 2,00; supor as duas completas, 1,70. O H⁺ da primeira segura a segunda, que não chega à metade.",
    },
  ],
  problemIds: ["quimica-ph-acido-fraco"],
};
