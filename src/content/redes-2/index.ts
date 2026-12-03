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
  topics: [roteamentoInterior, roteamentoExterior],
};
