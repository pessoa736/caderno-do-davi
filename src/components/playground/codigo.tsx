/**
 * Código de um bloco. Linha comprida continua embaixo, com recuo, em vez de sumir à direita: no celular,
 * a diferença entre o bloco certo e a armadilha costuma estar justamente no fim da linha.
 */
export function Codigo({ texto }: { texto: string }) {
  const linhas = texto.split("\n");
  return linhas.map((l, i) => {
    const recuo = l.length - l.trimStart().length + 4;
    return (
      <span key={i} className="block whitespace-pre-wrap [overflow-wrap:anywhere]" style={{ paddingLeft: `${recuo}ch`, textIndent: `-${recuo}ch` }}>
        {l + (i < linhas.length - 1 ? "\n" : "")}
      </span>
    );
  });
}
