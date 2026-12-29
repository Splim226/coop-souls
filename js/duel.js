/* ============ АУРА БАТЛ ============
   Танцювальна дуель під фонк. Поки вона триває (S.duel), ніхто не рухається й не б'є, усі дивляться на танцюристів.
   Ритм рахує комп'ютер того, хто танцює; результат оголошує головний. Трек: snd/phonk.mp3 (CC0, див. README). */
const DUEL={bpm:140,len:24,good:.135,top:.065,need:.65,fine:.3, // len — у долях; need — яку частку аури треба набрати
  notes:[4,5,6,7, 8,9,10,10.5,11, 12,13,14,14.5,15, 16,16.5,17,18,18.5,19, 20,20.5,21,22]};
const dBeat=d=>d.t*DUEL.bpm/60,DLEN=DUEL.len*60/DUEL.bpm;
let track=null,trackTry=false;
function loadTrack(){if(trackTry)return;trackTry=true;fetch('snd/phonk.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>AC.decodeAudioData(b)).then(b=>{track=b}).catch(()=>{trackTry=false})}
function playTrack(d,v){if(!AC)return;if(!track){loadTrack();phonk(DLEN-d.t,v,DUEL.bpm);return} // якщо трек не завантажився — власна мелодія в тому ж темпі
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=track;g.gain.value=1.25*v;s.connect(g).connect(master);s.start(AC.currentTime+.03,d.t);d.src=s;d.gain=g;d.at=AC.currentTime+.03-d.t}
function stopTrack(d){if(!d.src)return;const n=AC.currentTime;d.gain.gain.setValueAtTime(d.gain.gain.value,n);d.gain.gain.linearRampToValueAtTime(0,n+.5);try{d.src.stop(n+.55)}catch{}d.src=null}
const duelMe=()=>S.duel?.p===P;
// час дуелі за звуковим годинником: натискання має збігатися з тим, що чути
const heard=d=>d.src&&AC.state=='running'&&!S.simClock?AC.currentTime-d.at-(AC.outputLatency||AC.baseLatency||0):null;
function beginDuel(m){const p=PLS.get(m.id),e=ES[m.e];if(!p||!e||S.mode!='play')return;if(S.duel)endDuel();
  if(m.id!==P.id&&P.ch.e.type=='duel'&&P.e>P.ch.e.cd-1)P.e=0; // викликали одночасно: чужа дуель перша, свій скіл не згорає
  const d=S.duel={p,e,x:m.x,z:m.z,t:m.at||0,s:0,bad:0,note:0,txt:'',tt:0,mine:p===P,sent:false,wait:0,notes:DUEL.notes.map(b=>({b,st:0}))};
  for(const q of all()){q.charge=-1;q.held=q.tap=false;q.next=0;if(['block','slash','throw','throw2','punch','rpg'].includes(q.act))q.act=null}
  S.dcam=S.yaw;playTrack(d,p===P?1:.85);if(!d.mine)ui.toast(p.name+' викликає ворога на аура батл')}
function endDuel(){const d=S.duel;if(!d)return;stopTrack(d);S.duel=null}
function finishDuel(m){const d=S.duel,p=PLS.get(m.id);endDuel();if(!d||!p||m.win==null)return;
  if(m.win){burst(p.pos,1.2,0xc79bff,26,4.5,.9);wave(p.pos,0xc79bff,4);tone(520,780,.14,'triangle',.5);tone(780,1170,.3,'triangle',.5,.13)}else{p.hp=m.hp;p.inv=.35;tone(260,70,.5,'sawtooth',.4);floatNum(p.pos,'−'+num(m.d),'#ff7a62')}
  ui.toast(p===P?(m.win?'Аура батл виграно!':'Аура батл програно'):p.name+(m.win?' виграє аура батл!':' програє аура батл'))}
// натискання пробілу під час дуелі
function judge(){const d=S.duel;if(!d||!d.mine||d.sent)return;const t=heard(d)??d.t,sp=60/DUEL.bpm;let n=null,m=9;for(const q of d.notes)if(!q.st){const k=abs(q.b*sp-t);if(k<m){m=k;n=q}}
  if(n&&m<=DUEL.good){const top=m<=DUEL.top;n.st=top?2:1;n.at=d.t;grade(d,top?1:.75,top?'Ідеально!':'Добре',1)}
  else if(t>2.5*sp&&d.notes.some(q=>!q.st))grade(d,-DUEL.fine,'Мимо',0)}
function grade(d,v,txt,k){d.s=clamp(d.s+v/DUEL.notes.length);d.txt=txt;d.tt=.5;if(!k)d.bad=.35;else tone(k&&v==1?1180:880,1500,.05,'triangle',.25);Net.toHost({t:'aura',s:d.s,k})}
function duelTick(dt){const d=S.duel;if(!d)return;
  d.t+=dt;const h=heard(d);if(h!=null){const q=h-d.t;d.t=abs(q)>.2?max(0,h):d.t+q*.2}
  d.bad=max(0,d.bad-dt);d.tt=max(0,d.tt-dt);
  if(d.mine){for(const q of d.notes)if(!q.st&&d.t-q.b*60/DUEL.bpm>DUEL.good){q.st=-1;grade(d,0,'Пропуск',0)}
    if(d.t>=DLEN&&!d.sent){d.sent=true;Net.toHost({t:'aend',s:d.s})}}
  // усі повертаються до танцюристів
  if(!P.down){const tx=d.mine?d.e.pos.x:(d.p.pos.x+d.e.pos.x)/2,tz=d.mine?d.e.pos.z:(d.p.pos.z+d.e.pos.z)/2;S.yaw+=angD(atan2(tx-P.pos.x,tz-P.pos.z),S.yaw)*FLT(dt,5);S.pitch=lerp(S.pitch,.08,FLT(dt,5));P.ry=S.yaw}}
/* --- головний --- */
function startDuel(p,e){const a=atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z),q={x:p.pos.x+sin(a)*1.95,z:p.pos.z+cos(a)*1.95};bound(q);emit({t:'duel',id:p.id,e:e.i,x:round2(q.x),z:round2(q.z)})}
function duelHost(dt){const d=S.duel,{p,e}=d,k=FLT(dt,5);
  e.st='rest';e.t=0;const far=hypot(d.x-e.pos.x,d.z-e.pos.z);e.speed=far>.12?3:0;e.pos.x=lerp(e.pos.x,d.x,k);e.pos.z=lerp(e.pos.z,d.z,k);e.ry+=angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry)*FLT(dt,8);
  const mx=(p.pos.x+d.x)/2,mz=(p.pos.z+d.z)/2;for(const o of ES)if(o!==e&&here(o)){o.speed=0;const q=hypot(o.pos.x-mx,o.pos.z-mz),a=q>.01?atan2(o.pos.x-mx,o.pos.z-mz):o.i;o.ry+=angD(a+PI,o.ry)*FLT(dt,6);if(q<2.7){o.pos.x+=sin(a)*2.6*dt;o.pos.z+=cos(a)*2.6*dt;o.speed=2;bound(o.pos)}}
  if(!PLS.has(p.id)||!alive(p))return closeDuel(null);if((d.wait+=dt)>DLEN+3)closeDuel(false)}
