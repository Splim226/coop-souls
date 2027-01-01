/* ============ ЛОКАЦІЯ 4 «УНІВЕРСИТЕТ» ============
   Корпус №10 → сквер → «Кулиничі» → вуличка → арена перед корпусом №11. Координати — з плану 4: точка плану × CP.k = метри; x — схід, z — південь.
   Бос ще не зроблений: арена вже стоїть, місце для нього — CP.boss. Прийоми ті самі, що й на «Площі»: намальоване лежить на одному атласі, нерухоме злите в Batch. */
let campusG=null,campusTick=()=>{};
const CP={k:.22,boss:{x:83,z:254},arena:{x0:37,x1:131,z0:237,z1:266},
  // стежки скверу: точки плану й ширина
  paths:[[[[222,102],[345,215]],11],[[[338,88],[345,215]],13],[[[438,84],[345,215]],11],[[[236,219],[345,217],[560,213],[657,209]],11],
    [[[231,353],[350,350],[590,357]],12],[[[644,42],[412,338],[395,360]],11],[[[438,84],[635,196],[657,216],[660,240],[640,262],[480,352]],9],[[[600,288],[576,356],[546,460],[482,522]],9],
    [[[328,428],[208,553]],12],[[[360,440],[360,552]],12],[[[395,430],[482,522]],11],[[[482,518],[482,552]],11]],
  dOut:[[345,206],[392,288],[353,362],[308,288]],dIn:[[347,243],[370,289],[351,327],[329,289]],ring:[360,398],
  st:(x,d=0)=>82-.08*(x+40)+d, // вісь вулиці Героїв Оборони
  f:(x,y)=>[360+(x-648)*1.12,398+(y-168)*1.12]}; // квартал Виставкової, 7: точки знімка
/* --- висота землі ---
   Бій рахується на площині, а висоту додає лише малювання (drawScene), приціл (slopeDir) і написи (toScreen).
   Вуличка спускається на CP.low[0] м, далі сходи, площадка з вогнищем і ще одні сходи — до CP.low[1] м на арені. */
CP.low=[-2.6,-5.6];CP.slope=[770,885];CP.st8={x0:172,x1:203,y:[994,1010,1040,1056]}; // сходи: верх, площадка, низ — точки плану
function cpG(X,Y){const [a,b]=CP.low,e=max(0,X-597),d=min(hypot(max(0,172-X,e),max(0,1077-Y)),hypot(e,max(0,1160-Y)))*CP.k;return a*smooth(...CP.slope,Y)+(b-a)*(1-smooth(0,9,d))}
function campusH(x,z){const X=x/CP.k,Y=z/CP.k,T=CP.st8,[a,b]=CP.low,[p,q,r,s]=T.y,m=(a+b)/2;if(X>T.x0-2&&X<T.x1+2&&Y>p-4&&Y<1087)return Y<q?lerp(a,m,clamp((Y-p)/(q-p))):lerp(m,b,clamp((Y-r)/(s-r)));return cpG(X,Y)}
// куди насправді летить постріл: приціл дивиться на ціль вище чи нижче за нас, а бій плаский
function slopeDir(v){const l=hypot(v.x,v.z)||.01,x=v.x/l,z=v.z/l,h=campusH(P.pos.x,P.pos.z);let D=12,best=1e9;for(const e of ES){if(!(e.hp>0))continue;const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,f=dx*x+dz*z;if(f<1||f>=best||abs(dx*z-dz*x)>1.1)continue;const y=S.eye+v.y/l*f+h-campusH(e.pos.x,e.pos.z);if(y>-.3&&y<2.5)best=D=f}v.y-=(campusH(P.pos.x+x*D,P.pos.z+z*D)-h)/D*l;return v.normalize()}
let cpCam=null;const cpOn=()=>S.map=='campus'&&campusG&&(S.mode=='play'||S.mode=='over'),cpRel=(x,z)=>cpOn()&&cpCam!=null?campusH(x,z)-cpCam:0;
// світ зсувається під ноги гравця, а все, що стоїть деінде, — на висоту своєї землі
function campusDraw(){const h=campusH(P.pos.x,P.pos.z);cpCam=cpCam==null||abs(h-cpCam)>1.2?h:lerp(cpCam,h,.25);campusG.position.y=-cpCam;const L=[];for(const o of scene.children){if(!o.visible||o.isLight||o===campusG||o===cam||o===skyDome||o===sun.target||!o.position.x&&!o.position.z)continue;const d=campusH(o.position.x,o.position.z)-cpCam;if(abs(d)>.004){o.position.y+=d;L.push([o,d])}}R.render(scene,cam);for(const [o,d] of L)o.position.y-=d}
const CP_WALK=[[302,-88],[384,-94],[380,12],[688,-12],[688,60],[690,230],[601,348],[599,546],[601,572],[522,573],[522,635],[242,639],[244,860],[302,866],[304,947],[454,947],[496,947],[496,872],[527,872],[527,951],[641,951],[641,1007],[262,1009],[256,983],[219,981],[203,990],[203,1084],[592,1077],[595,1250],[497,1252],[497,1206],[411,1206],[409,1193],[345,1193],[345,1208],[176,1210],[-32,1212],[-36,1158],[170,1150],[172,1086],[172,992],[176,960],[184,783],[82,782],[82,736],[69,680],[58,592],[136,583],[170,578],[172,540],[172,170],[150,152],[122,154],[120,137],[148,122],[148,111],[74,111],[68,37],[298,16]].map(p=>[p[0]*CP.k,p[1]*CP.k]);
const campusKeep=p=>polyKeep(CP_WALK,p);
LOCS.campus={name:'Університет',sol:[],cells:new Map(),keep:campusKeep,start:{x:329*CP.k,z:1,a:0},
  fires:[{name:'Костьор біля корпусу №10',x:364*CP.k,z:6*CP.k,r:8,a:0},{name:'Костьор на сходах',x:178.5*CP.k,z:1025*CP.k,r:10,a:0}],
  squads:[
    {n:[2,2,3,4],at:[[256,92],[284,78],[240,118],[300,92]]},                                   // вулиця, заїзд
    {n:[2,3,4,5],at:[[420,76],[446,66],[470,80],[408,100],[486,62]]},                          // вулиця, вхід у сквер
    {n:[2,3,4,5],at:[[336,196],[310,214],[372,214],[316,262],[386,262]]},                      // ромб зі статуєю
    {n:[2,3,4,5],at:[[532,174],[556,150],[520,214],[584,212],[512,196]]},                      // північно-східне перехрестя
    {n:[2,3,4,5],at:[[572,296],[520,328],[548,314],[540,355],[598,272]]},                      // східні стежки
    {n:[2,3,4,5],at:[[302,386],[272,352],[298,420],[244,353],[300,352]]},                      // клумба, захід
    {n:[2,3,4,5],at:[[420,404],[440,352],[414,430],[470,356],[418,376]]},                      // клумба, схід
    {n:[2,3,4,5],at:[[360,470],[360,500],[440,478],[338,458],[420,456]]},                      // клумба, південь
    {n:[2,3,4,6],at:[[240,558],[284,560],[214,596],[306,566],[222,628],[330,557]]},            // «Кулиничі»
    {n:[2,3,4,5],at:[[420,560],[456,554],[482,562],[520,556],[404,612]]},                      // стоянка
    {n:[2,3,4,5],at:[[196,690],[206,724],[178,706],[150,730],[200,756]]},                      // вуличка біля двору
    {n:[3,4,5,7],at:[[200,820],[190,850],[204,876],[194,800],[188,884],[210,842],[196,905]]},  // вуличка нижче
    {n:[3,4,6,8],at:[[330,990],[372,984],[420,992],[456,984],[300,982],[500,990],[540,978],[586,984]]} // з'їзд до майстерні
  ].map(s=>({n:s.n,at:s.at.map(([x,z])=>[Math.round(x*CP.k*100)/100,Math.round(z*CP.k*100)/100])}))};
// опорні точки обходу великих перешкод
NAVS.campus={cap:42,nodes:()=>{const N=[],[cx,cy]=CP.ring;for(let i=0;i<10;i++){const a=i/10*2*PI;N.push([cx+cos(a)*52,cy+sin(a)*52])}N.push([346,228],[382,289],[352,340],[317,289],[228,585],[252,566],[290,584],[262,622],[232,620],[312,560],[312,620],[354,560],[354,620],[384,620],[384,566],[424,620],[424,566],[290,612],[210,584],[210,640],[196,784],[192,884],[216,905],[262,958],[330,985],[440,985],[500,985],[512,940],[600,980],[192,985],[192,1025],[188,1065],[150,600],[120,720],[140,760],[290,1098],[290,1136],[378,1098],[378,1136],[422,1098],[422,1136],[510,1098],[510,1136],[520,1215],[578,1215],[185,1095],[150,1180],[240,1150],[180,112],[200,150],[330,100],[250,90],[450,70]);return N.map(p=>[p[0]*CP.k,p[1]*CP.k])},
  list:()=>LOCS.campus.sol.filter(s=>(s.rad||max(s.hw,s.hd))>.9)};
const inArena4=p=>p.x>CP.arena.x0&&p.x<CP.arena.x1&&p.z>CP.arena.z0+2&&p.z<CP.arena.z1;
const campusHelp=()=>S.map=='campus'&&S.mode=='play'&&canAct()&&inArena4(P.pos)?'Арена боса. Сам бос з’явиться пізніше':'';

