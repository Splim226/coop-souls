/* ============ ЛОКАЦІЯ 3 «ПЛОЩА»: ХВИЛІ ВОРОГІВ ============
   Координати — з плану 6: точка плану × SQ.k = метри; x — схід, z — південь.
   Ворогів, місця появи й перерву між хвилями міняють у WAVES. Рахує головний, інші отримують події wave, wbreak; після останньої хвилі — бос, див. solomia.js. */
let squareG=null,squareTick=()=>{},squareKit=null;
const SQ={k:.42,center:{x:89,z:79.8,r:11.3},
  B:(t,d)=>[309+109*t+d*.85,175-175*t+d*.53],                     // інший бік проспекту: t — уздовж, d — упоперек від ближнього краю
  S:(t,d)=>[139-.563*t+.826*d,237+.826*t+.563*d],                 // універмаг: t — уздовж фасаду, d — від фасаду
  // дуга «Маестро»: u=0 — ріг біля кав'ярні, u=1 — біля проспекту; d — назовні
  arc(u,d=0){const t=1-u,f=(a,b,c,e)=>{const s=1-t;return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*e},g=(a,b,c,e)=>{const s=1-t;return 3*s*s*(b-a)+6*s*t*(c-b)+3*t*t*(e-c)},x=f(352,310,275,240),y=f(66,74,96,131);let nx=-g(66,74,96,131),ny=g(352,310,275,240);const l=Math.hypot(nx,ny);nx/=l;ny/=l;if(ny<0){nx=-nx;ny=-ny}return [x+nx*d,y+ny*d]}};
const SQW={fogs:[[[130,192],[138.6,234.5]],[[203,125],[222.5,116]]], // білі стіни: лівий і правий край
  // звідки виходять: p — точка плану, a — куди дивляться, w — ширина ряду, м
  gates:[{p:[155.3,166.6],a:[.754,.656],w:2.6},{p:[211,119],a:[.44,.9],w:4.5},{p:SQ.arc(.8,2.5),a:[.5,.87],w:3},{p:[131.5,216],a:[.98,-.19],w:9},{p:SQ.B(-.24,74),a:[-.85,-.53],w:2},{p:SQ.B(.72,76),a:[-.85,-.53],w:8}]};
const WAVES=[{g:[0],n:[4,6,8,10]},{g:[0,1],n:[5,8,10,13]},{g:[2,3],n:[6,9,12,16]},{g:[1,4,5],n:[7,11,14,18]},{g:[0,1,2,3,4,5],n:[8,12,16,20]}],WAVE={rest:15,gap:.8,run:1.8}; // rest — перерва, с; gap — через скільки виходить наступний з того самого місця; run — у скільки разів швидше біжать здалеку
const SQ_WALK=(()=>{const {S,B,arc}=SQ,A=[[130,192],[117,181],[107,216],[139,237],S(79,0),S(79,9),S(-1.5,9),S(-1.5,40.5),S(79,40.5),S(79,73),[209,351],B(-.98,62),B(-.5,63),B(-.5,65),B(-.26,65),B(-.26,84),B(-.222,84),B(-.222,62.5),B(.635,62.5),B(.635,100),B(.8,100),B(.8,62.5),B(.87,62),B(.87,8),[352,64]];
  for(let i=20;i>=0;i--)A.push(arc(i/20,1));A.push([214,109],[205,100],[196,112],[203,125],[189,137],[177,138]);return A.map(p=>[p[0]*SQ.k,p[1]*SQ.k])})();
const squareKeep=p=>polyKeep(SQ_WALK,p);
LOCS.square={name:'Площа',sol:[],cells:new Map(),keep:squareKeep,start:{x:95.2,z:120.8,a:-PI+.1},fires:[{name:'Костьор біля площі',x:89.9,z:119.7,r:6,a:-PI+.1}],squads:[]};

/* --- хвилі --- */
const waveN=(n,pn)=>WAVES[n].n[pn<=2?0:pn<=4?1:pn<=6?2:3],waveHere=()=>S.map=='square'&&S.mode=='play',
  inCenter=p=>d2(p.pos,SQ.center)<SQ.center.r,centerN=()=>all().filter(p=>!p.fl&&inCenter(p)).length,
  waveWait=()=>waveHere()&&!S.wv&&!S.bossDone&&PLS.size>1&&inCenter(P)&&centerN()<PLS.size,wallsOn=()=>waveHere()&&!!S.wv&&!S.bossDone;
// хто звідки виходить і за скільки секунд; однаково рахують усі комп'ютери
function waveList(n,pn){const G=WAVES[n].g,c=G.map(()=>0);return Array.from({length:waveN(n,pn)},(_,i)=>{const k=i%G.length,g=SQW.gates[G[k]],j=c[k]++,a=atan2(...g.a),u=((j*.618+.5)%1-.5)*g.w;return {x:g.p[0]*SQ.k+cos(a)*u,z:g.p[1]*SQ.k-sin(a)*u,a,dl:.3+k*.25+j*WAVE.gap}})}
const waveFoe=(e,o)=>Object.assign(e,{home:null,g:-1,aw:true,back:false,st:'chase',t:0,stun:0,hit:0,speed:0,db:0,kx:0,kz:0,stk:0,dv:0,dvT:0,wasGone:true,vis:0,target:null,think:0,...o});
// поки хвилі не почалися, ворогів на площі немає
function placeCalm(pn){warmLady();S.pn=pn;S.wv=null;setEnemies(waveN(0,pn));for(const e of ES){waveFoe(e,{hp:0,max:hpFor(CFG.enemy,pn),gone:1,st:'dead'});e.pos.set(SQW.gates[0].p[0]*SQ.k,0,SQW.gates[0].p[1]*SQ.k);e.buf.clear()}}
function waveEvent(m){if(S.map!='square')return;
  if(m.t=='wave'){S.wv={n:m.n,pn:m.pn,br:0};S.pn=m.pn;const L=waveList(m.n,m.pn),H=hpFor(CFG.enemy,m.pn);setEnemies(L.length);ES.forEach((e,i)=>{const o=L[i];waveFoe(e,{hp:H,max:H,wait:o.dl,gone:1,fresh:true,ry:o.a});e.pos.set(o.x,0,o.z);e.buf.clear()});P.tgt=null;
    if(!m.j){ui.banner(`Хвиля ${m.n+1} з ${WAVES.length}`,2.6);tone(98,74,1.5,'sawtooth',.4);tone(147,110,1.5,'sawtooth',.25,.08);noise(.8,240,.9)}}
  else if(m.t=='wbreak'){if(S.wv)S.wv.br=m.s;if(!m.j){ui.toast('Хвилю відбито. Перепочинок '+Math.round(m.s)+' с');tone(392,523,.5,'triangle',.35);tone(523,659,.6,'triangle',.3,.2)}}}
function waveHost(dt){if(!waveHere()||S.bossDone||S.wipe>0)return;const w=S.wv;if(!w){if(centerN()==PLS.size&&all().every(ground))emit(S.bossMet?{t:'lin',pn:PLS.size}:{t:'wave',n:0,pn:PLS.size});return}if(w.boss)return;
  if(w.br>0){if((w.br-=dt)<=0){w.br=0;emit(w.n+1<WAVES.length?{t:'wave',n:w.n+1,pn:PLS.size}:{t:'lin',pn:PLS.size})}return}
  let any=false;for(const e of ES)if(live(e)){any=true;if(e.wait>0){if((e.wait-=dt)<=0)e.gone=0}
    // застряг далеко від усіх — повертається туди, звідки вийшов
    else if(e.stk>6&&!all().some(p=>d2(p.pos,e.pos)<16)){const g=SQW.gates[WAVES[w.n].g[0]];e.pos.set(g.p[0]*SQ.k,0,g.p[1]*SQ.k);e.stk=0}}
  if(!any&&all().some(alive))emit({t:'wbreak',s:WAVE.rest})}
/* --- обхід перешкод --- якщо між ворогом і гравцем клумба чи машина, ворог іде найкоротшим шляхом через опорні точки */
let navL;const navFree=(a,b)=>{const l=hypot(b.x-a.x,b.z-a.z)||1,x=(b.z-a.z)/l*.36,z=-(b.x-a.x)/l*.36;return rayHit(a.x+x,a.z+z,b.x+x,b.z+z,.3,false,navL)==1&&rayHit(a.x-x,a.z-z,b.x-x,b.z-z,.3,false,navL)==1};
const arc3=u=>SQ.arc(u,18);
// nodes — опорні точки в метрах; list — які перешкоди враховувати (без нього — усі); cap — як далеко шукати, м
NAVS.square={nodes(){const {B,S:St}=SQ,N=[],out=P=>{const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;for(const [x,z] of P){const l=hypot(x-cx,z-cz);N.push([x+(x-cx)/l*4,z+(z-cz)/l*4])}};
  out([[262,206],[282,198],[264,228],[250,236]]);out([[232,246],[248,240],[232,266],[216,276]]);N.push([187,144],[207,133],[218,122],[222,132],[143,233],St(-5,7),St(-5,43),St(40,44),St(77,44),[165,175],[222,290],[206,284],arc3(.45),arc3(.7));
  for(const t of [-.19,-.04,.09,.17,.31])N.push(B(t,15),B(t,5.5));for(const t of [-.5,-.34,.42,.58])N.push(B(t,36),B(t,45));for(const t of [-.24,.72])N.push(B(t,58));return N.map(p=>[p[0]*SQ.k,p[1]*SQ.k])}};
