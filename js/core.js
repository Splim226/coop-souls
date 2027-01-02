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
const texQ=[]; // черга на стиснення, див. texpack.js
const canvasTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;texQ.push(t);return t};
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
function loft(r,{seg=40,rows=44,tile,tu,fold}={}){if(loftQ<1){seg=max(10,Math.round(seg*loftQ/2)*2);rows=max(8,Math.round(rows*loftQ))}
  const P=[],U=[],I=[];let len=0,prev;
  for(let j=0;j<=rows;j++){const q=ringAt(r,j/rows);if(prev)len+=hypot(q[0]-prev[0],q[2]+q[3]-prev[2]-prev[3]);prev=q;
    for(let i=0;i<=seg;i++){P.push(...surf(r,j/rows,-PI+i/seg*2*PI,fold));U.push(i/seg*(tile?tu||6:1),tile?len/tile:j/rows)}}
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

/* ============ МЕНШЕ ПОЛІГОНІВ ЗДАЛЕКУ ============
   Вершини, що потрапили в одну клітинку сітки (cell метрів), зливаються в одну: здалеку різниця менша за піксель.
   Усі рівні лежать в одному індексі геометрії, тож зміна рівня — лише інший діапазон малювання. */
function decimate(g,idx,cell,sc,uvs){const p=g.attributes.position,n=g.attributes.normal,u=uvs&&g.attributes.uv,N=p.count,thin=cell<.005,key=new Float64Array(N),M=new Map(),f=(v,s)=>Math.floor(v*s/cell)+512;
  let um=0;if(u)for(let i=0;i<N;i++)um=max(um,u.getX(i));const uk=um>1.5?1:3; // текстура, що повторюється, ділиться рідше
  for(let i=0;i<N;i++){const a=n.getX(i),b=n.getY(i),c=n.getZ(i),A=abs(a),B=abs(b),C=abs(c),d=!thin?0:A>B&&A>C?(a>0?0:1):B>C?(b>0?2:3):c>0?4:5;
    const k=key[i]=((((f(p.getX(i),sc.x)*1024+f(p.getY(i),sc.y))*1024+f(p.getZ(i),sc.z))*6+d)*64+(u?(Math.floor(u.getX(i)*uk)&7)*8+(Math.floor(u.getY(i)*uk)&7):0));let m=M.get(k);if(!m)M.set(k,m=[0,0,0,0,-1,1e9]);m[0]+=p.getX(i);m[1]+=p.getY(i);m[2]+=p.getZ(i);m[3]++}
  const R=new Uint32Array(N);for(let i=0;i<N;i++){const m=M.get(key[i]),d=(p.getX(i)-m[0]/m[3])**2+(p.getY(i)-m[1]/m[3])**2+(p.getZ(i)-m[2]/m[3])**2;if(d<m[5]){m[5]=d;m[4]=i}}for(let i=0;i<N;i++)R[i]=M.get(key[i])[4];
  const O=[],dup=new Set();for(let i=0;i<idx.length;i+=3){let a=R[idx[i]],b=R[idx[i+1]],c=R[idx[i+2]];if(a==b||b==c||a==c)continue;while(a>b||a>c)[a,b,c]=[b,c,a];const k=(a*262144+b)*131072+c%131072;if(dup.has(k))continue;dup.add(k);O.push(a,b,c)}return O}
const idxOf=g=>g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i);
const LODS=[.01,.026,.055];
function lodGeo(g,sc,uvs){if(g.userData.lod)return g.userData.lod;let I=idxOf(g),prev=I;const L=[[0,I.length]];
  if(I.length>360)for(const c of LODS){const q=decimate(g,I,c,sc,uvs);if(q.length<prev.length*.85){L.push([L.reduce((s,r,i)=>i&&r===L[i-1]?s:s+r[1],0),q.length]);prev=q;(g.userData.add??=[]).push(q)}else L.push(L[L.length-1])}
  if(g.userData.add){const A=I.concat(...g.userData.add);delete g.userData.add;g.setIndex(g.attributes.position.count>65535?new T.Uint32BufferAttribute(A,1):new T.Uint16BufferAttribute(A,1));g.setDrawRange(...L[0])}
  return g.userData.lod=L}
