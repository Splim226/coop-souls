/* ============ ЛОКАЦІЯ «ГОЛОСКІВ-СІТІ» ============
   Сільська вулиця → покинутий ліс → храм. Координати — з плану 5: x — схід, z — південь, метри.
   Прийоми ті самі, що й у «Тернівці»: будинки, паркани, ворота й дерева — «фото» на кількох прямокутниках (img/village/photo.webp),
   нерухоме злите у великі шматки (Batch), далекі дерева — два прямокутники, дрібниці здалеку не малюються. */
let villageKit=null,villageG=null,villageTick=()=>{};
// де на «фото» лежить кожна річ: u0, v0, u1, v1
const VUV={"tower_f":[0.00208,0.61011,0.11804,0.99585],"glyph":[0.12219,0.64624,0.16565,0.99585],"temple":[0.1698,0.68579,0.55042,0.99585],"oak":[0.55457,0.71948,0.6842,0.99585],"tree1":[0.68835,0.74243,0.77209,0.99585],"bark":[0.77625,0.74634,0.8385,0.99585],"tree2":[0.84265,0.78101,0.92542,0.99585],"tree0":[0.84265,0.55981,0.92688,0.77271],"clayA_g":[0.68835,0.52271,0.80994,0.73413],"grey_g":[0.55457,0.50024,0.67273,0.71118],"tower_s":[0.1698,0.46753,0.26648,0.67749],"clayB_g":[0.27063,0.47778,0.3844,0.67749],"brick_g":[0.38855,0.48364,0.51697,0.67749],"white_g":[0.00208,0.43335,0.10364,0.60181],"brick_f":[0.67688,0.37427,0.91565,0.5144],"ivy0":[0.93103,0.87085,0.98035,0.99585],"ivy1":[0.93103,0.73755,0.98035,0.86255],"leaf0":[0.93103,0.60474,0.99329,0.72925],"leaf1":[0.93103,0.47192,0.99329,0.59644],"fern":[0.52112,0.36743,0.58337,0.49194],"grey_f":[0.27063,0.34692,0.42395,0.46948],"gred":[0.10779,0.33667,0.20154,0.45923],"pcol":[0.58752,0.36938,0.59705,0.49194],"bay0":[0.6012,0.37329,0.67175,0.49194],"bay1":[0.4281,0.35669,0.49866,0.47534],"bay2":[0.9198,0.34497,0.99036,0.46362],"bay3":[0.00208,0.3064,0.07263,0.42505],"ggreen":[0.6759,0.2478,0.74158,0.36597],"clayA_f":[0.4281,0.23169,0.59851,0.34839],"clayB_f":[0.74573,0.25708,0.89661,0.36597],"white_f":[0.20569,0.24048,0.34949,0.33862],"gfence":[0.60266,0.2688,0.65295,0.36499],"tyn":[0.00208,0.13354,0.49817,0.22339],"ivyd":[0.90076,0.25708,0.96155,0.33667],"gblue":[0.74573,0.17603,0.81873,0.24878],"bush0":[0.60266,0.19702,0.66614,0.2605],"bush1":[0.82288,0.1853,0.88635,0.24878],"tuft":[0.9657,0.27466,0.9967,0.33667],"pgable":[0.8905,0.20044,0.99475,0.24878]};
// плавна ламана через точки плану; крок — у метрах
const vSpline=(P,st)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)],n=max(1,Math.round(hypot(c[0]-b[0],c[1]-b[1])/st));for(let k=0;k<n;k++){const t=k/n,u=1-t,f=j=>{const p=b[j]+(c[j]-a[j])/6,q=c[j]-(d[j]-b[j])/6;return u*u*u*b[j]+3*u*u*t*p+3*u*t*t*q+t*t*t*c[j]};o.push([f(0),f(1)])}}o.push(P[P.length-1].slice());return o};
const VIL={street:vSpline([[262,118],[232,127],[202,139],[190,144.5],[178,145],[168,141],[160,137],[143,128],[130,121],[115,110],[96,98],[80,90],[65,80],[52,71],[36,63],[27,56],[22,48],[21,38]],1.5),
  trail:vSpline([[21,38],[24,25],[29,13],[20,2],[32,-10],[50,-7],[64,-15],[60,-29],[72,-37],[90,-38],[126,-38],[142,-44],[149,-58],[136,-70],[114,-65],[97,-75],[82,-71],[70,-80],[70,-97]],1.5),
  side:[[[21,38],[8,60],[-8,86],[-30,122]],[[21,38],[8,30],[-8,24],[-60,14]],[[21,38],[46,26],[92,14],[130,3],[198,-12],[260,-26]]].map(p=>vSpline(p,3)),
  back:vSpline([[204.5,138],[209,149],[214,162],[215,177],[208,190],[193,199],[172,205],[150,207]],1.5), // бічна вулиця за спиною гравців на старті: дійти можна до завалу за перехрестям
  L:3.7,R:5.1};// вулицею можна йти від L метрів ліворуч до R праворуч від осьової
/* --- межі: ходити можна лише по вулиці, стежці й у дворах --- коло {x,z,r} або прямокутник {x,z,hw,hd} */
const vWalk=(()=>{const A=[],cells=new Map(),C=8,add=s=>{A.push(s);const r=(s.r??hypot(s.hw,s.hd))+7;for(let i=Math.floor((s.x-r)/C);i<=Math.floor((s.x+r)/C);i++)for(let j=Math.floor((s.z-r)/C);j<=Math.floor((s.z+r)/C);j++){const k=i*1000+j;cells.has(k)?cells.get(k).push(s):cells.set(k,[s])}},
    seg=(L,rf,off=0)=>{for(let i=1;i<L.length;i++){let [ax,az]=L[i-1],[bx,bz]=L[i];const r=rf(ax,az);if(!r)continue;const l=hypot(bx-ax,bz-az)||1,nx=-(bz-az)/l*off,nz=(bx-ax)/l*off;add({x:(ax+bx)/2+nx,z:(az+bz)/2+nz,ax:ax+nx,az:az+nz,vx:bx-ax,vz:bz-az,l2:l*l,r,seg:1})}};
  seg(VIL.street,x=>x<206.5?(VIL.L+VIL.R)/2:0,(VIL.R-VIL.L)/2);
  seg(VIL.back,(x,z)=>z<147?3.5:0);
  seg(VIL.trail,(x,z)=>z>38?0:z>14&&z<28?3.5:x>66&&x<128&&z<-33&&z>-41?5.3:4.1);
  add({x:177,z:139.6,r:6.4});add({x:21.5,z:39,r:7});add({x:74,z:-83,r:9});
  add({x:107.2,z:-45,hw:20.2,hd:8.4});add({x:70,z:-88,hw:11,hd:5});add({x:70,z:-97,hw:1.45,hd:6});add({x:70,z:-117.6,hw:26.6,hd:18.9});
  // відстань до межі: від'ємна — усередині; q — найближча точка всередині
  const dist=(s,x,z)=>{if(s.hw){const dx=max(0,abs(x-s.x)-s.hw),dz=max(0,abs(z-s.z)-s.hd);return dx||dz?hypot(dx,dz):-min(s.hw-abs(x-s.x),s.hd-abs(z-s.z))}if(s.seg){const t=clamp(((x-s.ax)*s.vx+(z-s.az)*s.vz)/s.l2);return hypot(x-s.ax-s.vx*t,z-s.az-s.vz*t)-s.r}return hypot(x-s.x,z-s.z)-s.r};
  const best=(x,z)=>{let d=1e9,b=null;for(const s of cells.get(Math.floor(x/C)*1000+Math.floor(z/C))||A){const q=dist(s,x,z);if(q<d){d=q;b=s;if(d<=0)break}}return [d,b]};
  return {A,d:(x,z)=>best(x,z)[0],keep(p){const [d,s]=best(p.x,p.z);if(d<=0)return;if(s.hw){p.x=clamp(p.x,s.x-s.hw,s.x+s.hw);p.z=clamp(p.z,s.z-s.hd,s.z+s.hd);return}let cx=s.x,cz=s.z;if(s.seg){const t=clamp(((p.x-s.ax)*s.vx+(p.z-s.az)*s.vz)/s.l2);cx=s.ax+s.vx*t;cz=s.az+s.vz*t}const q=hypot(p.x-cx,p.z-cz)||1;p.x=cx+(p.x-cx)*s.r/q;p.z=cz+(p.z-cz)*s.r/q}}})();