function navBuild(G){const V=G.nodes().map(([x,z])=>{const p={x,y:0,z};bound(p,true);return p}),D=V.map((a,i)=>V.map((b,j)=>i==j?0:G.cap&&d2(a,b)>G.cap?1e9:navFree(a,b)?d2(a,b):1e9)),n=V.length;for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(D[i][k]+D[k][j]<D[i][j])D[i][j]=D[i][k]+D[k][j];G.V=V;G.D=D}
function squareNav(e,p,dt){if((e.nvT=(e.nvT||0)-dt)>0&&!(e.nv&&d2(e.nv,e.pos)<.6))return e.nv||p;e.nvT=.4+e.i%5*.03;e.nv=null;const G=NAVS[S.map];if(!G)return p;navL=G.list?G.L??=G.list():undefined;if(navFree(e.pos,p))return p;if(!G.V)navBuild(G);const {V,D}=G,c0=G.cap||1e9,A=V.map(v=>d2(v,e.pos)<c0&&navFree(e.pos,v)?d2(v,e.pos):1e9),B=V.map(v=>d2(v,p)<c0&&navFree(v,p)?d2(v,p):1e9);let b=1e9;
  for(let i=0;i<V.length;i++)if(A[i]<1e9)for(let j=0;j<V.length;j++){const c=A[i]+D[i][j]+B[j];if(c<b){b=c;e.nv=A[i]<.6&&i!=j?null:V[i]}}return e.nv||p}
const waveHelp=()=>!waveHere()?'':ladyHelp()||(waveWait()?`Чекаємо всіх у центрі площі: ${centerN()} / ${PLS.size}`:S.wv?.br>0?(S.wv.n+1<WAVES.length?'Наступна хвиля через ':'Двері «Дружби» відчиняться через ')+Math.ceil(S.wv.br)+' с':!S.wv&&!S.bossDone&&canAct()&&!inCenter(P)?'Ідіть у центр площі':'');

/* --- сходи біля дверей --- лише вигляд: бій рахується на рівній землі, а малюється на потрібній висоті */
function floorH(x,z){const k=SQ.k,dx=x-153.5*k,dz=z-165*k,s=abs(dx*.656-dz*.754),d=dx*.754+dz*.656;if(s<7.2&&d>-1.5&&d<4.1)return d<3.05?.45:.45-.15*Math.ceil((d-3.05)/.35);
  if(x>108&&z<56){let b=1e9,u=0;for(let i=0;i<=40;i++){const a=SQ.arc(.42+i*.0145),q=hypot(a[0]*k-x,a[1]*k-z);if(q<b){b=q;u=i}}if(u>0&&u<40&&b<5.2)return b<3.8?.6:.6-.15*Math.ceil((b-3.8)/.35)}return 0}
let camH=0;function drawScene(){if(cpOn())return campusDraw();cpCam=null;const on=S.map=='square'&&squareG&&(S.mode=='play'||S.mode=='over'),L=[];if(on){camH=lerp(camH,P.down||P.fl?0:floorH(P.pos.x,P.pos.z),.2);cam.position.y+=camH;for(const o of [...ES,...PLS.values()]){const r=o.body.root,h=r.visible&&!o.fl?floorH(r.position.x,r.position.z):0;if(h>0){r.position.y+=h;L.push([r,h])}}}
  R.render(scene,cam);if(on){cam.position.y-=camH;for(const [r,h] of L)r.position.y-=h}}

