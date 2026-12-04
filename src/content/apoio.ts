// Formas de apoiar o projeto, mostradas na página /apoiar.
// Para ligar uma opção nova, preencha a URL e troque `ativo` para true: a página e o rodapé
// não mudam, só a lista cresce. A ordem do array é a ordem na tela.

export type OpcaoApoio = {
  id: string;
  nome: string;
  // Uma linha dizendo para quem a opção serve (recorrente, avulsa, de fora do Brasil...).
  descricao: string;
  url: string;
  ativo: boolean;
};

export const opcoesApoio: OpcaoApoio[] = [
  {
    id: "github-sponsors",
    nome: "GitHub Sponsors",
    descricao: "Apoio mensal ou único pelo GitHub, com cartão. Funciona de qualquer país.",
    url: "https://github.com/sponsors/pessoa736",
    ativo: true,
  },
  // Próximas, quando forem criadas:
  // Pix com chave aleatória (não expõe CPF, telefone nem e-mail), com QR code e copia e cola.
  { id: "pix", nome: "Pix", descricao: "Qualquer valor, na hora, sem taxa.", url: "", ativo: false },
  { id: "ko-fi", nome: "Ko-fi", descricao: "Um café avulso, sem criar conta.", url: "", ativo: false },
];

export const repositorio = "https://github.com/pessoa736/estudos-ect";
export const avisarErro = `${repositorio}/issues/new`;
