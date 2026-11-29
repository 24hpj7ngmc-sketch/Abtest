// Le moteur 3D (three-lite) : scène, lumières, sol, repère de 1,70 m, anneau d'emprise, caméra.
K.init(THREE);
const cv=$('#cv'),scene3=new THREE.Scene();
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});}catch(e){erreurs.push(String(e.message));$('#msg').style.display='block';$('#msg').textContent='Ce navigateur n’affiche pas la 3D (WebGL2 indisponible).';}
const mobile=matchMedia('(pointer:coarse)').matches;
if(renderer){renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.shadowMap.enabled=true;}
scene3.background=new THREE.Color(0x9fcdea);
scene3.fog=new THREE.Fog(0xc2e6f2,120,480);
scene3.add(new THREE.HemisphereLight(0xe2efff,0x8c9478,.68));
const SUN=new THREE.Vector3(50,46,-64).normalize(),sun=new THREE.DirectionalLight(0xfff0d2,1.0);
sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
scene3.add(sun);scene3.add(sun.target);
const sol=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshLambertMaterial({color:0x5d9a4c}));
sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene3.add(sol);
const repere=new THREE.Mesh(new THREE.BoxGeometry(.5,1.7,.3),new THREE.MeshLambertMaterial({color:0xdddddd}));
repere.castShadow=true;scene3.add(repere);
const emprise=new THREE.Mesh(new THREE.RingGeometry(.97,1,96),new THREE.MeshBasicMaterial({color:0xff8a1e}));
emprise.rotation.x=-Math.PI/2;scene3.add(emprise);
const cam=new THREE.PerspectiveCamera(45,1,.05,2000);