// у лісі далі за серпанок нічого не видно, тож там і не малюємо
const vForest=(x,z)=>smooth(26,2,z-(x>40?(x-40)*-.12:0));
LOCS.village={name:'Голосків-Сіті',sol:[],cells:new Map(),keep:vWalk.keep,view:()=>lerp(95,62,vForest(cam.position.x,cam.position.z)),start:{x:184.5,z:144.9,a:-PI/2},
  fires:[{name:'Костьор на початку вулиці',x:175.5,z:137.8,r:11,a:-PI/2-.4},{name:'Костьор біля храму',x:77,z:-83,r:11,a:-PI*.75}],
  squads:[
    {n:[3,5,7,9],at:[[145.8,131.1],[135,125.9],[148.6,129],[139.6,124.1],[137.1,125.2],[144,128.5],[141.8,127.1],[135.7,121.5],[149.7,131.4]]},
    {n:[2,4,6,7],at:[[124.8,118.2],[121.5,115.1],[123,116.5],[123.1,113.5],[127.1,117.5],[117.5,114.3],[119.8,112.8]]},
    {n:[4,6,8,10],at:[[107.4,106.1],[101.7,102],[103.9,101.8],[97.7,101.6],[99.1,98.6],[108.3,103.1],[103,99.6],[93.9,98.6],[95.3,96.9],[102.9,103.8]]},
    {n:[3,5,7,9],at:[[76.3,87.8],[70,81.9],[74.4,85.5],[64,79.6],[70,85.2],[72.5,86.6],[67.5,80.8],[76.8,85.2],[71.8,83.2]]},
    {n:[2,4,6,7],at:[[23.1,53.3],[29,54.7],[29.8,61.1],[25.1,49.6],[27.5,57.8],[31.9,59.1],[25.4,54.6]]},
    {n:[2,4,5,7],at:[[25.9,8.1],[27.7,14.6],[29,9.8],[22.3,6.7],[22.9,2.2],[29.8,12],[25.1,5.5]]},
    {n:[2,4,6,7],at:[[32,-10.3],[39.7,-10.6],[34.9,-8.6],[46.2,-9.7],[38.5,-7.2],[29.9,-7.7],[29.6,-10.8]]},
    {n:[2,4,5,7],at:[[60.7,-25.6],[63.3,-21.2],[59.7,-21.3],[61.3,-19.3],[59.3,-28.1],[60.7,-14.9],[64,-23.5]]},
    {n:[2,3,5,6],at:[[77.3,-38.1],[86.5,-36.1],[81.5,-38],[73.9,-37.3],[72.3,-34.4],[79.9,-35.2]]},
    {n:[5,7,10,12],at:[[97.3,-46.8],[103.8,-47],[113.4,-46.9],[106.6,-52],[118.6,-46.6],[89.5,-52.6],[92.9,-49.5],[101.9,-52.8],[119.3,-50.1],[122.8,-50.3],[96.1,-52.5],[112.6,-52.4]]},
    {n:[2,4,6,7],at:[[143,-45.5],[147.8,-55.7],[146.7,-58.9],[147.8,-52],[143.3,-43.1],[145.3,-51],[145.4,-54]]},
    {n:[2,3,5,6],at:[[119,-66.2],[125.9,-68.2],[128,-67.4],[121.5,-64.6],[120.7,-69],[116,-66.7]]},
    {n:[1,3,4,6],at:[[104.1,-68.5],[91,-74.9],[105.7,-71.4],[101,-73.8],[99.4,-71.9],[93.5,-73.1]]}]};

/* --- файли локації: «фото», поверхні й статуї; вантажаться в меню, коли решта вже готова --- */
let vLoad=null;const vTex={};
function villageReady(){if(!vLoad){vLoad={n:0,st:false};const tl=new T.TextureLoader(),V='?v='+(document.querySelector('script[src*="village.js"]')?.src.split('?v=')[1]||1);
    for(const k of ['photo','stone','rub','mase','slate','red','tile','board','conc','grass','forest','road','trail','back']){vLoad.n++;const done=()=>{vLoad.n--;if(vTex[k].image)texQ.push(vTex[k])},t=vTex[k]=tl.load('img/village/'+k+'.webp'+V,done,undefined,done);t.colorSpace=T.SRGBColorSpace;t.anisotropy=k=='photo'?4:8;if(k!='photo')t.wrapS=t.wrapT=T.RepeatWrapping}
    const s=document.createElement('script');s.src='js/statues.js'+V;s.onload=()=>{vLoad.st=true;for(const f of vLoad.wait||[])f()};s.onerror=()=>{vLoad.st=true;vLoad.bad=true};document.head.append(s)}
  return !vLoad.n&&vLoad.st}
const vStatue=f=>vLoad.st?vLoad.bad||f():(vLoad.wait??=[]).push(f);

