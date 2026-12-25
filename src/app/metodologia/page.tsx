import type { Metadata } from "next";

export const metadata: Metadata = { title: "Metodologia" };

const rows: [string, string, string][] = [
  ["Prática de recuperação", "Tentar lembrar fixa mais do que reler (Roediger & Karpicke, 2006).", "Quiz de cada tópico e Revisão"],
  ["Repetição espaçada", "Revisões distribuídas no tempo vencem a maratona (Cepeda et al., 2006).", "Caixas de Leitner: 1, 3, 7, 16, 35 dias"],
  ["Prática intercalada", "Misturar tipos ensina a escolher o método (Rohrer & Taylor, 2007).", "Revisão mistura as matérias"],
  ["Exemplos resolvidos", "Reduzem carga cognitiva de iniciantes (Sweller).", "Passo a passo revelado aos poucos"],
  ["Passos apagados", "Tirar os passos do exemplo aos poucos, do último para o primeiro, leva de ler a resolver (Renkl & Atkinson, 2003).", "“Refazer”, no fim de cada exemplo"],
  ["Autoexplicação", "Quem explica para si o porquê de cada passo aprende mais com o mesmo exemplo (Chi et al., 1989).", "“Explique com suas palavras”"],
  ["Perguntas no meio da leitura", "Parar para responder segura a atenção e fixa o trecho (Szpunar et al., 2013).", "“Pare e responda”"],
  ["Pré-teste / geração", "Errar um palpite antes melhora a retenção depois (Richland et al., 2009).", "“Antes de estudar: preveja”"],
  ["Prever–Observar–Explicar", "Conflito entre previsão e resultado muda concepções.", "Prompt de toda simulação"],
  ["Codificação dupla + organizador prévio", "Visual + verbal; estrutura antes do detalhe (Paivio, Ausubel).", "Mapa mental antes da teoria"],
  ["Feedback explicativo", "Explicar o porquê corrige o erro de raiz.", "Explicação em toda questão"],
  ["Transferência", "Aplicar em tarefa nova exige compreensão.", "Problemas de programação"],
  ["Usar, modificar, criar", "Mexer num programa que já funciona, antes de escrever o seu, ajuda quem está começando (Lee et al., 2011).", "Playground de Lua, um por tópico"],
];

export default function Metodologia() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Por que o site é assim</h1>
      <p className="text-sm text-muted-foreground">
        Releitura e grifar são as estratégias mais populares e das menos eficazes (Dunlosky et al., 2013). Aqui o tempo vai para recuperar, manipular e aplicar.
      </p>
      <div className="space-y-2">
        {rows.map(([a, b, c]) => (
          <div key={a} className="rounded-lg border p-3 text-sm">
            <div className="font-semibold">{a}</div>
            <div className="text-muted-foreground">{b}</div>
            <div className="mt-1 text-xs">→ {c}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Detalhes e referências completas: docs/METODOLOGIA.md no repositório.</p>
    </div>
  );
}
