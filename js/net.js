/* ============ МЕРЕЖА ============
   «Один гравець — головний»: браузер того, хто створив гру, є сервером. Усі інші з'єднуються напряму з ним (WebRTC).
   PeerJS лише знаходить гру за кодом. Два канали: ev — події (надійно й по порядку), st — позиції (без черги). */
const NET_VER=34,NET_PREFIX='coop-test-splim-',cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,14)||'Гравець';
const Net={role:'solo',peer:null,code:'',links:new Map(),host:null,seq:1,acc:0,ping:0,rtt:0,
  make(id){return id?new Peer(id,{debug:0,...(window.PEER_OPTS||{})}):new Peer({debug:0,...(window.PEER_OPTS||{})})},
  send(c,m){if(c?.open)try{c.send(m)}catch{}},
  broadcast(m,except){if(this.role=='host')for(const l of this.links.values())if(l.id!==except)this.send(l.ev,m)},
  toHost(m){if(S.host)intent(P,m);else this.send(this.host?.ev,m)},
  lobby(){return {t:'lobby',ps:all().map(p=>[p.id,p.name,p.ch.id])}},
  /* --- головний --- */
  create(tries=0){this.close();this.role='host';S.host=true;const code=String(100000+Math.floor(Math.random()*900000)),pe=this.peer=this.make(NET_PREFIX+code);let up=false;ui.note('Створюю гру…');
    const slow=setTimeout(()=>{if(!up&&this.peer===pe)this.fail('Сервер PeerJS не відповідає. Перевір інтернет і спробуй ще раз.')},14000);
    pe.on('open',()=>{if(this.peer!==pe)return;clearTimeout(slow);if(up)return;up=true;this.code=code;S.mode='lobby';ui.show('lobby')});
    pe.on('connection',c=>this.accept(c));
    pe.on('disconnected',()=>{if(this.peer===pe&&up)setTimeout(()=>{if(this.peer===pe&&pe.disconnected&&!pe.destroyed)pe.reconnect()},1500)});
    pe.on('error',e=>{if(this.peer!==pe)return;if(e.type=='unavailable-id'&&!up&&tries<4){clearTimeout(slow);this.create(tries+1)}else if(!up){clearTimeout(slow);this.fail(this.why(e))}})},
  accept(c){
    if(c.label=='st'){const l=this.links.get(c.peer);if(!l){c.close();return}l.st=c;c.on('data',m=>this.pose(l,m));return}
    const l={ev:c,st:null,id:null,last:performance.now()};
    c.on('data',m=>{if(!m||typeof m!='object')return;l.last=performance.now();if(m.t=='k'){if(Number.isFinite(m.c))this.send(c,{t:'k',c:m.c});return}
      if(l.id==null){if(m.t!='hello')return;
        const no=m.v!==NET_VER?'У вас різні версії гри. Оновіть сторінку.':PLS.size>=CFG.maxPlayers?`Гра повна: максимум ${CFG.maxPlayers} гравців.`:null;if(no){this.send(c,{t:'no',why:no});setTimeout(()=>c.close(),800);return}
        l.id=this.seq++;this.links.set(c.peer,l);const p=addPL(l.id,cleanName(m.name),m.ch);this.send(c,{t:'welcome',id:l.id,code:this.code});this.sync();
        if(S.mode=='play'||S.mode=='over'){scaleHP(PLS.size);const at=inTown()?spawnAt(S.fire,PLS.size-1):[-9,0];p.pos.set(at[0],0,at[1]);p.hx=p.hz=null;const sp={};for(const q of all())sp[q.id]=[+q.pos.x.toFixed(2),+q.pos.z.toFixed(2)];this.send(c,inTown()?{...townStart(S.fire,S.lit),sp,pn:S.pn}:{t:'start',map:'arena',round:S.round,sp,n:ES.length,max:ES[0].max});for(const q of all())if(q.down)this.send(c,{t:'down',id:q.id});for(const q of all())if(q.sh>0)this.send(c,{t:'shield',id:q.id,v:q.sh,time:q.shT<1e6?round2(q.shT):0});for(const f of flights)if(f.p.fl===f)this.send(c,{t:'up',id:f.p.id,x:f.x,z:f.z,a:f.a,s:round2(f.t)});if(S.map=='square'&&S.wv){this.send(c,S.wv.boss?{t:'lin',pn:S.wv.pn,j:1}:{t:'wave',n:S.wv.n,pn:S.wv.pn,j:1});if(S.wv.br>0)this.send(c,{t:'wbreak',s:round2(S.wv.br),j:1})}if(S.duel)this.send(c,{t:'duel',k:S.duel.k,id:S.duel.p.id,e:S.duel.e.i,x:S.duel.x,z:S.duel.z,at:S.duel.t});if(S.mode=='over')this.send(c,{t:'over',win:S.win})}
        ui.toast(p.name+' у грі');return}
      const p=PLS.get(l.id);if(!p)return;
      if(m.t=='char'&&S.mode=='lobby'){setChar(p,m.ch);this.sync()}else if(m.t=='anim'||m.t=='punch'||m.t=='fire'&&Array.isArray(m.o)&&Array.isArray(m.v)&&m.o.length==3&&m.v.length==3||m.t=='q'||m.t=='e'||m.t=='r'||m.t=='dodge'||m.t=='rest'||m.t=='aura'||m.t=='aend'||m.t=='mash'||m.t=='free')intent(p,m)});
    const bye=()=>{if(l.id==null||this.links.get(c.peer)!==l)return;this.links.delete(c.peer);const p=PLS.get(l.id);if(p)ui.toast(p.name+' вийшов з гри');dropPL(l.id);this.sync();if(S.mode=='play'){scaleHP(PLS.size);teamDown()}};
    c.on('close',bye);c.on('error',bye);l.bye=bye},
  // позиція гостя: головний перевіряє, що ніхто не рухається швидше, ніж може
  pose(l,m){l.last=performance.now();const p=PLS.get(l.id);if(!p||!Array.isArray(m)||m.length<8||!m.every(Number.isFinite))return;if(S.mode!='play'||p.down||p.fl||m[7]!==S.round)return;
    const [ct,x,y,z,ry,ch,f]=m,now=performance.now()/1000,dt=min(1,now-(l.pt??now));if(l.pt!=null&&ct<=l.ct)return;l.pt=now;l.ct=ct;
    const lim=p.sk?.type=='leap'?16:p.act=='dodge'||S.time<p.hG-CFG.dodge.cd+1?4.5+13*dt:(p.sk?.type=='bike'?p.sk.s.speed:p.ch.run*1.1)*dt*1.6+1.2,b={x:p.hx??p.pos.x,z:p.hz??p.pos.z};
    if(l.r!==S.round){l.r=S.round;b.x=p.pos.x;b.z=p.pos.z}
    if(hypot(x-b.x,z-b.z)>lim){this.send(l.ev,{t:'fix',x:b.x,z:b.z});return}
    const q={x,z};bound(q);p.hx=q.x;p.hz=q.z;p.buf.push(ct,[q.x,clamp(y,0,3),q.z,ry]);p.fKey=!!f;if(ch<0)p.charge=-1;else if(p.charge<0)p.charge=0},
  sync(){this.broadcast(this.lobby());ui.lobby()},
  /* --- гість --- */
  join(code){code=String(code).replace(/\D/g,'');if(code.length!=6){ui.note('Код гри — шість цифр.');return}
    this.close();this.role='guest';S.host=false;this.code=code;const pe=this.peer=this.make();let ok=false;ui.note('Шукаю гру…');
    const slow=setTimeout(()=>{if(!ok&&this.peer===pe)this.fail('Не вдалося з’єднатися. Перевір код; якщо він правильний, пряме з’єднання може блокувати мережа одного з вас.')},20000);
    pe.on('error',e=>{if(this.peer===pe&&!ok){clearTimeout(slow);this.fail(this.why(e))}});
    pe.on('open',()=>{if(this.peer!==pe||this.host)return;const id=NET_PREFIX+code,ev=pe.connect(id,{label:'ev',reliable:true,serialization:'json'}),h=this.host={ev,st:null,last:performance.now()};
      ev.on('open',()=>this.send(ev,{t:'hello',v:NET_VER,name:P.name,ch:P.ch.id}));
      ev.on('data',m=>{if(this.host!==h||!m)return;h.last=performance.now();if(m.t=='k'){if(m.c)this.rtt=h.last-m.c;return}
        if(m.t=='no'){clearTimeout(slow);ok=true;this.fail(m.why);return}
        if(m.t=='welcome'){ok=true;clearTimeout(slow);const {name,ch}=P;dropPL(P.id);P=addPL(m.id,name,ch.id);h.st=pe.connect(id,{label:'st',reliable:false,serialization:'json'});h.st.on('data',s=>this.snap(s));S.mode='lobby';ui.show('lobby');return}
        if(m.t=='lobby'){const ids=new Set(m.ps.map(q=>q[0]));for(const p of all())if(!ids.has(p.id)&&p!==P){ui.toast(p.name+' вийшов з гри');dropPL(p.id)}for(const [i,n,c] of m.ps){const p=PLS.get(i);if(!p)addPL(i,cleanName(n),c);else if(p!==P&&S.mode=='lobby')setChar(p,c)}const o=new Map(PLS);PLS.clear();for(const [i] of m.ps)PLS.set(i,o.get(i));ui.lobby();return}
        if(m.t=='tolobby'){toLobby();return}if(m.t=='fix'){P.pos.x=m.x;P.pos.z=m.z;return}if(m.t=='start')S.round=m.round??S.round;onEvent(m)});
      ev.on('close',()=>{if(this.host===h)this.fail('Головний гравець вийшов, гру закрито.')})})},
  snap(m){if(!m||m.t!='s'||S.mode!='play'&&S.mode!='over'||m.r!==S.round)return;if(m.h<=(this.lastH??0))return;this.lastH=m.h;
    m.e.forEach(([i,...q])=>{const e=ES[i];if(!e)return;e.buf.push(m.h,[q[0],q[13]||0,q[1],q[2]]);e.hp=q[3];e.max=q[4];if(e.st!==q[5]){if(q[5]=='strike')noise(.1,1300,.35);e.st=q[5]}e.stun=q[6];e.side=q[7];e.speed=q[8];e.gone=q[9]||0;e.aw=!!q[10];if(e.boss){e.bar=q[11]||0;e.ph=q[12]||0;e.rage=q[14]||0}});
    for(const q of m.p){const p=PLS.get(q[0]);if(!p)continue;p.hp=q[5];p.rev=q[7];p.dh=q[11]||0;p.sh=min(p.sh,q[10]??p.sh);if(p!==P){p.buf.push(m.h,[q[1],q[2],q[3],q[4]]);if(q[6]<0)p.charge=-1;else if(p.charge<0)p.charge=q[6];p.fKey=!!q[8];if(!q[9]&&p.down){p.down=false}}}},
  why(e){return e.type=='peer-unavailable'?'Гри з таким кодом немає. Перевір цифри або попроси новий код.':e.type=='browser-incompatible'?'Цей браузер не підтримує гру з друзями.':'Немає зв’язку із сервером PeerJS. Якщо гру відкрито всередині Claude, кооператив тут заблоковано: грайте з окремого сайту.'},
  fail(t){this.close();toMenu('friends');ui.note(t)},
  close(){const pe=this.peer;this.peer=this.host=null;this.links.clear();this.role='solo';this.code='';S.host=true;this.lastH=this.rtt=0;if(pe)try{pe.destroy()}catch{}},
  // спокійних ворогів шлемо рідше: у місті їх багато, а стоять вони на місці
  hot(e){return !e.home||e.aw&&(live(e)||e.hit>-1)||e.back||e.stun>0||(this.n+e.i)%10==0},n:0,
  tick(dt){
    if(this.role=='solo')return;this.acc+=dt;this.ping+=dt;const now=performance.now();
    if(this.ping>1){this.ping=0;if(this.role=='host'){this.broadcast({t:'k'});for(const l of [...this.links.values()])if(now-l.last>12000){l.bye();try{l.ev.close()}catch{}}}else if(this.host){this.send(this.host.ev,{t:'k',c:now});if(now-this.host.last>12000&&S.mode!='menu')this.fail('Зв’язок із головним гравцем утрачено.')}}
    if(this.acc<.05)return;this.acc%=.05;this.n++;const f=x=>+x.toFixed(3);
    if(this.role=='guest'){if(S.mode=='play'&&!P.down&&!P.fl)this.send(this.host?.st,[f(now/1000),f(P.pos.x),f(P.pos.y),f(P.pos.z),f(P.ry),P.charge>=0?1:-1,P.fKey?1:0,S.round])}
    else if(S.mode=='play'||S.mode=='over'){const m={t:'s',r:S.round,h:f(now/1000),e:ES.filter(e=>this.hot(e)).map(e=>[e.i,f(e.pos.x),f(e.pos.z),f(e.ry),e.hp,e.max,e.st,f(e.stun),e.side,f(e.speed),f(e.gone||0),e.aw?1:0,...(e.boss?[e.bar||0,e.ph||0,f(e.pos.y),e.rage||0]:[])]),p:all().map(p=>[p.id,f(p.pos.x),f(p.pos.y),f(p.pos.z),f(p.ry),round2(p.hp),p.charge>=0?f(p.charge):-1,f(p.rev),p.fKey?1:0,p.down?1:0,p.shT>0?p.sh:0,Math.round(p.dh||0)])};for(const l of this.links.values())this.send(l.st,m)}}
};