/* ============ ВИГЛЯД ============ */
function buildSquare(){
  if(squareG)return;const back=S.map;
  if(!townKit){const v=townG;useLoc('town');buildTown();if(!v)townG.visible=false}if(!villageKit){useLoc('village');buildVillage();villageG.visible=false}useLoc('square');S.map=back;
  const W=squareG=new T.Group();scene.add(W);makeSky();let ts=3307;const q=(a=0,b=1)=>{ts=ts*16807%2147483647;return a+(b-a)*ts/2147483647},pick=a=>a[q(0,a.length)|0],V3=(x,y,z)=>new T.Vector3(x,y,z),K=SQ.k,{S:St,B:Ba,arc}=SQ,m2=p=>[p[0]*K,p[1]*K];
  const main=new Batch(70),small=new Batch(26),near=[];let B=main,swings=[];
  const vl=(o={})=>new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,...o}),
    even=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m};

  /* --- атлас: усе намальоване, що не повторюється --- */
  const AW=2048,AH=2048,UV={},ac=document.createElement('canvas');ac.width=AW;ac.height=AH;const g=ac.getContext('2d');let sx=4,sy=4,sh=0;
  const reg=(k,w,h,draw)=>{if(sx+w+4>AW){sx=4;sy+=sh+8;sh=0}g.save();g.translate(sx,sy);g.beginPath();g.rect(-2,-2,w+4,h+4);g.clip();draw(w,h);g.restore();UV[k]=[(sx+1)/AW,1-(sy+h-1)/AH,(sx+w-1)/AW,1-(sy+1)/AH];sx+=w+8;sh=max(sh,h)},
    R_=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},dirt=(w,h,n=90,a=.07)=>{for(let i=0;i<n;i++){const x=q(0,w),y=q(0,h*.7),l=q(h*.05,h*.4),k=g.createLinearGradient(0,y,0,y+l);k.addColorStop(0,`rgba(70,60,48,${a})`);k.addColorStop(1,'rgba(70,60,48,0)');g.fillStyle=k;g.fillRect(x,y,q(3,w*.03+4),l)}for(let i=0;i<w*h/60;i++){g.fillStyle=q()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';g.fillRect(q(0,w),q(0,h),2,2)}},
    glass=(x,y,w,h,f='#eef0ee',nx=2,c0='#7f9db4',c1='#1f2c38')=>{R_(x-5,y-5,w+10,h+10,f);const k=g.createLinearGradient(x,y,x+w*.6,y+h);k.addColorStop(0,c0);k.addColorStop(.45,'#40586b');k.addColorStop(1,c1);g.fillStyle=k;g.fillRect(x,y,w,h);g.fillStyle='rgba(225,238,248,.16)';g.beginPath();g.moveTo(x+w*.2,y+h);g.lineTo(x+w*.55,y);g.lineTo(x+w*.75,y);g.lineTo(x+w*.4,y+h);g.fill();for(let i=1;i<nx;i++)R_(x+w*i/nx-3,y,6,h,f)},
    txt=(s,x,y,f,c,o={})=>{g.font=f;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.w){const m=g.measureText(s).width;if(m>o.w){g.save();g.translate(x,y);g.scale(o.w/m,1);x=y=0}else o.w=0}if(o.sw){g.lineJoin='round';g.lineWidth=o.sw;g.strokeStyle=o.sc||'#fff';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y);if(o.w)g.restore()},
    SA='800 ',FF='px "Arial Black",Arial,"DejaVu Sans",sans-serif',SR='px Georgia,"DejaVu Serif",serif';
  // «Маестро»: плитки одного прольоту
  const pil=(w,h)=>{R_(0,0,w*.13,h,'#dfdbd0');R_(w*.87,0,w*.13,h,'#dfdbd0');g.fillStyle='rgba(60,50,40,.25)';g.fillRect(w*.13,0,4,h)};
  for(const [k,f] of [['mw',()=>glass(70,76,166,190,'#f2f2ee',2)],['mp',()=>{R_(62,64,182,214,'#2b5a3e');txt('ITALIAN',153,98,SA+30+FF,'#f3e8d0');txt('PIZZA',153,136,SA+44+FF,'#e5413a',{sw:7});g.beginPath();g.ellipse(153,206,66,40,0,0,7);g.fillStyle='#e9c27a';g.fill();g.lineWidth=7;g.strokeStyle='#b9793a';g.stroke();for(let i=0;i<9;i++){g.beginPath();g.arc(153+cos(i*2.4)*i*6,206+sin(i*2.4)*i*3.4,7,0,7);g.fillStyle=i%3?'#c0392b':'#4f8a3c';g.fill()}}],
    ['md',()=>{glass(58,70,190,232,'#e9ebea',2,'#a6c3d6','#101820');R_(58,112,190,7,'#e9ebea')}],['ma',()=>{for(const x of [58,158]){R_(x,66,92,220,'#f0f0ec');R_(x+6,72,80,208,x>100?'#f4c93a':'#f2d86a');R_(x+6,72,80,30,'#d8232f');txt('АКЦІЯ',x+46,88,SA+20+FF,'#fff');for(let i=0;i<6;i++){R_(x+12+(i%2)*38,110+(i/2|0)*56,32,44,pick(['#d8432f','#3f8a3c','#2f6fd0','#f6f4ec','#e98a2a']));txt(String(9+i*7),x+28+(i%2)*38,142+(i/2|0)*56,SA+15+FF,'#fff')}}}],
    ['mb',()=>{glass(62,110,182,186,'#f2f2ee',2);R_(54,64,198,34,'#f4f6f2');R_(64,70,24,22,'#3aa04a');txt('БАНК',160,82,SA+24+FF,'#2c7a3c');R_(176,170,58,118,'#35a24a');R_(184,182,42,34,'#1a2a22')}]])reg(k,306,330,(w,h)=>{R_(0,0,w,h,'#dfa044');f();pil(w,h);R_(0,h-26,w,26,'#8b8d88');dirt(w,h,14)});
  reg('m2',306,260,(w,h)=>{R_(0,0,w,h,'#e2a548');glass(78,66,150,132,'#f4f4f0',2,'#a9c8de','#35506a');for(const x of [80,206]){g.fillStyle='rgba(225,225,230,.5)';g.fillRect(x,68,22,128)}pil(w,h);dirt(w,h,12)});
  reg('m3',306,236,(w,h)=>{const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#10142c');k.addColorStop(1,'#232838');g.fillStyle=k;g.fillRect(0,0,w,h);R_(40,70,226,110,'#39424e');for(let i=1;i<5;i++)R_(40+i*45,70,4,110,'#6a7480');
    for(const s of [0,1]){g.save();if(s){g.translate(w,0);g.scale(-1,1)}g.beginPath();g.moveTo(0,0);g.lineTo(w*.5,0);g.bezierCurveTo(w*.42,h*.5,w*.2,h*.66,w*.13,h*.8);g.lineTo(w*.17,h*.98);g.lineTo(0,h*.98);g.fillStyle='#9d86ad';g.fill();for(let i=0;i<8;i++){g.strokeStyle=i%2?'rgba(60,40,76,.5)':'rgba(214,196,224,.5)';g.lineWidth=5;g.beginPath();g.moveTo(w*(.03+i*.06),0);g.bezierCurveTo(w*(.03+i*.05),h*.5,w*(.02+i*.022),h*.66,w*(.015+i*.016),h*.8);g.stroke()}g.restore()}
    R_(0,0,16,h,'#8e9196');R_(w-16,0,16,h,'#8e9196');R_(0,h-20,w,20,'#cfcabf')});
  reg('grosh',560,110,(w,h)=>{R_(0,0,w,h,'#f7f7f4');txt('ГРОШ',170,58,SA+84+FF,'#d8232f',{w:290});txt('експрес',428,46,'italic '+SA+44+FF,'#1d8f4a',{w:220});for(let i=0;i<3;i++)R_(330,74+i*9,200,4,'#1d8f4a')});
  reg('sMae',900,190,(w,h)=>{txt('ресторан',190,100,SA+70+FF,'#f4f4f4',{sw:12,sc:'#7d8087',w:350});txt('Маестро',635,96,'italic 800 150px "Comic Sans MS","Segoe Script","DejaVu Serif",cursive',  '#3438b8',{sw:16,w:480})});
  reg('endW',1000,400,(w,h)=>{R_(0,0,w,h,'#c9bcd4');for(let i=1;i<9;i++){g.fillStyle='rgba(90,76,104,.22)';g.fillRect(i*w/9,0,2,h)}for(let i=1;i<4;i++){g.fillStyle='rgba(90,76,104,.22)';g.fillRect(0,i*h/4,w,2)}R_(70,140,190,260,'#e0a24a');R_(66,112,198,18,'#2c3a9a');glass(90,76,150,30,'#e8e8ea',3);
    glass(700,60,250,54,'#e6e8ea',6);glass(700,120,56,240,'#e6e8ea',1);txt('Маестро',862,142,'italic 800 44px "Comic Sans MS","Segoe Script","DejaVu Serif",cursive','#3438b8',{w:170});glass(800,178,70,80,'#eee',2);glass(896,178,60,80,'#eee',2);R_(812,290,86,110,'#2a2224');R_(818,296,36,104,'#4f3a30');R_(858,296,36,104,'#4f3a30');R_(800,276,112,12,'#2c3a9a');R_(0,h-30,w,30,'#7f8280');dirt(w,h,60,.06)});
  reg('druz',1000,210,(w,h)=>{txt('ДРУЖБА',w/2,h/2+4,SA+176+FF,'#f6f7f8',{sw:14,sc:'#6d7681',w:970})});
  reg('univ',1000,250,(w,h)=>{R_(0,0,w,h,'#e4e2da');for(let i=0;i<8;i++){glass(22+i*122,96,102,110,'#c9ccd0',2,'#8fb0c4','#22303a');if(i!=3)R_(26+i*122,150,q(40,94),54,pick(['#b0443a80','#e6c24a80','#3f6fb080','#55855080']))}R_(388,96,102,146,'#22282e');R_(394,102,42,140,'#56646e');R_(442,102,42,140,'#56646e');R_(0,82,w,10,'#9ea2a2');txt('УНІВЕРМАГ',w/2,42,SA+62+FF,'#b3312c',{sw:8,w:620});R_(0,h-28,w,28,'#8c8d88');dirt(w,h,60,.08)});
  reg('univS',560,250,(w,h)=>{R_(0,0,w,h,'#dedcd3');for(let i=0;i<4;i++)glass(44+i*132,92,74,66,'#cfd2d4',2);R_(0,h-28,w,28,'#8c8d88');dirt(w,h,50,.1)});
  reg('coff',560,256,(w,h)=>{R_(0,0,w,h,'#121417');for(let i=0;i<15;i++){R_(0,44+i*15,w,7,i%2?'#5d3a22':'#6e472b')}R_(52,52,456,104,'#8a5630');R_(60,60,440,88,'#1b1612');[['#20252b','ESPRESSO'],['#a33a4a','LATTE'],['#20252b','WELCOME'],['#2d4f8f','RAF'],['#c99a3a','CACAO']].forEach(([c,s],i)=>{R_(70+i*86,68,74,72,c);txt(s,107+i*86,86,'700 13'+FF,'#fff',{w:64});R_(92+i*86,100,30,34,'#f0e6d6');R_(90+i*86,97,34,6,'#3a2618')})});
  reg('cofS',560,70,(w,h)=>{R_(0,0,w,h,'#0b0c0e');txt('★ STAKAN COFFEE ★',w/2,h/2+2,'700 46'+SR,'#fff',{w:520})});
  reg('umb',256,40,(w,h)=>{R_(0,0,w,h,'#f4f4f2');txt('STAKAN COFFEE',w/2,h/2+1,'700 24'+SR,'#15181c',{w:236})});
  reg('menuB',128,180,(w,h)=>{R_(0,0,w,h,'#8a5a32');R_(8,8,w-16,h-16,'#6a2f7c');txt('КАВА',w/2,30,SA+26+FF,'#fff');for(let i=0;i<12;i++){R_(18+i%4*24,54+(i/4|0)*36,16,20,pick(['#f0e0c0','#d8a04a','#efeae0']));R_(16+i%4*24,78+(i/4|0)*36,20,4,'#e9c94a')}});
  reg('house',640,220,(w,h)=>{R_(0,0,w,h,'#e3d8bd');for(let i=0;i<4;i++)glass(56+i*150,58,76,90,'#f2f2ee',2,'#6b7f8e');R_(0,h-40,w,40,'#80837f');dirt(w,h,40,.08)});
  reg('kyiv',640,250,(w,h)=>{R_(0,0,w,h,'#8fc9e6');R_(0,0,w,70,'#eef1f2');R_(0,66,w,58,'#1b57b8');txt('★ КИЇВСТАР',w/2,97,SA+44+FF,'#fff',{w:400});R_(20,124,70,126,'#dfeaf0');g.save();g.translate(55,186);g.fillStyle='#2f7fd6';g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?12:30;g.lineTo(cos(a)*r,sin(a)*r)}g.fill();g.restore();glass(120,146,120,70,'#fff',2);R_(290,136,80,114,'#eee');R_(296,142,68,108,'#3a2a22');glass(410,146,190,70,'#fff',3);dirt(w,h,30,.06)});
  for(const [k,c,c2,s] of [['kio0','#d8717a','#b23b46','КВІТИ'],['kio1','#e8c64a','#b98a1e','ПРОДУКТИ']])reg(k,320,200,(w,h)=>{R_(0,0,w,h,c);R_(0,0,w,46,c2);txt(s,w/2,24,SA+30+FF,'#fff',{w:280});glass(24,70,120,80,'#fff',2);R_(190,62,72,138,'#eee');R_(196,68,60,132,'#4c5b68');dirt(w,h,24,.08)});
  reg('winB',320,220,(w,h)=>{R_(0,0,w,h,'#d9cdb6');glass(50,60,76,90,'#8b6a4c',2);glass(194,60,76,90,'#8b6a4c',2);R_(0,h-30,w,30,'#8c8d88');dirt(w,h,30,.12)});
  reg('rail',256,120,(w,h)=>{g.fillStyle='#7d848c';g.fillRect(0,4,w,9);g.fillRect(0,96,w,7);for(let i=0;i<8;i++)g.fillRect(i*32+13,8,6,i%4==1?112:92)});
  reg('flow',256,90,(w,h)=>{for(let i=0;i<190;i++){const x=q(6,w-6),y=q(28,h-4);g.strokeStyle=pick(['#4f7a34','#68913f','#3d6a2c']);g.lineWidth=q(2,4);g.beginPath();g.moveTo(x,h+2);g.quadraticCurveTo(x+q(-8,8),y+14,x+q(-10,10),y);g.stroke()}for(let i=0;i<46;i++){const x=q(10,w-10),y=q(14,52);g.fillStyle=pick(['#d8343f','#e84a52','#efc53c','#f4f0ea','#b565c9']);for(let k=0;k<5;k++){g.beginPath();g.arc(x+cos(k*1.26)*4,y+sin(k*1.26)*4,3.6,0,7);g.fill()}g.fillStyle='#f5d45a';g.beginPath();g.arc(x,y,2.4,0,7);g.fill()}});
  reg('lav',256,90,(w,h)=>{for(let i=0;i<260;i++){const x=q(6,w-6),y=q(12,h-10);g.strokeStyle=pick(['#8fa08a','#a9b79a','#7b8f74','#9a94b4']);g.lineWidth=q(2,4);g.beginPath();g.moveTo(x,h+2);g.quadraticCurveTo(x+q(-6,6),y+10,x+q(-9,9),y);g.stroke()}});
  reg('spru',256,256,(w,h)=>{g.scale(1,256/420);h=420;R_(w/2-7,h-50,14,50,'#4d3a2a');for(let l=0;l<15;l++){const y=10+l*25,r=10+l*7.6;for(let i=0;i<40;i++){const u=q(-1,1);g.strokeStyle=pick(['#1f3d2a','#2a4f34','#183222','#35603f']);g.lineWidth=q(3,7);g.beginPath();g.moveTo(w/2+u*r*.15,y);g.quadraticCurveTo(w/2+u*r*.6,y+10,w/2+u*r,y+q(18,40));g.stroke()}}});
  reg('boxw',64,64,(w,h)=>R_(-2,-2,w+4,h+4,'#fff'));
  if(sy+sh>AH)console.error('атлас площі переповнений');const atx=new T.CanvasTexture(ac);atx.colorSpace=T.SRGBColorSpace;atx.anisotropy=4;texQ.push(atx);

  // скляний фасад «Дружби»
  const DW=29.9,DH=17.2,frT=canvasTex(2048,1180,(g0,w,h)=>{const k=g0.createLinearGradient(0,0,w*.3,h);k.addColorStop(0,'#1c3044');k.addColorStop(.4,'#37536c');k.addColorStop(.7,'#22384d');k.addColorStop(1,'#101a24');g0.fillStyle=k;g0.fillRect(0,0,w,h);
    for(let i=0;i<46;i++){const x=w*(.52+q(-.24,.2)),y=h*(.32+q(-.12,.34)),r=q(40,150),c=g0.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(196,214,230,.20)');c.addColorStop(1,'rgba(196,214,230,0)');g0.fillStyle=c;g0.fillRect(x-r,y-r,2*r,2*r)}
    for(let f=0;f<4;f++){g0.fillStyle='rgba(8,14,20,.45)';g0.fillRect(0,h*(.24+f*.245),w,h*.035);for(let i=0;i<9;i++){g0.fillStyle='rgba(250,246,220,.5)';g0.beginPath();g0.arc(w*(.08+i*.105),h*(.055+f*.245),7,0,7);g0.fill()}}
    g0.strokeStyle='rgba(150,170,186,.28)';g0.lineWidth=5;for(let i=0;i<3;i++){g0.beginPath();g0.moveTo(w*.62,h*(.95-i*.245));g0.lineTo(w*.94,h*(.74-i*.245));g0.stroke()}
    for(let i=0;i<8;i++)for(let j=0;j<13;j++){g0.fillStyle=`rgba(${q()<.5?'255,255,255':'0,0,0'},${q(0,.07)})`;g0.fillRect(i*w/8,j*h/13,w/8,h/13)}
    g0.fillStyle='#8297a8';for(let i=0;i<=8;i++)g0.fillRect(clamp(i*w/8-4,0,w-8),0,8,h);for(let j=0;j<=13;j++)g0.fillRect(0,clamp(j*h/13-3,0,h-6),w,6);
    const t=(s,x,y,f,c,o={})=>{g0.font=f;g0.textAlign='center';g0.textBaseline='middle';const m=g0.measureText(s).width,z=o.w&&m>o.w?o.w/m:1;g0.save();g0.translate(x,y);g0.scale(z,1);if(o.sw){g0.lineJoin='round';g0.lineWidth=o.sw;g0.strokeStyle=o.sc||'#fff';g0.strokeText(s,0,0)}g0.fillStyle=c;g0.fillText(s,0,0);g0.restore()},rr=(x,y,a,b,r,c)=>{g0.fillStyle=c;g0.beginPath();g0.roundRect(x,y,a,b,r);g0.fill()};
    rr(60,50,440,96,46,'#4b2f96');t('PLAY',180,100,SA+72+FF,'#fff',{w:200});t('TOWN',380,98,SA+72+FF,'#ffd02e',{w:210});rr(110,150,340,42,10,'#ffb52e');t('ДИТЯЧИЙ РОЗВАЖАЛЬНИЙ ЦЕНТР',280,172,SA+22+FF,'#1d1d1d',{w:320});
    rr(1540,46,190,112,4,'#5a37b0');t('3',1585,104,SA+104+FF,'#fff');t('D',1672,104,SA+104+FF,'#5be04a');rr(1736,46,270,112,4,'#2f8f3c');t('КІНОТЕАТР',1871,84,SA+44+FF,'#fff',{w:250});t('Прем’єра',1880,130,'italic '+SA+40+FF,'#e0342c',{w:200,sw:4});
    t('TEHNOTOP',900,440,SA+112+FF,'#f6f7f8',{w:620,sw:8,sc:'#4a5560'});rr(1232,376,10,128,2,'#ff9a2e');t('UA',1330,440,SA+96+FF,'#ff9a2e',{w:140});
    rr(54,820,44,44,4,'#1fa04a');g0.fillStyle='#fff';g0.fillRect(72,826,8,32);g0.fillRect(60,838,32,8);t('АПТЕКА',230,826,SA+58+FF,'#fff',{w:230});t('ANC.UA',230,880,SA+44+FF,'#fff',{w:210});
    rr(820,794,270,104,20,'#3fd24a');rr(830,804,250,84,14,'#0f2a16');t('фора',955,846,SA+78+FF,'#4fe05a',{w:210});rr(1100,794,110,104,20,'#f0592a');rr(1110,804,90,84,14,'#2a1410');g0.strokeStyle='#f0592a';g0.lineWidth=7;g0.beginPath();g0.moveTo(1126,838);g0.lineTo(1184,838);g0.lineTo(1174,874);g0.lineTo(1136,874);g0.closePath();g0.stroke();g0.beginPath();g0.arc(1155,838,20,PI,0);g0.stroke();
    ['#ff4f9a','#4fc3ff','#ff8a2e','#4f8dff'].forEach((c,i)=>t('ПУЗЯ'[i],1740+i*76,846,SA+96+FF,c,{sw:10,w:70}));
    rr(826,960,396,220,0,'#2fae35');g0.fillStyle='#22902a';for(let i=0;i<5;i++){g0.beginPath();g0.moveTo(830+i*80,962);g0.lineTo(870+i*80,1016);g0.lineTo(910+i*80,962);g0.fill()}rr(884,1020,280,160,0,'#0a0d10');for(let i=0;i<9;i++){g0.fillStyle=`rgba(255,${200+i*5|0},150,.16)`;g0.fillRect(900+i*28,1030+(i%3)*12,18,60)}g0.fillStyle='#aab6c0';for(const x of [884,1020,1158])g0.fillRect(x,1020,7,160)});

  /* --- поверхні --- */
  const rep=(s,f)=>canvasTex(s,s,f,true),spk=(g,s,n,a)=>{for(let i=0;i<n;i++){const v=q(40,210)|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;const r=q(1,3);g.fillRect(q(0,s),q(0,s),r,r)}};
  const brickT=rep(1024,g=>{g.fillStyle='#5f4a42';g.fillRect(0,0,1024,1024);const u=32,pc=(x,y,w,h)=>{const r=q();g.fillStyle=r<.62?`hsl(${q(8,16)},${q(26,36)}%,${q(42,52)}%)`:r<.86?`hsl(${q(12,20)},${q(18,28)}%,${q(50,58)}%)`:`hsl(${q(30,40)},${q(14,26)}%,${q(52,60)}%)`;for(const a of [-1024,0,1024])for(const b of [-1024,0,1024])if(x+a<1024&&x+a+w>0&&y+b<1024&&y+b+h>0)g.fillRect(x+a+1.5,y+b+1.5,w-3,h-3)};
      for(let b=0;b<32;b++)for(let a=0;a<8;a++){const x=((4*a+b)%32)*u,y=b*u;pc(x,y,2*u,u);pc((x+2*u)%1024,(y-u+1024)%1024,u,2*u)}spk(g,1024,16000,.10)}),
    tileT=rep(512,g=>{g.fillStyle='#857a6c';g.fillRect(0,0,512,512);for(let i=0;i<8;i++)for(let j=0;j<4;j++){const v=q(150,172)|0;g.fillStyle=`rgb(${v},${v-10},${v-26})`;g.fillRect(((i*64+(j%2)*32)%512)+1.5,j*128+1.5,61,125);if(j%2&&i==7)g.fillRect(-30,j*128+1.5,61,125)}spk(g,512,7000,.10)}),
    plasT=rep(512,g=>{g.fillStyle='#e9e7e1';g.fillRect(0,0,512,512);for(let i=0;i<40;i++){const x=q(90,420),y=q(90,420),r=q(30,90),k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,i%2?'rgba(120,112,98,.045)':'rgba(255,255,255,.14)');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r)}spk(g,512,7000,.06)}),
    aspT=rep(1024,g=>{g.fillStyle='#5f6165';g.fillRect(0,0,1024,1024);for(let i=0;i<60;i++){const x=q(150,870),y=q(150,870),r=q(50,150),k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,i%2?'rgba(42,44,48,.10)':'rgba(150,150,148,.10)');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r)}spk(g,1024,26000,.26);for(let i=0;i<7;i++){g.strokeStyle='rgba(30,31,33,.75)';g.lineWidth=q(1.4,3);let x=q(150,870),y=q(150,870),a=q(0,6.28);g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){a+=q(-.7,.7);x=clamp(x+cos(a)*26,10,1014);y=clamp(y+sin(a)*26,10,1014);g.lineTo(x,y)}g.stroke()}});
  squareKit={asp:aspT,plas:plasT,tile:tileT}; // ці поверхні є й в університеті
  const lay=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k*2}),Gm=vTex.grass,
    M={at:even(vl({map:atx,alphaTest:.5,side:T.DoubleSide})),fr:vl({map:frT}),grass:vl({map:Gm}),lawn:vl({map:Gm,...lay(1)}),tile:vl({map:tileT,...lay(2)}),asp:vl({map:aspT,...lay(2)}),brick:vl({map:brickT,...lay(3)}),line:vl({...lay(4)}),plain:vl(),conc:vl({map:plasT}),mase:vl({map:vTex.mase}),stone:vl({map:vTex.stone}),slate:vl({map:vTex.slate,side:T.DoubleSide}),red:vl({map:vTex.red,side:T.DoubleSide}),glow:new T.MeshBasicMaterial({color:0xfff6dc})};
  const I4=new T.Matrix4(),at=(x,y,z,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V3(1,1,1)),
    quad=(P,U,n)=>{const g=new T.BufferGeometry();n??=V3().subVectors(P[1],P[0]).cross(V3().subVectors(P[3],P[0])).normalize();g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[n.x,n.y,n.z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex([0,1,2,0,2,3]);return g},
    uvQ=([a,b,c,d])=>[a,b,c,b,c,d,a,d],
    // стоячий прямокутник: a — лівий край, b — правий (точки плану), як його видно спереду
    wall=(m,a,b,y0,y1,U,o={})=>{const [ax,az]=m2(a),[bx,bz]=m2(b),L=hypot(bx-ax,bz-az),s=o.s||4;B.add(m,quad([V3(ax,y0,az),V3(bx,y0,bz),V3(bx,y1,bz),V3(ax,y1,az)],U?uvQ(U):[0,y0/s,L/s,y0/s,L/s,y1/s,0,y1/s],o.n),I4,o.c??0xffffff,o)},
    pic=(k,a,b,y0,y1,o)=>wall(M.at,a,b,y0,y1,UV[k],o),
    boxG=(w,h,d,s=4)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=D[i/4|0];u.setXY(i,u.getX(i)*a/s,u.getY(i)*b/s)}return g},
    box=(m,w,h,d,x,y,z,o={})=>B.add(m,boxG(w,h,d,o.s),at(x,y,z,o.ry,o.rx,o.rz),o.c??0xffffff,o),
    // коробка вздовж відрізка плану a→b: d — товщина, off — зсув назовні (праворуч від напрямку, якщо дивитися згори)
    bar=(m,a,b,h,d,y,o={})=>{const [ax,az]=m2(a),[bx,bz]=m2(b),L=hypot(bx-ax,bz-az),ry=atan2(-(bz-az),bx-ax);box(m,L+(o.e||0),h,d,(ax+bx)/2,y,(az+bz)/2,{...o,ry})},
    solidSeg=(a,b,d=.4,h=99,jump=h<2)=>{const [ax,az]=m2(a),[bx,bz]=m2(b);return solidBox((ax+bx)/2,(az+bz)/2,hypot(bx-ax,bz-az),d,h,atan2(-(bz-az),bx-ax),jump)},
    // плоска фігура на землі; розгортка — світові метри / s
    flat=(m,P,y=0,s=4,c=0xffffff,hole)=>{const sh=new T.Shape(P.map(p=>new T.Vector2(p[0]*K,-p[1]*K)));if(hole)sh.holes.push(new T.Path(hole.map(p=>new T.Vector2(p[0]*K,-p[1]*K))));const g=new T.ShapeGeometry(sh);const u=g.attributes.uv,a=g.attributes.position;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/s,a.getY(i)/s);g.rotateX(-PI/2);B.add(m,g,at(0,y,0),c,{cast:false})};
  const band=(a,b,d,e)=>[Ba(a,d),Ba(b,d),Ba(b,e),Ba(a,e)],sb=(a,b,d,e)=>[St(a,d),St(b,d),St(b,e),St(a,e)];

  /* --- земля --- */
  const low=[St(-1.5,9.6),St(79,9.6),St(79,-52),St(142,-52),St(142,39.5),St(-1.5,39.5)];
  flat(M.grass,[[-260,-300],[760,-300],[760,660],[-260,660]],0,6,0xffffff,low);
  const T0=-3.2,T1=4;
  flat(M.tile,[[118,180],[178,136],[186,126],[204,98],[216,108],[236,128],[240,112],[290,60],[345,40],[357,64],Ba(.9,6),Ba(T1,-20),Ba(T1,8),Ba(T0,8),Ba(T0,-36),St(79,73),St(86,73),St(-1.5,39.5),St(-1.5,9.6),St(80,9.6),St(80,-4),[139,236],[105,217]],0,3);
  flat(M.brick,[[132,192],[178,138],[200,118],[240,133],[288,121],[300,126],[318,141],[290,186],[276,206],[255,238],[190,262],[150,226]],0,5.12);
  flat(M.asp,band(T0,T1,8,44),0,9);flat(M.asp,band(.64,.8,43,420),0,9);flat(M.lawn,band(T0,.64,46,54),0,6,0xe6f0d8);flat(M.lawn,band(.8,T1,46,54),0,6,0xe6f0d8);flat(M.tile,band(T0,.64,54,62),0,3,0xd4d6da);flat(M.tile,band(.8,T1,54,62),0,3,0xd4d6da);
  flat(M.lawn,[St(-1.5,39.5),St(79,39.5),St(79,73),St(-1.5,73)],0,6,0xf2ffe6);
  for(let t=T0;t<T1;t+=.055)flat(M.line,band(t,t+.026,25.7,26.3),0,4,0xd8d6cc);for(let i=0;i<7;i++)flat(M.line,band(.885,.94,11+i*4.6,13.2+i*4.6),0,4,0xe2e0d6);
  // бордюри
  const curb=(a,b,d)=>bar(M.conc,Ba(a,d),Ba(b,d),.13,.24,.065,{c:0xf2f0ea,cast:false});curb(T0,T1,8);curb(T0,.64,44.5);curb(.8,T1,44.5);bar(M.conc,Ba(.64,44),Ba(.64,200),.13,.24,.065,{cast:false});bar(M.conc,Ba(.8,44),Ba(.8,200),.13,.24,.065,{cast:false});

  /* --- «Дружба» --- */
  {const A=[130,192],C=[177,138],Bk=[56,40],D=[4,88];wall(M.fr,A,C,0,DH,[0,0,1,1]);wall(M.conc,C,Bk,0,DH,0,{c:0xb9b4aa});wall(M.conc,D,A,0,DH,0,{c:0xb9b4aa});wall(M.conc,Bk,D,0,DH,0,{c:0xb0aba2});flat(M.conc,[A,C,Bk,D],DH,4,0x77716b);
    const n=[.754,.656],o=(p,d)=>[p[0]+n[0]*d,p[1]+n[1]*d];bar(M.plain,o(A,.6),o(C,.6),.5,1,DH+.1,{c:0x1b2027,e:.6});pic('druz',o([141,179.4],.9),o([166,150.6],.9),DH+.45,DH+3.2);for(let i=0;i<7;i++){const t=i/6,p=o([141+25*t,179.4-28.8*t],.2);box(M.plain,.12,2.6,.12,p[0]*K,DH+1.3,p[1]*K,{c:0x4a5058})}
    {const [x,z]=[(A[0]+C[0]+Bk[0]+D[0])/4*K,(A[1]+C[1]+Bk[1]+D[1])/4*K];solidBox(x,z,30.3,64,DH,atan2(54,47));solidSeg(o(A,-1.2),o(C,-1.2),1,DH,false)}
    // ґанок і сходи
    const mid=[153.5,165],u=[.656,-.754],pt=(s,d)=>[mid[0]+(u[0]*s+n[0]*d)/K,mid[1]+(u[1]*s+n[1]*d)/K],ry=atan2(.754,.656);
    for(const [d,h] of [[3.05,.45],[3.4,.3],[3.75,.15]]){const c=pt(0,d/2-.05);box(M.conc,14.4,h,d+.1,c[0]*K,h/2-.004*d,c[1]*K,{ry,c:0xe4e2dc})}
    for(const s of [-7.2,7.2]){solidSeg(pt(s,0),pt(s,4.1),.16,1.3,false);B=small;wall(M.at,pt(s,.1),pt(s,3.1),.45,1.5,UV.rail);B=main}for(const s of [-1,1]){B=small;wall(M.at,pt(s*3.4,3),pt(s*7.2,3),.45,1.5,[UV.rail[0],UV.rail[1],UV.rail[2],UV.rail[3]]);B=main;solidSeg(pt(s*3.4,3),pt(s*7.2,3),.16,1.3,false)}}

  /* --- «Маестро» --- */
  {const N=12,H1=5,H2=9,H3=12.7,A=Array.from({length:N+1},(_,i)=>arc(i/N)),O=Array.from({length:N+1},(_,i)=>arc(i/N,5)),kind=['mw','mp','mw','mp','mp','mw','mw','mb','mw','md','ma','ma'];
    for(let i=0;i<N;i++){const a=A[i],b=A[i+1];pic(kind[i],a,b,0,H1);pic('m2',a,b,H1,H2);pic('m3',a,b,H2,H3);solidSeg(arc(i/N,-1),arc((i+1)/N,-1),.9,14,false);
      // дах: синя стеля й сірий край
      const p=[a,b,O[i+1],O[i]].map(m2);B.add(M.plain,quad([V3(p[0][0],H3,p[0][1]),V3(p[1][0],H3,p[1][1]),V3(p[2][0],H3+.1,p[2][1]),V3(p[3][0],H3+.1,p[3][1])],[0,0,1,0,1,1,0,1]),I4,0x26348f,{cast:false});wall(M.conc,O[i],O[i+1],H3,H3+1.5,0,{c:0xd4d7dc});
      if(i&&i<N)box(M.conc,.36,H3-H2,.36,a[0]*K,(H2+H3)/2,a[1]*K,{c:0xa6a9ad})}
    flat(M.conc,[...O,[336,26],[186,60],[178,78]],H3+1.5,4,0x6f7888);
    const E1=[178,78],E2=A[0];pic('endW',E1,E2,0,13.6);wall(M.conc,O[0],A[0],H3,H3+1.5,0,{c:0xd4d7dc});wall(M.conc,[186,60],E1,0,14.2,0,{c:0xc9bcd4});wall(M.conc,[336,26],[186,60],0,14.2,0,{c:0xb9b0c0});wall(M.conc,A[N],[336,26],0,14.2,0,{c:0xd9c9a4});solidSeg([176.8,79.2],[238.6,132.2],.8,14,false);solidSeg(A[N],[336,26],.8,14,false);{const [x,z]=m2([252,74]);solidBox(x,z,34,13,14,.25)}
    bar(M.plain,[177.5,78.6],[239.5,131.6],.35,.5,13.7,{c:0x2c3a9a});pic('sMae',arc(.62,5.3),arc(.9,5.3),H3+.15,H3+2.9);
    // навіс над входом «Грош»: синій знизу, білий край, опора-ферма
    const c0=.4,cN=10,dd=u=>lerp(9,15,sin(clamp((u-c0)/(1-c0))*PI*.9+.25)),yy=u=>5.35+1.15*exp(-(((u-.52)/.09)**2))*.8,Q=i=>c0+(1.0-c0)*i/cN;
    for(let i=0;i<cN;i++){const a=Q(i),b=Q(i+1),p=[arc(a),arc(b),arc(b,dd(b)),arc(a,dd(a))].map(m2),ya=yy(a),yb=yy(b);B.add(M.plain,quad([V3(p[0][0],H1,p[0][1]),V3(p[1][0],H1,p[1][1]),V3(p[2][0],yb,p[2][1]),V3(p[3][0],ya,p[3][1])],[0,0,1,0,1,1,0,1]),I4,0x2b3a9c,{cast:false});
      B.add(M.conc,quad([V3(p[3][0],ya,p[3][1]),V3(p[2][0],yb,p[2][1]),V3(p[2][0],yb+.95,p[2][1]),V3(p[3][0],ya+.95,p[3][1])],[0,0,1,0,1,.3,0,.3]),I4,0xf1f1ee);B.add(M.conc,quad([V3(p[3][0],ya+.95,p[3][1]),V3(p[2][0],yb+.95,p[2][1]),V3(p[1][0],H1+1,p[1][1]),V3(p[0][0],H1+1,p[0][1])],[0,0,1,0,1,1,0,1]),I4,0xa2a5aa)}
    {const a=m2(arc(c0)),b=m2(arc(c0,dd(c0))),y=yy(c0);B.add(M.conc,quad([V3(a[0],H1,a[1]),V3(b[0],y,b[1]),V3(b[0],y+.95,b[1]),V3(a[0],H1+1,a[1])],[0,0,1,0,1,.3,0,.3]),I4,0xe6e6e2)}
    pic('grosh',arc(.72,dd(.75)+.5),arc(.9,dd(.87)+.5),5.3,6.9);
    {const [x,z]=m2(arc(.52,dd(.52)-2.2)),y=yy(.52),w=.42;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])box(M.plain,.1,y+.2,.1,x+i*w,y/2,z+j*w,{c:0x8d98a5});B=small;for(let k=0;k<8;k++)for(let s=0;s<4;s++){const a=s*PI/2,h=y/8;box(M.plain,.05,1.06,.05,x+cos(a)*w,(k+.5)*h,z+sin(a)*w,{c:0x8d98a5,ry:-a+PI/2,rz:(k+s)%2?.84:-.84})}B=main;solidBox(x,z,1,1,6,0,false)}
    // ґанок дугою
    for(const [d,h] of [[3.8,.6],[4.15,.45],[4.5,.3],[4.85,.15]])for(let i=0;i<10;i++){const a=.42+i*.058,b=a+.058,p=[arc(a),arc(b),arc(b,d/K),arc(a,d/K)].map(m2);B.add(M.conc,quad([V3(p[3][0],h,p[3][1]),V3(p[2][0],h,p[2][1]),V3(p[1][0],h,p[1][1]),V3(p[0][0],h,p[0][1])],[0,0,.6,0,.6,1,0,1]),I4,0xdad8d0,{cast:false});wall(M.conc,arc(a,d/K),arc(b,d/K),0,h,0,{c:0xb4b2aa,cast:false})}
    wall(M.conc,arc(.42,0),arc(.42,4.85/K),0,.6,0,{c:0xb4b2aa});B=small;wall(M.at,arc(.42,.5),arc(.42,10),.6,1.65,UV.rail);B=main;solidSeg(arc(.42,0),arc(.42,11.6),.16,1.5,false)}

  /* --- кав'ярня --- */
  {const a=[189,137],b=[203,125],c=[197,119],d=[183,131];for(const [x,y] of [[a,b],[b,c],[c,d],[d,a]])wall(M.plain,x,y,0,3,0,{c:0x17191c});const n=[.65,.76],o=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];pic('coff',o(a,.15),o(b,.15),0,2.75);flat(M.plain,[a,b,c,d],3,4,0x222428);bar(M.plain,o(a,.5),o(b,.5),.75,.3,3.05,{c:0x0b0c0e,e:.5});pic('cofS',o(a,1),o(b,1),2.7,3.45);{const [x,z]=m2([193,128]);solidBox(x,z,7.8,3.6,3.4,atan2(12,14),false)}
    const [ux,uz]=m2([214.5,120.5]);box(M.plain,.07,2.7,.07,ux,1.35,uz,{c:0xd8d8d8});box(M.conc,.7,.1,.7,ux,.05,uz,{c:0x8a8a88});{const cn=new T.ConeGeometry(2.3,.85,4,1,true);B.add(M.plain,cn,at(ux,2.95,uz,PI/4+.4),0xf4f4f2)}for(let i=0;i<4;i++){const r=i*PI/2+.4,e=1.63;B.add(M.at,quad([V3(-e,0,e),V3(e,0,e),V3(e,.3,e),V3(-e,.3,e)],uvQ(UV.umb)),at(ux,2.24,uz,r))}
    const [mx,mz]=m2([183,142]);B.add(M.at,quad([V3(-.45,0,.25),V3(.45,0,.25),V3(.4,1.25,0),V3(-.4,1.25,0)],uvQ(UV.menuB)),at(mx,0,mz,.72));B.add(M.at,quad([V3(.45,0,-.25),V3(-.45,0,-.25),V3(-.4,1.25,0),V3(.4,1.25,0)],uvQ(UV.menuB)),at(mx,0,mz,.72));
    for(const p of [[208,128],[225,134]]){const [x,z]=m2(p);B.add(M.plain,new T.CylinderGeometry(.3,.3,.9,10),at(x,.45,z),0x15181c);B.add(M.plain,new T.CylinderGeometry(.305,.305,.24,10,1,true),at(x,.45,z),0xeeeeea);solidRound(x,z,.3,.9)}
    // огорожа й живопліт за кав'ярнею
    for(const [x,y] of [[[177,138],[183,131]],[[197,119],[203,99]],[[203,99],[215,109.5]]]){bar(M.conc,x,y,2.3,.16,1.15,{c:0xa8a59c});solidSeg(x,y,.3,2.3,false)}}

  /* --- універмаг, сходи вниз, клумба --- */
  {const F0=[96,300],F1=[139,237],b1=[92,207],b0=[47,264],H=8;pic('univ',F0,F1,0,H);pic('univS',F1,b1,0,H);wall(M.conc,b1,b0,0,H,0,{c:0xdedcd3});pic('univS',b0,F0,0,H);flat(M.conc,[F0,F1,b1,b0],H+.5,4,0x4a4d54);for(const [x,y] of [[F0,F1],[F1,b1],[b1,b0],[b0,F0]])bar(M.conc,x,y,.7,.5,H+.2,{c:0xe8e6de,e:.5});const [x,z]=m2([93.5,252]);solidBox(x,z,31.5,23.4,H,atan2(63,43))}
  {const C1=0xe9e6de,C2=0xbdb9af,sl=(a,b,d,e,y,m=M.conc,c=C1,s=4)=>flat(m,sb(a,b,d,e),y,s,c),riser=(t0,t1,d,y0,y1,c=C2)=>wall(M.conc,St(t1,d),St(t0,d),y0,y1,0,{c,cast:false});
    for(const [d0,y0] of [[9.6,0],[25,-1.5]])for(let i=0;i<9;i++){const d=d0+i*.84;sl(-1.5,79,d,d+.84,y0-(i+1)/6,M.conc,i%2?0xdedbd2:C1);wall(M.conc,St(79,d),St(-1.5,d),y0-(i+1)/6,y0-i/6,0,{c:C2,cast:false,n:V3(.826,0,.563)})}
    const w=p=>wall(M.conc,p[0],p[1],p[2],p[3],0,{c:0xa9a69c,cast:false});
    sl(-1.5,79,17.16,25,-1.1,M.lawn,0x8a7458,6);bar(M.conc,St(-1.5,17.4),St(79,17.4),.55,.22,-1.28,{c:0xd6d3ca});bar(M.conc,St(-1.5,24.9),St(79,24.9),.55,.22,-1.28,{c:0xd6d3ca});
    sl(-1.5,142,32.56,39.5,-3,M.tile,0xffffff,3);sl(79,142,-52,32.56,-3.01,M.grass,0xffffff,6);sl(90,130,-36,29,-2.99,M.conc,0xe2c27e,4);
    M.stone.side=T.DoubleSide;wall(M.stone,St(142,39.5),St(-1.5,39.5),-3,.05);wall(M.stone,St(-1.5,39.5),St(-1.5,9.6),-3,.05);wall(M.stone,St(79,9.6),St(79,-52),-3,.05);wall(M.stone,St(79,32.6),St(79,9.6),-3,-.1);wall(M.stone,St(79,-52),St(142,-52),-3,.05);wall(M.stone,St(142,-52),St(142,39.5),-3,.05);
    // перила
    B=small;const rl=(a,b)=>{const L=hypot(a[0]-b[0],a[1]-b[1])*K,n=max(1,Math.round(L/2.2));for(let i=0;i<n;i++)wall(M.at,[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)],[lerp(a[0],b[0],(i+1)/n),lerp(a[1],b[1],(i+1)/n)],0,1.05,UV.rail)};rl(St(79,-1),St(79,9.3));rl(St(79,9.3),St(-1.7,9.3));rl(St(-1.7,9.3),St(-1.7,39.8));rl(St(-1.7,39.8),St(142,39.8));
    for(let i=0;i<46;i++)for(const d of [19.3,21.1,22.9]){const t=i*1.74+q(-.3,.3),[x,z]=m2(St(t,d));B.add(M.at,quad([V3(-.65,0,0),V3(.65,0,0),V3(.65,.5,0),V3(-.65,.5,0)],uvQ(UV.flow),V3(0,1,0)),at(x,-1.12,z,q(0,3.1)),0xffffff,{cast:false})}B=main;
    solidSeg(St(79,9.6),St(-1.5,9.6),.3,1.05,false);solidSeg(St(-1.5,9.6),St(-1.5,39.8),.3,1.05,false);solidSeg(St(-1.5,39.8),St(79,39.8),.3,1.05,false)}
  {if(!yardG){buildYard();yardG.visible=false}const g=new T.Group(),[x,z]=m2(St(108,-3)),a=2.543;g.position.set(x-2*cos(a)+7*sin(a),-3,z+2*sin(a)+7*cos(a));g.rotation.y=a;swings=yardToys(g);W.add(g);g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingSphere();near.push([o,o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld),85])}})}

  /* --- інший бік проспекту --- */
  {const house=(t0,t1,d0,d1,H,k,roof,rh,c)=>{const a=Ba(t1,d0),b=Ba(t0,d0),e=Ba(t0,d1),f=Ba(t1,d1),hd=hypot(e[0]-b[0],e[1]-b[1])*K/2;pic(k,a,b,0,H);wall(M.conc,b,e,0,H,0,{c});wall(M.conc,f,a,0,H,0,{c});wall(M.conc,e,f,0,H,0,{c});const mid=(p,r)=>[(p[0]+r[0])/2,(p[1]+r[1])/2];
      if(rh){const o=2,A=Ba(t1+.012,d0-o),Bb=Ba(t0-.012,d0-o),E=Ba(t0-.012,d1+o),F=Ba(t1+.012,d1+o),r0=Ba(lerp(t0,t1,.82),(d0+d1)/2),r1=Ba(lerp(t0,t1,.18),(d0+d1)/2),v=(p,y)=>V3(p[0]*K,y,p[1]*K),L=hypot(A[0]-Bb[0],A[1]-Bb[1])*K/3,w=(hd+1)/3;
        B.add(roof,quad([v(A,H-.2),v(Bb,H-.2),v(r1,H+rh),v(r0,H+rh)],[0,0,L,0,L*.82,w*1.2,L*.18,w*1.2]),I4,0xffffff);B.add(roof,quad([v(E,H-.2),v(F,H-.2),v(r0,H+rh),v(r1,H+rh)],[0,0,L,0,L*.82,w*1.2,L*.18,w*1.2]),I4,0xffffff);B.add(roof,quad([v(Bb,H-.2),v(E,H-.2),v(r1,H+rh),v(r1,H+rh)],[0,0,2*w,0,w,w*1.2,w,w*1.2]),I4,0xf0f0f0);B.add(roof,quad([v(F,H-.2),v(A,H-.2),v(r0,H+rh),v(r0,H+rh)],[0,0,2*w,0,w,w*1.2,w,w*1.2]),I4,0xf0f0f0)}
      else{flat(M.conc,[a,b,e,f],H,4,0x6f7276);for(const [x,y] of [[a,b],[b,e],[f,a]])bar(M.conc,x,y,.3,.3,H+.05,{c:0xc9cacb,e:.3})}
      const [x,z]=m2(mid(a,e));solidBox(x,z,hypot(a[0]-b[0],a[1]-b[1])*K,2*hd,H,1.014)};
    house(.33,.58,70,98,4.6,'house',M.slate,2.9,0xe3d8bd);house(-.5,-.262,66,96,5,'kyiv',M.slate,0,0xdfe6ea);house(-.72,-.54,66,82,3.6,'kio0',M.slate,0,0xd8717a);house(-.94,-.76,66,82,3.4,'kio1',M.slate,0,0xe8c64a);house(-1.5,-1.1,68,96,6,'winB',M.slate,2.6,0xd9cdb6);house(-2.2,-1.75,68,98,7,'winB',M.red,3,0xd9cdb6);house(1.1,1.5,72,100,5,'winB',M.red,3,0xd9c0a6);house(1.75,2.3,70,100,7,'winB',M.slate,3,0xe0d8c8);
    // синій козирок крамниці
    bar(M.plain,Ba(-.27,64.4),Ba(-.495,64.4),.5,1.4,2.75,{c:0x2f6fd0});
    // мурок перед будинком
    bar(M.stone,Ba(.32,65),Ba(.6,65),.8,.5,.4);solidSeg(Ba(.3,65),Ba(.635,65),.5,.9,false);
    // валуни вздовж газону
    for(let i=0;i<46;i++){const t=-.215+i*.0114,[x,z]=m2(Ba(t,64.6+q(-.4,.4))),s=q(.5,.78);B.add(M.conc,new T.IcosahedronGeometry(s,0),at(x,s*.34,z,q(0,6),q(-.3,.3)).multiply(new T.Matrix4().makeScale(1,q(.62,.85),.85)),pick([0xa39c90,0x8f887c,0xb6afa2,0x9a8f80]))}solidSeg(Ba(-.222,64.6),Ba(.31,64.6),.9,1,false);flat(M.lawn,band(-.22,.31,65,98),.0,6,0xdcead0);
    }
  // хати за «Дружбою» й за універмагом
  const hut=(P,H,rh,roof,c)=>{const v=(p,y)=>V3(p[0]*K,y,p[1]*K),[a,b,e,f]=P,m=(p,r,t=.5)=>[lerp(p[0],r[0],t),lerp(p[1],r[1],t)],r0=m(a,f),r1=m(b,e);for(const [x,y] of [[a,b],[b,e],[e,f],[f,a]])wall(M.conc,x,y,0,H,0,{c});const L=hypot(a[0]-b[0],a[1]-b[1])*K/3,w=hypot(a[0]-f[0],a[1]-f[1])*K/5;B.add(roof,quad([v(a,H-.1),v(b,H-.1),v(r1,H+rh),v(r0,H+rh)],[0,0,L,0,L,w,0,w]),I4);B.add(roof,quad([v(e,H-.1),v(f,H-.1),v(r0,H+rh),v(r1,H+rh)],[0,0,L,0,L,w,0,w]),I4);for(const [x,y,r] of [[b,e,r1],[f,a,r0]])B.add(M.conc,quad([v(x,H),v(y,H),v(r,H+rh),v(r,H+rh)],[0,0,1,0,.5,1,.5,1]),I4,c)};
  hut([[150,84],[172,64],[146,44],[122,62]],3.4,3,M.slate,0xd8d2c4);hut([[30,246],[70,188],[52,172],[10,238]],4.2,2.8,M.red,0xd9a98e);

  /* --- клумби, лавки, ліхтарі --- */
  const bed=P=>{const n=P.length,cx=P.reduce((s,p)=>s+p[0],0)/n,cz=P.reduce((s,p)=>s+p[1],0)/n;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];bar(M.stone,a,b,.62,.45,.31,{e:.3,s:2});solidSeg(a,b,.5,.62)}flat(M.lawn,P,.5,6,0xffffff);B=small;for(let i=0;i<46;i++){const t=q(),e=P[i%n],f=P[(i+1)%n],k=q(.15,.82),x=lerp(cx,lerp(e[0],f[0],t),k)*K,z=lerp(cz,lerp(e[1],f[1],t),k)*K;B.add(M.at,quad([V3(-.6,0,0),V3(.6,0,0),V3(.6,.5,0),V3(-.6,.5,0)],uvQ(UV.flow),V3(0,1,0)),at(x,.46,z,q(0,3.1)),0xffffff,{cast:false})}B=main};
  bed([[262,206],[282,198],[264,228],[250,236]]);bed([[232,246],[248,240],[232,266],[216,276]]);
  const bench=(p,a)=>{const [x,z]=m2(p),c=0x8a5a34;B=small;for(let i=0;i<3;i++)box(M.plain,1.9,.05,.13,x+sin(a)*(i-1)*.16,.46,z+cos(a)*(i-1)*.16,{ry:a,c});for(let i=0;i<2;i++)box(M.plain,1.9,.13,.05,x-sin(a)*.3,.66+i*.2,z-cos(a)*.3,{ry:a,c});for(const u of [-.75,.75])box(M.plain,.07,.9,.5,x+cos(a)*u-sin(a)*.06,.42,z-sin(a)*u-cos(a)*.06,{ry:a,c:0x24272a});B=main;solidBox(x,z,1.9,.6,.85,a)};
  bench([247,213],-2.3);bench([263,176],-1.6);bench([206,249],-2.7);bench([233,131],.5);bench([232,172],-1.6);
  const globe=p=>{const [x,z]=m2(p);B.add(M.plain,new T.CylinderGeometry(.05,.09,4.3,7),at(x,2.15,z),0x6e2a28);B.add(M.plain,new T.CylinderGeometry(.14,.2,.6,7),at(x,.3,z),0x5a2220);for(let i=0;i<4;i++){const a=i*PI/2+.5,r=i==3?0:.48,y=i==3?4.75:4.25;if(r)box(M.plain,r,.05,.05,x+cos(a)*r/2,4.02,z-sin(a)*r/2,{ry:a,c:0x6e2a28});B.add(M.glow,new T.SphereGeometry(.24,10,8),at(x+(r?cos(a)*r:0),y,z-(r?sin(a)*r:0)),0xffffff,{cast:false})}solidRound(x,z,.16,4)};
  for(const p of [[254,200],[222,246],[196,257],[284,172],[170,134],[300,131]])globe(p);
  for(const t of [-2.3,-1.7,-1.1,-.62,-.05,.46,1.05,1.6,2.2]){const [x,z]=m2(Ba(t,45.8)),a=1.014;B.add(M.plain,new T.CylinderGeometry(.07,.12,9,7),at(x,4.5,z),0x1f7a5a);box(M.plain,2,.07,.07,x-.85*.9,9,z-.53*.9,{ry:-.557,c:0x1f7a5a});box(M.plain,.6,.1,.2,x-.85*1.9,8.95,z-.53*1.9,{ry:-.557,c:0xdfe2e0});solidRound(x,z,.15,8)}

  /* --- машини: ті самі, що в «Тернівці» --- */
  {const deg=-57.5,c=(t,d,a,o)=>{const [x,z]=m2(Ba(t,d));return [x,z,a,o]},[fx,fz]=m2([390,38]);townKit.cars(W,[c(-.985,13,20,{c:0x35507a}),c(-1.0,23,-15,{c:0xb9bdc0}),c(-.99,33,40,{c:0x8c2f2a}),c(-1,42.5,10,{c:0xd8d4c6}),c(.875,13,28,{c:0x35507a}),c(.885,24,-10,{c:0xb9bdc0}),c(.875,35,42,{c:0x9c332b}),c(.02,11.5,deg,{c:0x9c332b}),c(-.1,11.5,deg,{c:0xe0ded4}),c(.24,11.5,deg,{c:0x8f8a78}),c(-.42,40.5,deg,{c:0xe8e6de}),c(.5,40.5,deg,{c:0x7a2b26})],near);
    for(const [a,b] of [[St(79,73),[209,351]],[Ba(-.98,44),Ba(-.98,66)],[Ba(.87,8),[352,64]],[Ba(.875,44),Ba(.875,66)],[Ba(.635,101),Ba(.805,101)],[[117,180],[106.5,217]],[Ba(-.27,85),Ba(-.215,85)],[St(79,39.5),St(79,73)]]){const L=hypot(a[0]-b[0],a[1]-b[1])*K,n=max(1,Math.round(L/2.2));for(let i=0;i<n;i++){const t=(i+.5)/n,[x,z]=m2([lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);box(M.conc,L/n-.12,2,.16,x,1,z,{ry:atan2(-(b[1]-a[1]),b[0]-a[0]),c:pick([0xb4b0a6,0xa6a298,0xbdb9ae])})}solidSeg(a,b,.3,2,false)}}

  /* --- зелень --- */
  const {treeG,farG}=villageKit,Lf=villageKit.leaf,trees=[[],[],[],[]],tree=(p,k,s,o={})=>{const [x,z]=m2(p),y=o.y||0;trees[k].push([x,z,new T.Matrix4().compose(V3(x,y-.05,z),new T.Quaternion().setFromEuler(new T.Euler(0,q(0,6.28),0)),V3(s,s*(o.h||q(.92,1.12)),s)),q(.86,1.08)]);if(!o.free)solidRound(x,z,.32,5);if(o.w)B.add(M.plain,new T.CylinderGeometry(.27*s,.33*s,1.25,8,1,true),at(x,.62,z),0xf4f2ec)};
  for(const t of [-2.9,-2.5,-2.1,-1.75,-1.4,-1.06,-.87,-.68,-.5,-.33,-.13,.08,.24,.4,.56,.9,1.2,1.5,1.85,2.2,2.6,3,3.4])tree(Ba(t,50),q()<.5?0:2,q(.5,.62),{w:1,h:1});
  for(const [t,d] of [[6,52],[21,61],[39,51],[57,62],[70,49]])tree(St(t,d),q()<.5?0:2,q(.62,.8));
  for(const [t,d] of [[88,-45],[104,-47],[120,-47],[135,-44],[138,-28],[138,-10],[138,8],[138,25],[136,36],[121,36]])tree(St(t,d),q()<.5?0:1,q(.6,.85),{y:-3,free:1});
  tree([271,213],2,.45,{y:.4,free:1});tree([236,254],2,.45,{y:.4,free:1});tree(Ba(.3,76),2,.85,{free:1});for(const p of [[176,118],[172,104],[178,94],[168,114],[188,108],[190,96]])tree(p,0,q(.5,.75),{free:1});
  const spru=(p,h)=>{const [x,z]=m2(p);for(let i=0;i<3;i++){const a=i*PI/3+.3,c=cos(a)*h*.3,s=sin(a)*h*.3;B.add(M.at,quad([V3(x-c,0,z-s),V3(x+c,0,z+s),V3(x+c,h,z+s),V3(x-c,h,z-s)],uvQ(UV.spru),V3(.3,.9,.3).normalize()),I4,0xf4fff4)}};
  for(const t of [.36,.45,.54])spru(Ba(t,67.5),q(2.6,3.4));for(const [t,d] of [[.84,74],[.9,80],[.97,72],[-.25,98],[-.3,104],[1.05,76]])spru(Ba(t,d),q(10,14));
  // густа зелень по колу ховає край світу
  const busy=(x,y)=>{const L=206.2,ax=x-309,ay=y-175,u=(ax*109-ay*175)/L/L,d=(ax*175+ay*109)/L;return d>-50&&d<62||d>=62&&d<110&&u>-2.4&&u<2.5||u>.6&&u<.84&&d>0||x>-6&&x<330&&y>30&&y<352&&!(x<165&&y<70&&y<201-x)||x>=250&&x<372&&y>14&&y<170};
  {const G=new Map(),ok=(x,y,r)=>{const i=Math.floor(x/20),j=Math.floor(y/20);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const p of G.get((i+a)*999+j+b)||[])if(hypot(p[0]-x,p[1]-y)<r)return false;return true};for(let n=0,c=0;n<9000&&c<430;n++){const x=q(-170,620),y=q(-170,540);if(busy(x,y))continue;const ed=hypot((x-210)/300,(y-185)/260);if(ed>1.35||!ok(x,y,ed<.8?14:17))continue;const k=Math.floor(x/20)*999+Math.floor(y/20);G.has(k)?G.get(k).push([x,y]):G.set(k,[[x,y]]);c++;tree([x,y],q()<.4?0:q()<.55?1:q()<.8?2:3,q(.8,1.25),{free:1})}}
  {const bm=even(vl({map:vTex.back,alphaTest:.4,side:T.DoubleSide}));let l=0;for(let i=0;i<48;i++){const p=k=>{const a=k/48*2*PI;return m2([210+cos(a)*405,185+sin(a)*350])},[a,b]=p(i),[x,z]=p(i+1),s=hypot(x-a,z-b);B.add(bm,quad([V3(a,-.5,b),V3(x,-.5,z),V3(x,13,z),V3(a,13,b)],[l/26,.42,(l+s)/26,.42,(l+s)/26,.98,l/26,.98],V3(0,1,0)),I4,0xc8d4c0,{cast:false});l+=s}}
  B=small;for(let i=0;i<250;i++){const t=-1.5+i*.0135;if(t>.635&&t<.805)continue;for(const d of [47.6,52.4]){const [x,z]=m2(Ba(t+q(-.003,.003),d+q(-.6,.6)));B.add(M.at,quad([V3(-.7,0,0),V3(.7,0,0),V3(.7,.48,0),V3(-.7,.48,0)],uvQ(UV.flow),V3(0,1,0)),at(x,-.02,z,1.014+q(-.3,.3)),0xffffff,{cast:false})}}
  for(let i=0;i<150;i++){const [x,z]=m2(Ba(q(-.21,.3),q(67,96)));B.add(M.at,quad([V3(-.8,0,0),V3(.8,0,0),V3(.8,.55,0),V3(-.8,.55,0)],uvQ(UV.lav),V3(0,1,0)),at(x,-.02,z,q(0,3.1)),0xffffff,{cast:false})}B=main;

  /* --- костьор --- */
  const fires=LOCS.square.fires.map(f=>{const g=new T.Group();g.position.set(f.x,0,f.z);W.add(g);for(let i=0;i<13;i++){const a=i/13*6.283;B.add(M.conc,new T.IcosahedronGeometry(q(.2,.28),0),at(f.x+cos(a)*1.02,.1,f.z+sin(a)*1.02,q(0,3),q(0,3)),pick([0xb0aa9e,0x959086,0xc4beb2]))}for(let i=0;i<7;i++){const a=i/7*6.283;B.add(M.plain,new T.CylinderGeometry(.075,.09,1.15,5),at(f.x+cos(a)*.34,.36,f.z+sin(a)*.34).multiply(at(0,0,0,-a)).multiply(at(0,0,0,0,0,.78)),pick([0x54402f,0x3f3026,0x6a523c]))}solidRound(f.x,f.z,1.05,.5);return fireLight(f,g)});
  main.build(W);for(const o of small.build(W)){o.geometry.computeBoundingSphere();near.push([o,o.geometry.boundingSphere,55])}

  /* --- білі стіни на бокових проходах --- гравців не пускають, ворогів пропускають */
  const walls=SQW.fogs.map(([a,b],i)=>{const s=solidSeg(a,b,.5,99,false);s.pl=true;s.hw0=s.hw;s.hw=-9;s.h=-1;const [ax,az]=m2(a),[bx,bz]=m2(b),L=hypot(bx-ax,bz-az),g=new T.Group();g.position.set((ax+bx)/2,0,(az+bz)/2);g.rotation.y=atan2(-(bz-az),bx-ax);W.add(g);
    const ms=[-.3,0,.3].map((z,j)=>{const m=new T.Mesh(new T.PlaneGeometry(L+.4,7),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},s:{value:j+1+i*3},L:{value:L}},vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec2 u;varying float d;uniform float t,k,s,L;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 w=vec2(u.x*L,u.y*7.),p=vec2(w.x*.62+s*7.,w.y*.26-t*(.22+.07*mod(s,4.)));p.x+=.5*n(vec2(w.y*.5,t*.25+s));float q=n(p)*.5+n(p*2.7+t*.05)*.32+n(p*6.3)*.18,f=smoothstep(.08,.42,q+.12)*(1.-smoothstep(.62,.99,u.y+(q-.5)*.5))*smoothstep(.05,.8,d);gl_FragColor=vec4(mix(vec3(.77,.81,.86),vec3(1.),smoothstep(.22,.66,q)),f*k*.93);}'}));m.position.set(0,3.5,z);m.renderOrder=6;g.add(m);return m});return {s,g,ms,k:0}});
  // дерева: близькі справжні, далекі — «фото» хрест-навхрест
  const TN=trees.map((L,k)=>{const mk=(g,c)=>{const o=new T.InstancedMesh(g,Lf,max(1,L.length));o.frustumCulled=false;o.castShadow=c;o.receiveShadow=c;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max(1,L.length)*3),3);W.add(o);return o};return [mk(treeG(k),true),mk(farG(k),false)]}),cc=new T.Color();
  let clk=0,lx=1e9,lz=1e9,nt=0;const sort=()=>{const X=cam.position.x,Z=cam.position.z;trees.forEach((L,k)=>{let a=0,b=0;const [A,F]=TN[k];for(const t of L){const d=hypot(t[0]-X,t[1]-Z);if(d>240)continue;const o=d<32?A:F,i=d<32?a++:b++;o.setMatrixAt(i,t[2]);cc.setScalar(t[3]);o.setColorAt(i,cc)}A.count=a;F.count=b;A.visible=a>0;F.visible=b>0;for(const o of [A,F]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}});for(const [o,b,d] of near)o.visible=hypot(b.center.x-X,b.center.z-Z)-b.radius<d};
  squareTick=dt=>{clk+=dt;fireTick(fires,dt,clk,q);if(!calm){swings[0].rotation.x=.3*sin(clk*2.1);swings[1].rotation.x=.05*sin(clk*2.1+1)}const on=wallsOn();if(!S.host&&S.wv?.br>0)S.wv.br=max(.01,S.wv.br-dt);for(const w of walls){w.k=clamp(w.k+(on?dt:-dt)/1.2);w.s.hw=on?w.s.hw0:-9;w.g.visible=w.k>0;if(w.k>0)for(const m of w.ms){m.material.uniforms.t.value=clk;m.material.uniforms.k.value=w.k}}
    if(nt--<=0||hypot(cam.position.x-lx,cam.position.z-lz)>6){nt=12;lx=cam.position.x;lz=cam.position.z;sort()}};
  useLoc(back)}
