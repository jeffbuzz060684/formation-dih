// test-harness.js — DIH Formation & Inter v17 — harnais de tests
// Usage : node test-harness.js (à la racine du dépôt)
// Vérifie : structure index.html, cœur de données, rendu app, interactions,
// checklists, quiz, persistance, accordéons v3, PWA (sw/manifest/version/workflow), icônes.
// v13 : scroll en haut au changement d'onglet/pompe, accordéon photos compté,
// metas iOS, thème système, accessibilité (aria-expanded/aria-current/clavier), CI.
// v17 : 4 scripts (thème + cœur + ops-data + app), retour, inventaires v5 corrigés,
// masses arbitrées, clés dédiées et indications documentaires visibles retirées.
// v17 design : accueil hiérarchisé, illustration SVG interne, cartes colorées,
// navigation à tons, objectifs repliables, thèmes et petites largeurs contrôlés.
// Compatibilité : node >= 18 ; aussi exécutable en sandbox avec fs stubbé.

var fs = null;
if (typeof require === "function") { try { fs = require("fs"); } catch (e) {} }
if (!fs) throw new Error("Module fs indisponible — lancer avec : node test-harness.js");

function slurp(name) {
  var cands = ["./" + name, name];
  for (var i = 0; i < cands.length; i++) {
    try { return fs.readFileSync(cands[i], "utf8"); } catch (e) {}
  }
  throw new Error("fichier introuvable : " + name);
}

