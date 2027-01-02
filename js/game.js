/* ============ БІЙ ============
   Головний (S.host) рахує все важливе: здоров'я, влучання, ворога, лікування, підняття.
   Інші гравці рухають лише свого персонажа й надсилають наміри (Net.toHost), а результат отримують подіями (onEvent). */
const S={mode:'menu',host:true,yaw:0,pitch:.2,shake:0,time:0,kick:0,tilt:0,eye:1.62,noLock:false,scr:'main'};
const PLS=new Map();let P=null; // усі гравці; P — ти
const ES=[],ePool=[];let E=null; // ES — усі вороги; E — той, на кого ти зараз дивишся
const keys={},shots=[],hShots=[],fx=[];
const all=()=>[...PLS.values()],angD=(a,b)=>atan2(sin(a-b),cos(a-b)),FLT=(o,k)=>1-exp(-k*o);
const d2=(a,b)=>hypot(a.x-b.x,a.z-b.z);

/* --- плавний рух чужих персонажів між пакетами --- */
class Smooth{constructor(){this.a=[];this.off=null}
  push(ht,v){const a=this.a;if(a.length&&ht<=a[a.length-1][0])return;const o=performance.now()/1000-ht;this.off=this.off==null?o:o<this.off?o:lerp(this.off,o,.02);a.push([ht,v]);if(a.length>24)a.shift()}
  get(){const a=this.a;if(!a.length)return null;const t=performance.now()/1000-this.off-.11;if(t<=a[0][0])return a[0][1];for(let i=a.length-1;i>0;i--)if(a[i-1][0]<=t){const [t0,u]=a[i-1],[t1,w]=a[i],k=clamp((t-t0)/(t1-t0));return u.map((x,j)=>j==3?x+angD(w[j],x)*k:lerp(x,w[j],k))}return a[a.length-1][1]}
  clear(){this.a=[];this.off=null}}

/* --- вороги --- */
function setEnemies(n){n=clamp(Math.round(n)||1,1,110);while(ePool.length<n){const body=makeDummy(),i=ePool.length,e={i,body,pos:body.root.position,hp:0,max:100,ry:0,st:'chase',t:0,stun:0,hit:0,step:i*2,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth()};mkTag(e);e.tag.classList.add('foe');ePool.push(e)}
  ES.length=0;hideBoss();ePool.forEach((e,i)=>{if(i<n)ES.push(e);else hideEnemy(e)});E=ES[0]}
function hideEnemy(e){e.body.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=false;e.tag.style.display='none'}
const live=e=>e.hp>0,here=e=>e.hp>0&&!(e.gone>0), // here — живий і не забраний колесом апгрейду
  foeName=e=>e.boss?(e.dog?DOG.name:e.lady?LADY.names[e.ph?1:0]:e.kal?KAL.name:BOSS.name):CFG.enemy.name+(ES.length>1&&!inTown()?' '+(e.i+1):'');
// ворог, найближчий до напрямку погляду
function foeBy(f){let b=null,m=1e9;for(const e of ES)if(here(e)){const v=f(e);if(v<m){m=v;b=e}}return b}
function focusFoe(){if(P.act=='leap'&&P.tgt){E=P.tgt;return}
  E=foeBy(e=>(4*abs(angD(atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),S.yaw)))+.25*d2(e.pos,P.pos)-(e===E?.3:0))||E}

function addPL(id,name,chId){const ch=charById(chId),pl={id,name,ch,body:getBody(ch),buf:new Smooth()};pl.pos=pl.body.root.position;PLS.set(id,pl);pl.bub=makeBubble();pl.aura=makeSlow();pl.aura.material.opacity=.4;freshPL(pl);mkTag(pl);return pl}
// напівпрозора куля навколо того, хто під щитом
const bubGeo=new T.SphereGeometry(1,36,26);
function makeBubble(){const m=new T.Mesh(bubGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float f;uniform float k;void main(){gl_FragColor=vec4(1.,.74,.24,(.1+.75*pow(f,2.2))*k);}'}));m.scale.set(.74,1.12,.74);m.visible=false;scene.add(m);return m}
function freshPL(p){Object.assign(p,{sh:0,shT:0,hp:p.ch.hp,down:false,rev:0,ry:0,act:null,t:0,cd:0,q:0,e:0,rap:0,fist:0,dance:0,danceN:5,rolls:p.ch.q.count||0,hR:p.ch.q.count||0,to:null,hRk:0,ward:0,wN:0,mgT:0,spin:0,mgA:0,mgW:0,boost:0,haste:0,slur:0,hHs:0,beers:p.ch.e.type=='beer'?p.ch.e.count:0,hB:p.ch.e.type=='beer'?p.ch.e.count:0,n:0,hP:0,hF:0,tap:false,charge:-1,held:false,next:0,fired:false,landed:false,speed:0,step:0,inv:0,dir:0,sk:null,hA:0,hQ:0,hE:0,chg:0,fKey:false,cheer:false,lean:0,blk:0,gd:p.ch.r?.hp||0,gb:false,fl:null,saf:0,wet:0,fogT:0,stn:0,frz:0,dh:0,smo:0,smW:0,msT:0,dzI:0,pdT:0,pdW:0,spI:0,dg:0,dgA:0,dgW:0,hG:0,ivT:0});p.body.root.rotation.set(0,0,0);p.buf.clear()}
function dropPL(id){const p=PLS.get(id);if(!p)return;for(const f of [...flights])if(f.p===p)endFlight(f);p.fl=null;p.body.root.rotation.set(0,0,0);scene.remove(p.bub);scene.remove(p.aura);if(p.bk){scene.remove(p.bk.o);bikeSnd(p.bk,0,0)}if(p.wm)scene.remove(p.wm);freeBody(p.body);p.tag.remove();PLS.delete(id)}
function setChar(p,chId){if(p.ch.id===chId)return;const x=p.pos.clone(),r=p.ry;freeBody(p.body);p.ch=charById(chId);p.body=getBody(p.ch);p.pos=p.body.root.position;p.pos.copy(x);p.ry=r;p.hp=p.ch.hp}
function mkTag(p){const d=document.createElement('div');d.className='tag';d.append(document.createElement('b'),document.createElement('i'));$('tags3d').append(d);p.tag=d;return d}

/* --- ефекти --- */
const num=n=>String(Math.round(n*10)/10).replace('.',','),pr=new T.Vector3();
const toScreen=(p,y)=>{pr.set(p.x,p.y+y+cpRel(p.x,p.z),p.z).project(cam);return [(pr.x+1)/2*innerWidth,(1-pr.y)/2*innerHeight,pr.z<1]};
function floatNum(p,txt,color){const [x,y,v]=toScreen(p,1.9);if(!v)return;const d=document.createElement('div');d.className='num';d.textContent=txt;d.style.cssText=`left:${x+Math.random()*30-15}px;top:${max(70,y)}px;color:${color}`;$('hud').append(d);setTimeout(()=>d.remove(),950)}
const pGeo=new T.IcosahedronGeometry(.05,0);
function burst(p,y,color,n,sp,k){for(let i=0;i<n;i++){const o=new T.Mesh(pGeo,new T.MeshBasicMaterial({color}));o.position.set(p.x,p.y+y,p.z);const a=Math.random()*2*PI,u=Math.random();scene.add(o);fx.push({o,k,v:new T.Vector3(cos(a)*sp,sp*(.4+u),sin(a)*sp).multiplyScalar(.4+Math.random()*.6),t:0,d:.6})}}
function wave(p,color,r){const o=new T.Mesh(new T.RingGeometry(.86,1,56),new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false}));o.rotation.x=-PI/2;o.position.set(p.x,.04,p.z);scene.add(o);fx.push({o,ring:r,t:0,d:.5})}
function beat(time,v){const b=60/92/2;for(let i=0;i*b<time;i++){const t=i*b,s=i%8,n=[55,55,65.4,49][(i/8|0)%4];if(s==0||s==3||s==5)tone(125,42,.24,'sine',v,t);if(s==2||s==6)noise(.16,1900,.8*v,t);noise(.04,8000,.25*v,t);if(s%2==0)tone(n,n,.28,'triangle',.5*v,t)}}

const PUNCH={hit:.13,len:.34}; // удар кулаком: коли влучає і скільки триває
/* ============ ГОЛОВНИЙ: перевіряє наміри й рахує результат ============ */
const emit=ev=>{Net.broadcast(ev);onEvent(ev)}; // подія для всіх, разом із собою
const relay=(p,ev)=>{Net.broadcast(ev,p.id);onEvent(ev)}; // дія гравця: показати всім, крім нього самого
const alive=p=>!p.down&&p.hp>0,ground=p=>alive(p)&&!p.fl, // ground: живий і вже не в літаку
  round2=x=>Math.round(x*100)/100,vec=v=>v.toArray().map(x=>+x.toFixed(3));
function hurtEnemy(e,d,big,by){if(!here(e)||S.mode!='play'||S.duel?.e===e)return;if(e.boss)return hurtBoss(e,d,big,by);d=round2(d*(1+e.db));e.hp=max(0,round2(e.hp-d));if(e.home&&!e.aw&&prey(e).length)wake(e.g);if(big&&e.st=='windup'){e.st='rest';e.t=.4}emit({t:'hit',i:e.i,d,big:!!big,by});if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;foesDown()}}
const heals=[]; // відкладене лікування: булочка ще летить, танець ще не почався
const RPG={fire:.62,len:1.4};
const SLASH={hit:.2,len:.44},
  // чотири удари мечем від 1 лиця. Кожен ключ: кисть(3), лікоть(3), напрям леза(3), площина леза(3); x — право, y — вгору, -z — вперед
  SWR=[.21,-.2,-.38, .27,-.36,-.06, -.36,.74,-.57, .25,.1,.95],SWB=[.29,-.3,-.34, .33,-.44,0, .22,.86,-.45, .1,.1,.95],SWF=[.1,.16,.2,.25,.44],
  SW=[ // справа згори наліво вниз; навідліг зліва направо; згори донизу; знизу справа вгору
    [[.34,.05,-.3, .44,-.2,-.04, .35,.85,.35, -.4,.4,.8],[.26,.04,-.43, .38,-.2,-.1, .3,.75,-.55, -.6,.6,.5],[.05,-.08,-.5, .26,-.28,-.15, -.34,.52,-.78, -.35,.35,.85],[-.14,-.23,-.42, .16,-.38,-.15, -.85,.0,-.52, -.4,.4,.8],[-.19,-.3,-.35, .14,-.44,-.1, -.8,-.05,-.35, -.3,.4,.8]],
    [[-.17,-.12,-.34, .15,-.36,-.14, -.85,.35,.15, 0,.7,.7],[-.11,-.12,-.44, .17,-.34,-.15, -.85,.32,-.45, 0,.5,.8],[.07,-.14,-.49, .24,-.35,-.14, -.22,.5,-.84, 0,.4,.9],[.26,-.16,-.44, .32,-.38,-.09, .68,.42,-.6, 0,.5,.85],[.34,-.2,-.35, .37,-.4,-.04, .82,.5,-.2, .1,.4,.85]],
    [[.22,.08,-.33, .4,-.2,-.06, .12,.85,.5, .5,0,.85],[.17,.07,-.43, .35,-.24,-.1, .0,.95,-.3, .5,0,.85],[.08,-.06,-.51, .26,-.32,-.13, -.16,.62,-.77, .5,0,.85],[.05,-.2,-.46, .23,-.42,-.1, -.3,.02,-.95, .6,.2,.75],[.06,-.25,-.4, .24,-.45,-.08, -.42,.05,-.9, .5,.3,.8]],
    [[.31,-.22,-.34, .37,-.42,-.02, .8,-.05,-.4, .2,.4,.9],[.26,-.21,-.43, .35,-.41,-.07, .68,.05,-.65, .35,.4,.85],[.09,-.12,-.51, .27,-.35,-.14, -.02,.45,-.88, .3,.3,.9],[-.1,.0,-.43, .17,-.27,-.14, -.6,.62,-.45, .4,.4,.8],[-.15,.0,-.35, .16,-.26,-.1, -.6,.75,-.1, .4,.3,.85]]],
  // ті самі удари збоку: плече x, плече z, лікоть, нахил, поворот тулуба, кут меча
  SWT0=[-.45,-.2,-.85,0,0,2.02],SWTT=[.1,.2,.28,.44],
  SWT=[[[-2.6,-.7,-1,-.08,-.55,1.4],[-1.5,0,-.15,.2,.15,2.8],[-.7,.7,-.35,.3,.6,2.6],[-.6,.5,-.6,.18,.4,2.3]],[[-1.3,.9,-1.3,.05,.6,1.8],[-1.45,0,-.15,.15,0,2.9],[-1.35,-1.1,-.2,.08,-.6,2.7],[-1,-.8,-.6,.05,-.4,2.3]],
    [[-2.9,-.1,-1.1,-.18,-.1,1.2],[-1.6,.15,-.1,.25,.1,2.7],[-.6,.25,-.2,.42,.15,2.5],[-.55,.1,-.5,.25,.1,2.3]],[[-.1,-.7,-.5,.2,-.55,2.4],[-1.1,0,-.15,.1,.1,2.9],[-2.2,.7,-.5,-.1,.55,2.4],[-1.7,.5,-.8,-.05,.35,2.1]]],
  // плавна крива через ключі: від пози start через keys у моменти times
  swordKeys=(keys,start,t,times)=>{const T0=[0,...times],K=[start,...keys],n=K.length-1;t=clamp(t,0,T0[n]);let i=0;while(i<n-1&&t>T0[i+1])i++;const h=T0[i+1]-T0[i],u=(t-T0[i])/h,m=(j,c)=>j<=0||j>=n?0:(K[j+1][c]-K[j-1][c])/(T0[j+1]-T0[j-1])*h,a=u*u*u,b=u*u;
    return start.map((_,c)=>(2*a-3*b+1)*K[i][c]+(a-2*b+u)*m(i,c)+(3*b-2*a)*K[i+1][c]+(a-b)*m(i+1,c))},WHEEL={spin:2.2},spins=[]; // колеса, що ще крутяться
const LICK={on:.95,len:1.05},DRINK={on:1.3,len:1.55},ROLL={rel:.36,len:.62,speed:12},CAST={rel:.3,len:.6};
function spinTick(dt){for(let i=spins.length;i--;){const w=spins[i];if((w.t-=dt)>0)continue;spins.splice(i,1);const p=PLS.get(w.id);if(!w.e.boss){w.e.hp=0;w.e.st='dead';w.e.t=w.e.stun=0} // ворог — ставка: колесо забирає його назавжди
    if(p&&alive(p)){if(w.win)emit({t:'spun',id:p.id,win:true,n:p.ch.e.hits});else{const h=max(1,round2(p.hp-w.dmg)),d=round2(p.hp-h);p.hp=h;emit({t:'spun',id:p.id,win:false,d,hp:h})}}
    foesDown()}} // колесо не вбиває: лишає щонайменше 1 HP
function healTick(dt){for(const p of all())if(p.dance>0&&alive(p)){p.hp=min(p.ch.hp,round2(p.hp+p.ch.hp/p.danceN*dt*1.003))}
  for(let i=heals.length;i--;){const h=heals[i];if((h.t-=dt)>0)continue;heals.splice(i,1);const p=PLS.get(h.id);if(!p||!alive(p))continue;
    if(h.v){const v=round2(min(h.v,p.ch.hp-p.hp));p.hp=round2(p.hp+v);emit({t:'heal',id:p.id,v,hp:p.hp})}else emit({t:'dance',id:p.id,time:h.dance})}}
