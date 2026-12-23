// DIH — Formation & Inter — application vanilla (PWA) — v15 locale
// v15 : design coloré, accueil réorganisé, accès rapides et navigation visuelle.
// v14 : retour d'intervention, inventaires v5, masses/clés et réserves via des
// cartes et une navigation interne, sans ajouter d'onglet à la barre des 7.
// Les données opérationnelles sont dans web-v15-ops-data.js (DIH_OPS), copie
// byte-identique de la source v14 validée. Aucun contenu métier n'est réécrit.
// v13 : correctifs (scroll remis à zéro au changement d'onglet/pompe, accordéon
// « Tout ouvrir » qui compte les photos, metas iOS, thème système au 1er lancement,
// accessibilité aria-expanded/aria-current/clavier sur les schémas, contraste .src).
// v12 : renommage (formation + intervention), thème clair/sombre commutable,
// onglet Intervention dédié (démarrage motopompes, carburants, signes STANAG).
// Réutilise D, SVGS, SIGNES du cœur web-v15-core.js, contenu verrouillé.
(function () {
  "use strict";
  var LS_CHECKS = "dih-checks-v1";
  var LS_QUIZ = "dih-quiz-v1";
  var LS_UI = "dih-ui-v1";
  var LS_THEME = "dih-theme-v1";
  // Nouvelles clés dédiées : aucune réutilisation des checklists/quiz/UI v13.
  var LS_RETURN = "dih-return-v1";
  var LS_OPS_UI = "dih-ops-ui-v1";
  var FB_VERSION = "v15";

  function loadLS(key, fb) {
    try {
      if (typeof localStorage === "undefined" || localStorage === null) return fb;
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fb;
    } catch (e) { return fb; }
  }
  function saveLS(key, obj) {
    try {
      if (typeof localStorage === "undefined" || localStorage === null) return;
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }

  // v13 : thème système au premier lancement, choix manuel prioritaire ensuite.
  function systemTheme() {
    try {
      if (typeof window !== "undefined" && window && typeof window.matchMedia === "function") {
        return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
    } catch (e) {}
    return "dark";
  }
  function loadTheme() {
    try {
      if (typeof localStorage !== "undefined" && localStorage !== null) {
        var t = localStorage.getItem(LS_THEME);
        if (t === "light" || t === "dark") return t;
      }
    } catch (e) {}
    return systemTheme();
  }

  var APP = {
    tab: "accueil",
    pump: "mark3",
    theme: loadTheme(),
    checks: loadLS(LS_CHECKS, {}),
    quiz: loadLS(LS_QUIZ, {}),
    ui: loadLS(LS_UI, null) || { open: {}, last: null },
    returnChecks: loadLS(LS_RETURN, {}),
    ops: loadLS(LS_OPS_UI, null) || {},
    version: ""
  };
  if (!APP.ui || typeof APP.ui !== "object") APP.ui = { open: {}, last: null };
  if (!APP.ui.open || typeof APP.ui.open !== "object") APP.ui.open = {};
  if (typeof APP.ui.last !== "string") APP.ui.last = null;
  if (!APP.returnChecks || typeof APP.returnChecks !== "object" || Array.isArray(APP.returnChecks)) APP.returnChecks = {};
  if (!APP.ops || typeof APP.ops !== "object" || Array.isArray(APP.ops)) APP.ops = {};
  if (typeof APP.ops.vehicle !== "string") APP.ops.vehicle = "vrcg";
  if (typeof APP.ops.inventoryQuery !== "string") APP.ops.inventoryQuery = "";
  if (typeof APP.ops.inventorySection !== "string") APP.ops.inventorySection = "all";
  if (typeof APP.ops.massTab !== "string") APP.ops.massTab = "masses";
  if (typeof APP.ops.massQuery !== "string") APP.ops.massQuery = "";
  if (typeof APP.ops.massFamily !== "string") APP.ops.massFamily = "all";
  if (typeof APP.ops.massSort !== "string") APP.ops.massSort = "designation";
  if (!APP.ops.openSections || typeof APP.ops.openSections !== "object") APP.ops.openSections = {};

  function saveUI() { saveLS(LS_UI, APP.ui); }
  function saveOpsUI() { saveLS(LS_OPS_UI, APP.ops); }
  function saveReturn() { saveLS(LS_RETURN, APP.returnChecks); }

  // ------------------------------------------------------------------
  // THÈME CLAIR / SOMBRE (v12) — persisté dans dih-theme-v1 ("light"/"dark")
  // ------------------------------------------------------------------
  function applyTheme() {
    if (typeof document === "undefined" || !document) return;
    try {
      if (document.documentElement && document.documentElement.setAttribute) {
        document.documentElement.setAttribute("data-theme", APP.theme);
      }
      if (document.querySelector) {
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta && meta.setAttribute) meta.setAttribute("content", APP.theme === "light" ? "#f4f7ff" : "#070d1f");
      }
    } catch (e) {}
  }
  function toggleTheme() {
    APP.theme = APP.theme === "dark" ? "light" : "dark";
    try {
      if (typeof localStorage !== "undefined" && localStorage !== null) localStorage.setItem(LS_THEME, APP.theme);
    } catch (e) {}
    applyTheme();
    render();
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var ACC = {
    sky:    ["rgba(56,189,248,0.12)", "rgba(56,189,248,0.4)"],
    amber:  ["rgba(251,191,36,0.12)", "rgba(251,191,36,0.4)"],
    red:    ["rgba(248,113,113,0.12)", "rgba(248,113,113,0.4)"],
    violet: ["rgba(167,139,250,0.12)", "rgba(167,139,250,0.4)"],
    orange:  ["rgba(249,115,22,0.12)", "rgba(249,115,22,0.4)"],
    emerald: ["rgba(52,211,153,0.12)", "rgba(52,211,153,0.4)"]
  };

  // ------------------------------------------------------------------
  // ÉTAT DES ACCORDÉONS (persisté dans dih-ui-v1)
  // ------------------------------------------------------------------
  function openList(tk) {
    var o = APP.ui.open[tk];
    return Array.isArray(o) ? o : [0];
  }
  function ensureOpen(tk, idx) {
    var o = openList(tk).slice();
    if (o.indexOf(idx) === -1) { o.push(idx); APP.ui.open[tk] = o; saveUI(); }
  }
  function toggleAcc(tk, idx) {
    var o = openList(tk).slice();
    var p = o.indexOf(idx);
    if (p === -1) o.push(idx); else o.splice(p, 1);
    APP.ui.open[tk] = o; saveUI(); render();
  }
  function setAllAcc(tk, open, count) {
    var o = [];
    if (open) { for (var i = 0; i < count; i++) o.push(i); }
    APP.ui.open[tk] = o; saveUI(); render();
  }

  function accCard(tk, idx, head, body) {
    var open = openList(tk).indexOf(idx) !== -1;
    return '<div class="card"><button type="button" class="acchead' + (open ? " open" : "") + '" data-acc="' + tk + "|" + idx + '" aria-expanded="' + (open ? "true" : "false") + '">' + head + '<span class="chev">▾</span></button><div class="accbody' + (open ? " open" : "") + '">' + body + '</div></div>';
  }
  function accHead(icon, title, meta) {
    return '<span class="st"><span>' + icon + '</span> ' + esc(title) + '</span>' + (meta || "");
  }
  function renderToolbar(tk, count) {
    return '<div class="toolbar"><button type="button" class="tbtn" data-allop="' + tk + '|open">▽ Tout ouvrir</button><button type="button" class="tbtn" data-allop="' + tk + '|close">△ Tout replier</button></div>';
  }

  // ------------------------------------------------------------------
  // BLOCS DE CONTENU (identiques v2 — contenu verrouillé)
  // ------------------------------------------------------------------
  function renderBlock(b) {
    var h = "";
    if (b.h) h += '<h4 class="bh">' + esc(b.h) + '</h4>';
    if (b.ul) {
      h += '<ul class="bl">';
      for (var i = 0; i < b.ul.length; i++) h += '<li><span class="li-txt">' + b.ul[i] + '</span></li>';
      h += '</ul>';
    }
    if (b.table) {
      h += '<div class="twrap"><table><thead><tr>';
      for (var c = 0; c < b.table.head.length; c++) h += '<th>' + esc(b.table.head[c]) + '</th>';
      h += '</tr></thead><tbody>';
      for (var r = 0; r < b.table.rows.length; r++) {
        h += '<tr' + (r % 2 ? ' class="odd"' : '') + '>';
        for (var c2 = 0; c2 < b.table.rows[r].length; c2++) h += '<td>' + esc(b.table.rows[r][c2]) + '</td>';
        h += '</tr>';
      }
      h += '</tbody></table></div>';
    }
    if (b.chips) {
      h += '<div class="chips">';
      for (var k = 0; k < b.chips.length; k++) h += '<span class="chip">' + esc(b.chips[k]) + '</span>';
      h += '</div>';
    }
    if (b.note) {
      h += '<div class="note ' + (b.kind === "key" ? "key" : "warn") + '">' + (b.kind === "key" ? "🔑 " : "⚠ ") + b.note + '</div>';
    }
    if (b.signes) {
      h += '<div class="chips">';
      for (var s = 0; s < b.signes.length; s++) {
        var code = b.signes[s];
        h += '<span class="chip"><b class="signe-code">' + esc(code) + '</b> — ' + esc(SIGNES[code]) + '</span>';
      }
      h += '</div>';
    }
    return h;
  }

  function renderSection(sec) {
    var h = "";
    if (sec.intro) h += '<p class="intro">' + sec.intro + '</p>';
    if (sec.svg && SVGS[sec.svg]) h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir le schéma">' + SVGS[sec.svg]() + '</div><div class="zhint">👆 Touche le dessin pour l\'agrandir</div>';
    if (sec.blocks) {
      for (var i = 0; i < sec.blocks.length; i++) {
        var b = sec.blocks[i];
        if (b.svg && SVGS[b.svg]) h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir le schéma">' + SVGS[b.svg]() + '</div><div class="zhint">👆 Touche le dessin pour l\'agrandir</div>';
        h += renderBlock(b);
      }
    }
    return h;
  }

  function checkKey(docId, phaseIdx) { return docId + "-" + phaseIdx; }

  function countDone(k, len) {
    var arr = APP.checks[k] || [];
    var c = 0;
    for (var i = 0; i < len; i++) if (arr[i]) c++;
    return c;
  }

  function toggleCheck(docId, phaseIdx, i) {
    var k = checkKey(docId, phaseIdx);
    var arr = APP.checks[k] || [];
    arr[i] = !arr[i];
    APP.checks[k] = arr;
    saveLS(LS_CHECKS, APP.checks);
    ensureCheckOpen(docId, phaseIdx);
    render();
  }

  function resetChecks(docId, phaseIdx) {
    delete APP.checks[checkKey(docId, phaseIdx)];
    saveLS(LS_CHECKS, APP.checks);
    ensureCheckOpen(docId, phaseIdx);
    render();
  }

  // Index calculés depuis le même ordre que renderPump : plus aucun index 2/3
  // en dur, et l'accordéon photos reste nécessairement le dernier.
  function pumpAccordionIndexes(p) {
    var indexes = {}, n = 0;
    indexes.fuel = n++;
    indexes.specs = n++;
    indexes.start = n++;
    if (p.stop) indexes.stop = n++;
    if (p.controls) indexes.controls = n++;
    if (p.del) indexes.del = n++;
    if (p.carb) indexes.carb = n++;
    if (p.extra) indexes.extra = n++;
    if (p.entretien) indexes.entretien = n++;
    if (D.NOTICE_PHOTOS && D.NOTICE_PHOTOS[p.id]) indexes.photos = n++;
    indexes.count = n;
    return indexes;
  }

  function ensureCheckOpen(docId, phaseIdx) {
    if (docId.indexOf("mp-") === 0) {
      var pid = docId.slice(3);
      var p = null;
      for (var j = 0; j < D.motopompes.length; j++) if (D.motopompes[j].id === pid) p = D.motopompes[j];
      if (p) {
        var indexes = pumpAccordionIndexes(p);
        var target = phaseIdx === 1 ? indexes.stop : indexes.start;
        if (typeof target === "number") ensureOpen(docId, target);
      }
      return;
    }
    ensureOpen(docId, phaseIdx);
  }

  function renderSteps(docId, phaseIdx, steps) {
    var k = checkKey(docId, phaseIdx);
    var arr = APP.checks[k] || [];
    var count = 0;
    for (var i = 0; i < steps.length; i++) if (arr[i]) count++;
    var pct = steps.length ? Math.round((count / steps.length) * 100) : 0;
    var h = '<div class="pbarrow"><div class="pbar"><div class="pbar-fill" style="width:' + pct + '%;"></div></div>';
    h += '<span class="pcount">' + count + '/' + steps.length + '</span>';
    h += '<button type="button" class="reset" data-reset="' + docId + '|' + phaseIdx + '">↺ Reset</button></div>';
    h += '<ol class="steps">';
    for (i = 0; i < steps.length; i++) {
      var s = steps[i];
      var done = !!arr[i];
      h += '<li><button type="button" class="step' + (done ? ' done' : '') + '" data-check="' + docId + '|' + phaseIdx + '|' + i + '">';
      h += '<span class="snum">' + (done ? '✓' : (i + 1)) + '</span>';
      h += '<span class="stxt">';
      h += '<span class="stitle' + (s.warn ? ' swarn' : '') + '">' + (s.warn ? '⚠ ' : '') + esc(s.t) + '</span>';
      if (s.d) h += '<span class="sd">' + s.d + '</span>';
      h += '</span></button></li>';
    }
    h += '</ol>';
    if (steps.length && count === steps.length) h += '<div class="phase-ok">✅ Phase terminée</div>';
    return h;
  }

  // ------------------------------------------------------------------
  // QUIZ (feedback immédiat + recommencer)
  // ------------------------------------------------------------------
  function pick(quizId, qi, oi) {
    if (!APP.quiz[quizId]) APP.quiz[quizId] = {};
    APP.quiz[quizId][qi] = oi;
    saveLS(LS_QUIZ, APP.quiz);
    ensureQuizOpen(quizId);
    render();
  }

  function resetQuiz(quizId) {
    delete APP.quiz[quizId];
    saveLS(LS_QUIZ, APP.quiz);
    ensureQuizOpen(quizId);
    render();
  }

  function quizScore(quizId, items) {
    var q = APP.quiz[quizId] || {};
    var n = 0;
    for (var i = 0; i < items.length; i++) if (q[i] === items[i].a) n++;
    return n;
  }

  function ensureQuizOpen(quizId) {
    for (var m = 0; m < D.modules.length; m++) {
      if (D.modules[m].id === quizId) { ensureOpen(quizId, D.modules[m].sections.length); return; }
    }
    var docs = [D.reflexe, D.grue];
    for (var d = 0; d < docs.length; d++) {
      if (docs[d].id === quizId) { ensureOpen(docs[d].id, docs[d].phases.length + (docs[d].obs ? 1 : 0)); return; }
    }
  }

  function renderQuiz(quizId, items) {
    var q = APP.quiz[quizId] || {};
    var answered = 0;
    for (var k2 = 0; k2 < items.length; k2++) if (q[k2] !== undefined) answered++;
    var h = '<div class="qreset-row"><button type="button" class="reset" data-resetquiz="' + quizId + '">↺ Recommencer</button></div>';
    for (var qi = 0; qi < items.length; qi++) {
      var it = items[qi];
      h += '<div class="qitem"><p class="qq">' + (qi + 1) + '. ' + esc(it.q) + '</p>';
      for (var oi = 0; oi < it.opts.length; oi++) {
        var cls = 'opt';
        if (q[qi] !== undefined) {
          if (oi === it.a) cls += ' correct';
          else if (oi === q[qi]) cls += ' wrong';
        }
        h += '<button type="button" class="' + cls + '" data-quiz="' + quizId + '|' + qi + '|' + oi + '">' + esc(it.opts[oi]) + '</button>';
      }
      if (q[qi] !== undefined) h += '<p class="qex">' + (q[qi] === it.a ? '✅ ' : '❌ ') + it.ex + '</p>';
      h += '</div>';
    }
    return h;
  }

  function renderHead(obj) {
    var accent = ACC[obj.accent] ? obj.accent : "sky";
    var a = ACC[accent];
    var style = 'background:' + a[0] + ';border-color:' + a[1] + ';';
    return '<div class="headband accent-' + accent + '" style="' + style + '"><span class="hb-emoji" aria-hidden="true">' + obj.emoji + '</span><div><h2>' + esc(obj.name) + '</h2><p>' + esc(obj.subtitle) + '</p></div></div>';
  }

  // ------------------------------------------------------------------
  // MODULES (équipier / chef) — sections en accordéons
  // ------------------------------------------------------------------
  function renderModule(mod) {
    var tk = mod.id;
    var h = renderHead(mod);
    h += renderToolbar(tk, accordionCount(tk));
    for (var i = 0; i < mod.sections.length; i++) {
      var sec = mod.sections[i];
      h += accCard(tk, i, accHead(sec.icon, sec.title), renderSection(sec));
    }
    var qs = quizScore(mod.id, mod.quiz);
    h += accCard(tk, mod.sections.length, accHead("✏️", "Contrôle des connaissances", '<span class="qscore">' + qs + '/' + mod.quiz.length + '</span>'), renderQuiz(mod.id, mod.quiz));
    h += '<p class="src">Source : ' + esc(mod.source) + '</p>';
    return h;
  }

  // ------------------------------------------------------------------
  // FICHE RÉFLEXE / GRUE — vue d'ensemble + phases en accordéons
  // ------------------------------------------------------------------
  function renderOverview(doc) {
    var total = 0, done = 0;
    var tiles = "";
    for (var i = 0; i < doc.phases.length; i++) {
      var ph = doc.phases[i];
      var c = countDone(checkKey(doc.id, i), ph.steps.length);
      total += ph.steps.length; done += c;
      var p = ph.steps.length ? Math.round((c / ph.steps.length) * 100) : 0;
      tiles += '<button type="button" class="ptile' + (ph.steps.length && c === ph.steps.length ? ' full' : '') + '" data-acc="' + doc.id + '|' + i + '">';
      tiles += '<span class="pt-ico">' + ph.icon + '</span><b>' + esc(ph.title) + '</b>';
      tiles += '<span class="pt-count">' + c + '/' + ph.steps.length + '</span>';
      tiles += '<span class="pt-bar"><span style="width:' + p + '%;"></span></span></button>';
    }
    var h = '<div class="card overview"><div class="ov-head"><h3 class="st"><span>📊</span> Vue d\'ensemble</h3><span class="pcount">' + done + '/' + total + '</span></div><div class="pgrid">' + tiles + '</div></div>';
    return h;
  }

  function renderPhases(doc) {
    var tk = doc.id;
    var h = renderHead(doc);
    h += renderOverview(doc);
    h += renderToolbar(tk, accordionCount(tk));
    for (var i = 0; i < doc.phases.length; i++) {
      var ph = doc.phases[i];
      var inner = "";
      if (ph.intro) inner += '<p class="intro">' + ph.intro + '</p>';
      inner += renderSteps(doc.id, i, ph.steps);
      if (ph.warn) {
        inner += '<div class="note warn">⚠ ';
        for (var w = 0; w < ph.warn.length; w++) inner += (w > 0 ? '<br>⚠ ' : '') + ph.warn[w];
        inner += '</div>';
      }
      if (ph.note) inner += '<div class="note key">🔑 ' + ph.note + '</div>';
      h += accCard(tk, i, accHead(ph.icon, ph.title), inner);
    }
    var idx = doc.phases.length;
    if (doc.obs) {
      var obsInner = '<ul class="bl">';
      for (var o = 0; o < doc.obs.length; o++) obsInner += '<li><span class="li-txt">' + doc.obs[o] + '</span></li>';
      obsInner += '</ul>';
      h += accCard(tk, idx, accHead("📌", "Observations"), obsInner);
      idx++;
    }
    if (doc.quiz) {
      var qs = quizScore(doc.id, doc.quiz);
      h += accCard(tk, idx, accHead("✏️", "Contrôle des connaissances", '<span class="qscore">' + qs + '/' + doc.quiz.length + '</span>'), renderQuiz(doc.id, doc.quiz));
      idx++;
    }
    if (D.NOTICE_PHOTOS && D.NOTICE_PHOTOS[doc.id]) {
      h += accCard(tk, idx, accHead("📷", "Photos de la fiche"), renderNoticePhotos(D.NOTICE_PHOTOS[doc.id]));
      idx++;
    }
    h += '<p class="src">Source : ' + esc(doc.source) + '</p>';
    return h;
  }

  // ------------------------------------------------------------------
  // MOTOPOPOMPES
  // ------------------------------------------------------------------
  function fmt(n) { return String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1 "); }

  function setPump(id) { APP.pump = id; render(); scrollTop(); }

  function renderMotopompes() {
    var h = '<nav class="subtabs">';
    for (var i = 0; i < D.motopompes.length; i++) {
      var p = D.motopompes[i];
      h += '<button type="button" class="subtab' + (APP.pump === p.id ? ' active' : '') + '" data-pump="' + p.id + '">' + p.emoji + " " + esc(p.name) + '</button>';
    }
    h += '<button type="button" class="subtab' + (APP.pump === "compare" ? ' active' : '') + '" data-pump="compare">⚖ Comparatif</button>';
    h += '</nav>';
    var pump = null;
    for (var j = 0; j < D.motopompes.length; j++) if (D.motopompes[j].id === APP.pump) pump = D.motopompes[j];
    if (APP.pump === "compare") h += renderCompare();
    else h += renderPump(pump || D.motopompes[0]);
    return h;
  }

  function renderPump(p) {
    var tk = "mp-" + p.id;
    var indexes = pumpAccordionIndexes(p);
    var h = renderHead({ name: p.name, subtitle: p.subtitle, emoji: p.emoji, accent: p.accent });
    h += accCard(tk, indexes.fuel, accHead("⛽", "Carburant"), '<div class="note key">🔑 ' + esc(p.fuelNote) + '</div>');
    h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir le schéma">' + SVGS[p.svg]() + '</div><div class="zhint">👆 Touche le dessin pour l\'agrandir</div>';
    var specsInner = '<div class="specs">';
    for (var i = 0; i < p.specs.length; i++) {
      specsInner += '<div class="spec"><span class="k">' + esc(p.specs[i][0]) + '</span><span class="v">' + esc(p.specs[i][1]) + '</span></div>';
    }
    specsInner += '</div>';
    h += accCard(tk, indexes.specs, accHead("📋", "Caractéristiques"), specsInner);
    h += accCard(tk, indexes.start, accHead("▶️", "Démarrage — coche au fur et à mesure"), renderSteps("mp-" + p.id, 0, p.start));
    if (p.stop) h += accCard(tk, indexes.stop, accHead("⏹️", "Arrêt"), renderSteps("mp-" + p.id, 1, p.stop));
    if (p.controls) {
      var ctl = '<div class="mpgrid">';
      for (var c = 0; c < p.controls.length; c++) ctl += '<div class="mpitem"><span class="k">' + esc(p.controls[c][0]) + '</span><span class="v">' + esc(p.controls[c][1]) + '</span></div>';
      ctl += '</div>';
      h += accCard(tk, indexes.controls, accHead("🎮", "Commandes"), ctl);
    }
    if (p.del) {
      var del = '<div class="del">';
      for (var d = 0; d < p.del.length; d++) del += '<div class="dot dot-' + p.del[d][2] + '"><b>' + esc(p.del[d][0]) + '</b> — ' + esc(p.del[d][1]) + '</div>';
      del += '</div>';
      h += accCard(tk, indexes.del, accHead("💡", "Voyants diagnostiques"), del);
    }
    if (p.carb) {
      h += accCard(tk, indexes.carb, accHead("🔧", "Réglage carburateur (altitude)"), renderCarb(p.carb));
    }
    if (p.extra) {
      var ex = '<ul class="bl">';
      for (var e = 0; e < p.extra.length; e++) ex += '<li><span class="li-txt">' + p.extra[e] + '</span></li>';
      ex += '</ul>';
      h += accCard(tk, indexes.extra, accHead("📌", "Points clés"), ex);
    }
    if (p.entretien) {
      var en = '<ul class="bl">';
      for (var t = 0; t < p.entretien.length; t++) en += '<li><span class="li-txt">' + p.entretien[t] + '</span></li>';
      en += '</ul>';
      h += accCard(tk, indexes.entretien, accHead("🧽", "Entretien / remisage"), en);
    }
    if (indexes.photos !== undefined) {
      h += accCard(tk, indexes.photos, accHead("📷", "Photos de la notice"), renderNoticePhotos(D.NOTICE_PHOTOS[p.id]));
    }
    h += '<p class="src">Source : ' + esc(p.source) + '</p>';
    return h;
  }

  // Photos des notices (v11, réserves explicites en v15) — data URI, zoomables.
  function renderNoticePhotos(list) {
    var h = "", provisional = false;
    for (var p = 0; p < list.length; p++) {
      if (list[p].integration_decision === "retained_provisional") provisional = true;
    }
    // Le n° 10 n'est volontairement pas dans les listes : le rappel est porté
    // par les métadonnées DIH_OPS.photo_selection, pas par une image exclue.
    if (provisional) {
      h += '<div class="note warn">⚠ Intégration provisoire acceptée par Jade. Les légendes marquées « à confirmer » ne sont pas validées.';
      if (typeof DIH_OPS !== "undefined" && DIH_OPS && DIH_OPS.photo_selection && DIH_OPS.photo_selection.excluded === 10) h += ' Le raccord d’eau EFP n° 10 est exclu.';
      h += '</div>';
    }
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var caption = (item.n ? 'N° ' + item.n + ' · ' : '') + item.c;
      h += '<figure class="ph"><div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir la photo"><img src="' + item.s + '" alt="' + esc(caption) + '"></div><figcaption class="zhint" data-photo-n="' + esc(item.n || "") + '">' + esc(caption);
      if (item.caption_status === "a_confirmer") h += '<span class="photo-status">⚠ Légende à confirmer</span>';
      if (item.caption_status === "a_confirmer" && item.note) h += '<span class="photo-note">' + esc(item.note) + '</span>';
      h += '</figcaption></figure>';
    }
    return h;
  }

  // Réglage carburateur MARK-3 (guide terrain WATERAX Rev. A) — v9
  function renderCarb(c) {
    var h = '<p class="intro">' + esc(c.concerne) + '</p>';
    if (c.imgPompe) h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir la photo"><img src="' + c.imgPompe + '" alt="MARK-3 WATERAX"></div><div class="zhint">👆 MARK-3 Watson Edition — touche la photo pour l\'agrandir</div>';
    h += '<h3 class="qq">✅ Avant de régler</h3><ul class="bl">';
    for (var a = 0; a < c.avant.length; a++) h += '<li><span class="li-txt">' + esc(c.avant[a]) + '</span></li>';
    h += '</ul>';
    h += '<h3 class="qq">🔩 Les deux vis</h3><div class="specs">';
    for (var v = 0; v < c.vis.length; v++) h += '<div class="spec"><span class="k">' + esc(c.vis[v][0]) + '</span><span class="v">' + esc(c.vis[v][1]) + '</span></div>';
    h += '</div>';
    if (c.imgVis) h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir la photo"><img src="' + c.imgVis + '" alt="Vis H et vis L du carburateur MARK-3"></div><div class="zhint">👆 Repérage des vis H (ailettes) et L — touche pour agrandir</div>';
    h += '<h3 class="qq">🛢️ Trop riche (trop de carburant)</h3><ul class="bl">';
    for (var r = 0; r < c.riche.length; r++) h += '<li><span class="li-txt">' + esc(c.riche[r]) + '</span></li>';
    h += '</ul><h3 class="qq">🌡️ Trop pauvre (pas assez de carburant)</h3><ul class="bl">';
    for (var pa = 0; pa < c.pauvre.length; pa++) h += '<li><span class="li-txt">' + esc(c.pauvre[pa]) + '</span></li>';
    h += '</ul>';
    h += '<div class="note key">🔑 ' + esc(c.objectif) + '</div>';
    h += '<h3 class="qq">🧭 Quel cas s\'applique ?</h3><div class="specs">';
    for (var cs = 0; cs < c.cas.length; cs++) h += '<div class="spec"><span class="k">' + esc(c.cas[cs][0]) + '</span><span class="v">' + esc(c.cas[cs][1]) + '</span></div>';
    h += '</div>';
    h += '<h3 class="qq">1️⃣ Cas 1 — démarre mais fonctionne mal (sous charge)</h3><div class="specs">';
    for (var u = 0; u < c.cas1.length; u++) h += '<div class="spec"><span class="k">Étape ' + esc(c.cas1[u][0]) + '</span><span class="v">' + esc(c.cas1[u][1]) + ' <b>Résultat :</b> ' + esc(c.cas1[u][2]) + '</span></div>';
    h += '</div>';
    h += '<h3 class="qq">2️⃣ Cas 2 & 3 — cale à l\'accélération ou ne démarre pas</h3><div class="specs">';
    for (var w = 0; w < c.cas23.length; w++) h += '<div class="spec"><span class="k">Étape ' + esc(c.cas23[w][0]) + '</span><span class="v">' + esc(c.cas23[w][1]) + ' <b>Résultat :</b> ' + esc(c.cas23[w][2]) + '</span></div>';
    h += '</div>';
    h += '<h3 class="qq">⛰️ Préréglage selon l\'altitude (vis fermées puis ouverture)</h3><div class="specs">';
    for (var al = 0; al < c.altitudes.length; al++) h += '<div class="spec"><span class="k">' + esc(c.altitudes[al][0]) + '</span><span class="v">' + esc(c.altitudes[al][1]) + '</span></div>';
    h += '</div>';
    h += '<div class="note">📱 ' + esc(c.mywaterax) + '</div>';
    if (c.imgApp) h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir la photo"><img src="' + c.imgApp + '" alt="Application MyWATERAX Pump Dashboard"></div><div class="zhint">👆 MyWATERAX Pump Dashboard (Watson Edition) — touche pour agrandir</div>';
    h += '<div class="note key">⚠️ ' + esc(c.persiste) + '</div>';
    h += '<p class="src">Source : ' + esc(c.source) + '</p>';
    return h;
  }

  function renderCompare() {
    var c = D.compareMP;
    var h = '<div class="card"><h3 class="st"><span>⚖</span> Débits max. (l/min)</h3>';
    for (var i = 0; i < c.debits.length; i++) {
      var d = c.debits[i];
      var w = Math.round((d[1] / 2000) * 100);
      h += '<div class="barrow"><span class="barlab">' + esc(d[0]) + '</span><div class="barbg"><div class="barfill" style="width:' + w + '%;background:' + d[2] + ';"></div></div><span class="barval">' + fmt(d[1]) + ' l/min</span></div>';
    }
    h += '</div>';
    h += '<div class="card"><h3 class="st"><span>🔑</span> Repères pression</h3><div class="note key">🔑 ' + esc(c.note) + '</div></div>';
    h += '<div class="card"><h3 class="st"><span>⛽</span> Règles carburant — à ne jamais confondre</h3><ul class="bl">';
    for (var r = 0; r < c.regles.length; r++) h += '<li><span class="li-txt">' + c.regles[r] + '</span></li>';
    h += '</ul></div>';
    return h;
  }

  // ------------------------------------------------------------------
  // ACCUEIL — tableau de bord de progression
  // ------------------------------------------------------------------
  function stepsTotal() {
    var n = 0;
    var docs = [D.reflexe, D.grue];
    for (var d = 0; d < docs.length; d++) {
      for (var i = 0; i < docs[d].phases.length; i++) n += docs[d].phases[i].steps.length;
    }
    for (var p = 0; p < D.motopompes.length; p++) {
      n += D.motopompes[p].start.length;
      if (D.motopompes[p].stop) n += D.motopompes[p].stop.length;
    }
    return n;
  }
  function stepsDone() {
    var n = 0;
    for (var k in APP.checks) {
      var arr = APP.checks[k];
      if (!arr) continue;
      for (var i = 0; i < arr.length; i++) if (arr[i]) n++;
    }
    return Math.min(n, stepsTotal());
  }
  function quizzesTotal() {
    return D.modules[0].quiz.length + D.modules[1].quiz.length + D.reflexe.quiz.length + D.grue.quiz.length;
  }
  function quizzesDone() {
    return quizScore(D.modules[0].id, D.modules[0].quiz) + quizScore(D.modules[1].id, D.modules[1].quiz) + quizScore(D.reflexe.id, D.reflexe.quiz) + quizScore(D.grue.id, D.grue.quiz);
  }
  function donutSvg(pct) {
    var r = 54;
    var c = 2 * Math.PI * r;
    var off = c * (1 - pct / 100);
    return '<svg viewBox="0 0 120 120" class="donut" role="img" aria-label="Progression ' + pct + ' pour cent">'
      + '<circle cx="60" cy="60" r="' + r + '" class="donut-bg"></circle>'
      + '<circle cx="60" cy="60" r="' + r + '" class="donut-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>'
      + '<text x="60" y="60" text-anchor="middle" dominant-baseline="middle" class="donut-num">' + pct + '%</text>'
      + '<text x="60" y="78" text-anchor="middle" class="donut-lab">PROGRESSION</text></svg>';
  }

  function heroArt() {
    return '<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 220 150" focusable="false">'
      + '<defs><linearGradient id="v15HeroBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef3c7"></stop><stop offset="1" stop-color="#fb923c"></stop></linearGradient></defs>'
      + '<circle cx="110" cy="76" r="62" fill="#ffffff" opacity="0.08"></circle>'
      + '<path d="M28 34H192M110 14V34M55 34L38 52M165 34l17 18" fill="none" stroke="#a5f3fc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"></path>'
      + '<path d="M66 78c0-16 14-28 32-28h26c14 0 24 8 30 20l14 4c5 2 5 9-1 11l-19 5c-8 14-22 22-40 22H86c-12 0-20-8-20-20z" fill="url(#v15HeroBody)"></path>'
      + '<path d="M103 53h25c10 0 18 6 23 15h-48z" fill="#0f172a" opacity="0.88"></path>'
      + '<path d="M74 111l-12 14M142 111l14 14M58 125h22M144 125h24M66 88H45l-18 12" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path>'
      + '<circle cx="25" cy="102" r="5" fill="#fbbf24"></circle>'
      + '<text x="110" y="145" text-anchor="middle" fill="#ecfeff" font-size="12" font-weight="800" letter-spacing="3">SOS HELI</text>'
      + '</svg></div>';
  }
  function sectionHeading(kicker, title, count) {
    return '<div class="section-heading"><div><span class="section-kicker">' + esc(kicker) + '</span><h2>' + esc(title) + '</h2></div>'
      + (count ? '<span class="section-count">' + esc(count) + '</span>' : '') + '</div>';
  }

  function renderAccueil() {
    var st = stepsTotal(), sd = stepsDone();
    var qt = quizzesTotal(), qd = quizzesDone();
    var pct = Math.round(((sd + qd) / (st + qt)) * 100);
    var qe = quizScore(D.modules[0].id, D.modules[0].quiz);
    var qc = quizScore(D.modules[1].id, D.modules[1].quiz);
    var rfTot = 0, grTot = 0;
    for (var r1 = 0; r1 < D.reflexe.phases.length; r1++) rfTot += D.reflexe.phases[r1].steps.length;
    for (var r2 = 0; r2 < D.grue.phases.length; r2++) grTot += D.grue.phases[r2].steps.length;
    var rfDone = stepsDoneDoc(D.reflexe), grDone = stepsDoneDoc(D.grue);

    var h = '<section class="hero home-hero"><div class="hero-copy"><span class="hero-kicker">FORMATION · INTERVENTION · TERRAIN</span><h2>🎓 ' + esc(D.accueil.titre) + '</h2><p>' + esc(D.accueil.sousTitre) + '</p><div class="hero-pills"><span>💾 Hors ligne</span><span>🧭 7 accès</span></div></div>' + heroArt() + '</section>';

    h += sectionHeading("ACCÈS RAPIDES", "Que veux-tu faire ?", "5 raccourcis");
    h += '<div class="quickgrid home-quickgrid">';
    h += quickTile(D.modules[0].emoji, D.modules[0].name, "Quiz " + qe + "/" + D.modules[0].quiz.length, D.modules[0].id);
    h += quickTile(D.modules[1].emoji, D.modules[1].name, "Quiz " + qc + "/" + D.modules[1].quiz.length, D.modules[1].id);
    h += quickTile(D.reflexe.emoji, "Fiche réflexe", rfDone + "/" + rfTot + " étapes", D.reflexe.id);
    h += quickTile(D.grue.emoji, "Grue CM", grDone + "/" + grTot + " étapes", D.grue.id);
    h += quickTile("🚒", "Motopompes", "4 pompes + comparatif", "motopompes");
    h += '</div>';

    h += renderOpsHomeCards(false);
    h += sectionHeading("MA PROGRESSION", "Checklists & quiz", "local");
    h += '<div class="card progress-card"><div class="dash">' + donutSvg(pct);
    h += '<div class="dash-stats">';
    h += '<div class="dstat">✅ Checklists — <b>' + sd + '/' + st + '</b> étapes validées</div>';
    h += '<div class="dstat">✏️ Quiz — <b>' + qd + '/' + qt + '</b> bonnes réponses</div>';
    h += '<div class="dstat">🎯 Entraîne-toi section par section, puis valide-toi avec les quiz.</div>';
    h += '</div></div></div>';

    h += '<details class="card home-details"><summary><span class="st"><span aria-hidden="true">🎯</span> Objectifs &amp; parcours</span><span class="chev" aria-hidden="true">▾</span></summary><div class="home-details-body">';
    h += '<h3 class="bh">Objectifs de la formation</h3><ul class="bl">';
    for (var i = 0; i < D.accueil.objectifs.length; i++) h += '<li><span class="li-txt">' + D.accueil.objectifs[i] + '</span></li>';
    h += '</ul><h3 class="bh">Le parcours</h3>';
    for (i = 0; i < D.accueil.parcours.length; i++) {
      var p = D.accueil.parcours[i];
      h += '<div class="parc"><span class="parc-emoji" aria-hidden="true">' + p[0] + '</span><div><b>' + esc(p[1]) + '</b><p>' + esc(p[2]) + '</p></div></div>';
    }
    h += '</div></details>';
    h += '<div class="card"><h3 class="st"><span>🚒</span> Motopompes intégrées</h3>';
    h += '<p class="intro">Les notices de démarrage des 4 motopompes (MARK 3, TOHATSU VE 1500, EFP-500-FL, FYR PAK) sont intégrées — onglet <button type="button" class="link-btn" data-tab="motopompes">🚒 Motopompes</button>.</p></div>';
    h += '<div class="card"><h3 class="st"><span>⚖</span> Avertissement</h3>';
    h += '<p class="intro">Application pédagogique de soutien à la formation, d\'après les documents BMPM/SOS HELI. Elle ne remplace ni la formation terrain, ni les fiches officielles, ni les ordres des formateurs et des chefs.</p></div>';
    return h;
  }

  function stepsDoneDoc(doc) {
    var n = 0;
    for (var i = 0; i < doc.phases.length; i++) n += countDone(checkKey(doc.id, i), doc.phases[i].steps.length);
    return n;
  }
  function quickTone(tabId) {
    if (tabId === "intervention" || tabId === D.reflexe.id) return "red";
    if (tabId === "motopompes") return "orange";
    if (tabId === D.grue.id) return "green";
    if (tabId === D.modules[1].id) return "violet";
    return "blue";
  }
  function quickTile(ico, title, sub, tabId) {
    return '<button type="button" class="quick" data-tone="' + quickTone(tabId) + '" data-tab="' + tabId + '"><span class="quick-ico" aria-hidden="true">' + ico + '</span><span class="quick-txt"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span><span class="chev" aria-hidden="true">›</span></button>';
  }

  // ------------------------------------------------------------------
  // INTERVENTION (v12) — aide-mémoire terrain, accès direct
  // Réutilise les données verrouillées : checklists motopompes partagées
  // avec l'onglet Motopompes (mêmes clés mp-<id>-0 dans dih-checks-v1).
  // ------------------------------------------------------------------
  function renderIntervention() {
    var h = renderHead({ name: "INTERVENTION", subtitle: "Aide-mémoire terrain — accès direct aux checklists", emoji: "🚨", accent: "red" });
    h += renderOpsHomeCards(true);
    h += sectionHeading("FICHES TERRAIN", "Accès directs", "2 fiches");
    h += '<div class="quickgrid">';
    h += quickTile(D.reflexe.emoji, "Fiche réflexe N°1", "3 phases — départ en mission", D.reflexe.id);
    h += quickTile(D.grue.emoji, "Grue CM", "5 phases — fiche de tâche", D.grue.id);
    h += '</div>';

    var p = null;
    for (var j = 0; j < D.motopompes.length; j++) if (D.motopompes[j].id === APP.pump) p = D.motopompes[j];
    if (!p) p = D.motopompes[0];
    h += sectionHeading("MOTOPOMPE", "Démarrage & carburant", "4 pompes");
    h += '<div class="card" style="margin-top:0.85rem;"><h3 class="st"><span>🚒</span> Démarrage motopompe</h3>';
    h += '<nav class="subtabs">';
    for (var i = 0; i < D.motopompes.length; i++) {
      h += '<button type="button" class="subtab' + (p.id === D.motopompes[i].id ? ' active' : '') + '" data-pump="' + D.motopompes[i].id + '">' + D.motopompes[i].emoji + " " + esc(D.motopompes[i].name) + '</button>';
    }
    h += '</nav>';
    h += '<div class="note key">🔑 ' + esc(p.fuelNote) + '</div>';
    h += renderSteps("mp-" + p.id, 0, p.start);
    h += '<p style="margin:0.6rem 0 0;"><button type="button" class="link-btn" data-tab="motopompes">📖 Notice complète — ' + esc(p.name) + '</button></p>';
    h += '</div>';

    h += '<div class="card"><h3 class="st"><span>⛽</span> Carburant — à ne jamais confondre</h3><ul class="bl">';
    for (var r = 0; r < D.compareMP.regles.length; r++) h += '<li><span class="li-txt">' + D.compareMP.regles[r] + '</span></li>';
    h += '</ul></div>';

    h += '<div class="card"><h3 class="st"><span>🎯</span> Guidage hélicoptère — signes STANAG</h3>';
    h += '<div class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="Agrandir le schéma">' + SVGS.signes() + '</div><div class="zhint">👆 Touche le dessin pour l\'agrandir</div>';
    h += '<div class="chips">';
    for (var code in SIGNES) h += '<span class="chip"><b class="signe-code">' + esc(code) + '</b> — ' + esc(SIGNES[code]) + '</span>';
    h += '</div></div>';

    h += '<div class="card"><h3 class="st"><span>⚖</span> Rappel</h3>';
    h += '<p class="intro">Aide-mémoire de terrain d\'après les documents BMPM/SOS HELI. En intervention, il ne remplace ni les fiches officielles, ni les ordres du chef de stick ou du chef d\'agrès.</p></div>';
    return h;
  }

  // ==================================================================
  // V15 — RETOUR, INVENTAIRES V5, MASSES ET RÉSERVES
  // Routes internes accessibles par cartes : la tabbar reste à 7 entrées.
  // ==================================================================
  function opsData() { return (typeof DIH_OPS !== "undefined" && DIH_OPS) ? DIH_OPS : null; }
  function opsImages() { return (typeof DIH_OPS_IMAGES !== "undefined" && DIH_OPS_IMAGES) ? DIH_OPS_IMAGES : {}; }
  function opsNorm(value) {
    var s = String(value === null || value === undefined ? "" : value).toLowerCase();
    if (s.normalize) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return s.replace(/[’']/g, " ").replace(/\s+/g, " ").trim();
  }
  function opsFmt(value) { return value === null || value === undefined ? "À vérifier" : String(value).replace(".", ","); }
  function opsVehicle(id) {
    var data = opsData();
    if (!data) return null;
    for (var i = 0; i < data.vehicles.length; i++) if (data.vehicles[i].id === id) return data.vehicles[i];
    return null;
  }
  function opsReturnItems() {
    var data = opsData(), out = [];
    if (!data) return out;
    for (var g = 0; g < data.return_checklist.groups.length; g++) {
      var items = data.return_checklist.groups[g].items;
      for (var i = 0; i < items.length; i++) out.push(items[i]);
    }
    return out;
  }
  function opsReturnDone() {
    var items = opsReturnItems(), done = 0;
    for (var i = 0; i < items.length; i++) if (APP.returnChecks[items[i].id]) done++;
    return done;
  }
  function opsCard(icon, title, text, route, tone) {
    return '<button type="button" class="ops-card ' + (tone || "") + '" data-ops-go="' + esc(route) + '"><span class="ops-card-ico">' + icon + '</span><span class="ops-card-txt"><b>' + esc(title) + '</b><small>' + esc(text) + '</small></span><span class="chev">›</span></button>';
  }
  function renderOpsHomeCards(compact) {
    var data = opsData();
    if (!data) return '<div class="note warn">⚠ Les données v15 ne sont pas chargées.</div>';
    var done = opsReturnDone(), total = data.return_checklist.stats.items;
    var h = '<section class="ops-home" aria-label="Opérations et inventaires">';
    h += '<div class="ops-section-title"><div><h2>Opérations & inventaires</h2><p>Retour terrain, v5 et masses, sans quitter l’app.</p></div><span class="ops-version">v5</span></div>';
    h += '<div class="ops-card-grid' + (compact ? ' compact' : '') + '">';
    h += opsCard("✅", "Retour d’intervention", done + "/" + total + " actions cochées", "ops-return", "red");
    h += opsCard("📋", "Inventaires v5", data.stats.inventory_items + " lignes · 3 engins", "ops-inventory", "blue");
    h += opsCard("⚖️", "Masses & clés", data.stats.masses + " masses · " + data.stats.keys + " clés", "ops-masses", "amber");
    h += '</div>';
    h += '<button type="button" class="ops-quality-link" data-ops-go="ops-quality"><span>⚠</span><span><b>Points à vérifier</b><small>Valeurs absentes, divergences et légendes provisoires</small></span><span class="chev">›</span></button>';
    h += '</section>';
    return h;
  }
  function renderOpsNav(active) {
    var items = [
      ["ops-return", "✅", "Retour"],
      ["ops-inventory", "📋", "Inventaires"],
      ["ops-masses", "⚖️", "Masses"],
      ["ops-quality", "⚠", "Réserves"]
    ];
    var h = '<div class="ops-backrow"><button type="button" class="ops-back" data-ops-go="accueil">← Accueil</button><span>Données locales · hors ligne</span></div>';
    h += '<nav class="ops-nav" aria-label="Navigation opérations">';
    for (var i = 0; i < items.length; i++) {
      h += '<button type="button" class="ops-nav-btn' + (active === items[i][0] ? ' active' : '') + '" data-ops-go="' + items[i][0] + '"' + (active === items[i][0] ? ' aria-current="page"' : '') + '><span>' + items[i][1] + '</span>' + items[i][2] + '</button>';
    }
    return h + '</nav>';
  }
  function opsSectionTitle(icon, title, subtitle, accent) {
    return renderHead({ name: title, subtitle: subtitle, emoji: icon, accent: accent || "sky" });
  }
  function renderOpsReturn() {
    var data = opsData();
    if (!data) return '<div class="note warn">⚠ Données du retour indisponibles.</div>';
    var checklist = data.return_checklist;
    var total = checklist.stats.items, done = opsReturnDone();
    var pct = total ? Math.round(done * 100 / total) : 0;
    var complete = total > 0 && done === total;
    var h = opsSectionTitle("✅", "RETOUR D’INTERVENTION", total + " actions · progression locale sur cet appareil", "emerald");
    h += '<section class="card ops-progress"><div class="ops-progress-head"><div><span>Progression</span><b>' + done + ' <small>/ ' + total + '</small></b></div><strong class="' + (complete ? "complete" : "") + '">' + pct + ' %</strong></div>';
    h += '<div class="ops-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '" aria-label="Actions de retour terminées"><span class="' + (complete ? "complete" : "") + '" style="width:' + pct + '%;"></span></div>';
    h += '<p>' + esc(complete ? checklist.footer[0] : checklist.headline) + '</p>';
    h += '<button type="button" class="reset" data-return-reset="1">↺ Réinitialiser les ' + total + ' actions</button></section>';
    for (var g = 0; g < checklist.groups.length; g++) {
      var group = checklist.groups[g], groupDone = 0;
      for (var i = 0; i < group.items.length; i++) if (APP.returnChecks[group.items[i].id]) groupDone++;
      h += '<section class="card ops-return-group"><h2><span>📌</span>' + esc(group.title) + '</h2><p class="ops-group-count">' + groupDone + ' sur ' + group.items.length + ' terminé(s)</p><div class="ops-check-list">';
      for (var j = 0; j < group.items.length; j++) {
        var item = group.items[j], checked = !!APP.returnChecks[item.id];
        h += '<button type="button" role="checkbox" aria-checked="' + (checked ? "true" : "false") + '" class="ops-check' + (checked ? ' done' : '') + '" data-return-item="' + esc(item.id) + '"><span class="ops-check-box">' + (checked ? "✓" : "") + '</span><span>' + esc(item.text) + '</span></button>';
      }
      h += '</div></section>';
    }
    h += '<section class="card ops-incident"><h2>⚠ ' + esc(checklist.incident.title) + '</h2><ul class="bl">';
    for (var k = 0; k < checklist.incident.items.length; k++) h += '<li><span class="li-txt">' + esc(checklist.incident.items[k].text) + '</span></li>';
    h += '</ul></section>';
    h += '<div class="ops-footer"><p>' + esc(checklist.footer[0]) + '</p><strong>« ' + esc(checklist.footer[1]) + ' »</strong></div>';
    return h;
  }
  function toggleReturnItem(id) {
    var items = opsReturnItems(), valid = false;
    for (var i = 0; i < items.length; i++) if (items[i].id === id) valid = true;
    if (!valid) return;
    APP.returnChecks[id] = !APP.returnChecks[id];
    saveReturn();
    render();
  }
  function resetReturn() {
    APP.returnChecks = {};
    saveReturn();
    render();
  }

  function opsEnsureVehicle() {
    var data = opsData();
    if (!data) return null;
    var vehicle = opsVehicle(APP.ops.vehicle) || data.vehicles[0];
    APP.ops.vehicle = vehicle.id;
    if (!Array.isArray(APP.ops.openSections[vehicle.id])) {
      var first = null;
      for (var i = 0; i < vehicle.sections.length; i++) if (vehicle.sections[i].items.length) { first = vehicle.sections[i]; break; }
      APP.ops.openSections[vehicle.id] = first ? [first.id] : [];
      saveOpsUI();
    }
    return vehicle;
  }
  function opsSectionOpen(vehicle, section) {
    if (APP.ops.inventoryQuery || APP.ops.inventorySection !== "all") return true;
    var list = APP.ops.openSections[vehicle.id] || [];
    return list.indexOf(section.id) !== -1;
  }
  function opsFilteredSections(vehicle) {
    var query = opsNorm(APP.ops.inventoryQuery), out = [];
    for (var i = 0; i < vehicle.sections.length; i++) {
      var section = vehicle.sections[i];
      if (!section.items.length) continue;
      if (APP.ops.inventorySection !== "all" && APP.ops.inventorySection !== section.id) continue;
      var items = [];
      for (var j = 0; j < section.items.length; j++) {
        var item = section.items[j];
        var haystack = opsNorm(item.designation + " " + section.label + " " + item.cell + " " + item.quantity_cell);
        if (!query || haystack.indexOf(query) !== -1) items.push(item);
      }
      if (items.length) out.push({ section: section, items: items });
    }
    return out;
  }
  function opsGoInventory(vehicleId, query) {
    var vehicle = opsVehicle(vehicleId) || opsEnsureVehicle();
    if (!vehicle) return;
    APP.ops.vehicle = vehicle.id;
    APP.ops.inventoryQuery = typeof query === "string" ? query : "";
    APP.ops.inventorySection = "all";
    if (!Array.isArray(APP.ops.openSections[vehicle.id])) APP.ops.openSections[vehicle.id] = [];
    saveOpsUI();
    setTab("ops-inventory");
  }
  function opsSetVehicle(id) {
    if (!opsVehicle(id)) return;
    APP.ops.vehicle = id;
    APP.ops.inventoryQuery = "";
    APP.ops.inventorySection = "all";
    opsEnsureVehicle();
    saveOpsUI();
    render();
    scrollTop();
  }
  function opsToggleSection(id) {
    var vehicle = opsEnsureVehicle();
    if (!vehicle) return;
    var list = (APP.ops.openSections[vehicle.id] || []).slice();
    var pos = list.indexOf(id);
    if (APP.ops.inventoryQuery || APP.ops.inventorySection !== "all") {
      // Pendant une recherche, les résultats sont ouverts. Un tap sur un titre
      // réinitialise les filtres et garde ce titre ouvert pour lever l'ambiguïté.
      APP.ops.inventoryQuery = "";
      APP.ops.inventorySection = "all";
      APP.ops.openSections[vehicle.id] = [id];
    } else {
      if (pos === -1) list.push(id);
      else list.splice(pos, 1);
      APP.ops.openSections[vehicle.id] = list;
    }
    saveOpsUI();
    render();
  }
  function opsResetInventoryFilters() {
    APP.ops.inventoryQuery = "";
    APP.ops.inventorySection = "all";
    saveOpsUI();
    render();
  }
  function renderOpsInventory() {
    var data = opsData(), vehicle = opsEnsureVehicle();
    if (!data || !vehicle) return '<div class="note warn">⚠ Inventaires v5 indisponibles.</div>';
    var images = opsImages(), image = images[vehicle.id];
    var h = opsSectionTitle("📋", "INVENTAIRES v5", data.stats.inventory_items + " lignes · O1 = « V 5 » · quantités sources conservées", "sky");
    h += '<div class="ops-vehicle-tabs" role="tablist" aria-label="Choisir un engin">';
    for (var v = 0; v < data.vehicles.length; v++) {
      var entry = data.vehicles[v];
      h += '<button type="button" role="tab" aria-selected="' + (entry.id === vehicle.id ? "true" : "false") + '" class="' + (entry.id === vehicle.id ? "active" : "") + '" data-ops-vehicle="' + entry.id + '">' + esc(entry.name.replace(" DIH", "")) + '<small>' + entry.stats.items + ' lignes</small></button>';
    }
    h += '</div>';
    h += '<section class="card ops-vehicle-card"><div class="ops-vehicle-visual">';
    if (image) h += '<button type="button" class="ops-photo-btn" data-ops-zoom="' + vehicle.id + '" aria-label="Agrandir la photo ' + esc(vehicle.name) + '"><img src="' + image.data_uri + '" alt="' + esc(vehicle.name + " — photo extraite du classeur v5") + '"><span>👆 Agrandir</span></button>';
    h += '</div><div class="ops-vehicle-info"><div class="ops-vehicle-name"><h2>' + esc(vehicle.name) + '</h2><span>' + esc(vehicle.version) + '</span></div><p>' + esc(vehicle.model) + '</p><div class="ops-specs">';
    for (var s = 0; s < vehicle.specs.length; s++) {
      var spec = vehicle.specs[s];
      h += '<span>' + esc(spec.label) + ' · ' + esc(opsFmt(spec.value)) + (spec.unit ? ' ' + esc(spec.unit) : '') + '</span>';
    }
    h += '</div><details class="ops-details"><summary>Mission & capacités</summary><p>' + esc(vehicle.mission.text) + '</p><p>' + esc(vehicle.capacity.text) + '</p>';
    if (vehicle.features.length) {
      h += '<ul class="bl">';
      for (var f = 0; f < vehicle.features.length; f++) h += '<li><span class="li-txt">' + esc(vehicle.features[f].text) + '</span></li>';
      h += '</ul>';
    }
    h += '</details></div></section>';
    if (vehicle.name_warning) h += '<div class="note warn">⚠ <b>VHR / TPHR :</b> ' + esc(vehicle.name_warning.text) + '</div>';
    if (vehicle.stats.items_missing_quantity) h += '<button type="button" class="ops-quality-link" data-ops-go="ops-quality"><span>⚠</span><span><b>' + vehicle.stats.items_missing_quantity + ' quantité absente dans ce v5</b><small>La ligne reste affichée « À vérifier »</small></span><span class="chev">›</span></button>';

    h += '<div class="ops-filters"><label class="ops-search"><span>🔎</span><input type="search" data-ops-search="inventory" value="' + esc(APP.ops.inventoryQuery) + '" placeholder="Matériel, section, cellule…" aria-label="Rechercher dans l’inventaire"></label>';
    h += '<label class="ops-select"><span class="sr-only">Filtrer par section</span><select data-ops-select="inventorySection"><option value="all">Toutes les sections</option>';
    for (var o = 0; o < vehicle.sections.length; o++) {
      var option = vehicle.sections[o];
      if (!option.items.length) continue;
      h += '<option value="' + esc(option.id) + '"' + (APP.ops.inventorySection === option.id ? ' selected' : '') + '>' + esc(option.label + " · " + option.cell) + '</option>';
    }
    h += '</select></label></div>';
    var filtered = opsFilteredSections(vehicle), resultCount = 0;
    for (var r = 0; r < filtered.length; r++) resultCount += filtered[r].items.length;
    h += '<div class="ops-result-row"><span>' + resultCount + ' résultat' + (resultCount > 1 ? 's' : '') + '</span>';
    if (APP.ops.inventoryQuery || APP.ops.inventorySection !== "all") h += '<button type="button" data-ops-reset-filters="inventory">Réinitialiser</button>';
    h += '</div><div class="ops-inventory-list">';
    for (var q = 0; q < filtered.length; q++) {
      var row = filtered[q], section = row.section, open = opsSectionOpen(vehicle, section);
      var repeated = section.flags.indexOf("libelle_section_repete") !== -1;
      h += '<section class="card ops-inventory-section"><button type="button" class="ops-section-head" data-ops-section="' + esc(section.id) + '" aria-expanded="' + (open ? "true" : "false") + '"><span class="ops-section-icon">' + (repeated ? "⚠" : "📍") + '</span><span><b>' + esc(section.label) + '</b><small>' + esc(section.cell + " · bloc " + section.column_group + " · " + row.items.length + " ligne(s)") + '</small>' + (repeated ? '<small class="warn-text">Libellé répété dans la source</small>' : '') + '</span><span class="chev">▾</span></button>';
      if (open) {
        h += '<ul class="ops-item-list">';
        for (var it = 0; it < row.items.length; it++) {
          var item = row.items[it], missing = item.quantity === null;
          h += '<li class="' + (missing ? "missing" : "") + '"><div><b>' + esc(item.designation) + '</b><small>Source ' + esc(item.cell) + ' · qté ' + esc(item.quantity_cell) + '</small></div>' + (missing ? '<span class="ops-missing">À vérifier</span>' : '<span class="ops-qty">× ' + esc(opsFmt(item.quantity)) + '</span>') + '</li>';
        }
        h += '</ul>';
      }
      h += '</section>';
    }
    h += '</div>';
    if (!resultCount) h += '<div class="card ops-empty"><b>Aucun résultat</b><p>Essayez un autre terme ou réinitialisez les filtres.</p><button type="button" class="link-btn" data-ops-reset-filters="inventory">Tout afficher</button></div>';
    h += '<p class="src">Règle de lecture : « NBRE » dans une cellule de quantité indique un titre de section. Les contenants nommés dans ces titres ne sont pas comptés une seconde fois comme articles. Source : ' + esc(data.meta.inventory_source.file) + '.</p>';
    return h;
  }

  function opsGoMasses(tab) {
    APP.ops.massTab = tab === "keys" ? "keys" : "masses";
    saveOpsUI();
    setTab("ops-masses");
  }
  function opsMassFamilies(data) {
    var seen = {}, out = [];
    for (var i = 0; i < data.masses.length; i++) {
      var family = data.masses[i].family;
      if (!seen[family]) { seen[family] = true; out.push(family); }
    }
    out.sort(function (a, b) { return a.localeCompare(b, "fr"); });
    return out;
  }
  function opsFilteredMasses(data) {
    var query = opsNorm(APP.ops.massQuery), out = [];
    for (var i = 0; i < data.masses.length; i++) {
      var mass = data.masses[i];
      if (APP.ops.massFamily !== "all" && mass.family !== APP.ops.massFamily) continue;
      var haystack = opsNorm(mass.designation + " " + mass.family + " " + mass.source_cell);
      if (!query || haystack.indexOf(query) !== -1) out.push(mass);
    }
    out.sort(function (a, b) {
      if (APP.ops.massSort === "mass-asc") return a.mass_kg - b.mass_kg || a.designation.localeCompare(b.designation, "fr");
      if (APP.ops.massSort === "mass-desc") return b.mass_kg - a.mass_kg || a.designation.localeCompare(b.designation, "fr");
      return a.designation.localeCompare(b.designation, "fr");
    });
    return out;
  }
  function renderOpsMasses() {
    var data = opsData();
    if (!data) return '<div class="note warn">⚠ Masses et clés indisponibles.</div>';
    var keysActive = APP.ops.massTab === "keys";
    var h = opsSectionTitle("⚖️", "MASSES & CLÉS", "Valeurs unitaires et quantités conservées séparément, avec leur source", "amber");
    h += '<div class="ops-mass-tabs" role="tablist" aria-label="Choisir masses ou clés"><button type="button" role="tab" aria-selected="' + (!keysActive ? "true" : "false") + '" class="' + (!keysActive ? "active" : "") + '" data-mass-tab="masses">⚖️ Masses · ' + data.stats.masses + '</button><button type="button" role="tab" aria-selected="' + (keysActive ? "true" : "false") + '" class="' + (keysActive ? "active" : "") + '" data-mass-tab="keys">🔑 Clés · ' + data.stats.keys + '</button></div>';
    if (!keysActive) {
      h += '<div class="note key">🔑 CSV « ' + esc(data.meta.mass_source.modification) + ' » : masses unitaires en kg. Aucune multiplication par les quantités du v5 et aucun total opérationnel tant que les correspondances ne sont pas validées.</div>';
      h += '<div class="ops-filters ops-filters-mass"><label class="ops-search"><span>🔎</span><input type="search" data-ops-search="mass" value="' + esc(APP.ops.massQuery) + '" placeholder="Matériel ou cellule…" aria-label="Rechercher une masse"></label><div class="ops-select-grid">';
      h += '<label><span class="sr-only">Filtrer par famille</span><select data-ops-select="massFamily"><option value="all">Toutes familles</option>';
      var families = opsMassFamilies(data);
      for (var f = 0; f < families.length; f++) h += '<option value="' + esc(families[f]) + '"' + (APP.ops.massFamily === families[f] ? ' selected' : '') + '>' + esc(families[f]) + '</option>';
      h += '</select></label><label><span class="sr-only">Trier les masses</span><select data-ops-select="massSort"><option value="designation"' + (APP.ops.massSort === "designation" ? ' selected' : '') + '>Désignation A–Z</option><option value="mass-asc"' + (APP.ops.massSort === "mass-asc" ? ' selected' : '') + '>Masse croissante</option><option value="mass-desc"' + (APP.ops.massSort === "mass-desc" ? ' selected' : '') + '>Masse décroissante</option></select></label></div></div>';
      var masses = opsFilteredMasses(data);
      h += '<div class="ops-result-row"><span>' + masses.length + ' masse' + (masses.length > 1 ? 's' : '') + '</span>';
      if (APP.ops.massQuery || APP.ops.massFamily !== "all") h += '<button type="button" data-ops-reset-filters="mass">Effacer</button>';
      h += '</div><section class="card ops-mass-list"><ul>';
      for (var m = 0; m < masses.length; m++) {
        var mass = masses[m];
        h += '<li><span class="ops-list-ico">⚖️</span><div><b>' + esc(mass.designation) + '</b><small>' + esc(mass.family + " · CSV " + mass.source_cell + " · ligne " + mass.source_row) + '</small></div><strong>' + esc(opsFmt(mass.mass_kg)) + ' <small>kg</small></strong></li>';
      }
      h += '</ul>';
      if (!masses.length) h += '<p class="ops-empty">Aucune masse ne correspond aux filtres.</p>';
      h += '</section><button type="button" class="ops-quality-link" data-ops-go="ops-quality"><span>⚠</span><span><b>' + data.quality.excluded_complementary_source.conflicts.length + ' divergences avec le document complémentaire</b><small>Source non fusionnée, valeurs conservées séparément</small></span><span class="chev">›</span></button>';
    } else {
      h += '<div class="note warn">⚠ <b>' + data.stats.keys + ' occurrences de clés dans le v5, ' + data.stats.keys_with_mass + ' poids renseigné.</b><br>Le classeur donne leurs quantités, pas leurs masses. Le CSV ne contient aucune ligne de clé : « Non renseigné » est volontaire.</div><div class="ops-key-list">';
      for (var k = 0; k < data.keys.length; k++) {
        var key = data.keys[k], vehicle = opsVehicle(key.vehicle_id);
        h += '<article class="card ops-key"><div class="ops-key-head"><span class="ops-list-ico">🔑</span><div><h2>' + esc(key.designation) + '</h2><p>' + esc((vehicle ? vehicle.name : key.sheet) + " · " + key.section) + '</p></div><span class="ops-qty">× ' + esc(opsFmt(key.quantity)) + '</span></div><div class="ops-key-foot"><div><small>Poids unitaire</small><b>Non renseigné</b><span>Clé ' + esc(key.cell) + ' · quantité ' + esc(key.quantity_cell) + '</span></div><button type="button" class="link-btn" data-ops-item="' + esc(key.vehicle_id + "|" + key.designation) + '">Voir dans l’inventaire ›</button></div></article>';
      }
      h += '</div>';
    }
    return h;
  }
  function opsResetMassFilters() {
    APP.ops.massQuery = "";
    APP.ops.massFamily = "all";
    saveOpsUI();
    render();
  }
  function renderOpsQuality() {
    var data = opsData();
    if (!data) return '<div class="note warn">⚠ Réserves indisponibles.</div>';
    var quality = data.quality, complementary = quality.excluded_complementary_source;
    var h = opsSectionTitle("⚠", "POINTS À VÉRIFIER", "Les réserves restent visibles ; aucune valeur ni aucun libellé n’est corrigé silencieusement", "orange");
    for (var w = 0; w < quality.naming_warnings.length; w++) {
      var warning = quality.naming_warnings[w];
      h += '<section class="card ops-reserve"><h2>⚠ Correspondance VHR / TPHR</h2><p>' + esc(warning.text) + '</p><p class="src">Titre source ' + esc(warning.source_title_cell) + ' · photo ' + esc(warning.photo_cell) + '</p></section>';
    }
    h += '<section class="card ops-reserve"><h2>⚠ Quantités absentes</h2><p>' + quality.missing_quantities.length + ' lignes conservées avec « À vérifier ».</p>';
    for (var q = 0; q < quality.missing_quantities.length; q++) {
      var missing = quality.missing_quantities[q];
      h += '<button type="button" class="ops-reserve-item" data-ops-item="' + esc(missing.vehicle_id + "|" + missing.designation) + '"><span><b>' + esc(missing.designation) + '</b><small>' + esc(missing.sheet + " · " + missing.section) + '</small><small>Désignation ' + esc(missing.cell) + ' · quantité ' + esc(missing.quantity_cell) + ' vide</small></span><span>›</span></button>';
    }
    h += '</section><section class="card ops-reserve"><h2>⚠ Libellés de sections répétés</h2>';
    for (var a = 0; a < quality.ambiguous_sections.length; a++) {
      var repeated = quality.ambiguous_sections[a];
      h += '<p>Dans le VRCG, « <b>' + esc(repeated.designation) + '</b> » apparaît aux cellules <b>' + esc(repeated.occurrences.join(", ")) + '</b>. Cellule courante : ' + esc(repeated.cell) + '. Les intitulés sources sont conservés.</p>';
    }
    h += '</section><section class="card ops-reserve"><h2>🔑 Poids des clés non renseignés</h2><p>' + data.stats.keys + ' occurrences sont présentes dans le v5. Aucune source consultée ne donne leur poids ; aucune valeur n’a été extrapolée.</p><button type="button" class="link-btn" data-mass-tab="keys">Voir les clés ›</button></section>';
    h += '<section class="card ops-reserve"><h2>⚠ Source complémentaire non fusionnée</h2><p><b>« ' + esc(complementary.file) + ' »</b> contient ' + complementary.rows + ' couples désignation/poids. Il n’est pas intégré : ' + esc(complementary.reason) + '</p>';
    for (var c = 0; c < complementary.conflicts.length; c++) {
      var conflict = complementary.conflicts[c];
      h += '<div class="ops-conflict"><b>' + esc(conflict.csv_designation + " / " + conflict.doc_designation) + '</b><div><span>CSV · ligne ' + conflict.csv_row + '<strong>' + esc(opsFmt(conflict.csv_mass_kg)) + ' kg</strong></span><span>DOCX complémentaire<strong>' + esc(opsFmt(conflict.doc_mass_kg)) + ' kg</strong></span></div></div>';
    }
    h += '</section>';
    var photo = data.photo_selection;
    h += '<section class="card ops-reserve"><h2>📷 Photos des notices motopompes</h2><p>Décision du ' + esc(photo.decision_date) + ' : <b>' + photo.retained + ' visuels retenus provisoirement</b>, <b>n° ' + photo.excluded + ' exclu</b> (raccord d’eau). <b>' + photo.legends_to_confirm + ' légendes</b> restent à confirmer avant publication.</p></section>';
    h += '<section class="card ops-reserve"><h2>🔎 Sources et règle de lecture</h2><p><b>Inventaire :</b> ' + esc(data.meta.inventory_source.file) + ' · onglets ' + esc(data.meta.inventory_source.sheets.join(", ")) + ' · O1 = ' + esc(data.meta.inventory_source.version) + '.</p><p><b>Masses :</b> ' + esc(data.meta.mass_source.file) + ' · ' + esc(data.meta.mass_source.modification) + ' · ' + data.meta.mass_source.record_count + ' valeurs en kg.</p><p><b>Retour :</b> ' + esc(data.meta.return_source.file) + ' · ' + data.meta.return_source.paragraphs + ' paragraphes.</p><p>' + esc(quality.section_rule) + '</p><p><b>Totaux opérationnels calculés : ' + data.stats.operational_totals_calculated + '.</b></p></section>';
    return h;
  }
  function renderOps() {
    var body = "";
    if (APP.tab === "ops-return") body = renderOpsReturn();
    else if (APP.tab === "ops-inventory") body = renderOpsInventory();
    else if (APP.tab === "ops-masses") body = renderOpsMasses();
    else if (APP.tab === "ops-quality") body = renderOpsQuality();
    else body = '<div class="note warn">⚠ Vue opérations inconnue.</div>';
    return renderOpsNav(APP.tab) + body;
  }
  function opsZoom(vehicleId) {
    var vehicle = opsVehicle(vehicleId), images = opsImages(), image = images[vehicleId];
    if (!vehicle || !image) return;
    openZoom('<img src="' + image.data_uri + '" alt="' + esc(vehicle.name + " — photo du classeur v5") + '">');
  }

  // ------------------------------------------------------------------
  // NAVIGATION — barre d'onglets fixe en bas (pouce)
  // ------------------------------------------------------------------
  function tabsDef() {
    return [
      { id: "accueil", ico: "🎓", lab: "Accueil" },
      { id: "intervention", ico: "🚨", lab: "Inter" },
      { id: D.modules[0].id, ico: D.modules[0].emoji, lab: "Équipier" },
      { id: D.modules[1].id, ico: D.modules[1].emoji, lab: "Chef" },
      { id: D.reflexe.id, ico: D.reflexe.emoji, lab: "Réflexe" },
      { id: D.grue.id, ico: D.grue.emoji, lab: "Grue" },
      { id: "motopompes", ico: "🚒", lab: "Pompes" }
    ];
  }

  // v13 : remet le scroll en haut lors d'un changement d'onglet ou de pompe.
  // Jamais appelé dans toggleCheck : cocher une étape ne doit pas faire remonter la page.
  function scrollTop() {
    try {
      if (typeof window !== "undefined" && window && typeof window.scrollTo === "function") {
        window.scrollTo(0, 0);
      }
    } catch (e) {}
  }

  function setTab(id) {
    APP.tab = id;
    APP.ui.last = id;
    saveUI();
    render();
    scrollTop();
  }

  function render() {
    var root = (typeof document !== "undefined" && document) ? document.getElementById("app") : null;
    if (!root) return;
    var tabs = tabsDef();
    var bar = '<nav class="tabbar" aria-label="Navigation principale">';
    var inOps = APP.tab.indexOf("ops-") === 0;
    for (var i = 0; i < tabs.length; i++) {
      var tabActive = APP.tab === tabs[i].id || (inOps && tabs[i].id === "intervention");
      bar += '<button type="button" class="tab' + (tabActive ? ' active' : '') + '" data-tab="' + tabs[i].id + '"' + (tabActive ? ' aria-current="page"' : '') + ' data-tone="' + quickTone(tabs[i].id) + '"><span class="tab-ico" aria-hidden="true">' + tabs[i].ico + '</span><span class="tab-lab">' + tabs[i].lab + '</span></button>';
    }
    bar += '</nav>';
    var body = "";
    if (APP.tab === "accueil") body = renderAccueil();
    else if (APP.tab === "intervention") body = renderIntervention();
    else if (inOps) body = renderOps();
    else if (APP.tab === D.reflexe.id) body = renderPhases(D.reflexe);
    else if (APP.tab === D.grue.id) body = renderPhases(D.grue);
    else if (APP.tab === "motopompes") body = renderMotopompes();
    else {
      var mod = null;
      for (var m = 0; m < D.modules.length; m++) if (D.modules[m].id === APP.tab) mod = D.modules[m];
      if (mod) body = renderModule(mod);
    }
    var html = '<header class="topbar"><div class="topbar-txt"><h1 class="title"><span class="thelo">🚁</span> DIH — Formation &amp; Inter</h1>';
    html += '<p class="subtitle">Détachement d\'Intervention Héliporté — BMPM / SOS HELI</p></div>';
    html += '<button type="button" class="themebtn" data-theme-toggle="1" aria-label="Basculer thème clair/sombre">' + (APP.theme === "dark" ? "☀️" : "🌙") + '</button></header>';
    html += '<main class="page">' + body + '</main>';
    html += bar;
    root.innerHTML = html;
    bindEvents(root);
    wireZoomDrawings();
  }

  // ===== ZOOM DESSSINS (v7) =====
  var ZOOM = { open: false, svg: "", scale: 1, tx: 0, ty: 0 };
  function zoomState() { return { open: ZOOM.open, scale: ZOOM.scale, tx: ZOOM.tx, ty: ZOOM.ty }; }
  function applyZoomTransform() {
    var inner = (typeof document !== "undefined" && document && document.getElementById) ? document.getElementById("zoominner") : null;
    if (inner && inner.style) inner.style.transform = "translate(" + ZOOM.tx + "px," + ZOOM.ty + "px) scale(" + ZOOM.scale + ")";
  }
  function renderZoom() {
    var host = (typeof document !== "undefined" && document && document.getElementById) ? document.getElementById("zoombox") : null;
    if (!ZOOM.open) { if (host && host.parentNode) host.parentNode.removeChild(host); return; }
    if (!host && document.createElement && document.body && document.body.appendChild) {
      host = document.createElement("div");
      host.id = "zoombox";
      document.body.appendChild(host);
    }
    if (!host) return;
    host.className = "zoombox";
    host.innerHTML = ""
      + '<div class="zoombar">'
      + '<span class="zoomlab">🔍 Pincer ou boutons ± pour agrandir</span>'
      + '<button type="button" class="zbtn" data-zb="minus">−</button>'
      + '<button type="button" class="zbtn" data-zb="reset">↺</button>'
      + '<button type="button" class="zbtn" data-zb="plus">＋</button>'
      + '<button type="button" class="zbtn zclose" data-zb="close">✕</button>'
      + '</div>'
      + '<div class="zoomstage" id="zoomstage"><div class="zoominner" id="zoominner">' + ZOOM.svg + '</div></div>';
    wireZoomBtns(host);
    setupPinch(host);
  }
  function wireZoomBtns(host) {
    if (!host.querySelectorAll) return;
    var btns = host.querySelectorAll("[data-zb]");
    for (var i = 0; i < btns.length; i++) (function (b) {
      if (b.addEventListener) b.addEventListener("click", function () { zoomAction(b.getAttribute("data-zb")); });
    })(btns[i]);
  }
  function setupPinch(host) {
    var stage = host.querySelector ? host.querySelector(".zoomstage") : null;
    if (!stage || !stage.addEventListener) return;
    var pts = {}, lastDist = 0, moved = false, downAt = 0;
    stage.addEventListener("pointerdown", function (e) {
      var fresh = true;
      for (var k in pts) fresh = false;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      lastDist = 0;
      if (fresh) { moved = false; downAt = Date.now(); }
    });
    stage.addEventListener("pointermove", function (e) {
      var p = pts[e.pointerId];
      if (!p) return;
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      var others = 0;
      for (var k in pts) if (k != e.pointerId) others++;
      if (others >= 1) {
        var q = null;
        for (var k2 in pts) if (k2 != e.pointerId) q = pts[k2];
        var dist = Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y));
        if (lastDist && dist) {
          ZOOM.scale = Math.max(1, Math.min(6, ZOOM.scale * (dist / lastDist)));
          applyZoomTransform();
        }
        lastDist = dist;
        moved = true;
      } else {
        if (ZOOM.scale > 1) { ZOOM.tx += dx; ZOOM.ty += dy; applyZoomTransform(); }
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      }
    });
    function lift(e) {
      delete pts[e.pointerId];
      lastDist = 0;
    }
    stage.addEventListener("pointerup", function (e) {
      var wasFresh = moved === false && (Date.now() - downAt) < 400;
      lift(e);
      var left = 0;
      for (var k in pts) left++;
      if (wasFresh && left === 0) zoomAction("close");
    });
    stage.addEventListener("pointercancel", lift);
  }
  function zoomAction(a) {
    if (a === "plus") ZOOM.scale = Math.min(6, ZOOM.scale + 0.25);
    else if (a === "minus") ZOOM.scale = Math.max(1, ZOOM.scale - 0.25);
    else if (a === "reset") { ZOOM.scale = 1; ZOOM.tx = 0; ZOOM.ty = 0; }
    else if (a === "close") { ZOOM.open = false; renderZoom(); return; }
    applyZoomTransform();
  }
  function openZoom(svgHtml) {
    ZOOM.open = true; ZOOM.svg = svgHtml || ""; ZOOM.scale = 1; ZOOM.tx = 0; ZOOM.ty = 0;
    renderZoom();
  }
  function closeZoom() { ZOOM.open = false; renderZoom(); }
  function wireZoomDrawings() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    var drs = document.querySelectorAll(".drawing");
    for (var i = 0; i < drs.length; i++) (function (d) {
      if (d.addEventListener && !d.getAttribute("data-zoom-ok")) {
        try { d.setAttribute("data-zoom-ok", "1"); } catch (e) {}
        var activate = function () {
          var svgEl = d.querySelector ? d.querySelector("svg") : null;
          openZoom(svgEl && svgEl.outerHTML ? svgEl.outerHTML : d.innerHTML);
        };
        d.addEventListener("click", activate);
        // v13 : les schémas/photos sont focusables (tabindex="0"), activation au clavier.
        d.addEventListener("keydown", function (ev) {
          var k = ev && ev.key;
          if (k === "Enter" || k === " " || k === "Spacebar") {
            if (ev.preventDefault) ev.preventDefault();
            activate();
          }
        });
      }
    })(drs[i]);
  }

  function bindEvents(root) {
    if (!root.querySelectorAll) return;
    bind(root, "[data-theme-toggle]", function (el) { return function () { toggleTheme(); }; });
    bind(root, "[data-tab]", function (el) { return function () { setTab(el.getAttribute("data-tab")); }; });
    bind(root, "[data-check]", function (el) {
      var parts = el.getAttribute("data-check").split("|");
      return function () { toggleCheck(parts[0], parseInt(parts[1], 10), parseInt(parts[2], 10)); };
    });
    bind(root, "[data-reset]", function (el) {
      var parts = el.getAttribute("data-reset").split("|");
      return function () { resetChecks(parts[0], parseInt(parts[1], 10)); };
    });
    bind(root, "[data-resetquiz]", function (el) { return function () { resetQuiz(el.getAttribute("data-resetquiz")); }; });
    bind(root, "[data-quiz]", function (el) {
      var parts = el.getAttribute("data-quiz").split("|");
      return function () { pick(parts[0], parseInt(parts[1], 10), parseInt(parts[2], 10)); };
    });
    bind(root, "[data-pump]", function (el) { return function () { setPump(el.getAttribute("data-pump")); }; });
    bind(root, "[data-acc]", function (el) {
      var parts = el.getAttribute("data-acc").split("|");
      return function () { toggleAcc(parts[0], parseInt(parts[1], 10)); };
    });
    bind(root, "[data-allop]", function (el) {
      var parts = el.getAttribute("data-allop").split("|");
      var count = accordionCount(parts[0]);
      return function () { setAllAcc(parts[0], parts[1] === "open", count); };
    });
    bind(root, "[data-ops-go]", function (el) {
      return function () { opsNavigate(el.getAttribute("data-ops-go")); };
    });
    bind(root, "[data-return-item]", function (el) {
      return function () { toggleReturnItem(el.getAttribute("data-return-item")); };
    });
    bind(root, "[data-return-reset]", function () { return function () { resetReturn(); }; });
    bind(root, "[data-ops-vehicle]", function (el) {
      return function () { opsSetVehicle(el.getAttribute("data-ops-vehicle")); };
    });
    bind(root, "[data-ops-section]", function (el) {
      return function () { opsToggleSection(el.getAttribute("data-ops-section")); };
    });
    bind(root, "[data-ops-zoom]", function (el) {
      return function () { opsZoom(el.getAttribute("data-ops-zoom")); };
    });
    bind(root, "[data-ops-item]", function (el) {
      return function () {
        var value = el.getAttribute("data-ops-item"), pos = value.indexOf("|");
        opsGoInventory(value.slice(0, pos), value.slice(pos + 1));
      };
    });
    bind(root, "[data-mass-tab]", function (el) {
      return function () { opsGoMasses(el.getAttribute("data-mass-tab")); };
    });
    bind(root, "[data-ops-reset-filters]", function (el) {
      return function () {
        if (el.getAttribute("data-ops-reset-filters") === "mass") opsResetMassFilters();
        else opsResetInventoryFilters();
      };
    });
    bindValue(root, "input", "[data-ops-search]", function (el) {
      var kind = el.getAttribute("data-ops-search");
      if (kind === "mass") APP.ops.massQuery = el.value;
      else APP.ops.inventoryQuery = el.value;
      saveOpsUI();
      render();
      restoreOpsSearchFocus(kind);
    });
    bindValue(root, "change", "[data-ops-select]", function (el) {
      var kind = el.getAttribute("data-ops-select");
      if (kind === "inventorySection") APP.ops.inventorySection = el.value;
      else if (kind === "massFamily") APP.ops.massFamily = el.value;
      else if (kind === "massSort") APP.ops.massSort = el.value;
      saveOpsUI();
      render();
    });
  }
  function opsNavigate(route) {
    if (route === "accueil" || route === "intervention") { setTab(route); return; }
    if (route === "ops-inventory") { opsGoInventory(APP.ops.vehicle, APP.ops.inventoryQuery); return; }
    if (route === "ops-masses" || route === "ops-return" || route === "ops-quality") { setTab(route); return; }
  }
  function restoreOpsSearchFocus(kind) {
    if (typeof document === "undefined" || !document.querySelector) return;
    var input = document.querySelector('[data-ops-search="' + kind + '"]');
    if (input && input.focus) {
      input.focus();
      var end = input.value.length;
      if (input.setSelectionRange) input.setSelectionRange(end, end);
    }
  }
  function bindValue(root, eventName, sel, handler) {
    var els = root.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) (function (el) {
      if (el.addEventListener) el.addEventListener(eventName, function () { handler(el); });
    })(els[i]);
  }
  function bind(root, sel, makeFn) {
    var els = root.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        if (el.addEventListener) el.addEventListener("click", makeFn(el));
      })(els[i]);
    }
  }
  function accordionCount(tk) {
    for (var m = 0; m < D.modules.length; m++) if (D.modules[m].id === tk) return D.modules[m].sections.length + 1;
    var docs = [D.reflexe, D.grue];
    for (var d = 0; d < docs.length; d++) {
      if (docs[d].id === tk) {
        // v13 : le bloc photos (NOTICE_PHOTOS) est un accordéon à part entière.
        var photos = (D.NOTICE_PHOTOS && D.NOTICE_PHOTOS[docs[d].id]) ? 1 : 0;
        return docs[d].phases.length + (docs[d].obs ? 1 : 0) + (docs[d].quiz ? 1 : 0) + photos;
      }
    }
    for (var p = 0; p < D.motopompes.length; p++) {
      if (tk === "mp-" + D.motopompes[p].id) return pumpAccordionIndexes(D.motopompes[p]).count;
    }
    return 8;
  }

  function updateBadge() {
    var el = (typeof document !== "undefined" && document) ? document.getElementById("badge") : null;
    if (el) el.textContent = "💾 Hors ligne · " + (APP.version || FB_VERSION);
  }

  function fetchVersion() {
    if (typeof fetch !== "function") { APP.version = FB_VERSION; updateBadge(); return; }
    fetch("version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      APP.version = (j && j.version) || FB_VERSION;
      updateBadge();
    }).catch(function () { APP.version = APP.version || FB_VERSION; updateBadge(); });
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    applyTheme();
    if (APP.ui.last) {
      var valid = false;
      var tabs = tabsDef();
      for (var i = 0; i < tabs.length; i++) if (tabs[i].id === APP.ui.last) valid = true;
      var opsRoutes = ["ops-return", "ops-inventory", "ops-masses", "ops-quality"];
      for (var r = 0; r < opsRoutes.length; r++) if (opsRoutes[r] === APP.ui.last) valid = true;
      if (valid) APP.tab = APP.ui.last;
    }
    render();
    fetchVersion();
    if (typeof navigator !== "undefined" && navigator && typeof navigator.serviceWorker === "object") {
      try { navigator.serviceWorker.register("sw.js"); } catch (e) {}
    }
  }

  if (typeof document !== "undefined" && document && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", boot);
    if (typeof document.readyState === "string" && document.readyState === "complete") boot();
  }

  if (typeof window !== "undefined" && window) {
    window.__DIH_APP = { APP: APP, boot: boot, render: render, setTab: setTab, setPump: setPump, toggleCheck: toggleCheck, resetChecks: resetChecks, pick: pick, quizScore: quizScore, resetQuiz: resetQuiz, toggleAcc: toggleAcc, setAllAcc: setAllAcc, openZoom: openZoom, closeZoom: closeZoom, zoomAction: zoomAction, zoomState: zoomState, toggleTheme: toggleTheme, applyTheme: applyTheme,
      opsNavigate: opsNavigate, toggleReturnItem: toggleReturnItem, resetReturn: resetReturn, opsReturnDone: opsReturnDone, opsGoInventory: opsGoInventory, opsSetVehicle: opsSetVehicle, opsToggleSection: opsToggleSection, opsResetInventoryFilters: opsResetInventoryFilters, opsGoMasses: opsGoMasses, opsResetMassFilters: opsResetMassFilters, opsFilteredMasses: opsFilteredMasses, opsFilteredSections: opsFilteredSections, renderOps: renderOps, renderOpsHomeCards: renderOpsHomeCards, pumpAccordionIndexes: pumpAccordionIndexes };
  }
})();
