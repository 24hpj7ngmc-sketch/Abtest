// Test (25/12) : la barre à quatre onglets, la Bibliothèque, les glissés et la page vue au milieu de chaque geste, sur un iPhone 13 simulé.
// PARTIE=gestes, PARTIE=2d et PARTIE=milieu : les trois parts, à lancer en même temps (sans PARTIE, tout) ; CAPTURES=<dossier> : des captures.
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
  const cols = (v) => ev((v2) => {
    const c2 = document.querySelector("#stcols");
    if (v2 !== undefined) c2.scrollLeft = v2;
    return [Math.round(c2.scrollLeft), c2.scrollWidth - c2.clientWidth];
  }, v);
  const barre = await ev(() => {
    const r = document.querySelector("#ahaut .asegs").getBoundingClientRect();
    return r.top + r.height / 2;
  });
  if (!["milieu", "2d"].includes(process.env.PARTIE)) {
  O("barre", o.segs === "Accueil,Direct,Studio,Bibliothèque" && o.seg === "aaccueil", o);
  await S("accueil");
  await p.tap("#abiblio");
  await w(400);
  await p.tap("#abib3d");
  await w(900);
  o = await ou();
  O("tuile 3D", !o.acc && o.seg === "abiblio", o);
  await S("3d");
  await gl(330, 60, 60, 64);
  o = await ou();
  O("3D gauche: rebond", !o.acc && o.u === "index.html" && !/studio/.test(o.cl), o);
  await gl(60, 60, 330, 64);
  o = await ou();
  O("3D droite: Bibliothèque", o.acc && o.seg === "abiblio" && await p.locator("#abib3d").isVisible() && !await p.locator("#aidee").isVisible(), o);
  await S("biblio");
  // (à 150 px : au-dessus du volet, qui garde ses glissés)
  await gl(330, 150, 60, 154);
  o = await ou();
  O("Bibliothèque gauche: rebond", o.acc && o.seg === "abiblio", o);
  // le volet glisse d'une page à l'autre, sans changer d'onglet
  await p.tap("#p3vcats");
  await w(500);
  const yv = await ev(() => document.querySelector("#p3pages").getBoundingClientRect().top + 60);
  await gl(330, yv, 60, yv + 2);
  o = await ou();
  O("Bibliothèque: le volet passe à sa page 2, l'onglet reste", o.seg === "abiblio" && await ev(() => VIS.page3.VOLET.page) === 1, o);
  await gl(60, yv, 330, yv + 2);
  await gl(60, 150, 330, 154);
  o = await ou();
  O("Bibliothèque droite: Studio", !o.acc && o.seg === "astudio", o);
  await p.tap("#adirect");
  await w(700);
  const yd = await ev(() => document.querySelector("#direct").getBoundingClientRect().top + 12);
  await gl(330, yd, 60, yd + 2);
  o = await ou();
  O("Direct gauche: Studio", o.seg === "astudio" && !/direct/.test(o.cl), o);
  await p.tap("#abiblio");
  await w(500);
  o = await ou();
  O("Studio puis Bibliothèque au doigt", o.acc && o.seg === "abiblio" && !/studio/.test(o.cl), o);
  await p.tap("#abib3d");
  await w(700);
  o = await ou();
  O("Bibliothèque › Modèles 3D", !o.acc && o.seg === "abiblio", o);
  await p.tap("#aaccueil");
  await w(500);
  o = await ou();
  O("Accueil: sa première page, sans les tuiles", o.acc && o.seg === "aaccueil" && await p.locator("#aidee").isVisible() && !await p.locator("#abib3d").isVisible() && await ev(() => !/Bibliothèque/.test(document.querySelector("#acorps").textContent)), o);
  O("la barre tient", await ev(() => [...document.querySelectorAll(".asegs button")].every((b2) => b2.scrollWidth <= b2.clientWidth) && document.querySelector(".asegs").scrollWidth <= document.querySelector(".asegs").clientWidth));
  await gl(330, 60, 60, 64);
  o = await ou();
  O("Accueil gauche: Direct", /direct/.test(o.cl) && o.seg === "adirect", o);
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
  O("Direct droite: Accueil", o.acc && o.seg === "aaccueil" && !/direct/.test(o.cl), [o1, o]);
  await p.tap("#astudio");
  await w(500);
  // depuis le Studio (12-glisser2.js) : les colonnes défilent d'abord, au bout le geste change d'onglet
  await cols(0);
  await gl(330, 420, 120, 424);
  o = await ou();
  let sc = await cols();
  O("Studio gauche: les colonnes défilent d’abord", o.seg === "astudio" && sc[0] > 50, [o, sc]);
  await gl(120, 420, 330, 424);
  O("Studio droite: elles reviennent", (await ou()).seg === "astudio" && (await cols())[0] < sc[0], await cols());
  await cols(9999);
  await w(400);
  await gl(330, 420, 60, 424);
  o = await ou();
  O("Studio au bout, gauche: Bibliothèque", o.acc && o.seg === "abiblio" && !/studio/.test(o.cl), o);
  await gl(100, barre, 330, barre + 2);
  o = await ou();
  O("barre, Bibliothèque droite: Studio", o.seg === "astudio" && !o.acc, o);
  await cols(0);
  await gl(330, barre, 100, barre + 2);
  o = await ou();
  O("barre, Studio gauche: Bibliothèque", o.seg === "abiblio", o);
  await p.tap("#astudio");
  await w(500);
  await cols(0);
  await w(300);
  await gl(60, 420, 100, 422);
  await w(200);
  await gl(200, 420, 204, 300);
  o = await ou();
  O("petit geste ou geste vertical: on reste", o.seg === "astudio", o);
  await gl(60, 420, 330, 424);
  o = await ou();
  O("Studio droite: Direct", o.seg === "adirect" && !/studio/.test(o.cl), o);
  await gl(330, barre, 60, barre + 4);
  o = await ou();
  O("et retour au Studio, page en place", o.seg === "astudio" && await ev(() => !document.querySelector("#studio").style.transform && document.querySelector("#direct").hidden), o);
  await ev(() => VIS.studio.etape("STMOUL", 3));
  await w(700);
  await gl(330, 300, 60, 304);
  await gl(60, 300, 330, 304);
  O("dans une étape: on reste", await ev(() => !document.querySelector("#stetape").hidden) && (await ou()).seg === "astudio", await ou());
  await ev(() => document.querySelector("#stetape .stret").click());
  await w(300);
  O("les quatre boutons allumés pareil", new Set(await ev(async () => {
    const r = [];
    for (const i of ["aaccueil", "adirect", "astudio", "abiblio"]) {
      const b2 = document.querySelector("#" + i);
      const av = b2.classList.contains("actif");
      b2.classList.add("actif");
      const c2 = getComputedStyle(b2);
      r.push([c2.boxShadow, c2.backgroundColor, c2.color].join());
      b2.classList.toggle("actif", av);
    }
    return r;
  })).size === 1);
  }
  if (!["milieu", "gestes"].includes(process.env.PARTIE)) {
  await p.tap("#aaccueil");
  await w(500);
  await p.tap("#abiblio");
  await w(400);
  await Promise.all([p.waitForNavigation(), p.tap("#abib2d")]);
  await p.waitForFunction(() => window.PLANCHE && window.PLANCHE.pret);
  await w(700);
  o = await ou();
  O("2D", o.u === "planche.html" && o.segs === "Accueil,Direct,Studio,Bibliothèque" && o.seg === "abiblio", o);
  await S("2d");
  await gl(330, 60, 60, 64);
  o = await ou();
  O("2D gauche: rebond", o.u === "planche.html", o);
  await gl(60, 60, 330, 64);
  await pret();
  o = await ou();
  O("2D droite: Bibliothèque", o.u === "index.html" && o.acc && o.seg === "abiblio", o);
  await p.goto("about:blank");
  await p.goto(base + "index.html#p3");
  await pret();
  o = await ou();
  O("ancien lien #p3", o.h === "#p3" && !o.acc, o);
  }
  if (!["gestes", "2d"].includes(process.env.PARTIE)) {
  // au milieu de chaque geste, la page qui arrive est celle de l'onglet voisin (et rien d'autre dessous)
  const PG = ["#acorps", "#direct", "#studio", "#apbi"], NOMS = ["aaccueil", "adirect", "astudio", "abiblio"];
  for (const [de, vers] of [[0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2]]) {
    await p.tap("#" + NOMS[de]);
    await w(500);
    if (de === 2) await cols(vers === 1 ? 0 : 9999);
    await w(300);
    const s2 = vers > de ? -1 : 1, x0 = s2 < 0 ? 340 : 50, yb = de !== 2 ? barre : 420, y1 = de === 0 ? barre : yb;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: y1 }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + s2 * i * 20, y: y1 }] });
      await w(20);
    }
    await w(120);
    const m2 = await ev(([sel, x2]) => {
      const n = document.querySelector(sel), r = n.getBoundingClientRect();
      return [300, 420, 560].map((y2) => { const e = document.elementsFromPoint(x2, y2).find((n2) => n2.id !== "accueil"); return !!e && n.contains(e); }).concat(Math.round(r.left), n.textContent.length > 20);
    }, [PG[vers], s2 < 0 ? 330 : 60]);
    await S("mi-" + de + vers);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await w(700);
    o = await ou();
    O("mi-geste " + NOMS[de] + " → " + NOMS[vers], m2[0] && m2[1] && m2[2] && m2[4] && o.seg === NOMS[vers], [m2, o]);
  }
  }
  O("aucune erreur", !E.length, E);
  await b.close();
  process.exit(rates ? 1 : 0);
})().catch((e) => {
  console.log("STOP", e.message.slice(0, 500));
  process.exit(1);
});