// тіло бійця: b.lv — рівень (0 — впритул, 3 — далеко); тінь завжди спрощена
function lodify(b){b.lv=0;b.root.updateMatrixWorld(true);const s=new T.Vector3();b.root.traverse(m=>{if(!m.isMesh||m.isSquash||!m.layers.mask||Array.isArray(m.material))return;s.setFromMatrixScale(m.matrixWorld);m.geometry.computeBoundingSphere();if(!m.isSkinnedMesh&&m.geometry.boundingSphere.radius*max(s.x,s.y,s.z)<.06)m.castShadow=false; // тінь від ґудзика ніхто не помітить
    const L=lodGeo(m.geometry,s,!!m.material.map);
    const set=l=>m.geometry.setDrawRange(...L[min(l,L.length-1)]),off=()=>m.geometry.setDrawRange(...L[0]);
    m.onBeforeRender=()=>b.ghosted?m.geometry.setDrawRange(0,0):set(b.lv);m.onAfterRender=off;m.onBeforeShadow=()=>set(max(inTown()?2:1,b.lv));m.onAfterShadow=off})}
/* ============ ПЕРСОНАЖ ОДНІЄЮ СІТКОЮ ============
   squash зварює всі деталі тіла в одну геометрію: кожна деталь стає «кісткою», тож рухається й ховається, як і раніше,
   але відеокарта малює все тіло кількома командами (по одній на текстуру), а тінь — однією.
   Рівні деталізації: 0 — впритул … 3 — далеко. Прозорі речі, що змінюють прозорість, лишаються окремими. */
const CELLS=[.015,.032,.05];
// просту фігуру (кулю, кільце, циліндр…) перебудувати з меншою кількістю граней — відповідно до її справжнього розміру
function thinPrim(g,k){const p=g.parameters,t=g.type;if(!p||g.userData.thin)return g.userData.thin||g;const n=(r,o,a=6)=>min(o,max(a,Math.round((8+r*k*90)/2)*2));let make;
  if(t=='SphereGeometry')make=q=>new T.SphereGeometry(p.radius,q?n(p.radius,p.widthSegments,8):p.widthSegments,q?n(p.radius*.6,p.heightSegments):p.heightSegments,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);
  else if(t=='TorusGeometry')make=q=>new T.TorusGeometry(p.radius,p.tube,q?min(p.radialSegments,5):p.radialSegments,q?n(p.radius,p.tubularSegments,10):p.tubularSegments,p.arc);
  else if(t=='CylinderGeometry'||t=='ConeGeometry')make=q=>new T.CylinderGeometry(p.radiusTop??0,p.radiusBottom??p.radius,p.height,q?n(max(p.radiusTop??0,p.radiusBottom??p.radius),p.radialSegments):p.radialSegments,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength);
  else if(t=='CapsuleGeometry')make=q=>new T.CapsuleGeometry(p.radius,p.length,q?min(3,p.capSegments):p.capSegments,q?min(8,p.radialSegments):p.radialSegments);
  else if(t=='LatheGeometry')make=q=>new T.LatheGeometry(p.points,q?n(max(...p.points.map(v=>v.x)),p.segments,12):p.segments,p.phiStart,p.phiLength);
  else return g;
  const o=make(0).attributes.position.array,a=g.attributes.position.array;if(o.length!=a.length)return g;for(let i=0;i<a.length;i+=7)if(abs(o[i]-a[i])>1e-5)return g; // форму вже змінювали руками
  return g.userData.thin=make(1)}
