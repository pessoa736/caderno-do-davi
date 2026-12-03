import type { Subject } from "../types.ts";
import { topic as perceptronEMlp } from "./perceptron-e-mlp.ts";
import { topic as ativacaoPerdaBackprop } from "./ativacao-perda-backprop.ts";

export const deepLearning: Subject = {
  id: "deep-learning",
  title: "Aprendizado Profundo (Deep Learning)",
  short: "Deep Learning",
  description:
    "Do perceptron às arquiteturas modernas: MLP, funções de ativação e de perda, backpropagation, otimização e regularização, CNNs, autoencoders, Transformers e aprendizado por reforço. Por enquanto: os fundamentos da Unidade 1 (perceptron, MLP, ativação, perda e backpropagation).",
  reference: "Ebook da disciplina, prof. Helton Maia (heltonmaia.com/deeplearning); Goodfellow, Bengio & Courville – Deep Learning",
  topics: [perceptronEMlp, ativacaoPerdaBackprop],
};