/* ============ ВИГЛЯД ============ */
function buildCampus(){
  if(campusG)return;const back=S.map;if(!squareG){buildSquare();squareG.visible=false}useLoc('campus');S.map=back;
  const W=campusG=new T.Group();scene.add(W);makeSky();let ts=4421;const q=(a=0,b=1)=>{ts=ts*16807%2147483647;return a+(b-a)*ts/2147483647},pick=a=>a[q(0,a.length)|0],V3=(x,y,z)=>new T.Vector3(x,y,z),K=CP.k,m2=p=>[p[0]*K,p[1]*K],f=CP.f,st=CP.st;
  const main=new Batch(70),small=new Batch(26),near=[];let B=main;
  const vl=(o={})=>new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,...o}),
    even=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m};

  /* --- атлас --- */
  const AW=2048,AH=2048,UV={},ac=document.createElement('canvas');ac.width=AW;ac.height=AH;const g=ac.getContext('2d');let sx=4,sy=4,sh=0;
  const reg=(k,w,h,draw)=>{if(sx+w+4>AW){sx=4;sy+=sh+8;sh=0}g.save();g.translate(sx,sy);g.beginPath();g.rect(-2,-2,w+4,h+4);g.clip();draw(w,h);g.restore();UV[k]=[(sx+1)/AW,1-(sy+h-1)/AH,(sx+w-1)/AW,1-(sy+1)/AH];sx+=w+8;sh=max(sh,h)},
    R_=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},
    dirt=(w,h,n=40,a=.07)=>{for(let i=0;i<n;i++){const x=q(0,w),y=q(0,h*.7),l=q(h*.05,h*.4),k=g.createLinearGradient(0,y,0,y+l);k.addColorStop(0,`rgba(70,60,48,${a})`);k.addColorStop(1,'rgba(70,60,48,0)');g.fillStyle=k;g.fillRect(x,y,q(3,w*.03+4),l)}for(let i=0;i<w*h/60;i++){g.fillStyle=q()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';g.fillRect(q(0,w),q(0,h),2,2)}},
    glass=(x,y,w,h,fr='#f2f3f1',nx=2,c0='#8fa9bb',c1='#26343f')=>{R_(x-5,y-5,w+10,h+10,fr);const k=g.createLinearGradient(x,y,x+w*.6,y+h);k.addColorStop(0,c0);k.addColorStop(.45,'#4b6273');k.addColorStop(1,c1);g.fillStyle=k;g.fillRect(x,y,w,h);g.fillStyle='rgba(225,238,248,.15)';g.beginPath();g.moveTo(x+w*.2,y+h);g.lineTo(x+w*.55,y);g.lineTo(x+w*.75,y);g.lineTo(x+w*.4,y+h);g.fill();for(let i=1;i<nx;i++)R_(x+w*i/nx-2,y,5,h,fr)},
    txt=(s,x,y,ft,c,o={})=>{g.font=ft;g.textAlign=o.al||'center';g.textBaseline='middle';const m=g.measureText(s).width,z=o.w&&m>o.w?o.w/m:1;g.save();g.translate(x,y);g.scale(z,1);if(o.sw){g.lineJoin='round';g.lineWidth=o.sw;g.strokeStyle=o.sc||'#fff';g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()},
    SA='800 ',FF='px Arial,"DejaVu Sans",sans-serif',
    flag=(ss,base,sz=16)=>{const x0=0;R_(0,0,ss[0],ss[1],'#33393a');for(let y=0;y<ss[1];y+=sz)for(let x=x0;x<ss[0];){const w=q(sz*.9,sz*2);g.fillStyle=pick(base);g.beginPath();g.moveTo(x+2,y+q(1,4));g.lineTo(x+w-q(1,4),y+1);g.lineTo(x+w-1,y+sz-q(1,4));g.lineTo(x+q(1,4),y+sz-1);g.fill();x+=w}};
  // корпус №10: фасад і висока частина
  reg('k10',1400,230,(w,h)=>{R_(0,0,w,h,'#edece6');for(let i=1;i<15;i++){R_(i*w/15-2,0,5,h,'rgba(90,92,96,.35)');R_(i*w/15+3,0,3,h,'rgba(255,255,255,.6)')}R_(0,0,w,9,'#c8c6be');glass(560,150,280,70,'#dfe3e4',8);R_(660,160,80,66,'#1b242b');for(let i=0;i<4;i++)R_(662+i*20,160,3,66,'#c7ced2');for(const x of [420,470,880,930])glass(x,92,26,46,'#8f9498',1);for(const x of [20,1210])glass(x,186,170,26,'#d5d8d8',6);
    txt('НАЦІОНАЛЬНИЙ УНІВЕРСИТЕТ',700,40,SA+22+FF,'#2f6a45',{w:250});txt('БІОРЕСУРСІВ І ПРИРОДОКОРИСТУВАННЯ',700,64,SA+18+FF,'#2f6a45',{w:250});txt('УКРАЇНИ',700,86,SA+18+FF,'#2f6a45');g.strokeStyle='#2f6a45';g.lineWidth=5;g.beginPath();g.arc(700,118,16,0,7);g.stroke();R_(0,h-12,w,12,'#77736c');dirt(w,h,90,.06)});
  reg('k10b',560,300,(w,h)=>{R_(0,0,w,h,'#e8e8e4');for(let j=0;j<6;j++){const y=14+j*48;const k=g.createLinearGradient(0,y,0,y+24);k.addColorStop(0,'#8aa0ae');k.addColorStop(1,'#33434e');g.fillStyle=k;g.fillRect(0,y,w,24);for(let i=0;i<20;i++)R_(i*28+q(0,3),y,4,24,'#d3d8d9');for(let i=0;i<9;i++)R_(q(0,w),y+2,18,20,'rgba(240,236,220,.35)')}for(let i=0;i<5;i++){R_(i*w/5+4,0,16,h,'#f7f7f4');R_(i*w/5+20,0,6,h,'rgba(0,0,0,.18)')}dirt(w,h,30,.06)});
  // корпус №5: кремовий, два поверхи
  reg('k5',384,230,(w,h)=>{R_(0,0,w,h,'#e6dcc2');R_(0,0,w,14,'#f3ecd9');R_(0,14,w,4,'rgba(80,60,40,.3)');R_(0,112,w,9,'#f1e9d5');for(let i=0;i<3;i++){glass(38+i*128,34,54,66,'#faf8f0',2);glass(38+i*128,136,54,64,'#faf8f0',2);R_(28+i*128,104,74,5,'#f6efdd')}for(const x of [0,w-10])R_(x,18,10,h,'#f3ecd9');R_(0,h-20,w,20,'#9b968a');dirt(w,h,34)});
  // корпус №11: м'ятна штукатурка, внизу камінь
  const mint=['#c3e2da','#bcdcd4'];
  reg('k11',384,230,(w,h)=>{R_(0,0,w,h,mint[0]);R_(0,0,w,12,'#57463d');for(let i=0;i<3;i++){glass(40+i*128,38,50,62,'#f7faf8',2);glass(40+i*128,128,50,58,'#f7faf8',2)}R_(0,20,16,h,'#d4ece6');g.save();g.translate(0,h-34);flag([w,34],['#8d9a9c','#748286','#5f6c70','#a3aaa4','#4d575b'],12);g.restore();dirt(w,h,34,.06)});
  reg('k11p',300,230,(w,h)=>{R_(0,0,w,h,mint[0]);R_(0,0,w,12,'#57463d');g.save();g.translate(0,h-46);flag([w,46],['#8d9a9c','#748286','#5f6c70','#a3aaa4','#4d575b'],16);g.restore();R_(92,112,58,40,'#1f3f9c');g.strokeStyle='#dcc050';g.lineWidth=2;g.strokeRect(93,113,56,38);for(let i=0;i<5;i++)R_(101,120+i*6,40,2,'#e9d98a');R_(166,114,16,12,'#fff');R_(194,110,26,36,'#fff');txt('11',207,126,SA+20+FF,'#111');dirt(w,h,24,.06)});
  reg('k11d',300,170,(w,h)=>{R_(0,0,w,h,'#dcebc6');R_(0,26,w,42,'#22302f');for(let i=0;i<6;i++)R_(i*w/5-3,26,6,42,'#6fa38e');R_(8,36,70,5,'#9fb3a4');R_(118,74,44,96,'#a86d2a');for(let c=0;c<2;c++)for(let r=0;r<3;r++)R_(123+c*19,82+r*29,14,22,'#8a571f');R_(130,84,20,14,'#fff');R_(162,74,36,96,'#0e1213');R_(198,70,9,100,'#5b321d');R_(0,h-7,w,7,'#b9ab86');dirt(w,h,16,.06)});
  reg('k11n',200,120,(w,h)=>{flag([w,h],['#5f3528','#6b3d2e','#4e2a21','#734636','#583024'],11)});
  reg('k11s',200,60,(w,h)=>{flag([w,h],['#7d8a8c','#68767a','#8f9a98','#565f62'],15)});
  reg('sid',256,64,(w,h)=>{R_(0,0,w,h,'#e6e9e9');for(let i=0;i<22;i++)R_(i*12,0,2,h,'#b9c0c2')});
  // білий корпус, Виставкова 7, 7А, майстерня, гаражі
  reg('whi',384,260,(w,h)=>{R_(0,0,w,h,'#e7e9ec');R_(0,0,w,12,'#c9cdd2');for(let j=0;j<3;j++)for(let i=0;i<4;i++)glass(26+i*96,26+j*78,44,48,'#fff',2);R_(0,h-22,w,22,'#3a6a72');dirt(w,h,26,.05)});
  reg('vy',384,150,(w,h)=>{R_(0,0,w,h,'#e3e1d8');R_(0,0,w,10,'#a5a299');for(let i=0;i<3;i++)glass(22+i*128,34,84,62,'#f4f5f2',4,'#a3bdb6','#3a4f4b');R_(0,h-22,w,22,'#979c9f');dirt(w,h,40,.1)});
  reg('vyg',200,150,(w,h)=>{R_(0,0,w,h,'#e3e1d8');R_(0,0,w,10,'#a5a299');R_(30,24,140,126,'#f1f1ee');for(let i=1;i<9;i++)R_(30,24+i*14,140,2,'#c5c6c2');R_(0,h-22,26,22,'#979c9f');R_(174,h-22,26,22,'#979c9f');dirt(w,h,20,.1)});
  reg('k7',384,200,(w,h)=>{R_(0,0,w,h,'#dfd7c2');for(let i=0;i<4;i++){glass(24+i*96,24,46,54,'#f7f7f3',2);glass(24+i*96,106,46,54,'#f7f7f3',2)}R_(0,h-22,w,22,'#8f8d86');dirt(w,h,30,.09)});
  reg('shop',384,150,(w,h)=>{R_(0,0,w,h,'#d8d4c8');for(let i=0;i<4;i++)glass(22+i*96,34,52,66,'#fafafa',2);R_(0,h-20,w,20,'#8b8d8c');dirt(w,h,36,.1)});
  reg('gar',256,128,(w,h)=>{R_(0,0,w,h,'#a7a69f');for(let i=0;i<2;i++){R_(10+i*126,22,110,106,pick(['#4f7a68','#53707c','#6c6f5a']));for(let j=1;j<7;j++)R_(10+i*126,22+j*15,110,2,'rgba(0,0,0,.28)');R_(64+i*126,22,3,106,'rgba(0,0,0,.4)');R_(50+i*126,76,10,6,'#2a2c2c')}dirt(w,h,20,.15)});
  reg('fac',384,300,(w,h)=>{R_(0,0,w,h,'#cfd2d3');for(let j=0;j<4;j++){R_(0,26+j*70,w,40,'#3b4b57');for(let i=0;i<8;i++){R_(i*48,26+j*70,6,40,'#e7e9e9');g.fillStyle='rgba(200,220,235,.2)';g.fillRect(i*48+8,28+j*70,q(8,30),36)}}dirt(w,h,30,.06)});
  reg('red',256,130,(w,h)=>{R_(0,0,w,h,'#e5d2a4');for(let i=0;i<4;i++)glass(20+i*62,40,30,42,'#fff',1);R_(0,h-16,w,16,'#9a8f80');dirt(w,h,16,.08)});
  // «Кулиничі»
  const slat=(w,y,h)=>{for(let i=0;i<h;i+=7){R_(0,y+i,w,7,'#a06c40');R_(0,y+i+5,w,2,'#5f3b20')}};
  reg('kuF',760,250,(w,h)=>{R_(0,0,w,h,'#2e343c');slat(w,0,28);slat(w,176,74);for(const [x,e] of [[14,104],[132,104],[378,138],[530,138],[682,64]]){const k=g.createLinearGradient(x,36,x+e,170);k.addColorStop(0,'#90a4af');k.addColorStop(.5,'#4f626e');k.addColorStop(1,'#2b3840');g.fillStyle=k;g.fillRect(x,36,e,134);for(let i=0;i<3;i++){g.fillStyle='rgba(255,236,170,.95)';g.beginPath();g.arc(x+e*(.25+i*.27),58,4.5,0,7);g.fill()}R_(x+e*.1,112,e*.8,4,'#c9a46a');for(let i=0;i<e/18-1;i++)R_(x+e*.12+i*17,100,12,12,pick(['#d79a4a','#e0b36a','#b97834']))}
    R_(250,28,112,222,'#2e343c');R_(262,40,88,196,'#5c6e79');R_(276,92,60,112,'#2f8f9a');for(let i=0;i<8;i++){g.fillStyle=pick(['#e0a04a','#d98a3a']);g.beginPath();g.arc(292+(i%2)*28,112+(i/2|0)*26,10,0,7);g.fill()}R_(372,160,388,8,'#1c2026');for(const x of [404,440])R_(x,126,24,30,'#fff');
    R_(640,26,86,190,'#f7f7f3');['кава','чай','круасан','здоба','хліб','сендвічі','напої'].forEach((t,i)=>txt(t,686,46+i*25,'700 17px Georgia,"DejaVu Serif",serif','#222',{w:72}))});
  reg('kuS',380,250,(w,h)=>{R_(0,0,w,h,'#2e343c');slat(w,0,28);slat(w,176,74);for(const x of [16,138,260]){const k=g.createLinearGradient(x,36,x+104,170);k.addColorStop(0,'#8a9ea9');k.addColorStop(1,'#2b3840');g.fillStyle=k;g.fillRect(x,36,104,134)}});
  reg('kuN',760,110,(w,h)=>{R_(0,0,w,h,'#414b56');R_(150,12,440,86,'#55606c');g.fillStyle='#2c3f86';g.beginPath();g.arc(200,55,34,0,7);g.fill();g.strokeStyle='#e6b070';g.lineWidth=5;g.stroke();txt('1995',200,74,SA+13+FF,'#fff');for(const s of [-1,1]){g.fillStyle='#e9e4da';g.beginPath();g.ellipse(200+s*9,48,7,13,s*.2,0,7);g.fill()}R_(196,36,8,22,'#c0503a');txt('Кулиничі',412,58,'700 66'+FF,'#f4f4f4',{w:330})});
  // дрібне
  reg('fenB',256,110,(w,h)=>{g.fillStyle='#2f6f86';g.fillRect(0,14,w,6);g.fillRect(0,88,w,6);for(let i=0;i<16;i++)g.fillRect(i*16+5,i%8?4:0,i%8?5:11,i%8?98:110)});
  reg('fenD',256,110,(w,h)=>{g.fillStyle='#22292c';g.fillRect(0,14,w,6);g.fillRect(0,88,w,6);for(let i=0;i<14;i++)g.fillRect(i*18+6,i%7?2:0,i%7?5:11,i%7?100:110)});
  reg('arc',128,64,(w,h)=>{g.strokeStyle='#1b1d1e';g.lineWidth=5;g.beginPath();g.moveTo(4,h);g.lineTo(4,24);g.quadraticCurveTo(w/2,-10,w-4,24);g.lineTo(w-4,h);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(4,40);g.lineTo(w-4,40);g.stroke();for(const x of [34,64,94]){g.beginPath();g.arc(x,40,11,0,7);g.stroke()}});
  reg('conF',200,230,(w,h)=>{R_(0,0,w,h,'#a5a9ab');for(let j=0;j<4;j++){const y=6+j*56;R_(8,y,w-16,50,'#b3b7b8');R_(8,y+46,w-16,4,'rgba(40,44,46,.35)');R_(8,y,w-16,3,'rgba(255,255,255,.35)')}dirt(w,h,26,.13)});
  const blob=(w,h,n,cs,fn)=>{for(let i=0;i<n;i++){const [x,y,r]=fn(i/n);g.fillStyle=pick(cs);g.beginPath();g.ellipse(x,y,r,r*q(.5,.9),q(0,3),0,7);g.fill()}};
  reg('thu',150,400,(w,h)=>{for(let i=0;i<1500;i++){const t=1-i/1500,y=6+t*(h-12),r=(w/2-6)*min(1,(t*1.9+.04))*(t>.9?1-(t-.9)*3:1),u=q(-1,1);g.strokeStyle=pick(u<-.3?['#1f4a1c','#2a5a22']:['#3f7a2c','#53903a','#2f6626','#6aa348']);g.lineWidth=q(2,4);const x=w/2+u*r;g.beginPath();g.moveTo(x,y+12);g.lineTo(x+q(-4,4)+u*3,y-q(3,12));g.stroke()}});
  reg('bir',300,460,(w,h)=>{R_(w/2-7,80,13,h-80,'#e9e7df');for(let i=0;i<26;i++)R_(w/2-7+q(0,6),100+q(0,h-110),q(4,9),q(2,5),'#3a3834');g.strokeStyle='#8a8378';g.lineWidth=4;for(let i=0;i<10;i++){const s=i%2?1:-1;g.beginPath();g.moveTo(w/2,110+i*20);g.quadraticCurveTo(w/2+s*50,70+i*16,w/2+s*q(70,120),110+i*18);g.stroke()}
    for(let i=0;i<620;i++){const a=q(0,6.28),r=Math.sqrt(q()),x=w/2+cos(a)*r*(w/2-12),y=150+sin(a)*r*130-q(0,10),l=q(40,150);g.strokeStyle=pick(['rgba(122,154,64,.85)','rgba(146,176,80,.85)','rgba(100,134,54,.85)','rgba(168,192,98,.8)']);g.lineWidth=q(2,4.4);g.setLineDash([q(3,7),q(2,5)]);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+q(-8,8),y+l*.5,x+q(-10,10),min(h-60,y+l));g.stroke()}g.setLineDash([])});
  reg('lar',230,400,(w,h)=>{R_(w/2-5,20,10,h-20,'#5b4232');for(let i=0;i<300;i++){const t=q(),y=16+t*(h-120),r=14+t*(w/2-22),x=w/2+q(-1,1)*r;g.strokeStyle=pick(['rgba(164,92,62,.9)','rgba(184,112,76,.9)','rgba(140,80,58,.9)','rgba(120,128,62,.7)']);g.lineWidth=q(2,4);g.setLineDash([q(3,6),q(2,4)]);g.beginPath();g.moveTo(w/2+(x-w/2)*.3,y-8);g.quadraticCurveTo(x,y-6,x+q(-6,6),y+q(18,60));g.stroke()}g.setLineDash([])});
  reg('spr',256,400,(w,h)=>{R_(w/2-6,h-46,12,46,'#4d3a2a');for(let l=0;l<15;l++){const y=8+l*24,r=9+l*7.6;for(let i=0;i<44;i++){const u=q(-1,1);g.strokeStyle=pick(['#1f3d2e','#2a5140','#183226','#3b6b56']);g.lineWidth=q(3,7);g.beginPath();g.moveTo(w/2+u*r*.15,y);g.quadraticCurveTo(w/2+u*r*.6,y+10,w/2+u*r,y+q(18,40));g.stroke()}}});
  reg('yel',160,130,(w,h)=>{for(let i=0;i<60;i++){g.strokeStyle='#6a6a30';g.lineWidth=2;g.beginPath();g.moveTo(w/2+q(-10,10),h);g.quadraticCurveTo(w/2+q(-40,40),h*.5,q(12,w-12),q(14,90));g.stroke()}blob(w,h,520,['#f2cf24','#e6bb1a','#f8e05a','#d9a916'],()=>{const a=q(0,6.28),r=Math.sqrt(q());return [w/2+cos(a)*r*(w/2-10),h*.48+sin(a)*r*(h*.44),q(2,5)]})});
  reg('bus',160,130,(w,h)=>blob(w,h,620,['#3f6a30','#567f3c','#2f5527','#6b9349'],()=>{const a=q(0,6.28),r=Math.sqrt(q());return [w/2+cos(a)*r*(w/2-8),h*.53+sin(a)*r*(h*.45),q(3,7)]}));
  reg('hos',256,90,(w,h)=>{for(let i=0;i<150;i++){const x=q(14,w-14),y=q(26,h-8);g.fillStyle=pick(['#b6cf58','#9abf45','#86ad3c','#cfe07a']);g.beginPath();g.ellipse(x,y,q(5,9),q(10,18),q(-.9,.9),0,7);g.fill()}for(let i=0;i<30;i++){const x=q(14,w-14),y=q(8,50);g.fillStyle=pick(['#c92f43','#d78cc4','#e9e2ea','#b23050']);for(let k=0;k<5;k++){g.beginPath();g.arc(x+cos(k*1.26)*4,y+sin(k*1.26)*4,3.6,0,7);g.fill()}}});
  const fl=(k,cs,v)=>reg(k,90,56,(w,h)=>{cs.forEach((c,i)=>v?R_(i*w/cs.length,0,w/cs.length+1,h,c):R_(0,i*h/cs.length,w,h/cs.length+1,c));for(let i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,255,255,.14)':'rgba(0,0,0,.12)';g.fillRect(i*w/4,0,w/6,h)}});
  fl('fUA',['#2f6fd0','#f2d32e']);fl('fDE',['#1a1a1a','#d8332a','#e9c72e']);fl('fPL',['#f4f4f4','#d8332a']);reg('fEU',90,56,(w,h)=>{R_(0,0,w,h,'#2746a8');for(let i=0;i<12;i++)R_(43+cos(i*.524)*17,26+sin(i*.524)*17,4,4,'#f2d32e')});
  if(sy+sh>AH)console.error('атлас університету переповнений',sy+sh);const atx=new T.CanvasTexture(ac);atx.colorSpace=T.SRGBColorSpace;atx.anisotropy=4;texQ.push(atx);

  /* --- поверхні --- */
  const rep=(s,fn)=>canvasTex(s,s,fn,true),spk=(g,s,n,a)=>{for(let i=0;i<n;i++){const v=q(40,210)|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;const r=q(1,3);g.fillRect(q(0,s),q(0,s),r,r)}};
  // бордова хвиляста плитка скверу: 16 × 32 плитки на 4 м
  const paveT=rep(1024,g=>{g.fillStyle='#4a2c2a';g.fillRect(0,0,1024,1024);const a=128,b=64;for(let j=-1;j<17;j++)for(let i=-1;i<9;i++){const x=i*a+(j%2?a/2:0),y=j*b,v=q();g.fillStyle=v<.8?`hsl(${q(2,9)},${q(24,33)}%,${q(34,42)}%)`:`hsl(${q(4,14)},${q(18,26)}%,${q(42,48)}%)`;g.beginPath();g.moveTo(x+2,y+2);g.lineTo(x+a*.25,y+9);g.lineTo(x+a*.5,y+2);g.lineTo(x+a*.75,y+9);g.lineTo(x+a-2,y+2);g.lineTo(x+a-7,y+b*.5);g.lineTo(x+a-2,y+b-2);g.lineTo(x+a*.75,y+b+5);g.lineTo(x+a*.5,y+b-2);g.lineTo(x+a*.25,y+b+5);g.lineTo(x+2,y+b-2);g.lineTo(x+7,y+b*.5);g.fill()}spk(g,1024,15000,.09)}),
    // бетонні плити з травою у швах: 4 × 6 плит на 11,6 м
    slabT=rep(1024,g=>{g.fillStyle='#66704a';g.fillRect(0,0,1024,1024);for(let j=0;j<6;j++)for(let i=0;i<4;i++){const x=i*256,y=j*170.67,v=q(148,172)|0;g.fillStyle=`rgb(${v},${v-4},${v-13})`;g.fillRect(x+4,y+4,248,162.6);for(let k=0;k<5;k++){const X=x+q(40,216),Y=y+q(36,130),r=q(20,46),c=g.createRadialGradient(X,Y,0,X,Y,r);c.addColorStop(0,k%2?'rgba(80,78,68,.13)':'rgba(215,212,200,.13)');c.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=c;g.fillRect(X-r,Y-r,2*r,2*r)}}
      for(let i=0;i<2600;i++){const v=q()<.5,p=(v?(q(0,4)|0)*256:(q(0,6)|0)*170.67)+q(-6,7),u=q(0,1024);g.fillStyle=pick(['#5f7a34','#738a42','#4f6a2c','#7d7a58']);v?g.fillRect(p,u,q(2,5),q(2,7)):g.fillRect(u,p,q(2,7),q(2,5))}spk(g,1024,22000,.13);for(let i=0;i<9;i++){g.strokeStyle='rgba(60,58,50,.5)';g.lineWidth=1.6;let x=q(100,920),y=q(100,920),a=q(0,6.28);g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){a+=q(-.7,.7);x=clamp(x+cos(a)*18,6,1018);y=clamp(y+sin(a)*18,6,1018);g.lineTo(x,y)}g.stroke()}}),
    folT=rep(256,g=>{g.fillStyle='#2c4f24';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const x=q(0,256),y=q(0,256),r=q(3,7);g.fillStyle=pick(['#35602b','#447535','#55883f','#284a22','#689a4b']);for(const a of [-256,0,256])for(const b of [-256,0,256])if(x+a>-9&&x+a<265&&y+b>-9&&y+b<265){g.beginPath();g.ellipse(x+a,y+b,r*.5,r,i,0,7);g.fill()}}}),
    porT=rep(256,g=>{g.fillStyle='#3a2420';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){g.fillStyle=`hsl(${q(4,12)},${q(22,34)}%,${q(25,35)}%)`;g.beginPath();g.moveTo(x+q(1,5),y+q(1,5));g.lineTo(x+31-q(0,5),y+q(1,5));g.lineTo(x+31-q(0,5),y+31-q(0,5));g.lineTo(x+q(1,5),y+31-q(0,5));g.fill()}spk(g,256,1600,.1)});
  const lay=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k*2}),Q=squareKit,
    M={at:even(vl({map:atx,alphaTest:.5,side:T.DoubleSide})),grass:vl({map:vTex.grass}),lawn:vl({map:vTex.grass,...lay(1)}),bed:vl({map:vTex.grass,...lay(6)}),tile:vl({map:Q.tile,...lay(2)}),asp:vl({map:Q.asp,...lay(2)}),edge:vl({...lay(3)}),pave:vl({map:paveT,...lay(4)}),slab:vl({map:slabT,...lay(3)}),line:vl({...lay(5)}),dirt:vl({map:vTex.conc,...lay(1)}),
      plain:vl(),conc:vl({map:Q.plas}),stone:vl({map:vTex.stone}),por:vl({map:porT}),fol:vl({map:folT}),slate:vl({map:vTex.slate,side:T.DoubleSide}),red:vl({map:vTex.red,side:T.DoubleSide}),glow:new T.MeshBasicMaterial({color:0xfff6dc})};
  // усе, що додається, стає на землю в своїй точці; base — спільна висота для цілої будівлі; abs — висота вже врахована
  let base=null;const wallY=X=>1083-.021*(X-212),bank=(X,Y)=>{if(X>208&&Y>1030&&Y<1262){const d=X>600?hypot(X-600,max(0,1075-Y)):wallY(X)-Y;if(d>1.2&&d<46)return CP.low[1]+.85+2.2*d/45}return cpG(X,Y)};
  for(const b of [main,small]){const a=b.add.bind(b),c=new T.Vector3();b.add=(m,g,Mx,col,o={})=>{if(o.abs)return a(m,g,Mx,col,o);const e=Mx.elements;let h=base;if(h==null){if(e[12]||e[14])h=bank(e[12]/K,e[14]/K);else{g.computeBoundingBox();g.boundingBox.getCenter(c);h=bank(c.x/K,c.z/K)}}if(abs(h)>.001){Mx=Mx.clone();Mx.elements[13]+=h}a(m,g,Mx,col,o)}}
  const I4=new T.Matrix4(),UP=V3(0,1,0),at=(x,y,z,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),s.isVector3?s:V3(s,s,s)),
    quad=(P,U,n)=>{const g=new T.BufferGeometry();n??=V3().subVectors(P[1],P[0]).cross(V3().subVectors(P[3],P[0])).normalize();g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[n.x,n.y,n.z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex([0,1,2,0,2,3]);return g},
    uvQ=([a,b,c,d])=>[a,b,c,b,c,d,a,d],mid=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])*K,
    // стоячий прямокутник від a до b (точки плану): a — ліворуч, якщо дивитися на нього спереду
    wall=(m,a,b,y0,y1,U,o={})=>{const [ax,az]=m2(a),[bx,bz]=m2(b),L=hypot(bx-ax,bz-az),s=o.s||4;B.add(m,quad([V3(ax,y0,az),V3(bx,y0,bz),V3(bx,y1,bz),V3(ax,y1,az)],U?uvQ(U):[0,y0/s,L/s,y0/s,L/s,y1/s,0,y1/s],o.n),I4,o.c??0xffffff,o)},
    pics=(k,a,b,y0,y1,n=1,o)=>{for(let i=0;i<n;i++)wall(M.at,mid(a,b,i/n),mid(a,b,(i+1)/n),y0,y1,UV[k],o)},
    boxG=(w,h,d,s=4)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const [a,b]=D[i/4|0];u.setXY(i,u.getX(i)*a/s,u.getY(i)*b/s)}return g},
    box=(m,w,h,d,x,y,z,o={})=>B.add(m,boxG(w,h,d,o.s),at(x,y,z,o.ry,o.rx,o.rz),o.c??0xffffff,o),
    dirA=(a,b)=>atan2(-(b[1]-a[1]),b[0]-a[0]),
    bar=(m,a,b,h,d,y,o={})=>{const [x,z]=m2(mid(a,b));box(m,len(a,b)+(o.e||0),h,d,x,y,z,{...o,ry:dirA(a,b)})},
    solidSeg=(a,b,d=.4,h=99,jump=h<2)=>{const [x,z]=m2(mid(a,b));return solidBox(x,z,len(a,b),d,h,dirA(a,b),jump)},
    flat=(m,P,y=0,s=4,c=0xffffff,ry=0)=>{const sh=new T.Shape(P.map(p=>new T.Vector2(p[0]*K,-p[1]*K))),g=new T.ShapeGeometry(sh),u=g.attributes.uv,a=g.attributes.position,C=cos(ry),D=sin(ry);for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getY(i);u.setXY(i,(x*C+z*D)/s,(z*C-x*D)/s)}g.rotateX(-PI/2);const Y=P.map(p=>p[1]),lo=min(...Y),hi=max(...Y);if(base==null&&hi>CP.slope[0]&&lo<CP.slope[1]){const p=g.attributes.position,u=g.attributes.uv,T3=[],ix=g.index.array,cut=(A,B_,C_)=>{const E=[[A,B_,C_],[B_,C_,A],[C_,A,B_]].map(t=>[hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]),t]).sort((a,b)=>b[0]-a[0])[0];if(E[0]>2.2){const [a,b,c]=E[1],m=a.map((v,i)=>(v+b[i])/2);cut(a,m,c);cut(m,b,c)}else T3.push(A,B_,C_)},v=i=>[p.getX(i),p.getZ(i),u.getX(i),u.getY(i)];for(let i=0;i<ix.length;i+=3)cut(v(ix[i]),v(ix[i+1]),v(ix[i+2]));const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(T3.flatMap(t=>[t[0],y+.03+cpG(t[0]/K,t[1]/K),t[1]]),3));G.setAttribute('normal',new T.Float32BufferAttribute(T3.flatMap(()=>[0,1,0]),3));G.setAttribute('uv',new T.Float32BufferAttribute(T3.flatMap(t=>[t[2],t[3]]),2));B.add(m,G,I4,c,{cast:false,abs:true})}else B.add(m,g,at(0,y,0),c,{cast:false})},
    strip=(a,b,w,e=0)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,h=w/2;return [[a[0]-ux*e-uy*h,a[1]-uy*e+ux*h],[b[0]+ux*e-uy*h,b[1]+uy*e+ux*h],[b[0]+ux*e+uy*h,b[1]+uy*e-ux*h],[a[0]-ux*e+uy*h,a[1]-uy*e-ux*h]]},
    disc=(c,r,n=36)=>Array.from({length:n},(_,i)=>[c[0]+cos(i/n*2*PI)*r,c[1]-sin(i/n*2*PI)*r]),
    spr=(k,p,w,h,o={})=>{const [x,z]=m2(p),n=o.n||2,r=q(0,3);for(let i=0;i<n;i++){const a=r+i*PI/n,c=cos(a)*w/2,s=sin(a)*w/2;B.add(M.at,quad([V3(x-c,o.y||0,z-s),V3(x+c,o.y||0,z+s),V3(x+c,(o.y||0)+h,z+s),V3(x-c,(o.y||0)+h,z-s)],uvQ(UV[k]),V3(.3,.9,.25).normalize()),I4,o.c??pick([0xffffff,0xf0f4ea,0xe6ecdf]),{cast:o.cast})}};
  // будинок: P — кути SW, SE, NE, NW; F — стіни S, E, N, W: [картинка, скільки разів] або колір
  const bld=(P,H,F,o={})=>{const hs=P.map(p=>cpG(...p)),hb=max(...hs),hl=min(...hs);base=hb;if(hl<hb-.05)for(let i=0;i<4;i++)wall(M.conc,P[i],P[(i+1)%4],hl-hb-.2,0,0,{c:0xa29d92});for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],e=F[i];if(Array.isArray(e))pics(e[0],a,b,o.y||0,H,e[1]);else if(e!=null)wall(M.conc,a,b,o.y||0,H,0,{c:e})}const c=mid(mid(P[0],P[1]),mid(P[2],P[3])),[x,z]=m2(c);if(!o.ghost)solidBox(x,z,(len(P[0],P[1])+len(P[2],P[3]))/2,(len(P[1],P[2])+len(P[3],P[0]))/2,H,dirA(P[0],P[1]));
      if(!o.rh){flat(M.conc,P,H,4,o.rc??0x74777b);if(o.par!==0)for(let i=0;i<4;i++)bar(M.conc,P[i],P[(i+1)%4],.45,.35,H+.1,{c:o.pc??0xdedcd6,e:.35})}else roof(P,H,o.rh,o.roof||M.slate,o);base=null},
    roof=(P,H,rh,m,o={})=>{const ov=(o.ov??.6)/K,C=mid(mid(P[0],P[1]),mid(P[2],P[3])),out=p=>{const l=hypot(p[0]-C[0],p[1]-C[1]);return [p[0]+(p[0]-C[0])/l*ov*1.3,p[1]+(p[1]-C[1])/l*ov*1.3]};let R=P.map(out);if(len(R[0],R[1])<len(R[1],R[2]))R=[R[1],R[2],R[3],R[0]];
      const v=(p,y)=>V3(p[0]*K,y,p[1]*K),L=len(R[0],R[1]),w=len(R[1],R[2]),in_=o.gable?0:min(.48,w/2/L),l0=mid(R[0],R[3]),l1=mid(R[1],R[2]),r0=mid(l0,l1,in_),r1=mid(l0,l1,1-in_),y0=H-.12,y1=H+rh,s=3.2,hy=hypot(w/2,rh)/s,c=o.c??0xffffff;
      B.add(m,quad([v(R[0],y0),v(R[1],y0),v(r1,y1),v(r0,y1)],[0,0,L/s,0,L/s*(1-in_),hy,L/s*in_,hy]),I4,c);B.add(m,quad([v(R[2],y0),v(R[3],y0),v(r0,y1),v(r1,y1)],[0,0,L/s,0,L/s*(1-in_),hy,L/s*in_,hy]),I4,c);
      const e=(a,b,r)=>{const P3=[v(a,y0),v(b,y0),v(r,y1),v(r,y1)];B.add(o.gable?M.conc:m,quad(P3,[0,0,w/s,0,w/s/2,hy,w/s/2,hy],V3().subVectors(P3[1],P3[0]).cross(V3().subVectors(P3[2],P3[0])).normalize()),I4,o.gable?o.gc??0xe0dccf:c)};e(R[1],R[2],r1);e(R[3],R[0],r0)},
    fence=(k,a,b,h,step=2.4,o={})=>{const o1=B;B=small;pics(k,a,b,0,h,max(1,Math.round(len(a,b)/step)),o);B=o1;if(!o.free)solidSeg(a,b,.25,h,false)},
    hedge=(a,b,h=.95,d=.8,o={})=>{const sl=abs(cpG(...a)-cpG(...b))>.3,n=max(1,Math.round(len(a,b)/(sl?1.6:6)));for(let i=0;i<n;i++)bar(M.fol,mid(a,b,i/n),mid(a,b,(i+1)/n),h+(sl?.5:0)+q(-.05,.05),d+q(-.06,.06),h/2-(sl?.25:0),{s:1.6,e:.06,c:o.c??pick([0xffffff,0xeef4e6,0xe2eed8])});if(!o.free)solidSeg(a,b,d,h)};

  /* --- земля --- */
  {const T_=CP.st8,ax=(a,...S_)=>{const L=[a];for(const [to,n] of S_){const s=L[L.length-1];for(let i=1;i<=n;i++)L.push(s+(to-s)*i/n)}return L},X=ax(-420,[120,8],[170.2,6],[171.6,1],[203.4,3],[204.8,1],[240,5],[590,7],[645,8],[860,5]),Y=ax(-420,[770,10],[885,14],[991.6,3],[992.8,1],[1030,5],[1085,12],[1108,3],[1164,10],[1480,4]),P=[],U=[],I=[],inS=(x,y)=>x>171&&x<204&&y>992&&y<1086;
    for(const y of Y)for(const x of X){P.push(x*K,inS(x,y)?CP.low[1]-.1:cpG(x,y),y*K);U.push(x*K/6,-y*K/6)}const n=X.length;for(let j=0;j<Y.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();B.add(M.grass,g,I4,0xffffff,{cast:false,abs:true})}
  flat(M.lawn,[[228,112],[640,74],[690,60],[690,230],[600,350],[600,546],[226,546]],0,6,0xe9f4dd);
  {const r=(d0,d1,x0=-420,x1=860)=>[[x0,st(x0,d1)],[x1,st(x1,d1)],[x1,st(x1,d0)],[x0,st(x0,d0)]];
    flat(M.tile,r(-36,-23),0,3,0xd9dade);flat(M.tile,r(23,36),0,3,0xd9dade);flat(M.asp,r(-23,23),0,9);
    for(let x=-400;x<840;x+=24)flat(M.line,[[x,st(x,.8)],[x+13,st(x+13,.8)],[x+13,st(x+13,-.8)],[x,st(x,-.8)]],0,4,0xdcdad0);
    for(let i=0;i<9;i++)flat(M.line,[[318+i*6,st(318,20)],[321+i*6,st(318,20)],[321+i*6,st(318,-20)],[318+i*6,st(318,-20)]],0,4,0xe2e0d6); // перехід до скверу
    const cb=(x0,x1,d)=>bar(M.conc,[x0,st(x0,d)],[x1,st(x1,d)],.24,.13,.05,{c:0xf0eee8,cast:false});cb(-420,860,-23.3);cb(-420,142,23.3);cb(282,860,23.3)}
  flat(M.asp,[[140,st(140,22)],[150,112],[146,124],[118,136],[120,154],[178,142],[196,140],[212,168],[241,164],[252,122],[278,104],[284,st(284,22)]],0,9);
  for(const [a,b] of [[[226,120],[212,352]],[[212,352],[206,560]],[[206,560],[198,760]],[[198,760],[190,960]],[[190,960],[187.6,990]]])flat(M.asp,strip(a,b,29,2),0,9);
  flat(M.asp,strip([200,560],[604,556],22),0,9);flat(M.asp,[[58,592],[136,583],[196,578],[196,784],[82,783],[82,736],[69,680]],0,9);
  flat(M.asp,[[203,993],[194,960],[192,884],[206,890],[250,938],[286,954],[642,951],[642,1008],[262,1009],[252,984],[232,975],[206,977]],0,9);flat(M.dirt,[[496,950],[527,950],[527,870],[496,870]],0,6,0xb9ab93);
  flat(M.asp,[[-420,1214],[-34,1182],[-34,1212],[-420,1246]],0,9);flat(M.asp,strip([560,610],[720,606],66),0,9);flat(M.asp,[...[[376,246],[178,250],[168,440],[384,418],[386,420],[376,338]].map(p=>f(...p))],0,9,0xd9d4cc);
  flat(M.asp,[[-250,179],[117,156],[117,132],[-250,154]],0,9);flat(M.asp,strip(f(50,186),f(56,512),20),0,9);
  for(let i=0;i<14;i++)flat(M.line,strip([306+i*13,954],[306+i*13,973],1.1),0,4,0xe2e0d6);for(let i=0;i<9;i++)flat(M.line,strip([574+i*17,580],[574+i*17,602],1.1),0,4,0xe2e0d6);
  // площа перед корпусом №10, сквер
  flat(M.pave,[[300,-94],[386,-100],[381,13],[298,20]],0,4);
  for(const [P,w] of CP.paths)for(let i=1;i<P.length;i++){flat(M.edge,strip(P[i-1],P[i],w+2.2,w*.4),0,4,0xb79a90);flat(M.pave,strip(P[i-1],P[i],w,w*.4),0,4)}
  {const s=(P,k)=>P.map(([x,y])=>[350+(x-350)*k,285+(y-285)*k]);flat(M.edge,s(CP.dOut,1.03).reverse(),0,4,0xb79a90);flat(M.pave,CP.dOut.slice().reverse(),0,4);flat(M.edge,disc(CP.ring,63.5),0,4,0xb79a90);flat(M.pave,disc(CP.ring,62),0,4)}
  // двоє сходів із площадкою на їхню ширину; обабіч — підпірні мури
  {const t=CP.st8,[a,b]=CP.low,m=(a+b)/2,cx=(t.x0+t.x1)/2*K,w=(t.x1-t.x0)*K+.3,N=10,o={abs:true},fl=(y0,y1,h,mt,s)=>{const g=new T.PlaneGeometry(w,(y1-y0)*K),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/s,u.getY(i)*(y1-y0)*K/s);g.rotateX(-PI/2);B.add(mt,g,at(cx,h,(y0+y1)/2*K),0xffffff,{abs:true,cast:false})};
    for(const [y0,y1,h0] of [[t.y[0],t.y[1],a],[t.y[2],t.y[3],m]])for(let i=0;i<N;i++){const d=(y1-y0)*K/N,st=(a-b)/2/N;B.add(M.conc,boxG(w,st*2,d+.12),at(cx,h0-st*(i+1)-st+st*.5,y0*K+d*(i+.5)+.06),i%2?0xb9b6ae:0xa9a69e,o);B.add(M.plain,boxG(w,.03,.05),at(cx,h0-st*(i+.5)+.0,y0*K+d*(i+1)+.1),0xe6e2d6,{abs:true,cast:false})}
    fl(t.y[0]-5,t.y[0]+.3,a+.035,M.conc,4);fl(t.y[1],t.y[2]+.3,m+.01,M.slab,11.6);fl(t.y[3],1088,b+.01,M.slab,11.6);
    for(const [X,s] of [[t.x0-1.6,-1],[t.x1+1.6,1]]){const n=11,y0=992,y1=1084;for(let i=0;i<n;i++){const A=lerp(y0,y1,i/n),C=lerp(y0,y1,(i+1)/n),top=max(cpG(X+s*3,A),cpG(X+s*3,C),campusH(cx,A*K))+.8,l=(C-A)*K;B.add(M.stone,boxG(.62,top-b+.3,l+.01,2.4),at(X*K,(top+b-.3)/2,(A+C)/2*K),0xe8d8c2,o);B.add(M.conc,boxG(.78,.12,l+.06),at(X*K,top+.05,(A+C)/2*K),0xb7b2a8,o)}solidSeg([X,y0],[X,y1],.62,99,false)}
    // поручні на мурах з боку сходів
    for(const X of [t.x0+.6,t.x1-.6])for(const [y0,y1,h0] of [[t.y[0],t.y[1],a],[t.y[2],t.y[3],m]]){const L=(y1-y0)*K,h1=h0-(a-b)/2,ag=atan2(h0-h1,L);B.add(M.plain,boxG(.06,.06,hypot(L,h0-h1)),at(X*K,(h0+h1)/2+.95,(y0+y1)/2*K,0,ag),0x3a3f42,o);for(const k of [.04,.5,.96])B.add(M.plain,boxG(.05,.95,.05),at(X*K,lerp(h0,h1,k)+.47,lerp(y0,y1,k)*K),0x3a3f42,o)}}
  // арена й дорога вздовж корпусу №11
  flat(M.slab,[[172,1086],[590,1078],[597,1216],[176,1222]].reverse(),0,11.6);flat(M.slab,[[176,1158],[176,1211],[-34,1213],[-36,1166]],0,11.6);

  /* --- корпус №10 --- */
  bld([[204,-90],[484,-111],[480,-162],[200,-141]],10,[['k10',1],0xe2e1db,0xdcdbd5,0xe2e1db],{rc:0xb9b8b2});bld([[212,-141],[474,-161],[478,-226],[196,-205]],25,[['k10b',4],['k10b',1],0xdcdbd5,['k10b',1]],{rc:0x8f9092,ghost:1,y:9});
  {const a=[301,-97],b=[387,-103];for(let i=0;i<5;i++)bar(M.conc,mid(a,[302,-90],i*.9),mid(b,[388,-96],i*.9),.9-i*.18,.36+i*.02,(.9-i*.18)/2,{c:0xb39389});solidSeg([301,-92],[387,-98],1.6,1,false);
    // низькі кам'яні мурки обабіч площі
    for(const [x,y] of [[[297,-86],[294,10]],[[390,-92],[385,4]]]){bar(M.por,x,y,.7,.55,.35,{s:1.6});bar(M.conc,x,y,.12,.75,.76,{c:0x9a8d84,e:.2});solidSeg(x,y,.6,.8)}
    const E=Array.from({length:22},(_,i)=>{const t=i/22*2*PI;return [343+cos(t)*17,-54-sin(t)*26]});flat(M.bed,E,.12,6,0xe9f4dd);for(let i=0;i<22;i++)bar(M.conc,E[i],E[(i+1)%22],.24,.14,.1,{c:0xc9bfb6,cast:false,e:.05});for(const y of [-69,-54,-39])thuja([343,y],y==-54?4.2:3.4,.9);solidRound(343*K,-62*K,3.1,.6);solidRound(343*K,-44*K,3.1,.6)}

  /* --- сквер: арка, ромб зі статуєю, кругла клумба --- */
  const wht=0xf7f7f4;for(const x of [327,350])for(const y of [99,104]){const [X,Z]=m2([x,y]);B.add(M.plain,new T.CylinderGeometry(.22,.26,3.3,10),at(X,1.65,Z),wht);box(M.plain,.66,.25,.66,X,.12,Z,{c:wht});box(M.plain,.66,.2,.66,X,3.3,Z,{c:wht})}{const [X,Z]=m2([338.5,101.5]);box(M.plain,6.2,.5,2,X,3.65,Z,{c:wht});box(M.plain,6.7,.16,2.4,X,3.98,Z,{c:wht});for(const x of [327,350])solidBox(x*K,Z,.6,1.7,4,0,false)}
  {const D=CP.dIn;flat(M.bed,D.slice().reverse(),.02,6,0xf0fae4);for(let i=0;i<4;i++)hedge(D[i],D[(i+1)%4],.75,.8);const [x,z]=m2([349.5,286]);box(M.conc,1.7,.2,1.7,x,.1,z,{c:0x8f969b});box(M.conc,1.25,1.5,1.25,x,.95,z,{c:0xa5acb2});box(M.conc,1.45,.14,1.45,x,1.75,z,{c:0x8f969b});solidBox(x,z,1.5,1.5,4,0,false);
    // біла постать: сукня в складках, складені руки, хустка
    const pr=[[.46,0],[.47,.1],[.40,.5],[.35,.95],[.30,1.25],[.25,1.48],[.29,1.72],[.31,1.9],[.24,2.06],[.1,2.14],[.09,2.22]].map(p=>new T.Vector2(...p)),lg=new T.LatheGeometry(pr,20),p=lg.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getX(i),p.getZ(i)),y=p.getY(i),k=1+(y<1.4?.10*sin(a*9)*(1-y/1.6):0);p.setXYZ(i,p.getX(i)*k,y,p.getZ(i)*k*(y>1.3?.72:.9))}lg.computeVertexNormals();const Y=1.82;B.add(M.plain,lg,at(x,Y,z),wht);
    B.add(M.plain,new T.SphereGeometry(.155,14,10),at(x,Y+2.36,z+.01,0,0,0,V3(.9,1.16,.98)),wht);B.add(M.plain,new T.SphereGeometry(.2,12,8,0,6.28,0,1.9),at(x,Y+2.38,z-.04,0,-.35),0xeeeeea);
    for(const s of [-1,1]){B.add(M.plain,new T.CylinderGeometry(.075,.095,.62,8),at(x+s*.31,Y+1.64,z+.05,0,-.15,s*.16),wht);B.add(M.plain,new T.CylinderGeometry(.055,.07,.44,8),at(x+s*.17,Y+1.42,z+.24,0,.4,s*-1.05),wht)}
    for(let i=0;i<26;i++){const t=q(),e=D[i%4],h=D[(i+1)%4],k=q(.2,.74);B=small;spr('hos',mid([350,287],mid(e,h,t),k),1.1,.42,{cast:false});B=main}}
  {const C=CP.ring,[x,z]=m2(C),r=42*K,N=40,H=.78;B.add(M.por,(()=>{const g=new T.CylinderGeometry(r,r+.06,H,N,1,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*36,u.getY(i)*.5);return g})(),at(x,H/2,z));
    {const g=new T.RingGeometry(r-.55,r+.09,N);g.rotateX(-PI/2);B.add(M.conc,g,at(x,H+.1,z),0xbab6ae);B.add(M.conc,new T.CylinderGeometry(r+.09,r+.09,.12,N,1,true),at(x,H+.04,z),0xaaa69e)}
    {const g=new T.CircleGeometry(r-.5,N),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/6,p.getY(i)/6);g.rotateX(-PI/2);B.add(M.lawn,g,at(x,H-.08,z),0xe4f0d6)}solidRound(x,z,r,.9,false);
    // стрижений живопліт дугами, ялівець, ялинки, дужки огорожі
    for(const a0 of [20,110,200,290])for(let i=0;i<6;i++){const P=k=>{const a=(a0+k*10)*PI/180;return [C[0]+cos(a)*31,C[1]+sin(a)*31]};bar(M.fol,P(i),P(i+1),.75,.85,H+.3,{s:1.3,e:.12,c:pick([0xf4ec9a,0xe8e28c,0xdce09a])})}
    for(let i=0;i<46;i++){const a=q(0,6.28),d=Math.sqrt(q())*23*K;B.add(M.fol,new T.IcosahedronGeometry(1,1),at(x+cos(a)*d,H+.1,z+sin(a)*d,q(0,6),0,0,V3(q(.7,1.3),q(.28,.5),q(.7,1.3))),pick([0x9fc4b6,0x8ab2a4,0xaccdbb,0x86a898]))}
    spr('spr',C,2.3,3.2,{n:3,y:H-.1});for(const p of [[348,404],[372,403],[360,384]])spr('spr',p,1.3,1.7,{n:3,y:H-.1,c:0xe8f08a});for(const a0 of [-2,65,88,155,178,245,268,335]){const a=a0*PI/180;B.add(M.fol,new T.IcosahedronGeometry(.55,1),at(x+cos(a)*31*K,H+.35,z+sin(a)*31*K),0xd2e6b0)}
    B=small;for(const a0 of [5,14,95,104,185,194,275,284]){const P=k=>{const a=(a0+k)*PI/180;return [C[0]+cos(a)*37.5,C[1]+sin(a)*37.5]};wall(M.at,P(0),P(8.4),H-.06,H+.62,UV.arc)}B=main}
  // погруддя біля доріжки
  {const [x,z]=m2([416,300]);box(M.conc,.8,1.5,.7,x,.75,z,{c:0x8f959a});B.add(M.plain,new T.SphereGeometry(.34,12,8),at(x,1.66,z,0,0,0,V3(1,.75,.62)),0xd9dad8);B.add(M.plain,new T.CylinderGeometry(.09,.12,.2,8),at(x,1.95,z),0xd9dad8);B.add(M.plain,new T.SphereGeometry(.18,12,9),at(x,2.15,z,0,0,0,V3(.9,1.15,1)),0xd9dad8);solidBox(x,z,.9,.8,2.2,0,false)}

  /* --- корпус №5 і «Кулиничі» --- */
  const cream=0xe6dcc2;
  bld([[238,702],[506,700],[506,636],[238,640]],9,[['k5',5],['k5',1],['k5',5],['k5',1]],{rh:3.4,c:0xe8e6e0});bld([[246,858],[300,856],[300,702],[240,702]],9,[['k5',1],['k5',3],null,['k5',3]],{rh:3.2,c:0x8fd0c0});bld([[436,858],[498,858],[504,700],[436,700]],9,[['k5',1],['k5',3],null,['k5',3]],{rh:3.2,c:0xe8e6e0});
  {const C=[258,594],a=-32*PI/180,P=(u,v)=>[C[0]+(u*cos(a)-v*sin(a))/K,C[1]+(u*sin(a)+v*cos(a))/K],w=5.1,d=2.7,H=2.75;
    // фасад дивиться на ріг доріжки й вулички
    pics('kuF',P(w,-d),P(-w,-d),.12,H);pics('kuS',P(-w,-d),P(-w,d),.12,H);pics('kuS',P(w,d),P(w,-d),.12,H);wall(M.plain,P(-w,d),P(w,d),0,H,0,{c:0x343b43});flat(M.plain,[P(-w-.5,d+.3),P(w+.5,d+.3),P(w+.5,-d-.9),P(-w-.5,-d-.9)],3.72,4,0x2b3138);flat(M.plain,[P(-w-.5,-d-.9),P(w+.5,-d-.9),P(w+.5,d+.3),P(-w-.5,d+.3)],2.74,4,0x30363d);
    const o={c:0x414b56};pics('kuN',P(w+.5,-d-.9),P(-w-.5,-d-.9),2.72,4.05);wall(M.plain,P(-w-.5,-d-.9),P(-w-.5,d+.3),2.72,3.95,0,o);wall(M.plain,P(w+.5,d+.3),P(w+.5,-d-.9),2.72,3.95,0,o);wall(M.plain,P(-w-.5,d+.3),P(w+.5,d+.3),2.72,3.85,0,o);
    const [x,z]=m2(C);solidBox(x,z,2*w+.1,2*d+.1,4,-a,false);flat(M.tile,[P(-w-1.6,d+1),P(w+1.6,d+1),P(w+1.6,-d-4),P(-w-1.6,-d-4)],0,2.4,0xc9ccd2);
    {const [X,Z]=m2(P(.95,-d-.55));box(M.plain,1.5,.12,1,X,.06,Z,{ry:-a,c:0x9b9890})}{const [X,Z]=m2(P(-2.6,-d-.28));box(M.plain,4.9,.05,.4,X,1.08,Z,{ry:-a,c:0x1c2026})}
    for(const u of [4.6]){const [X,Z]=m2(P(u,-d-1.1));box(M.plain,.5,1.05,.5,X,.52,Z,{ry:-a,c:0x8d9296});box(M.plain,.62,.08,.62,X,1.08,Z,{ry:-a,c:0x4c5155});box(M.plain,.3,.12,.02,X+sin(a)*.26,.8,Z-cos(a)*.26,{ry:-a,c:0xd9652e});solidBox(X,Z,.6,.6,1.1,-a)}}

  /* --- вуличка: майстерня, гаражі, сусіди на сході --- */
  bld([[306,945],[452,945],[452,880],[306,880]],4.6,[['shop',4],['shop',2],['shop',4],['shop',2]],{rh:3.6,c:0x9cc4b8});
  for(let i=0;i<5;i++){const [x,z]=m2([330+i*24.5,938]);box(M.conc,1.2,1,1.4,x,5.7,z-.6,{c:0xd8d4c8});B.add(M.slate,new T.ConeGeometry(1.15,.8,4,1),at(x,6.55,z-.6,PI/4),0x9cc4b8);box(M.plain,.7,.6,.05,x,5.75,z+.12,{c:0x36444d})}
  bld([[462,932],[494,932],[494,896],[462,896]],3.4,[['gar',1],0x8a8f94,0x8a8f94,0x8a8f94],{rc:0x6a6e72});bld([[262,1030],[560,1027],[560,1011],[262,1014]],3,[0x9d9c95,0x9d9c95,['gar',12],0x9d9c95],{rc:0x4b7567});bld([[222,1052],[252,1052],[252,985],[222,985]],4,[0x7fb0a4,['gar',2],0x7fb0a4,0x8fbdb1],{rc:0x3f8279});
  bld([[570,745],[715,730],[715,645],[570,660]],11,[['fac',2],0xc4c8ca,['fac',2],['fac',1]]);bld([[560,940],[715,930],[715,780],[560,790]],13,[['fac',2],0xc4c8ca,['fac',2],['fac',2]]);
  {const P=[[602,350],[690,350],[690,530],[602,530]];flat(M.edge,P.slice().reverse(),0,4,0x3c8a58);for(const [a,b] of [[[602,440],[690,440]],[[606,354],[606,526]],[[686,354],[686,526]]])flat(M.line,strip(a,b,.7),0,4,0xf2f2ee);for(let i=0;i<2;i++)fence('fenB',P[3],P[0],2.6*(i+1)/2,3,{free:i>0});fence('fenB',P[0],P[1],1.3,3,{free:1})}
  flat(M.conc,[[-107,1080],[-34,1084],[-32,1054],[-105,1050]],3,4,0x6b5a50);bld([[-107,1080],[-34,1084],[-32,1054],[-105,1050]],3,[['red',2],0xb9a48c,0xb9a48c,0xb9a48c],{rh:1.5,c:0x8a7466});

  /* --- захід: білий корпус, червоний дах, Виставкова 7, 7А --- */
  {const F=a=>a.map(p=>f(...p)),W1={rh:2.6,c:0x8f9094};
    bld(F([[155,13],[420,-6],[420,-44],[155,-25]]),11,[['whi',6],['whi',1],['whi',6],['whi',1]],W1);bld(F([[158,80],[420,45],[420,8],[156,28]]),11,[['whi',6],['whi',1],['whi',6],['whi',1]],{rh:2.6,c:0x8f9094});bld(F([[332,10],[420,8],[420,-6],[332,-2]]),11,[null,['whi',1],null,['whi',1]],{rc:0x84868a,par:0});
    bld(F([[318,106],[388,118],[388,46],[317,56]]),12.5,[['whi',2],['whi',2],null,['whi',2]],{rh:2.8,c:0x85868a});bld(F([[390,122],[459,114],[458,90],[388,96]]),3.6,[['red',2],['red',1],['red',2],0xe5d2a4],{rh:2.9,roof:M.red,c:0xff8a80});
    {const a=f(360,-44),b=f(392,-46);bar(M.conc,[a[0],a[1]-5],[b[0],b[1]-5],.35,2.2,3.3,{c:0xcfd3d6});for(const p of [a,b]){const [x,z]=m2([p[0],p[1]-9]);box(M.plain,.3,3.2,.3,x,1.6,z,{c:0xdfe2e4})}}
    bld(F([[178,249],[345,238],[436,166],[60,196]]),5.6,[null,null,null,null],{ghost:1,rc:0xb7b4aa});
    // північне крило, західне, східне
    bld(F([[104,252],[384,236],[440,168],[62,197]]),5.6,[['vy',8],['vy',2],['vy',10],['vy',2]],{rh:1.7,c:0xe9e7df,ghost:1});{const a=f(84,224),b=f(412,201);solidSeg(a,b,13,6,false)}
    bld(F([[70,364],[178,360],[178,246],[62,250]]),5.6,[['vy',3],['vy',3],null,['vy',3]],{rc:0xcfccc1});bld(F([[345,338],[448,330],[440,168],[341,239]]),5.6,[['vy',3],['vy',5],null,['vy',3]],{rc:0xc6c3b8});
    wall(M.at,f(447.6,300),f(446.4,277),0,5.6,UV.vyg,{n:V3(1,0,0)});
    bld(F([[80,497],[396,458],[384,416],[76,452]]),7,[['k7',8],['k7',1],['k7',8],['k7',1]],{rh:2.2,c:0xb9bcc0});bld(F([[-12,152],[96,98],[70,48],[-12,64]]),9,[['k7',3],['k7',2],0xd3cec0,0xd3cec0],{rc:0xcac6ba});bld(F([[184,312],[206,312],[206,286],[184,286]]),2.6,[['gar',1],0xa9a69d,0xa9a69d,0xa9a69d],{rc:0x8f8d86});
    // техніка у дворі: видно крізь огорожу
    B=small;for(let i=0;i<24;i++){const [x,z]=m2(f(q(214,300),q(292,385))),a=q(0,6.28),c=pick([0xb23a2c,0x3b6fb0,0xcfcfca,0x5b6b4a,0xd98a2b,0x4b4f52]),t=i%3==0;const P=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v];if(t){let p=P(0,0);box(M.plain,2.4,.7,.8,p[0],1,p[1],{ry:a,c});p=P(-.7,0);box(M.plain,1.1,1.2,1.1,p[0],1.9,p[1],{ry:a,c:0x3c4a52});box(M.plain,1.3,.1,1.3,p[0],2.55,p[1],{ry:a,c});for(const [u,v,r] of [[-.8,.75,.7],[-.8,-.75,.7],[.9,.6,.42],[.9,-.6,.42]]){p=P(u,v);B.add(M.plain,new T.CylinderGeometry(r,r,.3,12),at(p[0],r,p[1],a,PI/2),0x1c1d1f)}}else{let p=P(0,0);box(M.plain,q(1.4,2.8),q(.3,.9),q(.7,1.3),p[0],.5,p[1],{ry:a,c});p=P(.4,.2);box(M.plain,q(.3,1.4),q(.3,.8),q(.2,.9),p[0],1,p[1],{ry:a+.4,c:0x585c5f})}}B=main;
    fence('fenD',[82,736],[69,680],1.9,2.2);fence('fenD',[69,680],[57,590],1.9,2.2);hedge([84,786],[182,786],.95,.9);hedge([57,589],[22,590],1,.9)}

  /* --- корпус №11: вхід із навісом, колони з квітниками, туї --- */
  {const H=8.6,y=1223,w=(a,b,h0,h1,k,n)=>pics(k,a,b,h0,h1,n),c0=0xbfdfd7;
    // головна стіна: дивиться на північ, тому ліворуч — схід
    w([346,y+1],[60,y+1],0,H,'k11',7);w([494,1216],[449,1217],0,H,'k11',1);
    flat(M.conc,[[58,1320],[496,1314],[494,1215.5],[60,1221]],H+.5,4,0x7c8084);w([494,1314],[494,1215.5],0,H,'k11',2);wall(M.conc,[60,1221],[60,1319],0,H+.5,0,{c:c0});wall(M.conc,[60,1319],[494,1314],0,H+.5,0,{c:c0});bar(M.plain,[498,1214],[58,1220],.9,2.4,H+.12,{c:0x4a3f3a});bar(M.plain,[496,1210],[496,1316],.9,1.3,H+.12,{c:0x4a3f3a});{const [x,z]=m2([277,1267.7]);solidBox(x,z,95.6,20.6,H,dirA([60,1221.5],[494,1216]),false)}
    // виступ праворуч від входу (якщо дивитися на двері) з табличкою «11»
    w([344,1207],[300,1208],0,H,'k11p',1);wall(M.conc,[300,1208],[300,1224],0,H,0,{c:c0});wall(M.conc,[345,1222],[345,1207],.8,4.9,0,{c:0xd9ead0});flat(M.conc,[[300,1224],[345,1223],[345,1207],[300,1208]],H,4,0x7c8084);solidSeg([300,1215],[345,1214],3.5,H,false);
    // двері й сходи
    w([410,1221],[345,1222],.75,4.9,'k11d',1);wall(M.conc,[410,1207],[410,1222],.75,4.9,0,{c:0xd9ead0});flat(M.conc,[[345,1223],[410,1222],[410,1206],[345,1207]],.75,2,0x77796f);
    for(let i=0;i<5;i++)bar(M.conc,[344-i*.4,1206-i*1.5],[410+i*.4,1205-i*1.5],.75-i*.15,.34,(.75-i*.15)/2,{c:i%2?0x74767c:0x83858b});
    for(const s of [347,408]){const [x,z]=m2([s,1203]);box(M.plain,.07,.07,2,x,1.5,z,{rx:-.33,c:0x5f3a22})}
    // навіс
    {const [x,z]=m2([377.5,1204]);box(M.conc,14.6,.14,8.2,x,4.82,z,{c:0x9aa1a5});const P=[[344,1185],[411,1184],[411,1222],[344,1223]];pics('sid',P[1],P[0],4.85,6.3,4);pics('sid',P[0],P[3],4.85,6.3,2);pics('sid',P[2],P[1],4.85,6.3,2);flat(M.conc,[P[3],P[2],P[1],P[0]],6.3,4,0xaeb3b5);wall(M.conc,[411,1215],[344,1216],6.2,H,0,{c:c0})}
    {const [x,z]=m2([407,1188]);B.add(M.plain,new T.CylinderGeometry(.13,.13,4.8,10),at(x,2.4,z),0x7b868d);solidRound(x,z,.16,4.8)}solidSeg([345,1204],[410,1203],3.2,1.2,false);
    // колони й ніші
    const X=[412,446];for(const a of X){const p=m2([a,1212]);box(M.conc,1.5,H,2.6,p[0],H/2,p[1],{c:0xcfeae4});box(M.conc,1.6,.9,2.7,p[0],.45,p[1],{c:0x58646a})}wall(M.conc,[446,1208.7],[412,1209],4.3,H,0,{c:0xbfdfd7});wall(M.conc,[450,1222],[410,1222.5],0,H,0,{c:0xa9c8c0});flat(M.conc,[[412,1208],[446,1207.7],[446,1222.5],[412,1223]],4.3,4,0xa9c4bd);
    for(let i=0;i<X.length-1;i++){const a=X[i]+3,b=X[i+1]-3;wall(M.at,[b,1220.5],[a,1221],1.2,4.35,UV.k11n);wall(M.at,[b,1211],[a,1211.3],0,.85,UV.k11s);bar(M.conc,[a,1213],[b,1212.7],.5,1.1,1.1,{c:0x7f8b93});for(let k=0;k<4;k++)spr('hos',mid([a+3,1213],[b-3,1213],k/3),1.3,.5,{y:1.3,cast:false})}solidSeg([410,1213],[449,1212.7],3,H,false);
    for(let i=0;i<5;i++)thuja([455+i*8.6,1208],q(4,5))}
  // мур, схил і туї навпроти входу
  {const a=[205,1083.1],b=[597.6,1075],E=[600.6,1256];bar(M.stone,a,b,.85,.6,.42,{s:2.4,c:0xe8d8c2});bar(M.plain,a,b,.1,.7,.9,{c:0x6f2f22});solidSeg(a,b,.8,1,false);bar(M.stone,b,E,.85,.6,.42,{s:2.4,c:0xe8d8c2,e:.5});bar(M.plain,b,E,.1,.7,.9,{c:0x6f2f22,e:.6});solidSeg(b,E,.8,1,false);const v=(x,y)=>V3(x*K,y>1040?CP.low[1]+.85:CP.low[1]+3.06,y*K);for(let x=206;x<600;x+=24.6){const X=min(600,x+24.6);B.add(M.grass,quad([v(x,wallY(x)-1),v(X,wallY(X)-1),v(X,1031),v(x,1031)],[x/27,0,X/27,0,X/27,1.7,x/27,1.7]),I4,0xcdb694,{cast:false,abs:true})}
    {const l0=CP.low[1]+.85,l1=CP.low[1]+3.06,w=(x,y,h)=>V3(x*K,h,y*K),o={cast:false,abs:true},uv=[0,0,1,0,1,1.7,0,1.7];for(let y=1074;y<1262;y+=23.5)B.add(M.grass,quad([w(599,y+23.5,l0),w(599,y,l0),w(645,y,l1),w(645,y+23.5,l1)],uv),I4,0xcdb694,o);for(let i=0;i<4;i++){const p=t=>w(599.5+sin(t*PI/8)*45.5,1074.5-cos(t*PI/8)*44,l1),c=w(599.5,1074.5,l0);B.add(M.grass,quad([c,p(i+1),p(i),c],uv,UP),I4,0xcdb694,o)}
      for(let i=0;i<12;i++)thuja([612,1084+i*15],q(4.6,6.2),.9);for(let i=0;i<9;i++)spr('bir',[633+q(-4,4),1078+i*21+q(-4,4)],q(6.5,8.5),q(10,13.5),{n:3})}
    for(let i=0;i<25;i++)thuja([221+i*15.2,1071-i*.3],q(4.6,6.2),.9);for(let i=0;i<17;i++)spr('bir',[226+i*22+q(-4,4),1049+q(-5,5)],q(6.5,8.5),q(10,13.5),{n:3})}
  for(const x of [300,430]){const P=[[x+8,1128],[x+62,1126],[x+70,1104],[x,1106]];flat(M.dirt,P,.06,6,0x8a7860);for(let i=0;i<4;i++){bar(M.conc,P[i],P[(i+1)%4],.26,.2,.12,{c:0xf6f6f2,e:.15,cast:false})}B=small;for(let i=0;i<34;i++)spr(i%6?'hos':'bus',[x+q(9,61),q(1107,1124)],q(1,1.5),i%6?q(.45,.7):q(.7,1.1),{cast:false});B=main;const [X,Z]=m2([x+35,1116]);solidBox(X,Z,15,4.8,.6,.02)}
  // на місці скороченого крила: альтанка й високий сірий паркан
  {flat(M.slab,[[492,1213],[597,1211],[601,1257],[492,1258]].reverse(),0,11.6);const a=[494,1254.5],b=[600,1253],n=9;pics('conF',a,b,0,2.9,n);bar(M.conc,a,b,.12,.34,2.95,{c:0x9b9fa1,e:.2});for(let i=0;i<=n;i++){const [x,z]=m2(mid(a,b,i/n));box(M.conc,.26,3.1,.3,x,1.55,z,{c:0x8d9193})}solidSeg(a,b,.5,3,false);
    const C=[549,1234],[X,Z]=m2(C),p=(u,v)=>[C[0]+u/K,C[1]+v/K];for(const u of [-2.6,2.6])for(const v of [-2.6,2.6]){box(M.plain,.16,2.5,.16,X+u,1.25,Z+v,{c:0x5a4a3a});solidRound(X+u,Z+v,.14,2.5)}B.add(M.slate,new T.ConeGeometry(4.5,1.4,4,1),at(X,3.18,Z,PI/4),0x7d8286);box(M.plain,5.5,.16,5.5,X,2.5,Z,{c:0x4a3d31});
    for(const [u0,v0,u1,v1] of [[-2.6,2.6,2.6,2.6],[2.6,-2.6,2.6,2.6],[-2.6,-2.6,-2.6,2.6]]){bar(M.plain,p(u0,v0),p(u1,v1),.1,.1,.95,{c:0x6b5138});bar(M.plain,p(u0,v0),p(u1,v1),.62,.05,.5,{c:0x7a5f43});solidSeg(p(u0,v0),p(u1,v1),.16,1,false)}
    box(M.plain,2.2,.08,.9,X,.76,Z+.9,{c:0x8a6a48});box(M.plain,1.6,.72,.12,X,.36,Z+.9,{c:0x4a3d31});box(M.plain,4.6,.07,.42,X,.46,Z+2.2,{c:0x8a6a48});solidBox(X,Z+.9,2.2,.9,.8,0,false)}
  // дорога вздовж корпусу: білий бордюр, туї, стовпи, машини в кінці
  for(let i=0;i<17;i++)box(M.conc,2.4,.28,.22,(-31+i*12)*K,.1,(1167-i*.42)*K,{c:0xf4f4f0,ry:q(-.02,.02),cast:false});for(let i=0;i<20;i++)thuja([-26+i*13.6,1216.5-i*.1],q(4.8,6.2),.95);for(let i=0;i<8;i++)thuja([180+i*15,1215],q(3.6,4.6),.8);
  B=small;for(let i=0;i<46;i++)spr('bus',[-28+i*4.4,1212.6+q(-.6,.6)],q(1,1.6),q(.5,.9),{cast:false,c:0xe4f6c0});B=main;
  for(const x of [-4,40,96,140])thuja([x,1152],q(3.4,4.6),.85);for(const x of [10,48,78,118,152])spr('bir',[x,1136+q(-4,4)],q(7,9),q(11,14),{n:3});hedge([170,1146],[-36,1154],1,.9);

  /* --- межі: живоплоти, паркани, блоки --- */
  hedge([70,35],[294,16]);hedge([384,8],[690,-15]);hedge([691,-12],[693,230]);hedge([693,230],[603,349]);hedge([524,574],[524,634]);fence('fenD',[301,862],[305,880],1.7,2.2);fence('fenD',[496,869],[528,869],1.9,2.2);hedge([530,872],[530,948]);hedge([530,948],[642,948]);hedge([168,578],[170,170],.9,.7);hedge([180,790],[172,956],1,.9);hedge([172,956],[168,990],1,.9);
  fence('fenB',[-240,148],[116,135],1.5,2.4);fence('fenB',[116,135],[146,122],1.5,2.4);fence('fenB',[146,122],[146,111],1.5,2.4);fence('fenB',[120,137],[121,155],1.2,2.4);fence('fenD',[121,155],[170,160],1.3,2.4);
  for(const [a,b] of [[[603,546],[603,573]],[[644,951],[644,1008]],[[70,37],[75,111]],[[691,-12],[691,60]],[[-38,1164],[-36,1213]]]){const L=len(a,b),n=max(1,Math.round(L/2.2));for(let i=0;i<n;i++){const [x,z]=m2(mid(a,b,(i+.5)/n));box(M.conc,L/n-.12,.95,.5,x,.47,z,{ry:dirA(a,b),c:pick([0xb4b0a6,0xa6a298,0xbdb9ae])})}solidSeg(a,b,.5,2,false)}

  /* --- машини --- */
  {const C=(p,a,o)=>{const [x,z]=m2(p);return [x,z,a,o]},G=[0xdcdcd6,0x35507a,0xb9bdc0,0x26292d,0x8c2f2a,0xb3a78c,0x5a6a7a],L=[];
    L.push(C([80,st(80,-14)],70,{c:G[4]}),C([88,st(88,2)],108,{c:G[1]}),C([82,st(82,17)],64,{c:G[0]}),C([680,st(680,-15)],72,{c:G[3]}),C([674,st(674,1)],110,{c:G[4]}),C([682,st(682,16)],70,{c:G[2]}),C([168,126],-8,{c:G[0]}),C([268,98],-5,{c:G[5]}));
    [[203,200,3],[202,234,2],[201,268,4],[199,302,6]].forEach(([x,y,c])=>L.push(C([x,y],92,{c:G[c]})));for(let i=0;i<11;i++)L.push(C([-226+i*32,164-i*2],87,{c:G[i*3%7]}));
    [[322,586,0],[346,586,2],[392,586,3],[416,586,4]].forEach(([x,y,c])=>L.push(C([x,y],90,{c:G[c]})));[[330,965,0],[390,965,3],[468,965,4],[560,964,6]].forEach(([x,y,c])=>L.push(C([x,y],90,{c:G[c]})));L.push(C([512,892],4,{c:G[0]}),C([516,922],88,{c:G[2]}));
    L.push(C([100,618],90,{c:G[3]}),C([118,617],90,{c:G[0]}),C([98,740],0,{c:G[4]}),C([158,744],2,{c:G[2]}),C([320,744],90,{c:G[0]}),C([352,742],90,{c:G[3]}),C([384,744],90,{c:G[4]}),C([-25,1180],8,{c:0x8d8790}),C([-19,1202],-4,{c:0x1f4a52}));const lv=new Map();for(const c of L){const h=Math.round(cpG(c[0]/K,c[1]/K)*20)/20;lv.has(h)?lv.get(h).push(c):lv.set(h,[c])}for(const [h,A] of lv){const g=new T.Group();g.position.y=h;W.add(g);townKit.cars(g,A,near)}}

  /* --- лавки, ліхтарі, прапори --- */
  const bench=(p,a)=>{const [x,z]=m2(p),c=0x9a5a34;B=small;for(let i=0;i<3;i++)box(M.plain,1.8,.05,.14,x+sin(a)*(i-1)*.17,.46,z+cos(a)*(i-1)*.17,{ry:a,c});for(let i=0;i<2;i++)box(M.plain,1.8,.13,.05,x-sin(a)*.3,.66+i*.2,z-cos(a)*.3,{ry:a,c});for(const u of [-.84,.84])box(M.plain,.07,.95,.5,x+cos(a)*u-sin(a)*.06,.44,z-sin(a)*u-cos(a)*.06,{ry:a,c:0x3a2c24});B=main;solidBox(x,z,1.8,.6,.85,a)},
    bin=p=>{const [x,z]=m2(p);B=small;box(M.plain,.34,.6,.34,x,.42,z,{c:0x4a2620});B=main};
  // лавки дивляться на доріжку: кут — куди повернена спинкою назад
  for(const [x,y,a] of [[301,372,1.2],[420,386,-1.5],[318,449,2.3],[404,448,-2.4],[311,256,1],[389,256,-1.05],[470,341,0],[262,341,0],[500,203,0],[290,206,0],[328,152,1.62],[520,366,PI],[560,222,PI]]){bench([x,y],a);if(q()<.6)bin([x+7*cos(a),y-7*sin(a)])}
  const globe=p=>{const [x,z]=m2(p),c=0x4f2a24;B.add(M.plain,new T.CylinderGeometry(.05,.08,4.2,7),at(x,2.1,z),c);B.add(M.plain,new T.CylinderGeometry(.13,.17,.9,7),at(x,.45,z),0x42211d);for(const s of [-1,1]){box(M.plain,.5,.05,.05,x+s*.25,4.25,z,{c,rz:s*.25});B.add(M.glow,new T.SphereGeometry(.22,10,8),at(x+s*.48,4.18,z),0xffffff,{cast:false})}solidRound(x,z,.16,4)};
  for(const p of [[296,378],[424,412],[314,336],[396,330],[284,228],[430,228],[331,146],[470,366],[374,484],[288,484],[530,224],[268,363],[560,366],[586,186],[300,-30],[382,-40]])globe(p);
  const pole=(p,s)=>{const [x,z]=m2(p);B.add(M.plain,new T.CylinderGeometry(.08,.13,9,7),at(x,4.5,z),0xd6d6d2);box(M.plain,.07,.07,2,x,9,z+s,{c:0xd6d6d2});box(M.plain,.24,.1,.6,x,8.95,z+s*1.9,{c:0xdfe2e0});solidRound(x,z,.16,8)};
  for(const x of [-300,-180,-60,20,250,520,640,780])pole([x,st(x,26)],-1);for(const x of [-240,-120,110,430,600])pole([x,st(x,-26)],1);for(const [x,y] of [[226,470],[222,700],[214,870],[60,1157],[128,1154]]){const [X,Z]=m2([x,y]);B.add(M.conc,new T.CylinderGeometry(.11,.16,8,7),at(X,4,Z),0xb4b0a8);solidRound(X,Z,.18,8)}
  const flagP=(p,k,h)=>{const [x,z]=m2(p);B.add(M.plain,new T.CylinderGeometry(.04,.06,h,6),at(x,h/2,z),0xe8e8e8);B.add(M.at,quad([V3(0,0,0),V3(1.9,-.12,.25),V3(1.9,1.05,.25),V3(0,1.2,0)],uvQ(UV[k])),at(x,h-1.25,z,-.1),0xffffff)};flagP([334,-36],'fUA',8);flagP([352,-38],'fEU',8);['fDE','fPL','fUA','fEU'].forEach((k,i)=>flagP([134+i*8,176],k,7));

  /* --- зелень --- */
  function thuja(p,h,w=1){const [x,z]=m2(p),up=p[1]<1082&&p[1]>1030&&p[0]>212||p[0]>600,y=0,r=h*.17*w,lg=new T.LatheGeometry([[.3,.02],[.95,.1],[1,.3],[.88,.52],[.62,.74],[.3,.9],[.02,1]].map(([a,b])=>new T.Vector2(a*r,b*h)),8),P=lg.attributes.position,C=[];for(let i=0;i<P.count;i++){const k=i%7?1+.16*sin(i*12.9+x*3)*(i<P.count-7?1:0):1;P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k);const t=P.getY(i)/h;C.push(...Array(3).fill(.42+.62*min(1,t*1.6)))}const u=lg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*h/1.4);lg.computeVertexNormals();lg.setAttribute('color',new T.Float32BufferAttribute(C,3));B.add(M.fol,lg,at(x,y,z,q(0,6)),pick([0xf2ffdc,0xe4f4cc,0xd8eac4]));spr('thu',p,r*2.5,h*1.04,{y,n:2,c:0xf4fbe8});if(!up)solidRound(x,z,r*.7,4)}
  const {treeG,farG}=villageKit,Lf=villageKit.leaf,trees=[[],[],[],[]],tree=(p,k,s,o={})=>{const [x,z]=m2(p),y=(o.y||0)+bank(p[0],p[1]);trees[k].push([x,z,new T.Matrix4().compose(V3(x,y-.05,z),new T.Quaternion().setFromEuler(new T.Euler(0,q(0,6.28),0)),V3(s,s*(o.h||q(.92,1.12)),s)),q(.86,1.08)]);if(!o.free)solidRound(x,z,.32,5);if(o.w)B.add(M.plain,new T.CylinderGeometry(.27*s,.33*s,1.25,8,1,true),at(x,.62,z),0xf4f2ec)};
  // дерева скверу: не на стежках, не на ворогах
  const dPath=(x,y)=>{let m=1e9;for(const [P,w] of CP.paths)for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],vx=P[i][0]-ax,vy=P[i][1]-ay,t=clamp(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy));m=min(m,hypot(x-ax-vx*t,y-ay-vy*t)-w/2)}return m},foes=LOCS.campus.squads.flatMap(s=>s.at),park=[];
  for(let n=0;n<2600&&park.length<112;n++){const x=q(238,682),y=q(108,536);if(x>596&&y>340||y>230&&x>690-(y-230)*.75-10||y<st(x,48))continue;if(dPath(x,y)<7||hypot(x-CP.ring[0],y-CP.ring[1])<72||abs(x-350)/50+abs(y-285)/88<1.12||hypot(x-416,y-300)<14)continue;if(foes.some(([a,b])=>hypot(a-x*K,b-y*K)<1.6)||LOCS.campus.sol.some(s=>s.rad&&s.rad<1&&hypot(s.x-x*K,s.z-y*K)<1.2)||park.some(p=>hypot(p[0]-x,p[1]-y)<(p[2]==9&&q()<.5?12:22)))continue;
    const r=q();let k=0;if(r<.17){spr('spr',[x,y],q(3.4,4.8),q(7,11),{n:3});solidRound(x*K,y*K,.35,5)}else if(r<.3){spr('lar',[x,y],q(3.6,4.6),q(6,8.5),{n:3});solidRound(x*K,y*K,.3,5)}else if(r<.42){spr('bir',[x,y],q(6,7.5),q(9,12),{n:3});solidRound(x*K,y*K,.3,5)}else if(r<.56){k=9;spr(q()<.55?'yel':'bus',[x,y],q(1.6,2.2),q(1.2,1.7),{n:3});solidRound(x*K,y*K,.5,1)}else tree([x,y],q()<.45?0:q()<.5?1:2,q(.48,.72));park.push([x,y,k])}
  // стрижені кущі й живоплоти вздовж доріжок
  for(const p of [[312,238],[384,240],[300,330],[404,334],[456,338],[250,340],[372,112],[306,118],[470,374],[420,456]])if(dPath(...p)>3){const [x,z]=m2(p);B.add(M.fol,new T.IcosahedronGeometry(.8,1),at(x,.55,z,0,0,0,V3(1,.85,1)),0xe6f2d4);solidRound(x,z,.7,1.1)}
  // вуличка, вулиця
  for(const y of [200,236,272,308,344,392,428,464,500,536])tree([180,y],q()<.5?0:2,q(.5,.66),{h:1});for(let y=662;y<860;y+=30)tree([228,y],q()<.5?0:1,q(.42,.55));for(let i=0;i<14;i++)tree([-236+i*26,st(-236+i*26,42)],q()<.5?0:2,q(.5,.6),{w:1,h:1,free:1});for(const [x,y] of [[300,606],[474,606]]){spr('spr',[x,y],4.4,9.5,{n:3});solidRound(x*K,y*K,.4,5)}tree([446,604],0,.6);
  for(const a of [[462,200],[478,232],[470,262],[404,150],[432,140],[362,346]])tree(f(...a),pick([0,1,2]),q(.5,.7),{free:1});for(let i=0;i<15;i++){const p=f(105+i*15.5,163-i*3.1);spr('lar',p,q(4.2,5),q(7,9),{n:2})}
  tree([-58,1170],3,1.25,{free:1});for(const [x,y] of [[512,1276],[540,1284],[570,1274],[598,1282]])tree([x,y],pick([0,1,2]),q(.7,.95),{free:1});
  // густа зелень довкола: не там, де будинки, дороги й місця для гри
  {const inP=(W,x,y)=>{let c=false;for(let i=0,j=W.length-1;i<W.length;j=i++){const [ax,ay]=W[i],[bx,by]=W[j];if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c}return c},near0=(x,y,r)=>{const p={x:x*K,z:y*K};if(inP(CP_WALK,p.x,p.z))return true;const e={...p};campusKeep(e);return hypot(e.x-p.x,e.z-p.z)<r},G=[],bad=(x,y)=>abs(y-st(x))<44||x>186&&x<494&&y<-76||x>-260&&x<160&&y>120&&y<190||x>-330&&x<160&&y>190&&y<790&&!(x>-305&&x<-20&&y>336&&y<404&&0)||x>226&&x<530&&y>560&&y<1096||x>545&&y>340&&y<955||x>40&&x<604&&y>1200&&y<1330||x>590&&x<648&&y>1030&&y<1262||x<-20&&abs(y-(1198-(x+34)*.083))<24||x>-118&&x<-22&&y>1040&&y<1094;
    for(let n=0;n<9000&&G.length<400;n++){const x=q(-400,820),y=q(-400,1460);if(bad(x,y)||near0(x,y,2.2))continue;const far=!near0(x,y,45);if(far&&q()<.45||G.some(p=>hypot(p[0]-x,p[1]-y)<(far?36:22)))continue;G.push([x,y]);tree([x,y],q()<.4?0:q()<.55?1:q()<.8?2:3,q(.75,1.2),{free:1})}
    for(let y=795;y<1080;y+=17)tree([157-(y-795)*.02+q(-5,5),y],pick([0,1,2]),q(.6,.85),{free:1});for(let i=0;i<9;i++)tree([655+q(-3,14),1060+i*24],pick([0,2]),q(.7,.95),{free:1})}
  {const bm=even(vl({map:vTex.back,alphaTest:.4,side:T.DoubleSide}));let l=0;for(let i=0;i<64;i++){const p=k=>{const a=k/64*2*PI;return m2([215+cos(a)*720,530+sin(a)*1010])},[a,b]=p(i),[x,z]=p(i+1),s=hypot(x-a,z-b);const ga=cpG(a/K,b/K),gb=cpG(x/K,z/K);B.add(bm,quad([V3(a,ga-.5,b),V3(x,gb-.5,z),V3(x,gb+14,z),V3(a,ga+14,b)],[l/28,.42,(l+s)/28,.42,(l+s)/28,.98,l/28,.98],UP),I4,0xc8d4c0,{cast:false,abs:true});l+=s}}

  /* --- костри --- */
  const fires=LOCS.campus.fires.map(o=>{const g=new T.Group();g.position.set(o.x,campusH(o.x,o.z),o.z);base=g.position.y;W.add(g);for(let i=0;i<13;i++){const a=i/13*6.283;B.add(M.conc,new T.IcosahedronGeometry(q(.2,.28),0),at(o.x+cos(a)*1.02,.1,o.z+sin(a)*1.02,q(0,3),q(0,3)),pick([0xb0aa9e,0x959086,0xc4beb2]))}for(let i=0;i<7;i++){const a=i/7*6.283;B.add(M.plain,new T.CylinderGeometry(.075,.09,1.15,5),at(o.x+cos(a)*.34,.36,o.z+sin(a)*.34).multiply(at(0,0,0,-a)).multiply(at(0,0,0,0,0,.78)),pick([0x54402f,0x3f3026,0x6a523c]))}base=null;solidRound(o.x,o.z,1.05,.5);return fireLight(o,g)});
  main.build(W);for(const o of small.build(W)){o.geometry.computeBoundingSphere();near.push([o,o.geometry.boundingSphere,60])}
  // дерева: близькі справжні, далекі — «фото» хрест-навхрест
  const TN=trees.map((L,k)=>{const mk=(g,c)=>{const o=new T.InstancedMesh(g,Lf,max(1,L.length));o.frustumCulled=false;o.castShadow=c;o.receiveShadow=c;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max(1,L.length)*3),3);W.add(o);return o};return [mk(treeG(k),true),mk(farG(k),false)]}),cc=new T.Color();
  let clk=0,lx=1e9,lz=1e9,nt=0;const sort=()=>{const X=cam.position.x,Z=cam.position.z;trees.forEach((L,k)=>{let a=0,b=0;const [A,F]=TN[k];for(const t of L){const d=hypot(t[0]-X,t[1]-Z);if(d>240)continue;const o=d<26?A:F,i=d<26?a++:b++;o.setMatrixAt(i,t[2]);cc.setScalar(t[3]);o.setColorAt(i,cc)}A.count=a;F.count=b;A.visible=a>0;F.visible=b>0;for(const o of [A,F]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}});for(const [o,b,d] of near)o.visible=hypot(b.center.x-X,b.center.z-Z)-b.radius<d};
  campusTick=dt=>{clk+=dt;fireTick(fires,dt,clk,q);if(nt--<=0||hypot(cam.position.x-lx,cam.position.z-lz)>6){nt=12;lx=cam.position.x;lz=cam.position.z;sort()}};
  useLoc(back)}