const low=e=>!(e.pos.y>1.7); // хто високо в повітрі, того зблизька не дістати
function stunEnemy(e,s){if(e.boss)return stunBoss(e,s);if(e.hp>0){e.stun=max(e.stun,s);e.st='chase'}}
// аура Дудані: найсильніша броня серед аур, у яких стоїть гравець
const armorOf=p=>{let a=0;for(const q of all())if(q.ward>0&&!q.down&&d2(q.pos,p.pos)<=q.ch.e.radius)a=max(a,q.ch.e.armor);return a};
function wardTick(dt){for(const p of all())if(p.ward>0&&alive(p)){const s=p.ch.e;if((p.wN-=dt)>0)continue;p.wN+=1;for(const q of all())if(alive(q)&&q.hp<q.ch.hp&&d2(q.pos,p.pos)<=s.radius){const hp=min(q.ch.hp,round2(q.hp+s.heal)),v=round2(hp-q.hp);q.hp=hp;emit({t:'heal',id:q.id,hp,v,w:1})}}}
// перекат: перші миті атаки не чіпляють (рахує головний)
const dodging=p=>S.time<p.ivT;
function dodged(p){if(p.ivT!==p.ivD){p.ivD=p.ivT;emit({t:'dgd',id:p.id})}}
function hurtPL(p,d){if(!ground(p)||p.saf>0||S.mode!='play'||p.sk?.type=='leap')return;if(dodging(p)){dodged(p);return}if(p.act=='block'){const g=round2(max(0,p.gd-d));d=round2(max(0,d-p.gd));emit({t:g?'block':'gbreak',id:p.id,g});if(!d)return}const ar=armorOf(p);if(ar){d=max(0,d-ar);if(!d){emit({t:'block',id:p.id});return}}const s=min(p.shT>0?p.sh:0,d);if(s){p.sh=round2(p.sh-s);d=round2(d-s)}p.hp=max(0,p.hp-d);emit({t:'ph',id:p.id,d,s,sh:p.sh});if(p.hp<=0){p.down=true;p.rev=0;p.sk=null;emit({t:'down',id:p.id});teamDown()}}
// намір гравця: fire — постріл, q/e — скіл
function intent(p,m){
  if(S.mode!='play'||!ground(p)||(p.stn>0||p.frz>0)&&m.t!='r')return;const now=S.time,ch=p.ch;if(m.t=='rest'){if(!S.duel)hostRest(p);return}
  if(m.t=='aura'||m.t=='aend'){if(S.duel?.p!==p||!Number.isFinite(m.s))return;if(m.t=='aura')emit({t:'aura',id:p.id,s:clamp(m.s),k:m.k?1:0});else closeDuel(m.s>=DUEL.need-1e-6);return}
  if(S.duel)return; // під час аура батлу всі завмирають
  if(m.t=='mash'||m.t=='free'){kalFree(p,m);return}if(p.smo>.25&&['punch','fire','q','e','anim'].includes(m.t))return;
if(p.dance>0)return; // хто танцює, той не атакує
  if(m.t=='anim'){relay(p,{t:'anim',id:p.id,k:m.k=='throw2'||m.k=='punch'||m.k=='slash'?m.k:'throw',n:(m.n|0)&3,s:clamp(+m.s||0,0,.3)});return}
  if(p.sk?.type=='bike'&&p.sk.t<p.sk.s.time-.4)return; // за кермом інших дій немає
  if(m.t=='dodge'){if(!Number.isFinite(m.a)||now<p.hG-.3||p.sk?.type=='leap')return;p.hG=now+CFG.dodge.cd;p.ivT=now+CFG.dodge.safe+(p.id===P.id?0:.06);relay(p,{t:'dodge',id:p.id,a:m.a});return}
  if(m.t=='r'){if(ch.r&&!(m.on&&p.gb&&p.gd<ch.r.hp*.95))relay(p,{t:'guard',id:p.id,on:m.on?1:0});return}
  if(m.t=='punch'){ // кулак дістає всіх ворогів перед гравцем
    const sw=ch.attack.style=='sword',s=sw?ch.attack:ch.q,up=sw&&p.boost>0;if(!sw&&(s.type!='fists'||now>p.hF)||p.act=='block'||now<p.hP-.12||!Number.isFinite(m.ry))return;p.hP=now+(sw?s.cd:s.rate);let any=false;kalPunch(p,s.reach+(p.id===P.id?0:.5),s.arc,m.ry);
    for(const e of ES){const q=gap(e,p.pos),a=atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z);if(here(e)&&low(e)&&q<s.reach+(p.id===P.id?0:.5)&&(q<.6||abs(angD(a,m.ry))<s.arc)){any=true;hurtEnemy(e,s.dmg+(up?ch.e.bonus:0),!sw||up,p.id);const k=e.boss?0:sw?.12:.3;e.pos.x+=sin(a)*k;e.pos.z+=cos(a)*k}}
    if(any&&up)emit({t:'boost',id:p.id,n:p.boost-1});return}
  if(m.t=='fire'&&m.rpg){const s=ch.q;if(s.type!='rpg'||!(p.hRk>now))return;const o=new T.Vector3(...m.o),v=new T.Vector3(...m.v);if(![...m.o,...m.v].every(Number.isFinite)||v.lengthSq()<.01||hypot(o.x-p.pos.x,o.z-p.pos.z)>2.5)return;p.hRk=0;
    v.normalize().multiplyScalar(s.speed);hShots.push({p:o.clone(),v,big:true,boom:s,by:p.id,t:0});relay(p,{t:'shot',id:p.id,rpg:1,o:vec(o),v:vec(v)});return}
  if(m.t=='fire'){
    let big=!!m.big&&!!ch.charged;const gap=ch.attack.cd/(now<p.hHs?ch.q.mult:1),mini=ch.attack.style=='mini';if(now<p.hA-(mini?.3:min(.12,gap*.35)))return;p.hA=(mini?max(p.hA,now-.05):now)+gap; // мініган: кулі можуть прийти пачкою, але темп не вищий за дозволений
    if(big&&p.id!==P.id&&p.chg<ch.charged.charge-.4)big=false; // чи справді стільки заряджав
    p.chg=0;const c=big?ch.charged:ch.attack,o=new T.Vector3(...m.o),v=new T.Vector3(...m.v);if(![...m.o,...m.v].every(Number.isFinite)||v.lengthSq()<.01||hypot(o.x-p.pos.x,o.z-p.pos.z)>2.5)return;
    v.normalize().multiplyScalar(c.speed);hShots.push({p:o.clone(),v,big,dmg:c.dmg,by:p.id,t:0});relay(p,{t:'shot',id:p.id,big,o:vec(o),v:vec(v)});return}
  const k=m.t=='q'?'q':m.t=='e'?'e':null;if(!k)return;const s=ch[k],h=k=='q'?'hQ':'hE',e=ES[m.e]||ES[0];if(now<p[h]-.3)return;const ally=s.type=='rolls'||s.type=='dance',to=PLS.get(m.to);if(ally&&(!to||!alive(to)))return;if((s.type=='wheel'||s.type=='duel')&&!(here(e)&&!ladyShut(e)&&gap(e,p.pos)<s.range+1.2))return;p[h]=now+s.cd;
  if(s.type=='rolls'){if(p.hR<=0)p.hR=s.count;if(--p.hR>0)p[h]=now+ROLL.len;heals.push({id:to.id,v:s.heal,t:ROLL.rel+(to===p?.12:d2(p.pos,to.pos)/ROLL.speed)})}
  if(s.type=='lick')p.hHs=now+LICK.len+s.time+.3;
  if(s.type=='beer'){if(p.hB<=0)p.hB=s.count;if(--p.hB>0)p[h]=now+DRINK.on+s.time}
  if(s.type=='dance')heals.push({id:to.id,dance:s.time,t:CAST.rel});
  if(s.type=='fists')p.hF=now+s.time+.6;p.sk={type:s.type,s,e,t:0,done:false};
  relay(p,{t:'skill',id:p.id,k,e:e.i,to:m.to});
  if(s.type=='rpg')p.hRk=now+3;if(s.type=='ward')emit({t:'ward',id:p.id,time:s.time});if(s.type=='duel')startDuel(p,e);
  if(s.type=='wheel'){ // результат вирішує головний; f — де зупиниться стрілка (градуси, виграшна дуга — внизу)
    const win=Math.random()<s.chance,w=s.chance*180,f=win?180+(Math.random()*2-1)*(w-8):180+(Math.random()<.5?-1:1)*(w+8+Math.random()*(172-w));if(!e.boss){e.gone=1;e.st='rest';e.t=0;e.speed=0}spins.push({id:p.id,e,t:WHEEL.spin,win,dmg:win?0:s.lose[Math.random()*s.lose.length|0]});emit({t:'wheel',id:p.id,f:Math.round(f)})}
}
function skillTick(p,dt){const k=p.sk;if(!k)return;k.t+=dt;const s=k.s;
  if(k.type=='leap'){if(k.t>=.95&&!k.done){k.done=true;for(const e of ES){const q=gap(e,p.pos);if(here(e)&&!(e.pos.y>3)&&q<s.radius+(p.id===P.id?0:.6)){const a=q<.35?p.ry:atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z);stunEnemy(e,s.stun);hurtEnemy(e,s.dmg,true,p.id);if(!e.boss){e.pos.x+=sin(a)*1.15;e.pos.z+=cos(a)*1.15}}}}if(k.t>1.3)p.sk=null}
  else if(k.type=='bike'){ // збиває кожного, кого торкнувся на ходу; оглушеного вдруге не чіпає
    if(S.duel){k.t-=dt;return}if(k.t>=s.time+.15){p.sk=null;return}const x1=p.pos.x,z1=p.pos.z,x0=k.px??x1,z0=k.pz??z1,vx=x1-x0,vz=z1-z0,l2=vx*vx+vz*vz;k.px=x1;k.pz=z1;if(k.t<.3||p.speed<2.5&&l2<1||l2>300)return; // відстань рахуємо до всього відрізка шляху: при затримці мережі байк не перестрибне ворога
    for(const e of ES)if(here(e)&&low(e)&&e.stun<=0&&!(e.boss&&k.bb)){const u=l2>1e-6?clamp(((e.pos.x-x0)*vx+(e.pos.z-z0)*vz)/l2):1,q=hypot(e.pos.x-x0-vx*u,e.pos.z-z0-vz*u);if(q<(p.id===P.id?1.15:1.4)+(e.boss?e.dog?1.4:bossR(e):0)){if(e.boss)k.bb=1;const f=p.ry,sd=sin(f)*(e.pos.z-p.pos.z)-cos(f)*(e.pos.x-p.pos.x)>0?-1:1;stunEnemy(e,s.stun);e.kx=(sin(f)*.55+cos(f)*sd)*4.2;e.kz=(cos(f)*.55-sin(f)*sd)*4.2;emit({t:'bump',i:e.i,id:p.id})}}}
  else if(k.type=='shield'){if(k.t>=.5){for(const q of all())if(alive(q))emit({t:'shield',id:q.id,v:s.shield,time:s.time});p.sk=null}}
  else p.sk=null}
function hostTick(dt){
  if(S.mode!='play'){hShots.length=heals.length=spins.length=0;return}const du=S.duel;
  for(const p of all()){if(alive(p))skillTick(p,dt);if(p.charge>=0)p.chg=max(p.chg,p.charge);
    if(p.down&&!du){const help=all().some(q=>q!==p&&ground(q)&&q.fKey&&d2(q.pos,p.pos)<CFG.revive.dist);p.rev=help?p.rev+dt:max(0,p.rev-dt*2);if(p.rev>=CFG.revive.time){p.down=false;p.rev=0;p.hp=p.ch.hp*CFG.revive.hp;p.hx=round2(p.pos.x);p.hz=round2(p.pos.z);p.buf.clear();emit({t:'up',id:p.id,x:p.hx,z:p.hz,a:clearHeading(p.pos)})}}}
  for(let i=hShots.length;i--;){const s=hShots[i];s.t+=dt;const n=max(1,Math.ceil(s.v.length()*dt/.3));let hit=null;for(let j=0;j<n&&!hit;j++){s.p.addScaledVector(s.v,dt/n);hit=shotHit(s.p,s.big)||s.boom&&(s.p.y<.08||s.t>1.8)||shotOut(s.p)&&(s.boom||'wall')}
    if(s.boom){if(hit){hShots.splice(i,1);explode(s)}continue}
    if(hit=='wall'){hShots.splice(i,1);continue}if(hit)hurtEnemy(hit,s.dmg,s.big,s.by);if(hit||s.t>1.4||s.p.y<0)hShots.splice(i,1)}
  spinTick(dt);if(S.duel){duelHost(dt);return}waveHost(dt);healTick(dt);wardTick(dt);for(const e of ES)e.boss?bossBrain(e,dt):brain(e,dt);bossShots(dt);if(S.wipe>0&&(S.wipe-=dt)<=0){S.wipe=0;hostStart(true)}}
function explode(s){const q=s.p,r=s.boom.radius;kalPunch({pos:q,id:s.by},r,9,0);emit({t:'boom',x:round2(q.x),y:round2(max(.1,q.y)),z:round2(q.z),r});for(const e of ES){const d=e.dog||e.lady||e.kal?hypot(max(0,gap(e,q)),max(0,e.pos.y-q.y,q.y-e.pos.y-(e.dog?DOG.h:e.kal?KAL.h:LADY.h))):gap(e,q);if(here(e)&&d<r+.25){const a=d>.05?atan2(e.pos.x-q.x,e.pos.z-q.z):atan2(s.v.x,s.v.z);hurtEnemy(e,s.boom.dmg,true,s.by);if(S.duel?.e!==e&&!e.boss){e.pos.x+=sin(a)*.9;e.pos.z+=cos(a)*.9}}}}
const shotHit=(p,big)=>p.y<9&&p.y>.05?ES.find(e=>here(e)&&p.y<(e.dog?e.pos.y+DOG.h:e.lady?e.pos.y+LADY.h:e.kal?e.pos.y+KAL.h:e.boss?BOSS.h:1.95)&&p.y>e.pos.y-.3&&gap(e,p)<(big?.55:.45)*(e.boss?.6:1)):null;
// розум ворога: б'є найближчого, але вороги намагаються розібрати різних гравців
function brain(e,dt){
  if(e.hp<=0||S.mode!='play')return;if(e.gone>0)return;if(e.stun>0){e.stun=max(0,e.stun-dt);if(e.kx||e.kz){e.pos.x+=e.kx*dt;e.pos.z+=e.kz*dt;const f=exp(-7*dt);e.kx=abs(e.kx)<.05?0:e.kx*f;e.kz=abs(e.kz)<.05?0:e.kz*f;bound(e.pos,true)}e.t=0;e.speed=lerp(e.speed,0,FLT(dt,10));return}
  if(e.home&&!squadTick(e,dt))return;
  e.t+=dt*e.slow;e.think-=dt;let g=PLS.get(e.target);if(!g||!ground(g)||e.home&&safe(g.pos)||e.think<=0&&e.st=='chase'){e.think=1.5;const w=p=>d2(p.pos,e.pos)+2.5*ES.filter(o=>o!==e&&live(o)&&o.target===p.id).length;g=prey(e).sort((a,b)=>w(a)-w(b))[0];e.target=g?.id}
  if(!g){e.st='chase';e.speed=lerp(e.speed,0,FLT(dt,10));return}const C=CFG.enemy,d=d2(g.pos,e.pos);let want=0;const to=NAVS[S.map]&&d>C.range?squareNav(e,g.pos,dt):g.pos;e.ry+=angD(atan2(to.x-e.pos.x,to.z-e.pos.z),e.ry)*FLT(dt,8);
  if(e.st=='chase'){if(d>C.range)want=C.speed*(S.map=='square'&&d>12?WAVE.run:1);else if(!g.sk){e.st='windup';e.t=0;e.side*=-1}}
  else if(e.st=='windup'){if(e.t>C.windup){e.st='strike';e.t=0;e.done=false}}
  else if(e.st=='strike'){if(e.t>.09&&!e.done){e.done=true;for(const p of all())if(d2(p.pos,e.pos)<C.range+.35&&abs(angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry))<.9)hurtPL(p,C.dmg)}if(e.t>.28){e.st='rest';e.t=0}}
  else if(e.st=='rest'&&e.t>C.rest*(1+e.i%4*.22))e.st='chase';
  e.speed=lerp(e.speed,want,FLT(dt,10));stepEnemy(e,dt);
  for(const p of all())if(ground(p)&&!p.sk){const q=d2(e.pos,p.pos);if(q<.95){const a=q>.01?atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z):0,m=(.95-q)/2;e.pos.x+=sin(a)*m;e.pos.z+=cos(a)*m}}
  for(const o of ES)if(o!==e&&here(o)&&!o.boss){const q=d2(e.pos,o.pos);if(q<1.05){const a=q>.01?atan2(e.pos.x-o.pos.x,e.pos.z-o.pos.z):e.i*2,m=(1.05-q)/2;e.pos.x+=sin(a)*m;e.pos.z+=cos(a)*m}}
  keepOut(e);bound(e.pos,true)}

