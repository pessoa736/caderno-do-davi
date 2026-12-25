// O que a página precisa saber antes de aparecer, num script só, no <head> (src/app/layout.tsx).
// Os textos são constantes escritas aqui, sem nada vindo de usuário ou de conteúdo: não há risco de XSS.

/** Onde a grade fica guardada no navegador. */
export const GRADE_KEY = "caderno:grade:v1";

/** Tema: o que a pessoa escolheu ou, sem escolha, o do sistema. Sem isto a página pisca na cor errada. */
const tema = `var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")`;

/**
 * Grade: a página estática já sai com o começo da primeira visita. Quem já marcou alguma coisa, ou veio por um link para uma
 * aba, veria esse começo aparecer e trocar; só para essa pessoa o miolo fica escondido até a página ler o que está salvo
 * (`data-grade-espera`, em globals.css).
 */
const grade = `if(/\\/grade\\/?$/.test(location.pathname)){var g=JSON.parse(localStorage.getItem("${GRADE_KEY}")||"{}");if(location.hash||g.comecou||(g.linhas||[]).length||Object.keys(g.marcas||{}).length)document.documentElement.setAttribute("data-grade-espera","")}`;

export const antesDaPintura = `try{${tema}}catch(e){}try{${grade}}catch(e){}`;
