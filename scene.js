// 3D-Relief: amtliches Geländemodell, echter Sonnenstand, Schatten per Höhenfeld
import * as T from 'three';
import {OrbitControls} from './lib/OrbitControls.js';

const N=401, SIZE=8000, CELL=SIZE/(N-1), HD=innerWidth>1000&&!matchMedia('(pointer:coarse)').matches, OX=4000, OZ=4000; // Szene: 1 Einheit = 1 km
const K=1/1000;
const bild=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});

export async function starte(box,route,labels){
  const [hi,hg,fa,re,kf,kr]=await Promise.all(['geo/hoehe.png',HD?'geo/hoehe-hd.png':'geo/hoehe.png',...['rund-winter','rund-relief','kern-winter','kern-relief'].map(n=>`geo/${n}-m.webp`)].map(bild));
  const lies=(im,n)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
    const px=g.getImageData(0,0,n,n).data,o=new Float32Array(n*n);for(let i=0;i<n*n;i++)o[i]=(px[i*4]*256+px[i*4+1])/40+500;return o};
  const H=lies(hi,N),M=hg.width,HG=lies(hg,M);

  const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,1.75));box.prepend(r.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.05,40);
  const tex=(i,srgb)=>{const t=new T.Texture(i);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=r.capabilities.getMaxAnisotropy();t.needsUpdate=true;return t};

  // Gelände
  const geo=new T.PlaneGeometry(SIZE*K,SIZE*K,M-1,M-1);geo.rotateX(-Math.PI/2);
  const po=geo.attributes.position;for(let i=0;i<M*M;i++)po.setY(i,HG[i]*K);
  geo.computeBoundingSphere();
  const sdat=new Uint8Array(N*N).fill(255),stex=new T.DataTexture(sdat,N,N,T.RedFormat);
  stex.magFilter=stex.minFilter=T.LinearFilter;stex.unpackAlignment=1;stex.needsUpdate=true;
  const uni={farbe:{value:tex(fa,true)},relief:{value:tex(re)},kf:{value:tex(kf,true)},kr:{value:tex(kr)},schatten:{value:stex},sonne:{value:new T.Vector3(0,1,0)},
    licht:{value:new T.Color()},himmel:{value:new T.Color()},dunst:{value:new T.Color()}};
  sc.add(new T.Mesh(geo,new T.ShaderMaterial({uniforms:uni,transparent:true,
    vertexShader:`varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D farbe,relief,schatten,kf,kr;uniform vec3 sonne,licht,himmel,dunst;varying vec2 u;varying vec3 w;
    void main(){vec3 a=texture2D(farbe,u).rgb,e=texture2D(relief,u).rgb;
      vec2 k2=vec2(w.x*.25,1.-(w.z+1.)*.25),kd=min(k2,1.-k2);float km=smoothstep(.0,.03,min(kd.x,kd.y));
      if(km>0.){a=mix(a,texture2D(kf,k2).rgb,km);e=mix(e,texture2D(kr,k2).rgb,km);}
      vec2 q=e.rg*2.-1.;vec3 n=vec3(q.x,sqrt(max(.02,1.-dot(q,q))),q.y);
      float s=texture2D(schatten,vec2(u.x,1.-u.y)).r,d=max(dot(n,sonne),0.)*s;
      vec3 c=a*(himmel*(.62+.38*n.y)+licht*d);
      vec3 v=normalize(cameraPosition-w);
      if(e.b>.86){float sp=pow(max(dot(reflect(-sonne,vec3(0.,1.,0.)),v),0.),60.);float fr=pow(1.-max(v.y,0.),4.);c=mix(vec3(.02,.13,.18)*(himmel+licht*.5)*1.5,himmel*1.05,fr*.45)+licht*sp*.35*s;}
      float hh=w.y;c=mix(c,dunst*.8,(1.-smoothstep(.72,1.15,hh))*.16);
      float lu=dot(c,vec3(.3,.59,.11));c=mix(vec3(lu),c,1.12)*.80;
      float r=length(w.xz-vec2(.4,.6));float f=smoothstep(2.6,4.0,r);
      c=mix(c,dunst*.72,f*.8);float k=max(abs(w.x),abs(w.z));gl_FragColor=vec4(c,(1.-smoothstep(3.3,4.0,r))*(1.-smoothstep(3.6,3.97,k)));
      #include <colorspace_fragment>
    }`})));

  let zeit='winter',lauf=0;const satz={};
  async function lade(z,q){const n=['rund-'+z,'kern-'+z,...(q==='hd'?['rund-relief','kern-relief']:[])],k=z+q;
    satz[k]??=Promise.all(n.map(x=>bild(`geo/${x}-${q}.webp`)));return satz[k]}
  function setze(u,i,srgb){const a=uni[u].value;uni[u].value=tex(i,srgb);a.dispose()}
  async function saison(z){const m=++lauf;zeit=z;for(const q of HD?['m','hd']:['m']){const b=await lade(z,q);if(m!==lauf)return;setze('farbe',b[0],true);setze('kf',b[1],true);if(b[2]){setze('relief',b[2]);setze('kr',b[3])}dirty=true}}

  // Schatten: vom Punkt Richtung Sonne laufen
  function schatten(az,el){
    const dx=Math.sin(az),dz=-Math.cos(az),t=Math.tan(Math.max(el,.004));
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const h0=H[j*N+i]+4;let x=i,y=j,m=1;
      for(let k=1;k<150;k++){const st=k<40?1:2;x+=dx*st;y+=dz*st;const a=x|0,b=y|0;if(a<0||b<0||a>=N||b>=N)break;
        const d=(k<40?k:40+(k-40)*2)*CELL,hr=h0+d*t;if(hr>1800)break;
        const o=H[b*N+a]-hr;if(o>0){m=0;break}if(o>-d*.012)m=Math.min(m,-o/(d*.012))}
      sdat[j*N+i]=el<=0?0:m*255}
    stex.needsUpdate=true}

  // Route
  const pos=p=>new T.Vector3((p[0]+4000-OX)*K,p[2]*K+.012,(OZ-(p[1]+4000))*K);
  let ganz,glanz,teil,anz=0,pts=[],lab=[];
  const punkt=new T.Mesh(new T.SphereGeometry(.026,24,16),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false}));punkt.renderOrder=5;
  const ring=new T.Mesh(new T.SphereGeometry(.044,24,16),new T.MeshBasicMaterial({color:0x8df24f,transparent:true,depthTest:false}));ring.renderOrder=4;
  sc.add(ring,punkt);
  function setRoute(R){
    azi0=R.id==='b'?.62:.42;azi=.42;ziel.x=R.id==='b'?1.3:.75;stell()
    for(const m of [ganz,glanz,teil])if(m){sc.remove(m);m.geometry.dispose()}
    pts=R.p.map(pos);const kurve=new T.CatmullRomCurve3(pts,false,'centripetal');anz=pts.length*2;
    const farben=(m,k)=>{const n=m.geometry.attributes.position.count,c=new Float32Array(n*3),q=new T.Color(),A=new T.Color(0x8df24f),B=new T.Color(0xf6d04a),C=new T.Color(0xff6f5e);
      for(let i=0;i<n;i++){const u=Math.floor(i/9)/anz;u<.55?q.lerpColors(A,B,u/.55):q.lerpColors(B,C,(u-.55)/.45);c.set([q.r*k,q.g*k,q.b*k],i*3)}m.geometry.setAttribute('color',new T.BufferAttribute(c,3));return m};
    const mk=(rad,mat,o)=>{const m=new T.Mesh(new T.TubeGeometry(kurve,anz,rad,8),mat);m.renderOrder=o;sc.add(m);return m};
    ganz=mk(.0062,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthTest:false}),2);
    glanz=farben(mk(.026,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.2,depthTest:false,depthWrite:false}),3),1);
    teil=farben(mk(.0095,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthTest:false}),4),1);
    lab=labels.filter(l=>!l.route||l.route===R.id)}

  const ctl=new OrbitControls(cam,r.domElement);
  Object.assign(ctl,{enableDamping:true,dampingFactor:.08,minDistance:.9,maxDistance:14,maxPolarAngle:1.42,enablePan:false,enableZoom:true});
  let frei=0;ctl.addEventListener('start',()=>{frei=performance.now()+6000;box.classList.add('zieht')});
  ctl.addEventListener('end',()=>{frei=performance.now()+6000;box.classList.remove('zieht')});
  const ziel=new T.Vector3(.62,1.12,.85);ctl.target.copy(ziel);
  let azi0=.42,azi=.42,dist=5;const cp=(a,dist,hoch)=>new T.Vector3(ziel.x+Math.sin(a)*dist,ziel.y+hoch,ziel.z+Math.cos(a)*dist);

  let W=1,HH=1,rand={l:0,r:0,o:0,u:0};
  // freie Fläche zwischen den Karten bestimmt Ausschnitt und Abstand
  function stell(){const fw=Math.max(120,W-rand.l-rand.r),fh=Math.max(120,HH-rand.o-rand.u);
    cam.aspect=W/HH;cam.fov=34;cam.setViewOffset(W,HH,-(rand.l-rand.r)/2,-(rand.o-rand.u)/2,W,HH);
    const br=2.35,ho=1.75,t=Math.tan(17*Math.PI/180);dist=Math.max(br*HH/fw,ho*HH/fh)/(2*t);dist=Math.min(9.5,Math.max(3.4,dist));ctl.maxDistance=dist*1.7;
    ctl.target.copy(ziel);cam.position.copy(cp(azi0+Math.sin(azi-.42)*.75,dist,dist*.36));cam.updateProjectionMatrix();dirty=true}
  const ro=new ResizeObserver(()=>{W=box.clientWidth;HH=box.clientHeight;if(!W)return;r.setSize(W,HH);stell()});ro.observe(box);
  let dirty=true,letz='',st={t:0,az:3,el:.4,an:false};

  function sonne(az,el){
    const w=T.MathUtils.clamp(el/.42,0,1);                      // tief = warm
    uni.sonne.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).normalize();
    const auf=T.MathUtils.smoothstep(el,-.02,.10);
    uni.licht.value.setRGB(1.55,.80+.62*w,.42+.86*w).multiplyScalar(auf*(1.25-.35*w));
    uni.himmel.value.setRGB(.20+.15*w,.30+.17*w,.46+.17*w).multiplyScalar(.55+.45*auf);
    const d=new T.Color().setRGB(.62+.18*w,.66+.2*w,.74+.2*w);uni.dunst.value.copy(d);
    const key=az.toFixed(2)+el.toFixed(2);if(key!==letz){letz=key;schatten(az,el)}
    const m=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*w));
    box.style.setProperty('--h1',`rgb(${m([38,54,72],[44,82,112])})`);
    box.style.setProperty('--h2',`rgb(${m([196,150,132],[150,176,190])})`)}

  const v=new T.Vector3();
  function zeichne(){
    ctl.update();r.render(sc,cam);
    for(const l of labels){const an=lab.includes(l);v.copy(l.v??=pos(l.p));if(l.hoch)v.y+=l.hoch;v.project(cam);
      l.el.hidden=!an||v.z>1||Math.abs(v.x)>.93||Math.abs(v.y)>1.02;
      if(!l.el.hidden)l.el.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*HH}px)`}
    const m=box.querySelector('.ich');v.copy(punkt.position).project(cam);m.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*HH}px)`;m.hidden=false}
  let last=0,aus=false;
  function loop(now){if(aus)return;requestAnimationFrame(loop);if(now-last<32||!W||document.hidden)return;last=now; // 30 fps
    if(st.an&&now>frei){azi+=.0011;const z=cp(azi0+Math.sin(azi-.42)*.75,dist,dist*.36);cam.position.lerp(z,.02);dirty=true}
    if(dirty||now<frei+800){dirty=false;zeichne()}}
  requestAnimationFrame(loop);
  if(HD)setTimeout(()=>saison(zeit).catch(()=>{}),400);
  return{saison,raum(q){if(JSON.stringify(q)===JSON.stringify(rand))return;rand=q;stell()},ende(){aus=true;ro.disconnect();ctl.dispose();r.dispose();r.forceContextLoss();r.domElement.remove()},setRoute(R){setRoute(R);dirty=true},
    set(f,az,el,an){st.an=an;const i=Math.max(0,Math.min(pts.length-1,f*(pts.length-1))),a=Math.floor(i),b=Math.min(a+1,pts.length-1);
      punkt.position.lerpVectors(pts[a],pts[b],i-a);ring.position.copy(punkt.position);
      return this.zeig(i,az,el)},
    zeig(i,az,el){sonne(az,el);dirty=true},
    spur(bis){for(const m of[teil,glanz])m.geometry.setDrawRange(0,Math.floor(bis*anz)*48);dirty=true},
    dreh(d){azi+=d;const q=cam.position.clone().sub(ctl.target).applyAxisAngle(new T.Vector3(0,1,0),d);cam.position.copy(ctl.target).add(q);frei=performance.now()+6000;dirty=true},
    zoom(f){cam.position.sub(ctl.target).multiplyScalar(f).add(ctl.target);frei=performance.now()+6000;dirty=true}}
}