/* ============ ПОДІЇ: однаково для головного й гостей ============ */
function onEvent(m){const p=PLS.get(m.id);switch(m.t){
  case 'start':beginMatch(m);break;
  case 'over':finish(m.win);break;
  case 'wipe':ui.fade('Команда загинула',3.4);tone(130,48,1.6,'sine',.6);break;
  case 'bdrop':case 'bland':case 'bwake':case 'bshot':case 'bpop':case 'barm':case 'bbar':case 'wet':case 'bdead':case 'drise':case 'droar':case 'djump':case 'dland':case 'dbump':case 'daze':case 'ddown':case 'dno':case 'dback':case 'dgrow':case 'dspew':case 'dpoo':case 'dpop':case 'dwet':case 'dbark':case 'lin':case 'lshot':case 'lpop':case 'lbig':case 'lspark':case 'lmark':case 'lflash':case 'llane':case 'lring':case 'lrise':case 'lborn':case 'lfall':case 'kdrop':case 'khi':case 'kwake':case 'kback':case 'knote':case 'kpop':case 'ksad':case 'klect':case 'kstop':case 'kbomb':case 'kbfall':case 'keyes':case 'kflash':case 'kfup':case 'kfake':case 'kcopy':case 'kfend':case 'kdish':case 'klink':case 'kcut':case 'kring':case 'ksit':case 'kturn':case 'ksmo':case 'kfree':bossEvent(m);break;
  case 'say':if(p===P)ui.toast(m.x);break;
  case 'lit':S.lit[m.k]=true;S.fire=m.k;keepSave();{const f=FIRES[m.k];burst({x:f.x,y:0,z:f.z},.4,0xff9a2e,30,4,1.2);wave({x:f.x,z:f.z},0xffb347,5);noise(.7,600,1);tone(220,440,.6,'triangle',.4);ui.toast((p&&p!==P?p.name+' запалює костьор':'Костьор запалено')+'. Гру збережено')}break;
  case 'rest':doRest(m);break;
  case 'wave':case 'wbreak':waveEvent(m);break;
  case 'anim':if(p&&p!==P&&!p.down){beginAct(p,m.k,m.s);p.n=m.n||0}break;
  case 'shot':if(p&&p!==P&&p.ch.attack.style=='mini'&&!m.rpg)p.mgT=.16;if(p&&p!==P&&m.rpg)showRocket(p.ch,new T.Vector3(...m.o),new T.Vector3(...m.v));else if(p&&p!==P)showShot(p.ch,m.big,new T.Vector3(...m.o),new T.Vector3(...m.v));break;
  case 'dodge':if(p&&p!==P&&!p.down)playDodge(p,m.a);break;
  case 'dgd':if(p){const v=p===P?1:.35;tone(880,1320,.09,'triangle',.3*v);tone(1320,1760,.12,'triangle',.22*v,.07);if(p!==P)floatNum(p.pos,'ухил','#bfe3ff');else p.dgF=.6}break;
  case 'skill':if(p&&p!==P&&!p.down){p.tgt=ES[m.e]||E;p.to=PLS.get(m.to);playSkill(p,m.k)}break;
  case 'hit':{const e=ES[m.i]||E;if(e.boss&&m.b!=null)e.bar=m.b;if(e.boss&&(m.d>=2||m.a&&!m.b)){if(S.mode=='play')bossHit(e,m);break}if(m.d<2){if(S.mode=='play'){if(!e.mN)e.mS=S.time;e.mN=(e.mN||0)+m.d;burst(e.pos,e.boss?1.9:1.15,e.bar>0?0xf1f3f2:0xffe2a0,2,e.boss?4:2.6,.6);noise(.03,900,.25)}break}e.hit=.22;if(S.mode=='play'){floatNum(e.pos,'−'+num(m.d),m.big?'#ffb347':'#fff6ea');burst(e.pos,1.2,m.big?0xff8f1f:0xfff6ea,m.big?20:10,m.big?5:3.2);tone(m.big?240:420,90,.14,'square',.35);noise(.1,900,.9);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}}break;
  case 'ph':if(p){p.inv=.35;noise(.12,500,p===P?1:.35);p.sh=m.sh??0;if(m.s){tone(900,500,.12,'sine',p===P?.4:.15);if(!m.d)p.inv=.12;if(p!==P)floatNum(p.pos,'−'+num(m.s),'#ffcf5a')}if(p===P)S.shake=m.d?.25:.1;if(m.d){if(p===P)tone(160,60,.15,'square',.3);else floatNum(p.pos,'−'+num(m.d),'#ff7a62')}}break;
  case 'shield':if(p){p.sh=m.v;p.shT=m.time||Infinity;burst(p.pos,.5,0xffcf5a,8,2.4,.6);if(p===P)tone(300,620,.3,'triangle',.5)}break;
  case 'gbreak':if(p){p.gd=0;p.gb=true;if(p.act=='block')p.act=null;const a=p===P?S.yaw:p.ry;burst({x:p.pos.x+sin(a)*.6,z:p.pos.z+cos(a)*.6},1.1,0xc3cad3,26,5,1);burst(p.pos,1.2,0xff7a3c,10,4,.6);tone(900,90,.4,'square',p===P?.45:.2);noise(.35,2400,p===P?1.4:.5);if(p===P){S.shake=max(S.shake,.4);ui.toast('Щит пробито')}}break;
  case 'block':if(p){if(m.g!=null)p.gd=m.g;p.blk=.18;const a=p===P?S.yaw:p.ry,q={x:p.pos.x+sin(a)*.6,z:p.pos.z+cos(a)*.6};burst(q,1.1,0xffe2a0,10,3.4,.35);tone(1500,700,.16,'triangle',p===P?.6:.25);tone(420,260,.2,'square',p===P?.25:.1);noise(.07,3800,p===P?1:.4);if(p===P)S.shake=max(S.shake,.16)}break;
  case 'guard':if(p&&p!==P&&!p.down){if(m.on){p.gb=false;beginAct(p,'block');guardSnd(.4)}else if(p.act=='block')p.act=null}break;
  case 'bump':{const e=ES[m.i]||E;e.hit=.3;burst(e.pos,.8,0xffb347,14,4.6,.8);burst(e.pos,.1,0xcfc8bb,8,2.6,1);tone(190,55,.2,'square',.5);noise(.16,520,1.3);if(p===P)S.shake=max(S.shake,.35)}break;
  case 'boom':{const i=shots.findIndex(s=>s.rk);if(i>=0){scene.remove(shots[i].o);shots.splice(i,1)}const q={x:m.x,y:0,z:m.z},far=P?d2(P.pos,q):9,v=clamp(1.5-far/14,.4,1.4);
    burst(q,m.y+.2,0xff8f1f,34,9,2.6);burst(q,m.y+.2,0xffe08a,16,6,2);burst(q,m.y+.3,0x4b4743,26,5,3.4);wave(q,0xffb347,m.r);const b=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0xffc46b,transparent:true,depthWrite:false}));b.position.set(m.x,m.y+.2,m.z);scene.add(b);fx.push({o:b,ring:m.r*.62,t:0,d:.32});
    tone(150,26,.8,'sine',1.5*v);noise(.8,240,2*v);noise(.35,1100,1.2*v);S.shake=max(S.shake,clamp(1-far/11)*.75)}break;
  case 'duel':beginDuel(m);break;
  case 'aura':if(S.duel?.p===p){S.duel.s=m.s;if(!m.k)S.duel.bad=.35}break;
  case 'duelEnd':finishDuel(m);break;
  case 'boost':if(p)p.boost=m.n;break;
  case 'wheel':if(p===P&&S.wh)S.wh.f=m.f;break;
  case 'spun':if(p){if(p.act=='wheel')p.act=null;const v=p===P?1:.35;if(m.win){p.boost=m.n;burst(p.pos,1,0xb7ee3a,16,3,.6);tone(520,780,.14,'triangle',.5*v);tone(780,1170,.25,'triangle',.5*v,.13);if(p!==P)floatNum(p.pos,'+'+p.ch.e.bonus+' урону','#c8f56a')}else{p.hp=m.hp;p.inv=.35;tone(260,70,.45,'sawtooth',.4*v);if(p!==P)floatNum(p.pos,'−'+num(m.d),'#ff7a62');else S.shake=.3}
    if(p===P&&S.wh){S.wh.end=m;S.wh.te=0}}break;
  case 'ward':if(p){p.ward=m.time;p.wN=.5;wave(p.pos,0x8fc4ff,p.ch.e.radius);burst(p.pos,1,0x8fe07a,18,3.4,.8)}break;
  case 'heal':if(p&&m.w){p.hp=m.hp;burst(p.pos,.9,0x8fe07a,4,1.8,.45);tone(620,900,.12,'triangle',p===P?.3:.1);if(p!==P)floatNum(p.pos,'+'+num(m.v),'#a6f08e');break}
  if(p){p.hp=m.hp;burst(p.pos,.9,0x8fe07a,9,2.2,.55);tone(520,880,.18,'triangle',p===P?.45:.2);if(p===P)ui.toast(`+${num(m.v)} здоров’я`);else floatNum(p.pos,'+'+num(m.v),'#a6f08e')}break;
  case 'dance':if(p){p.dance=p.danceN=m.time;if(p.act!='leap')p.act=null;if(p.sk?.type=='bike')p.sk=null;Object.assign(p,{charge:-1,held:false,tap:false,next:0});phonk(m.time,p===P?1:P&&d2(p.pos,P.pos)<9?.6:.35);if(p===P)S.pitch=.1}break;
  case 'down':if(p){if(p===P)S.wh=null;Object.assign(p,{ward:0,mgT:0,mgW:0,spin:0,dance:0,boost:0,haste:0,slur:0,down:true,hp:0,act:null,charge:-1,held:false,rap:0,fist:0,rev:0});p.pos.y=0;p.fKey=false;if(PLS.size>1)planeWarm();if(p===P){S.pitch=.45;V.item.visible=false}tone(220,60,.5,'triangle',.5)}break;
  case 'up':if(p){p.down=false;p.rev=0;p.act=null;p.hp=p.ch.hp*CFG.revive.hp;burst(p.pos,.3,0xffd23a,16,3);tone(330,660,.3,'triangle',.5);p.fKey=false;p.speed=0;p.buf.clear();p.fl=startFlight(p,m);p.ry=m.a;if(p===P){S.pitch=.3;S.yaw=m.a;S.eyeY=null}}break;
}}
function beginMatch(m){endDuel();clearFlights();const town=isLoc(m.map);setWorld(town?m.map:'arena');S.wipe=0;S.lit=(m.lit||[]).map(Boolean);S.fire=m.k??-1;S.bossDone=!!m.b;S.bossMet=!!m.f;S.wv=null;const A=m.a??PI/2;
  for(const s of shots)scene.remove(s.o);shots.length=hShots.length=heals.length=spins.length=0;clearRolls();
  for(const p of all()){freshPL(p);const q=m.sp[p.id]||[-7,0];p.pos.set(q[0],0,q[1]);p.ry=A;p.hx=p.hz=null}
  if(town)placeSquads(m.pn);else{setEnemies(m.n);const n=ES.length,row=min(n,6);for(const e of ES){Object.assign(e,{home:null,g:-1,aw:true,back:false,hp:m.max,max:m.max,ry:-PI/2,st:'chase',t:0,stun:0,hit:0,speed:0,db:0,kx:0,kz:0,gone:0,wasGone:false,vis:1,target:null,think:0});e.pos.set(5+(e.i%2)*1.2+(e.i/6|0)*2.4,0,(e.i%6-(row-1)/2)*2.3);e.buf.clear()}
  E=ES[(n-1)/2|0]}P.tgt=null;S.wh=null;
  Object.assign(S,{mode:'play',yaw:A,pitch:.04,shake:0,kick:0,tilt:0,eye:1.62,eyeY:null,overT:0});camKey='';castOff();document.body.classList.remove('boot');P.body.root.visible=true;useVM(P.ch);ui.show('play');if(town)ui.fade(LOCS[S.map].name,2.2);lock()}
setEnemies(CFG.enemy.count);
// здоров'я залежить від кількості гравців; хтось зайшов чи вийшов — головний перераховує, частка лишається та сама
function hpFor(c,n){return Math.round(c.hp*(1+c.perPlayer*(max(1,n)-1)))}
function scaleHP(n){for(const e of ES){const m=e.dog?dogHp(n):e.lady?ladyHp(n):e.kal?kalHp(n):e.boss?bossHp(n):hpFor(CFG.enemy,n),k=m/e.max;if(k===1)continue;if(e.hp>0)e.hp=max(1,round2(e.hp*k));if(e.dog)e.bar=round2((e.bar||0)*k);e.max=m}}
// again — відродження після загибелі всієї команди: та сама локація, останній костьор
function hostStart(again){const L=all(),sp={},map=again===true?S.map:pickedMap(),town=isLoc(map);S.round=(S.round||0)+1;if(town){startLoc(map,again===true?{k:S.fire,lit:S.lit,boss:S.bossDone,met:S.bossMet}:undefined);return}
  L.forEach((p,i)=>{sp[p.id]=[-7-(i%2)*1.1,L.length>1?(i-(L.length-1)/2)*1.35:0]});emit({t:'start',map:'arena',round:S.round,sp,n:CFG.enemy.count,max:hpFor(CFG.enemy,L.length)})}
function finish(win){if(S.mode!='play')return;endDuel();S.mode='over';S.overT=0;S.win=win;S.pitch=.2;for(const p of all()){p.charge=-1;p.held=false;p.cheer=win}tone(win?330:220,win?660:80,.5,'triangle',.5)}

/* ============ СВІЙ ПЕРСОНАЖ ============ */
const cv=$('c'),canAct=()=>S.mode=='play'&&!P.down&&!P.fl&&!S.duel&&!(P.fogT>0)&&!(P.stn>0||P.frz>0),locked=()=>document.pointerLockElement===cv;
const free=()=>!P.act||P.act=='throw'||P.act=='throw2';
const beginAct=(p,k,t=0)=>{p.act=k;p.t=t||0;p.fired=false;p.landed=false};
function pressA(){if(S.duel){judge();return}if(!canHit()||P.dance>0)return;P.held=true;if(!P.ch.charged){P.tap=true;return}if(free()&&P.cd<=0&&P.charge<0)P.charge=0}
// перекат: куди йдеш, туди й котишся; стоячи — назад від погляду. Перериває звичайну атаку й щит, а скіл дограє до кінця
function dodge(){if(canAct()&&!(P.dance>0))P.dgW=.3}
function dodgeTick(dt){if(!(P.dgW>0))return;P.dgW-=dt;if(!canAct()||P.dance>0||P.dg>0||!(!P.act||['throw','throw2','slash','punch','block'].includes(P.act)))return;
  P.dgW=0;if(P.act=='block')Net.toHost({t:'r',on:0});else if(P.act&&!P.fired)P.cd=min(P.cd,.1);const m=moveVec(),a=m.l>.12?m.a:S.yaw+PI;P.tap=false;P.dg=CFG.dodge.cd;playDodge(P,a);Net.toHost({t:'dodge',a:atan2(sin(a),cos(a))})}
function playDodge(p,a){const v=p===P?1:P&&d2(p.pos,P.pos)<14?.35:0;beginAct(p,'dodge');p.dgA=a;p.charge=-1;if(v){noise(.16,700,.55*v);noise(.22,300,.7*v,.16)}burst(p.pos,.08,0xcfc4ad,6,1.8,.9)}
function releaseA(){P.held=false;const c=P.charge;P.charge=-1;if(c<0||!canHit()||!free())return;const big=c>=P.ch.charged.charge,k=big?'throw2':'throw';beginAct(P,k,big?0:min(c,.2));P.cd=P.ch.attack.cd;Net.toHost({t:'anim',k,s:P.t})}
// кому допомагаємо: пораненому союзнику, на якого дивишся; інакше — найбільш пораненому; якщо всі союзники здорові — собі
const hurtP=p=>p.hp<p.ch.hp-.01;
function aimAlly(){const L=all().filter(p=>p!==P&&ground(p)),a=p=>abs(angD(atan2(p.pos.x-P.pos.x,p.pos.z-P.pos.z),S.yaw)),k=L.filter(p=>a(p)<.28).sort((x,y)=>a(x)-a(y))[0];if(k&&hurtP(k))return k;
  return L.filter(hurtP).sort((x,y)=>x.hp/x.ch.hp-y.hp/y.ch.hp||d2(x.pos,P.pos)-d2(y.pos,P.pos))[0]||(hurtP(P)?P:k||L[0]||P)}
const helper=ch=>ch.q.type=='rolls'||ch.e.type=='dance',relT=ch=>({throw:.17,plate:.42,gun:.02})[ch.attack.style]||.38,lenT=ch=>({throw:.5,plate:.68,gun:.24})[ch.attack.style]||.62;
const viewDir=()=>{const v=new T.Vector3(sin(S.yaw)*cos(S.pitch),-sin(S.pitch),cos(S.yaw)*cos(S.pitch));return S.map=='campus'?slopeDir(v):v};
// точка, на яку дивиться приціл: ворог, підлога або просто далечінь. Автонаводки немає: постріл летить точно туди
function sight(){const o=new T.Vector3(P.pos.x,S.eye,P.pos.z),d=viewDir();let t=30;if(d.y<-.001)t=min(t,o.y/-d.y);const a=d.x*d.x+d.z*d.z;
  if(a>1e-6)for(const e of ES)if(here(e)){const x=o.x-e.pos.x,z=o.z-e.pos.z,b=x*d.x+z*d.z,q=b*b-a*(x*x+z*z-(e.dog?1.7:e.boss?bossR(e)**2:.16));if(q<0)continue;const k=(-b-Math.sqrt(q))/a,y=o.y+d.y*k-(e.dog||e.lady||e.kal?e.pos.y:0);if(k>0&&k<t&&y>(e.dog?-.2:0)&&y<(e.dog?DOG.h:e.lady?LADY.h:e.kal?KAL.h:e.boss?BOSS.h:1.95))t=k}
  return o.addScaledVector(d,max(t,1))}
