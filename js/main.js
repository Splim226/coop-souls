/* ============ МЕНЮ, КНОПКИ, ЦИКЛ ============ */
const ICON={
  dodge:'<path d="M37 27a13 13 0 1 1-4-11" fill="none" stroke="#bfe3ff" stroke-width="5" stroke-linecap="round"/><path d="M37 7v12H25z" fill="#bfe3ff"/><circle cx="24" cy="26" r="4.5" fill="#fff6ea"/>',
  pouch:'<g transform="rotate(-24 24 24)"><rect x="5" y="14" width="38" height="20" rx="8" fill="#fff6ea"/><path d="M12 15v18M36 15v18" stroke="#c9bfae" stroke-width="2" stroke-dasharray="3 2"/></g>',
  down:'<path d="M24 40 8 22h9V6h14v16h9z" fill="#ff8f1f"/><path d="M4 43h40" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/>',
  sword:'<path d="M40 5 36 18 19 34l-5-5L30 12z" fill="#d8d2cc" stroke="#7c746e" stroke-width="1.4"/><path d="M38 7 17 31" stroke="#8f8780" stroke-width="1.6"/><path d="M10 24q0 6 4 9t10 5" fill="none" stroke="#b9b2ac" stroke-width="4" stroke-linecap="round"/><path d="m14 34-7 7" stroke="#c4121c" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="32" r="4.2" fill="#e01522"/>',
  bike:'<g fill="none" stroke="#c9ced8" stroke-width="4"><circle cx="10.5" cy="34" r="7.5"/><circle cx="37.5" cy="34" r="7.5"/></g><path d="M31 10l7 23M27 9h7" fill="none" stroke="#c9ced8" stroke-width="3" stroke-linecap="round"/><path d="M3 15l13 3 9-3 6-1 5 7-5 9H16l-5-7z" fill="#f4661b"/><path d="M10 17.5l7 2.5 9-3.5" fill="none" stroke="#141416" stroke-width="3.4" stroke-linecap="round"/><path d="M10.500 34l12-5" stroke="#e7e9ec" stroke-width="3" stroke-linecap="round"/><path d="M33 20l10 4" stroke="#f4661b" stroke-width="3" stroke-linecap="round"/>',
  shieldh:'<path d="M24 4q7 6 17 7 1 23-17 34Q6 34 7 11q10-1 17-7z" fill="#a80d14" stroke="#cfc8c2" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 35C10 25 13 15 19 15q4 0 5 4 1-4 5-4c6 0 9 10-5 20z" fill="#f0202c" stroke="#ece6e0" stroke-width="1.6"/>',
  wheel:'<circle cx="24" cy="24" r="17" fill="#17191f" stroke="#3a3f4c" stroke-width="7"/><path d="M8 30a17 17 0 0 0 32 0" fill="none" stroke="#ff9d1c" stroke-width="7"/><path d="M24 24 33 11" stroke="#b7ee3a" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="24" r="3.4" fill="#b7ee3a"/>',
  minigun:'<g fill="none" stroke="#c9ced8" stroke-width="3.2" stroke-linecap="round"><path d="M18 30 40 12M21 33 43 15M15 27 37 9"/></g><path d="m30 13 8 9M24 18l8 9" stroke="#6d7480" stroke-width="3.4"/><path d="m6 31 11-9 9 10-11 9z" fill="#5b7391" stroke="#c9ced8" stroke-width="1.8"/><path d="M8 30Q2 36 6 43" fill="none" stroke="#d3a63f" stroke-width="4.4" stroke-dasharray="2.4 1.6"/>',
  shell:'<g transform="rotate(38 24 24)"><path d="M16 45V18h16v27z" fill="#5a5d63"/><path d="M16 18.5Q17 6 24 2q7 4 8 16.5z" fill="#d6a844"/><path d="M15 36h18v5H15z" fill="#c8704a"/><path d="M19 45V19" stroke="#8b8f97" stroke-width="2"/></g>',
  ward:'<circle cx="24" cy="24" r="20" fill="#8fc4ff30" stroke="#8fc4ff" stroke-width="2.4"/><path d="M24 9 36 13v10q0 10-12 16Q12 33 12 23V13z" fill="#5b7391" stroke="#e8f2ff" stroke-width="2"/><path d="M24 17v14M17 24h14" stroke="#a6f08e" stroke-width="4.6"/>',
  pistol:'<path d="M5 12h36q2 0 2 2v7h-5l-3 3 5 16H27l-5-14h-8v-4H5z" fill="#3a3e46" stroke="#aeb4bf" stroke-width="2" stroke-linejoin="round"/><path d="M6 17h36M33 12v5M37 12v5" stroke="#aeb4bf" stroke-width="1.6"/>',
  rpg:'<path d="m18 22 16 16" stroke="#8a4a22" stroke-width="7"/><path d="m33 37 8 6 2-2-6-8z" fill="#5b616c"/><path d="M4 4q10 0 14 7l5 9-3 3-9-5Q4 14 4 4z" fill="#8a9250" stroke="#d2d8a0" stroke-width="1.4"/><path d="m19 21 6 6" stroke="#5b616c" stroke-width="6"/><path d="m24 31-5 6" stroke="#8a4a22" stroke-width="4" stroke-linecap="round"/>',
  aura:'<circle cx="24" cy="24" r="19" fill="#c79bff33" stroke="#c79bff" stroke-width="2.4" stroke-dasharray="5 4"/><circle cx="26" cy="11" r="4.4" fill="#fff6ea"/><path d="m12 13 9 6 7-1 8-7M23 19l-1 9-7 9M22 28l8 3 1 8" fill="none" stroke="#fff6ea" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  star:'<path d="M24 5 40.5 33.5h-33zM24 43 7.5 14.5h33z" fill="none" stroke="#4f7dff" stroke-width="4.5" stroke-linejoin="round"/>',
  dish:'<circle cx="24" cy="24" r="19" fill="#f4f2ee"/><circle cx="24" cy="24" r="12" fill="#fff" stroke="#d5d0c6" stroke-width="1.5"/><g fill="#b4622a"><ellipse cx="21" cy="21" rx="6" ry="3" transform="rotate(-30 21 21)"/><ellipse cx="28" cy="27" rx="5" ry="2.4" transform="rotate(-30 28 27)"/><circle cx="19" cy="29" r="1.8"/><circle cx="30" cy="18" r="1.6"/><circle cx="38" cy="22" r="1.3"/></g>',
  beer:'<rect x="20" y="3" width="8" height="5" rx="1.5" fill="#1fa04c"/><path d="M21 9h6q0 6 5 10 2 2 2 5v17q0 4-4 4H18q-4 0-4-4V24q0-3 2-5 5-4 5-10z" fill="#9a4a1a"/><rect x="14" y="25" width="20" height="13" fill="#f4f3ee"/><rect x="14" y="29" width="20" height="5" fill="#157a38"/>',
  plate:'<ellipse cx="24" cy="24" rx="20" ry="19" fill="#f6f5f1"/><ellipse cx="24" cy="24" rx="16.5" ry="15.5" fill="none" stroke="#3b66b8" stroke-width="1.8"/><ellipse cx="24" cy="25" rx="10.5" ry="9.5" fill="#d9dbe2"/><path d="M14 15q5-5 11-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  sponge:'<rect x="6" y="13" width="36" height="18" rx="5" fill="#e8352f"/><path d="M6 27h36v4q0 5-5 5H11q-5 0-5-5z" fill="#8f1512"/><g fill="#a51613"><circle cx="14" cy="19" r="2"/><circle cx="23" cy="23" r="1.7"/><circle cx="31" cy="18" r="2.2"/><circle cx="37" cy="23" r="1.5"/></g>',
  roll:'<path d="M5 24h38v8q0 9-19 9T5 32z" fill="#d9923f"/><ellipse cx="24" cy="22" rx="20" ry="14" fill="#fff3dc"/><path d="M10 30q1 7 3 7t3-6M31 32q1 7 3 6t3-8" fill="#fff3dc"/><path d="M24 22q3-3 6 0t-5 6q-9 1-10-5t9-8 13 7" fill="none" stroke="#7a3b1b" stroke-width="3" stroke-linecap="round"/>',
  phonk:'<path d="M17 34V11l22-5v23" fill="none" stroke="#c79bff" stroke-width="4"/><path d="M17 18l22-5" stroke="#c79bff" stroke-width="4"/><ellipse cx="12" cy="35" rx="7" ry="5.5" fill="#fff6ea"/><ellipse cx="34" cy="30" rx="7" ry="5.5" fill="#fff6ea"/>',
  sandwich:'<path d="M7 17q0-9 17-9t17 9l-2 4H9z" fill="#e2b26e"/><path d="M5 24q5 5 9 1t10 1 10-1 9-1l-3-4H8z" fill="#9ccb52"/><path d="M9 27h30v4H9z" fill="#e2552c"/><path d="M8 32h32l-2 8H10z" fill="#d39c55"/>',
  fist:'<path d="M10 19q0-5 5-5t4-3 5 0 5 1 5 2q6 1 6 8v7q0 11-12 11H22Q11 40 10 29z" fill="#e3ae8d"/><path d="M19 14v9M26 14v9M33 16v8M12 27q9 3 14-2" fill="none" stroke="#8a5a42" stroke-width="2.4" stroke-linecap="round"/>',
  jar:'<rect x="12" y="6" width="24" height="7" rx="2.5" fill="#d6ab3c"/><path d="M13 15h22q3 3 3 7v15q0 5-5 5H15q-5 0-5-5V22q0-4 3-7z" fill="#a8604f"/><path d="M10 23q7-4 14 0t14 0v-2q0-4-3-6H13q-3 2-3 6z" fill="#e3c98d"/><path d="M16 31h7M27 29l5 3M19 37h9" stroke="#e0b0a0" stroke-width="3" stroke-linecap="round"/>',
  mic:'<path d="m20 25 5 5-15 15-6-6z" fill="#7f9cf0"/><circle cx="30" cy="17" r="12" fill="#fff6ea"/><path d="m21 10 16 16M27 6l14 14M19 17l12 12" stroke="#1d1614" stroke-width="1.6"/>',
};
const DODGE_INFO={type:'dodge',name:'Перекат',about:'ухилитися від удару'};
// що зараз говорить персонаж: реп або п'яне бурмотіння
const speech=p=>{const l=p.ch.e.lines,t=p.rap||p.slur;return l&&t>0?l[min(l.length-1,(p.ch.e.time-t)/p.ch.e.time*l.length|0)]:''};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const svg=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[k]||''}</svg>`; // лише власні іконки гри
const put=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
const store={get:k=>{try{return localStorage.getItem('coop.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('coop.'+k,v)}catch{}}};

const ui={
  note(t){put('note',t||'')},
  toast(t){const e=el('div','toast',t);$('toasts').append(e);setTimeout(()=>e.remove(),3200)},
  // темна заставка з написом: назва місця, загибель, відпочинок
  banner(t,s=3){const f=$('ban');put('ban',t);f.style.animation='none';void f.offsetWidth;f.style.animation=`ban ${s}s ease-out forwards`}, // напис без затемнення
  fade(t,s=1.6){const f=$('fade');put('fadeT',t);f.style.animation='none';void f.offsetWidth;f.style.animation=`fade ${s}s ease-out forwards`},
  // вибір місця гри
  maps(){const m=pickedMap(),s=isLoc(m)&&readSave(m);for(const b of $('mapsB').children)b.setAttribute('aria-pressed',b.dataset.map==m);$('saveR').hidden=!s;if(s)put('saveT','Збережено: '+(LOCS[m].fires[s.k]?.name||'початок')+(s.boss?(m=='square'?'. Площу захищено':'. Боса переможено'):''))},
  // сторінки меню: main — головна, solo — грати самому, friends — грати з друзями, set — налаштування
  scr(s){S.scr=s;menuRy=.35;ui.note('');ui.show('menu');$('menu').scrollTop=0},
  show(m){const s=m=='menu'?S.scr:m=='lobby'?'lobby':'',on=(id,...L)=>{$(id).hidden=!L.includes(s)};$('menu').hidden=!s;on('main','main');on('top','solo','friends','set','lobby');on('chars','solo','friends','lobby');on('kit','solo','friends');on('solo','solo');on('home','friends');on('setP','set');on('lobby','lobby');$('back').hidden=s=='lobby';put('scT',{solo:'Грати самому',friends:'Грати з друзями',set:'Налаштування',lobby:'Збір команди'}[s]||'');
    $('maps').hidden=!(s=='solo'||s=='lobby'&&S.host);ui.maps();$('hud').hidden=!(m=='play');$('end').hidden=true;$('tags3d').hidden=m=='menu';document.body.dataset.m=m;document.body.dataset.s=s;
    if(m=='lobby'){ui.note('');put('code',Net.code.slice(0,3)+' '+Net.code.slice(3));ui.lobby()}if(m=='play'){ui.skills();document.activeElement?.blur()}},
  // картки персонажів
  chars(){const box=$('chars');box.replaceChildren(...Object.entries(ROLES).flatMap(([r,t])=>[el('h3',r,t),...CHARS.filter(c=>c.role==r).map(c=>{const b=el('button','ch');b.type='button';b.dataset.id=c.id;b.setAttribute('aria-pressed',c.id===P.ch.id);b.append(el('b','',c.name));b.onclick=()=>pick(c.id);return b})]));
    const c=P.ch;
    const d=s=>s.type=='dodge'?`раз на ${num(CFG.dodge.cd)} с`:s.type=='ward'?`+${s.heal} здоров’я щосекунди й броня ${s.armor}, ${s.time} с`:s.type=='rpg'?`${s.dmg} урону по області`:s.type=='duel'?`виграш: ${s.win} урону ворогу; програш: −${s.lose} здоров’я`:s.type=='block'?`витримує ${s.hp} урону, повне відновлення ${s.rest} с`:s.type=='bike'?`їде ${s.time} с`:s.type=='wheel'?`ворог, на якого дивишся, зникає назавжди. ${Math.round(s.chance*100)}%: +${s.bonus} урону на ${s.hits} удари; інакше до −${max(...s.lose)} здоров’я`:s.type=='lick'?`×${s.mult} швидкість атаки, ${s.time} с`:s.type=='beer'?`${s.count} пляшки, діє ${s.time} с`:s.type=='rolls'?`+${s.heal} здоров’я, ${s.count} штук`:s.type=='dance'?`повне здоров’я за ${s.time} с`:s.type=='fists'?`${num(s.dmg)} урону кожному, ${s.time} с`:s.dmg?`${num(s.dmg)} урону`:s.bonus?`+${Math.round(s.bonus*100)}% урону, ${s.time} с`:s.shield?`${s.shield} броні`+(s.time?` на ${s.time} с`:'')+(s.cd?'':', без перезарядки'):'';
    $('kit').replaceChildren(...[['ЛКМ',c.attack],...(c.charged?[[num(c.charged.charge)+' с',c.charged]]:[]),...(c.r?[['ПКМ',c.r]]:[]),['Q',c.q],['E',c.e],['Пробіл',DODGE_INFO]].flatMap(([k,s])=>{const dd=el('dd');dd.append(el('b','',s.name),` ${s.about}. `,el('em','',d(s)+(s.stun?`, оглушення ${num(s.stun)} с`:'')));return [el('dt','',k),dd]}))},
  lobby(){if(S.mode!='lobby')return;const L=all(),h=S.host;$('roster').replaceChildren(...Array.from({length:min(L.length+1,CFG.maxPlayers)},(_,i)=>{const p=L[i],li=el('li',p?(p===P?'me':''):'free');li.append(el('b','',p?p.name:'Вільних місць: '+(CFG.maxPlayers-L.length)),el('span','',p?ROLES[p.ch.role]+': '+p.ch.name+(p.id===0?' · головний':''):''));return li}));
    put('count',`${L.length} з ${CFG.maxPlayers}`);$('begin').hidden=!h;$('wait').hidden=h;put('begin',L.length>1?'Почати бій':'Почати без друзів')},
  skills(){const c=P.ch;$('sA').dataset.f='';$('sR').hidden=!c.r;for(const [id,k,s] of [['sS','Пробіл',{name:'Перекат',icon:'dodge'}],['sA','ЛКМ',c.attack],...(c.r?[['sR','ПКМ',c.r]]:[]),['sQ','Q',c.q],['sE','E',c.e]]){const b=$(id);b.innerHTML=`<kbd>${k}</kbd>${svg(s.icon)}<b></b><u></u><em></em>`;b.querySelector('b').textContent=s.name;b.querySelector('b').classList.toggle('long',s.name.length>11);b.setAttribute('aria-label',s.name)}},
  hud(){
    const F=bossOn()?BS:E,FB=bossOn();$('foe').classList.toggle('boss',!!FB);$('foeS').style.width=FB?clamp(F.bar/(F.dog?F.max*DOG.belly.hp:BOSS.armor.hp))*100+'%':0;$('foe').style.visibility=!FB&&inTown()&&!(here(E)&&!E.boss&&d2(E.pos,P.pos)<(E.aw?26:15))?'hidden':'';put('foeT',foeName(F));put('foeN',(FB&&F.bar>0?(F.dog?'Живіт ':'Броня ')+num(Math.ceil(F.bar))+' · ':'')+num(max(0,F.hp))+' / '+num(F.max));$('foeB').style.width=max(0,F.hp)/F.max*100+'%';put('meN',num(P.dance>0?Math.round(P.hp):max(0,P.hp))+' / '+P.ch.hp);$('meB').style.width=clamp(P.hp/P.ch.hp)*100+'%';
    const tg=[],ar=armorOf(P);if(ar)tg.push(`Аура: −${ar} урону`);if(P.act=='block')tg.push(`Щит ${Math.ceil(P.gd)} з ${P.ch.r.hp}`);if(P.act=='bike')tg.push(`Пітбайк ${Math.ceil(max(0,P.actS.time-P.t))} с`);if(P.boost>0)tg.push(`+${P.ch.e.bonus} урону: ударів ${P.boost}`);if(P.haste>0)tg.push(`Швидкість ×${P.ch.q.mult}: ${num(P.haste)} с`);if(P.wet>0)tg.push(S.map=='village'?'Слизька калюжа: повільніше':'Липкий сік: повільніше');if(F.lady&&bossOn()){if(F.rage)tg.push('Соломія розлючена: атакує частіше');if(F.st=='cocoon'||F.st=='rise')tg.push('У коконі: невразлива');if(F.st=='out')tg.push('Крила погасли: +50% урону')}if(F.kal&&bossOn()){if(F.st=='sit')tg.push('Видихався: +50% урону');if(F.ph)tg.push('Друга стадія')}if(P.smo>0)tg.push(`Задушило: ${num(P.smo)} с`);else if(P.dh>=KAL.duh.slowAt)tg.push('Душно: −15% швидкості');if(F.dog&&F.rage>0&&bossOn())tg.push(`Пес розлючений: +${F.rage*10}% урону`);if(F.slow<1&&F.hp>0)tg.push('Б’є повільніше');const lv=ES.filter(here).length;if(ES.length>1&&!inTown())tg.push(`Живих ворогів: ${lv} з ${ES.length}`);if(S.wv&&!S.wv.boss)tg.push(`Хвиля ${S.wv.n+1} з ${WAVES.length}`+(S.wv.br>0?'':`: ворогів ${ES.filter(live).length}`));if(F.stun>0&&F.hp>0)tg.push('Оглушений '+num(F.stun)+' с');if(F.db>0)tg.push(`+${Math.round(F.db*100)}% урону`);if(P.dance>0)tg.push(`Танцюєш ${num(P.dance)} с`);else if(helper(P.ch)){const a=aimAlly();if(a&&a!==P)tg.push('Союзник: '+a.name)}if(P.fist>0)tg.push(`${P.ch.q.name} ${num(P.fist)} с`);if(P.sh>0)tg.push(`Броня ${num(P.sh)}`+(P.shT<1e6?`, ${num(P.shT)} с`:''));const T_=$('tags'),k=tg.join('|');if(T_.dataset.k!==k){T_.dataset.k=k;T_.replaceChildren(...tg.map(x=>el('span','',x)))}
    for(const [id,v,m] of [...(P.ch.r?[['sR',P.gb?P.ch.r.rest*(1-P.gd/P.ch.r.hp):0,P.ch.r.rest]]:[]),['sS',P.dg,CFG.dodge.cd],['sQ',P.q,P.ch.q.cd],['sE',P.e,P.ch.e.cd]]){const b=$(id),u=b.querySelector('u');if(!u)continue;u.style.display=v>0?'block':'none';u.style.clipPath=`inset(${100-v/m*100}% 0 0 0 round 16px)`;const e=b.querySelector('em'),x=v>0?String(Math.ceil(v)):'';if(e.textContent!==x)e.textContent=x}
    $('sS').classList.toggle('on',P.dgF>0);$('sE').classList.toggle('on',P.rap>0||P.slur>0||P.ward>0);if(P.ch.q.type=='rolls'){const b=$('sQ').querySelector('b'),t=P.rolls>0?`${P.ch.q.name} ${P.rolls}`:P.ch.q.name;if(b.textContent!==t)b.textContent=t}$('sQ').classList.toggle('on',P.fist>0||P.haste>0||P.act=='bike');$('sR').classList.toggle('on',P.act=='block');if(P.ch.r){const b=$('sR').querySelector('b'),t=!P.gb&&P.gd<P.ch.r.hp-.5?`Щит ${Math.ceil(P.gd)}`:'Щит';if(b.textContent!==t)b.textContent=t}if(P.ch.e.type=='beer'){const b=$('sE').querySelector('b'),t=P.beers>0?`${P.ch.e.name} ${P.beers}`:P.ch.e.name;if(b.textContent!==t)b.textContent=t}const fi=P.fist>0?'1':'';if($('sA').dataset.f!==fi){$('sA').dataset.f=fi;const a=fi?{...P.ch.q,name:'Удар'}:P.ch.attack;$('sA').querySelector('svg').outerHTML=svg(a.icon);$('sA').querySelector('b').textContent=a.name}const c=P.charge,C=P.ch.charged?.charge??1e9,n=P.ch.charged?.name;$('meS').style.width=clamp(P.sh/P.ch.hp)*100+'%';$('shield').style.opacity=P.sh>0?min(1,P.shT*2)*.8:0;$('sA').classList.toggle('on',c>=C||P.boost>0);$('charge').hidden=c<.2;if(c>=.2){$('chB').style.width=min(1,c/C)*100+'%';$('charge').classList.toggle('full',c>=C);put('chT',c>=C?n+': відпускай!':n)}
    $('hurt').style.opacity=max(0,P.inv)*2;
    // команда
    const mates=all().filter(p=>p!==P),tm=$('team');if(tm.children.length!==mates.length)tm.replaceChildren(...mates.map(()=>{const li=el('li');li.append(el('span'),el('i'));return li}));mates.forEach((p,i)=>{const li=tm.children[i],t=p.name+(p.down?' лежить':'');if(li.firstChild.textContent!==t)li.firstChild.textContent=t;li.classList.toggle('down',p.down);li.classList.toggle('shd',p.sh>0);li.lastChild.style.width=(p.down?p.rev/CFG.revive.time:clamp(p.hp/p.ch.hp))*100+'%'});
    // підняти друга
    const fk=fireNear(P.pos),nd=P.down||P.fl?null:nearDown(),h=$('help'),txt=P.down?(P.rev>0?'Тебе піднімають…':inTown()&&!all().some(alive)?'Усі впали. Зараз повернетесь до костра.':'Ти лежиш. Друг може підняти тебе.'):dazeText()?dazeText():P.smo>0||nearSmo()?kalHelp():nd?(P.fKey?`Піднімаєш: ${nd.name}`:`Тримай F, щоб підняти: ${nd.name}`):fk>=0&&canAct()?S.lit[fk]?'Натисни F, щоб відпочити':'Натисни F, щоб запалити костьор':fogNear()?'Натисни F, щоб пройти крізь туман':canAct()&&gateNear(P.pos)?'Натисни F, щоб іти далі: '+LOCS[gate().to].name:bossWait()?`Чекаємо всіх ${S.map=='campus'?'на арені':'у дворі'}: ${arrived()} / ${PLS.size}`:kalHelp()||waveHelp();$('helpB').parentNode.hidden=!P.down&&!nd;h.hidden=!txt;put('helpT',txt);$('helpB').style.width=(P.down?P.rev:nd?.rev||0)/CFG.revive.time*100+'%';
    $('clickme').hidden=S.noLock||locked()||S.mode!='play'},
  tags(){for(const e of ES){if(e.boss)continue;const d=e.tag,[x,y,v]=toScreen(e.pos,2.12);if(S.mode!='play'||ES.length<2||!here(e)||!v||y<130||inTown()&&(!e.aw||d2(e.pos,P.pos)>22)){d.style.display='none';continue}d.style.display='';d.classList.toggle('cur',e===E);d.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;const t=inTown()?'':String(e.i+1);if(d.firstChild.textContent!==t)d.firstChild.textContent=t;d.lastChild.style.width=e.hp/e.max*100+'%'}
    const al=S.mode=='play'&&helper(P.ch)&&canAct()&&PLS.size>1?aimAlly():null;
    for(const p of all()){const d=p.tag,on=p!==P&&S.mode!='menu'||S.mode=='lobby';if(!on){d.style.display='none';continue}const [x,y,v]=toScreen(p.pos,p.down?.7:1.98*p.ch.scale);const say=speech(p),t=say&&p!==P?say:p.act=='wheel'?p.name+': крутить колесо':p.name;d.style.display=v?'':'none';d.classList.toggle('say',!!say&&p!==P);d.classList.toggle('down',p.down);d.classList.toggle('ally',S.mode=='play'&&p===al);d.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;if(d.firstChild.textContent!==t)d.firstChild.textContent=t;d.lastChild.style.width=S.mode=='play'?clamp(p.hp/p.ch.hp)*100+'%':'0'}
    const say=speech(P);$('rap').hidden=!say||S.mode!='play';if(say)put('rap',say)},
  end(){$('end').hidden=false;$('hud').hidden=true;put('endT',S.win?'Перемога':'Поразка');put('endP',S.win?(ES.length>1?'Усі вороги переможені.':`${CFG.enemy.name} переможений.`):ES.length>1?`Живих ворогів лишилось: ${ES.filter(live).length} з ${ES.length}.`:`У ворога лишилось ${num(E.hp)} здоров’я.`);const h=S.host;$('again').hidden=$('change').hidden=!h;$('endW').hidden=h;put('change',Net.role=='host'?'До лобі':'Змінити персонажа');document.exitPointerLock?.();if(h)$('again').focus()}
};
function pick(id){menuRy=.35;setChar(P,id);store.set('char',id);ui.chars();if(Net.role=='guest')Net.send(Net.host?.ev,{t:'char',ch:id});else if(Net.role=='host')Net.sync();ui.lobby()}
function toLobby(){endDuel();S.mode='lobby';clearField();ui.show('lobby')}
function clearField(){hideBoss();clearRolls();clearFlights();heals.length=spins.length=0;for(const s of shots)scene.remove(s.o);shots.length=hShots.length=0;for(const p of all()){freshPL(p);p.pos.y=0;ghost(p.body,false)}if(V)V.g.visible=false;menuRy=.35;setWorld('arena');document.exitPointerLock?.()}
function toMenu(scr='main'){endDuel();const {name,ch}=P;for(const p of all())dropPL(p.id);P=addPL(0,name,ch.id);S.mode='menu';clearField();S.scr=scr;ui.show('menu');ui.chars()}
function leave(scr){Net.close();toMenu(typeof scr=='string'?scr:'main');ui.note('')}

/* --- керування --- */
const turn=(dx,dy,k)=>{if(S.mode=='menu'||S.mode=='lobby'){menuRy+=dx*.01;return}if(S.duel)return;S.yaw-=dx*k;S.pitch=clamp(S.pitch+dy*k,-1.1,1.2)};
function lock(){if(S.noLock||locked())return;try{const p=cv.requestPointerLock?.();if(!cv.requestPointerLock)S.noLock=true;p?.catch?.(()=>{})}catch{S.noLock=true}}
let lockFails=0;document.addEventListener('pointerlockerror',()=>{if(S.clicked&&++lockFails>=2)S.noLock=true});document.addEventListener('pointerlockchange',()=>{if(locked())lockFails=0;else{P.charge=-1;P.held=S.rh=false}});
const typing=e=>/^(INPUT|TEXTAREA)$/.test(e.target.tagName);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||typing(e))return;if(/^(Arrow|Space)/.test(e.code)&&S.mode=='play')e.preventDefault();if(e.repeat)return;keys[e.code]=true;if(S.mode!='play')return;if(e.code=='KeyQ')useSkill('q');if(e.code=='KeyE')useSkill('e');if(e.code=='KeyF'&&nearSmo()){Net.toHost({t:'free',id:nearSmo().id})}else if(e.code=='KeyF'&&canAct()&&!nearDown()){if(fireNear(P.pos)>=0||gateNear(P.pos))Net.toHost({t:'rest'});else enterFog()}if(e.code=='Space')S.duel?judge():P.smo>0&&canAct()?mash():dodge()});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;P.charge=-1;P.held=S.rh=false;S.edge=0});
document.addEventListener('mouseleave',()=>{S.edge=0});
addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{audio();if(duelMe()&&S.mode=='play'&&e.pointerType=='mouse'&&!locked()){judge();return}if(e.pointerType=='mouse'&&S.mode=='play'&&(e.button==0||e.button==2&&locked()&&!S.duel))return;if(S.duel&&S.mode=='play'){judge();return}if(drag.on)return;Object.assign(drag,{on:true,id:e.pointerId,x:e.clientX,y:e.clientY})});
addEventListener('pointermove',e=>{if(locked())return turn(e.movementX,e.movementY,.0024);
  if(S.noLock&&S.mode=='play'){turn(e.movementX,e.movementY,.0032);const x=e.clientX/innerWidth;S.edge=x<.05?-1:x>.95?1:0;return} // мишу не вдалося захопити: камера йде за курсором
  if(drag.on&&e.pointerId===drag.id){turn(e.clientX-drag.x,e.clientY-drag.y,.006);drag.x=e.clientX;drag.y=e.clientY}});
const up=e=>{if(drag.id===e.pointerId){drag.on=false;drag.id=null}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
// кнопки миші — через mouse-події: pointerdown/up мовчить, якщо друга кнопка вже натиснута
let ptr='mouse';addEventListener('pointerdown',e=>{ptr=e.pointerType},true);
cv.addEventListener('mousedown',e=>{if(ptr!='mouse'||S.mode!='play')return;if(e.button==2){if(!S.duel)S.rh=true;return}if(e.button!=0||duelMe()&&!locked())return;if(!locked()&&!S.noLock){S.clicked=true;lock();return}pressA()});
addEventListener('mouseup',e=>{if(ptr!='mouse')return;if(e.button==2)S.rh=false;if(e.button==0&&P.held)releaseA()});
$('sS').addEventListener('pointerdown',e=>{e.preventDefault();dodge()});$('sA').addEventListener('pointerdown',e=>{e.preventDefault();pressA()});$('sQ').addEventListener('pointerdown',()=>useSkill('q'));$('sE').addEventListener('pointerdown',()=>useSkill('e'));
$('sR').addEventListener('pointerdown',e=>{e.preventDefault();S.rh=true});for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(e.target.closest?.('#sR'))S.rh=false});

/* --- кнопки меню --- */
const saveName=()=>{P.name=cleanName($('name').value);store.set('name',P.name)};
$('solo').onclick=()=>{audio();saveName();Net.close();hostStart()};
$('host').onclick=()=>{audio();saveName();Net.create()};
$('joinF').onsubmit=e=>{e.preventDefault();audio();saveName();Net.join($('joinC').value)};
for(const b of $('gfxB').children)b.onclick=()=>{store.set('gfx',b.dataset.g);gfx.pick(b.dataset.g)};
for(const b of $('mapsB').children)b.onclick=()=>{store.set('map',b.dataset.map);ui.maps()};
$('saveX').onclick=()=>{store.set(pickedMap(),'');ui.maps()};
$('begin').onclick=()=>{audio();hostStart()};
$('again').onclick=()=>{audio();hostStart()};
$('change').onclick=()=>{if(Net.role=='host'){Net.broadcast({t:'tolobby'});toLobby();Net.sync()}else leave('solo')};
for(const i of ['exit','endX'])$(i).onclick=()=>leave();$('leave').onclick=()=>leave('friends');
const back=()=>{if(Net.role!='solo')Net.close();ui.scr('main')};
$('mSolo').onclick=()=>{audio();ui.scr('solo')};$('mFriends').onclick=()=>{audio();ui.scr('friends')};$('mSet').onclick=()=>{audio();ui.scr('set')};$('back').onclick=back;
addEventListener('keydown',e=>{if(e.code=='Escape'&&S.mode=='menu'&&S.scr!='main')back()});
for(const k of ['vol','mus']){const i=$(k),show=()=>{put(k+'T',i.value+'%');i.style.setProperty('--p',i.value+'%')},s=store.get(k);setVol(k,s==null?NaN:+s);i.value=vols[k];show();i.oninput=()=>{audio();setVol(k,+i.value);store.set(k,i.value);show()};i.onchange=()=>{bus=k=='mus'?music:null;tone(330,440,.16,'triangle',.5);tone(440,660,.2,'triangle',.5,.12);bus=null}}
$('copy').onclick=async()=>{const u=location.href.split('#')[0]+'#'+Net.code;try{await navigator.clipboard.writeText(u);ui.toast('Посилання скопійовано. Надішли його друзям')}catch{ui.toast('Не вдалося скопіювати. Продиктуй код.')}};

/* ============ ЦИКЛ ============ */
// колесо шансу
const arc=(r,a,b)=>{const q=x=>[60+r*sin(x*PI/180),60-r*cos(x*PI/180)].map(v=>v.toFixed(2)).join(' ');return `M${q(a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${q(b)}`};
function wheelTick(dt){const w=S.wh,b=$('wheel');if(w&&(S.mode!='play'&&!(S.mode=='over'&&w.end)||w.end&&(w.te+=dt)>1.3||w.t>5||P.dance>0))S.wh=null;const on=!!S.wh;if(b.hidden===on)b.hidden=!on;if(!on)return;
  w.t+=dt;const c=P.ch.e.chance;if(!w.up){w.up=1;$('whArc').setAttribute('d',arc(46,180-c*180,180+c*180));b.className=''}
  const q=clamp(w.t/WHEEL.spin),a=(w.f??0)+1800*(1-(1-q)**3);$('whP').setAttribute('transform',`rotate(${a.toFixed(1)} 60 60)`);
  if(w.end&&!w.dn){w.dn=1;b.className=w.end.win?'win':'lose'}put('whN',w.end?(w.end.win?'+'+P.ch.e.bonus:'−'+num(w.end.d)):Math.round(c*100)+'%');put('whT',w.end?(w.end.win?`урону, ударів: ${w.end.n}`:'здоров’я'):'шанс')}
function editTick(){const on=dancing();document.body.classList.toggle('edit',on);if(on)$('edit').style.setProperty('--b',calm?.35:((1-(P.danceN-P.dance)*BPM/60%1)**2).toFixed(2))}
function step(dt){S.time+=dt;if(S.mode=='play'&&!S.duel)focusFoe();duelTick(dt);planeTick(dt);
  for(const p of all())if(p===P)localTick(dt);else remoteTick(p,dt);
  let db=0;for(const p of all())if(p.rap>0)db=max(db,p.ch.e.bonus);for(const e of ES)e.db=db;auraTick();wardFx();
  const field=S.mode=='play'||S.mode=='over';
  if(field){if(S.host)hostTick(dt);else for(const e of ES){const g=e.buf.get();if(g){e.pos.set(g[0],g[1],g[2]);e.ry=g[3]}}for(const e of ES)enemyPose(e,dt)}else ES.forEach(hideEnemy);
  handsTick(dt);fxTick(dt);cameraTick(dt);cam.updateMatrixWorld();worldTick(dt);
  if(S.mode=='play')ui.hud();if(S.mode=='over'){S.overT+=dt;if(S.overT>1.5&&$('end').hidden)ui.end()}ui.tags();editTick();wheelTick(dt);duelUI();Net.tick(dt)}
let last=performance.now();const advance=()=>{const n=performance.now();let d=clamp((n-last)/1000,0,.5);last=n;while(d>0){const q=min(d,.05);step(q);d-=q}};
/* --- якість картинки --- [найбільша роздільність, раз на скільки кадрів оновлювати тіні]. «Авто» саме шукає рівень, на якому гра плавна */
const GFX=[[2,1],[1.5,2],[1.15,2],[.9,3],[.7,5]],gfx={mode:'auto',l:1,n:0,t:0,f:0,good:0,bad:-1,from:0,lock:false,fps:0,
  set(l){this.l=l=clamp(l,0,GFX.length-1);const r=min(devicePixelRatio,GFX[l][0]);if(abs(r-R.getPixelRatio())>.01){R.setPixelRatio(r);size()}this.t=this.f=0},
  pick(m){this.mode=m=['auto','high','low'].includes(m)?m:'auto';this.good=this.from=0;this.bad=-1;this.lock=false;this.set({auto:1,high:0,low:3}[m]);for(const b of $('gfxB').children)b.setAttribute('aria-pressed',b.dataset.g==m);put('gfxT',{auto:'Гра сама підбирає якість, щоб усе йшло плавно.',high:'Найчіткіша картинка й тіні. Для потужних комп’ютерів.',low:'Простіша картинка, зате більше кадрів за секунду.'}[m])},
  tick(dt){R.shadowMap.needsUpdate=this.n++%GFX[this.l][1]==0;if(S.mode!='play'||document.hidden||dt>1){this.t=this.f=0;return}
    this.t+=dt;this.f++;if(this.t<2)return;const F=this.fps=this.f/this.t;this.t=this.f=0;put('perf',Math.round(F)+' к/с'+(Net.role=='guest'&&Net.rtt?' · зв’язок '+Math.round(Net.rtt)+' мс':''));
    if(this.mode!='auto'||this.lock)return;
    if(F<45){this.good=0;this.from||=F;if(this.l<GFX.length-1){this.bad=this.l;this.set(this.l+(F<25?2:1))}else if(F<this.from*1.12){this.lock=true;this.set(2)}} // не допомогло — справа не в роздільності, тож не псуємо картинку
    else if(F>57&&this.l-1>this.bad&&++this.good>8){this.good=0;this.set(this.l-1)}}};
R.shadowMap.autoUpdate=false;
let lastF=performance.now();function frame(){requestAnimationFrame(frame);const n=performance.now();gfx.tick((n-lastF)/1000);lastF=n;menuWorld();advance();texPack.tick?.();drawScene()}
// тло меню готуємо по частинах після першого кадру: спершу кнопки й знімок майданчика, потім сам майданчик і по одному герою
let bootN=0;function menuWorld(){if(S.mode!='menu'&&S.mode!='lobby'||phone||bootN++<2)return;if(S.map!='yard'){setWorld('yard');return}if(S.mode=='menu'&&cast.length<CHARS.length){castAdd();return}
  if(!townG){buildTown();townG.visible=skyDome.visible=false;return}
  if(!villageG){if(!villageReady())return;useLoc('village');buildVillage();useLoc('town');villageG.visible=false;return}
  if(!squareG){buildSquare();useLoc('town');squareG.visible=false;return}
  if(!campusG){buildCampus();useLoc('town');campusG.visible=false;return} // «Тернівка» готується наперед, щоб бій починався одразу
  document.body.classList.remove('boot')}
// коли вкладка згорнута, браузер зупиняє кадри; таймер у Worker не дає грі завмерти для інших
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'],{type:'text/javascript'})));w.onmessage=()=>{if(document.hidden&&Net.role!='solo')advance()}}catch{}

const code0=/^#(\d{6})$/.exec(location.hash)?.[1];
P=addPL(0,cleanName(store.get('name')),store.get('char'));$('name').value=store.get('name')||'';if(code0){$('joinC').value=code0;S.scr='friends'}
gfx.pick(store.get('gfx'));setWorld('arena');S.mode='menu';ui.show('menu');ui.chars();if(code0)ui.note('Друг кличе в гру: введи ім’я, обери персонажа й натисни «Приєднатися».');requestAnimationFrame(frame);
window.game={S,get E(){return E},ES,CFG,Net,PLS,cam,step,ui,get P(){return P},draw:()=>{R.shadowMap.needsUpdate=true;drawScene()}};