const RMX=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 rm;varying vec2 vRm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRm;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;')};
const plainM=new Map(); // матеріали без текстури однакові для всіх тіл: колір і блиск лежать у вершинах
function squash(b,tpl){const root=b.root,parts=[];root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),ok=m=>m&&m.isMeshStandardMaterial&&!(m.transparent&&!m.alphaTest);
  root.traverse(m=>{if(!m.isMesh||m.isSquash)return;const A=[].concat(m.material);if(A.every(ok)&&abs(m.matrixWorld.determinant())>1e-14)parts.push(m)});
  let D=tpl;if(!D){const P=[],N=[],U=[],C=[],Q=[],SI=[],SW=[],G=new Map(),SH=[[],[]],BI=[],v=new T.Vector3(),c=new T.Color(),rs=root.scale.x||1;let bn=0;
    for(const m of parts){const R=inv.clone().multiply(m.matrixWorld),NM=new T.Matrix3().getNormalMatrix(R),IR=R.clone().invert(),k=new T.Vector3().setFromMatrixScale(R),flip=R.determinant()<0,sk=m.isSkinnedMesh,A=[].concat(m.material);
      const g=sk?m.geometry:thinPrim(m.geometry,max(k.x,k.y,k.z)),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cc=g.attributes.color,base=P.length/3,I0=idxOf(g);
      if(sk)for(const [i,q] of m.skeleton.bones.entries())BI.push(m.skeleton.boneInverses[i].clone().multiply(m.bindMatrix).multiply(IR));else BI.push(IR);
      const gr=A.length>1?g.groups.filter(q=>A[q.materialIndex]):[{start:0,count:I0.length,materialIndex:0}],mv=new Int16Array(p.count).fill(-1);
      // вершина може належати двом матеріалам лише в різних групах — у наших моделей такого немає
      for(const q of gr)for(let i=q.start;i<min(I0.length,q.start+q.count);i++)mv[I0[i]]=q.materialIndex;
      const L=new Float32Array(p.count*3),LN=new Float32Array(p.count*3);let rad=0;
      for(let i=0;i<p.count;i++){const M=A[max(0,mv[i])];v.fromBufferAttribute(p,i).applyMatrix4(R).toArray(L,i*3);v.fromBufferAttribute(n,i).applyMatrix3(NM).normalize().toArray(LN,i*3);u?U.push(u.getX(i),u.getY(i)):U.push(0,0);c.copy(M.color);if(cc&&M.vertexColors){c.r*=cc.getX(i);c.g*=cc.getY(i);c.b*=cc.getZ(i)}C.push(c.r,c.g,c.b);Q.push(M.roughness,M.metalness);
        if(sk){const s=g.attributes.skinIndex,w=g.attributes.skinWeight;SI.push(bn+s.getX(i),bn+s.getY(i),0,0);SW.push(w.getX(i),w.getY(i),0,0)}else{SI.push(bn,0,0,0);SW.push(1,0,0,0)}}
      for(const x of L)P.push(x);for(const x of LN)N.push(x);bn+=sk?m.skeleton.bones.length:1;
      const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(L,3));tg.setAttribute('normal',new T.BufferAttribute(LN,3));if(u)tg.setAttribute('uv',u);tg.computeBoundingSphere();rad=tg.boundingSphere.radius*rs;
      for(const q of gr){const M=A[q.materialIndex],em=M.emissive.getHex()?M.uuid:'',key=(M.map?.uuid||'')+M.side+em+(M.alphaTest?'a':'');let o=G.get(key);if(!o)G.set(key,o={M,key,em,L:[[],[],[],[]]});let I=I0.slice(q.start,q.start+q.count);if(flip)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
        const lv=[I];const fine=!sk&&g.type!='BufferGeometry'&&g.type!='SphereGeometry';for(let e of CELLS){const l=lv[lv.length-1];if(m.geometry.userData.whole&&lv.length<2){lv.push(I);continue}if(fine)e*=lv.length<2?.3:.7;lv.push(rad<e*.55?[]:l.length<150?l:(z=>z.length<l.length*.9?z:l)(decimate(tg,I,e,{x:rs,y:rs,z:rs},!!M.map)))}
        lv.forEach((l,i)=>{for(const x of l)o.L[i].push(base+x)});if(m.castShadow&&rad>.05)for(const [i,j] of [[0,2],[1,3]])for(const x of lv[j])SH[i].push(base+x)}}
    const g=new T.BufferGeometry(),I=[],put=l=>{const s=I.length;for(const x of l)I.push(x);return [s,l.length]},F=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));F('position',P,3);F('normal',N,3);F('uv',U,2);F('color',C,3);F('rm',Q,2);F('skinWeight',SW,4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));
    const grp=[...G.values()].map(({M,key,em,L})=>{let m=!M.map&&!em&&plainM.get(key);if(!m){m=M.clone();m.color.set(0xffffff);m.vertexColors=true;m.transparent=false;m.onBeforeCompile=RMX;if(!M.map&&!em)plainM.set(key,m)}return {m,r:L.map(put)}}),sh=SH.map(put);g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3);D={g,grp,sh,BI}}
  // кістки — самі деталі; схована деталь стискається в точку
  const bones=[];for(const m of parts)m.isSkinnedMesh?bones.push(...m.skeleton.bones):bones.push(m);const S_=new T.Skeleton(bones,D.BI),M_=new T.Matrix4(),own=parts.flatMap(m=>m.isSkinnedMesh?m.skeleton.bones.map(()=>m):[m]);
  S_.update=function(){const O=this.boneMatrices;for(let i=0;i<bones.length;i++){let vis=true;for(let q=own[i];q&&q!==root;q=q.parent)if(!q.visible){vis=false;break}if(vis)M_.multiplyMatrices(bones[i].matrixWorld,D.BI[i]).toArray(O,i*16);else O.fill(0,i*16,i*16+16)}if(this.boneTexture)this.boneTexture.needsUpdate=true};
  for(const m of parts){m.layers.mask=0;m.castShadow=false;if(!m.isSkinnedMesh&&!m.userData.keep)m.geometry=NOGEO}
  b.lv=0;b.sq=D.grp.map(({m,r},i)=>{const o=new T.SkinnedMesh(D.g,m);o.isSquash=true;o.frustumCulled=false;o.bind(S_,new T.Matrix4());o.receiveShadow=true;o.castShadow=!i;root.add(o);o.onBeforeRender=()=>D.g.setDrawRange(...b.ghosted?[0,0]:r[b.lv]);o.onBeforeShadow=()=>D.g.setDrawRange(...D.sh[b.lv<2?0:1]);return o});
  return D}