// мініган: поки кнопка затиснута, розкручується, а тоді сипле кулями
function miniTick(dt){const a=P.ch.attack;if(P.tap){P.tap=false;P.mgW=a.spin+.12}P.mgW=max(0,P.mgW-dt);const w=(P.held||P.mgW>0)&&!P.act&&!P.fKey,o=P.spin;P.spin=clamp(o+(w?dt/a.spin:-dt/.7));
  if(w&&!o)tone(90,420,a.spin,'sawtooth',.22);if(!w&&o>=1)tone(420,80,.6,'sawtooth',.16);if(!w||P.spin<1){P.mgA=0;return}
  P.mgA+=dt;while(P.mgA>=a.cd-1e-6){P.mgA-=a.cd;P.mgT=.09;fire(false);S.kick=max(S.kick,.05);S.shake=max(S.shake,.045)}}
function fire(big){
  const eye=new T.Vector3(P.pos.x,S.eye,P.pos.z),dir=viewDir(),w=new T.Vector3();
  if(big)w.copy(eye).addScaledVector(dir,.22).setY(S.eye-.09);else if(P.ch.attack.style=='gun')V.item.localToWorld(w.set(0,.05,-.2));else if(P.ch.attack.style=='mini')V.item.localToWorld(w.set(0,0,-.7));else V.item.getWorldPosition(w);
  const v=sight().sub(w).normalize();if(P.ch.attack.style=='mini')v.add(new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.03)).normalize();Net.toHost({t:'fire',big,o:vec(w),v:vec(v)});
  showShot(P.ch,big,w,v.multiplyScalar((big?P.ch.charged:P.ch.attack).speed));if(big)S.kick=1}
// ракета РПГ
function fireRpg(){const s=P.ch.q,w=V.rpg.localToWorld(s.shell?new T.Vector3(0,.075,-.34):new T.Vector3(0,0,-.5));
  const v=sight().sub(w).normalize();Net.toHost({t:'fire',rpg:1,o:vec(w),v:vec(v)});showRocket(P.ch,w,v.multiplyScalar(s.speed));S.kick=1;S.shake=max(S.shake,.35)}
function showRocket(ch,w,v){const sh=ch.q.shell,o=sh?ITEMS.shell():ITEMS.rocket();if(sh)o.scale.setScalar(1.25);o.position.copy(w);o.lookAt(w.clone().sub(v));scene.add(o);shots.push({o,v,big:true,rk:true,sh,t:0});const b=v.clone().normalize();if(sh){burst(w,0,0xffb347,8,3,.7);burst(w,0,0xd9d6cf,10,2,.8);tone(120,40,.35,'square',.6)}else burst(w.clone().addScaledVector(b,-1.1),0,0xd9d6cf,16,2.6,2.2);noise(.5,700,1.3);noise(.7,2200,.7);tone(260,60,.5,'sawtooth',.4)}
function showShot(ch,big,w,v){const c=big?ch.charged:ch.attack,o=ITEMS[c.item]();o.scale.setScalar(c.size);o.position.copy(w);scene.add(o);const mini=ch.attack.style=='mini',gun=!big&&(ch.attack.style=='gun'||mini);if(gun)o.lookAt(w.clone().add(v));shots.push({o,v,big,wet:big,flat:c.flat,pl:c.item=='plate',gun,t:0});if(mini){noise(.05,1500,.75);tone(210,60,.045,'square',.2);return}if(gun){burst(w,0,0xffd27a,3,1.6,.35);noise(.11,1900,1.3);noise(.2,500,.7);tone(330,70,.09,'square',.45);return}
  if(big){for(let i=0;i<14;i++){const d=new T.Mesh(pGeo,new T.MeshBasicMaterial({color:0xe9f1f4}));d.position.copy(w);d.scale.setScalar(.1);scene.add(d);fx.push({o:d,k:.12,v:v.clone().multiplyScalar(.12+Math.random()*.3).add(new T.Vector3((Math.random()-.5)*1.6,Math.random()*1.4,(Math.random()-.5)*1.6)),t:0,d:.45})}noise(.16,2600,1.3);tone(320,90,.12,'triangle',.5)}
  else if(ch.attack.style)noise(.15,1000,.8);
  else{noise(.05,3200,.9);tone(900,300,.06,'triangle',.35)}}
function useSkill(k){if(!canHit()||P.dance>0||P[k]>0)return;const s=P.ch[k],act=s.type!='rap'&&s.type!='fists'&&s.type!='duel';if(act&&P.act){P.next=k;return}P.next=0;
  let foe=E;if(s.type=='wheel'||s.type=='duel'){const an=e=>abs(angD(atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),S.yaw));foe=ES.filter(e=>here(e)&&!ladyShut(e)&&gap(e,P.pos)<=s.range&&an(e)<.35).sort((a,b)=>an(a)-an(b))[0];if(!foe){ui.toast('Підійди ближче й подивись на ворога');return}if(s.type=='wheel')S.wh={t:0}}
  if(s.type=='rolls'||s.type=='dance'){const a=P.to=aimAlly();if(!a){ui.toast('Немає живого союзника');return}if(s.type=='rolls'&&!hurtP(a)){ui.toast('Лікувати нікого: здоров’я повне');return}}
  P[k]=s.type=='rolls'&&P.rolls>1?0:s.type=='beer'&&P.beers!=1?DRINK.on+s.time:s.cd;if(act){P.charge=-1;V.item.visible=false}
  if(s.type=='leap'){P.from=P.pos.clone();const w=sight(),a=P.ry=S.yaw;let d=clamp(d2(w,P.pos),.5,s.range);if(inTown())d=max(0,d*min(1,rayHit(P.pos.x,P.pos.z,P.pos.x+sin(a)*(d+.5),P.pos.z+cos(a)*(d+.5),3.2,true)*(d+.5)/d)-.4);P.to=new T.Vector3(P.pos.x+sin(a)*d,0,P.pos.z+cos(a)*d)}
  P.tgt=foe;Net.toHost({t:k,e:foe.i,to:P.to?.id});playSkill(P,k)}
const guardSnd=v=>{tone(500,900,.12,'triangle',.4*v);noise(.08,2200,.7*v)};
function playSkill(p,k){const s=p.ch[k],me=p===P,v=me?1:.4;
  if(s.type=='rap'){p.rap=s.time;beat(s.time,v);return}
  if(s.type=='fists'){p.fist=s.time;p.n=0;if(me)p.cd=min(p.cd,.2);tone(90,190,.35,'sawtooth',.4*v);noise(.12,420,v);return}
  if(s.type=='duel')return;if(s.type=='ward'){for(const [f,g,d,a] of [[300,640,.4,.05],[640,600,.55,.43],[600,300,.5,.95]]){tone(f,g,d,'triangle',.55*v,a);tone(f*1.5,g*1.5,d,'sine',.12*v,a)}}if(s.type=='rpg'){tone(180,320,.2,'triangle',.3*v);noise(.06,2600,.6*v,.05);noise(.05,1900,.7*v,.38)}
  beginAct(p,s.type);p.actS=s;p.charge=-1;if(s.type=='rolls'){if(p.rolls<=0)p.rolls=s.count;p.rolls--;p.rq=s.cd;noise(.05,900,.4*v)}if(s.type=='beer'){if(p.beers<=0)p.beers=s.count;p.beers--;p.rq=s.cd;noise(.09,3400,.7*v,.12);for(let i=0;i<4;i++)tone(170+i*14,95,.12,'sine',.7*v,.5+i*.2)}if(s.type=='bike'){noise(.12,300,.9*v);noise(.35,900,.8*v,.12);if(me){P.speed=min(P.speed,3);S.pitch=lerp(S.pitch,.16,.7)}}if(s.type=='wheel'){tone(300,900,.3,'square',.15*v);if(me)for(let i=0;i<22;i++)tone(1300,1000,.03,'square',.16,WHEEL.spin*(1-(1-i/22)**.45))}if(s.type=='lick')for(let i=0;i<4;i++)noise(.13,700+i*120,.6*v,.2+i*.19);if(s.type=='dance'){tone(700,1100,.12,'square',.2*v);noise(.04,2600,.5*v,.28)}
  if(s.type=='leap')tone(140,420,.4,'triangle',.5*v);if(s.type=='shield')noise(.25,2400,.5*v)}
// --- булочки в польоті ---
const rollFx=[];function clearRolls(){for(const r of rollFx)scene.remove(r.o);rollFx.length=0}
function throwRoll(p){const to=p.to;noise(.12,900,p===P?.7:.3);if(!to||to===p)return;const o=ITEMS.roll();o.scale.setScalar(1.7);const a=new T.Vector3();if(p===P)V.roll.getWorldPosition(a);else p.body.J.aR.h.getWorldPosition(a);o.position.copy(a);scene.add(o);rollFx.push({o,a,to,t:0,d:max(.12,d2(p.pos,to.pos)/ROLL.speed)})}
function rollTick(dt){for(let i=rollFx.length;i--;){const r=rollFx[i],q=(r.t+=dt)/r.d;if(q>=1||!PLS.has(r.to.id)){scene.remove(r.o);rollFx.splice(i,1);continue}r.o.position.set(lerp(r.a.x,r.to.pos.x,q),lerp(r.a.y,1.15,q)+min(1.1,r.d*1.4)*4*q*(1-q)*.6,lerp(r.a.z,r.to.pos.z,q));r.o.rotation.y+=dt*7;r.o.rotation.x=.4*sin(r.t*9)}}
// --- фонк: ковбел, перевантажений бас, бочка (власна мелодія) ---
const BPM=130;
function phonk(time,v,bpm=BPM){bus=music;try{phonk0(time,v,bpm)}finally{bus=null}}
function phonk0(time,v,bpm){const st=60/bpm/4,mel=[0,,,0,,3,,-2,,0,,,7,,5,3],bass=[0,,,0,,,3,,,,-2,,-4,,-2,];
  for(let i=0;i*st<time-.05;i++){const t=i*st,s=i%16,n=mel[s],b=bass[s];
    if(n!=null)for(const m of [1,1.483])tone(523*2**(n/12)*m,523*2**(n/12)*m*.99,.15,'square',.12*v,t);
    if(b!=null){const f=49*2**(b/12);tone(f*1.6,f,.3,'sawtooth',.4*v,t);tone(f*1.3,f,.34,'sine',.8*v,t)}
    if(s%4==0)tone(150,40,.18,'sine',1.1*v,t);if(s%8==4)noise(.13,1700,1*v,t);if(s%2==0)noise(.03,8500,.3*v,t)}}
// --- нерозбірлива балачка ---
function mumble(time,v){for(let t=0;t<time;){const n=2+Math.random()*4|0;for(let i=0;i<n;i++){const f=95+Math.random()*60,d=.09+Math.random()*.12;tone(f,f*(.75+Math.random()*.5),d,'sawtooth',.28*v,t);tone(f*(3+Math.random()*3),f*3,d,'triangle',.12*v,t);t+=d*.95}t+=.12+Math.random()*.3}tone(330,620,.09,'square',.2*v,time*.45)}
const slurring=p=>p.slur>0&&!p.down;
function auraTick(){ // хто бурмоче, той сповільнює атаки ворогів навколо
  for(const e of ES)e.slow=1;for(const p of all()){const on=slurring(p)&&S.mode=='play',a=p.aura,r=on?p.ch.e.radius:1;a.visible=on;if(on){a.position.set(p.pos.x,.025,p.pos.z);a.scale.setScalar(r/.96);for(const e of ES)if(gap(e,p.pos)<r)e.slow=min(e.slow,p.ch.e.slow)}}}
const wardG=new T.CylinderGeometry(1,1,1,56,1,true);
function wardFx(){for(const e of ES)if(e.mN&&(S.time-e.mS>.28||S.time<e.mS)){if(S.mode=='play')floatNum(e.boss?bossAt(1.5):e.pos,'−'+num(e.mN),'#fff6ea');e.mN=0} // кулі мінігана зливаються в одне число
  for(const p of all()){const on=p.ward>0&&!p.down&&S.mode=='play';if(!on){if(p.wm)p.wm.visible=false;continue}
  if(!p.wm){const m=p.wm=new T.Group(),M=(o)=>new T.MeshBasicMaterial({color:0x8fc4ff,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}),r=new T.Mesh(new T.RingGeometry(.965,1,72),M(.9)),d=new T.Mesh(new T.CircleGeometry(1,56),M(.13)),c=new T.Mesh(wardG,M(.12));r.rotation.x=d.rotation.x=-PI/2;d.position.y=-.008;c.position.y=.25;c.scale.y=.5;m.add(r,d,c);scene.add(m)}
  const R=p.ch.e.radius*smooth(0,.35,p.ch.e.time-p.ward),k=min(1,p.ward*2);p.wm.visible=true;p.wm.position.set(p.pos.x,.034,p.pos.z);p.wm.scale.set(R,1,R);p.wm.children[0].material.opacity=(.65+.25*sin(S.time*6))*k;p.wm.children[1].material.opacity=.13*k;p.wm.children[2].material.opacity=(.1+.05*sin(S.time*6))*k}}
