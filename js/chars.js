/* ============ РЕЄСТР ПЕРСОНАЖІВ ============
   Щоб додати персонажа: скопіюй файл із js/chars/, зміни id, вигляд і числа
   та підключи новий файл в index.html. Меню, кооператив і кнопки підхоплять його самі.

   Готові типи скілів (нові додаються в js/game.js: skillTick — результат, actTick — рух, pose і handsTick — анімація):
     leap   стрибок на ворога (dmg, stun, range, radius)
     rap    ворог отримує більше урону (bonus, time)                            */
const CHARS=[],addChar=c=>CHARS.push(c),charById=id=>CHARS.find(c=>c.id===id)||CHARS[0];

// тіла з уже зіграних матчів використовуються повторно, щоб не будувати їх знову
const bodyPool={};
function getBody(ch){let b=bodyPool[ch.id]?.pop();if(!b){b=ch.body();b.root.scale.setScalar(ch.scale);b.chId=ch.id}ghost(b,false);b.root.visible=true;scene.add(b.root);return b}
function freeBody(b){scene.remove(b.root);(bodyPool[b.chId]??=[]).push(b)}
// у грі власне тіло невидиме, але його тінь лишається
const GHOST=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function ghost(b,on){if(b.ghosted===on)return;b.ghosted=on;b.root.traverse(o=>{if(o.isMesh){o.userData.mat??=o.material;o.material=on?GHOST:o.userData.mat}})}

/* --- предмети, які кидають --- */
const ITEMS={pouch:()=>new T.Mesh(pouchGeo,pouchMat)};
const plain=o=>{o.traverse(x=>{x.castShadow=x.receiveShadow=false;x.frustumCulled=false});return o};

/* --- руки від першої особи --- */
const VMS={};let V=null;scene.add(cam);
function useVM(ch){
  if(V)V.g.visible=false;
  if(!VMS[ch.id]){const g=new T.Group();cam.add(g);const vR=vmHand(1,g,ch.hands),vL=vmHand(-1,g,ch.hands),v={g,vR,vL,ch,left:null};
    vR.to({p:[0,0,0],r:[0,0,0],f:HF.pinch},1);v.pin=vR.pinch().clone();
    v.props=ch.props?.(vR,vL)||{};
    v.item=plain(ITEMS[ch.attack.item]());vR.G.add(v.item);
    v.item.visible=false;
    g.visible=false;VMS[ch.id]=v}
  V=VMS[ch.id]}
const qv=new T.Vector3(),qe=new T.Euler(),pinAt=(x,y,z,r)=>{qv.copy(V.pin).applyEuler(qe.set(...r));return [x-qv.x,y-qv.y,z-qv.z]};