function closeDuel(win){const d=S.duel;if(!d)return;const {p,e}=d,s=p.ch.e,el=d.wait;for(const q of all())for(const k of ['hA','hQ','hE','hP','hF','hHs'])q[k]+=el; // пауза не з'їдає перезарядку
  const m={t:'duelEnd',id:p.id,win};if(win===false){const hp=max(1,round2(p.hp-s.lose));m.d=round2(p.hp-hp);m.hp=hp}emit(m);if(win)hurtEnemy(e,s.win,true,p.id)}
/* --- танець --- */
function auraMove(b,o=0){const s=sin(b*PI),c=abs(cos(b*PI)),q=sin(b*PI/2),u=((b%4)+4)%4,bob={by:[0,-.03-.06*c,0],kL:[.25+.25*c,0,0],kR:[.25+.25*c,0,0],lL:[-.14-.1*c,0,.16],lR:[-.14-.1*c,0,-.16]};
  if(b<4)return {turn:0,x:{...bob,aR:[-1.5,0,.05+.1*s],eR:[-.05,0,0],aL:[-.35,0,.75],eL:[-1.5,0,0],hd:[-.15,0,.1*s]}}; // виклик: показує на суперника
  switch(((b/4|0)+o)%6){
    case 0:return {turn:0,x:{...bob,aL:[-1.35+.4*s,0,-.3],aR:[-1.35-.4*s,0,.3],eL:[-1.15-.5*s,0,0],eR:[-1.15+.5*s,0,0],sp:[.08,.18*q,.14*q],hd:[.05,-.15*q,-.1*q]}}; // «веслує»
    case 1:return {turn:0,x:{by:[0,-.03-.05*c,0],lL:[-1.05*max(0,s),0,.12],kL:[1.35*max(0,s)+.1,0,0],lR:[-1.05*max(0,-s),0,-.12],kR:[1.35*max(0,-s)+.1,0,0],aL:[-1.1-.9*max(0,-s),0,.3],aR:[-1.1-.9*max(0,s),0,-.3],eL:[-1.3,0,0],eR:[-1.3,0,0],bd:[0,.22*s,0]}}; // коліна вгору
    case 2:{const L=u<2,h=min(1,(u%2)*5);return {turn:0,x:{...bob,aL:L?[-2.2*h,0,-.5]:[-1.4*h,0,1.45*h],eL:L?[-1.9*h,0,0]:[0,0,0],aR:L?[-1.4*h,0,-1.45*h]:[-2.2*h,0,.5],eR:L?[0,0,0]:[-1.9*h,0,0],hd:[.45*h,(L?.5:-.5)*h,0],sp:[.15*h,(L?.25:-.25)*h,(L?-.15:.15)*h]}}} // деб
    case 3:return {turn:0,x:{...bob,aL:[-2.6,0,.45+.3*q],aR:[-2.6,0,-.45+.3*q],eL:[-.6-.4*s,0,0],eR:[-.6+.4*s,0,0],sp:[-.05,0,-.2*q],bd:[0,.2*q,.08*q]}}; // хвиля
    case 4:return {turn:smooth(0,3.2,u)*2*PI,x:{...bob,aL:[-.4,0,1.25],aR:[-.4,0,-1.25],eL:[-.5,0,0],eR:[-.5,0,0],lL:[-.1,0,.1],lR:[-.45*c,0,-.1],kR:[.9*c,0,0]}}; // оберт
    default:return {turn:0,x:{...bob,aL:[.35-.5*max(0,s),0,.55+.35*c],aR:[.35-.5*max(0,-s),0,-.55-.35*c],eL:[-1.5,0,0],eR:[-1.5,0,0],sp:[-.14+.1*c,.3*q,0],hd:[-.2+.2*c,-.2*q,.1*q]}} // плечі й лікті
  }}