function moveVec(){let mx=0,mz=0;if(canAct()){mx=(keys.KeyD?1:0)-(keys.KeyA?1:0);mz=(keys.KeyW?1:0)-(keys.KeyS?1:0)}return {l:hypot(mx,mz),a:S.yaw+atan2(-mx,mz)}}
const LC=.22,LF=.72;
// хід дії (стрибок, ривок, кидок…): спільний для свого й чужих персонажів
function actTick(p,dt){const me=p===P,s=p.actS;p.t+=(S.duel&&p.act=='bike'?0:dt)*(p.act=='throw'?(p.haste>0?p.ch.q.mult:1)*(p.ch.attack.anim||1):1);if(S.duel)dt=0; // аура батл ставить на паузу перезарядку й ефекти
  if(p.ch.r&&p.act!='block'&&p.gd<p.ch.r.hp){p.gd=min(p.ch.r.hp,p.gd+p.ch.r.hp/p.ch.r.rest*dt);if(p.gd>=p.ch.r.hp-.01&&p.gb){p.gb=false;if(me)tone(520,1040,.16,'triangle',.4)}}
  p.saf=max(0,p.saf-dt);p.wet=max(0,p.wet-dt);p.stn=max(0,p.stn-dt);p.frz=max(0,p.frz-dt);p.haste=max(0,p.haste-dt);p.slur=max(0,p.slur-dt);if(p.ch.e.type=='beer'&&p.beers<=0&&(p.rq-=dt)<=0)p.beers=p.ch.e.count;p.cd-=dt;p.dg=max(0,p.dg-dt);p.dgF=max(0,(p.dgF||0)-dt);p.q=max(0,p.q-dt);p.e=max(0,p.e-dt);p.inv-=dt;p.rap=max(0,p.rap-dt);p.fist=max(0,p.fist-dt);p.ward=max(0,p.ward-dt);p.mgT=max(0,p.mgT-dt);if(!me)p.spin=lerp(p.spin,p.mgT>0?1:0,FLT(dt,p.mgT>0?14:3));if(p.dance>0){p.dance=max(0,p.dance-dt);if(me&&!p.dance)S.pitch=.04}if(p.ch.q.type=='rolls'&&p.rolls<=0&&(p.rq-=dt)<=0)p.rolls=p.ch.q.count;p.shT=max(0,p.shT-dt);if(p.shT<=0)p.sh=0;
  p.bub.visible=p.sh>0&&!p.down&&!(me&&S.mode=='play');if(p.bub.visible){p.bub.position.set(p.pos.x,p.pos.y+1,p.pos.z);p.bub.material.uniforms.k.value=min(1,p.shT*2)*(p.inv>0?1.5:1)}
  const t=p.t;
  if(p.act=='throw'||p.act=='throw2'){const big=p.act=='throw2',rel=big?.1:relT(p.ch);if(t>=rel&&!p.fired){p.fired=true;if(me)fire(big)}if(t>(big?.5:lenT(p.ch)))p.act=null}
  else if(p.act=='rolls'){if(t>=ROLL.rel&&!p.fired){p.fired=true;throwRoll(p)}if(t>ROLL.len)p.act=null}
  else if(p.act=='slash'){if(!p.fired&&t>=SLASH.hit){p.fired=true;if(me){Net.toHost({t:'punch',ry:S.yaw});p.hs=ES.some(e=>here(e)&&gap(e,p.pos)<p.ch.attack.reach&&abs(angD(atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z),S.yaw))<p.ch.attack.arc);if(p.hs)S.shake=max(S.shake,.1)}}if(t>SLASH.len)p.act=null}
  else if(p.act=='rpg'){if(t>=RPG.fire&&!p.fired){p.fired=true;if(me)fireRpg()}if(t>RPG.len)p.act=null}
  else if(p.act=='dodge'){if(t>=CFG.dodge.time)p.act=null}
  else if(p.act=='block'){} // щит тримається, поки затиснуто праву кнопку
  else if(p.act=='bike'){if(t>s.time){p.act=null;burst(p.pos,.3,0xcfc8bb,14,3,1.2)}}
  else if(p.act=='wheel'){if(t>WHEEL.spin+.6)p.act=null}
  else if(p.act=='lick'){if(t>=LICK.on&&!p.fired){p.fired=true;p.haste=s.time;tone(300,900,.25,'triangle',me?.5:.2);burst(p.pos,1.1,0x3f6df0,10,2.6,.5)}if(t>LICK.len)p.act=null}
  else if(p.act=='beer'){if(t>=DRINK.on&&!p.fired){p.fired=true;p.slur=s.time;mumble(s.time,me?1:P&&d2(p.pos,P.pos)<9?.6:.3);wave(p.pos,0xf0b429,s.radius)}if(t>DRINK.len)p.act=null}
  else if(p.act=='dance'||p.act=='ward'){if(t>(p.act=='ward'?1.15:CAST.len))p.act=null}
  else if(p.act=='leap'){
    if(me&&t>=LC&&t<LC+LF){const q=(t-LC)/LF;P.pos.lerpVectors(P.from,P.to,q);P.pos.y=8.8*q*(1-q)}
    if(t>=LC+LF&&!p.landed){p.landed=true;if(me){p.pos.y=0;S.shake=.6}else if(P&&d2(p.pos,P.pos)<6)S.shake=max(S.shake,.3);wave(p.pos,0xff8f1f,3.2);burst(p.pos,.1,0xe6c9a8,26,5);tone(110,28,.5,'sine',me?1.4:.8);noise(.35,260,me?1.4:.8)}
    if(t>LC+LF+.75)p.act=null}
  else if(p.act=='punch'){if(!p.fired&&t>=PUNCH.hit){p.fired=true;if(me){Net.toHost({t:'punch',ry:S.yaw});S.kick=.45;S.shake=max(S.shake,.08)}}if(t>PUNCH.len)p.act=null}
  else if(p.act=='shield'){if(t>=.5&&!p.landed){p.landed=true;wave(p.pos,0xffcf5a,5);noise(.05,1500,me?1:.4)}if(t>1.05)p.act=null}
}
function localTick(dt){
  if(P.fl){flyTick(P);P.speed=0;P.charge=-1;P.tap=P.held=false;actTick(P,dt);pose(P,dt);return}
  dodgeTick(dt);const ch=P.ch,C=ch.charged?.charge;if(P.charge>=0&&canAct()){const o=P.charge;P.charge+=dt;if(o<C&&P.charge>=C)tone(520,1040,.18,'triangle',.5)}
  if(ch.r&&canAct()){const g=S.rh&&!(P.smo>0)&&!P.gb&&!(P.dance>0)&&!P.fKey&&(!P.act||P.act=='slash'&&P.t>SLASH.hit+.05);
    if(g){beginAct(P,'block');guardSnd(1);Net.toHost({t:'r',on:1})}else if(P.act=='block'&&(!S.rh||P.fKey||P.next)){P.act=null;Net.toHost({t:'r',on:0})}}
  if(canHit()&&!(P.dance>0)){if(P.next&&!P.act)useSkill(P.next);if(P.fist>0){if((P.held||P.tap)&&P.cd<=0&&!P.act){P.tap=false;const n=P.n?0:1;beginAct(P,'punch');P.n=n;P.cd=ch.q.rate;noise(.1,700,.6);Net.toHost({t:'anim',k:'punch',n,s:0})}}else if(ch.attack.style=='sword'){if(P.act=='block'||P.act=='wheel'||P.act=='bike')P.tap=false;if((P.held||P.tap)&&P.cd<=0&&!P.act){P.tap=false;const n=P.combo=((P.combo??-1)+1)&3;beginAct(P,'slash');P.n=n;P.hs=false;P.cd=ch.attack.cd;noise(.2,[1400,1700,1100,1900][n],.65);Net.toHost({t:'anim',k:'slash',n,s:0})}}else if(ch.attack.style=='mini')miniTick(dt);else if(!ch.charged){if((P.held||P.tap)&&P.cd<=0&&!P.act){P.tap=false;beginAct(P,'throw');P.cd=ch.attack.cd/(P.haste>0?ch.q.mult:1);Net.toHost({t:'anim',k:'throw',s:0})}}else if(P.held&&P.charge<0&&P.cd<=0&&!P.act)P.charge=0} // натиснуте під час кидка виконається одразу після нього
  P.fKey=canAct()&&!(P.dance>0)&&P.act!='bike'&&P.act!='dodge'&&!!keys.KeyF;
  const m=moveVec(),fast=keys.ShiftLeft||keys.ShiftRight,mov=!P.act||P.act=='throw'||P.act=='throw2'||P.act=='shield'||P.act=='punch'||P.act=='rolls'||P.act=='dance'||P.act=='lick'||P.act=='beer'||P.act=='slash'||P.act=='block'||P.act=='wheel'||P.act=='rpg'||P.act=='ward';
  const sp=m.l>.12&&mov?min(1,m.l)*(P.dance>0?ch.walk*.7:fast?ch.run:ch.walk)*(P.charge>.2||P.fKey||P.act=='block'||P.act=='rpg'?.5:P.spin>.5?.62:1)*(P.wet>0?BOSS.juice.slow:1)*kalSlow():0;
  if(P.act=='bike'){ // газ відкрито завжди: кермо — погляд і A/D, назад — гальмо
    const go=canAct(),x=go?(keys.KeyD?1:0)-(keys.KeyA?1:0):0,br=go&&keys.KeyS;if(go)S.yaw-=x*2.1*dt;
    P.speed=lerp(P.speed,!go?0:P.actS.speed*(br?.35:1)*smooth(.1,.7,P.t),FLT(dt,br?4:5));P.dir=S.yaw}
  else if(P.act=='dodge'){const D=CFG.dodge;P.dir=P.dgA;P.speed=D.dist/D.time*1.6*(1-.75*clamp((P.t+dt/2)/D.time))} // різкий поштовх, далі сповільнення
  else{P.speed=lerp(P.speed,sp,FLT(dt,12));if(m.l>.12)P.dir=m.a}
  if(canAct()){if(P.act=='leap')S.yaw+=angD(P.ry,S.yaw)*FLT(dt,14);else P.ry=S.yaw}
  if(P.fogT>0)fogWalk(dt);
  actTick(P,dt);if(P.down)P.speed=0;
  if(P.act!='leap'){P.pos.x+=sin(P.dir)*P.speed*dt;P.pos.z+=cos(P.dir)*P.speed*dt;
    if(canAct()&&P.act!='bike'){for(const e of ES)if(here(e)&&e.pos.y<1.2&&e.st!='spin'&&(e.boss||P.act!='dodge')){const q=gap(e,P.pos),r=e.boss?.55:.95;if(q<r){const a=q>.01||e.boss?atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z):0,k=(r-q)*(e.boss?1:.5);P.pos.x-=sin(a)*k;P.pos.z-=cos(a)*k}}
      for(const o of all())if(o!==P&&!o.down&&!o.fl){const q=d2(o.pos,P.pos);if(q<.7&&q>.01){const k=(.7-q)*FLT(dt,14)/q;P.pos.x-=(o.pos.x-P.pos.x)*k;P.pos.z-=(o.pos.z-P.pos.z)*k}}}}
  if(S.mode!='menu'&&S.mode!='lobby'&&!(P.fogT>0))bound(P.pos);P.step+=P.act=='bike'||P.act=='dodge'?0:P.speed*dt*2.35;pose(P,dt)}
function remoteTick(p,dt){const vis=inTown()&&S.mode=='play'&&!p.fl?seen(p.pos):2;p.body.root.visible=vis>0;castBody(p.body,vis>1);if(S.mode=='play'&&!S.duel)lodAt(p.body,p.pos);else p.body.lv=0;if(p.fl){flyTick(p);p.speed=0;actTick(p,dt);pose(p,dt);return}const g=p.buf.get();if(g&&(S.mode=='play'||S.mode=='over')){const x=p.pos.x,z=p.pos.z;p.pos.set(g[0],p.act=='leap'?g[1]:0,g[2]);p.ry=g[3];const v=min(p.act=='bike'||p.act=='dodge'?12:8,hypot(p.pos.x-x,p.pos.z-z)/max(dt,.001));p.speed=lerp(p.speed,p.act=='leap'?0:v,FLT(dt,10))}else p.speed=0;
  if(p.charge>=0)p.charge+=dt;actTick(p,dt);p.step+=p.act=='bike'||p.act=='dodge'?0:p.speed*dt*2.35;pose(p,p.frz>0?0:dt)}