const NOGEO=new T.BufferGeometry();NOGEO.setAttribute('position',new T.Float32BufferAttribute([],3));
const lodAt=(b,p,k=1)=>{const q=hypot(p.x-cam.position.x,p.z-cam.position.z)*k*(cam.fov/70);b.lv=q<3.2?0:q<13?1:q<30?2:3};
// усі сітки (й зігнуті кістками) — в одну нерухому, одразу спрощену
function freeze(list,cell){const P=[],I=[],v=new T.Vector3();for(const m of list){const g=m.geometry,b=P.length/3,p=g.attributes.position;for(let i=0;i<p.count;i++){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z)}const J=idxOf(g),d=m.matrixWorld.determinant()<0;for(let i=0;i<J.length;i+=3)d?I.push(b+J[i],b+J[i+2],b+J[i+1]):I.push(b+J[i],b+J[i+1],b+J[i+2])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const O=decimate(g,I,cell,{x:1,y:1,z:1},false),R=new Map(),n=g.attributes.normal,Q=[],N=[],J=O.map(i=>{let k=R.get(i);if(k===undefined){R.set(i,k=Q.length/3);Q.push(P[i*3],P[i*3+1],P[i*3+2]);N.push(n.getX(i),n.getY(i),n.getZ(i))}return k});
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(Q,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setIndex(J);return o}

/* ============ ЗВУК ============ */
let AC,master,music,bus=null; // bus — куди йдуть звуки: усе в master, а музика — через music
const vols={vol:70,mus:100},setVol=(k,v)=>{vols[k]=clamp(Number.isFinite(v)?v:vols[k],0,100);if(AC){master.gain.value=vols.vol/200;music.gain.value=vols.mus/100}};
const audio=()=>{try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination);music=AC.createGain();music.connect(master);setVol();loadTrack()}AC.resume()}catch{}};
const tone=(f0,f1,d,type='sine',v=.6,at=0)=>{if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(bus||master);o.start(t);o.stop(t+d)};
const noise=(d,f,v=.5,at=0)=>{if(!AC)return;const t=AC.currentTime+at,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(q).connect(g).connect(bus||master);s.start(t)};

