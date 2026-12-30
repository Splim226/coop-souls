// ДАВІД — танк (за фото): кучерявий чубчик, чорна футболка з тигром, чорні шорти, високі шкарпетки; меч і щит
{
function shape(d){
  let x=d.x*.78,y=d.y,z=d.z*.88;const f=smooth(.05,.5,d.z);
  x*=1+.1*exp(-(((y+.42)/.3)**2));z*=1+.04*exp(-(((y+.5)/.3)**2));y*=y<0?1.02:1;
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.05*exp(-((x/.6)**2))+.03*G2(.27,.2,.22,.07)-.06*G2(.26,.035,.14,.08)+.05*G2(.28,.015,.115,.055)
    +.05*G(0,.03,.08,.16)+.075*G(0,-.14,.09,.11)+.12*G(0,-.235,.1,.078)+.06*G2(.1,-.255,.05,.045)
    +.055*G2(.44,-.26,.2,.17)+.05*G(0,-.5,.24,.12)+.03*G(0,-.47,.16,.034)+.045*G(0,-.545,.13,.04)-.025*G(0,-.64,.15,.04)+.12*G(0,-.85,.24,.17));
  return [x,y,z]}
function paint(g){const {X,Y,blob,path}=faceKit(g);
  g.fillStyle='#efc3a6';g.fillRect(0,0,1024,1024);
  for(const s of [-1,1]){blob(s*.45,-.24,.27,.2,'#e08370','78');blob(s*.27,.06,.2,.12,'#ad6e58','40');blob(s*.66,-.5,.2,.4,'#c28467','50');blob(s*.29,-.42,.05,.12,'#c07c64','30')}
  blob(0,-.24,.14,.09,'#dc8370','50');blob(0,-.315,.15,.03,'#9c5b49','68');blob(0,-.655,.16,.04,'#b37459','50');blob(0,-.19,.035,.09,'#fff0e0','50');
  for(const s of [-1,1]){
    blob(s*.066,-.293,.042,.02,'#5e2e23','d0');
    const eye=[[s*.16,-.008],[s*.2,.05,s*.32,.06,s*.395,.012],[s*.35,-.036,s*.23,-.046,s*.16,-.008]];
    g.save();path(eye,1);g.clip();g.fillStyle='#ede4de';g.fillRect(0,0,1024,1024);const cx=X(s*.276),cy=Y(.012),q=g.createRadialGradient(cx,cy,3,cx,cy,26);q.addColorStop(0,'#121110');q.addColorStop(.42,'#121110');q.addColorStop(.5,'#6a5338');q.addColorStop(.8,'#80694a');q.addColorStop(1,'#3b2d20');g.fillStyle=q;g.beginPath();g.arc(cx,cy,26,0,7);g.fill();
    g.fillStyle='#3a211b70';g.fillRect(cx-90,Y(.066),180,16);g.fillStyle='#fffffff0';g.beginPath();g.arc(cx-7,cy-4,4,0,7);g.fill();g.restore();
    g.lineCap='round';g.fillStyle='#33201a';path([[s*.158,-.008],[s*.2,.052,s*.32,.062,s*.408,.014],[s*.32,.082,s*.2,.069,s*.158,-.008]],1);g.fill();
    g.strokeStyle='#9c624c80';g.lineWidth=4;path([[s*.18,.05],[s*.23,.096,s*.32,.104,s*.4,.06]]);g.stroke();g.strokeStyle='#9a604e70';g.lineWidth=3;path([[s*.385,.008],[s*.35,-.042,s*.23,-.052,s*.17,-.014]]);g.stroke();
    const br=[[s*.12,.17],[s*.19,.205,s*.29,.23,s*.35,.222],[s*.41,.21,s*.47,.16],[s*.4,.186,s*.34,.184],[s*.23,.17,s*.12,.135]];
    g.save();g.shadowColor='#4d382a';g.shadowBlur=9;g.fillStyle='#4d382a90';path(br,1);g.fill();path(br,1);g.clip();g.lineWidth=2.3;for(let i=0;i<150;i++){const t=rnd(),x=lerp(.12,.47,t),y=lerp(.12,.23,rnd());g.strokeStyle=['#3e2c20c0','#574030c0'][i%2];path([[s*x,y],[s*(x+.03),y+lerp(.026,-.012,t)]]);g.stroke()}g.restore()}
  // легка усмішка
  const up=[[-.2,-.488],[-.12,-.482,-.07,-.458,-.035,-.458],[-.015,-.457,0,-.466],[.015,-.457,.035,-.458],[.07,-.458,.12,-.482,.2,-.488],[.1,-.515,0,-.517],[-.1,-.515,-.2,-.488]],low=[[-.2,-.488],[-.1,-.515,0,-.517],[.1,-.515,.2,-.488],[.13,-.572,.07,-.594,0,-.594],[-.07,-.594,-.13,-.572,-.2,-.488]];
  g.save();g.shadowBlur=10;g.shadowColor='#d8917d';g.fillStyle='#d08c7c';path(up,1);g.fill();g.fillStyle='#dea394';path(low,1);g.fill();g.restore();blob(0,-.55,.08,.018,'#f6cabf','80');
  g.strokeStyle='#87443b';g.lineWidth=3.4;path([[-.205,-.484],[-.1,-.516,0,-.518],[.1,-.516,.205,-.484]]);g.stroke();for(const s of [-1,1])blob(s*.215,-.478,.03,.026,'#9a5747','80')}
