// Test (25/12) : la barre à trois onglets, la Bibliothèque, les glissés, et « Tout compléter » du Studio (12-studio8-completer.js) avec un
// faux partage et un faux retour de Claude, sur un iPhone 13 simulé. node dessin/test-completer.js ; CAPTURES=<dossier> : des captures.
const { chromium, devices } = require("playwright");
const { serveur } = require("./test-outils.js");
const CAP = process.env.CAPTURES;
let rates = 0;
(async () => {
  const srv = await serveur(__dirname);
  const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const x = await b.newContext({ ...devices["iPhone 13"], defaultBrowserType: void 0, deviceScaleFactor: 2 });
  const p = await x.newPage();
  const E = [];
  p.on("pageerror", (e) => E.push(e.message));
  const O = (n, c2, d) => (c2 || rates++, console.log(c2 ? "OK" : "RATÉ", n, c2 ? "" : JSON.stringify(d)));
  const ev = (f, a) => p.evaluate(f, a);
  const w = (t) => p.waitForTimeout(t);
  const S = (n) => CAP ? p.screenshot({ path: CAP + "/v-" + n + ".png" }) : null;
  const pret = async () => {
    await p.waitForFunction(() => window.VIS && window.VIS.info, null, { timeout: 6e4 });
    await w(700);
  };
  const cdp = await x.newCDPSession(p);
  const gl = async (x0, y0, x1, y1) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + (x1 - x0) * i / 10, y: y0 + (y1 - y0) * i / 10 }] });
      await w(20);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await w(700);
  };
  const ou = () => ev(() => ({ u: location.pathname.split("/").pop(), h: location.hash, acc: !!document.querySelector("#accueil") && !document.querySelector("#accueil").hidden, cl: document.body.className, seg: [...document.querySelectorAll(".asegs button.actif")].map((b2) => b2.id).join(), segs: [...document.querySelectorAll(".asegs button")].map((b2) => b2.textContent).join() }));
  await p.goto(base + "index.html");
  await pret();
  let o = await ou();
  O("barre", o.segs === "Accueil,Studio,Direct" && o.seg === "aaccueil", o);
  await S("accueil");
  await p.tap("#abib3d");
  await w(900);
  o = await ou();
  O("tuile 3D", !o.acc && o.seg === "aaccueil", o);
  await S("3d");
  await gl(330, 60, 60, 64);
  o = await ou();
  O("3D gauche: rebond", !o.acc && o.u === "index.html" && !/studio/.test(o.cl), o);
  await gl(60, 60, 330, 64);
  o = await ou();
  O("3D droite: Accueil", o.acc, o);
  await gl(330, 60, 60, 64);
  o = await ou();
  O("Accueil gauche: Studio", /studio/.test(o.cl) && o.seg === "astudio", o);
  await p.tap("#adirect");
  await w(900);
  o = await ou();
  O("Direct", o.seg === "adirect", o);
  await S("direct");
  await gl(60, 300, 330, 304);
  const o1 = await ou();
  await p.tap("#adirect");
  await w(500);
  const y = await ev(() => {
    const d = document.querySelector("#direct").getBoundingClientRect();
    return d.top + 12;
  });
  await gl(60, y, 330, y + 2);
  o = await ou();
  O("Direct droite: Studio", o.seg === "astudio", [o1, o]);
  await p.tap("#aaccueil");
  await w(500);
  await Promise.all([p.waitForNavigation(), p.tap("#abib2d")]);
  await p.waitForFunction(() => window.PLANCHE && window.PLANCHE.pret);
  await w(700);
  o = await ou();
  O("2D", o.u === "planche.html" && o.segs === "Accueil,Studio,Direct" && o.seg === "aaccueil", o);
  await S("2d");
  await gl(330, 60, 60, 64);
  o = await ou();
  O("2D gauche: rebond", o.u === "planche.html", o);
  await gl(60, 60, 330, 64);
  await pret();
  o = await ou();
  O("2D droite: Accueil", o.u === "index.html" && o.acc, o);
  await p.goto("about:blank");
  await p.goto(base + "index.html#p3");
  await pret();
  o = await ou();
  O("ancien lien #p3", o.h === "#p3" && !o.acc, o);
  await ev(() => {
    const Z = VIS.studio;
    localStorage.setItem("atelier.studio", JSON.stringify({ v: 1, ex: 2, oublies: [], cartes: [{ id: "SPHARE", nom: "Tour du dragon", etape: 1, qui: "pote", refs: [] }, { id: "SVIEUX", nom: "Ancien final", etape: 5 }, { id: "SMAIN1", nom: "Pont", etape: 2, maquette: { v: 1, pieces: [{ id: "p1", nom: "à la main", f: "cube", p: [0, 0.5, 0], r: [0, 0, 0], s: [1, 1, 1], c: "#cccccc", mat: "pierre", niv: 1 }], groupes: [] }, modele: { v: 1, pieces: [{ id: "p1", nom: "à la main", f: "cube", p: [0, 0.5, 0], r: [0, 0, 0], s: [1, 1, 1], c: "#cccccc", mat: "pierre", niv: 1 }], groupes: [] } }] }));
    Z.STU.data = null;
    Z.lire();
    Z.maj && Z.maj();
  });
  O("carte à l’ancienne étape Maquette: passe à 3D/Modèle, blocs gardés", await ev(() => {
    const c2 = VIS.studio.lire().cartes.find((x2) => x2.id === "SMAIN1");
    return VIS.studio.lire().cartes.find((x2) => x2.id === "SVIEUX").etape === 6 && c2.etape === 3 && c2.maquette.pieces.length === 1;
  }));
  await p.tap("#astudio");
  await w(500);
  O("six colonnes, sans Maquette, avec Test et Final", await ev(() => [...document.querySelectorAll("#stcols .stch span")].map((x2) => x2.textContent).join() === "Commande,2D/Concept,3D/Modèle,Animation,Test,Final"));
  await S("tableau");
  const ouvrir = async (id, e) => {
    await ev(([id2, e2]) => {
      const b2 = document.querySelector("#stcols .stcol[data-e=" + e2 + "] .stcarte[data-id=" + id2 + "]");
      b2.click();
    }, [id, e]);
    await w(300);
    if (await p.locator("#stetape").isHidden()) {
      await ev(([id2, e2]) => document.querySelector("#stcols .stcol[data-e=" + e2 + "] .stcarte[data-id=" + id2 + "]").click(), [id, e]);
      await w(400);
    }
  };
  await ouvrir("SPHARE", "concept");
  await S("concept");
  await p.tap("#sttout");
  await w(500);
  O("sans dessin: bloqué", await p.locator("#stcompleter").isDisabled(), 0);
  await ev(() => {
    VIS.studio.lire().cartes.find((c2) => c2.id === "SPHARE").refs = [{ id: "x" }];
  });
  await ev(() => document.querySelector("#stfeuille .stfent button").click());
  await p.tap("#sttout");
  await w(500);
  await S("cocher");
  O("deux cochées", await p.locator(".stcoche.on").count() === 2);
  await p.tap(".stcoche[data-k=modele]");
  O("sans modèle: pas d’animation", await p.locator(".stcoche.on").count() === 0);
  await p.tap(".stcoche[data-k=animation]");
  O("animation ramène le modèle", await p.locator(".stcoche.on").count() === 2);
  await ev(() => {
    window.__m = [];
    navigator.canShare = () => true;
    navigator.share = async (d) => {
      __m.push(d.text);
    };
  });
  await p.tap("#stcompleter");
  await w(700);
  let m = await ev(() => __m[0]);
  O("message envoyé", /complète : 3D\/Modèle, Animation/.test(m) && /Arrête-toi après 3D\/Modèle/.test(m) && /\.retour/.test(m) && !/direct=|DIRECT_CODE/.test(m), m);
  const pc = (n, s) => ({ id: n, nom: n, f: "cube", p: [0, s[1] / 2, 0], r: [0, 0, 0], s, c: "#9aa1ad", mat: "pierre", niv: 1 });
  const ret = async (r) => {
    await ev((r2) => {
      const Z = VIS.studio, k = "studio.moulin-a-vent";
      MODELS[k].retour = r2;
      Z.STU.data = null;
      Z.lire();
      Z.maj();
    }, r);
  };
  await ret({ carte: "SPHARE", n: 1, etapes: ["modele"], modele: { v: 1, pieces: [pc("p1", [2, 4, 2]), pc("p2", [3, 0.6, 3])], groupes: [] } });
  await w(300);
  let c = await ev(() => VIS.studio.lire().cartes.find((c2) => c2.id === "SPHARE"));
  O("modèle rendu, à valider", c.etape === 3 && c.faitpar.modele.ok === 0 && c.modele.pieces.length === 2, c);
  await ret({ carte: "SMAIN1", n: 1, etapes: ["modele"], modele: { v: 1, pieces: [pc("p1", [2, 4, 2]), pc("p2", [3, 0.6, 3])], groupes: [] } });
  c = await ev(() => VIS.studio.lire().cartes.find((c2) => c2.id === "SMAIN1"));
  O("fait à la main: gardé", c.modele.pieces.length === 1 && !c.faitpar, c);
  await ev(() => document.querySelector("#stetape .stret").click());
  await w(300);
  await ev(() => {
    document.querySelector("#stcols").scrollLeft = 140;
  });
  await w(300);
  await S("avalider");
  await ouvrir("SPHARE", "modele");
  await w(800);
  await S("valider");
  await p.tap("#stvalok");
  await w(700);
  m = await ev(() => __m[1]);
  O("valider: la suite part", /Je valide 3D\/Modèle\. Continue : Animation/.test(m || ""), m);
  c = await ev(() => VIS.studio.lire().cartes.find((c2) => c2.id === "SPHARE"));
  O("validée", c.faitpar.modele.ok > 0 && await p.locator("#stvalider").isHidden(), c.faitpar);
  await ret({ carte: "SPHARE", n: 2, etapes: ["animation"], modele: { v: 1, pieces: [pc("p1", [2, 4, 2])], groupes: [{ id: "g1", nom: "g", membres: ["p1"] }], parties: [{ g: "g1", nom: "a", pivot: [0, 0, 0], mouv: [] }] } });
  c = await ev(() => VIS.studio.lire().cartes.find((c2) => c2.id === "SPHARE"));
  O("animation rendue, modèle resté validé", c.etape === 4 && c.faitpar.animation.ok === 0 && c.faitpar.modele.ok > 0 && c.modele.pieces.length === 2, c);
  O("débordement", await ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await ev(() => {
    const a = document.querySelector("#stetape .stret");
    a && a.click();
  });
  await w(300);
  await ouvrir("SMAIN1", "modele");
  await w(500);
  await p.locator("#smvoirmaquette").scrollIntoViewIfNeeded();
  await S("ancienne");
  await p.tap("#smvoirmaquette");
  await w(500);
  O("l’ancienne maquette se revoit", await ev(() => document.querySelector("#stetape").dataset.e === "maquette" && VIS.studio.pieces().length === 1));
  await p.tap("#smrevenir");
  await w(400);
  O("retour au 3D/Modèle", await ev(() => document.querySelector("#stetape").dataset.e === "modele"));
  await ev(() => VIS.studio.etape("STMOUL", 5));
  await w(900);
  O("Test : six contrôles", await p.locator("#sjverifs .sjverif").count() === 6);
  await S("test");
  await p.locator("#sjessai").scrollIntoViewIfNeeded();
  await S("test-bas");
  await p.tap("#sjessai");
  O("Essai en direct : la demande déjà écrite", await p.locator("#stfeuille textarea").inputValue() === "Lance un essai dans le Direct." && !await p.locator("#stenvoi").isDisabled());
  await ev(() => document.querySelector("#stfeuille .stfent button").click());
  await ev(() => {
    VIS.studio.lire().cartes.find((x2) => x2.id === "STMOUL").etape = 5;
    VIS.studio.etape("STMOUL", 5);
  });
  await w(400);
  await p.locator("#sjfini").scrollIntoViewIfNeeded();
  await p.tap("#sjfini");
  await w(500);
  O("Test fini : la carte passe à Final, l’envoi est là", await ev(() => VIS.studio.lire().cartes.find((x2) => x2.id === "STMOUL").etape === 6 && document.querySelector("#stetape").dataset.e === "jeu" && !!document.querySelector("#sjenvoyer") && !document.querySelector("#sjessai")));
  await w(700);
  await S("final");
  O("aucune erreur", !E.length, E);
  await b.close();
  process.exit(rates ? 1 : 0);
})().catch((e) => {
  console.log("STOP", e.message.slice(0, 500));
  process.exit(1);
});
