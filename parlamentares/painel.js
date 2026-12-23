/* Aba Deputados e senadores (pedida pelo André em 2026-12-22): quem nasceu ou mora na cidade, com o mesmo perfil do Observatório de Minas.
   Os perfis, votos e projetos vêm do site de Minas, que se atualiza toda semana; a ligação com a cidade fica em parlamentares/lista.js. */
(() => {
 const MINAS = "https://andredpadua.github.io/observatorio-de-minas-gerais/", CID = SITE_CIDADE.nome, VAI = PARLAMENTARES.vai, MORA = PARLAMENTARES.mora, NOVOS = PARLAMENTARES.novos;
 const CASAS = {
  senadores: {sobre: "no Senado", casa: "Senado", colega: ["senador", "senadores"], cargo: ["Senador", "Senadora"], plural: "Senadores", governo: "o governo federal"},
  federais: {sobre: "na Câmara", casa: "Câmara", colega: ["deputado", "deputados"], cargo: ["Deputado federal", "Deputada federal"], plural: "Deputados federais", governo: "o governo federal"},
  estaduais: {sobre: "na Assembleia", casa: "Assembleia", colega: ["deputado", "deputados"], cargo: ["Deputado estadual", "Deputada estadual"], plural: "Deputados estaduais", governo: "o Governo de Minas"}
 };
 const $ = id => document.getElementById(id);
 const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
 const link = (u, t) => /^https:\/\//.test(u || "") ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
 const dia = d => d.split("-").reverse().join("/");
 const pl = (n, um, mais) => `${n.toLocaleString("pt-BR")} ${n === 1 ? um : mais}`;
 const limpa = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
 const PASSO = 15, SIT = {lei: "apr", and: "tram", fora: "ini"};

 const chega = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
 const votosDe = (D, p, letra, veto) => D.votacoes.filter((v, i) => p.v[i] === letra && !!v.veto === veto).sort((a, b) => b.div - a.div);
 const conta = (D, p, letra, veto) => { let n = 0; D.votacoes.forEach((v, i) => { if (p.v[i] === letra && !!v.veto === veto) n++; }); return n; };

 /* listas longas: mostra 15 e um botão para ver mais */
 function lista(itens, linha) {
  const ul = document.createElement("ul"), caixa = document.createElement("div"); ul.className = "lst"; caixa.append(ul);
  let i = 0;
  const b = document.createElement("button"); b.type = "button"; b.className = "mais";
  const mostra = foca => {
   const antes = ul.children.length; ul.insertAdjacentHTML("beforeend", itens.slice(i, i + PASSO).map(linha).join("")); i += PASSO;
   const falta = itens.length - i; if (falta > 0) b.textContent = `Mostrar mais (faltam ${falta.toLocaleString("pt-BR")})`; else b.remove();
   if (foca) ul.children[antes]?.querySelector("a")?.focus({preventScroll: true});
  };
  if (itens.length > PASSO) caixa.append(b);
  b.addEventListener("click", () => mostra(true)); mostra(false);
  return caixa;
 }
 /* na Assembleia não há orientação publicada: "gov" marca projeto do governador e veto; nas casas federais, o que o líder do governo pediu */
 const orientou = v => !v.gov || v.veto ? "" : v.veto === false ? " · projeto do governador" : ` · governo federal orientou “${v.gov === "S" ? "sim" : "não"}”`;
 const linhaVoto = v => `<li>${link(v.u, v.t)}<small>${esc(v.r)} · ${dia(v.d)} · ${esc(v.res)}, ${esc(v.pl)}${v.div ? " · votação dividida" : ""}${orientou(v)}</small></li>`;

 function votos(C, D, p, veto) {
  const G = veto ? [["Votou para derrubar o veto", "N", ""], ["Votou para manter o veto", "S", ""], ["Absteve-se", "A", ""]]
   : [["Votou contra", "N", "v-nao"], ["Absteve-se", "A", ""], ["Em obstrução", "O", ""], ["Votou a favor", "S", "v-sim"], ["Não votou", "X", ""]];
  const f = document.createDocumentFragment();
  for (const [t, letra, cor] of G) {
   const L = votosDe(D, p, letra, veto); if (!L.length) continue;
   const h = document.createElement("h4"); h.className = cor; h.textContent = `${t} (${L.length.toLocaleString("pt-BR")})`; f.append(h, lista(L, linhaVoto));
  }
  return f;
 }
 const linhaProjeto = C => x => `<li>${link(x.u, x.t)}<small>${esc(x.r)} · ${dia(x.d)}${x.n > 1 ? ` · com mais ${pl(x.n - 1, C.colega[0], C.colega[1])}` : ""}</small><span class="st ${SIT[x.s]}">${x.lei ? link(x.lei, x.st) : esc(x.st)}</span></li>`;

 function perfil(casa, D, p) {
  const C = CASAS[casa], S = conta(D, p, "S", false), N = conta(D, p, "N", false), A = conta(D, p, "A", false) + conta(D, p, "O", false), V = ["S", "N", "A"].reduce((n, l) => n + conta(D, p, l, true), 0);
  let g = 0, t = 0; D.votacoes.forEach((v, i) => { if (v.gov && v.div && (p.v[i] === "S" || p.v[i] === "N")) { t++; if (p.v[i] === v.gov) g++; } });
  const func = [p.mesa && `<b>${esc(p.mesa)}</b> da ${C.casa}`, ...p.funcoes.map(([c, o]) => `${esc(c)}: ${esc(o)}`)].filter(Boolean);
  return `<article class="perfil" id="${casa}-${p.id}" data-casa="${casa}" data-id="${p.id}">
   <div class="topo">
    ${p.foto ? `<img src="${esc(MINAS + p.foto)}" alt="Foto de ${esc(p.nome)}" width="112" height="140" loading="lazy">` : `<span class="semfoto"></span>`}
    <div><h3>${link(p.url, p.nome)}</h3>${p.completo && p.completo !== p.nome ? `<p class="src">${esc(p.completo)}</p>` : ""}
     <p class="partido">${esc(p.partido)}${p.partidoNome !== p.partido ? ` <span class="src">${esc(p.partidoNome)}</span>` : ""}</p>
     <div class="selos"><span class="st">${cargo(casa, p)}</span>${VAI[casa + "-" + p.id] ? `<span class="st ini">${esc(VAI[casa + "-" + p.id])}</span>` : ""}${p.mesa ? `<span class="st mesa">${esc(p.mesa)}</span>` : ""}${p.desde ? `<span class="st ini">${p.suplente ? "Era suplente, no mandato" : "No mandato"} desde ${dia(p.desde)}</span>` : ""}</div>
    </div>
   </div>
   ${ligacao(casa, p)}
   ${p.bio ? `<p>${esc(p.bio)}</p>` : ""}
   <div class="func"><h4>Função ${C.sobre}</h4>${func.length ? `<ul>${func.map(x => `<li>${x}</li>`).join("")}</ul>` : `<p class="src">Sem cargo de direção nem vaga de titular em comissão.</p>`}</div>
   <dl class="nums">
    <div><dt>${S === 1 ? "voto" : "votos"} a favor de projetos</dt><dd class="v-sim">${S.toLocaleString("pt-BR")}</dd></div>
    <div><dt>${N === 1 ? "voto" : "votos"} contra projetos</dt><dd class="v-nao">${N.toLocaleString("pt-BR")}</dd></div>
    <div><dt>${p.np === 1 ? "projeto próprio" : "projetos próprios"}${p.np ? `, ${p.nl === 0 ? "nenhum virou lei" : p.nl === 1 ? "1 virou lei" : p.nl + " viraram lei"}` : ""}</dt><dd>${p.np.toLocaleString("pt-BR")}</dd></div>
   </dl>
   ${t ? `<div><p class="src" style="margin:0">Com ${C.governo} em <b>${g} de ${t}</b> votações divididas</p><i class="albar"><i style="width:${Math.round(g / t * 100)}%"></i></i></div>` : ""}
   <div>
    ${p.np ? `<details data-q="projetos"><summary>Projetos de autoria própria (${p.np.toLocaleString("pt-BR")})</summary><div></div></details>` : ""}
    ${S + N + A ? `<details data-q="votos"><summary>Como votou nos projetos (${(S + N + A).toLocaleString("pt-BR")})</summary><div></div></details>` : ""}
    ${V ? `<details data-q="vetos"><summary>Como votou nos vetos do governador (${V})</summary><div></div></details>` : ""}
   </div>
  </article>`;
 }

 const cargo = (casa, p) => CASAS[casa].cargo[p.sexo === "F" ? 1 : 0];
 const natural = p => (p.bio || "").includes(`Natural de ${CID} (MG)`);
 const ligacao = (casa, p) => {
  const m = MORA[casa + "-" + p.id], L = [natural(p) && `Nasceu em ${esc(CID)}`, m && `${esc(m[0])} (${link(m[2], m[1])})`].filter(Boolean);
  return `<p class="liga"><b>Ligação com a cidade:</b> ${L.join(". ")}.</p>`;
 };
 let G = null, filtro = "Todos", busca = "", carregando = false;               // G: [{casa, D, p}]
 async function abrir(det) {
  const corpo = det.lastElementChild; if (!det.open || corpo.dataset.pronto) return; corpo.dataset.pronto = 1;
  const art = det.closest(".perfil"), casa = art.dataset.casa, {D, p} = G.find(x => x.casa === casa && x.p.id === +art.dataset.id), q = det.dataset.q;
  if (q !== "projetos") { corpo.append(votos(CASAS[casa], D, p, q === "vetos")); return; }
  corpo.innerHTML = `<p class="src">Carregando…</p>`;
  try { const L = await chega(`${MINAS}parlamentares/projetos/${casa}-${p.id}.json`); corpo.replaceChildren(lista(L, linhaProjeto(CASAS[casa]))); }
  catch { delete corpo.dataset.pronto; corpo.innerHTML = `<p class="src">A lista não carregou. Feche e abra de novo para tentar outra vez.</p>`; }
 }
 function cartoes() {
  const q = limpa(busca.trim()), L = G.filter(({casa, p}) => (filtro === "Todos" || CASAS[casa].plural === filtro) && (!q || limpa(p.nome + " " + p.completo + " " + p.partido).includes(q)));
  $("pm-list").innerHTML = L.map(({casa, D, p}) => perfil(casa, D, p)).join("") || `<p class="src">Ninguém encontrado com esse nome.</p>`;
  $("pm-n").textContent = L.length === G.length ? "" : `Mostrando ${L.length} de ${G.length}.`;
 }
 const novos = () => NOVOS.length ? `<section class="s band"><div class="wrap"><h2 class="sec">Quem assume em 2027</h2>
   <div class="cols" style="margin-top:18px">${NOVOS.map(x => `<div><h3>${esc(x.nome)}</h3><p class="partido"><b>${esc(x.cargo)} · ${esc(x.partido)}</b></p><p>${esc(x.liga)}.${x.votos ? ` Teve ${x.votos.toLocaleString("pt-BR")} votos em Minas.` : ""} Assume em ${esc(x.quando)}.</p><p class="src">Fonte: ${link(x.url, x.fonte)}</p></div>`).join("")}</div>
  </div></section>` : "";
 const alto = t => `<header class="hero band"><div class="wrap"><div><p class="kick">Congresso Nacional e Assembleia de Minas</p><h1>Deputados e senadores ${esc(SITE_CIDADE.de)}</h1><p class="lead">${t}</p></div></div></header>`;
 function montar() {
  const q = {}; for (const x of G) q[x.casa] = (q[x.casa] || 0) + 1;
  const casas = Object.keys(CASAS).filter(c => q[c]), FL = ["Todos", ...casas.map(c => CASAS[c].plural)], data = G.map(x => x.D.atualizado).sort()[0];
  const conta1 = casas.map(c => q[c] === 1 ? `1 ${cargo(c, G.find(x => x.casa === c).p).toLowerCase()}` : `${q[c]} ${CASAS[c].plural.toLowerCase()}`), frase = conta1.length > 1 ? conta1.slice(0, -1).join(", ") + " e " + conta1.at(-1) : conta1[0];
  $("parlamentares").innerHTML = alto(G.length ? `Nasceram ou moram em ${esc(CID)}: ${frase}. Veja a função de cada um, os projetos que propôs e como votou.` : `${NOVOS.length > 1 ? `${["Dois", "Três", "Quatro"][NOVOS.length - 2] || NOVOS.length} nomes da cidade foram eleitos` : "Um nome da cidade foi eleito"} em 2026 e ${NOVOS.length > 1 ? "assumem" : "assume"} em fevereiro de 2027.`) + "<main>" + (G.length ? `<section class="s band"><div class="wrap">
   <h2 class="sec">Perfil de cada um</h2>
   <p class="sub">Toque nos títulos com + para abrir a lista de projetos e de votos. Dados de ${dia(data)}.</p>
   ${G.length > 9 ? `<div class="perfis-busca"><label for="pm-q">Procurar pelo nome</label><input type="search" id="pm-q" autocomplete="off"></div>` : ""}
   ${G.length > 3 && casas.length > 1 ? `<div class="chips" id="pm-filtros" role="group" aria-label="Filtrar">${FL.map(f => `<button type="button" class="chip" data-f="${esc(f)}" aria-pressed="${f === "Todos"}">${esc(f)}</button>`).join("")}</div>` : ""}
   <p class="src" id="pm-n" role="status"></p><div class="perfis" id="pm-list"></div>
  </div></section>` : "") + novos() + (G.length ? `<section class="s band"><div class="wrap"><h2 class="sec">Como ler estes dados</h2>
   <div class="cols" style="margin-top:18px">
    <div><h3>Nasceu ou mora</h3><p>A cidade de nascimento é a do registro oficial de cada Casa. A moradia vem da imprensa, do lugar onde a pessoa vota ou do cargo que ocupou na cidade, com a fonte em cada perfil.</p></div>
    <div><h3>Quais votos entram</h3><p>Votações em Plenário desde fevereiro de 2023 em que a Casa publica o voto de cada um. Votar “sim” a um veto é manter o veto do governador.</p></div>
    <div><h3>Com o governo</h3><p>Usa só as votações divididas, em que o lado que perdeu teve pelo menos um voto em cada dez. Na Assembleia, compara com a posição do governador; em Brasília, com a orientação do líder do governo federal.</p></div>
    <div><h3>Quem não votou</h3><p>Quem faltou, estava de licença ou ainda não tinha assumido fica sem registro, e isso não conta como voto contra.</p></div>
   </div>
   <p class="src" style="margin-top:22px">Fontes: ${link("https://dadosabertos.almg.gov.br/", "Assembleia")}, ${link("https://dadosabertos.camara.leg.br/", "Câmara dos Deputados")} e ${link("https://www12.senado.leg.br/dados-abertos", "Senado")}. Todos os parlamentares de Minas estão no ${link(MINAS + "#estaduais", "Observatório da Política Mineira")}.</p>
  </div></section>` : "") + "</main>";
  if (!G.length) return;
  cartoes();
  $("pm-q")?.addEventListener("input", e => { busca = e.target.value; cartoes(); });
  $("pm-filtros")?.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; filtro = b.dataset.f; for (const x of b.parentElement.children) x.setAttribute("aria-pressed", x === b); cartoes(); });
  $("pm-list").addEventListener("toggle", e => { if (e.target.matches("details")) abrir(e.target); }, true);
 }
 async function rota() {
  if (location.hash.slice(1).split("/")[0] !== "parlamentares" || G || carregando) return;
  carregando = true; $("parlamentares").innerHTML = alto("Carregando os perfis…");
  try {
   const casas = Object.keys(CASAS), T = await Promise.all(casas.map(c => chega(`${MINAS}parlamentares/${c}.json`)));
   G = casas.flatMap((casa, i) => T[i].perfis.filter(p => natural(p) || MORA[casa + "-" + p.id]).map(p => ({casa, D: T[i], p})));
   montar();
  } catch { G = null; $("parlamentares").innerHTML = alto(`Os perfis não carregaram. Atualize a página ou ${link(MINAS + "#estaduais", "veja no site de Minas")}.`); }
  carregando = false;
 }
 addEventListener("hashchange", rota); rota();
})();
