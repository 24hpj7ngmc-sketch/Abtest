// Constantes et petits outils (formats français, détection iPhone, liste des erreurs). CAT = le catalogue injecté par fabriquer.py.
const CAT=/*@CAT@*/;
// les retouches envoyées par le dessinateur (dessin/retouches/*.json), injectées par fabriquer.py : voir 12-retouche.js
const RETOUCHES_DEPOT=/*@RETOUCHES@*/;
// les scènes partagées (dessin/scenes/*.json : 12-scenes.js), les dessins rangés dans dessin/images/ et l'historique compressé des
// propositions de cette page (12-comparer.js), injectés par fabriquer.py
const SCENES_DEPOT=/*@SCENES@*/;
const IMAGES_DEPOT=/*@IMAGES@*/;
const VERSIONS_GZ=/*@VERSIONS@*/;
// quand le Claude du dessinateur a créé ou changé ses propositions (m : « page|clé » → date) et quand chaque dessin a été envoyé (i : chemin
// → date), tiré de git par fabriquer.py (dates()) : pour « Modifiés » et « Récemment » (12-modifs.js, 12-volet.js)
const DATES_DEPOT=/*@DATES@*/;
// la première version de chaque modèle de dessin/modeles/ (« page|clé » → [date de la première version, nombre de versions, empreinte de
// son image dans dessin/vignettes/versions/ ou '', date où il apparaît], vignettes.js --versions puis fabriquer.py premieres()) : la case PENDANT des
// « Dernières avancées » de l'accueil (12-avancees.js)
const PREMIERES_DEPOT=/*@PREMIERES@*/;
// le numéro de version de l'Atelier (demandé par Frédéric le 05/12), écrit dans l'en-tête à côté de « Abtest » : fabriquer.py numero()
const NUMERO_ATELIER=/*@NUMERO@*/;
// la page : index.html (Île céleste), toit.html (Dernier Toit) ou ile.html (L'Île des Cinq) ; un modèle se note « page|clé » dans le rangement (11-ranger.js)
const PAGE=location.pathname.split('/').pop()||'index.html';
const PAGES_NOM={'index.html':'Île céleste','toit.html':'Dernier Toit','ile.html':'L’Île des Cinq'};
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const cree=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const ELS=['feu','eau','bois','terre','elec','vent'];
const NOMEL={feu:'Feu',eau:'Eau',bois:'Bois',terre:'Terre',elec:'Élec',vent:'Vent'};
const erreurs=[];
window.addEventListener('error',e=>erreurs.push(String(e.message)));
const fr=(v,d=1)=>(+v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const nb=v=>(+v).toLocaleString('fr-FR');
const hexc=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

