import type { Subject } from "../types.ts";
import { topic as roteamentoInterior } from "./roteamento-interior.ts";
import { topic as roteamentoExterior } from "./roteamento-exterior.ts";

export const redes2: Subject = {
  id: "redes-2",
  title: "Redes de Computadores II",
  short: "Redes II",
  description:
    "Como a internet entrega serviço em escala: CDN, TLS e ACME, proxy reverso e balanceamento de carga, filas de mensagens e publish/subscribe, roteamento interior (RIP, OSPF, IS-IS) e exterior (BGP). Por enquanto: os tópicos 5 e 6, de roteamento.",
  referencias: [
    "BATES, T.; CHEN, E.; CHANDRA, R. **BGP route reflection**: an alternative to full mesh internal BGP (IBGP). [S. l.]: IETF, abr. 2006. (RFC 4456). Disponível em: https://www.rfc-editor.org/rfc/rfc4456. Acesso em: 4 dez. 2026.",
    "CLOUDFLARE. **What is BGP?** BGP routing explained. [S. l.], [202-]. Disponível em: https://www.cloudflare.com/learning/security/glossary/what-is-bgp/. Acesso em: 4 dez. 2026.",
    "HUAWEI. **What is BGP?** How does BGP work? [S. l.], [202-]. Disponível em: https://info.support.huawei.com/info-finder/encyclopedia/en/BGP.html. Acesso em: 4 dez. 2026.",
    "HUAWEI. **What is IS-IS?** How does IS-IS work? [S. l.], [202-]. Disponível em: https://info.support.huawei.com/info-finder/encyclopedia/en/IS-IS.html. Acesso em: 4 dez. 2026.",
    "HUAWEI. **What is OSPF?** Why do we need it? [S. l.], [202-]. Disponível em: https://info.support.huawei.com/info-finder/encyclopedia/en/OSPF.html. Acesso em: 4 dez. 2026.",
    "JUNIPER NETWORKS. **BGP overview**. [S. l.], [202-]. Disponível em: https://www.juniper.net/documentation/us/en/software/junos/bgp/topics/topic-map/bgp-overview.html. Acesso em: 4 dez. 2026.",
    "JUNIPER NETWORKS. **Introduction to OSPF**. [S. l.], [202-]. Disponível em: https://www.juniper.net/documentation/us/en/software/junos/ospf/topics/topic-map/ospf-overview.html. Acesso em: 4 dez. 2026.",
    "JUNIPER NETWORKS. **IS-IS overview**. [S. l.], [202-]. Disponível em: https://www.juniper.net/documentation/us/en/software/junos/is-is/topics/concept/is-is-routing-overview.html. Acesso em: 4 dez. 2026.",
    "JUNIPER NETWORKS. **RIP and RIPng overview**. [S. l.], [202-]. Disponível em: https://www.juniper.net/documentation/us/en/software/junos/rip/topics/topic-map/rip-and-ripng-overview.html. Acesso em: 4 dez. 2026.",
    "MALKIN, G. **RIP version 2**. [S. l.]: IETF, nov. 1998. (RFC 2453). Disponível em: https://www.rfc-editor.org/rfc/rfc2453. Acesso em: 4 dez. 2026.",
    "MIKROTIK. **BGP**: RouterOS documentation. [S. l.], [202-]. Disponível em: https://help.mikrotik.com/docs/spaces/ROS/pages/328220/BGP. Acesso em: 4 dez. 2026.",
    "MIKROTIK. **IS-IS**: RouterOS documentation. [S. l.], [202-]. Disponível em: https://help.mikrotik.com/docs/spaces/ROS/pages/201523543/IS-IS. Acesso em: 4 dez. 2026.",
    "MIKROTIK. **OSPF**: RouterOS documentation. [S. l.], [202-]. Disponível em: https://help.mikrotik.com/docs/spaces/ROS/pages/9863229/OSPF. Acesso em: 4 dez. 2026.",
    "MIKROTIK. **RIP**: RouterOS documentation. [S. l.], [202-]. Disponível em: https://help.mikrotik.com/docs/spaces/ROS/pages/328211/RIP. Acesso em: 4 dez. 2026.",
    "MOY, J. **OSPF version 2**. [S. l.]: IETF, abr. 1998. (RFC 2328). Disponível em: https://www.rfc-editor.org/rfc/rfc2328. Acesso em: 4 dez. 2026.",
    "NOKIA. **BGP**: unicast routing protocols guide, release 25.7. [S. l.], 2025. Disponível em: https://documentation.nokia.com/sr/25-7/7x50-shared/unicast-routing-protocols/bgp.html. Acesso em: 4 dez. 2026.",
    "NOKIA. **IS-IS**: unicast routing protocols guide, release 25.7. [S. l.], 2025. Disponível em: https://documentation.nokia.com/sr/25-7/7x50-shared/unicast-routing-protocols/is-is.html. Acesso em: 4 dez. 2026.",
    "NOKIA. **OSPF**: unicast routing protocols guide, release 25.7. [S. l.], 2025. Disponível em: https://documentation.nokia.com/sr/25-7/7x50-shared/unicast-routing-protocols/ospf.html. Acesso em: 4 dez. 2026.",
    "NOKIA. **RIP**: unicast routing protocols guide, release 25.7. [S. l.], 2025. Disponível em: https://documentation.nokia.com/sr/25-7/7x50-shared/unicast-routing-protocols/rip.html. Acesso em: 4 dez. 2026.",
    "REKHTER, Y.; LI, T.; HARES, S. (ed.). **A border gateway protocol 4 (BGP-4)**. [S. l.]: IETF, jan. 2006. (RFC 4271). Disponível em: https://www.rfc-editor.org/rfc/rfc4271. Acesso em: 4 dez. 2026.",
    "RIPE NCC. **YouTube hijacking**: a RIPE NCC RIS case study. Amsterdam, 2008. Disponível em: https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/. Acesso em: 4 dez. 2026.",
    "VOHRA, Q.; CHEN, E. **BGP support for four-octet autonomous system (AS) number space**. [S. l.]: IETF, dez. 2012. (RFC 6793). Disponível em: https://www.rfc-editor.org/rfc/rfc6793. Acesso em: 4 dez. 2026.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
  code: "DCO3077",
  category: "eletiva",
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
