
(function () {
  "use strict";

  var ANIMAIS = [
    { id: "luna", nome: "Luna", especie: "gato", idade: "2 anos", sexo: "Fêmea", desc: "Tranquila e carinhosa, perfeita para apartamento.", tags: ["porte-pequeno", "castrado", "vacinado"], foto: "img/luna.jpg" },
    { id: "thor", nome: "Thor", especie: "cao", idade: "2 anos", sexo: "Macho", desc: "Brincalhão e sociável, ama crianças e caminhadas.", tags: ["vacinado"], foto: "img/thor.jpg" },
    { id: "mel", nome: "Mel", especie: "cao", idade: "8 meses", sexo: "Fêmea", desc: "Filhote cheia de energia, já vacinada e vermifugada.", tags: ["filhote", "vacinado", "porte-pequeno"], foto: "img/mel.jpg" },
    { id: "simba", nome: "Simba", especie: "gato", idade: "1 ano", sexo: "Macho", desc: "Curioso e independente, explora a casa toda.", tags: ["castrado", "vacinado"], foto: "img/simba.jpg" },
    { id: "bento", nome: "Bento", especie: "cao", idade: "4 anos", sexo: "Macho", desc: "Companheiro fiel e dócil, ótimo guardião.", tags: ["castrado", "vacinado"], foto: "img/bento.jpg" },
    { id: "nina", nome: "Nina", especie: "gato", idade: "6 meses", sexo: "Fêmea", desc: "Filhote dengosa que adora um colo quentinho.", tags: ["filhote", "porte-pequeno"], foto: "img/nina-real.jpg" },
    { id: "pingo", nome: "Pingo", especie: "outro", idade: "1 ano", sexo: "Macho", desc: "Coelho dócil resgatado, busca um lar tranquilo.", tags: ["porte-pequeno", "vacinado"], foto: "img/pingo-real.jpg" },
    { id: "amora", nome: "Amora", especie: "cao", idade: "3 anos", sexo: "Fêmea", desc: "Calma e adestrada, ideal para famílias.", tags: ["castrado", "vacinado"], foto: "img/amora.jpg" }
  ];

  var ANIMAIS_ADMIN = [
    { id: "A-014", esp: "Cão", urg: "urgente", local: "Av. Civit, Serra", resumo: "Abandono, desnutrição. Em tratamento." },
    { id: "A-021", esp: "Gato", urg: "medio", local: "Jacaraípe, Serra", resumo: "Filhote com problema ocular." },
    { id: "A-033", esp: "Cão", urg: "estavel", local: "Laranjeiras, Serra", resumo: "Recuperado, pronto para adoção." },
    { id: "A-040", esp: "Ave", urg: "medio", local: "Praia, Serra", resumo: "Asa fraturada, encaminhada ao CRAM." },
    { id: "A-052", esp: "Gato", urg: "urgente", local: "Centro, Serra", resumo: "Ninhada sem mãe, cuidado intensivo." }
  ];

  var TUTORES = [
    { nome: "Flávio Pereira", den: 0, ado: 1, rel: "Luna (em análise)" },
    { nome: "Maria Souza", den: 0, ado: 3, rel: "Bidu, Nina, Amora" },
    { nome: "João Lima", den: 1, ado: 1, rel: "Bidu (adotado)" },
    { nome: "Ana Costa", den: 0, ado: 2, rel: "Mel, Simba" },
    { nome: "Carlos Dias", den: 2, ado: 0, rel: "—" }
  ];

  var currentAnimal = ANIMAIS[0];
  var filtros = { especie: "todos", tags: [], busca: "" };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    setupAuthGate();
    setupRouter();
    setupMobileMenu();
    setupHeaderScroll();
    setupBackToTop();
    renderAdotar();
    setupAdotarFilters();
    setupTabs();
    setupAdminTabs();
    setupContaAtalhos();
    setupForms();
    setupFormWizard();
    setupComunidade();
    setupGuias();
    renderAdminTables();
    setupParceiros();
    setupCounters();
    window.addEventListener("hashchange", route);
    route();
  }

  var AUTH_KEY = "arca_auth";

  function setupAuthGate() {
    var gate = document.getElementById("authGate");
    if (!gate) return;

    if (sessionStorage.getItem(AUTH_KEY) === "1") {
      document.body.classList.remove("is-locked");
    } else {
      document.body.classList.add("is-locked");
    }

    ["gateLogin", "gateCadastro"].forEach(function (id) {
      var form = document.getElementById(id);
      if (!form) return;
      ligarValidacaoTempoReal(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validarForm(form)) return;
        var btn = form.querySelector('button[type="submit"]');
        var original = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Entrando…"; }
        setTimeout(function () {
          if (btn) { btn.disabled = false; btn.textContent = original; }
          unlockSite();
        }, 700);
      });
    });

    var sair = document.getElementById("btnSair");
    if (sair) sair.addEventListener("click", function () { lockSite(); });

    var forgot = document.getElementById("gateForgot");
    if (forgot) forgot.addEventListener("click", function (e) {
      e.preventDefault();
      alert("Enviaremos um link de redefinição de senha para o seu e-mail.");
    });
  }

  function unlockSite() {
    sessionStorage.setItem(AUTH_KEY, "1");
    document.body.classList.remove("is-locked");
    go("#/home");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function lockSite() {
    sessionStorage.removeItem(AUTH_KEY);
    document.body.classList.add("is-locked");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  var VIEWS = ["home", "adotar", "animal", "formulario", "conta", "resgatar", "comunidade", "guias", "admin"];

  function setupRouter() {
    document.querySelectorAll('a[data-route]').forEach(function (a) {
      a.addEventListener("click", function () {
        closeMobileMenu();
      });
    });
  }

  function parseHash() {
    var h = (location.hash || "#/home").replace(/^#\//, "");
    var parts = h.split("/");
    return { view: parts[0] || "home", param: parts[1] || "" };
  }

  function route() {
    var r = parseHash();
    var view = VIEWS.indexOf(r.view) >= 0 ? r.view : "home";

    if (view === "animal" && r.param) {
      var found = ANIMAIS.filter(function (a) { return a.id === r.param; })[0];
      if (found) { currentAnimal = found; renderAnimalDetalhe(); }
    }

    document.querySelectorAll(".view").forEach(function (v) {
      v.hidden = v.getAttribute("data-view") !== view;
    });

    // marca link de nav ativo (Heurística 6 — reconhecimento)
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-nav") === view);
    });

    window.scrollTo({ top: 0, behavior: "auto" });
    var main = document.getElementById("conteudo-principal");
    if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
  }

  function go(hash) { location.hash = hash; }

  function setupMobileMenu() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { closeMobileMenu(); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 768) closeMobileMenu(); });
  }
  function closeMobileMenu() {
    var nav = document.getElementById("primary-nav");
    var toggle = document.getElementById("navToggle");
    if (!nav || !toggle) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu de navegação");
  }

  function setupHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() { header.classList.toggle("scrolled", window.pageYOffset > 12); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setupBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;
    btn.hidden = false;
    function onScroll() { btn.classList.toggle("show", window.pageYOffset > 300); }
    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    onScroll();
  }

  function renderAdotar() {
    var grid = document.getElementById("gridAnimais");
    if (!grid) return;
    grid.innerHTML = "";
    ANIMAIS.forEach(function (a) {
      var especieLabel = a.especie === "gato" ? "🐈 Gato" : a.especie === "cao" ? "🐕 Cão" : "🐾 Outro";
      var card = document.createElement("article");
      card.className = "animal-card";
      card.setAttribute("data-especie", a.especie);
      card.setAttribute("data-tags", a.tags.join(" "));
      card.setAttribute("data-nome", a.nome.toLowerCase());
      card.innerHTML =
        '<div class="animal-foto">' +
          '<img src="' + a.foto + '" alt="Foto de ' + a.nome + ', ' + especieLabel.replace(/^[^ ]+ /, "") + ' para adoção" loading="lazy">' +
          '<span class="badge">Disponível</span>' +
        '</div>' +
        '<div class="animal-info">' +
          '<h3>' + a.nome + '</h3>' +
          '<p class="animal-meta"><span>' + especieLabel + '</span> · <span>' + a.idade + '</span> · <span>' + a.sexo + '</span></p>' +
          '<p class="animal-desc">' + a.desc + '</p>' +
          '<a class="btn btn-small btn-primary" href="#/animal/' + a.id + '" data-route>Conhecer ' + a.nome + '</a>' +
        '</div>';
      card.querySelector("a").addEventListener("click", closeMobileMenu);
      grid.appendChild(card);
    });
    observeCards();
    applyFilters();
  }

  function setupAdotarFilters() {
    document.querySelectorAll('[data-filter-group="especie"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll('[data-filter-group="especie"]').forEach(function (b) {
          b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active"); btn.setAttribute("aria-pressed", "true");
        filtros.especie = btn.getAttribute("data-filter");
        applyFilters();
      });
    });
    document.querySelectorAll('[data-filter-group="tag"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tag = btn.getAttribute("data-filter");
        var on = btn.classList.toggle("is-active");
        btn.setAttribute("aria-pressed", String(on));
        if (on) filtros.tags.push(tag);
        else filtros.tags = filtros.tags.filter(function (t) { return t !== tag; });
        applyFilters();
      });
    });
    var busca = document.getElementById("buscaAnimal");
    if (busca) busca.addEventListener("input", function () { filtros.busca = busca.value.toLowerCase().trim(); applyFilters(); });
  }

  function applyFilters() {
    var cards = document.querySelectorAll("#gridAnimais .animal-card");
    var visiveis = 0;
    cards.forEach(function (card) {
      var esp = card.getAttribute("data-especie");
      var tags = card.getAttribute("data-tags");
      var nome = card.getAttribute("data-nome");
      var okEsp = filtros.especie === "todos" || esp === filtros.especie;
      var okTags = filtros.tags.every(function (t) { return tags.indexOf(t) >= 0; });
      var okBusca = !filtros.busca || nome.indexOf(filtros.busca) >= 0;
      var show = okEsp && okTags && okBusca;
      card.style.display = show ? "" : "none";
      if (show) visiveis++;
    });
    var status = document.getElementById("resultadoStatus");
    if (status) status.textContent = visiveis + (visiveis === 1 ? " animal encontrado" : " animais encontrados") + " perto de você";
    var vazio = document.getElementById("gridVazio");
    if (vazio) vazio.hidden = visiveis !== 0;
  }

  function renderAnimalDetalhe() {
    var a = currentAnimal;
    var especieLabel = a.especie === "gato" ? "Gato" : a.especie === "cao" ? "Cão" : "Outro";
    set("animal-nome", a.nome);
    set("bc-animal", a.nome);
    set("adocaoTitulo", "Quero adotar " + (a.sexo === "Fêmea" ? "a " : "o ") + a.nome);

    var fp = document.getElementById("animalFotoPrincipal");
    var f2 = document.getElementById("animalFoto2");
    var f3 = document.getElementById("animalFoto3");
    if (fp) { fp.src = a.foto; fp.alt = "Foto principal de " + a.nome; }
    if (f2) { f2.src = a.foto; f2.alt = "Foto de " + a.nome + " brincando"; }
    if (f3) { f3.src = a.foto; f3.alt = "Foto de " + a.nome + " descansando"; }

    var tagsEl = document.getElementById("animalTags");
    if (tagsEl) {
      var nomes = { "porte-pequeno": "Pequeno porte", "filhote": "Filhote", "castrado": "Castrado", "vacinado": "Vacinado" };
      var base = [especieLabel, a.idade, a.sexo];
      var extra = a.tags.map(function (t) { return nomes[t] || t; });
      tagsEl.innerHTML = base.concat(extra).map(function (t) { return "<li>" + t + "</li>"; }).join("");
    }
  }
  function set(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }

  function setupTabs() {
    document.querySelectorAll(".tabs").forEach(function (group) {
      var tabs = group.querySelectorAll('[role="tab"]');
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () { activateTab(tabs, tab); });
        tab.addEventListener("keydown", function (e) {
          var arr = Array.prototype.slice.call(tabs);
          var i = arr.indexOf(tab);
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); activateTab(tabs, arr[(i + 1) % arr.length], true); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); activateTab(tabs, arr[(i - 1 + arr.length) % arr.length], true); }
        });
      });
    });
  }
  function activateTab(tabs, tab, focus) {
    tabs.forEach(function (t) {
      var sel = t === tab;
      t.classList.toggle("is-active", sel);
      t.setAttribute("aria-selected", String(sel));
      t.tabIndex = sel ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !sel;
    });
    if (focus) tab.focus();
  }

  function setupContaAtalhos() {
    var grupo = document.querySelector(".view-conta .tabs");
    if (!grupo) return;
    var tabs = grupo.querySelectorAll('[role="tab"]');
    document.querySelectorAll("[data-ir-aba]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var alvo = grupo.querySelector('[data-tab="' + btn.getAttribute("data-ir-aba") + '"]');
        if (alvo) activateTab(tabs, alvo, true);
      });
    });
  }

  function setupAdminTabs() {
    var tabs = document.querySelectorAll('[data-admin]');
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { activateTab(tabs, tab); });
    });
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validarCampo(field) {
    var wrap = field.closest(".field") || field.closest(".radio-group") || field.closest(".check-line");
    var errId = field.id + "-erro";
    var errEl = document.getElementById(errId) || (wrap && wrap.querySelector(".field-error")) ||
      (field.closest(".check-line") && field.closest(".check-line").nextElementSibling);
    var val = (field.value || "").trim();
    var erro = "";

    if (field.type === "checkbox") {
      if (field.hasAttribute("required") && !field.checked) erro = "É necessário aceitar para continuar.";
      if (wrap) wrap.classList.toggle("invalid", !!erro);
      field.setAttribute("aria-invalid", String(!!erro));
      if (errEl) errEl.textContent = erro;
      return !erro;
    }

    if (field.hasAttribute("required") && !val) erro = "Este campo é obrigatório.";
    else if (field.type === "email" && val && !EMAIL_RE.test(val)) erro = "Digite um e-mail válido (ex: voce@exemplo.com).";
    else if (field.type === "tel" && val && !/^[\d\s()+-]{8,}$/.test(val)) erro = "Digite um telefone válido.";
    else if (field.minLength > 0 && val && val.length < field.minLength) erro = "Mínimo de " + field.minLength + " caracteres.";

    if (wrap) {
      wrap.classList.toggle("invalid", !!erro);
      wrap.classList.toggle("valid", !erro && !!val);
    }
    field.setAttribute("aria-invalid", String(!!erro));
    if (errEl) errEl.textContent = erro;
    return !erro;
  }

  function validarForm(form) {
    var campos = form.querySelectorAll("input[required], select[required], textarea[required], input[type=email], input[type=tel]");
    var ok = true, first = null;
    campos.forEach(function (f) {
      if (f.offsetParent === null) return; 
      if (!validarCampo(f) && ok) { ok = false; first = f; }
      else if (!validarCampo(f)) ok = false;
    });
    if (first) first.focus();
    return ok;
  }

  function ligarValidacaoTempoReal(form) {
    form.querySelectorAll("input, select, textarea").forEach(function (f) {
      f.addEventListener("blur", function () { if (f.hasAttribute("required") || f.value) validarCampo(f); });
      f.addEventListener("input", function () {
        var wrap = f.closest(".field");
        if (wrap && wrap.classList.contains("invalid")) validarCampo(f);
      });
    });
  }

  function mostrarSucesso(id, form, msgScroll) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    if (msgScroll !== false) el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (form) {
      form.reset();
      form.querySelectorAll(".field, .radio-group").forEach(function (w) { w.classList.remove("valid", "invalid"); });
    }
  }

  function setupForms() {
    bindSimpleForm("formCadastro", "cadSuccess", validarSenhasIguais);
    bindSimpleForm("formLogin", "logSuccess");
    bindSimpleForm("formResgate", "resgateSuccess");
    bindSimpleForm("formGerencia", "gerenciaSuccess");
  }

  function validarSenhasIguais() {
    var s1 = document.getElementById("cad-senha");
    var s2 = document.getElementById("cad-senha2");
    var err = document.getElementById("cad-senha2-erro");
    if (!s1 || !s2) return true;
    var ok = s1.value === s2.value;
    var wrap = s2.closest(".field");
    if (wrap) { wrap.classList.toggle("invalid", !ok); wrap.classList.toggle("valid", ok && !!s2.value); }
    s2.setAttribute("aria-invalid", String(!ok));
    if (err) err.textContent = ok ? "" : "As senhas não coincidem.";
    if (!ok) s2.focus();
    return ok;
  }

  function bindSimpleForm(formId, successId, extraValid) {
    var form = document.getElementById(formId);
    if (!form) return;
    ligarValidacaoTempoReal(form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hidden = document.getElementById(successId);
      if (hidden) hidden.hidden = true;
      if (!validarForm(form)) return;
      if (extraValid && !extraValid()) return;
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Enviando…"; }
      setTimeout(function () {
        if (btn) { btn.disabled = false; btn.textContent = original; }
        mostrarSucesso(successId, form);
      }, 900);
    });
  }

  function setupFormWizard() {
    var form = document.getElementById("formAdocao");
    if (!form) return;
    var steps = form.querySelectorAll(".form-step");
    var stepperItems = document.querySelectorAll("#stepper .step");
    var btnVoltar = document.getElementById("stepVoltar");
    var btnContinuar = document.getElementById("stepContinuar");
    var btnEnviar = document.getElementById("stepEnviar");
    var atual = 1;
    var total = steps.length;

    ligarValidacaoTempoReal(form);

    function mostrarEtapa(n) {
      atual = n;
      steps.forEach(function (s) {
        s.hidden = parseInt(s.getAttribute("data-step"), 10) !== n;
      });
      stepperItems.forEach(function (it) {
        var i = parseInt(it.getAttribute("data-step"), 10);
        it.classList.toggle("is-active", i === n);
        it.classList.toggle("done", i < n);
      });
      btnVoltar.hidden = n === 1;
      btnContinuar.hidden = n === total;
      btnEnviar.hidden = n !== total;
      if (n === total) preencherRevisao();
    }

    function etapaValida(n) {
      var step = form.querySelector('.form-step[data-step="' + n + '"]');
      var campos = step.querySelectorAll("input, select, textarea");
      var ok = true, first = null;
      campos.forEach(function (f) {
        if (f.type === "radio") {
          var grupo = form.querySelectorAll('input[name="' + f.name + '"]');
          var marcado = Array.prototype.some.call(grupo, function (r) { return r.checked; });
          var req = Array.prototype.some.call(grupo, function (r) { return r.required; });
          var errEl = document.getElementById("ad-" + f.name + "-erro");
          if (req && !marcado) { ok = false; if (errEl) errEl.textContent = "Selecione uma opção."; }
          else if (errEl) errEl.textContent = "";
          return;
        }
        if (!validarCampo(f)) { ok = false; if (!first) first = f; }
      });
      if (first) first.focus();
      return ok;
    }

    function preencherRevisao() {
      var dl = document.getElementById("revisaoDados");
      if (!dl) return;
      var dados = [
        ["Nome", val("ad-nome")],
        ["E-mail", val("ad-email")],
        ["Telefone", val("ad-telefone")],
        ["Residência", val("ad-residencia")],
        ["Área útil", val("ad-area") ? val("ad-area") + " m²" : "—"],
        ["Área externa", radioVal("externa")],
        ["Outros animais", val("ad-outros")],
        ["Crianças", val("ad-criancas")],
        ["Rotina", val("ad-rotina")]
      ];
      dl.innerHTML = dados.map(function (d) {
        return "<dt>" + d[0] + "</dt><dd>" + (d[1] || "—") + "</dd>";
      }).join("");
    }

    btnContinuar.addEventListener("click", function () {
      if (etapaValida(atual)) mostrarEtapa(Math.min(atual + 1, total));
    });
    btnVoltar.addEventListener("click", function () { mostrarEtapa(Math.max(atual - 1, 1)); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!etapaValida(atual)) return;
      var original = btnEnviar.textContent;
      btnEnviar.disabled = true; btnEnviar.textContent = "Enviando…";
      setTimeout(function () {
        btnEnviar.disabled = false; btnEnviar.textContent = original;
        var ok = document.getElementById("adocaoSuccess");
        if (ok) { ok.hidden = false; ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
      }, 900);
    });

    mostrarEtapa(1);
  }
  function val(id) { var el = document.getElementById(id); return el ? (el.value || "").trim() : ""; }
  function radioVal(name) {
    var r = document.querySelector('input[name="' + name + '"]:checked');
    if (!r) return "—";
    return { nao: "Não", varanda: "Sim, varanda", quintal: "Sim, quintal" }[r.value] || r.value;
  }

  function setupComunidade() {
    var btn = document.getElementById("novoPostBtn");
    var form = document.getElementById("novoPostForm");
    var lista = document.getElementById("postLista");
    if (btn && form) {
      btn.addEventListener("click", function () {
        var open = form.hidden;
        form.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        if (open) form.querySelector("textarea").focus();
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ta = document.getElementById("postTexto");
        if (!ta.value.trim() || ta.value.trim().length < 3) { ta.focus(); return; }
        var art = document.createElement("article");
        art.className = "post";
        art.innerHTML =
          '<div class="post-autor"><span class="avatar" aria-hidden="true">V</span><strong>Você</strong><span class="badge badge-status">Novo</span><small>agora</small></div>' +
          '<p></p>' +
          '<div class="post-acoes"><button class="post-btn" aria-label="Curtir post">❤️ 0</button><button class="post-btn" aria-label="Comentar">💬 0 respostas</button></div>';
        art.querySelector("p").textContent = ta.value.trim();
        lista.insertBefore(art, lista.firstChild);
        bindLike(art.querySelector(".post-btn"));
        ta.value = "";
        form.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        art.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
    document.querySelectorAll('.post-acoes .post-btn[aria-label="Curtir post"]').forEach(bindLike);
  }
  function bindLike(btn) {
    btn.addEventListener("click", function () {
      var liked = btn.classList.toggle("liked");
      var n = parseInt((btn.textContent.match(/\d+/) || [0])[0], 10);
      btn.textContent = "❤️ " + (liked ? n + 1 : n - 1);
    });
  }

  function setupGuias() {
    var chips = document.querySelectorAll('[data-guia-filter]');
    var busca = document.getElementById("buscaGuia");
    var estado = { filtro: "todos", busca: "" };

    function aplicar() {
      document.querySelectorAll(".guia-card").forEach(function (card) {
        var cat = card.getAttribute("data-guia");
        var texto = card.textContent.toLowerCase();
        var okFiltro = estado.filtro === "todos" || cat === estado.filtro || cat === "todos";
        var okBusca = !estado.busca || texto.indexOf(estado.busca) >= 0;
        card.classList.toggle("hidden", !(okFiltro && okBusca));
      });
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-active"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("is-active"); chip.setAttribute("aria-pressed", "true");
        estado.filtro = chip.getAttribute("data-guia-filter");
        aplicar();
      });
    });
    if (busca) busca.addEventListener("input", function () { estado.busca = busca.value.toLowerCase().trim(); aplicar(); });
  }

  function renderAdminTables() {
    var tbAnimais = document.getElementById("tabelaAnimais");
    if (tbAnimais) {
      tbAnimais.innerHTML = ANIMAIS_ADMIN.map(function (a) {
        var urgLabel = { urgente: "Urgente", medio: "Médio", estavel: "Estável" }[a.urg];
        return '<tr tabindex="0" data-id="' + a.id + '">' +
          '<td>' + a.id + '</td><td>' + a.esp + '</td>' +
          '<td class="urg urg-' + a.urg + '">' + urgLabel + '</td>' +
          '<td>' + a.local + '</td><td>' + a.resumo + '</td></tr>';
      }).join("");
      tbAnimais.querySelectorAll("tr").forEach(function (tr) {
        function abrir() {
          var tabs = document.querySelectorAll('[data-admin]');
          var alvo = document.querySelector('[data-admin="gerencia"]');
          if (alvo) activateTab(tabs, alvo);
        }
        tr.addEventListener("click", abrir);
        tr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } });
      });
    }
    var tbTutores = document.getElementById("tabelaTutores");
    if (tbTutores) {
      tbTutores.innerHTML = TUTORES.map(function (t) {
        return '<tr><td>' + t.nome + '</td><td>' + t.den + '</td><td>' + t.ado + '</td><td>' + t.rel + '</td></tr>';
      }).join("");
    }
    var buscaTutor = document.getElementById("buscaTutor");
    if (buscaTutor && tbTutores) {
      buscaTutor.addEventListener("input", function () {
        var q = buscaTutor.value.toLowerCase().trim();
        tbTutores.querySelectorAll("tr").forEach(function (tr) {
          tr.style.display = tr.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none";
        });
      });
    }
  }

  function setupParceiros() {
    var lista = document.getElementById("parceirosLista");
    var busca = document.getElementById("buscaParceiro");
    if (lista) {
      lista.querySelectorAll("li").forEach(function (li) {
        function sel() {
          lista.querySelectorAll("li").forEach(function (x) { x.classList.remove("sel"); x.setAttribute("aria-selected", "false"); });
          li.classList.add("sel"); li.setAttribute("aria-selected", "true");
        }
        li.addEventListener("click", sel);
        li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(); } });
      });
    }
    if (busca && lista) {
      busca.addEventListener("input", function () {
        var q = busca.value.toLowerCase().trim();
        lista.querySelectorAll("li").forEach(function (li) {
          li.style.display = li.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none";
        });
      });
    }
  }

  var io = null;
  function observeCards() {
    var cards = document.querySelectorAll(".animal-card:not(.in-view)");
    if (!("IntersectionObserver" in window)) { cards.forEach(function (c) { c.classList.add("in-view"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("in-view"); io.unobserve(entry.target); }
        });
      }, { threshold: 0.12 });
    }
    cards.forEach(function (c, i) { c.style.transitionDelay = (i % 3) * 0.07 + "s"; io.observe(c); });
  }

  function setupCounters() {
    var nums = document.querySelectorAll(".stats-row strong[data-count]");
    if (!nums.length) return;
    function animar(el) {
      var alvo = parseInt(el.getAttribute("data-count"), 10);
      var dur = 1400, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var v = Math.floor(p * alvo);
        el.textContent = v >= 1000 ? (v / 1000).toFixed(1) + "k" : v;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = alvo >= 1000 ? (alvo / 1000).toFixed(1) + "k" : alvo;
      }
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) { nums.forEach(animar); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { animar(entry.target); obs.unobserve(entry.target); } });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { obs.observe(n); });
  }
})();
