import type { Subject } from "../types.ts";
import { topic as perceptronEMlp } from "./perceptron-e-mlp.ts";
import { topic as ativacaoPerdaBackprop } from "./ativacao-perda-backprop.ts";
import { topic as transformerEAtencao } from "./transformer-e-atencao.ts";
import { topic as aprendizadoPorReforco } from "./aprendizado-por-reforco.ts";
import { topic as vlms } from "./vlms.ts";
import { topic as modelosPreTreinados } from "./modelos-pre-treinados.ts";

export const deepLearning: Subject = {
  id: "deep-learning",
  title: "Aprendizado Profundo (Deep Learning)",
  short: "Deep Learning",
  description:
    "Do perceptron às arquiteturas modernas: MLP, funções de ativação e de perda, backpropagation, otimização e regularização, CNNs, autoencoders, Transformers e aprendizado por reforço. Por enquanto: os fundamentos da Unidade 1 (perceptron, MLP, ativação, perda e backpropagation) e a Unidade 3 (aprendizado por reforço; usar e adaptar modelos pré-treinados: DINOv2, SAM, LLMs e VLMs).",
  referencias: [
    "DOSOVITSKIY, Alexey et al. An image is worth 16x16 words: transformers for image recognition at scale. In: INTERNATIONAL CONFERENCE ON LEARNING REPRESENTATIONS, 9., 2021, [S. l.]. **Proceedings** [...]. [S. l.]: OpenReview, 2021. Disponível em: https://arxiv.org/abs/2010.11929. Acesso em: 16 dez. 2026.",
    "GOODFELLOW, Ian; BENGIO, Yoshua; COURVILLE, Aaron. **Deep learning**. Cambridge, MA: MIT Press, 2016. Disponível em: https://www.deeplearningbook.org. Acesso em: 4 dez. 2026.",
    "KIRILLOV, Alexander et al. Segment anything. In: IEEE/CVF INTERNATIONAL CONFERENCE ON COMPUTER VISION, 2023, Paris. **Proceedings** [...]. [S. l.]: IEEE, 2023. p. 4015-4026. Disponível em: https://arxiv.org/abs/2304.02643. Acesso em: 16 dez. 2026.",
    "MNIH, Volodymyr et al. Human-level control through deep reinforcement learning. **Nature**, [London], v. 518, n. 7540, p. 529-533, 2015.",
    "NIELSEN, Michael A. **Neural networks and deep learning**. [S. l.]: Determination Press, 2015. Disponível em: http://neuralnetworksanddeeplearning.com. Acesso em: 4 dez. 2026.",
    "OQUAB, Maxime et al. DINOv2: learning robust visual features without supervision. **Transactions on Machine Learning Research**, [S. l.], 2024. Disponível em: https://arxiv.org/abs/2304.07193. Acesso em: 16 dez. 2026.",
    "RADFORD, Alec et al. Learning transferable visual models from natural language supervision. In: INTERNATIONAL CONFERENCE ON MACHINE LEARNING, 38., 2021, [S. l.]. **Proceedings** [...]. [S. l.]: PMLR, 2021. v. 139, p. 8748-8763. Disponível em: https://arxiv.org/abs/2103.00020. Acesso em: 16 dez. 2026.",
    "SCHULMAN, John et al. **Proximal policy optimization algorithms**. [S. l.]: arXiv, 2017. Disponível em: https://arxiv.org/abs/1707.06347. Acesso em: 16 dez. 2026.",
    "SHAO, Zhihong et al. **DeepSeekMath**: pushing the limits of mathematical reasoning in open language models. [S. l.]: arXiv, 2024. Disponível em: https://arxiv.org/abs/2402.03300. Acesso em: 16 dez. 2026.",
    "SUTTON, Richard S.; BARTO, Andrew G. **Reinforcement learning**: an introduction. 2. ed. Cambridge, MA: MIT Press, 2018. Disponível em: http://incompleteideas.net/book/the-book-2nd.html. Acesso em: 16 dez. 2026.",
    "VASWANI, Ashish et al. Attention is all you need. In: CONFERENCE ON NEURAL INFORMATION PROCESSING SYSTEMS, 31., 2017, Long Beach. **Advances in neural information processing systems 30**. Red Hook: Curran Associates, 2017. p. 5998-6008. Disponível em: https://arxiv.org/abs/1706.03762. Acesso em: 16 dez. 2026.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
  code: "ECT3695",
  category: "optativa",
  topics: [perceptronEMlp, ativacaoPerdaBackprop, aprendizadoPorReforco, modelosPreTreinados, transformerEAtencao, vlms],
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
      title: "Aprendizado por reforço e modelos pré-treinados",
      topics: ["aprendizado-por-reforco", "modelos-pre-treinados", "transformer-e-atencao", "vlms"],
      focus: "alta",
    },
  ],
};