const watching=()=>{const c=abs(cos(dBeat(S.duel)*PI));return {hd:[.14*c,0,0],by:[0,-.02*c,0],kL:[.1+.1*c,0,0],kR:[.1+.1*c,0,0]}};
/* --- камера й екран --- */
function duelCam(dt){const d=S.duel,mx=(d.p.pos.x+d.e.pos.x)/2,mz=(d.p.pos.z+d.e.pos.z)/2,a=atan2(d.e.pos.x-d.p.pos.x,d.e.pos.z-d.p.pos.z)+PI/2;d.side??=(sin(a)*mx+cos(a)*mz>0?-1:1);
  const b=dBeat(d),r=(cam.aspect<.8?6.2:3.9)-(calm?0:.18*(1-b%1)**2),w=a+(d.side<0?PI:0)+(calm?0:.35*sin(d.t*.45));look.set(mx,.98,mz);const y=1.35;
  const q=new T.Vector3(mx+sin(w)*r,y,mz+cos(w)*r);if(!d.cut){d.cut=true;cam.position.copy(q)}else cam.position.lerp(q,FLT(dt,7));cam.lookAt(look);if(!calm)cam.rotateZ(.025*sin(b*PI/2))}
function duelUI(){const d=S.duel,B=$('duel'),on=!!d&&S.mode=='play';if(B.hidden===on){B.hidden=!on;document.body.classList.toggle('duel',on)}if(!on)return;
  const b=dBeat(d),gone=DUEL.notes.filter(q=>q<=b).length/DUEL.notes.length,es=DUEL.need*gone;put('duA',d.p.name);put('duB',foeName(d.e));$('duP').style.width=d.s*100+'%';$('duE').style.width=es*100+'%';B.classList.toggle('lead',d.s>=es);
  const c=$('duL');c.hidden=!d.mine;$('duel').style.setProperty('--b',calm?.3:((1-b%1)**2).toFixed(2));put('duT',!d.mine?'':b<4?(touch?'Торкайся екрана, коли нота в колі':'Тисни ПРОБІЛ, коли нота в колі'):d.tt>0?d.txt:'');$('duT').className=d.tt>0&&b>=4?(d.txt=='Ідеально!'?'top':d.bad>0?'bad':'ok'):'';if(!d.mine)return;
  const g=c.getContext('2d'),W=c.width,H=c.height,x0=130,sp=150,y=H/2;g.clearRect(0,0,W,H);g.fillStyle='#120a1fd8';g.beginPath();g.roundRect(0,y-46,W,92,46);g.fill();
  for(let i=Math.ceil(b);i<b+6;i++){g.fillStyle='#ffffff20';g.fillRect(x0+(i-b)*sp-1,y-34,2,68)}
  const pr=1-b%1;g.lineWidth=7;g.strokeStyle=d.tt>.3&&d.bad<=0?'#b7ee3a':'#fff6ea';g.beginPath();g.arc(x0,y,36+3*pr*pr,0,7);g.stroke();
  for(const n of d.notes){const x=x0+(n.b-b)*sp;if(x<-40||x>W+40)continue;if(n.st>0){const q=(d.t-n.at)/.25;if(q<1){g.globalAlpha=1-q;g.lineWidth=6;g.strokeStyle=n.st==2?'#b7ee3a':'#c79bff';g.beginPath();g.arc(x0,y,30+34*q,0,7);g.stroke();g.globalAlpha=1}continue}
    g.globalAlpha=n.st<0?.3:1;g.fillStyle=n.st<0?'#ff6a50':n.b%1?'#ffb02e':'#c79bff';g.beginPath();g.arc(x,y,24,0,7);g.fill();g.fillStyle='#ffffffb0';g.beginPath();g.arc(x-7,y-8,6,0,7);g.fill();g.globalAlpha=1}}