/* ============ ПОЗИ ============ */
const dgX=new T.Vector3();
function gait(h,o,amt,ph,extra){const s=sin(ph),c=cos(ph),b=o.belly?1:0,g=o.stride||1;return {lL:[-s*.62*amt*g,0,.07],lR:[s*.62*amt*g,0,-.07],kL:[.05+max(0,c)*.95*amt*g,0,0],kR:[.05+max(0,-c)*.95*amt*g,0,0],aL:[s*.55*amt+.04,0,h.rest.aL[2]+.03*sin(S.time*1.8)],aR:[-s*.55*amt+.04,0,h.rest.aR[2]-.03*sin(S.time*1.8)],eL:[-.3-.55*amt,0,0],eR:[-.3-.55*amt,0,0],sp:[.09*amt+.012*sin(S.time*1.8),s*.09*amt,b*c*.05*amt],by:[0,-.012-abs(c)*.045*amt*(1+b*.3)+.02*amt,0],hd:[-.05*amt,-s*.05*amt,0],bd:[0,0,0],...extra}}
function pose(p,dt){const ch=p.ch,h=p.body,t=p.t;let x={},k=16,amt=clamp(p.speed/4.2,0,1.15);
  if(p.rap>0){const b=S.time*2*PI*92/60;x={aL:[-1.02,0,-.02],eL:[-1.72,0,-.42],hd:[.1*sin(b)+.03,.14*sin(b/2),0],aR:[-.75+.3*sin(b),0,-.45-.18*sin(b/2)],eR:[-1.0+.4*sin(b+.6),0,0]}}
  if(p.charge>=.2){const q=min(1,p.charge/ch.charged.charge),sh=q>=1?.05*sin(S.time*45):0;Object.assign(x,{aR:[-1.0+sh,0,.2],eR:[-2.2,0,.35],hd:[-.12*q,0,0]})}
  if(p.act=='throw'||p.act=='throw2'){const big=p.act=='throw2',rel=big?.12:relT(ch)-.02,w=t<rel;k=30;if(ch.attack.style=='plate'){const c=t*26,L={aL:[-.42+.1*sin(c),0,-.3+.12*cos(c)],eL:[-1.4,0,0]};x=t<.28?{...L,aR:[-.4,0,.22],eR:[-1.3,0,0],hd:[.28,0,0]}:w?{aL:[-.2,0,-.05],eL:[-1.2,0,0],aR:[-1.05,0,.75],eR:[-1.25,0,0],sp:[.05,.5,0]}:{aL:[.1,0,.25],eL:[-.9,0,0],aR:[-1.5,0,-.3],eR:[-.05,0,0],sp:[.16,-.35,0]}}else{x.aR=w?[-2.5,0,-.55]:[-.75,0,.05];x.eR=[w?-1.5:-.08,0,0];x.sp=w?[-.12,big?0:-.55,0]:[big?.42:.25,big?0:.5,0]}}
  if(p.act=='leap'){amt=0;
    if(t<LC)x={lL:[-.8,0,.1],lR:[-.8,0,-.1],kL:[1.35,0,0],kR:[1.35,0,0],by:[0,-.24,0],sp:[.4,0,0],aL:[.9,0,.4],aR:[.9,0,-.4]};
    else if(t<LC+LF){const s=(t-LC)/LF;x={bd:[lerp(-.15,1.5,smooth(.15,.8,s)),0,0],aL:[-1.5,0,1.25],aR:[-1.5,0,-1.25],eL:[-.2,0,0],eR:[-.2,0,0],lL:[.25,0,.32],lR:[.25,0,-.32],kL:[.6,0,0],kR:[.6,0,0],hd:[-.7,0,0],by:[0,-.45*smooth(.6,1,s),0]}}
    else{const q=t-LC-LF;k=q<.3?30:11;if(q<.32)x={bd:[1.5,0,0],by:[0,-.56,0],aL:[-1.5,0,1.35],aR:[-1.5,0,-1.35],lL:[.05,0,.35],lR:[.05,0,-.35],hd:[-.6,0,0]}}}
  if((p.fist>0||p.act=='punch')&&p.act!='shield'){ // бійцівська стійка й удари по черзі
    Object.assign(x,{aL:[-1.0,0,.2],aR:[-1.0,0,-.2],eL:[-1.9,0,0],eR:[-1.9,0,0],sp:[.12,0,0]});
    if(p.act=='punch'){k=36;const hit=t>PUNCH.hit-.07&&t<PUNCH.hit+.1,R=p.n,s=R?1:-1;if(t<PUNCH.hit+.1){x[R?'aR':'aL']=hit?[-1.6,0,s*.22]:[.35,0,-s*.45];x[R?'eR':'eL']=hit?[-.08,0,0]:[-2.1,0,0];x.sp=[hit?.24:.05,s*(hit?.6:-.45),0]}}}
  if(p.act=='rolls'){k=24;const w=t<.17,r=t>=ROLL.rel-.05,self=p.to===p;x={aL:[-.4,0,.12],eL:[-1.18,0,0],...(w?{aR:[-.8,0,.4],eR:[-.75,0,0],hd:[.3,.2,0]}:self?{aR:[-1.3,0,.35],eR:[-2.0,0,0]}:r?{aR:[-1.5,0,.05],eR:[-.05,0,0],sp:[.15,.3,0]}:{aR:[-2.4,0,-.4],eR:[-1.4,0,0],sp:[-.08,-.35,0]})}}
  if(p.act=='dance'){k=24;x=t<CAST.rel?{aR:[-2.7,0,-.3],eR:[-.9,0,0],aL:[-.4,0,.5]}:{aR:[-1.55,0,.1],eR:[-.05,0,0],aL:[-.4,0,.5],eL:[-1.3,0,0],sp:[.1,.3,0]}}
  if(p.act=='shield')x={...x,...(t<.5?{aL:[-1.05,0,-.15],eL:[-1.15,0,0],aR:[-1.1,0,.25+.1*sin(t*30)],eR:[-1.2,0,0],hd:[.22,0,0]}:{aL:[-2.75,0,.12],eL:[-.2,0,0],aR:[-1.0,0,-.7],eR:[-.7,0,0],hd:[-.15,0,0]})};
  if(p.fKey&&!p.act&&S.mode=='play'&&all().some(q=>q.down&&d2(q.pos,p.pos)<CFG.revive.dist))x={bd:[.35,0,0],by:[0,-.42,0],lL:[-1.5,0,.12],kL:[1.7,0,0],lR:[-.1,0,-.1],kR:[1.6,0,0],aL:[-1.1,0,.05],aR:[-1.1,0,-.05],eL:[-.3+.15*sin(S.time*9),0,0],eR:[-.3-.15*sin(S.time*9),0,0]};
  if(p.cheer&&S.mode=='over'&&!p.down&&!p.act){const b=abs(sin(S.time*5+p.step));x={aL:[-2.7,0,.4],aR:[-2.7,0,-.4],eL:[-.3-.4*b,0,0],eR:[-.3-.4*b,0,0],by:[0,-.04+.05*b,0]}}
  if(p.act=='throw'&&p.haste>0)k=60;
  if(ch.attack.style=='mini'&&!(p.dance>0)){const m=S.mode=='menu'||S.mode=='lobby',f=p.mgT>0?.03*sin(S.time*85):0;k=16;
    x=p.act=='rpg'?{aR:p.fired?[-1.5-.7*exp(-(t-RPG.fire)*6),0,.12]:t>.25?[-1.5,0,.12]:[-.5,0,-.2],eR:[-.06,0,0],aL:[-.5,0,.35],eL:[-1.1,0,0],sp:[.05,.25,0]}
      :p.act=='ward'?{aR:[-.5,0,-.75],eR:[-1.0,0,0],aL:[-.5,0,.75],eL:[-1.0,0,0],hd:[-.85*smooth(0,.3,t)*smooth(1.15,.9,t),0,.1*sin(t*9)],sp:[-.16,0,0]}
      :m?{aR:[.61,.04,-.63],eR:[-2.23,0,.38],aL:[-.85,0,-.67],eL:[-.1,0,0],hd:[.03,.12,0]}:{aR:[.58+f,.04,-.43],eR:[-2.24,0,.52],aL:[-.89+f,0,-.68],eL:[-.1,0,0],sp:[.07+(p.mgT>0?-.05:0),-.12,0],hd:[-.05,.1,0]};
    if(p.speed<.5&&!m)Object.assign(x,{kL:[.2,0,0],lL:[-.22,0,.12],lR:[.1,0,-.14],by:[0,-.03,0]})}
  if(ch.attack.style=='gun'&&!(p.dance>0)&&S.mode!='menu'){const sh=p.act=='throw',r=sh?exp(-t*16):0;if(sh||S.mode=='play')x={aR:[-1.38-.18*r,0,.3],eR:[-.12-.25*r,0,0],aL:[-1.3-.12*r,0,-.62],eL:[-.42,0,-.1],sp:[.06-.05*r,.05,0],hd:[-.02,0,0]};k=sh?40:14;
    if(p.act=='rpg'){k=13;const f=p.fired?exp(-(t-RPG.fire)*7):0;x={aR:[-1.05,0,-.12],eR:[-1.45,0,0],aL:[-1.45,0,-.5],eL:[-.55,0,0],sp:[.12-.3*f,.12,0],hd:[-.04,0,.08],kL:[.3,0,0],lL:[-.32,0,.08],by:[0,-.06,0]}}}
  if(ch.attack.style=='sword'&&!(p.dance>0)&&S.mode!='menu'){ // меч напоготові, удари з двох боків, щит перед собою
    if(!p.act)Object.assign(x,{aR:[-.45,0,-.2],eR:[-.85,0,0]});
    if(p.act=='slash'){k=70;const q=swordKeys(SWT[p.n&3],SWT0,t,SWTT);x={aR:[q[0],0,q[1]],eR:[q[2],0,0],sp:[q[3],q[4],0],aL:[.25,0,.35],eL:[-.7,0,0],hd:[-q[3]*.5,-q[4]*.6,0]};p.swx=q[5];if(p.speed<.5){const u=smooth(.08,.2,t)*(1-smooth(.3,.44,t));Object.assign(x,{by:[0,-.05*u,0],kL:[.45*u,0,0],lL:[-.5*u,0,.05]})}}else p.swx=lerp(p.swx??2.02,2.02,FLT(dt,9))
    if(p.act=='block'){k=20;p.blk=max(0,(p.blk||0)-dt);x={aL:[-.95-.0,0,-.32],eL:[-.75,0,0],aR:[.1,0,-.35],eR:[-1.1,0,0],sp:[.14-(p.blk>0?.2:0),0,0],by:[0,-.07,0],kL:[.3,0,0],lL:[-.3,0,.1]}}
    if(p.act=='wheel'){k=18;x={aL:[-1.35,0,-.1+.1*sin(t*22)],eL:[-.6,0,0],aR:[-.2,0,-.35],eR:[-.7,0,0],hd:[.12,0,0]}}}
  if(p.act=='lick'){k=22;const o=smooth(0,.2,t)*smooth(1.05,.95,t),q=.09*sin(t*16);x={aR:[-.92*o,0,.5*o],eR:[-1.3*o-.2,0,0],aL:[-.92*o,0,-.5*o],eL:[-1.3*o-.2,0,0],hd:[.3+q,0,0]}}
  if(p.act=='beer'){k=16;const u=t>.22&&t<1.32;x=u?{aR:[-1.42,0,.5],eR:[-1.6,0,0],hd:[-.42,0,0],sp:[-.12,0,0],aL:[-.1,0,.35]}:{aR:[-.7,0,.1],eR:[-1.2,0,0]}}
  else if(slurring(p)&&!p.act&&!(p.dance>0)){const b=S.time;x={...x,sp:[.07*sin(b*1.7),.12*sin(b*1.1),.1*sin(b*1.4)],hd:[.1*sin(b*2.3),.2*sin(b*1.9),.16*sin(b*1.5)],aR:[-.8+.35*sin(b*2.6),0,-.35+.2*sin(b*1.8)],eR:[-1.0+.4*sin(b*3.1),0,0]}}
  if(p.act=='dodge'){amt=0;const u=t/CFG.dodge.time;k=26;x=u<.8?{lL:[-2.05,0,.12],lR:[-1.85,0,-.12],kL:[2.2,0,0],kR:[2.1,0,0],sp:[.85,0,0],hd:[.55,0,0],aL:[-1.35,0,-.25],aR:[-1.35,0,.25],eL:[-1.35,0,0],eR:[-1.35,0,0],by:[0,-.46,0]}:{lL:[-1.1,0,.1],lR:[-.2,0,-.1],kL:[1.3,0,0],kR:[1.1,0,0],sp:[.35,0,0],by:[0,-.3,0]}}
  if(p.act=='bike'){amt=0;k=t<.3?22:30;const j=.012*sin(S.time*38)*min(1,p.speed/5),l=p.lean||0;x={...BIKE,by:[0,BIKE.by[1]+j,0],hd:[BIKE.hd[0],-l*.5,0]}}
  let face=p.ry;if(S.duel&&!p.down){if(S.duel.p===p){const d=S.duel,m=auraMove(dBeat(d));x=m.x;amt=0;k=24;face+=m.turn;if(d.bad>0)x={...x,sp:[.45*d.bad/.35,0,.3],hd:[.3,.2,0]}}else if(p.act!='bike')x={...x,...watching()}}
  if(p.dance>0&&!p.down&&p.act!='leap'&&!S.duel){ // танець під фонк: три рухи по чотири долі
    const b=(p.danceN-p.dance)*BPM/60,s=sin(b*PI),c=abs(cos(b*PI)),m=(b/4|0)%3;k=26;amt*=.3;const lg={lL:[-.25*max(0,s),0,.2],lR:[-.25*max(0,-s),0,-.2],kL:[.2+.55*max(0,s),0,0],kR:[.2+.55*max(0,-s),0,0],by:[0,-.03-.07*c,0],hd:[.12*c,.12*s,-.14*s]};
    x=m==0?{...lg,aL:[-2.5,0,.55+.3*s],aR:[-2.5,0,-.55+.3*s],eL:[-1.1-.55*s,0,0],eR:[-1.1+.55*s,0,0],bd:[0,.25*s,.1*s],sp:[.05,0,-.16*s]}
      :m==1?{...lg,aL:[-.35+.3*c,0,.2+.6*s],aR:[-.35+.3*c,0,-.2+.6*s],eL:[-.15,0,0],eR:[-.15,0,0],bd:[0,-.2*s,-.13*s],sp:[.08,.2*s,.1*s]}
      :{...lg,lL:[-.95*max(0,s),0,.12],kL:[1.25*max(0,s)+.1,0,0],lR:[-.95*max(0,-s),0,-.12],kR:[1.25*max(0,-s)+.1,0,0],aL:[-1.5-1.1*max(0,-s),0,.25],aR:[-1.5-1.1*max(0,s),0,-.25],eL:[-1.7+1.2*max(0,-s),0,0],eR:[-1.7+1.2*max(0,s),0,0],bd:[0,.3*s,0]};
    face=p===P?S.yaw+PI-.25:p.ry}
  if(p.down){amt=0;k=7;const r=p.rev/CFG.revive.time;x={bd:[-1.5+.35*r,0,0],by:[0,-.66,0],aL:[.1,0,1.2],aR:[.1,0,-1.2],lL:[0,0,.25],lR:[0,0,-.25],hd:[.1+.3*r,.3,0]}}
  else if(p.fl){x=flyPose(p);amt=0;k=p.fl.t<.1?1000:p.fl.t>FLY.ride?16:9;face=p.fl.a}
  else if(p.inv>0)x.sp=[-.25,.2,0];
  h.set(gait(h,ch,amt,p.step,x),FLT(dt,k));h.root.rotation.y=face;if(p.act=='dodge'&&!p.down){const r=p.dgA-face,w=2*PI*smooth(.04,.86,t/CFG.dodge.time);h.body.quaternion.setFromAxisAngle(dgX.set(cos(r),0,-sin(r)),w);h.body.position.y+=.27*max(0,-cos(w))-.2*max(0,-sin(w)*cos(r))}h.show?.(p);if(p.ch.q.type=='bike')bikeTick(p,dt)}
/* ============ ПІТБАЙК: модель, нахил, пил і звук ============ */
const BIKE={sp:[.42,0,0],hd:[-.4,0,0],bd:[0,0,0],by:[0,-.02,0],aL:[-.26,-.19,.61],aR:[-.26,.19,-.61],eL:[-1.86,0,0],eR:[-1.86,0,0],lL:[-1.31,0,.29],lR:[-1.31,0,-.29],kL:[1.95,0,0],kR:[1.95,0,0]};
function bikeTick(p,dt){const on=p.act=='bike'&&!p.down&&(S.mode=='play'||S.mode=='over'),h=p.body;let b=p.bk;
  if(!on){if(b){if(b.o.visible){b.o.visible=false;p.lean=0;h.root.rotation.z=0}bikeSnd(b,0,0)}return}
  if(!b){b=p.bk=makeBike();scene.add(b.o);b.o.visible=false}
  if(!b.o.visible){b.o.visible=true;b.ry=p.ry;b.du=0;burst(p.pos,.3,0xcfc8bb,16,3.4,1.3)}
  const w=angD(p.ry,b.ry)/max(dt,.001);b.ry=p.ry;p.lean=lerp(p.lean||0,clamp(-w*p.speed*.024,-.36,.36),FLT(dt,7));
  const s=clamp(p.t/.22)*clamp((p.actS.time-p.t)/.15+.05);b.o.scale.setScalar(max(.01,s));b.o.position.set(p.pos.x,0,p.pos.z);b.o.rotation.set(0,p.ry,p.lean);h.root.rotation.z=p.lean;
  b.steer(clamp(w*.09,-.35,.35));const r=p.speed*dt;b.wF.rotation.x+=r/.27;b.wR.rotation.x+=r/.285;
  if(p.speed>2&&(b.du-=dt)<=0){b.du=.05;const q={x:p.pos.x-sin(p.ry)*.6,z:p.pos.z-cos(p.ry)*.6};burst(q,.08,0xbdb6a8,1+(abs(p.lean)>.2?2:0),1.6,1)}
  bikeSnd(b,p===P?1:P?clamp(1-d2(p.pos,P.pos)/16)*.6:0,p.speed/p.actS.speed)}
// двигун 125: пилка з басом, частота росте зі швидкістю й «перемикає» передачі
function bikeSnd(b,v,k){if(!AC)return;if(!v){if(b.snd){const {o,g}=b.snd,t=AC.currentTime;b.snd=null;g.gain.setTargetAtTime(0,t,.06);for(const q of o)q.stop(t+.4)}return}
  if(!b.snd){const g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.Q.value=2;g.gain.value=0;f.connect(g).connect(master);const o=[['sawtooth',1,.5],['square',.5,.35],['sawtooth',2.02,.12]].map(([y,m,a])=>{const q=AC.createOscillator(),c=AC.createGain();q.type=y;q.m=m;c.gain.value=a;q.connect(c).connect(f);q.start();return q});b.snd={o,g,f}}
  const r=k*2.6,gr=min(2,r|0),n=58+26*gr+(r-gr)*62+5*sin(S.time*31),t=AC.currentTime;for(const q of b.snd.o)q.frequency.setTargetAtTime(n*q.m,t,.04);b.snd.f.frequency.setTargetAtTime(420+k*1500,t,.06);b.snd.g.gain.setTargetAtTime(.34*v,t,.05)}
function enemyPose(e,dt){if(e.boss)return bossPose(e,dt);const {body:dummy,stars,debuff,slowM}=e;dummy.root.visible=true;lodAt(dummy,e.pos,1.5);
  // забраний колесом: стискається у спалах і зникає
  const gn=e.gone>0;if(gn!==!!e.wasGone){e.wasGone=gn;if(!gn&&e.fresh){e.fresh=false;e.vis=1}else if(S.mode=='play'){burst(e.pos,1.1,0xffb02e,18,3.6,.5);tone(gn?700:200,gn?120:640,.28,'triangle',.4);noise(.12,gn?2400:1200,.6)}}
  e.vis=clamp((e.vis??1)+(gn?-dt:dt)/.2);dummy.root.scale.set(max(.001,e.vis**2),max(.001,e.vis),max(.001,e.vis**2));dummy.root.visible=e.vis>.02;
  e.hit-=dt;if(inTown()){const v=seen(e.pos);if(!v){dummy.root.visible=stars.visible=debuff.visible=slowM.visible=false;return}castBody(dummy,v>1)}else castBody(dummy,true); // далеких, за будинками й за спиною не малюємо
  let x={},k=15;const live=e.hp>0;
  if(e.stun>0&&live){k=8;x={sp:[.35+.06*sin(S.time*5),0,.16*sin(S.time*3.2)],hd:[.35,.2*sin(S.time*4),.25*sin(S.time*3)],aL:[.1,0,.12],aR:[.1,0,-.12],eL:[-.1,0,0],eR:[-.1,0,0],kL:[.4,0,0],kR:[.4,0,0],lL:[-.25,0,.12],lR:[-.25,0,-.12],by:[0,-.05,0]}}
  else if(live&&e.home&&!e.aw)x={hd:[.08,.35*sin(S.time*.5+e.i*1.7),0],sp:[.05,.06*sin(S.time*.4+e.i),0]};
  else if(live&&S.mode=='play'){x={aL:[-.95,0,.12],aR:[-.95,0,-.12],eL:[-1.5,0,0],eR:[-1.5,0,0]};const s=e.side,A=s>0?'aR':'aL',B=s>0?'eR':'eL';
    if(e.st=='windup'){x[A]=[.55,0,-s*.5];x[B]=[-2,0,0];x.sp=[-.08,-s*.65,0]}else if(e.st=='strike'){k=34;x[A]=[-1.55,0,s*.2];x[B]=[-.05,0,0];x.sp=[.2,s*.6,0]}}
  let turn=0;if(S.duel&&live&&!(e.stun>0)){if(S.duel.e===e){const m=auraMove(dBeat(S.duel),3);k=24;x=m.x;turn=m.turn}else x=watching()}
  if(!live){k=8;x={bd:[-1.52,0,0],by:[0,-.78,0],aL:[.1,0,1.3],aR:[.1,0,-1],lL:[-.1,0,.3],lR:[.05,0,-.2],kL:[.3,0,0],hd:[.1,.4,0]}}else if(e.hit>0)x.sp=[-.4,.3,0];
  e.step+=e.speed*dt*2.6;dummy.set(gait(dummy,{},live&&S.mode=='play'?clamp(e.speed/3):0,e.step,x),FLT(dt,k));dummy.root.rotation.y=e.ry+turn;
  if(e.slow<1&&live){k*=.4}slowM.visible=e.slow<1&&live&&!gn&&S.mode=='play';slowM.position.set(e.pos.x,.028,e.pos.z);stars.visible=e.stun>0&&live&&!gn;stars.position.set(e.pos.x,2.02,e.pos.z);stars.rotation.y=S.time*3.5;debuff.visible=e.db>0&&live&&!gn;debuff.position.set(e.pos.x,.03,e.pos.z);debuff.scale.setScalar(1+.07*sin(S.time*9.6))}

