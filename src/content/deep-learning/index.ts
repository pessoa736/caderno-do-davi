import type { Subject } from "../types.ts";
import { topic as perceptronEMlp } from "./perceptron-e-mlp.ts";
import { topic as ativacaoPerdaBackprop } from "./ativacao-perda-backprop.ts";

export const deepLearning: Subject = {
  id: "deep-learning",
  title: "Aprendizado Profundo (Deep Learning)",
  short: "Deep Learning",
  description:
    "Do perceptron às arquiteturas modernas: MLP, funções de ativação e de perda, backpropagation, otimização e regularização, CNNs, autoencoders, Transformers e aprendizado por reforço. Por enquanto: os fundamentos da Unidade 1 (perceptron, MLP, ativação, perda e backpropagation).",
  reference: "Goodfellow, Bengio & Courville – Deep Learning",
  code: "ECT3695",
  category: "optativa",
  teachers: ["prof. Helton Maia Peixoto"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
    { what: "Ebook \"Deep Learning: Teoria e Prática\", do prof. Helton Maia Peixoto, capítulos 1 a 4", use: "Base das notas de aula que guiaram os tópicos da Unidade 1, inclusive a notação das camadas.", href: "https://heltonmaia.com/deeplearning/intro.html" },
  ],
  topics: [perceptronEMlp, ativacaoPerdaBackprop],
  units: [
    {
      n: 1,
      title: "Fundamentos e redes densas",
      topics: ["perceptron-e-mlp", "ativacao-perda-backprop"],
      missing: ["IA, ML e pré-processamento", "Otimização e regularização", "Prática em PyTorch"],
    },
    {
      n: 2,
      title: "Visão computacional",
      topics: [],
      missing: ["Imagens e convolução", "Arquiteturas de CNN", "Detecção e segmentação", "Transfer learning"],
    },
    {
      n: 3,
      title: "Transformers, RL e projeto final",
      topics: [],
      focus: "alta",
      missing: ["Transformer e atenção", "Aprendizado por reforço"],
    },
  ],
};