const K={skin:0xe8b599,w:.78,shape,build(){const H=paintedHead(shape,paint),sk=mat(0xe3ab90,{roughness:.6});for(const s of [-1,1]){const e=mesh(new T.SphereGeometry(1,20,16),sk,s*.82,-.05,-.04,H);e.scale.set(.06,.19,.12);e.rotation.set(0,s*.35,-s*.1)}return H}};
const TR=[[-.2,.001,.001],[-.2,.285,.238],[-.16,.292,.248,.014],[-.06,.296,.258,.03],[.05,.29,.252,.034],[.16,.286,.236,.026],[.28,.29,.212,.012],[.39,.294,.19,.002],[.47,.276,.168,-.006],[.515,.21,.145,-.01],[.54,.14,.12,-.006],[.549,.112,.106,-.002]];
const tee=mat(0x17181c,{roughness:.93});
// принт: крадеться тигр, над ним літери дугою
const print=canvasTex(1024,512,g=>{g.clearRect(0,0,1024,512);g.textAlign='center';g.textBaseline='middle';g.font='900 150px Georgia,Times New Roman,serif';g.lineJoin='round';
  'DAVID'.split('').forEach((c,i)=>{const k=i-2,x=512+k*178,y=100+k*k*46;g.lineWidth=16;g.strokeStyle='#1d2b2c';g.strokeText(c,x,y);g.fillStyle='#a9d6cf';g.fillText(c,x,y);g.fillStyle='#e2f4f0';g.fillText(c,x-4,y-4)});
  const el=(x,y,a,b,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},O='#d9702c',D='#b9541b',B='#241712';
  g.lineCap='round';g.strokeStyle=O;g.lineWidth=24;g.beginPath();g.moveTo(250,300);g.bezierCurveTo(150,300,120,220,190,160);g.stroke();
  el(320,340,100,74,.15,O);el(470,318,180,72,.06,O);el(620,330,96,76,.2,O);el(300,420,34,62,.5,D);el(400,425,30,60,-.3,O);el(560,425,34,66,.35,D);el(690,420,32,72,-.55,O);el(270,470,46,18,.1,O);el(420,474,44,17,0,'#e38a3c');el(536,480,46,18,0,O);el(738,474,48,18,.1,'#e38a3c');
  el(480,372,150,24,.03,'#f1cfa0');g.strokeStyle=B;g.lineWidth=11;for(let i=0;i<15;i++){const x=258+i*27;g.beginPath();g.moveTo(x,268+4*sin(i));g.quadraticCurveTo(x+16,300,x+4+(i%3)*6,336);g.stroke()}g.lineWidth=9;for(let i=0;i<5;i++){g.beginPath();g.moveTo(160-10*sin(i),190+i*22);g.lineTo(188,196+i*22);g.stroke()}
  el(716,322,72,62,0,O);el(668,276,20,18,0,D);el(752,272,20,18,0,D);el(722,350,44,32,0,'#bfe0d8');el(702,316,12,9,.2,'#dff2c9');el(746,316,12,9,-.2,'#dff2c9');el(702,316,5,7,0,B);el(746,316,5,7,0,B);el(724,340,13,9,0,B);el(724,364,20,8,0,'#5e1f1a');g.lineWidth=7;for(const s of [-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(724+s*(48+i*5),300+i*18);g.lineTo(724+s*(70),296+i*18);g.stroke()}for(let i=-1;i<2;i++){g.beginPath();g.moveTo(724+i*14,270);g.lineTo(724+i*9,290);g.stroke()}});
// одна текстура на всю ногу: шорти з салатовою смужкою, шкіра, шкарпетка
const legTex=canvasTex(512,1024,(g,w,h)=>{const Y=v=>(1-v)*h;g.fillStyle='#e6b397';g.fillRect(0,0,w,h);g.fillStyle='#17191d';g.fillRect(0,Y(.458),w,h);g.fillStyle='#141518';g.fillRect(0,0,w,Y(.71));g.fillStyle='#ffffff10';for(let x=0;x<w;x+=6)g.fillRect(x,0,2,Y(.71));for(const u of [.25,.75]){g.fillStyle='#b7ee3a';g.fillRect(u*w-7,Y(.45),5,h);g.fillRect(u*w+3,Y(.45),5,h)}g.fillStyle='#0c0d10';g.fillRect(0,Y(.458),w,8);g.fillStyle='#00000055';g.fillRect(w*.5-1,Y(.45),3,h)});
addChar({
  id:'david', name:'Давід', role:'tank',
  hp:150, walk:3.4, run:5.2, scale:1,
  attack:{name:'Меч',about:'удар мечем по ворогах перед тобою',icon:'sword',style:'sword',item:'sword',dmg:13,cd:.65,reach:2.6,arc:.85},
  r:{name:'Щит',about:'тримай, щоб блокувати урон; бити в цей час не можна. Опущений щит поступово відновлюється, а пробитий треба чекати',icon:'shieldh',type:'block',hp:200,rest:10},
  q:{name:'Пітбайк',about:'сідає на пітбайк і мчить уперед, збиваючи ворогів на шляху; кермуй мишею або A/D, S — гальмо',icon:'bike',type:'bike',time:7,stun:1.5,speed:9,cd:18},
  e:{name:'Апгрейд',about:'віддаєш ворога, на якого дивишся: він зникає, а колесо дає сильні удари або урон тобі',icon:'wheel',type:'wheel',chance:.45,bonus:35,hits:4,lose:[10,20,20,30,30,40,50],range:3,cd:25},
  hands:{skin:K.skin,bare:true,arm:.85},
  body(){
    const h=human({k:K,hair:messyHair(K,{cap:0x33261d,colors:[0x4b392c,0x3c2d22,0x5b4636,0x33261d],front:[.1,.44],side:[-.02,.26],back:[-.3,.05],lift:1.5,curl:.16}),shortSleeve:true,torso:TR,
      fold:(t,a,y)=>.016*sin(a*5+y*24)*smooth(.25,-.15,y+0||0)+.008*sin(a*8-y*15),top:tee,trim:mat(0x101114),pants:mat(0x17191d,{roughness:.9}),legMat:new T.MeshStandardMaterial({map:legTex,roughness:.85}),
      pelvis:[[-.2,.001,.001],[-.19,.14,.125],[-.13,.235,.19],[-.05,.262,.215,.012],[.03,.26,.21,.02],[.05,.001,.001]],
      neck:[[.48,.11,.108,-.006],[.56,.096,.1,0],[.63,.09,.095,.004],[.7,.084,.09,.01],[.76,.072,.08,.012]],collar:[.546,.112,0],headY:.575,headS:.146,
      arm:[[.05,.001,.001],[.04,.045,.052],[.01,.078,.09],[-.08,.082,.09],[-.2,.07,.075],[-.285,.06,.063],[-.37,.062,.066],[-.47,.048,.051],[-.54,.038,.041],[-.552,.02,.02]],
      sleeveRings:[[.054,.001,.001],[.047,.051,.059],[.012,.087,.1],[-.08,.101,.112],[-.17,.11,.12],[-.24,.112,.122],[-.245,.106,.115],[-.24,.085,.094]],
      leg:[[.03,.001,.001],[.01,.12,.135],[-.1,.146,.16],[-.24,.144,.156],[-.38,.142,.154],[-.5,.142,.152],[-.503,.076,.086],[-.6,.08,.092,-.006],[-.68,.07,.079,-.004],[-.684,.074,.083,-.003],[-.78,.058,.066],[-.86,.05,.06],[-.866,.04,.05]],
      shX:.268,shY:.47,legX:.128,armOut:.26,shoe:0x34373c,sole:0xa9aeb3});
    {const g=new T.PlaneGeometry(1,1,26,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)*1.75,y=.27+p.getY(i)*.27;let lo=0,hi=1;for(let n=0;n<22;n++){const m=(lo+hi)/2;ringAt(TR,m)[0]<y?lo=m:hi=m}const q=surf(TR,lo,a);p.setXYZ(i,q[0]*1.012,q[1],q[2]+.006)}g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({map:print,transparent:true,alphaTest:.3,roughness:.8}),0,0,0,h.spine).castShadow=false}
    const sw=ITEMS.sword(1.02),dn=ITEMS.sword(1.02,'sword_down'),up=sw.children[0];sw.add(dn.children[0]);const down=sw.children[1],sh=ITEMS.shield(.66);sw.position.set(-.01,-.1,.01);sw.rotation.set(PI/2+.45,0,.12);h.J.aR.h.add(sw);h.J.aL.h.add(sh);
    h.show=p=>{const m=S.mode=='menu';up.visible=!m;down.visible=m;const b=p.act=='block',d=p.dance>0||p.act=='bike';sw.visible=!d&&!p.down;sh.visible=!d&&!p.down;sw.rotation.x=m?2.5:p.swx??2.02;if(b||p.act=='wheel'){sh.position.set(b?-.1:.02,-.14,-.02);sh.rotation.set(b?PI/2:1.95,0,0)}else{sh.position.set(.075,-.02,0);sh.rotation.set(0,PI/2,0)}};
    return h}
});
}