/* ============ РУКИ ВІД ПЕРШОЇ ОСОБИ ============ */
let vItem='can';const bigP=new T.Vector3();
// меч від 1 лиця: кисть іде за передпліччям, лезо — за своєю дугою; за лезом лишається слід
const sA=new T.Vector3(),sB=new T.Vector3(),sN=new T.Vector3(),sX=new T.Vector3(),sY=new T.Vector3(),sM=new T.Matrix4(),TRN=16;
const swordAt=(v,X)=>{sA.set((v[0]-v[3])*X,v[1]-v[4],v[2]-v[5]).normalize();sB.set(v[6],v[7],v[8]).normalize();return v};
function swordTick(dt,X,bx,by){
  const sl=P.act=='slash',v=V,G=v.vR.G;v.sw??=SWR.slice();
  if(sl){if(P.t<(v.st??9)||v.sn!==P.n){v.s0=v.sw.slice();v.sn=P.n}v.st=P.t;
    const tv=P.fired&&P.hs?(P.t<SLASH.hit+.045?SLASH.hit+.006:SLASH.hit+(P.t-SLASH.hit-.045)*1.22):P.t; // лезо на мить застрягає у ворогу
    v.tv=tv;v.sw=swordKeys(SW[P.n&3],v.s0,tv,SWF)}
  else{v.st=9;const to=P.act=='block'?SWB:SWR,k=FLT(dt,P.act=='block'?16:P.held?5.5:8);v.sw=v.sw.map((q,i)=>lerp(q,to[i],k))}
  swordAt(v.sw,X);const w=sl?.3:1;
  sX.copy(sB).addScaledVector(sA,-sA.dot(sB)).normalize().negate();sN.copy(sA).negate();sY.crossVectors(sN,sX);G.quaternion.setFromRotationMatrix(sM.makeBasis(sX,sY,sN));
  G.position.set(v.sw[0]*X+bx*w,v.sw[1]+by*w,v.sw[2]);
  const inv=G.quaternion.clone().invert();sY.copy(sB).applyQuaternion(inv);sN.set(v.sw[9],v.sw[10],v.sw[11]).applyQuaternion(inv);sN.addScaledVector(sY,-sN.dot(sY)).normalize();v.item.quaternion.setFromRotationMatrix(sM.makeBasis(sX.crossVectors(sY,sN),sY,sN));
  // слід
  if(!v.trail){const g=new T.BufferGeometry(),I=[],C=[];for(let i=0;i<TRN;i++){const a=(1-i/(TRN-1))**1.6;C.push(1,1,1,a*.12,1,1,1,a*.95);if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(TRN*6),3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);v.trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));v.trail.frustumCulled=false;v.g.add(v.trail)}
  const on=sl&&v.tv>.12&&v.tv<.36;v.trail.visible=on;if(!on)return;
  const pa=v.trail.geometry.attributes.position;v.trail.material.opacity=smooth(.12,.17,v.tv)*(1-smooth(.26,.36,v.tv));v.trail.material.color.setHex(P.boost>0?0xd6ff7a:0xffffff);
  for(let i=0;i<TRN;i++){const q=swordAt(swordKeys(SW[P.n&3],v.s0,max(.1,v.tv-i*.0065),SWF),X);sX.set(q[0]*X,q[1],q[2]).addScaledVector(sA,.078);pa.setXYZ(i*2,...sX.clone().addScaledVector(sB,.2).toArray());pa.setXYZ(i*2+1,...sX.addScaledVector(sB,.66).toArray())}
  pa.needsUpdate=true}
const BKB=.2,bkX=new T.Vector3(1,0,0),bkZ=new T.Vector3(0,0,1);let bkAx; // BKB — на скільки очі позаду точки посадки
function handsTick(dt){
  const on=S.mode=='play'&&!P.down&&!(P.dance>0)&&!duelMe();if(V){V.g.visible=on&&!P.fl;const u=P.act=='dodge'?sin(PI*clamp(P.t/CFG.dodge.time)):0;V.dy=lerp(V.dy||0,u,FLT(dt,24));V.g.position.y=-.3*V.dy;V.g.rotation.x=-.35*V.dy}ghost(P.body,on);if(!on||P.fl)return;
  const {vR,vL,props,item}=V,ch=P.ch,X=clamp(cam.aspect/1.25,.5,1),c=P.charge,t=P.t,C=ch.charged?.charge,sn=!ch.attack.style,thr=P.act=='throw',spit=P.act=='throw2',br=.004*sin(S.time*1.9),mv=min(1,P.speed/3),bx=.007*sin(P.step)*mv,by=.006*abs(cos(P.step))*mv,bt=S.time*2*PI*92/60;
  let L,Rr,kl=14,kr=15,kf=22;
  if(sn){ // снюс: щипок із шайби -> палець зведено -> постріл; вторяк: щипок -> до рота -> плювок
    const using=c>=0||thr||spit||P.act=='leap',want=P.rap>0&&!using?'mic':'can';
    L=want=='mic'?{p:[-.075*X,-.235+.008*sin(bt),-.27],r:[.55,-.55,1.15],f:HF.fist}:{p:[-.185*X+bx,-.215+br-by,-.33],r:[.5,-.42,PI-.12],f:HF.cup};
    if(c>=0&&c<1.1||thr&&t<.3)L.p=[-.135*X,-.185,-.33];
    Rr={p:[.165*X+bx,-.2+br-by,-.34],r:[.2,.3,-.45],f:HF.relax};
    if(P.rap>0&&!using)Rr={p:[.16*X,-.17+.035*sin(bt),-.36],r:[.45+.25*sin(bt),.25,-.9+.2*sin(bt/2)],f:cu(.05,1.2,1.3,.1,[.7,-.2,-.1])};
    const dip=c>=0?c:thr?t:9;
    if(dip<.2){const r=[.3,1.0,-.3];vL.G.updateMatrix();const q=props.can.position.clone().add(new T.Vector3(.004,-.022,.008)).applyMatrix4(vL.G.matrix);Rr={p:pinAt(q.x,q.y+(dip<.06?.03:0),q.z,r),r,f:HF.pinch};kr=30;kf=30}
    else if(thr){const go=t>=.38;Rr={p:[.085*X,go?-.105:-.125,go?-.36:-.31],r:[go?.42:.22,go?.12:.2,-1.05],f:go?HF.flick:HF.cock};kr=go?26:24;kf=go?70:30}
    else if(c>=0){if(c<.95){const q=smooth(.2,.8,c),r=[lerp(-.1,.75,q),lerp(.5,1.35,q),lerp(-.2,-.75,q)];Rr={p:pinAt(lerp(.0,.012,q),lerp(-.09,-.088,q),lerp(-.3,-.135,q),r),r,f:HF.pinch};kr=16}else Rr={p:[.19*X,-.24+(c>=C?.004*sin(S.time*50):0),-.3],r:[.3,.35,-.7],f:c>=C?HF.fist:HF.relax}}
    else if(spit)Rr={p:[.24*X,-.24,-.26],r:[.3,.2,-.7],f:HF.fist};
    if(vItem!=want){if(using)vItem=want;else{L.p[1]=-.55;if(vL.cur.p[1]<-.42)vItem=want}}
    props.can.visible=vItem=='can';props.mic.visible=vItem=='mic'}
  else if(ch.attack.style=='plate'){ // ліва рука водить губкою по тарілці в правій; тоді права заводить тарілку до лівого плеча й кидає, як фрисбі, і бере наступну
    const PL=item,cc=t*25,wp=thr&&t<.28,wd=thr&&t>=.28&&!P.fired,go=thr&&P.fired&&t<.56,low=thr&&t>=.56,ox=wp?.034*cos(cc):0,oy=wp?.03*sin(cc):-.012,px=.075*X+bx,py=-.135+br-by;
    const q=wd?(t<.36?[-.1*X,-.1,-.27,.5,.35]:[.06*X,-.1,-.44,.3,-.1]):go||low?[.24*X,-.6,-.34,1.2,.28]:[px,py,-.36,1.2,.28],w=go||low?1:FLT(dt,wd?34:15);for(let i=0;i<3;i++)PL.position.setComponent(i,lerp(PL.position.getComponent(i),q[i],w));PL.rotation.set(lerp(PL.rotation.x,q[3],w),0,lerp(PL.rotation.z,q[4],w));
    const p=PL.position;Rr=go?{p:[.24*X,-.1,-.5],r:[.1,-.25,-.9],f:HF.flat}:low?{p:[.26*X,-.55,-.32],r:[.5,.3,-.8],f:HF.relax}:{p:[p.x+.125,p.y-.055,p.z+.035],r:wd?[.35,.7,-.7]:[.75,.42,-1.15],f:cu(.75,.8,.85,.9,[.55,-.55,-.2])};kr=go?34:low?16:wd?60:thr?30:15;
    L=wd||go||low?{p:[-.23*X,-.3,-.3],r:[.6,-.4,.3],f:cu(.42,.42,.42,.45,[.75,-.5,-.3])}:{p:[px-.085+ox,py-.09+oy,-.262],r:[.95,-.62,.05],f:cu(.42,.42,.42,.45,[.75,-.5,-.3])};kl=wp?34:16;V.sponge.visible=(!P.act||thr)&&!(P.fist>0)&&!(P.fKey&&nearDown())}
  else if(ch.attack.style=='mini'){ // мініган біля стегна; гармата — у правій руці
    const on=P.act=='rpg',wd=P.act=='ward',f=P.mgT>0&&!on&&!wd,j=f?.007*sin(S.time*97):0,up=on&&t>.18&&t<1.12,rc=on&&P.fired?exp(-(t-RPG.fire)*6):0,low=on||wd,g=item;kl=kr=on?13:22;
    const q=low?[.3*X,-.75,-.2,.5]:[.21*X+bx,-.265+br-by+j,-.46+(f?.02:0),.03+.05*(P.spin<1?P.spin:0)],w=FLT(dt,low?9:16);for(let i=0;i<3;i++)g.position.setComponent(i,lerp(g.position.getComponent(i),q[i],w));g.rotation.set(lerp(g.rotation.x,q[3],w),.12,0);g.barrels.rotation.z+=P.spin*dt*34;g.flash.visible=f&&sin(S.time*110)>-.2;g.flash.rotation.z=S.time*50;
    const p=g.position;L={p:[p.x-.1,p.y-.035,p.z-.02],r:[.6,-.7,.6],f:HF.fist};Rr={p:[p.x+.02,p.y+.15,p.z+.24],r:[.2,.15,-.2],f:HF.fist};
    if(on)Rr=up?{p:[.13*X+bx,-.19+br+.05*rc,-.4+.1*rc],r:[.03+.5*rc,.05,-1.5],f:HF.fist}:{p:[.26*X,-.55,-.3],r:[-.2,.1,-1.3],f:HF.fist};
    if(on)L={p:[-.24*X,-.5,-.35],r:[.5,-.3,.9],f:HF.fist};if(wd){const u=smooth(.05,.3,t)*smooth(1.15,.9,t);L={p:[-.22*X,-.5+.32*u,-.42],r:[.9,-.2,.5],f:HF.fist};Rr={p:[.22*X,-.5+.32*u,-.42],r:[.9,.2,-.5],f:HF.fist}}
    V.rpg.visible=on;V.rpg.rocket.visible=!P.fired}
  else if(ch.attack.style=='gun'){ // двома руками тримає пістолет; РПГ — на праве плече
    const r=thr?exp(-t*15):0,g=V.rpg,on=P.act=='rpg',up=on&&t>.1&&t<1.12,f=on&&P.fired?exp(-(t-RPG.fire)*6):0;kr=kl=on?13:26;kf=26;
    Rr={p:[.085*X+bx,-.165+br-by+.02*r,-.4+.05*r],r:[.02+.2*r,.06,-1.5],f:cu([.55,.6,.5],1.15,1.2,1.25,[.35,-.7,-.5])};
    L={p:[.035*X+bx,-.225+br-by+.02*r,-.37+.05*r],r:[.38,-.55,1.15],f:cu(1.0,1.05,1.1,1.15,[.3,-.5,-.3])};
    if(on){Rr=up?{p:[.13*X,-.205+.02*f,-.31+.09*f],r:[.25,.05,-1.45],f:HF.fist}:{p:[.24*X,-.5,-.25],r:[.2,.2,-1.2],f:HF.fist};L=up?{p:[.1*X,-.17+.02*f,-.5+.09*f],r:[.5,-.35,1.2],f:HF.cup}:{p:[-.2*X,-.45,-.3],r:[.5,-.4,1],f:HF.cup}}
    if(on&&!g.visible)g.position.set(.34*X,-.62,-.1),g.rotation.set(.7,.2,0);g.visible=on;g.rocket.visible=!P.fired;const q=up?[.15*X+bx*.5,-.115+br+.02*f,-.18+.12*f,.05*f,.03,0]:[.34*X,-.62,-.1,.7,.2,0],w=FLT(dt,up?11:9);for(let i=0;i<3;i++)g.position.setComponent(i,lerp(g.position.getComponent(i),q[i],w));g.rotation.set(lerp(g.rotation.x,q[3],w),lerp(g.rotation.y,q[4],w),0);
    V.flash.visible=thr&&P.fired&&t<.06;if(V.flash.visible)V.flash.rotation.z=S.time*40}
  else if(ch.attack.style=='sword'){ // меч у правій, щит у лівій
    const F=cu(1.0,1.05,1.1,1.15,[.35,-.8,-.6]),sl=P.act=='slash',bl=P.act=='block',wh=P.act=='wheel';P.blk=max(0,P.blk||0);
    Rr={p:[.21*X+bx,-.2+br-by,-.38],r:[.15,.1,-1.15],f:F};L={p:[-.34*X+bx,-.42,-.38],r:[.5,-.3,.9],f:HF.fist};
    if(wh){L={p:[-.12*X,-.2,-.42+.03*sin(t*22)],r:[.25,-.15,.3],f:cu([0,.02,0],1.25,1.35,1.4,[.3,-.6,-.4])}}
    const q=V.shield,k=FLT(dt,bl?20:12),to=bl?[-.03,-.135+br-(P.blk>0?.03:0),-.4+(P.blk>0?.05:0),-.12,.05,0]:wh?[-.42*X,-.5,-.45,-.1,.5,.15]:[-.275*X+bx,-.235+br-by,-.46,-.1,.42,.1];if(sl){const u=sin(PI*clamp(t/SLASH.len));to[0]-=.07*u;to[1]-=.05*u;to[2]+=.05*u;to[4]+=.25*u}q.visible=true;for(let i=0;i<3;i++){q.position.setComponent(i,lerp(q.position.getComponent(i),to[i],k))}q.rotation.set(lerp(q.rotation.x,to[3],k),lerp(q.rotation.y,to[4],k),lerp(q.rotation.z,to[5],k))}
  else{ // кидок: замах за вухо -> кидок -> дістає наступний
    const grip=cu(.55,.6,.65,.7,[.75,-.75,-.3]),low=thr&&t>.3||P.fired&&P.cd>.14;
    L={p:[-.18*X+bx,-.23+br-by,-.33],r:[.25,-.3,.5],f:cu(.8,.9,1,1,[.4,-.7,-.5])};Rr={p:[.17*X+bx,(low?-.52:-.2)+br-by,-.36],r:[.5,.28,-.6],f:grip};
    if(thr){if(t<.13)Rr={p:[.23*X,.02,-.24],r:[1.2,.05,-.55],f:grip};else if(t<.3)Rr={p:[.08*X,-.09,-.47],r:[.2,.3,-.3],f:HF.flat};kr=(t<.3?32:18)*(P.haste>0?2.4:1);kf=40}}
  if(P.fist>0&&(!P.act||P.act=='punch')||P.act=='punch'){kl=kr=22;
    Rr={p:[.15*X+bx,-.17+br-by,-.3],r:[.75,.35,-1.0],f:HF.fist};L={p:[-.15*X+bx,-.17+br-by,-.3],r:[.75,-.35,1.0],f:HF.fist};
    if(P.act=='punch'&&t<PUNCH.hit+.09){kl=kr=40;const hit=t>PUNCH.hit-.07,s=P.n?1:-1,q=hit?{p:[-s*.03,-.05,-.56],r:[.12,s*.12,-s*1.35],f:HF.fist}:{p:[s*.2*X,-.12,-.16],r:[.6,s*.3,-s*1.0],f:HF.fist};if(P.n)Rr=q;else L=q}}
  if(V.jar){const on=P.act=='shield',J=V.jar;J.visible=on;if(on){kl=kr=26;const o=smooth(0,.18,t),u=smooth(.5,.72,t),y=lerp(-.4,-.13,o)+.07*u,z=-.36,tw=t<.5?sin(t*26)*.35:0;J.position.set(-.02,y,z);J.rotation.set(.22,.3,0);J.lid.rotation.y=t<.5?t*9:0;J.lid.position.set(.16*u,.058+.05*smooth(.45,.6,t),0);J.lid.rotation.z=-.9*u;
      L={p:[-.1,y-.035,z+.09],r:[.4,-.55,1.3],f:cu(.75,.75,.8,.8,[.35,-.5,-.45])};Rr={p:[.1+.15*u,y+.05+.03*u,z+.07],r:[.3,.85+tw*.6,-.75-.2*u],f:cu(.55,.55,.6,.65,[.7,-.6,-.4])}}}
  if(V.tray){const on=P.act=='rolls',Y=V.tray;if(on&&P.fired!==V.trayF){V.trayF=P.fired}V.trayY=lerp(V.trayY,on?-.2:-.62,FLT(dt,on?20:12));Y.visible=V.trayY>-.55;if(Y.visible){Y.position.set(-.09*X,V.trayY,-.46);Y.rotation.set(.42,.18,0);Y.show(P.rolls)}
    const self=P.to===P;V.roll.visible=on&&t>.13&&(!P.fired||self&&t<.5);
    if(on){kl=26;kr=30;const y=V.trayY,g=cu(.6,.65,.7,.75,[.75,-.7,-.3]);L={p:[-.27*X-.02,y-.035,-.36],r:[.3,-.45,.5],f:cu(.7,.75,.8,.85,[.6,-.6,-.3])};
      Rr=t<.15?{p:[.07*X,y+.085,-.34],r:[-.12,.42,-.25],f:g}:self?{p:[.06*X,-.1+.03*sin(t*30),-.2],r:[.9,.9,-.4],f:g}:t<ROLL.rel-.06?{p:[.22*X,.03,-.27],r:[1.1,.05,-.5],f:g}:{p:[.08*X,-.05,-.47],r:[-.15,.2,-.3],f:HF.flat};
      vR.G.updateMatrix();V.roll.position.set(0,-.052,-.09).applyMatrix4(vR.G.matrix);V.roll.rotation.copy(vR.G.rotation)}}
  if(V.dish){const on=P.act=='lick',D=V.dish,o=smooth(0,.2,t)*smooth(1.05,.94,t),q=sin(t*16);D.visible=on;V.tongue.visible=on&&t>.18&&t<.95;
    if(on){kl=kr=30;const y=lerp(-.5,-.1,o)+.022*q;D.position.set(0,y,-.29);D.rotation.set(1.02,0,t*1.2);D.scale.setScalar(1.25);D.stain.opacity=clamp(1.15-t*1.2);V.tongue.position.set(.012*sin(t*8),-.118+.03*q,-.2);V.tongue.rotation.set(.75+.3*q,0,0);
      Rr={p:[.155,y-.05,-.26],r:[.75,.5,-1.1],f:cu(.75,.8,.85,.9,[.55,-.55,-.2])};L={p:[-.155,y-.05,-.26],r:[.75,-.5,1.1],f:cu(.75,.8,.85,.9,[.55,-.55,-.2])}}}
  if(V.beer){const on=P.act=='beer',B=V.beer;B.visible=on;
    if(on){kr=26;const u=smooth(.12,.42,t)*smooth(1.5,1.28,t),i=smooth(0,.14,t)*smooth(1.55,1.4,t),a=lerp(.15,1.78+.05*sin(t*15),u),z=.85,h=.165*z,m=[lerp(.16*X,.015,u),lerp(-.05,-.085,u)-.45*(1-i),lerp(-.4,-.12,u)];B.scale.setScalar(z);B.rotation.set(a,0,lerp(-.1,0,u));B.position.set(m[0],m[1]-cos(a)*h,m[2]-sin(a)*h);
      Rr={p:[B.position.x+.085,B.position.y-lerp(.03,.09,u),B.position.z+lerp(.07,.1,u)],r:[lerp(.2,.75,u),lerp(.55,.5,u),lerp(-1.25,-1.0,u)],f:cu(.8,.85,.9,.95,[.5,-.6,-.45])}}}
  if(P.act=='dance'){kr=26;L={p:[-.2*X,-.26,-.34],r:[.4,-.3,.4],f:HF.relax};Rr=t<CAST.rel?{p:[.14*X,.02,-.32],r:[1.15,.1,-.3],f:cu(.3,.9,1.3,1.35,[.3,-.7,-.4])}:{p:[.06*X,-.08,-.5],r:[.05,.12,-.2],f:cu([0,.02,0],1.25,1.35,1.4,[.3,-.6,-.4])}}
  if(P.act=='leap'){const a=t<.22,b=t<.94;kl=kr=16;const y=a?-.26:b?-.12:t<1.3?-.1:-.28,x=a?.14:b?.27:.22;Rr={p:[x*X,y,a?-.24:-.34],r:[a?0:b?.5:.95,b&&!a?-.35:0,0],f:HF.flat};L={p:[-x*X,y,a?-.24:-.34],r:[a?.5:.4,.25,PI-.1],f:HF.cup}}
  if(P.fKey&&nearDown())(kl=kr=14,Rr={p:[.09*X,-.17+.02*sin(S.time*9),-.4],r:[-.35,.2,0],f:HF.flat},L={p:[-.09*X,-.17-.02*sin(S.time*9),-.4],r:[-.35,-.2,0],f:HF.flat});
  if(P.inv>0){L.p[1]-=.04;Rr.p[1]-=.04}
  const bike=P.act=='bike';if(bike){ // руки на кермі: рахуємо, де ручки відносно очей, бо байк стоїть у світі, а руки — перед камерою
    const o=smooth(.05,.3,t)*smooth(ch.q.time,ch.q.time-.15,t),g=s=>{const q=makeBike.grip(s).sub(makeBike.pivot()).applyAxisAngle(bkAx??=makeBike.ax(),P.bk?.a||0).add(makeBike.pivot());q.applyAxisAngle(bkZ,P.lean||0);q.set((S.bkx||0)-q.x,q.y-S.eye,-(q.z+BKB));q.applyAxisAngle(bkX,-cam.rotation.x).applyAxisAngle(bkZ,-cam.rotation.z);return q},l=g(1),r=g(-1);
    L={p:[l.x+.004,l.y+.028-.5*(1-o),l.z+.075],r:[.12-cam.rotation.x,-.12,.05],f:HF.fist};Rr={p:[r.x-.004,r.y+.028-.5*(1-o),r.z+.075],r:[.12-cam.rotation.x,.12,-.05],f:HF.fist};kl=kr=400}
  vL.to(L,FLT(dt,kl));vR.to(Rr,FLT(dt,kr),FLT(dt,kf));if(ch.attack.style=='sword'&&!bike)swordTick(dt,X,bx,br-by);if(bike&&V.trail)V.trail.visible=false;
  if(ch.attack.style=='mini')item.visible=!(P.fKey&&nearDown());
  else if(ch.attack.style=='gun')item.visible=P.act!='rpg'&&!(P.fKey&&nearDown());
  else if(ch.attack.style=='sword'){item.visible=!bike&&!(P.fKey&&nearDown());if(bike||P.fKey&&nearDown())V.shield.visible=false}
  else if(!sn)item.visible=!(P.fist>0&&!thr)&&!(thr&&P.fired)&&(!P.act||thr)&&!(P.fired&&P.cd>.2)&&!(P.fKey&&nearDown());
  else item.visible=(c>=.17&&c<.9)||(thr&&t>=.17&&!P.fired);if(sn&&item.visible){item.position.copy(vR.pinch());item.rotation.set(0,.9,.3)}}
