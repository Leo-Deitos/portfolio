/* =========================================================
   Portfólio Leomar Deitos — v2
   Fonte de verdade: data/conteudo.json (o mesmo que o admin edita)
   Fallback (abertura via file://): window.CONTEUDO_PADRAO
   Regras de segurança deste arquivo:
   - todo texto do JSON passa por esc() antes de virar HTML;
   - todo link passa por urlSegura() (bloqueia javascript:, data: etc.);
   - só abre em iframe o que estiver na lista de origens permitidas.
   ========================================================= */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Ícones (SVG inline, herdam currentColor) ---------- */
  var ICONES = {
    analise:   '<path d="M3 3v18h18"/><path d="M7 15l3.5-4 3 3L21 6"/>',
    design:    '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    projetos:  '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    logistica: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    planilha:  '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    site:      '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
    email:     '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    linkedin:  '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-11h4v1.5A5 5 0 0 1 16 8z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github:    '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    whatsapp:  '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    powerbi:   '<path d="M4 21V9h5v12M11 21V3h5v18M18 21v-8h3v8"/>',
    html:      '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    seta:      '<path d="M5 12h14M13 6l6 6-6 6"/>',
    externo:   '<path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    secao:     '<path d="M4 6h16M4 12h16M4 18h10"/>'
  };
  function icone(nome) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONES[nome] || ICONES.dashboard) + "</svg>";
  }

  /* ---------- Segurança: escapar texto e validar links ---------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Aceita: https://, mailto:, âncora (#) e caminho relativo simples. Recusa o resto.
  function urlSegura(u) {
    u = String(u || "").trim();
    if (/^https:\/\//i.test(u) || /^mailto:[^\s]+$/i.test(u) || /^#[\w-]*$/.test(u)) return u;
    if (/^[\w\-./]+$/.test(u) && u.indexOf("..") === -1 && !/^\/\//.test(u)) return u;
    return "";
  }
  // Só embute em iframe: relatório "Publicar na Web" do Power BI ou HTML da pasta assets/embeds/
  function modoEmbed(p) {
    var u = urlSegura(p.link);
    if (!u || p.embed === false) return null;
    if (/^https:\/\/app\.powerbi\.com\/view\?r=/i.test(u)) return "powerbi";
    if (/^assets\/embeds\/[\w\-]+\.html$/i.test(u)) return "local";
    return null;
  }

  /* ---------- Dados ---------- */
  function carregar() {
    var reserva = window.CONTEUDO_PADRAO || {};
    if (location.protocol === "file:") return Promise.resolve(reserva);
    return fetch("data/conteudo.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function () { return reserva; });
  }
  function pega(obj, caminho) {
    return caminho.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, obj);
  }

  var D = {};            // conteúdo
  var PROJ = [];         // projetos visíveis
  var estado = { area: "Todos", busca: "", vista: "cards" };

  /* ---------- Textos simples ---------- */
  function preencherTextos() {
    $$("[data-c]").forEach(function (el) {
      var v = pega(D, el.getAttribute("data-c"));
      if (typeof v === "string" && v.trim()) el.textContent = v;
    });
    if (D.site && D.site.titulo) document.title = D.site.titulo;
    $("#ano").textContent = new Date().getFullYear();
    if (D.atualizadoEm && /^\d{4}-\d{2}-\d{2}$/.test(D.atualizadoEm)) {
      var p = D.atualizadoEm.split("-");
      $("#atualizado").textContent = p[2] + "/" + p[1] + "/" + p[0];
    }
    var foto = D.hero && urlSegura(D.hero.foto);
    if (foto) $$("img[src$='perfil-2.webp']").forEach(function (img) { img.src = foto; });
  }

  /* ---------- KPIs e barras do hero (calculados do JSON, nada digitado à mão) ---------- */
  function contarPorArea() {
    var mapa = {};
    PROJ.forEach(function (p) { var a = p.area || "Outros"; mapa[a] = (mapa[a] || 0) + 1; });
    return Object.keys(mapa).map(function (k) { return { area: k, n: mapa[k] }; })
      .sort(function (a, b) { return b.n - a.n || a.area.localeCompare(b.area, "pt-BR"); });
  }
  function contar(el, alvo) {
    if (reduzMovimento) { el.textContent = alvo; return; }
    var t0 = null, dur = 900;
    function passo(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(alvo * e);
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  function montarHero() {
    var areas = contarPorArea();
    var totalInd = PROJ.reduce(function (s, p) { return s + (p.indicadores || []).length; }, 0);
    contar($("#kpi-paineis"), PROJ.length);
    contar($("#kpi-areas"), areas.length);
    contar($("#kpi-ind"), totalInd);
    $("#wb-soma").textContent = "Soma: " + (PROJ.length + areas.length + totalInd) + " · Contagem: 3";

    var max = areas.length ? areas[0].n : 1;
    var top = areas.slice(0, 5);
    var box = $("#barras-areas");
    box.innerHTML = top.map(function (a) {
      return '<div class="barra"><span>' + esc(a.area) + '</span><span class="barra__trilho"><span class="barra__val"></span></span><span class="barra__n num">' + a.n + "</span></div>";
    }).join("");
    // largura via CSSOM (permitido pela CSP; atributo style="" não seria)
    requestAnimationFrame(function () {
      $$(".barra__val", box).forEach(function (b, i) { b.style.width = (top[i].n / max * 100) + "%"; });
    });
  }

  /* ---------- Habilidades (bento) ---------- */
  function montarHabilidades() {
    var itens = (D.habilidades && D.habilidades.itens) || [];
    $("#lista-habilidades").innerHTML = itens.map(function (h) {
      return '<article class="cartao revela"><div class="icone">' + icone(h.icone) + "</div><h3>" + esc(h.titulo) + "</h3><p>" + esc(h.texto) + "</p></article>";
    }).join("");
  }

  /* ---------- Projetos ---------- */
  function rotuloTipo(p) { return p.tipo === "powerbi" ? "Power BI" : p.tipo === "html" ? "HTML + JS" : (p.tipo || "Painel"); }

  function filtrados() {
    var q = estado.busca.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    return PROJ.filter(function (p) {
      if (estado.area !== "Todos" && p.area !== estado.area) return false;
      if (!q) return true;
      var alvo = [p.titulo, p.area, p.descricao, (p.indicadores || []).join(" "), rotuloTipo(p)].join(" ")
        .toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      return alvo.indexOf(q) !== -1;
    });
  }

  function montarFiltros() {
    var areas = contarPorArea();
    var html = '<button type="button" class="chip" data-area="Todos" aria-pressed="true">Todos <small>' + PROJ.length + "</small></button>";
    html += areas.map(function (a) {
      return '<button type="button" class="chip" data-area="' + esc(a.area) + '" aria-pressed="false">' + esc(a.area) + " <small>" + a.n + "</small></button>";
    }).join("");
    $("#filtros").innerHTML = html;
    $("#filtros").addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      estado.area = b.getAttribute("data-area");
      $$(".chip", this).forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
      renderProjetos();
    });
    var t;
    $("#busca-proj").addEventListener("input", function () {
      var v = this.value; clearTimeout(t);
      t = setTimeout(function () { estado.busca = v.trim(); renderProjetos(); }, 120);
    });
    $$(".seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        estado.vista = b.getAttribute("data-vista");
        $$(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderProjetos();
      });
    });
  }

  function capa(p) {
    var img = urlSegura(p.imagem);
    if (img) return '<img src="' + esc(img) + '" alt="Prévia do painel ' + esc(p.titulo) + '" loading="lazy" decoding="async">';
    return '<div class="proj__sem-capa"><div><span>' + esc(p.titulo) + "</span><small>" + esc(rotuloTipo(p)) + " · " + esc(p.area) + "</small></div></div>";
  }

  function cardProjeto(p) {
    var ind = p.indicadores || [];
    var mostra = ind.slice(0, 4).map(function (i) { return '<span class="tag">' + esc(i) + "</span>"; }).join("");
    if (ind.length > 4) mostra += '<span class="tag">+' + (ind.length - 4) + "</span>";
    var link = urlSegura(p.link);
    var embutivel = !!modoEmbed(p);
    return '<article class="proj revela">' +
      '<div class="proj__capa" ' + (embutivel ? 'role="button" tabindex="0" data-abrir="' + esc(p.id) + '" aria-label="Abrir ' + esc(p.titulo) + '"' : "") + ">" +
        capa(p) + (embutivel ? '<div class="ver"><span class="btn btn--pri btn--sm">Abrir painel interativo</span></div>' : "") +
      "</div>" +
      '<div class="proj__corpo">' +
        '<div class="proj__meta"><span class="pill pill--acc">' + esc(p.area) + '</span><span class="pill">' + esc(rotuloTipo(p)) + "</span></div>" +
        "<h3>" + esc(p.titulo) + "</h3>" +
        '<p class="proj__desc">' + esc(p.descricao) + "</p>" +
        '<div class="proj__ind">' + mostra + "</div>" +
        '<div class="proj__rodape">' +
          (embutivel ? '<button type="button" class="btn btn--pri btn--sm" data-abrir="' + esc(p.id) + '">' + esc(p.botao || "Ver detalhes") + icone("seta") + "</button>" : "") +
          (link ? '<a class="btn btn--ghost btn--sm" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Nova aba ' + icone("externo") + "</a>" : "") +
        "</div>" +
      "</div></article>";
  }

  function tabelaProjetos(lista) {
    var cols = ["A", "B", "C", "D", "E"];
    var cab = '<tr><th class="lin"></th>' + cols.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr>" +
      '<tr><th class="lin">1</th><th>Projeto</th><th>Área</th><th>Tecnologia</th><th>Principais indicadores</th><th>Abrir</th></tr>';
    var linhas = lista.map(function (p, i) {
      var embutivel = !!modoEmbed(p);
      return "<tr><td class=\"lin\">" + (i + 2) + '</td><td class="t">' + esc(p.titulo) + "</td><td>" + esc(p.area) + "</td><td>" + esc(rotuloTipo(p)) +
        "</td><td>" + esc((p.indicadores || []).join(" · ")) + "</td><td>" +
        (embutivel ? '<button type="button" class="btn btn--sec btn--sm" data-abrir="' + esc(p.id) + '">Abrir</button>' : "<small>—</small>") + "</td></tr>";
    }).join("");
    return '<div class="planilha"><table><thead>' + cab + "</thead><tbody>" + linhas + "</tbody></table></div>";
  }

  function renderProjetos() {
    var lista = filtrados();
    var area = $("#area-projetos");
    $("#contagem").textContent = lista.length + " de " + PROJ.length + " projetos" +
      (estado.area !== "Todos" ? " · " + estado.area : "") + (estado.busca ? " · busca: “" + estado.busca + "”" : "");
    if (!lista.length) { area.innerHTML = '<p class="contagem">Nenhum projeto encontrado. Limpe a busca ou escolha outra área.</p>'; return; }
    area.innerHTML = estado.vista === "tabela" ? tabelaProjetos(lista) : '<div class="grade-proj">' + lista.map(cardProjeto).join("") + "</div>";
    observarRevela(area);
  }

  /* ---------- Modal do painel ---------- */
  var ultimoFoco = null;
  function abrirPainel(id) {
    var p = PROJ.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var modo = modoEmbed(p), url = urlSegura(p.link);
    if (!modo) { if (url) window.open(url, "_blank", "noopener"); return; }
    ultimoFoco = document.activeElement;
    $("#modal-titulo").textContent = p.titulo;
    $("#modal-nova-aba").href = url;
    var corpo = $("#modal-corpo");
    corpo.innerHTML = '<div class="modal__carregando">Carregando painel…</div>';
    var f = document.createElement("iframe");
    f.src = url;
    f.title = "Painel: " + p.titulo;
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer";
    f.allowFullscreen = true;
    // sandbox: painéis HTML locais NÃO ganham allow-same-origin, então não leem
    // localStorage/cookies do site (onde o admin guarda o token).
    f.setAttribute("sandbox", modo === "powerbi"
      ? "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads"
      : "allow-scripts allow-popups");
    corpo.appendChild(f);
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    $(".fechar", $("#modal")).focus();
  }
  function fecharPainel() {
    var m = $("#modal"); if (m.hidden) return;
    m.hidden = true;
    $("#modal-corpo").innerHTML = "";     // interrompe o carregamento do iframe
    document.body.style.overflow = "";
    if (ultimoFoco) ultimoFoco.focus();
  }
  function prenderFoco(caixa, e) {
    var foc = $$("a[href],button,input,[tabindex='0']", caixa).filter(function (el) { return el.offsetParent !== null; });
    if (!foc.length) return;
    var a = foc[0], z = foc[foc.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }

  /* ---------- Serviços e contato ---------- */
  function montarServicos() {
    var itens = (D.ajuda && D.ajuda.itens) || [];
    $("#lista-ajuda").innerHTML = itens.map(function (s) {
      return '<article class="cartao revela"><div class="icone">' + icone(s.icone) + "</div><h3>" + esc(s.titulo) + "</h3><p>" + esc(s.texto) + "</p></article>";
    }).join("");
  }
  function montarContato() {
    var itens = (D.contato && D.contato.itens) || [];
    $("#lista-contato").innerHTML = itens.map(function (c) {
      if (!c.ativo) return "";  // contato inativo não aparece
      var href = urlSegura(c.href);
      var dentro = '<span class="icone">' + icone(c.icone) + "</span><span><small>" + esc(c.rotulo) + "</small><strong>" + esc(c.valor) + "</strong></span>";
      if (!href) return '<div class="contato contato--off">' + dentro + "</div>";
      var externo = /^https:/.test(href);
      return '<a class="contato" href="' + esc(href) + '"' + (externo ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + dentro +
        '<svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' + ICONES.seta + "</svg></a>";
    }).join("");
  }

  /* ---------- Paleta de comandos (Ctrl/⌘ K) ---------- */
  var SECOES = [
    { t: "Sobre mim", h: "#sobre-mim" }, { t: "Habilidades", h: "#habilidades" },
    { t: "Projetos", h: "#projetos" }, { t: "Serviços", h: "#ajuda" }, { t: "Contato", h: "#contato" }
  ];
  var pal = { itens: [], sel: 0 };
  function itensPaleta(q) {
    q = (q || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
    var proj = PROJ.filter(function (p) {
      return !q || norm([p.titulo, p.area, (p.indicadores || []).join(" ")].join(" ")).indexOf(q) !== -1;
    }).map(function (p) { return { g: "Projetos", t: p.titulo, s: p.area, ic: p.tipo === "html" ? "html" : "powerbi", acao: function () { abrirPainel(p.id); } }; });
    var sec = SECOES.filter(function (s) { return !q || norm(s.t).indexOf(q) !== -1; })
      .map(function (s) { return { g: "Seções", t: s.t, s: "", ic: "secao", acao: function () { location.hash = s.h; } }; });
    return proj.concat(sec);
  }
  function renderPaleta() {
    var lista = $("#paleta-lista"), html = "", grupo = "";
    if (!pal.itens.length) { lista.innerHTML = '<li class="paleta__vazio">Nada encontrado.</li>'; return; }
    pal.itens.forEach(function (it, i) {
      if (it.g !== grupo) { grupo = it.g; html += '<li class="paleta__grupo" role="presentation">' + esc(grupo) + "</li>"; }
      html += '<li class="paleta__item" role="option" id="op-' + i + '" data-i="' + i + '" aria-selected="' + (i === pal.sel) + '">' + icone(it.ic) +
        "<span>" + esc(it.t) + "</span>" + (it.s ? "<small>" + esc(it.s) + "</small>" : "") + "</li>";
    });
    lista.innerHTML = html;
    var at = $("#op-" + pal.sel); if (at) at.scrollIntoView({ block: "nearest" });
  }
  function abrirPaleta() {
    ultimoFoco = document.activeElement;
    $("#paleta").hidden = false;
    var inp = $("#paleta-busca"); inp.value = "";
    pal.itens = itensPaleta(""); pal.sel = 0; renderPaleta();
    inp.focus();
  }
  function fecharPaleta() { if ($("#paleta").hidden) return; $("#paleta").hidden = true; if (ultimoFoco) ultimoFoco.focus(); }
  function executar(i) { var it = pal.itens[i]; if (!it) return; fecharPaleta(); it.acao(); }

  /* ---------- Interações gerais ---------- */
  var io = null;
  function observarRevela(raiz) {
    var els = $$(".revela:not(.visivel)", raiz);
    if (reduzMovimento || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("visivel"); }); return; }
    if (!io) io = new IntersectionObserver(function (ent) {
      ent.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
  }

  function ligarInteracoes() {
    // topo com borda ao rolar
    var topo = $("#topo");
    var aoRolar = function () { topo.classList.toggle("rolou", window.scrollY > 8); };
    window.addEventListener("scroll", aoRolar, { passive: true }); aoRolar();

    // menu mobile
    var mb = $(".menu-btn"), nav = $("#menu");
    mb.addEventListener("click", function () {
      var ab = mb.getAttribute("aria-expanded") !== "true";
      mb.setAttribute("aria-expanded", String(ab)); nav.classList.toggle("aberto", ab);
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { mb.setAttribute("aria-expanded", "false"); nav.classList.remove("aberto"); }); });

    // link ativo do menu conforme a seção visível
    if ("IntersectionObserver" in window) {
      var links = $$("a", nav);
      var obsSec = new IntersectionObserver(function (ent) {
        ent.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach(function (s) { obsSec.observe(s); });
    }

    // brilho que segue o mouse nos cartões
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".cartao"); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });

    // abrir painel (cards, tabela)
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-abrir]"); if (b) { e.preventDefault(); abrirPainel(b.getAttribute("data-abrir")); return; }
      if (e.target.closest("[data-fechar]")) fecharPainel();
      if (e.target.closest("[data-fechar-paleta]")) fecharPaleta();
    });
    document.addEventListener("keydown", function (e) {
      var alvo = e.target.closest && e.target.closest(".proj__capa[data-abrir]");
      if (alvo && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirPainel(alvo.getAttribute("data-abrir")); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#paleta").hidden ? abrirPaleta() : fecharPaleta(); return; }
      if (e.key === "Escape") { fecharPaleta(); fecharPainel(); return; }
      if (e.key === "Tab" && !$("#modal").hidden) prenderFoco($(".modal__caixa"), e);
    });

    // paleta
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    $("#atalho").textContent = mac ? "⌘ K" : "Ctrl K";
    $("#abrir-paleta").addEventListener("click", abrirPaleta);
    var inp = $("#paleta-busca");
    inp.addEventListener("input", function () { pal.itens = itensPaleta(inp.value); pal.sel = 0; renderPaleta(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); pal.sel = Math.min(pal.itens.length - 1, pal.sel + 1); renderPaleta(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); pal.sel = Math.max(0, pal.sel - 1); renderPaleta(); }
      else if (e.key === "Enter") { e.preventDefault(); executar(pal.sel); }
      else if (e.key === "Tab") { e.preventDefault(); }
    });
    $("#paleta-lista").addEventListener("click", function (e) {
      var li = e.target.closest(".paleta__item"); if (li) executar(+li.getAttribute("data-i"));
    });
  }

  /* ---------- Início ---------- */
  carregar().then(function (dados) {
    D = dados || {};
    PROJ = ((D.projetos && D.projetos.itens) || []).filter(function (p) { return p.visivel !== false; });
    preencherTextos();
    montarHero();
    montarHabilidades();
    montarFiltros();
    renderProjetos();
    montarServicos();
    montarContato();
    ligarInteracoes();
    observarRevela(document);
  });
})();
