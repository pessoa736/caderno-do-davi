import type { Subject } from "../types.ts";
import { topic as roteamentoInterior } from "./roteamento-interior.ts";
import { topic as roteamentoExterior } from "./roteamento-exterior.ts";

export const redes2: Subject = {
  id: "redes-2",
  title: "Redes de Computadores II",
  short: "Redes II",
  description:
    "Como a internet entrega serviço em escala: CDN, TLS e ACME, proxy reverso e balanceamento de carga, filas de mensagens e publish/subscribe, roteamento interior (RIP, OSPF, IS-IS) e exterior (BGP). Por enquanto: os tópicos 5 e 6, de roteamento.",
  reference:
    "RFC 2453 (RIPv2), RFC 2328 (OSPFv2), RFC 4271 (BGP-4), RFC 4456 e RFC 6793; documentação indicada no SIGAA (Juniper, Nokia, Huawei, MikroTik, Cloudflare); estudo de caso do RIPE NCC",
  code: "DCO3077",
  category: "eletiva",
  teachers: ["prof. Vítor Saraiva Ramos"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
  ],
  topics: [roteamentoInterior, roteamentoExterior],
  units: [
    {
      n: 1,
      title: "CDN e TLS",
      topics: [],
      missing: ["Tópico 1 — CDN (cache, PoPs, anycast)", "Tópico 2 — SSL/TLS e ACME"],
    },
    {
      n: 2,
      title: "Proxy reverso e mensageria",
      topics: [],
      missing: ["Tópico 3 — proxy reverso e balanceamento de carga", "Tópico 4 — filas de mensagens e publish/subscribe"],
    },
    {
      n: 3,
      title: "Roteamento",
      topics: ["roteamento-interior", "roteamento-exterior"],
    },
  ],
};