const nearDown=()=>all().find(q=>q.down&&q!==P&&d2(q.pos,P.pos)<CFG.revive.dist);

function fxTick(dt){rollTick(dt);bossFxTick(dt);
  for(let i=shots.length;i--;){const s=shots[i];s.t+=dt;const n=max(1,Math.ceil(s.v.length()*dt/.3));let hit=false;
    for(let j=0;j<n&&!hit;j++){s.o.position.addScaledVector(s.v,dt/n);if(shotHit(s.o.position,s.big))hit=true;else if(shotOut(s.o.position))break}
    if(s.rk){s.o.rotation.z+=dt*9;const o=new T.Mesh(pGeo,new T.MeshBasicMaterial({color:s.t<.12?0xffb347:0xcfccc6}));o.position.copy(s.o.position).addScaledVector(s.v,-.018);scene.add(o);if(s.t>.05)fx.push({o,v:new T.Vector3((Math.random()-.5)*.5,.35,(Math.random()-.5)*.5),t:0,d:.7,g:-.3,k:1.5});else scene.remove(o);if(hit||s.t>2||s.o.position.y<.03||shotOut(s.o.position)){scene.remove(s.o);shots.splice(i,1)}continue}
    if(s.gun){if(hit||s.t>.6||s.o.position.y<.02||shotOut(s.o.position)){if(!hit&&(s.o.scale.x==1||Math.random()<.3))burst(s.o.position,0,0xcfd3da,s.o.scale.x==1?4:2,1.6,.5);scene.remove(s.o);shots.splice(i,1)}continue}
    if(s.flat){s.o.rotation.y+=dt*30;s.o.rotation.x=s.flat===true?.95:s.flat}else{s.o.rotation.y+=dt*14;s.o.rotation.x+=dt*13}if(s.wet||(s.t*60|0)%2==0){const o=new T.Mesh(pGeo,new T.MeshBasicMaterial({color:s.wet?0xe9f1f4:0xfbf8f0}));o.position.copy(s.o.position);scene.add(o);fx.push({o,v:new T.Vector3(),t:0,d:.25,g:s.wet?4:0,k:s.wet?.45:.35})}
    if(hit||s.t>1.4||s.o.position.y<.02||shotOut(s.o.position)){if(s.pl){const v=P?clamp(1.1-d2(s.o.position,P.pos)/18,.1,.8):.3;burst(s.o.position,0,0xf6f5f1,8,2.6,.8);tone(2600,1900,.07,'triangle',.3*v);noise(.09,4200,.8*v)}else if(!hit)burst(s.o.position,0,0xdfe4f4,5,2);scene.remove(s.o);shots.splice(i,1)}}
  for(let i=fx.length;i--;){const f=fx[i];f.t+=dt;const q=f.t/f.d;if(q>=1){scene.remove(f.o);f.o.material.dispose();if(f.ring)f.o.geometry.dispose();fx.splice(i,1);continue}if(f.ring){f.o.scale.setScalar(.3+f.ring*q**.6);f.o.material.opacity=1-q}else{f.v.y-=(f.g??10)*dt;f.o.position.addScaledVector(f.v,dt);if(f.o.position.y<.03)f.o.position.y=.03;f.o.scale.setScalar((1-q)*(f.k??1))}}}

/* ============ КАМЕРА ============ */
const dancing=()=>S.mode=='play'&&P.dance>0&&!P.down&&!duelMe();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,look=new T.Vector3(),drag={on:false,id:null,x:0,y:0};let menuRy=.35;
// погляд від першої особи: хода, стрибок, жування й плювок
function eyes(dt){if(P.fl){flyEyes(dt);return}
  const mv=min(1,P.speed/3),c=P.charge,H=P.ch.eye||1.62*P.ch.scale;let e=H,tl=0,k=14;
  if(P.act=='leap'){const s=(P.t-LC)/LF;if(s<0){e=H-.3;tl=-.05}else if(s<1){e=H-.75*smooth(.55,1,s);tl=lerp(-.12,.62,smooth(.1,.7,s))}else if(P.t<1.3){e=.42;tl=-.12;k=30}else{e=H-.12;k=8}}
  let dr=0;if(P.act=='dodge'){const b=sin(PI*clamp(P.t/CFG.dodge.time)),r=P.dgA-S.yaw;e=H-(calm?.35:.85)*b;k=24;if(!calm){tl=.34*b*cos(r);dr=.3*b*sin(r)}}S.dr=lerp(S.dr||0,dr,FLT(dt,20));
  if(P.fKey&&nearDown())(e=H-.5,tl=.25);const bk=P.act=='bike';if(bk){e=1.47+(calm?0:.006*sin(S.time*41)*min(1,P.speed/5))}S.bkb=lerp(S.bkb||0,bk?BKB:0,FLT(dt,12));S.bkx=bk?-sin(P.lean||0)*1.4:lerp(S.bkx||0,0,FLT(dt,9));
  if(c>=.95){tl+=.012*sin(S.time*15)*(c<2?1:.3);if(c>=1.5)tl-=.06*smooth(1.5,2,c)}
  S.kick=max(0,S.kick-dt*3.2);S.eyeY=lerp(S.eyeY??e,e,FLT(dt,k));S.tilt=lerp(S.tilt,tl,FLT(dt,k));S.eye=S.eyeY+P.pos.y;
  const j=calm?0:1,q=j*S.shake*.1,n=()=>(Math.random()-.5)*q;
  if(P.slur>0&&!calm){const w=min(1,P.slur);S.tilt+=.0022*sin(S.time*1.9)*w}
  cam.position.set(P.pos.x-sin(P.ry)*S.bkb+cos(P.ry)*S.bkx+n(),S.eye+(bk?0:j*.028*abs(cos(P.step))*mv)+n(),P.pos.z-cos(P.ry)*S.bkb-sin(P.ry)*S.bkx+n());
  let cr=0,cp=0,cy=0;if(P.act=='slash'){const w=sin(PI*clamp(P.t/.14))*(P.t<.14?1:0),u=P.t>.12?sin(PI*clamp((P.t-.12)/.32)):0,[y,q]=[[1,-1],[-1,0],[0,-1.3],[1,1]][P.n&3];cy=.022*y*(u-w*.5);cp=-.02*q*(u-w*.6);cr=.03*y*u}
  cam.rotation.set(-S.pitch-S.tilt-j*cp-j*.09*sin(S.kick*PI)*(S.kick>0?1:0),S.yaw+PI+j*cy,(bk?-(P.lean||0)*(calm?.2:.6):0)+j*(cr+.006*sin(P.step)*(bk?0:mv)+(P.slur>0?.07*min(1,P.slur)*sin(S.time*1.5):0)+(P.inv>0?.05*P.inv:0)+S.dr),'YXZ')}
/* --- тло меню: дитячий майданчик (js/yard.js). Головна сторінка — усі герої разом, вибір — один герой, лобі — команда --- */
const cast=[],camT=new T.Vector3(),camL=new T.Vector3(),camN=new T.Vector3();let camKey='';
function castAdd(){const ch=CHARS[cast.length],q={id:-1,ch,body:getBody(ch),buf:new Smooth()};q.pos=q.body.root.position;freshPL(q);cast.push(q)}
function castOff(){for(const q of cast)freeBody(q.body);cast.length=0}
function menuCam(dt,wide){const f=innerHeight/2/Math.tan(cam.fov*PI/360),group=S.mode=='menu'&&(S.scr=='main'||S.scr=='set')&&cast.length==CHARS.length;if(!drag.on&&!calm&&S.mode=='menu'&&!group)menuRy+=dt*.28;
  // frame: ширина й висота того, що має влізти праворуч від панелі
  const left=wide?group&&S.scr=='main'?.4:.36:0,frame=(w,h,y)=>{const W=innerWidth*(1-left)*.94,d=max(w*f/W,h*f/(innerHeight*(wide?.9:.42))),x=-(left/2)*innerWidth*d/f;camT.set(x,y,d);camL.set(x,wide?h*.5:h*.05,0)};
  P.body.root.visible=!group;if(S.mode=='menu'){P.pos.set(0,0,0);P.ry=menuRy}
  cast.forEach((q,i)=>{const k=i-(cast.length-1)/2;q.body.root.visible=group;if(!group)return;q.pos.set(k*.98,0,-abs(k)*.22-(i%2)*.35);q.ry=-k*.07;pose(q,dt);lodAt(q.body,q.pos,.8)});
  if(group)frame(cast.length*.98+.7,2.35,1.15);else if(S.mode=='menu')frame(1.9,2.5,1.3);
  else{const L=all(),n=L.length;L.forEach((p,i)=>{p.pos.set((i-(n-1)/2)*(wide?.92:.6),0,i%2?-.75:0);p.ry=(p===P?menuRy-.35:0)-(p.pos.x)*.08});frame(max(2.4,n*.92+.6),2.5,1.45)}
  const key=(S.mode=='lobby'?'l':group?'g':'p')+S.map,snap=calm||!camKey||camKey[1]!==key[1]||!document.body.dataset.m;if(snap){cam.position.copy(camT);camN.copy(camL)}else{const k=FLT(dt,5);cam.position.lerp(camT,k);camN.lerp(camL,k)}camKey=key;cam.lookAt(camN)}
function cameraTick(dt){
  const wide=innerWidth>760,dn=dancing(),bt=dn?(P.danceN-P.dance)*BPM/60:0,pl=dn&&!calm?(1-bt%1)**2:0,fp=S.mode=='play'&&!P.down&&!dn&&!duelMe(),fv=fp?(cam.aspect<.8?82:70)+(P.act=='bike'&&!calm?9*min(1,P.speed/8):0):(cam.aspect<.8?62:50)-7*pl;if(abs(cam.fov-fv)>.05){cam.fov=S.mode=='play'?lerp(cam.fov,fv,FLT(dt,12)):fv;cam.updateProjectionMatrix()}
  S.shake=max(0,S.shake-dt*1.3);
  if(S.mode=='menu'||S.mode=='lobby'){menuCam(dt,wide);return}
  if(keys.ArrowLeft)S.yaw+=dt*2;if(keys.ArrowRight)S.yaw-=dt*2;
  if(S.noLock&&!locked()&&S.edge)S.yaw-=S.edge*dt*2.4; // без захопленої миші: курсор біля краю екрана повертає камеру
  if(duelMe()&&S.mode=='play'){duelCam(dt);return}
  if(fp){eyes(dt);return}
  const D=dn?(cam.aspect<.8?4.8:4):cam.aspect<.8?5.2:4.3,of=dn?0:.62,rx=-cos(S.yaw)*of,rz=sin(S.yaw)*of;look.set(P.pos.x+rx,(dn?1.1:1.45)+(P.fl?max(0,P.pos.y):0),P.pos.z+rz);const cy=max(.35,look.y+sin(S.pitch)*D),h=cos(S.pitch)*D;
  cam.position.lerp(clipCam(P.pos.x,P.pos.z,new T.Vector3(look.x-sin(S.yaw)*h,cy,look.z-cos(S.yaw)*h)),FLT(dt,8));cam.lookAt(look.x+sin(S.yaw)*2,look.y-sin(S.pitch)*2+.05,look.z+cos(S.yaw)*2);if(dn&&!calm)cam.rotateZ(.045*sin(bt*PI))}