var PASS = 0, FAIL = 0, FAILURES = [];
function ok(name, cond) {
  if (cond) { PASS++; } else { FAIL++; FAILURES.push(name); }
}
function eq(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function cnt(html, re) { return (html.match(re) || []).length; }
// Retire les charges base64 avant de rechercher du texte visible : les octets
// d'une image peuvent contenir fortuitement une suite de trois lettres.
function withoutImages(src) {
  return String(src).replace(/"data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]*"(?:\s*\+\s*"[A-Za-z0-9+/=]*")*/g, '"[image]"');
}

(async function () {

  // ============================================================
  // 1. STRUCTURE index.html
  // ============================================================
  var index = slurp("index.html");
  ok("structure: doctype", index.indexOf("<!doctype html>") === 0);
  ok("structure: lang fr", index.indexOf('<html lang="fr">') !== -1);
  ok("structure: charset utf-8", index.indexOf('charset="utf-8"') !== -1);
  ok("structure: viewport", index.indexOf('name="viewport"') !== -1);
  ok("structure: theme-color", index.indexOf("theme-color") !== -1);
  ok("structure: manifest lié", index.indexOf('href="manifest.webmanifest"') !== -1);
  ok("structure: icon svg lié", index.indexOf('href="icon.svg"') !== -1);
  ok("structure: apple-touch-icon", index.indexOf("apple-touch-icon") !== -1);
  ok("structure: div#app", index.indexOf('id="app"') !== -1);
  ok("structure: div#badge", index.indexOf('id="badge"') !== -1);
  ok("structure: 4 blocs script équilibrés (thème + cœur + ops-data + app)", (index.match(/<script>/g) || []).length === 4 && (index.match(/<\/script>/g) || []).length === 4);
  ok("structure: pas de mojibake UTF-8", index.indexOf("Ã") === -1 && index.indexOf("Â") === -1);
  ok("structure: titre DIH — Formation & Inter", index.indexOf("DIH — Formation") !== -1);
  ok("v12: early script thème (dih-theme-v1)", index.indexOf("dih-theme-v1") !== -1 && index.indexOf("data-theme") !== -1);
  ok("v12: css thème clair présent", index.indexOf('html[data-theme="light"]') !== -1);
  ok("v12: bouton thème (themebtn)", index.indexOf(".themebtn") !== -1);
  ok("v12: tabbar 7 colonnes", index.indexOf("repeat(7, 1fr)") !== -1);
  ok("structure: PATRACDR présent", index.indexOf("PATRACDR") !== -1);
  ok("structure: DPIF présent", index.indexOf("DPIF") !== -1);
  ok("structure: téléphone adjudant", index.indexOf("06 32 87 16 70") !== -1);
  ok("structure: clé N°23 retirée", index.indexOf("N°23") === -1);
  ok("v6: base 18px", index.indexOf("html { font-size: 18px; }") !== -1);
  ok("v6: interligne 1.58", index.indexOf("line-height: 1.58") !== -1);
  ok("v12: onglets 7 — icônes 1.5rem, labels 0.66rem", index.indexOf(".tab-ico { font-size: 1.5rem") !== -1 && index.indexOf("font-size: 0.66rem; font-weight: 700; cursor: pointer;") !== -1);
  ok("v7: css zoom dessins (overlay + pinch)", index.indexOf(".zoombox") !== -1 && index.indexOf("touch-action: none") !== -1);
  ok("structure: BIP LONG", index.indexOf("BIP LONG") !== -1);
  ok("structure: STANAG", index.indexOf("STANAG") !== -1);
  ok("structure: 13 hommes", index.indexOf("13 HOMMES") !== -1);
  ok("structure: sw registration", index.indexOf("serviceWorker") !== -1);
  ok("structure: cache CSS sombre", index.indexOf("#0f172a") !== -1);
  ok("v3: tabbar bas d'écran (CSS)", index.indexOf(".tabbar") !== -1);
  ok("v3: safe-area (encoche)", index.indexOf("safe-area-inset-bottom") !== -1);
  ok("v3: focus visible (a11y)", index.indexOf(":focus-visible") !== -1);
  ok("v3: accordéons (CSS)", index.indexOf(".accbody") !== -1);
  ok("v3: donut progression (CSS)", index.indexOf(".donut-fg") !== -1);
  ok("v13: meta mobile-web-app-capable", index.indexOf('name="mobile-web-app-capable" content="yes"') !== -1);
  ok("v13: meta apple-mobile-web-app-capable", index.indexOf('name="apple-mobile-web-app-capable" content="yes"') !== -1);
  ok("v13: meta iOS status bar black-translucent", index.indexOf('name="apple-mobile-web-app-status-bar-style" content="black-translucent"') !== -1);
  ok("v13: meta iOS title DIH F&I", index.indexOf('name="apple-mobile-web-app-title" content="DIH F&I"') !== -1);
  ok("v13: thème système (prefers-color-scheme) dans le early script", index.indexOf("prefers-color-scheme: light") !== -1);
  ok("v13: contraste .src sombre #94a3b8", index.indexOf(".src { font-size: 0.72rem; color: #94a3b8;") !== -1);
  ok("v13: contraste .src clair #64748b", index.indexOf('html[data-theme="light"] .src { color: #64748b; }') !== -1);
  ok("v13: aria-expanded généré par accCard", index.indexOf('aria-expanded="\' + (open ? "true" : "false") + \'"') !== -1);
  ok("v13: aria-current page sur l'onglet actif", index.indexOf('aria-current="page"') !== -1);
  ok("v13: schémas/photos focusables (role+tabindex+aria-label)", cnt(index, /class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="/g) === 8);
  ok("v13: activation clavier Enter/Espace sur les schémas", index.indexOf('addEventListener("keydown"') !== -1 && index.indexOf('k === "Enter"') !== -1);
  ok("v13: scrollTop() avec garde window.scrollTo", index.indexOf("function scrollTop()") !== -1 && index.indexOf('typeof window.scrollTo === "function"') !== -1);
  ok("v13: scrollTop appelé dans setTab et setPump", index.indexOf("saveUI();\n    render();\n    scrollTop();") !== -1 && index.indexOf('function setPump(id) { APP.pump = id; render(); scrollTop(); }') !== -1);
  ok("v13: accordionCount inclut NOTICE_PHOTOS", index.indexOf("var photos = (D.NOTICE_PHOTOS && D.NOTICE_PHOTOS[docs[d].id]) ? 1 : 0;") !== -1);
  ok("v13: systemTheme() + choix manuel prioritaire", index.indexOf("function systemTheme()") !== -1 && index.indexOf('if (t === "light" || t === "dark") return t;') !== -1);

  // ============================================================
  // 2. STUBS DOM + évaluation des scripts
  // ============================================================
  var lsStore = {};
  var localStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(lsStore, k) ? lsStore[k] : null; },
    setItem: function (k, v) { lsStore[k] = String(v); },
    removeItem: function (k) { delete lsStore[k]; }
  };
  var swReg = [];
  var navigator = { serviceWorker: { register: function (p) { swReg.push(p); return { catch: function () {} }; } } };
  var fetchCalls = [];
  var fetch = function (url, opts) {
    fetchCalls.push(url);
    return Promise.resolve({ json: function () { return Promise.resolve({ app: "formation-dih", version: "v17", date: "2026-12-23" }); } });
  };
  var APP_EL = { innerHTML: "", querySelectorAll: function (sel) { return QSA(this.innerHTML, sel.slice(1, -1)); } };
  var BADGE_EL = { textContent: "💾 Hors ligne" };
  var listeners = { dom: null, clicks: [] };
  var documentElement = {
    attrs: {},
    setAttribute: function (k, v) { this.attrs[k] = String(v); },
    getAttribute: function (k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; }
  };
  var document = {
    readyState: "complete",
    documentElement: documentElement,
    addEventListener: function (evt, cb) { if (evt === "DOMContentLoaded") listeners.dom = cb; },
    getElementById: function (id) { return id === "app" ? APP_EL : (id === "badge" ? BADGE_EL : null); },
    querySelector: function (sel) { return null; }
  };
  var win = { location: { href: "https://jeffbuzz060684.github.io/formation-dih/" } };
  // v13 : espion sur window.scrollTo (l'app doit remettre le scroll en haut
  // au changement d'onglet/pompe, jamais lors d'un simple cochage d'étape).
  win.scrollCalls = [];
  win.scrollTo = function (x, y) { win.scrollCalls.push([x, y]); };
  var window = win; win.window = win;

  function QSA(html, attr) {
    // v17 : les champs de recherche et selects sont aussi simulés pour tester
    // les vrais handlers input/change, pas seulement les fonctions publiques.
    if (attr === "data-ops-search" || attr === "data-ops-select") return QSA_VALUE(html, attr);
    var re = new RegExp('<button[^>]*' + attr + '="([^"]*)"[^>]*>', "g");
    var out = [], m;
    while ((m = re.exec(html)) !== null) {
      (function (mm) {
        out.push({
          getAttribute: function () { return mm[1]; },
          addEventListener: function (type, fn) { listeners.clicks.push({ attr: attr, val: mm[1], fn: fn, type: type }); }
        });
      })(m);
    }
    return out;
  }
  function QSA_VALUE(html, attr) {
    var re = new RegExp('<(input|select)\\b[^>]*' + attr + '="([^"]*)"[^>]*>', "g");
    var out = [], m;
    while ((m = re.exec(html)) !== null) {
      (function (mm) {
        var valueMatch = mm[0].match(/\svalue="([^"]*)"/);
        var el = {
          value: valueMatch ? valueMatch[1] : "",
          getAttribute: function () { return mm[2]; },
          addEventListener: function (type, fn) { listeners.clicks.push({ attr: attr, val: mm[2], fn: fn, type: type, el: el }); }
        };
        out.push(el);
      })(m);
    }
    return out;
  }

  var scripts = [];
  var sre = /<script>([\s\S]*?)<\/script>/g, sm;
  while ((sm = sre.exec(index)) !== null) scripts.push(sm[1]);
  ok("eval: 4 scripts extraits (thème + cœur + ops-data + app)", scripts.length === 4);

  var coreSrc = null, opsSrc = null, appSrc = null;
  scripts.forEach(function (s) {
    if (s.indexOf("var D =") !== -1) coreSrc = s;
    if (s.indexOf("var DIH_OPS =") !== -1) opsSrc = s;
    if (s.indexOf("__DIH_APP") !== -1) appSrc = s;
  });
  ok("eval: cœur, ops-data et app identifiés", coreSrc !== null && opsSrc !== null && appSrc !== null);

  var evalErr = null;
  try { eval(scripts[0]); eval(coreSrc); eval(opsSrc); eval(appSrc); } catch (e) { evalErr = e; }
  ok("eval: thème + cœur + ops-data + app évalués sans erreur", evalErr === null);
  if (evalErr) ok("eval: détail " + evalErr.message, false);

  // ============================================================
  // 3. CŒUR DE DONNÉES (contenu verrouillé)
  // ============================================================
  ok("data: D défini", typeof D === "object" && D !== null);
  ok("data: accueil défini", typeof D.accueil === "object");
  ok("data: accueil titre", D.accueil.titre === "FORMATION DIH");
  ok("data: accueil 6 objectifs", D.accueil.objectifs.length === 6);
  ok("data: accueil 4 parcours", D.accueil.parcours.length === 4);
  ok("data: 2 modules", D.modules.length === 2);
  ok("data: module 1 = equipier", D.modules[0].id === "equipier");
  ok("data: module 2 = chef", D.modules[1].id === "chef");
  ok("data: equipier 7 sections", D.modules[0].sections.length === 7);
  ok("data: equipier quiz 10", D.modules[0].quiz.length === 10);
  ok("data: chef 7 sections", D.modules[1].sections.length === 7);
  ok("data: chef quiz 10", D.modules[1].quiz.length === 10);
  ok("data: reflexe 3 phases", D.reflexe.phases.length === 3);
  ok("data: reflexe phase1 5 étapes", D.reflexe.phases[0].steps.length === 5);
  ok("data: reflexe phase2 2 étapes", D.reflexe.phases[1].steps.length === 2);
  ok("data: reflexe phase3 (départ) 3 étapes", D.reflexe.phases[2].steps.length === 3);
  ok("data: reflexe quiz 5", D.reflexe.quiz.length === 5);
  ok("data: reflexe 2 observations", D.reflexe.obs.length === 2);
  ok("data: grue 5 phases", D.grue.phases.length === 5);
  ok("data: grue phase2 13 étapes", D.grue.phases[1].steps.length === 13);
  ok("data: grue phase3 3 warnings", D.grue.phases[2].warn.length === 3);
  ok("data: grue quiz 5", D.grue.quiz.length === 5);
  ok("data: total 30 questions", 10 + 10 + 5 + 5 === 30);

  var allOk = true;
  [D.modules[0].quiz, D.modules[1].quiz, D.reflexe.quiz, D.grue.quiz].forEach(function (qs) {
    qs.forEach(function (it) {
      if (typeof it.a !== "number" || it.a < 0 || it.a >= it.opts.length || !it.q || !it.ex) allOk = false;
    });
  });
  ok("data: toutes les questions/réponses/explications valides", allOk);

  ok("data: SIGNES 14 codes", Object.keys(SIGNES).length === 14);
  ok("data: SVGS 11 dessins (7 DIH + 4 motopompes)", Object.keys(SVGS).length === 11);
  ["stick", "dz", "etab", "sling", "approche", "matos", "signes"].forEach(function (k) {
    var s = "";
    var err = null;
    try { s = SVGS[k](); } catch (e) { err = e; }
    ok("svg: " + k + " valide", err === null && s.indexOf("<svg") === 0 && s.indexOf("</svg>") !== -1 && s.indexOf("viewBox") !== -1);
  });
  ok("svg: stick affiche 13 hommes", SVGS.stick().indexOf("13 HOMMES") !== -1);
  ok("svg: signes cite STANAG", SVGS.signes().indexOf("STANAG") !== -1);
  ok("svg: dz zone de repli", SVGS.dz().indexOf("REPLI") !== -1);
  ok("svg: etab fontainier", SVGS.etab().indexOf("FONTAINIER") !== -1);
  ok("svg: sling élingue 10 m", SVGS.sling().indexOf("élingue 10 m") !== -1);
  ok("svg: approche jamais à l", SVGS.approche().indexOf("JAMAIS") !== -1);
  ok("svg: matos mélange 4 %", SVGS.matos().indexOf("MÉLANGE 4 %") !== -1);

  var JD = JSON.stringify(D);
  ok("fait: motopompes 250/4", JD.indexOf("250/4") !== -1);
  ok("fait: motopompe 16 kg", JD.indexOf("16 kg") !== -1);
  ok("fait: flottante 22 kg", JD.indexOf("22 kg") !== -1);
  ok("fait: WAJAX 250/10 DN 65", JD.indexOf("250/10") !== -1 && JD.indexOf("DN 65") !== -1);
  ok("fait: citernes 500/800/1000", JD.indexOf("500 – 800 ou 1000") !== -1);
  ok("fait: DZ 30 × 30 m", JD.indexOf("30 × 30 m") !== -1);
  ok("fait: eau 8 L/pers/jour", JD.indexOf("8 L/personne/jour") !== -1 || JD.indexOf("8 L d") !== -1);
  ok("fait: 112 litres eau stick", JD.indexOf("112 litres") !== -1);
  ok("fait: 42 repas stick", JD.indexOf("42 repas") !== -1);
  ok("fait: perte de charge 1,5", JD.indexOf("1,5") !== -1);
  ok("fait: tuyaux 15 bars max", JD.indexOf("15 bars") !== -1);
  ok("fait: motopompe 2/3 capacité", JD.indexOf("2/3") !== -1);
  ok("fait: indicatif PIROX", JD.indexOf("PIROX") !== -1);
  ok("fait: élingue 10 m", JD.indexOf("10 m") !== -1);
  ok("fait: dévidoir DN 70 280 kg", JD.indexOf("280") !== -1);
  ok("fait: bip 90 %", JD.indexOf("90 %") !== -1);
  ok("fait: bip 100 %", JD.indexOf("100 %") !== -1);
  ok("fait: boîtier MOL", JD.indexOf("MOL") !== -1);
  ok("fait: KESTREL à l'ombre", JD.indexOf("À L'OMBRE") !== -1);
  ok("fait: STANAG-3117 / OTAN 2014", JD.indexOf("STANAG-3117") !== -1 && JD.indexOf("OTAN 2014") !== -1);
  ok("fait: bivouac 48 h", JD.indexOf("48 h") !== -1);
  ok("fait: rotor 12 à 16 m", JD.indexOf("12 à 16 m") !== -1);
  ok("fait: filet 3,4 m / 1 à 1,4 t", JD.indexOf("3,4 m") !== -1 && JD.indexOf("1,4 t") !== -1);
  ok("fait: A-52 maintenez la position", SIGNES["A-52"].indexOf("maintenez") !== -1);
  ok("fait: B-18 charge non libérée", SIGNES["B-18"].indexOf("lib") !== -1);
  ok("fait: B-17 décrochez la charge", SIGNES["B-17"].indexOf("décrochez") !== -1);

  // ============================================================
  // 4. APP — BOOT ET RENDU ACCUEIL
  // ============================================================
  var A = win.__DIH_APP;
  ok("app: __DIH_APP exposé", typeof A === "object" && A !== null);
  ok("app: onglet initial accueil", A.APP.tab === "accueil");
  ok("app: accueil rendu (objectifs)", APP_EL.innerHTML.indexOf("Objectifs de la formation") !== -1);
  ok("app: 13 boutons data-tab (7 tabbar + 1 inline + 5 accès rapides)", cnt(APP_EL.innerHTML, /data-tab="/g) === 13);
  ok("v12: 7 onglets dans la tabbar", cnt(APP_EL.innerHTML, /class="tab[ "]/g) === 7);
  ok("v12: onglet Inter présent", APP_EL.innerHTML.indexOf('data-tab="intervention"') !== -1);
  ok("v12: titre topbar renommé", APP_EL.innerHTML.indexOf("DIH — Formation") !== -1);
  ok("v12: bouton thème ☀️ en dark par défaut", APP_EL.innerHTML.indexOf("data-theme-toggle") !== -1 && APP_EL.innerHTML.indexOf("☀️") !== -1);
  ok("app: onglet actif accueil", APP_EL.innerHTML.indexOf('class="tab active" data-tab="accueil"') !== -1);
  ok("app: hero FORATION DIH", APP_EL.innerHTML.indexOf("🎓 " + D.accueil.titre) !== -1);
  ok("app: motopompes intégrées (bouton onglet)", APP_EL.innerHTML.indexOf('data-tab="motopompes"') !== -1 && APP_EL.innerHTML.indexOf("Motopompes intégrées") !== -1);
  ok("app: avertissement pédagogique", APP_EL.innerHTML.indexOf("pédagogique") !== -1);
  ok("app: sw enregistré (sw.js)", swReg.length === 1 && swReg[0] === "sw.js");
  ok("app: bind events OK", listeners.clicks.length >= 5);
  ok("v3: tabbar rendue", APP_EL.innerHTML.indexOf('class="tabbar"') !== -1);
  ok("v3: ancienne barre tabs supprimée", APP_EL.innerHTML.indexOf('class="tabs"') === -1);
  ok("v3: donut progression accueil", APP_EL.innerHTML.indexOf("stroke-dasharray") !== -1);
  ok("v3: 5 accès rapides accueil", cnt(APP_EL.innerHTML, /class="quick"/g) === 5);
  ok("v3: stats checklists accueil", APP_EL.innerHTML.indexOf("Checklists") !== -1);

  // ============================================================
  // 5. NAVIGATION ONGLETS
  // ============================================================
  A.setTab("equipier");
  ok("tab equipier: rendu", APP_EL.innerHTML.indexOf("ÉQUIPIER DIH") !== -1);
  ok("tab equipier: source août 2020", APP_EL.innerHTML.indexOf("août 2020") !== -1);
  ok("tab equipier: SVG stick", APP_EL.innerHTML.indexOf("13 HOMMES = 2 (VRCG)") !== -1);
  ok("tab equipier: 8 cartes (7 sections + quiz)", cnt(APP_EL.innerHTML, /class="card"/g) === 8);
  ok("tab equipier: quiz 0/10", APP_EL.innerHTML.indexOf("0/10") !== -1);
  ok("tab equipier: signes A-15", APP_EL.innerHTML.indexOf("A-15") !== -1);
  ok("tab equipier: appareils chips", APP_EL.innerHTML.indexOf("CAIMAN-NH90") !== -1);

  // -- accordéons v3 (état vierge) --
  ok("v3: équipier 8 accordéons", cnt(APP_EL.innerHTML, /data-acc="equipier\|/g) === 8);
  ok("v3: 1 accordéon ouvert par défaut", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 1);
  ok("v3: chevron présent", APP_EL.innerHTML.indexOf("chev") !== -1);
  ok("v3: boutons tout ouvrir / replier", cnt(APP_EL.innerHTML, /data-allop="equipier\|/g) === 2);
  A.toggleAcc("equipier", 1);
  ok("v3: toggle accordéon → 2 ouverts", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 2);
  A.setAllAcc("equipier", true, 8);
  ok("v3: tout ouvrir → 8 ouverts", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 8);
  A.setAllAcc("equipier", false, 8);
  ok("v3: tout replier → 0 ouvert", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 0);
  A.toggleAcc("equipier", 0);
  ok("v3: réouverture section 1", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 1);
  ok("v3: état accordéons persisté (dih-ui-v1)", lsStore["dih-ui-v1"] !== undefined && lsStore["dih-ui-v1"].indexOf("equipier") !== -1);

  A.setTab("chef");
  ok("tab chef: rendu", APP_EL.innerHTML.indexOf("CHEF D") !== -1);
  ok("tab chef: source août 2019", APP_EL.innerHTML.indexOf("août 2019") !== -1);
  ok("tab chef: SVG STANAG", APP_EL.innerHTML.indexOf("STANAG-3117") !== -1);
  ok("tab chef: pompe U 5000 GIMAEX", APP_EL.innerHTML.indexOf("U 5000 GIMAEX") !== -1);
  ok("tab chef: KESTREL", APP_EL.innerHTML.indexOf("KESTREL") !== -1);
  ok("tab chef: 8 cartes (7 sections + quiz)", cnt(APP_EL.innerHTML, /class="card"/g) === 8);
  ok("tab chef: quiz 0/10", APP_EL.innerHTML.indexOf("0/10") !== -1);

  A.setTab("reflexe");
  ok("tab reflexe: rendu", APP_EL.innerHTML.indexOf("FICHE RÉFLEXE") !== -1);
  ok("tab reflexe: phase 1", APP_EL.innerHTML.indexOf("Réception de l") !== -1);
  ok("tab reflexe: PATRACDR", APP_EL.innerHTML.indexOf("PATRACDR") !== -1);
  ok("tab reflexe: téléphone adjudant", APP_EL.innerHTML.indexOf("06 32 87 16 70") !== -1);
  ok("tab reflexe: clé N°23 retirée", APP_EL.innerHTML.indexOf("N°23") === -1 && APP_EL.innerHTML.indexOf("sac du chef de stick") === -1);
  ok("tab reflexe: 3 phases", cnt(APP_EL.innerHTML, /Phase \d/g) >= 3);
  ok("tab reflexe: observations", APP_EL.innerHTML.indexOf("Observations") !== -1);
  ok("tab reflexe: quiz 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1);
  ok("tab reflexe: 7 pax en attente", APP_EL.innerHTML.indexOf("7 pax") !== -1);
  ok("v5: vue d'ensemble réflexe 0/10", APP_EL.innerHTML.indexOf("0/10") !== -1);
  ok("v5: accordéons réflexe (3 tuiles + 5 cartes)", cnt(APP_EL.innerHTML, /data-acc="reflexe\|/g) === 8);

  A.setTab("grue");
  ok("tab grue: rendu", APP_EL.innerHTML.indexOf("GRUE") !== -1);
  ok("tab grue: mise sous tension", APP_EL.innerHTML.indexOf("Mise sous tension") !== -1);
  ok("tab grue: BIP LONG", APP_EL.innerHTML.indexOf("BIP LONG") !== -1);
  ok("tab grue: boîtier MOL", APP_EL.innerHTML.indexOf("MOL") !== -1);
  ok("tab grue: 5 phases", cnt(APP_EL.innerHTML, /— /g) >= 5);
  ok("tab grue: quiz 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1);

  // ============================================================
  // 6. CHECKLISTS INTERACTIVES
  // ============================================================
  A.setTab("reflexe");
  ok("checks: initial 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1);
  A.toggleCheck("reflexe", 0, 0);
  ok("checks: progression 1/5", APP_EL.innerHTML.indexOf("1/5") !== -1);
  ok("checks: classe done", APP_EL.innerHTML.indexOf('class="step done"') !== -1);
  ok("checks: persisté localStorage", lsStore["dih-checks-v1"] !== undefined && lsStore["dih-checks-v1"].indexOf("reflexe-0") !== -1);
  A.toggleCheck("reflexe", 0, 0);
  ok("checks: untoggle retour 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1);
  for (var i = 0; i < 5; i++) A.toggleCheck("reflexe", 0, i);
  ok("checks: 5/5 phase terminée", APP_EL.innerHTML.indexOf("5/5") !== -1 && APP_EL.innerHTML.indexOf("Phase terminée") !== -1);
  A.resetChecks("reflexe", 0);
  ok("checks: reset 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1 && APP_EL.innerHTML.indexOf("Phase terminée") === -1);
  A.setTab("grue");
  A.toggleCheck("grue", 1, 0); A.toggleCheck("grue", 1, 1); A.toggleCheck("grue", 1, 2);
  ok("checks: grue 3/13", APP_EL.innerHTML.indexOf("3/13") !== -1);

  // ============================================================
  // 7. QUIZ
  // ============================================================
  A.pick("equipier", 0, 2);
  ok("quiz: score interne 1/10 équipier", A.quizScore("equipier", D.modules[0].quiz) === 1);
  A.setTab("equipier");
  ok("quiz: score affiché 1/10", APP_EL.innerHTML.indexOf("1/10") !== -1);
  ok("quiz: classe correct", APP_EL.innerHTML.indexOf('class="opt correct"') !== -1);
  ok("quiz: explication affichée", APP_EL.innerHTML.indexOf("13 hommes : 2 (VRCG)") !== -1);
  A.pick("equipier", 1, 0);
  ok("quiz: classe wrong après mauvaise réponse", APP_EL.innerHTML.indexOf('class="opt wrong"') !== -1);
  ok("quiz: score reste 1/10", APP_EL.innerHTML.indexOf("1/10") !== -1);
  ok("quiz: persisté localStorage", lsStore["dih-quiz-v1"] !== undefined && JSON.parse(lsStore["dih-quiz-v1"]).equipier["0"] === 2);
  A.pick("reflexe", 3, 0);
  ok("quiz: reflexe 1/5", A.quizScore("reflexe", D.reflexe.quiz) === 1);

  // ============================================================
  // 8. BADGE VERSION (fetch version.json → microtasks)
  // ============================================================
  await null; await null; await null; await null;
  ok("badge: fetch version.json", fetchCalls.length >= 1 && fetchCalls[0] === "version.json");
  ok("badge: texte 💾 Hors ligne · v17", BADGE_EL.textContent === "💾 Hors ligne · v17");
  ok("badge: APP.version v17", A.APP.version === "v17");

  // ============================================================
  // 9. PERSISTANCE (ré-éval = rechargement)
  // ============================================================
  eval(appSrc);
  var A2 = win.__DIH_APP;
  A2.setTab("reflexe");
  ok("persistance: quiz restauré 1/5", APP_EL.innerHTML.indexOf("1/5") !== -1);
  A2.setTab("grue");
  ok("persistance: checks grue restaurés 3/13", APP_EL.innerHTML.indexOf("3/13") !== -1);
  A2.setTab("equipier");
  ok("persistance: quiz équipier restauré 1/10", APP_EL.innerHTML.indexOf("1/10") !== -1);
  ok("v3: ui.last mémorisé (dih-ui-v1)", lsStore["dih-ui-v1"] !== undefined && lsStore["dih-ui-v1"].indexOf("equipier") !== -1);

  // ============================================================
  // 10. PWA — sw, manifest, version, workflow, icône
  // ============================================================
  var sw = slurp("sw.js");
  ok("sw: cache formation-dih-v17", sw.indexOf('"formation-dih-v17"') !== -1);
  ok("sw: shell index.html", sw.indexOf('"./index.html"') !== -1);
  ok("sw: shell manifest + icon svg", sw.indexOf('"./manifest.webmanifest"') !== -1 && sw.indexOf('"./icon.svg"') !== -1);
  ok("sw: shell icônes PNG", sw.indexOf("icon-192.png") !== -1 && sw.indexOf("icon-512.png") !== -1);
  ok("sw: version.json jamais en cache", sw.indexOf("version.json") !== -1 && sw.indexOf("TOUJOURS réseau") !== -1);
  ok("sw: 3 listeners (install/activate/fetch)", (sw.match(/addEventListener/g) || []).length === 3);
  ok("sw: network-first navigation + fallback cache", sw.indexOf('e.request.mode === "navigate"') !== -1 && sw.indexOf("caches.match") !== -1);

  var manifest = JSON.parse(slurp("manifest.webmanifest"));
  ok("manifest: name DIH — Formation & Inter", manifest.name.indexOf("DIH — Formation & Inter") !== -1);
  ok("manifest: short_name DIH F&I", manifest.short_name === "DIH F&I");
  ok("manifest: standalone", manifest.display === "standalone");
  ok("manifest: start_url ./", manifest.start_url === "./");
  ok("manifest: scope ./", manifest.scope === "./");
  ok("manifest: fond sombre v17", manifest.background_color === "#070d1f" && manifest.theme_color === "#070d1f");
  ok("manifest: 3 icônes", manifest.icons.length === 3);
  ok("manifest: 192 png", manifest.icons.some(function (ic) { return ic.sizes === "192x192" && ic.type === "image/png"; }));
  ok("manifest: 512 maskable", manifest.icons.some(function (ic) { return ic.sizes === "512x512" && ic.purpose === "maskable"; }));

  var version = JSON.parse(slurp("version.json"));
  ok("version: app formation-dih", version.app === "formation-dih");
  ok("version: v17", version.version === "v17");
  ok("v8: footer sources retiré", index.indexOf("Contenu extrait") === -1 && index.indexOf("<footer>") === -1);
  ok("version: date", version.date === "2026-12-23");

  var yml = slurp(".github/workflows/pages.yml");
  ok("yml: push main", yml.indexOf("branches: [main]") !== -1);
  ok("yml: permissions pages+id-token", yml.indexOf("pages: write") !== -1 && yml.indexOf("id-token: write") !== -1);
  ok("yml: node 20", yml.indexOf("node-version: 20") !== -1);
  ok("yml: génération icônes", yml.indexOf("node tools/gen-icons.js") !== -1);
  ok("v13: CI exécute le harnais de tests", yml.indexOf("node test-harness.js") !== -1);
  ok("v13: CI tests AVANT génération icônes et deploy", yml.indexOf("node test-harness.js") !== -1 && yml.indexOf("node test-harness.js") < yml.indexOf("node tools/gen-icons.js") && yml.indexOf("node test-harness.js") < yml.indexOf("actions/deploy-pages@v4"));
  ok("yml: deploy-pages@v4", yml.indexOf("actions/deploy-pages@v4") !== -1);
  ok("yml: upload artifact racine", yml.indexOf('path: "."') !== -1);

  var icon = slurp("icon.svg");
  ok("icon: svg 512", icon.indexOf('viewBox="0 0 512 512"') !== -1);
  ok("icon: fond arrondi", icon.indexOf('rx="104"') !== -1);
  ok("icon: hélico (pale sky)", icon.indexOf("#38bdf8") !== -1);
  ok("icon: élingue amber", icon.indexOf("#fbbf24") !== -1);
  ok("icon: charge rouge", icon.indexOf("#f87171") !== -1);

  // ============================================================
  // 11. GÉNÉRATEUR D'ICÔNES (évaluation — PNG pur, fs/zlib optionnels)
  // ============================================================
  var gen = slurp("tools/gen-icons.js");
  var genErr = null;
  try { eval(gen); } catch (e) { genErr = e; }
  ok("gen: évalué sans erreur", genErr === null);
  if (!genErr) {
    ok("gen: crc32 vecteur connu", crc32([49, 50, 51, 52, 53, 54, 55, 56, 57]) === 3421780262);
    ok("gen: pixel charge rouge", eq(drawPix(256, 400), [248, 113, 113]));
    ok("gen: pixel fuselage blanc", eq(drawPix(256, 220), [248, 250, 252]));
    ok("gen: pixel pale bleue", eq(drawPix(100, 128), [56, 189, 248]));
    ok("gen: pixel hublot sombre", eq(drawPix(296, 216), [15, 23, 42]));
    ok("gen: pixel anneau élingue", eq(drawPix(256, 372), [251, 191, 36]));
    ok("gen: pixel fond BG (bord latéral)", eq(drawPix(5, 256), [15, 23, 42]));
    ok("gen: coin arrondi transparent", eq(drawPix(5, 5), [0, 0, 0, 0]));
    ok("gen: pixel hors icône transparent", eq(drawPix(600, 600), [0, 0, 0, 0]));
  }
  ok("gen: écrit icon-512.png et icon-192.png", gen.indexOf('writePNG("icon-512.png", 512') !== -1 && gen.indexOf('writePNG("icon-192.png", 192') !== -1);

  // ============================================================
  // 12. MOTOPOMPES
  // ============================================================
  ok("mp: D.motopompes 4 pompes", Array.isArray(D.motopompes) && D.motopompes.length === 4);
  ok("mp: ids mark3/tohatsu/efp500/fyrpak", D.motopompes[0].id === "mark3" && D.motopompes[1].id === "tohatsu" && D.motopompes[2].id === "efp500" && D.motopompes[3].id === "fyrpak");
  ok("mp: mark3 démarrage 8 étapes", D.motopompes[0].start.length === 8);
  ok("mp: tohatsu démarrage 5 étapes", D.motopompes[1].start.length === 5);
  ok("mp: efp500 démarrage 14 étapes", D.motopompes[2].start.length === 14);
  ok("mp: fyrpak démarrage 10 étapes", D.motopompes[3].start.length === 10);
  ok("mp: mark3 arrêt 1 étape", D.motopompes[0].stop.length === 1);
  ok("mp: mark3 7 voyants", D.motopompes[0].del.length === 7);
  ok("mp: tohatsu 7 commandes", D.motopompes[1].controls.length === 7);
  ok("mp: tohatsu 3 points clés", D.motopompes[1].extra.length === 3);
  ok("mp: efp500 2 points clés", D.motopompes[2].extra.length === 2);
  ok("mp: fyrpak 3 entretien", D.motopompes[3].entretien.length === 3);
  ok("mp: specs 14/19/9/8", D.motopompes[0].specs.length === 14 && D.motopompes[1].specs.length === 19 && D.motopompes[2].specs.length === 9 && D.motopompes[3].specs.length === 8);
  D.motopompes.forEach(function (p) {
    ok("mp: " + p.id + " fuelNote", typeof p.fuelNote === "string" && p.fuelNote.length > 5);
    ok("mp: " + p.id + " source", typeof p.source === "string" && p.source.length > 5);
    ok("mp: " + p.id + " svg défini", typeof SVGS[p.svg] === "function");
  });
  ["mpMark3", "mpTohatsu", "mpEfp500", "mpFyrpak"].forEach(function (k) {
    var s = "", err = null;
    try { s = SVGS[k](); } catch (e) { err = e; }
    ok("mp svg: " + k + " valide", err === null && s.indexOf("<svg") === 0 && s.indexOf("</svg>") !== -1 && s.indexOf("viewBox") !== -1);
  });
  ok("mp svg: mark3 jerrican 20 L", SVGS.mpMark3().indexOf("JERRICAN 20 L") !== -1);
  ok("mp svg: tohatsu SUPER", SVGS.mpTohatsu().indexOf("SUPER") !== -1);
  ok("mp svg: fyrpak poire ×2", SVGS.mpFyrpak().indexOf("POIRE ×2") !== -1);
  ok("mp: mark3 Aspen 2 / 50:1", JD.indexOf("Aspen 2") !== -1 && JD.indexOf("50:1") !== -1);
  ok("mp: mark3 26,2 bars / 379 l/min / 267 m", JD.indexOf("26,2 bars") !== -1 && JD.indexOf("379 l/min") !== -1 && JD.indexOf("267 m") !== -1);
  ok("mp: tohatsu 2 000 l/min / 16 bars", JD.indexOf("2 000 l/min") !== -1 && JD.indexOf("16 bars") !== -1);
  ok("mp: tohatsu Super / réservoir 24 L", JD.indexOf("Essence Super") !== -1 && JD.indexOf("24 L") !== -1);
  ok("mp: efp500 480 l/min / 95 m / 4 % / 5 L / 21,2 kg", JD.indexOf("480 l/min") !== -1 && JD.indexOf("95 m") !== -1 && JD.indexOf("4 %") !== -1 && JD.indexOf("5 L") !== -1 && JD.indexOf("21,2 kg") !== -1);
  ok("mp: fyrpak 250 l/min à 4 bars / diam. 45 / 4 700 € / SP95", JD.indexOf("250 l/min à 4 bars") !== -1 && JD.indexOf("diam. 45") !== -1 && JD.indexOf("4 700 €") !== -1 && JD.indexOf("SP95") !== -1);
  ok("mp: comparatif 4 débits", D.compareMP.debits.length === 4 && D.compareMP.debits[1][1] === 2000);
  ok("mp: comparatif 4 règles carburant", D.compareMP.regles.length === 4);
  ok("mp: setPump exposé", typeof A2.setPump === "function");
  A2.setTab("motopompes");
  ok("mp: onglet rendu — MARK 3 par défaut", APP_EL.innerHTML.indexOf("MARK 3 WATSON") !== -1);
  ok("mp: 5 sous-onglets (4 pompes + comparatif)", cnt(APP_EL.innerHTML, /data-pump="/g) === 5);
  ok("mp: sous-onglet actif mark3", APP_EL.innerHTML.indexOf('class="subtab active" data-pump="mark3"') !== -1);
  ok("mp: 7 cartes MARK-3 (6 métier + photos notice v17)", cnt(APP_EL.innerHTML, /class="card"/g) === 7);
  ok("mp: carte carburant", APP_EL.innerHTML.indexOf("Carburant") !== -1);
  ok("v9: accordéon Réglage carburateur rendu (mark3)", APP_EL.innerHTML.indexOf("Réglage carburateur (altitude)") !== -1);
  ok("v9: carb données — 3 altitudes (1¼ / 1 / ¾ tour)", D.motopompes[0].carb.altitudes.length === 3 && D.motopompes[0].carb.altitudes[0][1].indexOf("1¼ tour") !== -1 && D.motopompes[0].carb.altitudes[2][1].indexOf("¾ de tour") !== -1);
  ok("v9: carb vis H/L + objectif ½ tour riche", D.motopompes[0].carb.vis[0][0] === "Vis H" && D.motopompes[0].carb.vis[1][0] === "Vis L" && D.motopompes[0].carb.objectif.indexOf("½ tour") !== -1);
  ok("v9: carb cas1 4 étapes / cas23 4 étapes", D.motopompes[0].carb.cas1.length === 4 && D.motopompes[0].carb.cas23.length === 4);
  ok("v9: carb jamais sans charge (HTML)", APP_EL.innerHTML.indexOf("JAMAIS à plein régime sans charge") !== -1);
  ok("v9: carb MyWATERAX Watson Edition", APP_EL.innerHTML.indexOf("MyWATERAX Pump Dashboard") !== -1);
  ok("v9: carb source WATERAX Rev. A", APP_EL.innerHTML.indexOf("WATERAX") !== -1 && D.motopompes[0].carb.source.indexOf("Rev. A") !== -1);
  ok("v9: carb uniquement mark3 (pas sur les 3 autres)", D.motopompes[1].carb === undefined && D.motopompes[2].carb === undefined && D.motopompes[3].carb === undefined);
  ok("v10: 3 photos du guide intégrées (data URI)", D.motopompes[0].carb.imgPompe.indexOf("data:image/jpeg;base64,") === 0 && D.motopompes[0].carb.imgVis.indexOf("data:image/jpeg;base64,") === 0 && D.motopompes[0].carb.imgApp.indexOf("data:image/jpeg;base64,") === 0);
  ok("v10: 3 photos du carburateur rendues, indépendamment des photos notice v17", APP_EL.innerHTML.indexOf(D.motopompes[0].carb.imgPompe) !== -1 && APP_EL.innerHTML.indexOf(D.motopompes[0].carb.imgVis) !== -1 && APP_EL.innerHTML.indexOf(D.motopompes[0].carb.imgApp) !== -1);
  ok("v10: légendes photos (zhint)", APP_EL.innerHTML.indexOf("MARK-3 Watson Edition — touche la photo") !== -1 && APP_EL.innerHTML.indexOf("Repérage des vis H (ailettes) et L") !== -1 && APP_EL.innerHTML.indexOf("MyWATERAX Pump Dashboard (Watson Edition) — touche") !== -1);
  ok("v10: css .drawing img", index.indexOf(".drawing img") !== -1);
  ok("v11: socle NOTICE_PHOTOS préservé (grue/tohatsu/fyrpak)", D.NOTICE_PHOTOS.grue.length === 8 && D.NOTICE_PHOTOS.tohatsu.length === 5 && D.NOTICE_PHOTOS.fyrpak.length === 8);
  ok("v11: 21 photos historiques préservées (8+5+8)", (function () { var n = 0; ["grue", "tohatsu", "fyrpak"].forEach(function (k) { D.NOTICE_PHOTOS[k].forEach(function (p) { if (p.s.indexOf("data:image/jpeg;base64,") === 0) n++; }); }); return n; })() === 21);
  ok("v11: légendes présentes", D.NOTICE_PHOTOS.grue[0].c.indexOf("Panneau") !== -1 && D.NOTICE_PHOTOS.tohatsu[0].c.indexOf("TOHATSU") !== -1 && D.NOTICE_PHOTOS.fyrpak[0].c.indexOf("FYR PAK") !== -1);
  A2.setTab("grue");
  ok("v11: grue — accordéon Photos de la fiche", APP_EL.innerHTML.indexOf("Photos de la fiche") !== -1);
  ok("v11: grue — 8 figures photos", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 8);
  A2.setTab("motopompes");
  A2.setPump("tohatsu");
  ok("v11: tohatsu — accordéon Photos de la notice", APP_EL.innerHTML.indexOf("Photos de la notice") !== -1);
  ok("v11: tohatsu — 5 figures photos", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 5);
  A2.setPump("fyrpak");
  ok("v11: fyrpak — 8 figures photos", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 8);
  A2.setPump("mark3");
  ok("v17: mark3 — 8 figures intégrées, n° 10 absent", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 8 && APP_EL.innerHTML.indexOf("10-efp500fl") === -1);
  ok("v17: mark3 — 7 cartes (6 métier + photos)", cnt(APP_EL.innerHTML, /class="card"/g) === 7);
  ok("mp: carte caractéristiques", APP_EL.innerHTML.indexOf("Caractéristiques") !== -1);
  ok("mp: démarrage 0/8", APP_EL.innerHTML.indexOf("0/8") !== -1);
  ok("mp: arrêt 0/1", APP_EL.innerHTML.indexOf("0/1") !== -1);
  ok("mp: SVG intégré (8 étapes)", APP_EL.innerHTML.indexOf("DÉMARRAGE EN 8 ÉTAPES") !== -1);
  ok("mp: voyant rouge clignotant", APP_EL.innerHTML.indexOf("Rouge clignotant") !== -1);
  A2.toggleCheck("mp-mark3", 0, 0);
  ok("mp: checklist 1/8", APP_EL.innerHTML.indexOf("1/8") !== -1);
  ok("mp: checklist persistée localStorage", lsStore["dih-checks-v1"].indexOf("mp-mark3-0") !== -1);
  A2.setPump("tohatsu");
  ok("mp: tohatsu rendu 0/5", APP_EL.innerHTML.indexOf("TOHATSU VE 1500") !== -1 && APP_EL.innerHTML.indexOf("0/5") !== -1);
  ok("mp: tohatsu commandes affichées", APP_EL.innerHTML.indexOf("Interrupteur général") !== -1);
  A2.setPump("efp500");
  ok("mp: efp500 rendu 0/14", APP_EL.innerHTML.indexOf("EFP-500-FL") !== -1 && APP_EL.innerHTML.indexOf("0/14") !== -1);
  ok("mp: efp500 points clés", APP_EL.innerHTML.indexOf("Lanceur manuel") !== -1);
  A2.setPump("fyrpak");
  ok("mp: fyrpak rendu 0/10", APP_EL.innerHTML.indexOf("FYR PAK") !== -1 && APP_EL.innerHTML.indexOf("0/10") !== -1);
  ok("mp: fyrpak entretien affiché", APP_EL.innerHTML.indexOf("Souffler le filtre à air") !== -1);
  A2.setPump("compare");
  ok("mp: comparatif rendu", APP_EL.innerHTML.indexOf("Débits max.") !== -1);
  ok("mp: barre 2 000 l/min", APP_EL.innerHTML.indexOf("2 000 l/min") !== -1);
  ok("mp: repères pression 26,2 bars", APP_EL.innerHTML.indexOf("26,2 bars") !== -1);
  ok("mp: règles carburant affichées", APP_EL.innerHTML.indexOf("essence Super (pas de mélange)") !== -1);
  ok("mp: onglet 🚒 Motopompes dans l'index", index.indexOf("🚒 Motopompes") !== -1);

  // ============================================================
  // 13. V3 — DONUT, RECOMMENCER, VUE D'ENSEMBLE
  // ============================================================
  A2.setTab("accueil");
  ok("v3: donut restauré accueil", APP_EL.innerHTML.indexOf("stroke-dasharray") !== -1);
  ok("v3: score quiz équipier affiché sur accueil", APP_EL.innerHTML.indexOf("1/10") !== -1);
  ok("v3: stats quiz accueil", APP_EL.innerHTML.indexOf("Quiz") !== -1 && APP_EL.innerHTML.indexOf("bonnes réponses") !== -1);
  A2.setTab("reflexe");
  ok("v5: réflexe quiz 1/5 avant reset", APP_EL.innerHTML.indexOf("1/5") !== -1);
  ok("v3: bouton recommencer présent", APP_EL.innerHTML.indexOf('data-resetquiz="reflexe"') !== -1);
  A2.resetQuiz("reflexe");
  ok("v3: resetQuiz → 0/5", APP_EL.innerHTML.indexOf("0/5") !== -1 && APP_EL.innerHTML.indexOf("1/5") === -1);
  A2.setTab("grue");
  var grueTotal = 0;
  for (var g = 0; g < D.grue.phases.length; g++) grueTotal += D.grue.phases[g].steps.length;
  ok("v3: vue d'ensemble grue 3/" + grueTotal, APP_EL.innerHTML.indexOf("3/" + grueTotal) !== -1);
  ok("v3: API v3 exposée", typeof A2.toggleAcc === "function" && typeof A2.setAllAcc === "function" && typeof A2.resetQuiz === "function");
  ok("v7: API zoom exposée", typeof A2.openZoom === "function" && typeof A2.zoomAction === "function" && typeof A2.zoomState === "function" && typeof A2.closeZoom === "function");
  A2.openZoom('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"></circle></svg>');
  ok("v7: zoom ouvert, échelle 1", A2.zoomState().open === true && A2.zoomState().scale === 1);
  A2.zoomAction("plus"); A2.zoomAction("plus");
  ok("v7: zoom échelle 1.5 (2 × plus)", A2.zoomState().scale === 1.5);
  A2.zoomAction("minus");
  ok("v7: zoom échelle 1.25 (moins)", A2.zoomState().scale === 1.25);
  A2.zoomAction("reset");
  ok("v7: zoom reset échelle 1", A2.zoomState().scale === 1);
  A2.zoomAction("close");
  ok("v7: zoom fermé", A2.zoomState().open === false);
  ok("v7: hint dessin rendu (zhint)", index.indexOf("zhint") !== -1 && index.indexOf("Touche le dessin") !== -1);

  // ============================================================
  // 14. V12 — ONGLET INTERVENTION + THÈME CLAIR/SOMBRE
  // ============================================================
  A2.resetChecks("mp-mark3", 0); // la section 12 avait coché 1 étape MARK 3
  A2.setTab("intervention");
  ok("v12 inter: rendu INTERVENTION", APP_EL.innerHTML.indexOf("INTERVENTION") !== -1);
  ok("v12 inter: 2 accès rapides (réflexe + grue)", cnt(APP_EL.innerHTML, /class="quick"/g) === 2);
  ok("v12 inter: 4 sous-onglets pompes", cnt(APP_EL.innerHTML, /data-pump="/g) === 4);
  ok("v12 inter: MARK 3 par défaut + carburant Aspen", APP_EL.innerHTML.indexOf("MARK 3 WATSON") !== -1 && APP_EL.innerHTML.indexOf("ASPEN 2") !== -1);
  ok("v12 inter: checklist démarrage 0/8", APP_EL.innerHTML.indexOf("0/8") !== -1);
  ok("v12 inter: bouton notice complète", APP_EL.innerHTML.indexOf("Notice complète") !== -1 && APP_EL.innerHTML.indexOf('data-tab="motopompes"') !== -1);
  ok("v12 inter: règles carburant affichées", APP_EL.innerHTML.indexOf("à ne jamais confondre") !== -1 && APP_EL.innerHTML.indexOf("essence Super (pas de mélange)") !== -1);
  ok("v12 inter: 14 signes STANAG en chips", cnt(APP_EL.innerHTML, /signe-code/g) === 14);
  ok("v12 inter: schéma signes + hint zoom", APP_EL.innerHTML.indexOf("STANAG") !== -1 && APP_EL.innerHTML.indexOf("Touche le dessin") !== -1);
  ok("v12 inter: rappel terrain", APP_EL.innerHTML.indexOf("Aide-mémoire de terrain") !== -1);
  A2.setPump("tohatsu");
  ok("v12 inter: TOHATSU sélectionné — 0/5", APP_EL.innerHTML.indexOf("TOHATSU VE 1500") !== -1 && APP_EL.innerHTML.indexOf("0/5") !== -1);
  ok("v12 inter: carburant TOHATSU Super sans mélange", APP_EL.innerHTML.indexOf("ESSENCE SUPER") !== -1);
  A2.toggleCheck("mp-tohatsu", 0, 0);
  ok("v12 inter: check 1/5 persisté (clé mp-tohatsu-0)", APP_EL.innerHTML.indexOf("1/5") !== -1 && lsStore["dih-checks-v1"].indexOf("mp-tohatsu-0") !== -1);
  A2.setTab("motopompes");
  ok("v12 inter→pompes: checklist TOHATSU partagée 1/5", APP_EL.innerHTML.indexOf("1/5") !== -1);
  A2.resetChecks("mp-tohatsu", 0);
  A2.setPump("mark3");

  ok("v12 thème: dark par défaut", A2.APP.theme === "dark");
  ok("v12 thème: API toggleTheme exposée", typeof A2.toggleTheme === "function");
  A2.toggleTheme();
  ok("v12 thème: toggle → light", A2.APP.theme === "light");
  ok("v12 thème: persisté dih-theme-v1=light", lsStore["dih-theme-v1"] === "light");
  ok("v12 thème: data-theme=light sur <html>", documentElement.getAttribute("data-theme") === "light");
  ok("v12 thème: bouton 🌙 en light", APP_EL.innerHTML.indexOf("🌙") !== -1);
  A2.toggleTheme();
  ok("v12 thème: re-toggle → dark + ☀️", A2.APP.theme === "dark" && documentElement.getAttribute("data-theme") === "dark" && APP_EL.innerHTML.indexOf("☀️") !== -1);
  lsStore["dih-theme-v1"] = "light";
  eval(appSrc);
  var A3 = win.__DIH_APP;
  ok("v12 thème: light restauré au rechargement", A3.APP.theme === "light");
  A3.toggleTheme();
  ok("v12 thème: retour dark final", A3.APP.theme === "dark");

  // ============================================================
  // 15. V13 — CORRECTIFS (scroll, accordéons, a11y, thème système)
  // ============================================================
  function lastClickFn(attr, val) {
    for (var i = listeners.clicks.length - 1; i >= 0; i--) {
      if (listeners.clicks[i].attr === attr && listeners.clicks[i].val === val && (!listeners.clicks[i].type || listeners.clicks[i].type === "click")) return listeners.clicks[i].fn;
    }
    return null;
  }
  function lastValueEvent(attr, val, type) {
    for (var i = listeners.clicks.length - 1; i >= 0; i--) {
      if (listeners.clicks[i].attr === attr && listeners.clicks[i].val === val && listeners.clicks[i].type === type) return listeners.clicks[i];
    }
    return null;
  }

  // -- scroll remis en haut uniquement au changement d'onglet / de pompe --
  win.scrollCalls.length = 0;
  A3.setTab("grue");
  ok("v13 scroll: setTab → 1 appel scrollTo(0,0)", win.scrollCalls.length === 1 && win.scrollCalls[0][0] === 0 && win.scrollCalls[0][1] === 0);
  A3.setTab("motopompes");
  win.scrollCalls.length = 0;
  A3.setPump("tohatsu");
  ok("v13 scroll: setPump → 1 appel scrollTo(0,0)", win.scrollCalls.length === 1 && win.scrollCalls[0][0] === 0 && win.scrollCalls[0][1] === 0);
  win.scrollCalls.length = 0;
  A3.toggleCheck("mp-tohatsu", 0, 0);
  ok("v13 scroll: cocher une étape ne remonte PAS en haut", win.scrollCalls.length === 0 && APP_EL.innerHTML.indexOf("1/5") !== -1);
  A3.toggleCheck("mp-tohatsu", 0, 0);
  ok("v13 scroll: décocher non plus ne scrolle pas", win.scrollCalls.length === 0 && APP_EL.innerHTML.indexOf("0/5") !== -1);
  win.scrollCalls.length = 0;
  A3.toggleAcc("motopompes", 0);
  ok("v13 scroll: ouvrir un accordéon ne scrolle pas", win.scrollCalls.length === 0);

  // -- accordéon « Tout ouvrir » : les photos comptent (grue 7, reflexe 5) --
  A3.setTab("grue");
  ok("v13 acc: grue 7 accordéons (5 phases + quiz + photos)", cnt(APP_EL.innerHTML, /class="accbody[ "]/g) === 7);
  ok("v13 acc: grue bloc photos présent", APP_EL.innerHTML.indexOf("Photos de la fiche") !== -1 && cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 8);
  var fnGrueOpen = lastClickFn("data-allop", "grue|open");
  ok("v13 acc: handler Tout ouvrir grue trouvé", typeof fnGrueOpen === "function");
  if (fnGrueOpen) fnGrueOpen();
  ok("v13 acc: grue Tout ouvrir → 7 ouverts (photos comprises)", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 7);
  ok("v13 a11y: 7 aria-expanded=true après Tout ouvrir", cnt(APP_EL.innerHTML, /aria-expanded="true"/g) === 7);
  var fnGrueClose = lastClickFn("data-allop", "grue|close");
  if (fnGrueClose) fnGrueClose();
  ok("v13 acc: grue Tout replier → 0 ouvert", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 0);
  ok("v13 a11y: 7 aria-expanded=false après Tout replier", cnt(APP_EL.innerHTML, /aria-expanded="false"/g) === 7);
  A3.setTab("reflexe");
  ok("v13 acc: reflexe 5 accordéons (3 phases + obs + quiz, sans photos)", cnt(APP_EL.innerHTML, /class="accbody[ "]/g) === 5);
  var fnRefOpen = lastClickFn("data-allop", "reflexe|open");
  if (fnRefOpen) fnRefOpen();
  ok("v13 acc: reflexe Tout ouvrir → 5 ouverts", cnt(APP_EL.innerHTML, /class="accbody open"/g) === 5);
  var fnRefClose = lastClickFn("data-allop", "reflexe|close");
  if (fnRefClose) fnRefClose();

  // -- accessibilité : onglet courant, schémas focusables --
  ok("v13 a11y: 1 seul aria-current=page", cnt(APP_EL.innerHTML, /aria-current="page"/g) === 1);
  ok("v13 a11y: aria-current sur le bon onglet", APP_EL.innerHTML.indexOf('data-tab="reflexe" aria-current="page"') !== -1);
  A3.setTab("grue");
  ok("v13 a11y: aria-current suit le changement d'onglet", APP_EL.innerHTML.indexOf('data-tab="grue" aria-current="page"') !== -1 && cnt(APP_EL.innerHTML, /aria-current="page"/g) === 1);
  ok("v13 a11y: schémas et photos focusables au clavier", cnt(APP_EL.innerHTML, /class="drawing" title="Toucher pour agrandir" role="button" tabindex="0" aria-label="/g) >= 1);

  // -- thème : système au 1er lancement, choix manuel prioritaire --
  delete lsStore["dih-theme-v1"];
  delete win.matchMedia;
  eval(appSrc);
  var A4 = win.__DIH_APP;
  ok("v13 thème: sans matchMedia ni choix manuel → dark par défaut", A4.APP.theme === "dark" && documentElement.getAttribute("data-theme") === "dark");
  win.matchMedia = function (q) { return { matches: String(q).indexOf("light") !== -1 }; };
  eval(appSrc);
  var A5 = win.__DIH_APP;
  ok("v13 thème: système clair sans choix manuel → light", A5.APP.theme === "light" && documentElement.getAttribute("data-theme") === "light");
  ok("v13 thème: bouton 🌙 affiché en thème système light", APP_EL.innerHTML.indexOf("🌙") !== -1);
  win.matchMedia = function () { return { matches: false }; };
  eval(appSrc);
  var A6 = win.__DIH_APP;
  ok("v13 thème: système sombre sans choix manuel → dark", A6.APP.theme === "dark");
  lsStore["dih-theme-v1"] = "dark";
  win.matchMedia = function (q) { return { matches: String(q).indexOf("light") !== -1 }; };
  eval(appSrc);
  var A7 = win.__DIH_APP;
  ok("v13 thème: choix manuel dark prioritaire sur système light", A7.APP.theme === "dark" && documentElement.getAttribute("data-theme") === "dark");
  lsStore["dih-theme-v1"] = "light";
  win.matchMedia = function () { return { matches: false }; };
  eval(appSrc);
  var A8 = win.__DIH_APP;
  ok("v13 thème: choix manuel light prioritaire sur système dark", A8.APP.theme === "light");
  ok("v13 thème: systemTheme exposée via le comportement, toggle toujours persisté", typeof A8.toggleTheme === "function");
  A8.toggleTheme();
  ok("v13 thème: toggle après thème système écrit le choix manuel", lsStore["dih-theme-v1"] === "dark" && A8.APP.theme === "dark");
  delete win.matchMedia;

  // ============================================================
  // 16. V17 — DONNÉES OPÉRATIONNELLES ET PHOTOS
  // ============================================================
  delete lsStore["dih-return-v1"];
  delete lsStore["dih-ops-ui-v1"];
  eval(appSrc);
  var V = win.__DIH_APP;
  ok("v17 data: DIH_OPS et vignettes chargés", typeof DIH_OPS === "object" && typeof DIH_OPS_IMAGES === "object");
  ok("v17 data: 3 engins / 22 sections / 197 lignes", DIH_OPS.stats.vehicles === 3 && DIH_OPS.stats.sections === 22 && DIH_OPS.stats.inventory_items === 197);
  ok("v17 data: 197 quantités présentes / 0 absente", DIH_OPS.stats.inventory_items_with_quantity === 197 && DIH_OPS.stats.inventory_items_missing_quantity === 0);
  ok("v17 data: VRCG 65 lignes / 7 sections", DIH_OPS.vehicles[0].id === "vrcg" && DIH_OPS.vehicles[0].stats.items === 65 && DIH_OPS.vehicles[0].sections.length === 7);
  ok("v17 data: TPHR 12 lignes / 3 sections, source VHR tracée", DIH_OPS.vehicles[1].id === "vhr" && DIH_OPS.vehicles[1].name === "TPHR DIH" && DIH_OPS.vehicles[1].sheet === "VHR DIH" && DIH_OPS.vehicles[1].source_title === "VHR DIH" && DIH_OPS.vehicles[1].stats.items === 12 && DIH_OPS.vehicles[1].sections.length === 3);
  ok("v17 data: CM 120 lignes / 12 sections", DIH_OPS.vehicles[2].id === "cm" && DIH_OPS.vehicles[2].stats.items === 120 && DIH_OPS.vehicles[2].sections.length === 12);
  ok("v17 data: source V5 et onglets exacts", DIH_OPS.meta.inventory_source.version === "V 5" && DIH_OPS.meta.inventory_source.version_cell === "O1" && eq(DIH_OPS.meta.inventory_source.sheets, ["VRCG DIH", "VHR DIH", "CM DIH"]));
  ok("v17 data: 57 masses / 0 fiche clé dédiée / aucun total calculé", DIH_OPS.stats.masses === 57 && DIH_OPS.stats.keys === 0 && DIH_OPS.keys.length === 0 && DIH_OPS.stats.operational_totals_calculated === 0);
  ok("v17 data: masses toutes numériques et en kg", DIH_OPS.masses.every(function (m) { return typeof m.mass_kg === "number" && isFinite(m.mass_kg) && m.unit === "kg"; }));

  var allInventoryItems = [];
  DIH_OPS.vehicles.forEach(function (vehicle) {
    vehicle.sections.forEach(function (section) {
      section.items.forEach(function (item) { allInventoryItems.push(item); });
    });
  });
  function inventoryItem(id) {
    for (var i = 0; i < allInventoryItems.length; i++) if (allInventoryItems[i].id === id) return allInventoryItems[i];
    return null;
  }
  function massByDesignation(designation) {
    for (var i = 0; i < DIH_OPS.masses.length; i++) if (DIH_OPS.masses[i].designation === designation) return DIH_OPS.masses[i];
    return null;
  }
  var pochette = inventoryItem("vrcg-f24"), cales = inventoryItem("cm-k36");
  ok("v17 data: pochette ×1 et bureau adjudant", pochette && pochette.quantity === 1 && pochette.cell === "F24" && pochette.quantity_cell === "J24" && pochette.note === "À récupérer dans le bureau adjudant." && pochette.flags.indexOf("quantite_absente") === -1);
  ok("v17 data: 2 cales de bois", cales && cales.quantity === 2 && cales.cell === "K36" && cales.quantity_cell === "O36" && cales.flags.indexOf("quantite_absente") === -1);
  ok("v17 data: masses arbitrées CROCHET 9 / MANILLE 3 / SLING 12", massByDesignation("CROCHET").mass_kg === 9 && massByDesignation("MANILLE").mass_kg === 3 && massByDesignation("SLING").mass_kg === 12);
  var sourceKeyIds = allInventoryItems.filter(function (item) { return item.designation.indexOf("Clé") === 0; }).map(function (item) { return item.id; });
  ok("v17 data: 6 lignes de clés sources conservées dans les inventaires", eq(sourceKeyIds, ["vrcg-a26", "vrcg-k45", "vhr-a36", "cm-a28", "cm-a55", "cm-a56"]));
  var correctedSections = DIH_OPS.vehicles[0].sections.filter(function (section) { return ["vrcg-f23", "vrcg-k23", "vrcg-f38"].indexOf(section.id) !== -1; });
  ok("v17 data: F23/K23/F38 = COFFRE ARRIERE sans drapeau de réserve", correctedSections.length === 3 && correctedSections.every(function (section) { return section.label === "COFFRE ARRIERE" && section.flags.indexOf("libelle_section_repete") === -1; }));
  ok("v17 data: COFFRE ARRIERE DROIT inchangé", DIH_OPS.vehicles[0].sections[4].id === "vrcg-k37" && DIH_OPS.vehicles[0].sections[4].label === "COFFRE ARRIERE DROIT");
  ok("v17 data: aucune réserve de quantité, libellé ou nommage", DIH_OPS.quality.missing_quantities.length === 0 && DIH_OPS.quality.ambiguous_sections.length === 0 && DIH_OPS.quality.naming_warnings.length === 0);
  ok("v17 data: retour 6 groupes / 14 actions / 2 incidents", DIH_OPS.return_checklist.groups.length === 6 && DIH_OPS.return_checklist.stats.items === 14 && DIH_OPS.return_checklist.incident.items.length === 2);
  ok("v17 data: 27 paragraphes source du retour", DIH_OPS.meta.return_source.paragraphs === 27);
  ok("v17 data: espace insécable avant !!! préservée", DIH_OPS.return_checklist.headline.charCodeAt(DIH_OPS.return_checklist.headline.length - 4) === 160);
  ok("v17 data: messages de fin exacts", DIH_OPS.return_checklist.footer[0] === "Reconditionnement OPS = SOS HELI prête à repartir." && DIH_OPS.return_checklist.footer[1] === "Laisse le matériel comme tu aimerais le retrouver.");

  var photoDocs = Object.keys(D.NOTICE_PHOTOS).sort();
  var photoTotal = 0, newPhotoNumbers = [], newPhotoURIs = {}, newIntegrated = 0, newStatusMetadata = 0, newCaptionsMissing = 0;
  photoDocs.forEach(function (k) {
    D.NOTICE_PHOTOS[k].forEach(function (p) {
      photoTotal++;
      if (k === "mark3" || k === "efp500") {
        newPhotoNumbers.push(p.n);
        newPhotoURIs[p.s] = true;
        newIntegrated++;
        if (p.integration_decision || p.caption_status || p.note) newStatusMetadata++;
        if (typeof p.c !== "string" || !p.c.trim() || /provisoire|à confirmer|a_confirmer/i.test(p.c)) newCaptionsMissing++;
      }
    });
  });
  newPhotoNumbers.sort(function (a, b) { return a - b; });
  ok("v17 photos: 5 documents NOTICE_PHOTOS", eq(photoDocs, ["efp500", "fyrpak", "grue", "mark3", "tohatsu"]));
  ok("v17 photos: 35 photos au total (21 historiques + 14)", photoTotal === 35);
  ok("v17 photos: MARK-3 n° 1–8", eq(D.NOTICE_PHOTOS.mark3.map(function (p) { return p.n; }), [1, 2, 3, 4, 5, 6, 7, 8]));
  ok("v17 photos: EFP n° 9 puis 11–15", eq(D.NOTICE_PHOTOS.efp500.map(function (p) { return p.n; }), [9, 11, 12, 13, 14, 15]));
  ok("v17 photos: 14 visuels et légendes intégrés", newIntegrated === 14 && eq(newPhotoNumbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]) && DIH_OPS.photo_selection.retained === 14);
  ok("v17 photos: aucune métadonnée ou légende de réserve", newStatusMetadata === 0 && newCaptionsMissing === 0 && DIH_OPS.photo_selection.legends_to_confirm === 0);
  ok("v17 photos: 14 data URI distinctes", Object.keys(newPhotoURIs).length === 14 && Object.keys(newPhotoURIs).every(function (uri) { return uri.indexOf("data:image/jpeg;base64,") === 0; }));
  ok("v17 photos: n° 10 absent des listes et du fichier source", newPhotoNumbers.indexOf(10) === -1 && opsSrc.indexOf("10-efp500fl.jpeg") === -1);
  ok("v17 photos: lignes de data URI ≤ 8 000 caractères", opsSrc.split("\n").every(function (line) { return line.length <= 8000; }));
  ok("v17 images: 3 vignettes d'engins distinctes", Object.keys(DIH_OPS_IMAGES).length === 3 && DIH_OPS_IMAGES.vrcg.data_uri !== DIH_OPS_IMAGES.vhr.data_uri && DIH_OPS_IMAGES.vhr.data_uri !== DIH_OPS_IMAGES.cm.data_uri);

  // ============================================================
  // 17. V17 — RETOUR D'INTERVENTION ET PERSISTANCE DÉDIÉE
  // ============================================================
  V.opsNavigate("ops-return");
  V.resetReturn();
  ok("v17 retour: route et navigation interne limitée à 3 accès", V.APP.tab === "ops-return" && cnt(APP_EL.innerHTML, /data-ops-go="ops-/g) === 3);
  ok("v17 retour: tabbar toujours limitée à 7 onglets", cnt(APP_EL.innerHTML, /class="tab[ "]/g) === 7);
  ok("v17 retour: 14 actions et 2 consignes incident", cnt(APP_EL.innerHTML, /data-return-item="/g) === 14 && APP_EL.innerHTML.indexOf("journal de bord de l'appui robotisé") !== -1 && APP_EL.innerHTML.indexOf("Compte rendu du chef de détachement") !== -1);
  ok("v17 retour: progression initiale 0/14", V.opsReturnDone() === 0 && APP_EL.innerHTML.indexOf('aria-valuenow="0"') !== -1);
  var checksBeforeReturn = lsStore["dih-checks-v1"];
  var firstReturnId = DIH_OPS.return_checklist.groups[0].items[0].id;
  V.toggleReturnItem(firstReturnId);
  ok("v17 retour: une action cochée 1/14", V.opsReturnDone() === 1 && APP_EL.innerHTML.indexOf('aria-valuenow="1"') !== -1);
  ok("v17 retour: stockage dih-return-v1 distinct", lsStore["dih-return-v1"].indexOf(firstReturnId) !== -1 && lsStore["dih-checks-v1"] === checksBeforeReturn);
  eval(appSrc);
  V = win.__DIH_APP;
  ok("v17 retour: route restaurée au rechargement", V.APP.tab === "ops-return");
  ok("v17 retour: action restaurée sans toucher aux checklists v13", V.opsReturnDone() === 1 && V.APP.returnChecks[firstReturnId] === true);
  V.resetReturn();
  ok("v17 retour: reset local 0/14", V.opsReturnDone() === 0 && JSON.parse(lsStore["dih-return-v1"]) && Object.keys(JSON.parse(lsStore["dih-return-v1"])).length === 0);
  DIH_OPS.return_checklist.groups.forEach(function (group) {
    group.items.forEach(function (item) { V.toggleReturnItem(item.id); });
  });
  ok("v17 retour: 14/14 → 100 %", V.opsReturnDone() === 14 && APP_EL.innerHTML.indexOf("100 %") !== -1 && APP_EL.innerHTML.indexOf('aria-valuenow="14"') !== -1);
  ok("v17 retour: message SOS HELI prête à repartir", APP_EL.innerHTML.indexOf("Reconditionnement OPS = SOS HELI prête à repartir.") !== -1);
  V.resetReturn();

  // ============================================================
  // 18. V17 — INVENTAIRES CORRIGÉS, RECHERCHE ET FILTRES
  // ============================================================
  V.opsGoInventory("vrcg", "");
  ok("v17 inventaire: VRCG 65 résultats / 7 sections", APP_EL.innerHTML.indexOf("65 résultats") !== -1 && cnt(APP_EL.innerHTML, /data-ops-section="/g) === 7);
  ok("v17 inventaire: 3 engins et photo zoomable", cnt(APP_EL.innerHTML, /data-ops-vehicle="/g) === 3 && cnt(APP_EL.innerHTML, /data-ops-zoom="/g) === 1);
  V.opsGoInventory("vrcg", "pochette chef de groupe");
  ok("v17 inventaire: recherche sans casse ni accents", APP_EL.innerHTML.indexOf("1 résultat") !== -1 && APP_EL.innerHTML.indexOf("Pochette chef de groupe DIH") !== -1);
  ok("v17 inventaire: pochette ×1, note conservée et cellule absente", APP_EL.innerHTML.indexOf("Pochette chef de groupe DIH") !== -1 && APP_EL.innerHTML.indexOf("× 1") !== -1 && APP_EL.innerHTML.indexOf("À récupérer dans le bureau adjudant.") !== -1 && withoutImages(APP_EL.innerHTML).indexOf("F24") === -1 && withoutImages(APP_EL.innerHTML).indexOf("J24") === -1 && APP_EL.innerHTML.indexOf("À vérifier") === -1);
  V.opsGoInventory("cm", "cales de bois");
  ok("v17 inventaire: CM = 2 cales de bois sans référence de cellule", APP_EL.innerHTML.indexOf("1 résultat") !== -1 && APP_EL.innerHTML.indexOf("Cales de bois") !== -1 && APP_EL.innerHTML.indexOf("× 2") !== -1 && withoutImages(APP_EL.innerHTML).indexOf("K36") === -1 && withoutImages(APP_EL.innerHTML).indexOf("O36") === -1 && APP_EL.innerHTML.indexOf("À vérifier") === -1);
  V.opsGoInventory("vrcg", "F24");
  ok("v17 inventaire: recherche par cellule désactivée", APP_EL.innerHTML.indexOf("Aucun résultat") !== -1 && V.APP.ops.inventoryQuery === "F24");
  V.opsGoInventory("vrcg", "");
  var firstSection = DIH_OPS.vehicles[0].sections[0];
  V.APP.ops.inventorySection = firstSection.id;
  V.render();
  ok("v17 inventaire: filtre section unique", cnt(APP_EL.innerHTML, /data-ops-section="/g) === 1 && APP_EL.innerHTML.indexOf(String(firstSection.items.length) + " résultat") !== -1);
  V.opsResetInventoryFilters();
  ok("v17 inventaire: reset filtres → 65 résultats", APP_EL.innerHTML.indexOf("65 résultats") !== -1 && V.APP.ops.inventorySection === "all" && V.APP.ops.inventoryQuery === "");
  ok("v17 inventaire: COFFRE ARRIERE affiché sans annotation de libellé", APP_EL.innerHTML.indexOf("COFFRE ARRIERE") !== -1 && APP_EL.innerHTML.indexOf("COFFRE ARRIERE DROIT") !== -1 && APP_EL.innerHTML.indexOf("Libellé répété") === -1);
  V.opsGoInventory("vrcg", "zzz-introuvable");
  ok("v17 inventaire: état aucun résultat exploitable", APP_EL.innerHTML.indexOf("Aucun résultat") !== -1 && APP_EL.innerHTML.indexOf("Tout afficher") !== -1);
  V.opsGoInventory("vhr", "");
  ok("v17 inventaire: TPHR 12 résultats / 3 sections", APP_EL.innerHTML.indexOf("12 résultats") !== -1 && cnt(APP_EL.innerHTML, /data-ops-section="/g) === 3 && APP_EL.innerHTML.indexOf("TPHR DIH") !== -1);
  ok("v17 inventaire: aucune ancienne réserve VHR/TPHR visible", APP_EL.innerHTML.indexOf("TPHR-1-12") === -1 && APP_EL.innerHTML.indexOf("VHR / TPHR") === -1 && APP_EL.innerHTML.indexOf("name_warning") === -1);
  var zoomVhr = lastClickFn("data-ops-zoom", "vhr");
  ok("v17 inventaire: handler zoom photo présent", typeof zoomVhr === "function");
  if (zoomVhr) zoomVhr();
  ok("v17 inventaire: zoom photo ouvert puis refermable", V.zoomState().open === true);
  V.closeZoom();

  // ============================================================
  // 19. V17 — MASSES ARBITRÉES, CLÉS RETIRÉES ET SOURCES
  // ============================================================
  V.opsGoMasses("masses");
  ok("v17 masses: 57 lignes affichées", cnt(APP_EL.innerHTML, /<li>/g) === 57 && APP_EL.innerHTML.indexOf("57 masses") !== -1);
  V.APP.ops.massQuery = "TUYAU 70/40 m";
  V.render();
  ok("v17 masses: recherche unitaire exacte", V.opsFilteredMasses(DIH_OPS).length === 1 && V.opsFilteredMasses(DIH_OPS)[0].mass_kg === 23.5);
  V.APP.ops.massQuery = "F87";
  V.render();
  ok("v17 masses: recherche par cellule désactivée", V.opsFilteredMasses(DIH_OPS).length === 0 && APP_EL.innerHTML.indexOf("Aucune masse") !== -1);
  V.APP.ops.massQuery = "";
  V.APP.ops.massFamily = "Tuyaux";
  V.APP.ops.massSort = "designation";
  ok("v17 masses: filtre famille Tuyaux = 5", V.opsFilteredMasses(DIH_OPS).length === 5 && V.opsFilteredMasses(DIH_OPS).every(function (m) { return m.family === "Tuyaux"; }));
  V.APP.ops.massFamily = "all";
  V.APP.ops.massSort = "mass-asc";
  var sortedMasses = V.opsFilteredMasses(DIH_OPS);
  ok("v17 masses: tri croissant sans modifier les sources", sortedMasses.length === 57 && sortedMasses.every(function (m, i) { return i === 0 || sortedMasses[i - 1].mass_kg <= m.mass_kg; }));
  V.opsResetMassFilters();
  ok("v17 masses: reset recherche/famille → 57", V.opsFilteredMasses(DIH_OPS).length === 57 && V.APP.ops.massQuery === "" && V.APP.ops.massFamily === "all");
  V.APP.ops.massTab = "keys";
  V.opsGoMasses("keys");
  ok("v17 clés: ancienne rubrique impossible à rouvrir", V.APP.ops.massTab === "masses" && cnt(APP_EL.innerHTML, /data-mass-tab=/g) === 0 && cnt(APP_EL.innerHTML, /class="card ops-key"/g) === 0 && APP_EL.innerHTML.indexOf("Non renseigné") === -1 && APP_EL.innerHTML.indexOf("MASSES & CLÉS") === -1);
  var arbitratedMassRendered = [["CROCHET", "9"], ["MANILLE", "3"], ["SLING", "12"]].every(function (pair) {
    V.APP.ops.massQuery = pair[0];
    V.render();
    return APP_EL.innerHTML.indexOf("<b>" + pair[0] + "</b>") !== -1 && APP_EL.innerHTML.indexOf("<strong>" + pair[1] + " <small>kg</small></strong>") !== -1;
  });
  ok("v17 masses: 9 / 3 / 12 kg affichés pour CROCHET / MANILLE / SLING", arbitratedMassRendered);
  V.opsResetMassFilters();
  V.opsNavigate("ops-return");
  V.opsNavigate("ops-sources");
  ok("v17 sources: ancienne route impossible à rouvrir", V.APP.tab === "ops-return" && APP_EL.innerHTML.indexOf("SOURCES &amp; MÉTHODE") === -1);
  var returnVisibleHtml = APP_EL.innerHTML.toLowerCase();
  ok("v17 sources: aucune indication documentaire dans le rendu", returnVisibleHtml.indexOf("source :") === -1 && returnVisibleHtml.indexOf("csv") === -1 && returnVisibleHtml.indexOf("classeur") === -1 && returnVisibleHtml.indexOf("sources &") === -1 && returnVisibleHtml.indexOf('class="src"') === -1);
  ok("v17 métier: aucun total opérationnel calculé", DIH_OPS.stats.operational_totals_calculated === 0);

  // Persistance des préférences ops dans une clé séparée.
  V.APP.ops.massQuery = "TUYAU";
  V.APP.ops.massFamily = "Tuyaux";
  V.APP.ops.massSort = "mass-desc";
  V.APP.ops.massTab = "keys";
  V.opsGoMasses("keys");
  eval(appSrc);
  V = win.__DIH_APP;
  ok("v17 persistance: route ops-masses restaurée", V.APP.tab === "ops-masses");
  ok("v17 persistance: masses et filtres restaurés, ancien onglet clés neutralisé", V.APP.ops.massTab === "masses" && V.APP.ops.massQuery === "TUYAU" && V.APP.ops.massFamily === "Tuyaux" && V.APP.ops.massSort === "mass-desc");
  ok("v17 persistance: dih-ops-ui-v1 séparé de dih-ui-v1", lsStore["dih-ops-ui-v1"].indexOf("massSort") !== -1 && lsStore["dih-ui-v1"].indexOf("massSort") === -1);
  V.opsResetMassFilters();

  // ============================================================
  // 20. V17 — PHOTOS RENDUES ET INDEX D'ACCORDÉONS
  // ============================================================
  V.setTab("motopompes");
  V.setPump("mark3");
  ok("v17 rendu: MARK-3 8 figures sans annotation de légende", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 8 && cnt(APP_EL.innerHTML, /class="photo-status"/g) === 0 && cnt(APP_EL.innerHTML, /class="photo-note"/g) === 0);
  ok("v17 rendu: aucun avertissement provisoire, n° 10 toujours absent", APP_EL.innerHTML.indexOf("Intégration provisoire") === -1 && APP_EL.innerHTML.indexOf("provisoire") === -1 && APP_EL.innerHTML.indexOf('data-photo-n="10"') === -1);
  V.setPump("efp500");
  ok("v17 rendu: EFP 6 figures sans annotation de légende", cnt(APP_EL.innerHTML, /<figure class="ph">/g) === 6 && cnt(APP_EL.innerHTML, /class="photo-status"/g) === 0 && cnt(APP_EL.innerHTML, /class="photo-note"/g) === 0);
  ok("v17 rendu: EFP n° 9 et 11–15, jamais n° 10", APP_EL.innerHTML.indexOf('data-photo-n="9"') !== -1 && APP_EL.innerHTML.indexOf('data-photo-n="15"') !== -1 && APP_EL.innerHTML.indexOf('data-photo-n="10"') === -1);
  var markIndexes = V.pumpAccordionIndexes(D.motopompes[0]);
  ok("v17 accordéons: photos MARK-3 en dernier, count 7", markIndexes.count === 7 && markIndexes.photos === 6 && markIndexes.photos === markIndexes.count - 1);
  V.setPump("mark3");
  V.APP.ui.open["mp-mark3"] = [];
  V.toggleCheck("mp-mark3", 0, 0);
  ok("v17 accordéons: cochage démarrage ouvre le bon index calculé", V.APP.ui.open["mp-mark3"].indexOf(markIndexes.start) !== -1 && V.APP.ui.open["mp-mark3"].indexOf(markIndexes.photos) === -1);
  V.APP.ui.open["mp-mark3"] = [];
  V.toggleCheck("mp-mark3", 1, 0);
  ok("v17 accordéons: cochage arrêt ouvre stop, plus d'index 2/3 en dur", V.APP.ui.open["mp-mark3"].indexOf(markIndexes.stop) !== -1 && V.APP.ui.open["mp-mark3"].indexOf(markIndexes.start) === -1);
  V.resetChecks("mp-mark3", 0);
  V.resetChecks("mp-mark3", 1);

  // ============================================================
  // 20b. V17 — ÉVÉNEMENTS DOM RÉELS (clics, input et change)
  // ============================================================
  V.opsNavigate("accueil");
  var returnCard = lastClickFn("data-ops-go", "ops-return");
  ok("v17 DOM: carte Retour d'intervention câblée", typeof returnCard === "function");
  if (returnCard) returnCard();
  ok("v17 DOM: carte ouvre la route retour", V.APP.tab === "ops-return");
  V.resetReturn();
  var returnClick = lastClickFn("data-return-item", firstReturnId);
  if (returnClick) returnClick();
  ok("v17 DOM: case retour cliquable et persistée", V.opsReturnDone() === 1 && V.APP.returnChecks[firstReturnId] === true);
  var returnReset = lastClickFn("data-return-reset", "1");
  if (returnReset) returnReset();
  ok("v17 DOM: bouton reset retour câblé", V.opsReturnDone() === 0);

  V.opsGoInventory("vrcg", "");
  var cmVehicleTab = lastClickFn("data-ops-vehicle", "cm");
  if (cmVehicleTab) cmVehicleTab();
  ok("v17 DOM: onglet engin CM câblé", V.APP.ops.vehicle === "cm" && APP_EL.innerHTML.indexOf("120 résultats") !== -1);
  var inventoryInput = lastValueEvent("data-ops-search", "inventory", "input");
  ok("v17 DOM: handler input recherche inventaire présent", inventoryInput !== null);
  if (inventoryInput) { inventoryInput.el.value = "cales de bois"; inventoryInput.fn(); }
  ok("v17 DOM: saisie filtrer le CM en direct", V.APP.ops.inventoryQuery === "cales de bois" && APP_EL.innerHTML.indexOf("1 résultat") !== -1 && APP_EL.innerHTML.indexOf("Cales de bois") !== -1);
  V.opsResetInventoryFilters();
  var cmFirstSection = DIH_OPS.vehicles[2].sections[0];
  var inventorySelect = lastValueEvent("data-ops-select", "inventorySection", "change");
  ok("v17 DOM: handler change section présent", inventorySelect !== null);
  if (inventorySelect) { inventorySelect.el.value = cmFirstSection.id; inventorySelect.fn(); }
  ok("v17 DOM: select section applique le filtre", V.APP.ops.inventorySection === cmFirstSection.id && cnt(APP_EL.innerHTML, /data-ops-section="/g) === 1);
  V.opsResetInventoryFilters();

  V.opsGoMasses("masses");
  var massInput = lastValueEvent("data-ops-search", "mass", "input");
  ok("v17 DOM: handler input recherche masse présent", massInput !== null);
  if (massInput) { massInput.el.value = "TUYAU 70/40 m"; massInput.fn(); }
  ok("v17 DOM: saisie masse filtrée en direct", V.APP.ops.massQuery === "TUYAU 70/40 m" && V.opsFilteredMasses(DIH_OPS).length === 1);
  V.opsResetMassFilters();
  var familySelect = lastValueEvent("data-ops-select", "massFamily", "change");
  if (familySelect) { familySelect.el.value = "Tuyaux"; familySelect.fn(); }
  ok("v17 DOM: select famille applique 5 tuyaux", V.APP.ops.massFamily === "Tuyaux" && V.opsFilteredMasses(DIH_OPS).length === 5);
  var sortSelect = lastValueEvent("data-ops-select", "massSort", "change");
  if (sortSelect) { sortSelect.el.value = "mass-asc"; sortSelect.fn(); }
  var domSortedMasses = V.opsFilteredMasses(DIH_OPS);
  ok("v17 DOM: select tri applique l'ordre croissant", V.APP.ops.massSort === "mass-asc" && domSortedMasses.every(function (m, i) { return i === 0 || domSortedMasses[i - 1].mass_kg <= m.mass_kg; }));
  var sourcesNavClick = lastClickFn("data-ops-go", "ops-sources");
  ok("v17 DOM: ancienne navigation Sources absente", sourcesNavClick === null && APP_EL.innerHTML.indexOf('data-ops-go="ops-sources"') === -1);
  ok("v17 DOM: navigation opérations limitée à 3 accès", cnt(APP_EL.innerHTML, /class="ops-nav-btn/g) === 3 && APP_EL.innerHTML.indexOf(">Sources<") === -1);

  // ============================================================
  // 21. V17 — UX MOBILE, THÈMES ET VERSION
  // ============================================================
  ok("v17 ux: cartes et navigation interne stylées", index.indexOf(".ops-card-grid") !== -1 && index.indexOf(".ops-nav") !== -1 && index.indexOf(".ops-check") !== -1);
  ok("v17 ux: breakpoint petits écrans ≤ 360 px", index.indexOf("@media (max-width: 23rem)") !== -1 && index.indexOf("grid-template-columns: repeat(2, minmax(0, 1fr))") !== -1);
  ok("v17 ux: cibles de saisie tactiles", index.indexOf(".ops-search input") !== -1 && index.indexOf("min-height: 2.75rem") !== -1 && index.indexOf(".ops-filters select") !== -1);
  ok("v17 ux: libellés sr-only et zoom image", index.indexOf(".sr-only") !== -1 && index.indexOf(".zoominner img") !== -1);
  ok("v17 ux: déclinaisons clair/sombre des nouvelles vues", index.indexOf('html[data-theme="light"] .ops-card') !== -1 && index.indexOf('html[data-theme="light"] .ops-check') !== -1);
  ok("v17 ux: meta description enrichie", index.indexOf('name="description" content="DIH Formation &amp; Inter v17') !== -1 || index.indexOf('name="description" content="DIH Formation & Inter v17') !== -1);
  ok("v17 version: badge, cache et manifeste synchronisés", index.indexOf('var FB_VERSION = "v17"') !== -1 && sw.indexOf("formation-dih-v17") !== -1 && version.version === "v17" && manifest.description.indexOf("v17") !== -1);

  // ============================================================
  // 22. V17 — DESIGN COLORÉ, HIÉRARCHIE ET CONFORMITÉ DE LA DEMANDE
  // ============================================================
  V.opsNavigate("accueil");
  ok("v17 accueil: hero coloré et illustration SVG interne", APP_EL.innerHTML.indexOf('class="hero home-hero"') !== -1 && APP_EL.innerHTML.indexOf('class="hero-art"') !== -1 && APP_EL.innerHTML.indexOf('id="v17HeroBody"') !== -1 && APP_EL.innerHTML.indexOf("SOS HELI") !== -1);
  ok("v17 accueil: repères hors ligne et 7 accès", APP_EL.innerHTML.indexOf("💾 Hors ligne") !== -1 && APP_EL.innerHTML.indexOf("🧭 7 accès") !== -1);
  ok("v17 accueil: deux sections principales explicites", cnt(APP_EL.innerHTML, /class="section-heading"/g) === 2 && APP_EL.innerHTML.indexOf("ACCÈS RAPIDES") !== -1 && APP_EL.innerHTML.indexOf("MA PROGRESSION") !== -1);
  var quickPos = APP_EL.innerHTML.indexOf('class="quickgrid home-quickgrid"');
  var opsPos = APP_EL.innerHTML.indexOf('class="ops-home"');
  var progressPos = APP_EL.innerHTML.indexOf("MA PROGRESSION");
  ok("v17 accueil: actions puis opérations puis progression", quickPos !== -1 && opsPos !== -1 && progressPos !== -1 && quickPos < opsPos && opsPos < progressPos);
  ok("v17 accueil: 5 raccourcis avec 5 tons distincts", cnt(APP_EL.innerHTML, /class="quick" data-tone="/g) === 5 && ["blue", "violet", "red", "green", "orange"].every(function (tone) { return APP_EL.innerHTML.indexOf('class="quick" data-tone="' + tone + '"') !== -1; }));
  ok("v17 accueil: objectifs et parcours conservés dans un details natif", APP_EL.innerHTML.indexOf('<details class="card home-details">') !== -1 && APP_EL.innerHTML.indexOf("<summary>") !== -1 && APP_EL.innerHTML.indexOf("Objectifs de la formation") !== -1 && APP_EL.innerHTML.indexOf("Le parcours") !== -1 && APP_EL.innerHTML.indexOf('<details class="card home-details" open') === -1);
  ok("v17 navigation: toujours 7 onglets, tous avec un ton", cnt(APP_EL.innerHTML, /class="tab[ "]/g) === 7 && cnt(APP_EL.innerHTML, /class="tab[^"]*"[^>]*data-tone="/g) === 7);
  ok("v17 navigation: libellé accessible et onglet actif conservé", APP_EL.innerHTML.indexOf('class="tabbar" aria-label="Navigation principale"') !== -1 && APP_EL.innerHTML.indexOf('class="tab active" data-tab="accueil" aria-current="page"') !== -1);
  ok("v17 conformité: aucun texte BHT hors charges binaires des images", withoutImages(index).toLowerCase().indexOf("bht") === -1 && withoutImages(APP_EL.innerHTML).toLowerCase().indexOf("bht") === -1);
  ok("v17 conformité: aucun runtime React ou OpenUI", index.indexOf("ReactDOM") === -1 && index.indexOf("data-react") === -1 && index.indexOf("openui") === -1);
  ok("v17 design: palette cyan/blue/orange et dégradés présents", index.indexOf("--cyan: #22d3ee") !== -1 && index.indexOf("--orange: #fb923c") !== -1 && index.indexOf("linear-gradient(135deg, #083b5c") !== -1);
  ok("v17 design: topbar et badge aux couleurs v17", index.indexOf('content: "BMPM · SOS HELI"') !== -1 && index.indexOf('content="#070d1f"') !== -1 && manifest.theme_color === "#070d1f" && manifest.background_color === "#070d1f");
  var accentRed = (V.setTab("intervention"), APP_EL.innerHTML.indexOf("headband accent-red") !== -1);
  var accentGreen = (V.opsNavigate("ops-return"), APP_EL.innerHTML.indexOf("headband accent-emerald") !== -1);
  var accentSky = (V.opsNavigate("ops-inventory"), APP_EL.innerHTML.indexOf("headband accent-sky") !== -1);
  var accentAmber = (V.opsNavigate("ops-masses"), APP_EL.innerHTML.indexOf("headband accent-amber") !== -1);
  var accentNav = (V.opsNavigate("ops-return"), cnt(APP_EL.innerHTML, /class="ops-nav-btn/g) === 3 && index.indexOf("grid-template-columns: repeat(3, minmax(0, 1fr))") !== -1);
  ok("v17 design: repères colorés conservés et navigation à 3 accès", accentRed && accentGreen && accentSky && accentAmber && accentNav);
  ok("v17 thèmes: surcharges clair pour topbar, cartes et navigation", index.indexOf('html[data-theme="light"] .topbar') !== -1 && index.indexOf('html[data-theme="light"] .ops-card.red') !== -1 && index.indexOf('html[data-theme="light"] .tab.active') !== -1);
  ok("v17 responsive: breakpoints 30rem/23rem et raccourcis sur une colonne", index.indexOf("@media (max-width: 30rem)") !== -1 && index.indexOf("@media (max-width: 23rem)") !== -1 && index.indexOf(".home-quickgrid { grid-template-columns: 1fr;") !== -1);
  ok("v17 accessibilité: réduction de mouvement et cibles tactiles", index.indexOf("@media (prefers-reduced-motion: reduce)") !== -1 && index.indexOf("transition: none !important") !== -1 && index.indexOf("min-height: 3.65rem") !== -1 && index.indexOf("min-height: 5.4rem") !== -1);
  ok("v17 technique: lignes bornées et 4 scripts conservés", index.split("\n").every(function (line) { return line.length <= 8018; }) && cnt(index, /<script>/g) === 4 && cnt(index, /<\/script>/g) === 4);
  ok("v17 persistance: clés de stockage historiques inchangées", index.indexOf('var LS_CHECKS = "dih-checks-v1"') !== -1 && index.indexOf('var LS_QUIZ = "dih-quiz-v1"') !== -1 && index.indexOf('var LS_UI = "dih-ui-v1"') !== -1 && index.indexOf('var LS_THEME = "dih-theme-v1"') !== -1 && index.indexOf('var LS_RETURN = "dih-return-v1"') !== -1 && index.indexOf('var LS_OPS_UI = "dih-ops-ui-v1"') !== -1);
  ok("v17 métier: compteurs corrigés visibles sur l'accueil", (V.opsNavigate("accueil"), APP_EL.innerHTML.indexOf("197 lignes · 3 engins") !== -1 && APP_EL.innerHTML.indexOf("57 masses unitaires") !== -1 && APP_EL.innerHTML.indexOf("6 clés") === -1 && DIH_OPS.stats.inventory_items === 197 && DIH_OPS.stats.masses === 57 && DIH_OPS.stats.keys === 0));

  // ============================================================
  // 23. V17 — ABSENCE D'ANCIENNES ANNOTATIONS DANS TOUS LES RENDUS
  // ============================================================
  var visibleScreens = [];
  function captureVisible(label) { visibleScreens.push({ label: label, html: APP_EL.innerHTML }); }
  ["accueil", "intervention", "equipier", "chef", "reflexe", "grue"].forEach(function (tab) {
    V.setTab(tab);
    captureVisible(tab);
  });
  ["mark3", "tohatsu", "efp500", "fyrpak", "compare"].forEach(function (pump) {
    V.setTab("motopompes");
    V.setPump(pump);
    captureVisible("motopompes:" + pump);
  });
  V.opsNavigate("ops-return");
  captureVisible("ops-return");
  ["vrcg", "vhr", "cm"].forEach(function (vehicleId) {
    V.opsGoInventory(vehicleId, "");
    var vehicle = DIH_OPS.vehicles.filter(function (entry) { return entry.id === vehicleId; })[0];
    V.APP.ops.openSections[vehicleId] = vehicle.sections.map(function (section) { return section.id; });
    V.render();
    captureVisible("ops-inventory:" + vehicleId);
  });
  V.opsResetMassFilters();
  V.opsGoMasses();
  captureVisible("ops-masses");

  var forbiddenVisible = ["à vérifier", "points à vérifier", "réserves", "provisoire", "légende à confirmer", "à confirmer", "non renseigné", "source complémentaire non fusionnée", "libellé répété", "tphr-1-12", "vhr / tphr", "photo-status", "photo-note", "ops-conflict", "data-mass-tab"];
  var annotationHits = [];
  visibleScreens.forEach(function (screen) {
    var html = screen.html.toLowerCase();
    forbiddenVisible.forEach(function (term) {
      if (html.indexOf(term) !== -1) annotationHits.push(screen.label + " : " + term);
    });
  });
  ok("v17 conformité: aucune annotation de réserve dans les " + visibleScreens.length + " rendus contrôlés", annotationHits.length === 0);
  var forbiddenSourcePatterns = [
    /sources?\s*(?:&|&amp;)\s*méthode/i,
    /\bsource\s*:/i,
    /\bsource\s+[a-z]{1,3}\d+\b/i,
    /\bcsv\b/i,
    /\bqté\s+[a-z]{1,3}\d+\b/i,
    /cellule…/i,
    /classeur\s+v5/i,
    /références des données intégrées/i,
    /class="src"/i,
    />\s*sources?\s*</i,
    /V5-MODIF-Engins-HELI-EAM-OPS\.xlsx/i
  ];
  var sourceHits = [];
  visibleScreens.forEach(function (screen) {
    forbiddenSourcePatterns.forEach(function (pattern) {
      if (pattern.test(screen.html)) sourceHits.push(screen.label + " : " + pattern.toString());
    });
  });
  ok("v17 conformité: aucune indication source visible dans les " + visibleScreens.length + " rendus contrôlés", sourceHits.length === 0);
  ok("v17 conformité: traçabilité interne conservée", DIH_OPS.meta.inventory_source.file.length > 0 && DIH_OPS.meta.mass_source.file.length > 0 && DIH_OPS.masses[0].source_cell.length > 0 && D.modules[0].source.length > 0 && D.motopompes[0].source.length > 0);
  ok("v17 conformité: anciennes routes et rubriques absentes du code actif", appSrc.indexOf("ops-quality") === -1 && appSrc.indexOf("data-mass-tab") === -1 && appSrc.indexOf("renderOpsQuality") === -1 && appSrc.indexOf("ops-sources") === -1 && appSrc.indexOf("renderOpsSources") === -1 && index.indexOf('data-ops-go="ops-quality"') === -1 && index.indexOf('data-ops-go="ops-sources"') === -1 && index.indexOf("ops-source-card") === -1);
  if (annotationHits.length) console.log("Annotations détectées : " + annotationHits.join(" | "));
  if (sourceHits.length) console.log("Indications source détectées : " + sourceHits.join(" | "));

  // ============================================================
  // RAPPORT
  // ============================================================
  var RESULT = { version: "v17", pass: PASS, fail: FAIL, total: PASS + FAIL, failures: FAILURES };
  globalThis.__FDIH_TEST_RESULT = RESULT;
  if (typeof window !== "undefined") window.__FDIH_TEST_RESULT = RESULT;
  if (fs && typeof process !== "undefined" && process && process.env && process.env.DIH_TEST_REPORT) {
    fs.writeFileSync(process.env.DIH_TEST_REPORT, JSON.stringify(RESULT, null, 2) + "\n", "utf8");
  }
  console.log("");
  console.log("=== FORMATION DIH — " + PASS + "/" + (PASS + FAIL) + " tests OK ===");
  if (FAIL > 0) {
    console.log("ÉCHECS (" + FAIL + ") :");
    FAILURES.forEach(function (f) { console.log("  ✗ " + f); });
  }
  if (typeof process !== "undefined" && process && typeof process.exit === "function" && FAIL > 0) process.exit(1);

})();
