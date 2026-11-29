// Constantes et petits outils (formats français, détection iPhone, liste des erreurs). CAT = le catalogue injecté par fabriquer.py.
const CAT=/*@CAT@*/;
// les retouches envoyées par le dessinateur (dessin/retouches/*.json), injectées par fabriquer.py : voir 12-retouche.js
const RETOUCHES_DEPOT=/*@RETOUCHES@*/;
const $=s=>document.querySelector(s);
const ELS=['feu','eau','bois','terre','elec','vent'];
const NOMEL={feu:'Feu',eau:'Eau',bois:'Bois',terre:'Terre',elec:'Élec',vent:'Vent'};
const erreurs=[];
window.addEventListener('error',e=>erreurs.push(String(e.message)));
const fr=(v,d=1)=>(+v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const nb=v=>(+v).toLocaleString('fr-FR');
const hexc=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

