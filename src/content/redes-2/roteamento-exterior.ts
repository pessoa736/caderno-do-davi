import type { Topic } from "../types.ts";

export const topic: Topic = {
  slug: "roteamento-exterior",
  title: "Roteamento Exterior: BGP",
  summary:
    "O BGP liga os sistemas autônomos da internet trocando prefixos com o caminho de ASes (`AS_PATH`); a escolha da rota segue política e atributos (`LOCAL_PREF`, `AS_PATH`, MED…), não uma métrica técnica única.",
  objectives: [
    "Explicar o que são AS e ASN (16 e 32 bits) e por que a internet precisa de um protocolo de política entre ASes.",
    "Diferenciar eBGP de iBGP e explicar a regra de não repassar rota iBGP a outro par iBGP, a malha completa e o route reflector.",
    "Descrever os estados da sessão BGP sobre TCP 179 e os atributos principais.",
    "Aplicar a ordem de decisão do BGP (`LOCAL_PREF`, `AS_PATH`, ORIGIN, MED, eBGP × iBGP…) para escolher uma rota.",
    "Explicar sequestro de prefixo e route leak, e como o RPKI ajuda a mitigar.",
  ],
  prerequisites: ["roteamento-interior"],
  antes: [
    { tema: "Sistema autônomo", lembrete: "Redes sob uma mesma administração, identificadas por um número, o ASN." },
    { tema: "Prefixo mais longo", lembrete: "Se duas rotas servem, o pacote segue a mais específica: /24 ganha de /16." },
    { tema: "Dentro e fora do AS", lembrete: "Dentro, OSPF ou IS-IS procuram o menor custo. Entre ASes, o BGP segue contrato e política." },
  ],
  hook: {
    question:
      "Em 2008, o YouTube ficou fora do ar em boa parte do mundo por cerca de duas horas. Não foi ataque aos servidores nem falha de DNS. O que um provedor do outro lado do mundo poderia ter feito para \"roubar\" o tráfego do YouTube?",
    answer:
      "Ele **anunciou via BGP um prefixo mais específico**. O YouTube anunciava 208.65.152.0/22. Para bloquear o site no país, a Pakistan Telecom criou uma rota para **208.65.153.0/24**, e esse anúncio vazou para o seu provedor de trânsito, que o repassou para o mundo. Como roteadores preferem o **prefixo mais longo**, o /24 venceu o /22 em toda parte, e o tráfego foi parar no Paquistão. O BGP, por padrão, **confia no que os vizinhos anunciam**. É isso que mecanismos como o **RPKI** tentam corrigir.",
  },
  sections: [
    {
      title: "AS, ASN e por que o BGP é diferente",
      body: `A internet é uma rede de **sistemas autônomos** (provedores, operadoras, nuvens, universidades). Cada um é identificado por um **ASN**:

- **16 bits:** 1 a 65 535, com a faixa **64 512–65 534** reservada para uso privado.
- **32 bits** (RFC 6793): até 4 294 967 295, com a faixa privada 4 200 000 000–4 294 967 294.

O **BGP-4** (RFC 4271) é o único EGP em uso. Ele é um protocolo de **vetor de caminho** (*path vector*): anuncia **prefixos** (NLRI) junto com a lista de ASes que o anúncio atravessou, o \`AS_PATH\`.

O BGP é diferente de um IGP:

- a decisão é por **política** (contratos, custo, confiança), e não pela menor métrica técnica;
- o \`AS_PATH\` evita laços: um AS que vê seu próprio ASN no caminho descarta a rota;
- roda sobre **TCP, porta 179**, o que dá entrega confiável e ordenada, e por isso só envia **mudanças** (UPDATE), sem tabela periódica;
- carrega a tabela da internet inteira, perto de um milhão de prefixos IPv4, e converge devagar de propósito.`,
    },
    {
      title: "eBGP, iBGP e a sessão",
      body: `- **eBGP:** entre ASes diferentes, em geral entre roteadores diretamente conectados. Ao repassar uma rota, o roteador **acrescenta seu ASN** ao \`AS_PATH\` e troca o \`NEXT_HOP\` pelo próprio endereço.
- **iBGP:** entre roteadores do **mesmo** AS, para que todos conheçam as rotas externas. Não altera o \`AS_PATH\` e, por padrão, não altera o \`NEXT_HOP\`, que precisa ser alcançável pelo IGP.

**Regra do iBGP:** uma rota aprendida de um par iBGP **não é repassada a outro par iBGP**. Como o \`AS_PATH\` não muda dentro do AS, essa é a proteção contra laços internos. Consequência: os roteadores iBGP precisam de **malha completa**, com n(n−1)/2 sessões. Com 10 roteadores são 45 sessões; com 100, 4950.

**Soluções:** **route reflectors** (RFC 4456), em que um refletor repassa rotas entre seus clientes e cada cliente fala só com o refletor; ou **confederações** (RFC 5065).

**Estados da sessão:** Idle → Connect → Active → OpenSent → OpenConfirm → **Established**. Em Established trocam-se UPDATE, KEEPALIVE e NOTIFICATION. Timers padrão: **hold time 180 s** e **keepalive 60 s**, um terço do hold.`,
      pausa: { pergunta: "Um roteador aprendeu uma rota de um par iBGP. Ele a repassa a outro par iBGP?", resposta: "Não. Dentro do AS o `AS_PATH` não muda, e não haveria como perceber um laço. Por isso todos precisam falar com todos, ou com um refletor de rotas." },
    },
    {
      title: "Atributos de caminho",
      body: `- **ORIGIN** (obrigatório): de onde veio a rota. IGP (i) é preferido a EGP (e), que é preferido a incompleto (?).
- \`AS_PATH\` (obrigatório): a sequência de ASes. **Mais curto é melhor.** O *prepend*, repetir o próprio ASN, torna um caminho artificialmente mais longo e é usado para desestimular entradas.
- \`NEXT_HOP\` (obrigatório): o endereço para onde encaminhar.
- \`LOCAL_PREF\` (dentro do AS): preferência de **saída** do AS inteiro. Padrão 100; **maior é melhor**. Não é enviado a vizinhos eBGP.
- **MED** (opcional): \"dica\" que um AS dá ao vizinho sobre por qual **entrada** prefere receber tráfego. **Menor é melhor**, e em geral só se compara entre rotas vindas do mesmo AS vizinho.
- **COMMUNITY:** etiquetas para política, como \`NO_EXPORT\`, ou para pedir blackhole.

> **WEIGHT** não é atributo do padrão: é proprietário da Cisco, local ao roteador e não anunciado. Aparece no topo da ordem de decisão dos roteadores Cisco.`,
      pausa: { pergunta: "Você quer que o tráfego saia do seu AS pelo provedor B. Mexe no `LOCAL_PREF` ou no MED?", resposta: "No `LOCAL_PREF`, que decide a saída: maior ganha. O MED é uma dica ao vizinho sobre por onde entrar, e ele pode ignorar." },
    },
    {
      title: "Processo de decisão",
      body: `Para um mesmo prefixo, o roteador compara as rotas candidatas nesta ordem, em geral, e para no primeiro critério que desempata:

1. **WEIGHT** maior (só Cisco).
2. \`LOCAL_PREF\` maior.
3. Rota originada localmente.
4. \`AS_PATH\` mais curto.
5. **ORIGIN** menor: i < e < ?.
6. **MED** menor.
7. **eBGP** preferido a iBGP.
8. Menor métrica IGP até o \`NEXT_HOP\` (*hot potato*: entregar o tráfego o quanto antes).
9. Desempates finais: rota mais antiga, menor router ID, menor endereço do vizinho.

**Antes de tudo isso, vale o encaminhamento:** se existem rotas para 200.10.0.0/16 e 200.10.5.0/24, um pacote para 200.10.5.7 segue a **/24**, o **prefixo mais longo**, qualquer que seja o atributo. O processo de decisão escolhe entre rotas para o **mesmo** prefixo.`,
    },
    {
      title: "Política, IXPs e segurança",
      body: `**Relações comerciais:**

- **Trânsito:** o cliente paga ao provedor para alcançar a internet inteira.
- **Peering:** dois ASes trocam o tráfego dos próprios clientes sem pagamento, porque é bom para os dois.

Uma política comum (de Gao e Rexford): rotas de clientes são anunciadas a todos; rotas de peers e de provedores só são anunciadas a clientes. Violar isso é um **route leak**: o AS passa a servir de trânsito sem querer.

**IXPs (pontos de troca de tráfego):** lugares onde muitos ASes se conectam para fazer peering, em geral por um servidor de rotas (*route server*). No Brasil, o **IX.br**, do NIC.br, mantém pontos em dezenas de cidades. São Paulo é um dos maiores IXPs do mundo.

**Sequestro de prefixo (hijack):** um AS anuncia um prefixo que não é dele, ou um mais específico, como no caso do YouTube em 2008.

**RPKI:** certificados que ligam prefixos aos ASes autorizados a originá-los, por meio de **ROAs**. Roteadores com validação de origem descartam anúncios **inválidos**. O RPKI protege a **origem**; a segurança do caminho inteiro (BGPsec, ASPA) ainda está em adoção.`,
      pausa: { pergunta: "Por que um anúncio falso de /24 rouba o tráfego de quem anuncia um /22?", resposta: "Porque o roteador escolhe o prefixo mais longo antes de olhar qualquer atributo. O /24 é mais específico e ganha em todo lugar que aceitar o anúncio." },
    },
  ],
  workedExamples: [
    {
      statement:
        "O roteador R, no AS 65000, recebe três rotas para 203.0.113.0/24: (A) `LOCAL_PREF` 100, `AS_PATH` 65010 65020 65030; (B) `LOCAL_PREF` 100, `AS_PATH` 65040 65030; (C) `LOCAL_PREF` 150, `AS_PATH` 65050 65060 65070 65030. Qual ele escolhe? Se o administrador baixar o `LOCAL_PREF` de C para 100, o que muda?",
      steps: [
        "Sem WEIGHT configurado, o primeiro critério é o `LOCAL_PREF`, e maior vence: C tem 150, contra 100 de A e B.",
        "C é escolhida, mesmo com o `AS_PATH` mais longo (4 ASes). O `LOCAL_PREF` vem antes do comprimento do `AS_PATH`.",
        "Com C em 100, as três empatam no `LOCAL_PREF`. Nenhuma é originada localmente.",
        "Próximo critério, o `AS_PATH`: A tem 3, B tem 2 e C tem 4. A mais curta é B.",
        "B é escolhida. A política (`LOCAL_PREF`) se sobrepõe à \"distância\" (`AS_PATH`), que só decide quando a política empata.",
      ],
      answer: "Com `LOCAL_PREF` 150, escolhe C. Com tudo em 100, escolhe B, pelo `AS_PATH` mais curto (2 ASes).",
      porque: { pergunta: "Por que a rota C ganhou, mesmo passando por mais ASes?", resposta: "Porque o `LOCAL_PREF` é comparado antes, e C tem 150. Ele é a vontade do administrador: um contrato mais barato, por exemplo, vale mais que um caminho curto. O tamanho do `AS_PATH` só decide quando essa vontade empata." },
    },
    {
      statement:
        "Um AS tem 12 roteadores que falam iBGP. Quantas sessões são necessárias em malha completa? E com 2 route reflectors redundantes, em que os outros 10 são clientes de ambos e os dois refletores conversam entre si?",
      steps: [
        "Malha completa: n(n−1)/2 com n = 12, ou seja, 12·11/2 = 66 sessões.",
        "Com refletores, cada um dos 10 clientes fala com os 2 refletores: 10 × 2 = 20 sessões.",
        "Some a sessão entre os dois refletores: 20 + 1 = 21.",
        "A redução vem de o refletor ter permissão para repassar rotas iBGP aos clientes. Ele usa `ORIGINATOR_ID` e `CLUSTER_LIST` para evitar laços, já que o `AS_PATH` não muda dentro do AS.",
      ],
      answer: "66 sessões em malha completa; 21 com dois route reflectors.",
      porque: { pergunta: "Por que usar dois refletores, se um já repassa as rotas?", resposta: "Porque com um só, a queda dele deixaria os outros sem as rotas externas. O segundo leva o total de 11 para 21 sessões, ainda bem abaixo das 66 da malha completa." },
    },
  ],
  simulation: {
    id: "decisao-bgp",
    prompt:
      "A rota C tem o caminho mais longo das três. Por que ela é a escolhida? Se as três tiverem o mesmo `LOCAL_PREF`, qual ganha?",
  },
  historia: {
    marcos: [
      { quando: "Outubro de 1982", titulo: "Uma rede de redes precisa de fronteiras", texto: "A BBN desenvolve o EGP, descrito por Eric Rosen na RFC 827. A função dele é ligar sistemas autônomos diferentes: dentro de casa, cada rede usa o protocolo que quiser; na porta, todas falam o mesmo. A divisão entre roteamento interior e exterior vem daí, e o EGP dura até meados dos anos 1990." },
      { quando: "Janeiro de 1989", titulo: "Dois guardanapos", texto: "Numa reunião do IETF em Austin, no Texas, Yakov Rekhter, Len Bosack e Kirk Lougheed sentam à mesa e desenham um protocolo novo em guardanapos. Os guardanapos viraram três folhas de papel, e as folhas viraram o primeiro BGP. Em junho sai a RFC 1105." },
      { quando: "1994", titulo: "O BGP assume", texto: "A versão 4 entra em uso na internet, e o EGP sai de cena. Cada anúncio leva a lista dos sistemas por onde passou. Se um deles vê o próprio número na lista, descarta o anúncio, e assim não se forma laço entre sistemas." },
      { quando: "25 de abril de 1997", titulo: "O AS 7007 engole a internet", texto: "Um roteador do AS 7007 anuncia, por engano, boa parte da própria tabela, em prefixos /24 e com o caminho reescrito como se começasse nele. O prefixo mais específico ganha, e o tráfego corre para um lugar que não tem como entregá-lo. Ninguém atacou nada: o BGP acreditou." },
      { quando: "2006", titulo: "As regras escritas de novo", texto: "Em janeiro sai a RFC 4271, a definição atual do BGP-4, com a ordem de decisão que se estuda aqui. Em abril, a RFC 4456 trata dos refletores de rota, para que uma rede grande não precise ligar cada roteador interno a todos os outros." },
      { quando: "24 de fevereiro de 2008", titulo: "O YouTube some por engano", texto: "A Pakistan Telecom queria bloquear o YouTube no país e anunciou para fora um /24 dele. O provedor de trânsito repassou. O YouTube reagiu com o mesmo /24 e depois com dois /25. Onze anos depois do AS 7007, a regra do prefixo mais longo foi o problema e a solução." },
      { quando: "Dezembro de 2012", titulo: "Acabaram os números", texto: "Os números de sistema autônomo tinham 16 bits, cerca de 65 mil. A RFC 6793 define os de 32 bits, com mais de 4 bilhões. A internet já tinha redes independentes demais para o espaço que se reservou no começo." },
    ],
    alegorias: [
      { titulo: "O passaporte carimbado", texto: "Cada anúncio de rota é um passaporte, e cada sistema por onde ele passa põe um carimbo. Quem recebe um passaporte com o próprio carimbo sabe que ele deu a volta e o recusa. Entre dois passaportes para o mesmo destino, em igualdade de condições, o de menos carimbos ganha.", ondeFalha: "na fronteira há um guarda que confere os carimbos. No BGP básico não há: qualquer um pode escrever o que quiser, e foi assim em 1997 e em 2008. Por isso existem filtros e validação de origem, por fora do protocolo." },
      { titulo: "A escolha da transportadora", texto: "Uma loja não manda tudo pela rota mais curta. Primeiro vem o contrato: com esta transportadora ela ganha, com aquela ela paga. Só entre contratos iguais ela olha a distância. O BGP decide assim: a preferência local vem antes do tamanho do caminho.", ondeFalha: "a loja escolhe a entrega inteira. Um sistema autônomo escolhe só o próximo passo, e o seguinte decide de novo pelos contratos dele. O caminho de ida e o de volta podem ser diferentes." },
    ],
  },
  mindmap: {
    label: "BGP",
    note: "Vetor de caminho entre ASes, guiado por política.",
    children: [
      {
        label: "AS e ASN",
        note: "16 bits (até 65 535) e 32 bits.",
        children: [{ label: "Privados: 64512–65534", note: "Não devem aparecer na internet." }],
      },
      {
        label: "Sessões",
        note: "TCP 179; Established troca UPDATEs.",
        children: [
          { label: "eBGP", note: "Entre ASes; acrescenta ASN ao `AS_PATH`." },
          { label: "iBGP", note: "Não repassa a outro par iBGP." },
          { label: "Route reflector", note: "Evita a malha n(n−1)/2." },
        ],
      },
      {
        label: "Decisão",
        note: "Para no primeiro critério que desempata.",
        children: [
          { label: "LOCAL_PREF maior", note: "Política de saída do AS." },
          { label: "AS_PATH menor", note: "Menos ASes no caminho." },
          { label: "MED menor", note: "Dica de entrada vinda do vizinho." },
        ],
      },
      {
        label: "Segurança",
        note: "O BGP confia nos vizinhos por padrão.",
        children: [
          { label: "Hijack e leak", note: "Prefixo alheio ou trânsito indevido." },
          { label: "RPKI / ROA", note: "Valida quem pode originar o prefixo." },
        ],
      },
    ],
  },
  commonMistakes: [
    "Achar que o BGP escolhe o caminho mais rápido: ele escolhe por política, e o `AS_PATH` só conta ASes, não saltos nem banda.",
    "Pôr o `AS_PATH` antes do `LOCAL_PREF` na ordem de decisão: a preferência local vem primeiro.",
    "Esquecer que o prefixo mais longo vence no encaminhamento, antes de qualquer atributo. Foi assim que o /24 roubou o tráfego do /22.",
    "Achar que um roteador iBGP repassa a outros pares iBGP o que aprendeu via iBGP: não repassa, e daí a malha completa ou os route reflectors.",
    "Tratar WEIGHT como atributo padrão do BGP: é proprietário da Cisco e local ao roteador.",
  ],
  curiosities: [
    "O incidente do YouTube foi em 24 de fevereiro de 2008 (estudo de caso do RIPE NCC). A Pakistan Telecom anunciou 208.65.153.0/24; o trânsito PCCW o propagou. Cerca de 80 minutos depois, o YouTube reagiu anunciando o mesmo /24 e depois dois /25, mais específicos ainda: usou a mesma regra do prefixo mais longo para retomar o tráfego.",
    "A primeira versão do BGP (RFC 1105, de 1989) foi esboçada por Kirk Lougheed (Cisco) e Yakov Rekhter (IBM) em guardanapos, num almoço durante uma reunião do IETF. O Computer History Museum a chama de \"protocolo dos dois guardanapos\"; outras fontes falam em três.",
    "Os ASNs de 16 bits se esgotaram na prática, e a RFC 6793 padronizou os ASNs de 4 bytes, que hoje somam mais de 4 bilhões de valores possíveis.",
  ],
  applications: [
    {
      title: "Multihoming de uma empresa ou universidade",
      text: "Uma instituição com dois provedores tem ASN próprio e anuncia seu prefixo aos dois via eBGP. Para preferir o provedor A na saída, aumenta o `LOCAL_PREF` das rotas vindas dele. Para preferir que o tráfego entre por A, faz prepend do próprio ASN nos anúncios para B, o que torna aquele caminho mais longo para o resto da internet.",
    },
    {
      title: "Proteger o prefixo da sua rede",
      text: "Criar ROAs no RPKI, no Brasil pelo Registro.br, diz quem pode originar o seu prefixo e com qual comprimento máximo. Provedores que validam a origem passam a descartar sequestros. Anunciar o prefixo com o comprimento exato registrado evita que um atacante vença com um mais específico.",
    },
  ],
  quiz: [
    {
      id: "roteamento-exterior-q1",
      kind: "mcq",
      nivel: 1,
      prompt: "Por que se diz que o BGP é um protocolo de vetor de caminho?",
      options: [
        "Porque cada anúncio carrega a lista de ASes atravessados (`AS_PATH`), usada na decisão e para evitar laços.",
        "Porque usa Dijkstra sobre o mapa da internet.",
        "Porque mede o atraso de cada caminho.",
        "Porque só anuncia o próximo salto.",
      ],
      correct: 0,
      explanation:
        "O `AS_PATH` é o \"vetor de caminho\": um AS que vê o próprio ASN na lista descarta a rota. Dijkstra é estado de enlace (OSPF). Medir atraso não é papel do BGP. Só o próximo salto seria vetor de distância.",
    },
    {
      id: "roteamento-exterior-q3",
      kind: "num",
      nivel: 1,
      prompt: "Quantas sessões iBGP são necessárias para uma malha completa entre 10 roteadores?",
      answer: 45,
      tolerance: 0.001,
      unit: "sessões",
      explanation:
        "n(n−1)/2 = 10·9/2 = 45. Quem responde 90 contou cada sessão duas vezes, uma de cada ponta. Quem responde 9 pensou num route reflector com 9 clientes, que é exatamente a solução para não precisar das 45.",
    },
    {
      id: "roteamento-exterior-q5",
      kind: "mcq",
      nivel: 1,
      prompt: "Em que porta e protocolo de transporte o BGP estabelece as sessões?",
      options: ["UDP 520", "UDP 179", "IP protocolo 89", "TCP 179"],
      correct: 3,
      explanation:
        "TCP 179: o BGP confia no TCP para entrega confiável e ordenada, e por isso só manda mudanças. UDP 520 é o RIP. O protocolo IP 89 é o OSPF, que nem usa TCP nem UDP.",
    },
    {
      id: "roteamento-exterior-q2",
      kind: "mcq",
      nivel: 2,
      prompt: "Qual atributo, quando maior, é preferido e define a política de saída do AS inteiro?",
      options: ["MED", "`AS_PATH`", "`LOCAL_PREF`", "ORIGIN"],
      correct: 2,
      explanation:
        "`LOCAL_PREF`: padrão 100, maior vence, distribuído só via iBGP. MED também é numérico, mas menor vence e influencia a entrada. `AS_PATH` mais curto vence. ORIGIN compara i, e e ?.",
    },
    {
      id: "roteamento-exterior-q4",
      kind: "mcq",
      nivel: 2,
      prompt:
        "Existem rotas para 200.10.0.0/16 (`AS_PATH` com 1 AS) e 200.10.5.0/24 (`AS_PATH` com 5 ASes). Um pacote para 200.10.5.7 vai pela:",
      options: [
        "/16, porque o `AS_PATH` é mais curto",
        "/24, porque o prefixo mais longo vence no encaminhamento",
        "rota com menor MED",
        "rota mais antiga",
      ],
      correct: 1,
      explanation:
        "São prefixos diferentes, e a tabela de encaminhamento usa o casamento de prefixo mais longo. O processo de decisão (`AS_PATH`, MED, idade) só compara rotas para o MESMO prefixo. Foi esse mecanismo que fez o /24 da Pakistan Telecom vencer o /22 do YouTube.",
    },
    {
      id: "roteamento-exterior-q6",
      kind: "num",
      nivel: 2,
      prompt: "Quantos endereços IPv4 há num prefixo /22?",
      answer: 1024,
      tolerance: 0.001,
      unit: "endereços",
      explanation:
        "2^(32−22) = 2¹⁰ = 1024. Quem responde 22 ou 2²² confundiu o comprimento do prefixo com a parte de host. Um /24 tem 256, e é 4 vezes mais específico que o /22.",
    },
    {
      id: "roteamento-exterior-q7",
      kind: "mcq",
      nivel: 2,
      prompt: "O que o RPKI, com ROAs, valida?",
      options: [
        "Que o AS que origina um prefixo está autorizado a originá-lo, e com que comprimento máximo.",
        "Que o caminho inteiro (`AS_PATH`) é legítimo.",
        "A criptografia do tráfego entre ASes.",
        "A velocidade dos enlaces entre ASes.",
      ],
      correct: 0,
      explanation:
        "O RPKI faz a validação de origem. A validação do caminho inteiro é objetivo do BGPsec e do ASPA, ainda em adoção. O RPKI não cifra tráfego; isso é papel do TLS e de VPNs. Ele bloqueia sequestros de origem, mas não todos os route leaks.",
    },
    {
      id: "roteamento-exterior-q8",
      kind: "mcq",
      nivel: 3,
      prompt: "Uma rota aprendida via iBGP é repassada por padrão a:",
      options: [
        "todos os pares iBGP e eBGP",
        "só aos pares iBGP",
        "só aos pares eBGP, e não a outros pares iBGP",
        "ninguém",
      ],
      correct: 2,
      explanation:
        "Pela regra do iBGP, rota de iBGP não vai a outro par iBGP, porque não há `AS_PATH` novo para detectar laços internos. Mas ela é anunciada a vizinhos eBGP. Daí a malha completa, ou o route reflector, que é a exceção controlada a essa regra.",
    },
    {
      id: "roteamento-exterior-q9",
      kind: "mcq",
      nivel: 3,
      prompt: "Uma universidade tem dois provedores e quer receber menos tráfego pelo provedor B, sem desligá-lo. O que ela faz nos anúncios para B?",
      options: [
        "Diminui o custo OSPF até o roteador de B",
        "Aumenta o `LOCAL_PREF` das rotas que envia a B",
        "Anuncia a B prefixos mais específicos",
        "Repete o próprio ASN no `AS_PATH`, para o caminho parecer mais longo",
      ],
      correct: 3,
      explanation:
        "É o *prepend*: quem compara os dois caminhos tende a escolher o mais curto. O `LOCAL_PREF` não sai do AS e só controla a SAÍDA. Prefixos mais específicos fariam o contrário e atrairiam todo o tráfego. É um pedido, não uma ordem: se o outro AS tiver `LOCAL_PREF` definido, ele ganha do `AS_PATH`.",
    },
    {
      id: "roteamento-exterior-q10",
      kind: "num",
      nivel: 4,
      prompt: "Quatro rotas eBGP para o mesmo prefixo, todas com ORIGIN igual e do mesmo AS vizinho: A (`LOCAL_PREF` 100, `AS_PATH` com 2, MED 50), B (100, 2, MED 10), C (90, 1, MED 0) e D (100, 3, MED 5). Qual é o MED da rota escolhida?",
      answer: 10,
      tolerance: 0.001,
      explanation:
        "`LOCAL_PREF` primeiro: C sai, com 90, mesmo tendo o caminho mais curto e o menor MED. `AS_PATH`: D sai, com 3. Entre A e B, o menor MED: B, com 10. Quem olha o MED antes escolhe C. Os critérios não se somam: cada um só é lido se o anterior empatou.",
    },
    {
      id: "roteamento-exterior-q11",
      kind: "mcq",
      nivel: 4,
      prompt: "Um provedor nacional recebe a mesma rota em São Paulo e em Natal, empatada em tudo até o `AS_PATH` e o MED. O tráfego de um cliente de Natal sai por onde, e como se chama isso?",
      options: [
        "Por São Paulo, que tem mais banda",
        "Por Natal: batata quente, a saída mais perto pelo IGP",
        "Pelas duas, sempre meio a meio",
        "Pela que foi aprendida por iBGP, que é mais confiável",
      ],
      correct: 1,
      explanation:
        "Empatados os atributos, e as rotas eBGP e iBGP comparadas, vale a menor métrica IGP até o `NEXT_HOP`: livrar-se do pacote o quanto antes, para gastar menos rede própria. Como o outro AS faz o mesmo na volta, a ida e a volta costumam passar por cidades diferentes.",
    },
    {
      id: "roteamento-exterior-q12",
      kind: "mcq",
      nivel: 5,
      prompt: "Uma empresa tem dois provedores, A e B. Por erro de filtro, ela anuncia a B todas as rotas que aprendeu de A. O que acontece?",
      options: [
        "B passa a cobrar menos, porque recebe mais rotas",
        "Nada: o `AS_PATH` detecta o laço e descarta os anúncios",
        "A internet inteira perde a rota para a empresa",
        "Ela vira trânsito entre os dois provedores, e o tráfego deles passa pelos enlaces dela até saturá-los",
      ],
      correct: 3,
      explanation:
        "É um *route leak*. Para B, rotas de cliente costumam ter `LOCAL_PREF` alto, porque o cliente paga: B prefere mandar tráfego por ela. Não há laço, então o `AS_PATH` não acusa nada. A regra de Gao e Rexford seria anunciar a um provedor só as próprias rotas e as dos seus clientes. O RPKI também não pega: a origem do prefixo está certa.",
    },
    {
      id: "roteamento-exterior-q13",
      kind: "num",
      nivel: 5,
      prompt: "Um ROA autoriza um AS a originar 203.0.112.0/22 com comprimento máximo 24. Quantos prefixos diferentes esse AS pode anunciar como válidos?",
      answer: 7,
      unit: "prefixos",
      tolerance: 0.001,
      explanation:
        "Um /22, dois /23 e quatro /24: 1 + 2 + 4 = 7. Um /25 sai inválido. Comprimento máximo folgado é um risco: um atacante que forje a origem no `AS_PATH` pode anunciar um /24 que o dono não usa, e ele passa como válido. Por isso se recomenda autorizar só o que de fato se anuncia.",
    },
  ],
  problemIds: [],
};
