// La vraie photo, rééclairée en direct par une lampe violette (carte de relief), et qui éclate en morceaux.
class Relief{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;
  const N=this.N=15,a=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.random(),s=Math.random(),t=Math.random();for(const[i,j]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])a.push((x+.5)/N,(y+.5)/N,i*2-1,j*2-1,r,s,t)}
  this.n=a.length/7;
  const vs=`attribute vec2 c;attribute vec2 k;attribute vec3 r;uniform vec2 ech,pos;uniform float e,rot,N,tps;varying vec2 u,q;varying float f,h;
  void main(){float a=r.x*6.283;float d=smoothstep(0.,1.,clamp(e*1.5-r.y*.5,0.,1.));q=k;f=d;h=r.z;
   vec2 co=k/(2.*N)*mix(1.012,.95+r.z*1.1,d);float w=d*(r.x-.5)*9.;co=mat2(cos(w),sin(w),-sin(w),cos(w))*co;co.x*=mix(1.,cos(w*1.7),min(1.,d*2.));
   vec2 p=c-.5;u=c+k/(2.*N)*1.012;vec2 o=normalize(p+vec2(cos(a),sin(a))*.18)*d*(.20+r.y*.95)+vec2(sin(tps*.6+a),cos(tps*.5+a*2.))*.035*d;o.y-=d*.12;
   vec2 z=p+co+o;z=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*z;gl_Position=vec4(pos+vec2(z.x,-z.y)*ech*(1.+d*r.z*.7),0.,1.);}`;
  const fs=`precision highp float;uniform sampler2D img,nrm;uniform vec3 lum;uniform float op,rot,jour,teinte;varying vec2 u,q;varying float f,h;
  void main(){vec4 c=texture2D(img,u);float m=c.a;if(f>.02){float an=atan(q.y,q.x);float b=length(q)*(1.+.20*sin(an*2.+h*6.)+.12*sin(an*3.+h*17.)+.05*sin(an*9.+h*40.));float w=min(1.,f*16.);m*=1.-smoothstep(mix(1.9,.60,w),mix(2.,.68,w),b);}if(m<.01)discard;
   vec3 n=normalize(texture2D(nrm,u).xyz*2.-1.);n.xy=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*n.xy;
   vec2 p=vec2(u.x-.5,.5-u.y);vec3 L=normalize(vec3(lum.xy-p,lum.z));float d=max(dot(n,L),0.);float at=1./(1.+1.1*dot(lum.xy-p,lum.xy-p));
   vec3 b=pow(c.rgb,vec3(2.25));float g=dot(b,vec3(.3,.6,.1));vec3 v=vec3(.56,.30,1.);
   float s=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),26.);float bord=pow(1.-n.z,1.6)*max(dot(normalize(n.xy+1e-4),normalize(lum.xy)),0.);
   vec3 o=b*(.05+jour*max(dot(n,normalize(vec3(-.35,.45,1.))),0.))+(b*1.2+g*v*1.3)*v*d*d*4.6*at*teinte+mix(vec3(1.),v,teinte)*s*(.06+g*1.2)*at+v*bord*(.35+g*2.)*1.5*teinte;
   o=o/(1.+o*.38);o=pow(o,vec3(1./2.2));gl_FragColor=vec4(o*m,m)*op;}`;
  const pr=this.p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(pr,h)}
  g.linkProgram(pr);g.useProgram(pr);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);
  let o=0;for(const[k,z]of[['c',2],['k',2],['r',3]]){const l=g.getAttribLocation(pr,k);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,z,g.FLOAT,false,28,o);o+=z*4}
  this.u=new Proxy({},{get:(t,k)=>t[k]??=g.getUniformLocation(pr,k)});g.uniform1i(this.u.nrm,1);g.uniform1f(this.u.N,N);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);this.t={};this.ok=true}
 charge(id){if(!this.ok||this.t[id])return this.t[id];const o=this.t[id]={pret:0},g=this.g;['','-n'].forEach((s,i)=>{const im=new Image;im.onload=()=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);o[i]=t;o.pret++;this.ici?.()};im.src=`../../ef-test/p/${id}${s}.webp`});return o}
 taille(){const d=Math.min(devicePixelRatio||1,Relief.d),w=Math.round(this.cv.clientWidth*d),h=Math.round(this.cv.clientHeight*d);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}this.g.viewport(0,0,w,h)}
 vide(){if(!this.ok)return;this.taille();this.g.clearColor(0,0,0,0);this.g.clear(this.g.COLOR_BUFFER_BIT)}
 // e : 0 entier, 1 éclaté ; t : taille en pixels CSS ; x,y : décalage de -1 à 1
 dessine(id,{e=0,t=300,x=0,y=0,rot=0,lum=[.6,.6,.5],op=1,jour=.55,teinte=1,tps=0}){const o=this.charge(id);if(!o||o.pret<2)return;const g=this.g,u=this.u;
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,o[0]);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,o[1]);
  g.uniform2f(u.ech,2*t/this.cv.clientWidth,2*t/this.cv.clientHeight);g.uniform2f(u.pos,x,y);g.uniform1f(u.e,e);g.uniform1f(u.rot,rot);g.uniform3f(u.lum,...lum);g.uniform1f(u.op,op);g.uniform1f(u.jour,jour);g.uniform1f(u.teinte,teinte);g.uniform1f(u.tps,tps);g.drawArrays(g.TRIANGLES,0,this.n)}
}
Relief.d=2;   // finesse, baissée toute seule si l'appareil peine