function buildVillage(){
  if(villageG)return;villageReady();const W=villageG=new T.Group();scene.add(W);makeSky();
  let ts=2261;const q=(a=0,b=1)=>{ts=ts*16807%2147483647;return a+(b-a)*ts/2147483647},pick=a=>a[q(0,a.length)|0],V3=(x,y,z)=>new T.Vector3(x,y,z),near=[];
  const main=new Batch(70),small=new Batch(26);let B=main;
  const vl=(o={})=>new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,...o}),
    even=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m}, // аркуш однаково світлий з обох боків
    M={photo:even(vl({map:vTex.photo,alphaTest:.45,side:T.DoubleSide})),leaf:even(vl({map:vTex.photo,alphaTest:.4,side:T.DoubleSide})),road:vl({map:vTex.road,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),trail:vl({map:vTex.trail,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),plain:vl(),field:vl({map:vTex.grass,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})};
  for(const k of ['stone','rub','mase','slate','red','tile','board','conc','grass','forest'])M[k]=vl({map:vTex[k],side:['slate','red','tile'].includes(k)?T.DoubleSide:T.FrontSide});
  // земля: трава плавно переходить у лісову підстилку; розгортка — світові метри / 6
  M.grass.onBeforeCompile=s=>{s.uniforms.fm={value:vTex.forest};s.fragmentShader='uniform sampler2D fm;\n'+s.fragmentShader.replace('#include <map_fragment>','{vec2 w=vec2(vMapUv.x,-vMapUv.y)*6.;float k=w.y-mix(24.,-12.,clamp((w.x-24.)/174.,0.,1.))+2.2*sin(w.x*.55)+1.6*sin(w.x*.9+w.y*1.3);diffuseColor*=mix(texture2D(map,vMapUv),texture2D(fm,vMapUv),smoothstep(2.5,-3.5,k));}')};
  const I4=new T.Matrix4(),at=(x,y,z,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V3(1,1,1)),rgb=(k)=>new T.Color(k,k,k);
  // чотирикутник a-b-c-d (низ ліворуч, низ праворуч, верх праворуч, верх ліворуч); n — власна нормаль
  const quad=(P,U,n)=>{const g=new T.BufferGeometry();n??=V3().subVectors(P[1],P[0]).cross(V3().subVectors(P[3],P[0])).normalize();g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[n.x,n.y,n.z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex([0,1,2,0,2,3]);return g};
  const uvOf=(k,f0=0,f1=1,g0=0,g1=1)=>{const [u,v,U,V]=VUV[k],a=lerp(u,U,f0),b=lerp(u,U,f1),c=lerp(v,V,g0),d=lerp(v,V,g1);return [a,c,b,c,b,d,a,d]};
  const pic=(k,P,o={})=>B.add(o.m||M.photo,quad(P,uvOf(k,o.f0,o.f1,o.g0,o.g1),o.n),o.M||I4,o.c??0xffffff,o);
  // коробка з розгорткою в метрах (s — метрів на повтор), без нижньої грані
  const boxG=(w,h,d,s,u0)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=D[i/4|0];const x=u.getX(i)*a,f=i>>2;u.setXY(i,(u0===undefined||f<2?x:f==5?x-w-u0:x+u0)/s,u.getY(i)*b/s)}g.setIndex(Array.from(g.index.array).filter((_,i)=>i/6<3||i/6>=4));return g};
  const box=(m,w,h,d,x,y,z,o={})=>B.add(m,boxG(w,h,d,o.s||4,o.u),o.M?o.M.clone().multiply(at(x,y,z,o.ry,o.rx,o.rz)):at(x,y,z,o.ry,o.rx,o.rz),o.c??0xffffff,o);

  /* --- рельєф --- вздовж вулиці: відстань від осьової (праворуч — додатна) і номер відрізка */
  const ST=VIL.street,TR=VIL.trail,tan=(L,i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]},SN=ST.map((_,i)=>tan(ST,i)),
    sd=(x,z)=>{let m=1e9,k=0;for(let i=0;i<ST.length;i++){const d=(ST[i][0]-x)**2+(ST[i][1]-z)**2;if(d<m){m=d;k=i}}const [tx,tz]=SN[k];return [Math.sign((x-ST[k][0])*-tz+(z-ST[k][1])*tx)*Math.sqrt(m),k]},
    off=(i,d)=>[ST[i][0]-SN[i][1]*d,ST[i][1]+SN[i][0]*d],atX=x=>{let k=0;for(let i=0;i<ST.length;i++)if(abs(ST[i][0]-x)<abs(ST[k][0]-x)&&ST[i][1]>42)k=i;return k};
  const G0=atX(174.4),G1=atX(170.2),B0=atX(187),B1=atX(151),Gm=172.3; // ворота й мур цегляного будинку
  const DROP=1.75,amp=i=>smooth(28,48,ST[i][0])*smooth(200,187,ST[i][0]),slope=i=>{const x=ST[i][0];return x>151&&x<187?max(smooth(169,170,x)*smooth(175.6,174.6,x)):1};
  // ліва сторона нижче дороги: біля муру — рівна стінка, далі — пологий схил
  const left=(d,i)=>-DROP*amp(i)*lerp(smooth(3.72,4.05,-d),smooth(3.7,12.4,-d),slope(i));
  const nz=(x,z)=>.5+.25*sin(x*.31+z*.17)+.25*sin(z*.41-x*.13),wd=vWalk.d;
  const sideD=(x,z)=>{let m=1e9;for(const L of VIL.side)for(const p of L)m=min(m,hypot(p[0]-x,p[1]-z));return m};
  const BK=VIL.back,ER=[...ST.filter(p=>p[0]>197),...BK],eD=(x,z)=>{if(x<112||z<80)return 99;let m=1e9;for(const p of ER)m=min(m,hypot(p[0]-x,p[1]-z));return m},
    low=(d,i,x,z)=>left(d,i)*smooth(16,34,eD(x,z)); // біля нової вулиці низина сходить нанівець
  const isL=(d,i,z)=>d<0&&i<ST.length-3&&z>40;
  const hgt=(x,z)=>{const [d,i]=sd(x,z);if(isL(d,i,z))return low(d,i,x,z);const k=wd(x,z);if(k<.3||z<-84&&z>-101&&x>59&&x<81)return 0;const s=smooth(3,9,sideD(x,z))*smooth(7,16,eD(x,z));return (z>34?.95*smooth(1.2,11,k):.7*nz(x,z)*smooth(1,8,k))*s};
  // ліворуч — смуги впоперек вулиці, решта — сітка
  {const O=[2.4,0,-3.6,-3.75,-4.05,-5.4,-7,-9,-11,-12.6,-18,-24,-30,-36,-43,-50,-60,-70,-84,-100],g=(i,d)=>{const [x,z]=off(i,d);return V3(x,d>-3.6?-.004:low(d,i,x,z)+(d<-13?(.12*nz(x,z)-.06)*smooth(4,9,eD(x,z)):0),z)};
   for(let i=0;i<ST.length-1;i++)for(let k=0;k<O.length-1;k++){const P=[g(i+1,O[k+1]),g(i,O[k+1]),g(i,O[k]),g(i+1,O[k])];const n=V3().subVectors(P[1],P[0]).cross(V3().subVectors(P[3],P[0])).normalize();if(n.y<0)n.negate();const G=quad(P,P.flatMap(p=>[p.x/6,-p.z/6]),n);const a=V3().subVectors(P[1],P[0]).cross(V3().subVectors(P[2],P[0]));if(a.y<0)G.setIndex([0,2,1,0,3,2]);B.add(M.grass,G,I4,rgb(.96-(k>2&&k<8?.08:0)),{cast:false})}
   // клітинки по 5 м; ті, що впираються в смугу вулиці, ділимо на метрові, щоб між ними й смугою не лишалося дірок
   const under=(x,z,s)=>x>=64&&x+s<=76&&z>=-138&&z+s<=-89||x>=42&&x+s<=98&&z>=-138&&z+s<=-97; // під кам'яною підлогою трави немає, лише метр під краєм
   const S_=5,H=new Map(),h=(i,j)=>{const k=i*1000+j;if(!H.has(k)){const x=i*S_,z=j*S_,[d,n]=sd(x,z);H.set(k,[isL(d-3,n,z)?0:hgt(x,z),isL(d-3,n,z)])}return H.get(k)},cell=(x,z,s,y)=>{const P=[V3(x,y[0],z+s),V3(x+s,y[1],z+s),V3(x+s,y[2],z),V3(x,y[3],z)];B.add(M.grass,quad(P,P.flatMap(p=>[p.x/6,-p.z/6])),I4,0xffffff,{cast:false})};
   for(let i=-17;i<52;i++)for(let j=-38;j<44;j++){const c=[h(i,j+1),h(i+1,j+1),h(i+1,j),h(i,j)],y=c.map(v=>v[0]),x=i*S_,z=j*S_;if(under(x,z,S_))continue;if(x>=40&&x<100&&z>=-140&&z<-85){for(let a=0;a<5;a++)for(let b=0;b<5;b++)if(!under(x+a,z+b,1)){const Y=(a,b)=>lerp(lerp(y[3],y[2],a/5),lerp(y[0],y[1],a/5),b/5);cell(x+a,z+b,1,[Y(a,b+1),Y(a+1,b+1),Y(a+1,b),Y(a,b)])}continue}if(!c.some(v=>v[1])){cell(x,z,S_,y);continue}
     const Y=(a,b)=>lerp(lerp(y[3],y[2],a/5),lerp(y[0],y[1],a/5),b/5),out=(a,b)=>{const [d,n]=sd(x+a,z+b);return !isL(d-2.2,n,z+b)};
     for(let a=0;a<5;a++)for(let b=0;b<5;b++)if(out(a,b)||out(a+1,b)||out(a,b+1)||out(a+1,b+1))cell(x+a,z+b,1,[Y(a,b+1),Y(a+1,b+1),Y(a+1,b),Y(a,b)])}
   const far=quad([V3(-300,-DROP-.1,420),V3(480,-DROP-.1,420),V3(480,-DROP-.1,40),V3(-300,-DROP-.1,40)],[-50,-70,80,-70,80,-6.67,-50,-6.67]);B.add(M.grass,far,at(0,0,0),0xffffff,{cast:false});
for(const [x0,x1,z0,z1] of [[-300,480,60,-84],[-300,40,-84,-140],[100,480,-84,-140],[-300,480,-140,-380]]){const P=[V3(x0,-.35,z0),V3(x1,-.35,z0),V3(x1,-.35,z1),V3(x0,-.35,z1)];B.add(M.grass,quad(P,P.flatMap(p=>[p.x/6,-p.z/6])),I4,0xffffff,{cast:false})}}
  // городи
  for(const [P,c,y] of [[[[100,150],[116,143],[106,168],[88,168]],0xc9d49a,-DROP],[[[44,96],[58,96],[44,150],[28,150]],0xd2a47a,-DROP],[[[60,108],[68,120],[50,160],[36,158]],0xb4d08a,-DROP],[[[128,84],[176,60],[190,80],[140,104]],0xc6d88c,.95],[[[118,58],[170,42],[178,54],[126,72]],0xd8bd86,.95],[[[84,40],[128,24],[138,36],[96,54]],0xc2d890,.95]]){const s=new T.Shape(P.map(([x,z])=>new T.Vector2(x,-z))),g=new T.ShapeGeometry(s);g.rotateX(-PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/5,p.getZ(i)/5);B.add(M.field,g,at(0,y+.13,0),c,{cast:false})}
  // дороги: одна смуга з «фото» вздовж ламаної; hf — висота
  const ribbon=(L,m,w,rep,hf,y=.012,c=0xffffff,F=L)=>{let l=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],[p,r]=tan(F,i),[e,f]=tan(F,i+1),s=hypot(b[0]-a[0],b[1]-a[1]),v=(x,z)=>V3(x,(hf?hf(x,z):0)+y,z);B.add(m,quad([v(a[0]+r*w,a[1]-p*w),v(a[0]-r*w,a[1]+p*w),v(b[0]-f*w,b[1]+e*w),v(b[0]+f*w,b[1]-e*w)],[0,l/rep,1,l/rep,1,(l+s)/rep,0,(l+s)/rep],V3(0,1,0)),I4,c,{cast:false});l+=s}};
  VIL.side.forEach((L,i)=>ribbon(L,M.road,2.9,24,null,.004+i*.003,0xe6e2d4));ribbon(BK,M.road,2.9,24,null,.008,0xe6e2d4);ribbon(ST,M.road,3.6,28);
  // перед храмом стежка виходить на кам'яну плиту: лягає поверх неї й плавно зникає
  {const n=TR.findIndex(p=>p[1]<-87.5),w=2.75,hf=(x,z)=>.016*smooth(-85,-87.5,z);ribbon(TR.slice(0,n+1),M.trail,w,21.6,hf,.012,0xffffff,TR);
   let l=0;for(let i=0;i<n;i++)l+=hypot(TR[i+1][0]-TR[i][0],TR[i+1][1]-TR[i][1]);const P=[],N=[],U=[],C=[],X=[];for(let i=n;i<TR.length&&TR[i][1]>-95.5;i++){const [x,z]=TR[i],[p,r]=tan(TR,i);if(i>n)l+=hypot(x-TR[i-1][0],z-TR[i-1][1]);const a=1-smooth(-88.8,-94,z);
     for(const k of [1,-1]){P.push(x+r*w*k,.028,z-p*w*k);N.push(0,1,0);U.push(k>0?0:1,l/21.6);C.push(1,1,1,a)}if(i>n){const b=P.length/3-4;X.push(b,b+1,b+2,b+1,b+3,b+2)}}
   const g=new T.BufferGeometry();for(const [k,a,c] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,c));g.setIndex(X);const o=new T.Mesh(g,M.trail.clone());o.receiveShadow=true;W.add(o)}
  ribbon(vSpline([[64,-37.6],[90,-38],[130,-38.6]],4),M.trail,4.4,30,null,.016);
  ribbon(vSpline([[172,145],[172.1,148],[171.6,152],[169.6,157],[166,161]],1),M.road,1.9,14,(x,z)=>{const [d,i]=sd(x,z);return min(0,left(d,i))},.05);

  /* --- будинки --- довга сторона (фасад із вікнами) дивиться на вулицю */
  // k — які «фото»; w — довжина вздовж вулиці, d — глибина, h — стіна, rh — дах; lean — нахил, sag — просілий дах
  const HD={brick:[8,12],clayA:[6,8.5],clayB:[5.6,7.5],white:[7,10],grey:[6.5,8.5]}; // розміри будинків на «фото»: на краях знімка — прозорий відступ, його обрізаємо
  const sdL=(L,x,z)=>{let k=0,m=1e9;L.forEach((p,i)=>{const d=hypot(p[0]-x,p[1]-z);if(d<m){m=d;k=i}});const [a,b]=tan(L,k);return [Math.sign((x-L[k][0])*-b+(z-L[k][1])*a)*m,k]};
  const house=(k,x,z,w,d,h,rh,roof,o={})=>{const [s,i]=o.on?sdL(o.on,x,z):sd(x,z),[tx,tz]=o.on?tan(o.on,i):SN[i],ry=(o.ry??Math.atan2(-tz,tx))+(s<0?0:PI),y=o.y??(s<0?-DROP*amp(i):hgt(x,z)-.12),T0=at(x,y,z,ry,0,o.lean||0),W2=w/2,D=d/2,c=o.c??0xffffff,P=(...a)=>a.map(p=>V3(...p));
    // місцеві осі: x — вздовж вулиці, z — до вулиці
    const e1=.17/(HD[k][1]+.24),e2=.17/(HD[k][0]+.24),fo={M:T0,f0:e1,f1:1-e1};box(M.conc,w-.08,h-.02,d-.08,0,h/2,0,{M:T0,c:o.c??0xd8d2c2,cast:false});
    pic(k+'_f',P([W2,0,-D],[-W2,0,-D],[-W2,h,-D],[W2,h,-D]),{...fo,c:0xd8d8d8});pic(k+'_f',P([-W2,0,D],[W2,0,D],[W2,h,D],[-W2,h,D]),{...fo,c});
    for(const u of [-1,1])pic(k+'_g',P([u*W2,0,u*D],[u*W2,0,-u*D],[u*W2,h+rh,-u*D],[u*W2,h+rh,u*D]),{M:T0,c,f0:e2,f1:1-e2});
    const ov=.55,HW=D+ov,RH=rh*HW/D,Y=h+rh+.06,n=o.sag?5:1,L=w+1.1,dip=t=>-(o.sag||0)*(1-(2*t-1)**2);for(const u of [-1,1])for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n,X=t=>(t-.5)*L,e=[P([X(a),Y-RH+dip(a)*.6,u*HW],[X(b),Y-RH+dip(b)*.6,u*HW],[X(b),Y+dip(b),0],[X(a),Y+dip(a),0])][0];if(u<0)[e[0],e[1],e[2],e[3]]=[e[1],e[0],e[3],e[2]];const l=hypot(HW,RH),uv=u>0?[a*L/4,0,b*L/4,0,b*L/4,l/4,a*L/4,l/4]:[b*L/4,0,a*L/4,0,a*L/4,l/4,b*L/4,l/4];B.add(roof,quad(e,uv),T0,o.rc??0xffffff)}
    if(o.chim){const X=w*.2,Y=h+rh-.5;for(let i=0;i<4;i++)pic('brick_g',P([-.33,0,.33],[.33,0,.33],[.33,1.7,.33],[-.33,1.7,.33]),{M:T0.clone().multiply(at(X,Y,.6,i*PI/2)),f0:.1,f1:.18,g0:.3,g1:.5});box(M.conc,.8,.1,.8,X,Y+1.73,.6,{M:T0,c:0xb8b0a4})};if(o.porch)box(M.conc,1.8,.35,1.2,W2+.6,.17,0,{M:T0,c:0xc8c2b2});solidBox(x,z,w+.3,d+.3,max(6.2,h+rh),ry);return T0};
  // ліворуч
  house('brick',163,150.8,13,9,3.7,2.9,M.slate,{chim:1,y:-DROP+.85});for(const i of [atX(163)])box(M.rub,13.2,1.1,9.2,163,-DROP+.4,150.8,{s:2.6,ry:Math.atan2(-SN[i][1],SN[i][0])});house('white',136,143,9,7,3.4,2.4,M.slate);house('grey',116,130,7,5,3,2,M.tile);house('white',91,112,7,6,3.1,2.2,M.slate,{c:0xe9e4d2});house('grey',79,103,10,7,3.6,2.5,M.slate,{c:0xe4e8ec});house('white',66,93,8,6,3.2,2.3,M.tile);house('grey',55,84.5,11,7,3.6,2.5,M.slate,{chim:1});house('white',43,77.5,10,7,3.5,2.4,M.slate,{c:0xdfe4e6});house('brick',29,74,8,7,3.4,2.4,M.tile,{y:0});house('grey',13,56,7,6,3.2,2.3,M.slate,{y:0});
  // силосна башта, як на знімку згори
  {const c=new T.CylinderGeometry(3.2,3.2,4.6,14,1,true);B.add(M.conc,c,at(70,-DROP+2.2,109),0xe6ebee);B.add(M.conc,new T.ConeGeometry(3.4,1.2,14),at(70,-DROP+5.1,109),0xd4dbe0)}
  // праворуч: сіра хата біля старту, три покинуті глиняні, дві звичайні й садиба
  const T17=house('grey',159.5,123.6,9,7,3.5,2.8,M.slate,{chim:1});house('clayA',145,117.4,8.5,6.4,3,2.6,M.slate,{lean:.07,sag:.45});house('clayB',104.5,92.6,8.5,6.4,2.9,2.6,M.slate,{lean:-.085,sag:.55});house('clayA',93,85.4,8.4,6.4,2.9,2.7,M.slate,{lean:.09,sag:.5,rc:0xd8d4c4});
  house('white',122,89,10,9,3.6,2.9,M.red,{chim:1});house('grey',110,78,10,8,3.5,2.6,M.slate);const T16=house('white',73.6,64.6,11,8,3.8,3.2,M.red,{chim:1,y:.6});
  // позаду старту: хати вздовж продовження вулиці й на бічній вулиці за перехрестям
  house('grey',204,122.5,10,8,3.6,2.7,M.slate,{chim:1,y:0});house('brick',227,114.5,11,8,3.7,2.8,M.slate,{chim:1,y:0});house('white',249,107.5,9,7,3.4,2.4,M.tile,{y:0});house('white',243,137,10,7.5,3.5,2.6,M.slate,{y:0,c:0xe9e4d2});
  for(const [k,x,z,w,d,h,r,m,o] of [['white',197.5,159,9,7,3.5,2.6,M.red,{chim:1}],['brick',201.5,175,9,7.5,3.5,2.6,M.slate,{}],['grey',187.5,188,9,7,3.5,2.6,M.tile,{chim:1}],['white',168,193.5,10,7.5,3.5,2.6,M.slate,{chim:1}],
    ['white',222,146.5,10,7.5,3.5,2.6,M.slate,{chim:1}],['grey',228,164.5,10,7.5,3.6,2.7,M.red,{}],['white',225.5,184.5,10,7.5,3.5,2.6,M.tile,{chim:1}],['brick',206.5,206.5,10,7.5,3.6,2.7,M.red,{}]])house(k,x,z,w,d,h,r,m,{...o,y:0,on:BK});
  // перешкоди й номери будинків ставить block(); фронт будинку — у бік вулиці
  const wallS=(a,b,h,t,jump)=>solidBox((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1]),t,h,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),jump);
  // відрізок стіни від a до b: y0…y0+h, товщина t
  const seg=(m,a,b,y0,h,t,o={})=>{const l=hypot(b[0]-a[0],b[1]-a[1]);box(m,l+(o.e||0),h,t,(a[0]+b[0])/2,y0+h/2,(a[1]+b[1])/2,{ry:Math.atan2(-(b[1]-a[1]),b[0]-a[0]),...o,u:(o.u||0)-(o.e||0)/2});return l}; // u — скільки метрів стіни вже пройдено: малюнок кладки йде без розривів
  const flat=(k,a,b,y0,h,o={})=>pic(k,[V3(a[0],y0,a[1]),V3(b[0],y0,b[1]),V3(b[0],y0+h,b[1]),V3(a[0],y0+h,a[1])],o);

  /* --- паркани вулиці --- */
  // низький кам'яний мур по обидва боки воріт цегляного будинку; знизу він же підпірна стінка
  for(const [p,r] of [[B0,G0],[G1,B1]]){let u=0;for(let i=p;i<r;i+=2){const a=off(i,-4),b=off(min(i+2,r),-4);seg(M.rub,a,b,-DROP,DROP+.95,.42,{s:2.6,e:.1,c:rgb(1.5),u});u+=seg(M.conc,a,b,.95,.09,.54,{s:2,c:0xcfc8b8,e:.12,u})}}
  {const a=off(G0,-4),b=off(G1,-4);for(const p of [a,b]){box(M.rub,.85,DROP+1.55,.85,p[0],(1.55-DROP)/2,p[1],{s:2.2,ry:.3,c:rgb(1.5)});box(M.conc,1.02,.12,1.02,p[0],1.6,p[1],{s:2,ry:.3,c:0xcfc8b8})}flat('gblue',b,a,.02,1.5)}
  // старий порослий тин біля глиняних хат
  const along=(x0,x1,d,f)=>{let l=0;for(let i=atX(x0),e=atX(x1);i<e;i++){const a=off(i,d),b=off(i+1,d),s=hypot(b[0]-a[0],b[1]-a[1]);f(a,b,l,s);l+=s}};
  for(const [x0,x1] of [[152.5,136],[113,84.5]])along(x0,x1,5.65,(a,b,l,s)=>{const u=l/21.4%1,v=min(1,u+s/21.4);flat('tyn',a,b,-.12,2,{f0:u,f1:v,c:l%6<3?0xffffff:0xeeeee4})});
  // паркани звичайних дворів: профнастил або камінь, у кожного двору свої ворота
  M.tin=vl({map:canvasTex(256,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);for(let i=0;i<8;i++){const x=i*32,k=g.createLinearGradient(x,0,x+32,0);for(const [t,c] of [[0,.62],[.12,1],[.42,.96],[.52,.6],[.62,.78],[.9,.8],[1,.62]])k.addColorStop(t,`rgb(${c*255|0},${c*255|0},${c*255|0})`);g.fillStyle=k;g.fillRect(x,0,32,256)}
    for(let i=0;i<26;i++){const x=Math.random()*256,y=200+Math.random()*56,r=6+Math.random()*16,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'rgba(120,84,52,.35)');k.addColorStop(1,'rgba(120,84,52,0)');g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2)}g.fillStyle='rgba(70,60,48,.25)';g.fillRect(0,238,256,18)},true)});
  const DK=c=>new T.Color(c).multiplyScalar(.55),
    // d — відступ від осьової, i0…i1 — відрізок вулиці, gi — де ворота, m — матеріал, c — колір
    yard=(i0,i1,d,gi,m,c,O=off)=>{const tin=m==M.tin,h=tin?1.6:1.05,G=d<0?-1:1,p=k=>O(k,d);let e=gi;while(e<i1&&hypot(p(e)[0]-p(gi)[0],p(e)[1]-p(gi)[1])<3.3)e++;
      const post=q0=>tin?(box(M.plain,.12,h+.32,.12,q0[0],(h+.32)/2-.1,q0[1],{ry:.5,c:DK(c)}),box(M.plain,.17,.05,.17,q0[0],h+.24,q0[1],{ry:.5,c:DK(c)})):(box(m,.62,h+.5,.62,q0[0],(h+.3)/2,q0[1],{s:2.4,ry:.5,c}),box(M.conc,.78,.1,.78,q0[0],h+.44,q0[1],{s:2,ry:.5,c:0xd2cabb}));
      for(const [a0,a1] of [[i0,gi],[e,i1]]){let u=0,n=0;for(let i=a0;i<a1;i+=2){const a=p(i),b=p(min(i+2,a1));if(tin){seg(m,a,b,-.05,h,.05,{s:1.6,e:.02,u,c});u+=seg(M.plain,a,b,h-.06,.07,.1,{c:DK(c),e:.03});post(a)}else{seg(m,a,b,-.4,h+.4,.4,{s:2.8,e:.06,u,c});u+=seg(M.conc,a,b,h,.09,.52,{s:2,c:0xd2cabb,e:.08,u});if(n%4==0)post(a)}n++}}
      for(const k of [i0,gi,e,i1])post(p(k));const a=p(gi),b=p(e);
      if(tin){const x=[lerp(a[0],b[0],.5),lerp(a[1],b[1],.5)];for(const [s,t] of [[a,x],[x,b]]){seg(m,s,t,.08,h+.05,.05,{s:1.6,e:-.1,c:new T.Color(c).multiplyScalar(.82)});for(const y of [.08,.85,h+.09])seg(M.plain,s,t,y,.06,.09,{e:-.08,c:DK(c)})}}else flat('gblue',G<0?b:a,G<0?a:b,.02,h+.35,{c:0xdfe6d8})};
  {const g=[[136,143],[116,130],[91,112],[79,103],[66,93],[55,84.5],[43,77.5],[29,74]].map(p=>sd(...p)[1]),end=(()=>{let k=ST.length-1;while(ST[k][1]<48.5)k--;return k})(),
     K=[[M.tin,0x5f8a63],[M.mase,0xffffff],[M.tin,0x9a5a44],[M.rub,rgb(1.5)],[M.tin,0x5d7f9c],[M.mase,0xffffff],[M.tin,0x8b7a5a],[M.rub,rgb(1.5)]];
   for(let k=0;k<g.length;k++){const a=k?Math.round((g[k-1]+g[k])/2):B1,b=k<g.length-1?Math.round((g[k]+g[k+1])/2):end;yard(a,b,-4,clamp(g[k],a+2,b-5),K[k][0],K[k][0]==M.tin?new T.Color(K[k][1]).multiplyScalar(1.45):K[k][1])}
   const T1=c=>new T.Color(c).multiplyScalar(1.45),oB=(i,d)=>{const [a,b]=tan(BK,i);return [BK[i][0]-b*d,BK[i][1]+a*d]},bi=z=>BK.findIndex(p=>p[1]>=z),n=BK.length-1;
   yard(atX(199.3),atX(187),-4,atX(194),M.mase,0xffffff);yard(atX(217),atX(198),5.7,atX(209),M.tin,T1(0x5d7f9c));yard(atX(238),atX(217),5.7,atX(230),M.mase,0xffffff);yard(atX(258),atX(238),5.7,atX(250),M.tin,T1(0x5f8a63));yard(atX(258),atX(211),-4,atX(236),M.tin,T1(0x9a5a44));
   const bx=x=>BK.findIndex(p=>p[1]>185&&p[0]<=x);yard(bi(144.5),bi(165),4,bi(153),M.tin,T1(0x5f8a63),oB);yard(bi(165),bi(184),4,bi(172),M.rub,rgb(1.5),oB);yard(bi(184),bx(178),4,bx(194),M.mase,0xffffff,oB);yard(bx(178),n,4,bx(170),M.tin,T1(0x9a5a44),oB);
   yard(bi(143.5),bi(155),-4,bi(147),M.mase,0xffffff,oB);yard(bi(155),bi(174),-4,bi(162),M.tin,T1(0x5d7f9c),oB);yard(bi(174),bi(191),-4,bi(181),M.rub,rgb(1.5),oB);yard(bi(191),n,-4,bx(199),M.tin,T1(0x8b7a5a),oB);
   yard(atX(168),atX(153.5),5.7,atX(159),M.tin,0x9a5a44);yard(atX(134.5),atX(114),5.7,atX(126),M.tin,0x5f8a63)}
  // садиба: висока кам'яна кладка, стовпи, червоні ворота
  {const i0=atX(83),i1=atX(58),g0=atX(72.6),mid=off(g0,5.7),g1=(()=>{let k=g0;while(hypot(off(k,5.7)[0]-mid[0],off(k,5.7)[1]-mid[1])<4.1)k++;return k})(),pil=p=>{box(M.mase,.72,2.75,.72,p[0],1.37,p[1],{s:2.4,ry:.55});box(M.conc,.92,.14,.92,p[0],2.8,p[1],{s:2,ry:.55,c:0xd9d2c2})},
     wl=(a,b,u=0)=>{seg(M.mase,a,b,-.1,2.5,.42,{s:3,e:.05,u});return u+seg(M.conc,a,b,2.4,.1,.58,{s:2,c:0xd9d2c2,e:.06,u})};
   for(const [p,r] of [[i0,g0],[g1,i1]]){let u=0;for(let i=p;i<r;i+=2){const a=off(i,5.7),b=off(min(i+2,r),5.7);u=wl(a,b,u);if((i-p)%4==0)pil(a)}}for(const i of [g0,g1,i1])pil(off(i,5.7));
   for(const i of [i0,i1]){let a=off(i,5.7),u=0;for(const d of [11,16.5,22,27]){const b=off(i,d);u=wl(a,b,u);pil(b);a=b}}wl(off(i0,27),off(i1,27));
   flat('gred',off(g1,5.7),off(g0,5.7),.03,2.85)}
  // таблички з номерами
  const plate=(n,T0,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(.5,.36),new T.MeshLambertMaterial({map:canvasTex(128,92,g=>{g.fillStyle='#1f4a8c';g.fillRect(0,0,128,92);g.strokeStyle=g.fillStyle='#f4f4ee';g.lineWidth=5;g.strokeRect(6,6,116,80);g.font='700 62px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,49)})}));o.applyMatrix4(T0.clone().multiply(at(x,y,z)));W.add(o)};
  plate('17',T17,0,2.3,3.54);plate('16',T16,0,2.6,4.04);

  /* --- завали на бічних дорогах: далі не пройти --- */
  const log=(x,z,ry,l,r,y=r*.8,rz=0)=>{const g=new T.CylinderGeometry(r*.8,r,l,7,1,true);g.rotateZ(PI/2);const u=g.attributes.uv,[a,b,c,d]=VUV.bark;for(let i=0;i<u.count;i++)u.setXY(i,lerp(a,c,u.getX(i)),lerp(b,d,u.getY(i)));B.add(M.photo,g,at(x,y,z,ry,0,rz),0xe8dccb)};
  const cross=(k,x,y,z,w,h,o={},m=M.leaf,b=small)=>{const a=o.a??q(0,3.14),uv=uvOf(k);for(let i=0;i<(o.n||2);i++){const t=a+i*PI/(o.n||2),c=cos(t)*w/2,s=sin(t)*w/2;b.add(m,quad([V3(x-c,y,z-s),V3(x+c,y,z+s),V3(x+c,y+h,z+s),V3(x-c,y+h,z-s)],uv,V3(0,1,0)),I4,o.c??0xffffff,{cast:!!o.cast})}};
  // кущ біля дороги — купка листяних карток, далі від неї — три «фото» навхрест
  const bush=(x,z,k,y=hgt(x,z))=>{if(wd(x,z)<4.5){const lf=pick(['leaf0','leaf0','leaf1']),uv=uvOf(lf),t=q(.8,1.05),n=11;for(let i=0;i<n;i++){const a=i*2.4+q(-.3,.3),e=i<6?q(.1,.35):q(.5,1.3),r=1.05*k*cos(e),s=q(.62,.85)*k,D=V3(cos(a)*cos(e),sin(e)+.25,sin(a)*cos(e)).normalize(),X=V3(-sin(a),q(-.25,.25),cos(a)).normalize(),Y=V3().crossVectors(X,V3(cos(a+q(-.5,.5)),q(-.2,.5),sin(a+q(-.5,.5)))).normalize(),C=V3(x+cos(a)*r*.75,y+(.32+sin(e)*.62)*k,z+sin(a)*r*.75),c=(u,v)=>C.clone().addScaledVector(X,u*s).addScaledVector(Y,v*s);small.add(M.leaf,quad([c(-1,-1),c(1,-1),c(1,1),c(-1,1)],uv,D),I4,rgb(t*(i<6?.8:1.02)),{cast:false})}
      cross('bush0',x,y-.15*k,z,1.9*k,1.15*k,{n:2,c:rgb(t*.62)});return}
    cross(pick(['bush0','bush1','bush0']),x,y-.12*k,z,2.9*k,1.45*k*q(.9,1.25),{n:3,c:rgb(q(.8,1.05)),cast:false})};
  const stop=(x,z,ry)=>{log(x,z,ry+q(-.12,.12),8.5,.36);log(x+cos(ry)*1.2,z-sin(ry)*1.2,ry+.5,6,.24,.75,.12);for(let i=-3;i<4;i++){bush(x+cos(ry)*i*1.35+q(-.4,.4),z-sin(ry)*i*1.35+q(-.4,.4),q(.8,1.15),0)}};
  for(const [L,i] of [[ST,atX(212)],[BK,BK.findIndex(p=>p[1]>152.5)]]){const [tx,tz]=tan(L,i);stop(...L[i],Math.atan2(tx,tz))}
  for(const L of VIL.side){const i=L.findIndex(p=>hypot(p[0]-21.5,p[1]-39)>8.6),[tx,tz]=tan(L,i);stop(L[i][0],L[i][1],Math.atan2(tx,tz))}

  /* --- зелені ворота й леви --- */
  const stat=[];
  {const i=TR.findIndex(p=>p[1]<27.4),[tx,tz]=tan(TR,i),[cx,cz]=TR[i],P=(u,v)=>[cx-tz*u+tx*v,cz+tx*u+tz*v]; // u — праворуч, v — уперед
   for(const u of [-1,1]){const h=P(u*3.05,0),e=P(u*(3.05+2.9*.15),2.87);flat('ggreen',e,h,.04,2.66);const p=P(u*3.15,0);box(M.plain,.15,2.6,.15,p[0],1.3,p[1],{c:0x1e6b48});solidRound(p[0],p[1],.14);wallS(h,e,2.6,.1,false);for(let k=0;k<5;k++){const a=P(u*(3.22+k*2.3),0),b=P(u*(5.45+k*2.3),0);flat('gfence',u>0?a:b,u>0?b:a,hgt(...a)-.08,2.2)}}
   // леви всередині, дивляться на тих, хто заходить
   const j=TR.findIndex(p=>p[1]<19.6),[sx,sz]=tan(TR,j),[X,Z]=TR[j];for(const u of [-1,1]){const x=X-sz*u*4.35,z=Z+sx*u*4.35,ry=Math.atan2(-sx,-sz)-u*.2,T0=at(x,0,z,ry);box(M.conc,1.75,.3,4.1,0,.12,0,{M:T0,s:2.4});for(const k of [-1.35,0,1.35])box(M.conc,.8,.82,.7,0,.66,k,{M:T0,s:2.4,c:0xdcd6c8});box(M.conc,1.72,.14,3.85,0,1.12,0,{M:T0,s:2.4});solidBox(x,z,1.8,4.1,2.6,ry,false);stat.push(['lion',T0.clone().multiply(at(0,1.19,.12)),1.28])}}

  /* --- лісові руїни: вежа й відкритий павільйон --- */
  {const K=1.15,x=77,Z=-43.9,w=3.4*K,D=8.1*K,H=8.6*K,R=2.6*K;box(M.stone,2*w-.1,H,D-.1,x,H/2,Z-D/2,{cast:false});flat('tower_f',[x-w,Z],[x+w,Z],-.06,11.3*K,{f0:.02,f1:.98});flat('tower_f',[x+w,Z-D],[x-w,Z-D],-.06,11.3*K,{c:0xcfcfcf,f0:.02,f1:.98});flat('tower_s',[x+w,Z],[x+w,Z-D],0,8.8*K,{f0:.02,f1:.98});flat('tower_s',[x-w,Z-D],[x-w,Z],0,8.8*K,{f0:.02,f1:.98});
   for(const u of [-1,1]){const X=x+u*(w+.5),y=H+R*(1-(w+.5)/w)+.08,P=[V3(X,y,Z+.45),V3(X,y,Z-D-.45),V3(x,H+R+.1,Z-D-.45),V3(x,H+R+.1,Z+.45)];if(u<0){[P[0],P[1]]=[P[1],P[0]];[P[2],P[3]]=[P[3],P[2]]}B.add(M.slate,quad(P,[0,0,2.6,0,2.6,1.3,0,1.3]),I4,0xd8d6cc)}
   for(let i=0;i<7;i++)box(M.stone,q(.3,.7),q(.2,.4),q(.3,.6),x+q(-3.6,3.6),.12,Z+q(.3,1.1),{ry:q(0,3),rz:q(-.4,.4)});cross('ivy0',x-2.9,0,Z+.12,2.6,4.2,{n:1,a:0,c:rgb(.75)});cross('ivy1',x+3.1,0,Z+.12,2.4,3.4,{n:1,a:0,c:rgb(.75)});solidBox(x,Z-D/2,w*2+.2,D+.2,12)}
  {const x0=87,x1=127,z1=-43.5,z0=-53.4,N=9,b=(x1-x0)/N,H=3.15,c0=0xd6cbb4,open=[1,3,5,7];
   box(M.conc,41,.12,10.8,107,0,-48.45,{s:3,c:c0,cast:false});box(M.conc,40.6,.14,10.4,107,H+.22,-48.45,{s:4,c:rgb(2.1)});B.add(M.conc,quad([V3(x0,H+.14,z0),V3(x1,H+.14,z0),V3(x1,H+.14,z1),V3(x0,H+.14,z1)],[0,0,10,0,10,2.5,0,2.5]),I4,0xa9a69e,{cast:false});
   const col=(x,z)=>{box(M.conc,.46,H,.46,x,H/2+.04,z,{s:2.2,c:0xe4dcc8});solidBox(x,z,.5,.5,4)};
   for(const z of [z1,z0])for(let i=0;i<=N;i++)col(x0+i*b,z);for(const x of [x0,x1])col(x,-48.45);
   for(let i=0;i<N;i++){const a=x0+i*b+.24,e=a+b-.48;flat('bay'+i%4,[e,z0],[a,z0],.4,2.86);if(open.includes(i)){flat('bay'+(i+1)%4,[a,z1],[e,z1],2.45,.81,{g0:.716});continue}flat('bay'+(i+1)%4,[a,z1],[e,z1],.4,2.86);solidBox((a+e)/2,z1,e-a,.2,1.25)}
   for(const [x,u] of [[x0,1],[x1,-1]])for(const [a,e] of [[z0,-48.45],[-48.45,z1]]){const A=[x,u>0?a+.24:e-.24],E=[x,u>0?e-.24:a+.24];flat('bay'+(u>0?1:3),A,E,.4,2.86);solidBox(x,(a+e)/2,.2,e-a,1.25,0,false)}
   // дах
   const y=H+.3,R=2.35;for(const u of [-1,1]){const Z=u>0?z1+.7:z0-.7,P=u>0?[V3(x0-.6,y,Z),V3(x1+.6,y,Z),V3(x1+.6,y+R,-48.45),V3(x0-.6,y+R,-48.45)]:[V3(x1+.6,y,Z),V3(x0-.6,y,Z),V3(x0-.6,y+R,-48.45),V3(x1+.6,y+R,-48.45)];B.add(M.slate,quad(P,[0,0,10.3,0,10.3,1.5,0,1.5]),I4,0xd9d8d0)}
   flat('pgable',[x0-.35,z0-.5],[x0-.35,z1+.5],y-.08,R);flat('pgable',[x1+.35,z1+.5],[x1+.35,z0-.5],y-.08,R);
   // уламки всередині
   for(let i=0;i<26;i++)box(pick([M.board,M.board,M.conc]),q(.5,1.7),.05,q(.12,.3),q(x0+1,x1-1),.09,q(z0+.8,z1-1),{ry:q(0,3),s:1.6,c:pick([0xffffff,0xd8c890,0x93a9c4]),cast:false});
   for(const x of [90,99,113,124])cross('ivyd',x,1.95,z1+.14,3,1.5,{n:1,a:0});for(const x of [87.3,100.6,126.6])cross('ivy1',x,0,z1+.3,1.7,3,{n:1,a:0})}

  /* --- храм --- фасад дивиться на південь, у нішах — статуї */
  {const X=70,Z=-95.8,D=2.4,st=M.stone;flat('temple',[X-13,Z],[X+13,Z],-.1,10.6);flat('temple',[X+13,Z-D],[X-13,Z-D],-.1,10.6,{c:0xdadada});
   const archW=(cx,r,ys,d,back)=>{const p=[[-r,0],[-r,ys]];for(let i=1;i<9;i++){const a=PI-i/9*PI;p.push([cos(a)*r,ys+sin(a)*r])}p.push([r,ys],[r,0]);let l=0;for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,e]=p[i+1],s=hypot(c-a,e-b);B.add(st,quad([V3(cx+a,b,Z),V3(cx+a,b,Z-d),V3(cx+c,e,Z-d),V3(cx+c,e,Z)],[0,l/4,d/4,l/4,d/4,(l+s)/4,0,(l+s)/4]),I4,0xc9c6b4);l+=s}if(back)B.add(st,quad([V3(cx-r-.2,0,Z-d),V3(cx+r+.2,0,Z-d),V3(cx+r+.2,ys+r+.2,Z-d),V3(cx-r-.2,ys+r+.2,Z-d)],[0,0,1,0,1,2,0,2]),I4,0x8f8d7e)};
   archW(X,1.76,4.1,D);for(const u of [-1,1]){archW(X+u*5.9,2.06,5.6,1.5,1);B.add(st,quad([V3(X+u*5.9+2.3,0,Z-D+.1),V3(X+u*5.9-2.3,0,Z-D+.1),V3(X+u*5.9-2.3,8,Z-D+.1),V3(X+u*5.9+2.3,8,Z-D+.1)],[0,0,1.1,0,1.1,2,0,2]),I4,0xc4c2b2)}
   box(st,25,.3,D-.1,X,9.05,Z-D/2);
   for(const u of [-1,1]){const x=X+u*14.6;const g=new T.CylinderGeometry(2.55,2.9,11.5,8,1,true);g.rotateY(PI/8);const k=g.attributes.uv;for(let i=0;i<k.count;i++)k.setXY(i,k.getX(i)*4,k.getY(i)*2.9);B.add(st,g,at(x,5.7,Z-.8),0xffffff);B.add(st,new T.CircleGeometry(2.5,8),at(x,11.2,Z-.8,0,-PI/2),0x9a9886);for(let i=0;i<8;i++){const a=i/8*6.283;box(st,1.1,1.1,.6,x+sin(a)*2.3,11.9-(i%3==1?.5:0),Z-.8+cos(a)*2.3,{ry:a})}solidRound(x,Z-.8,2.9);
    // постамент і собака
    const px=X+u*5.9,pz=Z+1.75;box(st,4.3,.32,3.5,px,.16,pz);box(st,3.85,.72,3.1,px,.66,pz);box(st,4.1,.2,3.35,px,1.08,pz);box(st,3.8,.12,3.05,px,1.22,pz);solidBox(px,pz-.3,4.3,4.2,9,0,false);stat.push([u<0?'dogA':'dogB',at(px,1.27,pz+(u>0?.1:0)),u<0?2.25:2.35]);
    solidBox(X+u*7.4,Z-D/2,11.2,D+.3,10,0,false);
    const ox=X+u*10.4,oz=Z+3.8,h=u>0?3.6:2.2,r0=.4,r1=.26;for(let i=0;i<4;i++)pic('glyph',[V3(-r0,.4,r0),V3(r0,.4,r0),V3(r1,h+.4,r1),V3(-r1,h+.4,r1)],{M:at(ox,0,oz,i*PI/2)});B.add(st,new T.ConeGeometry(.42,.6,4).toNonIndexed(),at(ox,h+.7,oz,PI/4));box(st,1.3,.45,1.3,ox,.22,oz);solidBox(ox,oz,1.3,1.3,3,0,false);
    cross('ivy0',X+u*9.1,0,Z+.25,2.4,u>0?5.4:4.2,{n:1,a:0,c:rgb(.68)});cross('ivy0',X+u*12.2,0,Z+.5,3.4,u>0?5.6:7,{n:1,a:0,c:rgb(.62)})}
   // двір боса: мури, плити, колони
   const wl=(x0,z0,x1,z1,h)=>{seg(st,[x0,z0],[x1,z1],-.2,h+.2,1,{});const n=Math.round(hypot(x1-x0,z1-z0)/2.6);for(let i=0;i<n;i++)if(q()<.75){const t=(i+.5)/n;box(st,1.25,.8,1,lerp(x0,x1,t),h+.4,lerp(z0,z1,t),{ry:x0==x1?PI/2:0})}wallS([x0,z0],[x1,z1],h,1.1,false)};
   wl(42,-97.4,53,-97.4,5);wl(87,-97.4,98,-97.4,5);wl(42,-97.4,42,-138,5.4);wl(98,-97.4,98,-138,5.4);wl(42,-138,98,-138,6.2);
   // підлога дрібними плитами: на величезних трикутниках відеокарта помиляється, що лежить вище
   const floor=(x0,z0,x1,z1,nx,nz,y,U,V,c)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i/nx,b=(i+1)/nx,d=j/nz,e=(j+1)/nz,X=t=>lerp(x0,x1,t),Y=t=>lerp(z0,z1,t);B.add(st,quad([V3(X(a),y,Y(d)),V3(X(b),y,Y(d)),V3(X(b),y,Y(e)),V3(X(a),y,Y(e))],[a*U,d*V,b*U,d*V,b*U,e*V,a*U,e*V]),I4,c,{cast:false})}};
   floor(42,-97.5,98,-138,14,10,.014,18,13,rgb(1.15));floor(63,-88,77,-97.5,5,4,.02,4.6,3.17,0xcfcab2);
   const cg=(h)=>{const g=new T.CylinderGeometry(.5,.6,h,9,1,true),k=g.attributes.uv;for(let i=0;i<k.count;i++)k.setXY(i,k.getX(i),k.getY(i)*h/4);return g};
   for(const x of [47.5,92.5])for(let i=0;i<6;i++){const z=-104-i*6,h=[5.2,5.2,2.1,5.2,1.3,5.2][(i+(x>70?2:0))%6];B.add(st,cg(h),at(x,h/2,z));box(st,1.5,.35,1.5,x,.17,z);if(h>5)box(st,1.4,.4,1.4,x,h+.2,z);else B.add(st,new T.CircleGeometry(.5,9),at(x,h,z,0,-PI/2));solidRound(x,z,.8,h<2?2.2:h)}
   for(const x of [52,59,81,88]){B.add(st,cg(5.4),at(x,2.7,-134.2));box(st,1.5,.35,1.5,x,.17,-134.2);box(st,1.4,.4,1.4,x,5.6,-134.2);solidRound(x,-134.2,.8,6)}box(st,9.5,.6,1.1,55.5,6.1,-134.2);
   for(const x of [44,60,80,96])cross('ivy'+(x/4%2),x,0,-137.3,3.4,5.4,{n:1,a:0,c:rgb(.65)})}
  // статуї: зблизька докладні, здалеку спрощені
  const sm=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}),lods=[];let nt=0;
  vStatue(()=>{const G={},geo=k=>{if(G[k])return G[k];const s=STATUES[k],b=Uint8Array.from(atob(s.d),c=>c.charCodeAt(0)),d=new DataView(b.buffer),P=new Float32Array(s.n*3),N=new Float32Array(s.n*3),K=new Float32Array(s.n*3);for(let i=0,o=0;i<s.n;i++,o+=12)for(let a=0;a<3;a++){P[i*3+a]=lerp(s.lo[a],s.hi[a],d.getUint16(o+a*2,true)/65535);N[i*3+a]=d.getInt8(o+6+a)/127;K[i*3+a]=(d.getUint8(o+9+a)/255)**2}
      const at0=[['position',P],['normal',N],['color',K]].map(([n,x])=>[n,new T.BufferAttribute(x,3)]);let o=s.n*12;return G[k]=s.i.map(n=>{const g=new T.BufferGeometry(),I=new Uint16Array(n);for(let i=0;i<n;i++,o+=2)I[i]=d.getUint16(o,true);for(const [m,x] of at0)g.setAttribute(m,x);g.setIndex(new T.BufferAttribute(I,1));return g})};
    for(const [k,M0,s] of stat){const L=geo(k).map(g=>{const o=new T.Mesh(g,sm);o.applyMatrix4(M0);o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;W.add(o);return o});lods.push(L)}nt=0});

  /* --- зелень --- */
  // дерево зблизька: стовбур, гілки й листяні картки; здалеку — «фото» хрест-навхрест
  const SZ=[[9.09,11.5],[9.06,13.68],[7.74,10.01],[14.77,15.74]];
  const treeG=(k)=>{const [w,H]=SZ[k],P=[],N=[],U=[],C=[],I=[],put=(g,M0,c,uv)=>{const b=P.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=V3(),m=new T.Matrix3().getNormalMatrix(M0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M0);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(m).normalize();N.push(v.x,v.y,v.z);U.push(lerp(uv[0],uv[2],u.getX(i)),lerp(uv[1],uv[3],u.getY(i)));C.push(c,c,c)}for(const i of g.index.array)I.push(b+i)},
      br=(a,b,r0,r1,s)=>{const d=V3().subVectors(b,a),l=d.length();put(new T.CylinderGeometry(r1,r0,l,s,1,true),new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),V3(1,1,1)),.95,VUV.bark)};
    const r=k==3?.62:.26,y1=H*(k==3?.3:.42),top=V3(q(-.3,.3),y1,q(-.3,.3)),cy=H*.68,R=w*.4,RY=H*.29;br(V3(0,-.3,0),top,r*1.15,r*.75,7);const n=k==3?7:4;for(let i=0;i<n;i++){const a=i/n*6.283+q(-.4,.4),e=V3(cos(a)*R*.62,cy+q(-.1,.45)*RY,sin(a)*R*.62);br(top,e,r*.5,r*.16,4)}
    const pg=new T.PlaneGeometry(1,1),nC=k==3?92:52,lf=VUV[k==1||k==3&&0?'leaf1':'leaf0'];for(let i=0;i<nC;i++){const a=i*2.4+q(-.3,.3),y=1-2*(i+.5)/nC,s=Math.sqrt(1-y*y),d=q(.62,1),v=V3(cos(a)*s*R*d,cy+y*RY*d,sin(a)*s*R*d),z=w*q(.21,.29),b=P.length/3;put(pg,new T.Matrix4().compose(v,new T.Quaternion().setFromEuler(new T.Euler(q(-.9,.9),q(0,6.28),q(0,6.28))),V3(z,z,z)),lerp(.62,1.08,clamp((y+1)/2))*q(.9,1.1),lf);const nn=V3(v.x,(v.y-cy)*1.3+R*.5,v.z).normalize();for(let j=0;j<4;j++){N[(b+j)*3]=nn.x;N[(b+j)*3+1]=nn.y;N[(b+j)*3+2]=nn.z}}
    const g=new T.BufferGeometry();for(const [m,x,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(m,new T.Float32BufferAttribute(x,s));g.setIndex(I);return g},
   farG=k=>{const [w,H]=SZ[k],n=['tree0','tree1','tree2','oak'][k],b=new Batch(1e4),P=new T.Group();for(const a of [0,PI/2]){const c=cos(a)*w/2,s=sin(a)*w/2;b.add(M.leaf,quad([V3(-c,-.1,-s),V3(c,-.1,s),V3(c,H,s),V3(-c,H,-s)],uvOf(n),V3(.25,.95,.2).normalize()),I4,rgb(1.02))}return b.build(P)[0].geometry};
  const trees=[[],[],[],[]],grid=new Map(),free=(x,z,r)=>{const i=Math.floor(x/4),j=Math.floor(z/4);for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(const p of grid.get((i+a)*1000+j+b)||[])if(hypot(p[0]-x,p[1]-z)<r)return false;return true},
    tree=(x,z,k,s,y=hgt(x,z))=>{const g=Math.floor(x/4)*1000+Math.floor(z/4);grid.has(g)?grid.get(g).push([x,z]):grid.set(g,[[x,z]]);trees[k].push([x,z,new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,q(0,6.28),0)),V3(s,s*q(.9,1.15),s)),q(.8,1.08)])};
  const homes=SOL.filter(s=>!s.rad&&s.h>6&&s.hw>2.5&&s.hd>2.5),clear=(x,z,r)=>homes.every(s=>hypot(x-s.x,z-s.z)>max(s.hw,s.hd)+r);
  tree(TR[TR.findIndex(p=>p[1]<24)][0]-8.5,23,3,.95);tree(50,-1.5,3,.8);tree(155,-49,3,.85);tree(131,-60,3,.8);
  for(let n=0;n<9000;n++){const x=q(-34,200),z=q(-172,34);if(z>lerp(26,-10,clamp((x-24)/174)))continue;const d=wd(x,z);if(d<2.3||d>36||sideD(x,z)<5||x>40&&x<100&&z<-96&&z>-140||!clear(x,z,1.6)||x>84&&x<130&&z>-57&&z<-42||!free(x,z,d<9?3.7:d<20?4.6:6))continue;const k=q()<.42?0:q()<.5?1:2;tree(x,z,k,d<7?q(.75,1.1):q(1,1.5))}
  // густа стіна дерев і чагарів за павільйоном і вежею: звідти не видно храму, а від храму — руїн
  {const ok=(x,z,r)=>{const d=wd(x,z);return d>r&&d<24&&!(x>85&&x<129&&z>-55.6)&&!(x>71.5&&x<82.5&&z>-55)&&!(x>58&&x<84&&z<-74)};
   for(let n=0;n<5000;n++){const x=q(44,140),z=q(-78,-43);if(ok(x,z,1.9)&&free(x,z,2.7))tree(x,z,q()<.6?0:2,q(.8,1.15))}
   const S2=[];for(let n=0;n<5000;n++){const x=q(44,140),z=q(-78,-43);if(!ok(x,z,2)||S2.some(p=>hypot(p[0]-x,p[1]-z)<2.3))continue;S2.push([x,z]);cross(pick(['bush0','bush0','bush1']),x,hgt(x,z)-.3,z,q(3.6,4.6),q(2.9,4.1),{n:2,c:rgb(q(.62,.9))},M.leaf,main)}}
  // біля хат: дерева в садках і за городами
  for(let n=0;n<700;n++){const x=q(-10,205),z=q(46,185),[d,i]=sd(x,z);if(wd(x,z)<4||abs(d)<(d<0?15:9)||!clear(x,z,3.4)||sideD(x,z)<6||eD(x,z)<8||abs(d)>62||!free(x,z,d<0?13:8))continue;tree(x,z,q()<.5?0:q()<.5?1:2,q(.65,1),d<0?low(d,i,x,z):hgt(x,z))}
  for(let n=0;n<1100;n++){const x=q(150,258),z=q(92,218);if(x<192&&z<160)continue;if(eD(x,z)<9.5||wd(x,z)<8||!clear(x,z,2.6)||!free(x,z,8))continue;tree(x,z,q()<.5?0:q()<.5?1:2,q(.7,1.1),hgt(x,z)-.05)}
  // густі кущі праворуч, де немає паркану, і вздовж стежки; трава й папороть
  const gap=x=>x<169&&x>153||x<152.5&&x>136||x<134.5&&x>84.5&&x>84||x<83&&x>58;
  for(let i=atX(196);i<ST.length-4;i++){const x=ST[i][0];if(!gap(x)){for(const d of [6.4,8.6]){const p=off(i,d+q(-.5,.7));if(wd(...p)>1.1)bush(p[0],p[1],q(.8,1.4))}}else if(i%2){const p=off(i,q(7.2,9.6));if(clear(p[0],p[1],1))bush(p[0],p[1],q(.7,1.2))}
    for(let k=0;k<4;k++){const u=k&1,d=u?q(4.7,5.55):-q(3.5,3.72),p=off(i,d);if(wd(...p)<-1.2)continue;cross('tuft',p[0],(u?0:low(d,i,...p))-.05,p[1],q(.5,.8),q(.35,.8),{c:rgb(q(.8,1.1))})}if(i%3==0&&!(x>150&&x<188)){const d=-q(7,12),p=off(i,d);if(clear(p[0],p[1],1))bush(p[0],p[1],q(.5,.9),low(d,i,...p))}}
  for(let k=0;k<26;k++){const t=k/26*6.283,r=q(7.3,8.4),x=177+cos(t)*r,z=139.6+sin(t)*r;if(wd(x,z)>.8&&clear(x,z,.5))bush(x,z,q(.85,1.3))}
  for(let n=0,c=0;n<30000&&c<3300;n++){const x=q(-5,170),z=q(-100,44),d=wd(x,z);if(d<-1.3||d>9||d<-.2&&q()<.72||sideD(x,z)<3||x>84&&x<130&&z>-55&&z<-43||z<-88||x>72&&x<82&&z<-43&&z>-55||z>34&&sd(x,z)[1]<ST.length-6)continue;c++;const y=hgt(x,z),t=q();if(t<.7||d<.4)cross('tuft',x,y-.05,z,q(.5,.9),q(.35,d<0?.45:.95),{c:rgb(q(.72,1.05))});else if(t<.88)cross('fern',x,y-.06,z,q(1,1.7),q(.6,1.05),{c:rgb(q(.75,1.05))});else if(d>1.6)bush(x,z,q(.55,1.25),y)}
  for(let n=0;n<120;n++){const x=q(43,97),z=q(-137,-98.6),e=min(x-42,98-x,z+138);if(e<3||q()<.12)cross('tuft',x,-.03,z,q(.5,.9),q(.3,.7),{c:rgb(q(.75,1))})}
  // стіна лісу на обрії
  {const bm=even(vl({map:vTex.back,alphaTest:.4,side:T.DoubleSide})),wall=(P,h,y0,rep,c)=>{let l=0;for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[x,z]=P[i],s=hypot(x-a,z-b);B.add(bm,quad([V3(a,y0,b),V3(x,y0,z),V3(x,y0+h,z),V3(a,y0+h,b)],[l/rep,.42,(l+s)/rep,.42,(l+s)/rep,.98,l/rep,.98],V3(0,1,0)),I4,c,{cast:false});l+=s}};
   wall([[290,60],[274,186],[205,236],[110,222],[30,178],[-40,150],[-78,90],[-80,20]],13,-2.2,46,0xe4ecec);wall([[300,60],[215,58],[150,30],[96,34],[62,33]],11,-.2,40,0xd4dcc8);wall([[-46,30],[-50,-60],[-20,-120],[20,-160],[100,-178],[170,-140],[205,-70],[212,0]],15,-1,44,0xb4bfa4)}

  /* --- костри --- */
  const fires=LOCS.village.fires.map(f=>{const g=new T.Group();g.position.set(f.x,0,f.z);W.add(g);for(let i=0;i<13;i++){const a=i/13*6.283,r=new T.IcosahedronGeometry(q(.2,.28),0);B.add(M.conc,r,at(f.x+cos(a)*1.02,.1,f.z+sin(a)*1.02,q(0,3),q(0,3)),pick([0xb0aa9e,0x959086,0xc4beb2]))}for(let i=0;i<7;i++){const a=i/7*6.283;B.add(M.plain,new T.CylinderGeometry(.075,.09,1.15,5),at(f.x+cos(a)*.34,.36,f.z+sin(a)*.34).multiply(at(0,0,0,-a)).multiply(at(0,0,0,0,0,.78)),pick([0x54402f,0x3f3026,0x6a523c]))}
    const s=new T.Mesh(new T.CircleGeometry(2.1,20),new T.MeshBasicMaterial({map:canvasTex(64,64,g=>{const k=g.createRadialGradient(32,32,4,32,32,32);k.addColorStop(0,'rgba(22,16,10,.85)');k.addColorStop(1,'rgba(22,16,10,0)');g.fillStyle=k;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));s.rotation.x=-PI/2;s.position.y=.016;g.add(s);solidRound(f.x,f.z,1.05,.5);return fireLight(f,g)});

  main.build(W);for(const o of small.build(W)){o.geometry.computeBoundingSphere();near.push([o,o.geometry.boundingSphere,48])}
  // дерева: щокілька кадрів перекладаємо їх між «близькими» й «далекими»
  const TN=trees.map((L,k)=>{const mk=(g,c)=>{const o=new T.InstancedMesh(g,M.leaf,max(1,L.length));o.frustumCulled=false;o.castShadow=c;o.receiveShadow=c;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max(1,L.length)*3),3);W.add(o);return o};return [mk(treeG(k),true),mk(farG(k),false)]});
  villageKit={treeG,farG,leaf:M.leaf}; // ці дерева ростуть і на площі
  let clk=0;const C0=new T.Color(0xc4d6e6),C1=new T.Color(0xb7c7b2),cc=new T.Color(),fw=V3();
  const sort=()=>{const X=cam.position.x,Z=cam.position.z,far=scene.fog.far+6;trees.forEach((L,k)=>{let a=0,b=0;const [A,F]=TN[k];for(const t of L){const d=hypot(t[0]-X,t[1]-Z);if(d>far)continue;const o=d<30?A:F,i=d<30?a++:b++;o.setMatrixAt(i,t[2]);cc.setScalar(t[3]);o.setColorAt(i,cc)}A.count=a;F.count=b;A.visible=a>0;F.visible=b>0;for(const o of [A,F]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}});
    for(const [o,b,d] of near)o.visible=hypot(b.center.x-X,b.center.z-Z)-b.radius<d;for(const [a,b] of lods){const n=hypot(a.position.x-X,a.position.z-Z);a.visible=n<26;b.visible=n>=26&&n<110}};
  let lx=1e9,lz=1e9;villageTick=dt=>{clk+=dt;fireTick(fires,dt,clk,q);const f=vForest(cam.position.x,cam.position.z);scene.fog.near=lerp(70,14,f);scene.fog.far=lerp(235,92,f);cc.copy(C0).lerp(C1,f);scene.fog.color.copy(cc);scene.background.copy(cc);sun.intensity=lerp(3.3,2.3,f);
    if(nt--<=0||hypot(cam.position.x-lx,cam.position.z-lz)>6){nt=12;lx=cam.position.x;lz=cam.position.z;sort()}};
}
