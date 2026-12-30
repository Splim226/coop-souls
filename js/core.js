// Сцена, світло, звук і будівельні функції для моделей
const T=THREE;
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,exp,hypot,atan2}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)};
// гра лише для комп'ютера: на телефоні чи планшеті замість меню видно пояснення
const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;if(phone)document.documentElement.classList.add('phone');

/* ============ СЦЕНА ============ */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new T.Scene();scene.background=new T.Color(0xc3ccd6);const cam=new T.PerspectiveCamera(50,1,.03,220);
scene.fog=new T.Fog(0xc3ccd6,34,120);
scene.add(new T.HemisphereLight(0xe4ecf5,0x7d8088,1.7));
const sun=new T.DirectionalLight(0xfff1de,2.7);sun.position.set(-15,16,13);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:14,bottom:-14,near:1,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
const rim=new T.DirectionalLight(0xbfd0ff,.8);rim.position.set(12,8,-14);scene.add(rim);
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?62:50;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();

/* ============ ДОПОМІЖНЕ ДЛЯ МОДЕЛЕЙ ============ */
const canvasTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const grain=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`;g.fillRect(rnd(0,w),rnd(0,h),2,2)}};
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const mesh=(g,m,x=0,y=0,z=0,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p&&p.add(o);return o};
const M4=(p=[0,0,0],r=[0,0,0],s=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s));
function merge(list){ // [[geometry, matrix, color?]] -> одна геометрія
  const P=[],N=[],C=[];
  for(const [g0,m,c] of list){const g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);const k=new T.Color(c??0xffffff);for(let i=0;i<g.attributes.position.count;i++)C.push(k.r,k.g,k.b)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));return o}
const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function ringAt(r,t){const n=r.length-1,f=clamp(t)*n,i=min(n-1,f|0),k=f-i,q=j=>r[clamp(j,0,n)];return [0,1,2,3,4].map(c=>cr(q(i-1)[c]??0,q(i)[c]??0,q(i+1)[c]??0,q(i+2)[c]??0,k))}
// Точка на поверхні: кільця [y, rx, rz, cz, cx], кут 0 = перед
function surf(r,t,a,fold){const [y,rx,rz,cz,cx]=ringAt(r,t),s=sin(a),c=cos(a),n=.88,f=1+(fold?fold(t,a,y):0);return [cx+Math.sign(s)*abs(s)**n*max(rx,.001)*f,y,cz+Math.sign(c)*abs(c)**n*max(rz,.001)*f]}
let loftQ=1; // 1 — повна деталізація; менше — простіші моделі для натовпу
function loft(r,{seg=40,rows=44,tile,fold}={}){if(loftQ<1){seg=max(10,Math.round(seg*loftQ/2)*2);rows=max(8,Math.round(rows*loftQ))}
  const P=[],U=[],I=[];let len=0,prev;
  for(let j=0;j<=rows;j++){const q=ringAt(r,j/rows);if(prev)len+=hypot(q[0]-prev[0],q[2]+q[3]-prev[2]-prev[3]);prev=q;
    for(let i=0;i<=seg;i++){P.push(...surf(r,j/rows,-PI+i/seg*2*PI,fold));U.push(i/seg*(tile?6:1),tile?len/tile:j/rows)}}
  const up=r[r.length-1][0]>r[0][0];
  for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;up?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(seg+1),b=a+seg,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g}
// Кінцівка з двох кісток, яка плавно згинається
function limb(rings,joint,material,opt){
  const g=loft(rings,{seg:28,rows:46,...opt}),p=g.attributes.position,si=[],sw=[];
  for(let i=0;i<p.count;i++){const w=smooth(-joint+.075,-joint-.075,p.getY(i))||0,k=p.getY(i)>-joint+.075?0:p.getY(i)<-joint-.075?1:1-smooth(-joint-.075,-joint+.075,p.getY(i));si.push(0,1,0,0);sw.push(1-k,k,0,0)}
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
  const m=new T.SkinnedMesh(g,material),a=new T.Bone(),b=new T.Bone();b.position.y=-joint;a.add(b);m.add(a);m.updateMatrixWorld(true);m.bind(new T.Skeleton([a,b]));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  return {m,a,b}}

/* ============ ЗВУК ============ */
let AC,master;const audio=()=>{try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.35;master.connect(AC.destination);loadTrack()}AC.resume()}catch{}};
const tone=(f0,f1,d,type='sine',v=.6,at=0)=>{if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)};
const noise=(d,f,v=.5,at=0)=>{if(!AC)return;const t=AC.currentTime+at,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(q).connect(g).connect(master);s.start(t)};

