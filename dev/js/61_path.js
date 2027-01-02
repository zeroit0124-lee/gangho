/* ---------- 문파의 길 (사용자 2027-01-01): 창설 때 내공 1 · 무기 2 를 고르고 암기는 기본. 성향은 정·중립·마 ----------
   저장 = SECT.d.path {el, w:[무기, 무기], at, n(바꾼 횟수)}, SECT.d.align (−100 마 ~ +100 정).
   길을 아직 고르지 않은 옛 문파(path 없음)는 예전처럼 모두 연구할 수 있다. 이미 배운 무공은 언제나 남는다. 수치는 임시값 */
const PATH={w:2,free:7*864e5,base:'dagger'};
const pathOf=(S=SECT.load())=>S.path||null;
const pathWeapons=(S=SECT.load())=>{const p=pathOf(S);return p?[...p.w,PATH.base]:WPN_K.slice();};
const pathOk=(el,w)=>QI_POOL.includes(el)&&Array.isArray(w)&&w.length===PATH.w&&new Set(w).size===PATH.w&&w.every(k=>WPN[k]&&k!==PATH.base);
/* 장경각에서 연구할 수 있는가. 공통 초식·외공·경공과 토납법은 누구나 */
function pathOpen(k,S=SECT.load()){const p=pathOf(S);if(!p)return true;const g=SECRET[k]?secretArt(k)||k:setOf(k);if(!SECRET[k]&&bookOpen(g,S)||SECRET[k]&&ART_SECT[g]&&!artLeft(g))return true;
  if(SIM_DEF[g])return g==='tn'||qiFamily(g)===p.el;const d=CS_DEF[g];return!d||!!d.common||pathWeapons(S).includes(d.w);}
/* 장착할 수 있는가(사용자 2027-01-02 13:03). 고른 길의 무공과 공통 무공, 직접 익힌 무공만. 처음부터 아는 다른 무기·내공의 입문은 안 된다.
   무기를 바꾸며 뺀 무기(path.drop)의 무공은 익혔어도 못 쓴다. 이름난 문파의 무공(교류·약탈로 얻음)은 예외 */
const pathLearn=g=>(SETS[g]?.slice(1)||[g]).some(id=>!!DISC.load().own?.[id]&&MUG[id]?.g!==0);
const pathDrop=(g,S=SECT.load())=>!ART_SECT[g]&&!!S.path?.drop?.includes(CS_DEF[g]?.w)&&!CS_DEF[g].common;
function pathUse(k,S=SECT.load()){const g=SECRET[k]?secretArt(k)||k:setOf(k);if(pathOpen(g,S))return true;if(SECRET[g])return DISC.own(g);return pathLearn(g)&&!pathDrop(g,S);}
/* 뺀 무기의 무공을 제자에게서 뺀다. 주무공이 빠지면 새 무기의 입문 무공을 쥐고, 맞지 않는 무기 장비는 행낭으로. 바뀐 제자 수를 돌려준다 */
function pathTrim(S=SECT.load()){const D=DISC.load(),ws=pathWeapons(S);let n=0;
  for(const q of [...D.list,...(D.offers||[])]){const E=q.eq,was=eqWeapon(E),bad=id=>!!id&&!pathUse(id,S)&&pathDrop(SECRET[id]?secretArt(id)||id:setOf(id),S);let hit=false;
    if(bad(E.cs[0])){const t=talWeapon(q.tal),w=t&&ws.includes(t)?t:S.path.w[0];E.cs=[newEq(w).cs[0],...E.cs.slice(1).map(k=>k&&CS_DEF[k]?.common?k:null)];hit=true;}
    E.cs.forEach((k,i)=>{if(i&&bad(k)){E.cs[i]=null;hit=true;}});(E.secrets||[]).forEach((k,i)=>{if(bad(k)){E.secrets[i]=null;hit=true;}});
    if(!hit)continue;n++;const w=eqWeapon(E);if(w!==was&&q.eqp?.w&&q.eqp.w.w!==w){bagGive(q.eqp.w);q.eqp.w=null;}legacyMirror(E);}
  return n;}
/* 보이는가: 연구할 수 있거나, 이미 익혔거나(처음부터 아는 입문은 그 무기를 쓰는 제자가 있을 때만) */
function pathSeen(k,S=SECT.load()){if(pathOpen(k,S))return true;if(pathDrop(SECRET[k]?secretArt(k)||k:setOf(k),S))return false;const D=DISC.load(),own=id=>!!D.own?.[id]&&MUG[id]?.g!==0;if(SECRET[k])return own(k)||!!secretArt(k)&&pathSeen(secretArt(k),S);
  const g=setOf(k);if((SETS[g]?.slice(1)||[g]).some(own))return true;const d=CS_DEF[g];return!!d&&D.list.some(q=>eqWeapon(q.eq)===d.w);}
const pathFree=(S=SECT.load())=>{const p=pathOf(S);return!p||!p.n&&SNOW()-p.at<PATH.free;};   // 처음 7일 안에 한 번은 다시 고를 수 있다
/* 고른다. 고른 내공의 입문 심법과 무기의 입문 무공은 바로 익힌다 */
function pathSet(el,w,S=SECT.load()){if(!pathOk(el,w)||!pathFree(S))return false;const D=DISC.load(),old=pathOf(S);const drop=old?[...new Set([...(old.drop||[]),...old.w])].filter(k=>!w.includes(k)):[];S.path={el,w:w.slice(),at:old?old.at:SNOW(),n:old?1:0,...(drop.length?{drop}:{})};
  D.own||={};const sim=Object.keys(SIM_DEF).find(k=>SIM_DEF[k].gr===0&&qiFamily(k)===el);if(sim)D.own[sim]=1;for(const k of w)for(const a of MAIN_OF[k])if(CS_DEF[a].gr===0)D.own[a]=1;
  S.wpn=w[0];if(drop.length)pathTrim(S);SECT.save();DISC.save();return true;}

/* ---------- 성향 ---------- */
const ALIGN={max:100,cut:30,lair:3,trade:5,loot:-8,lootOther:-4};
const ALIGN_N={good:'정파',mid:'중립',evil:'마도'},ALIGN_C={good:'#8fc8ff',mid:'#e8d9a8',evil:'#ff7a6a'};
const alignNum=(S=SECT.load())=>Math.max(-ALIGN.max,Math.min(ALIGN.max,S.align|0));
const alignOf=(n=alignNum())=>n>=ALIGN.cut?'good':n<=-ALIGN.cut?'evil':'mid';
function alignAdd(v,S=SECT.load()){if(!v)return 0;const a=alignNum(S),was=alignOf(a);S.align=Math.max(-ALIGN.max,Math.min(ALIGN.max,a+v));const now=alignOf(S.align);
  if(was!==now&&typeof devToast==='function')devToast('','강호가 우리 문파를 '+ALIGN_N[now]+(now==='mid'?'으로':'로')+' 봅니다');return S.align-a;}
/* 이름난 문파의 세력: 구파일방·세가·마도와 새외·사파 */
const SIDE_N={nine:'구파일방',clan:'세가',evil:'마도·새외',rogue:'사파'};
const SIDE_OF={마교:'evil',북해빙궁:'evil',야수궁:'evil',태양궁:'evil',동영:'evil',천산파:'evil',해남파:'evil',남궁세가:'clan',사천당가:'clan',하북팽가:'clan',제갈세가:'clan',모용세가:'clan',산동악가:'clan',혈교:'evil',살문:'evil',녹림:'rogue',장강수로채:'rogue',오독문:'rogue'};
const sideOf=name=>GW_SECT.some(s=>s[0]===name)?SIDE_OF[name]||'nine':null;
/* 약탈: 마도·새외와 사파를 치면 그대로, 구파일방·세가를 치면 크게, 그 밖의 문파는 조금 마 쪽으로 */
const alignLoot=name=>{const s=sideOf(name);return s==='evil'||s==='rogue'?0:s?ALIGN.loot:ALIGN.lootOther;};
/* 지도에서 돌아왔을 때 */
function alignRun(r,S=SECT.load()){if(r.loot)return alignAdd(r.loot.quell?r.ok?ALIGN.lair:0:alignLoot(r.site.name),S);if(r.trade){const s=sideOf(r.site.name);return alignAdd(s==='rogue'?0:s==='evil'?-ALIGN.trade:ALIGN.trade,S);}if(r.site.raid)return alignAdd(ALIGN.lootOther,S);if(r.ok&&(r.site.k==='band'||r.site.k==='horse'))return alignAdd(ALIGN.lair,S);return 0;}

/* ---------- 화면 ---------- */
const PATH_TXT={sword:'치명타가 잘 나고 치명타는 방어력을 무시',blade:'도는 크게 밀쳐내고, 대부는 방어력을 깎음',spear:'창은 방어력을 꿰뚫고, 봉은 길고 넓게 휘두름',fist:'짧고 빠르며 내공 속성의 효과를 크게 받음'},PATH_WN=k=>({blade:'도·대부',spear:'창·봉'})[k]||WPN[k].n;
const PATH_EL={none:'모든 초식 피해 증가',metal:'공격·이동 속도 증가',wood:'생명력 회복',water:'외공·경공·필살기 강화',fire:'피해 증가',earth:'받는 피해 감소',yin:'적이 받는 피해 증가',yang:'피해·속도·방어 고루'};
/* 고르는 칸 (사용자 2027-01-02: 내공은 가운데 아이콘과 좌우 화살표, 무기는 아이콘). st = {el, w:[]} 를 그 자리에서 바꾼다 */
const PATH_ELS=Object.keys(PATH_EL),PATH_EC={none:'#e8dcb8',metal:'#ffe27a',wood:'#6fe08a',water:'#7fc8ff',fire:'#ff7a50',earth:'#e0b060',yin:'#b48cff',yang:'#ffc24a'};
const pathElIc=k=>SKI[icOf({none:'tg',metal:'tbg',wood:'mmh',water:'hbg',fire:'smj',earth:'bsm',yin:'tes',yang:'tys'}[k])];
const pathWpnIc=k=>itIcon({t:'eq',p:'w',g:2,w:k});
function pathPick(host,st){const box=el_('div','pathBox'),qi=el_('div','pathQi'),now=el_('div','pathNow'),im=el_('img'),nm=el_('b'),tx=el_('small'),dots=el_('div','pathDots'),ws=el_('div','pathWs'),note=el_('p','fdNote');st.el||='none';
  const turn=d=>{const n=PATH_ELS.length;st.el=PATH_ELS[(PATH_ELS.indexOf(st.el)+d+n)%n];SND.sfx('sfx_click');draw();},side=(d,t,n)=>{const b=btn_('pathArr'+(d>0?' next':''),null,()=>turn(d)),i=el_('img');i.alt='';b.append(el_('span',null,t),i);b.setAttribute('aria-label',n);return b;},L=side(-1,'‹','앞 내공'),R=side(1,'›','다음 내공');
  const draw=()=>{const i=PATH_ELS.indexOf(st.el),n=PATH_ELS.length;qi.style.setProperty('--qc',PATH_EC[st.el]);im.src=pathElIc(st.el);nm.textContent=qiElements[st.el]+' 내공';tx.textContent=PATH_EL[st.el];L.querySelector('img').src=pathElIc(PATH_ELS[(i+n-1)%n]);R.querySelector('img').src=pathElIc(PATH_ELS[(i+1)%n]);
    [...dots.children].forEach((e,j)=>e.classList.toggle('on',j===i));for(const b of ws.children){const k=b.dataset.k,j=st.w.indexOf(k);b.setAttribute('aria-checked',String(j>=0));b.querySelector('i').textContent=j===0?'주무기':j>0?'보조':'';}
    note.textContent=st.w.length?st.w.map(k=>PATH_WN(k)+' · '+PATH_TXT[k]).join('\n'):'무기 두 가지를 고르세요. 암기는 누구나 씁니다';};
  im.alt='';im.draggable=false;now.setAttribute('role','status');now.append(im,nm,tx);for(const k of PATH_ELS)dots.append(el_('i'));qi.append(L,now,R);
  let x0=null;now.addEventListener('pointerdown',e=>{x0=e.clientX;now.setPointerCapture?.(e.pointerId);});now.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>30)turn(e.clientX<x0?1:-1);x0=null;});now.addEventListener('pointercancel',()=>x0=null);
  ws.setAttribute('role','group');ws.setAttribute('aria-label','무기 두 가지');for(const k of WPN_K)if(k!==PATH.base){const b=btn_(null,null,()=>{const i=st.w.indexOf(k);if(i>=0)st.w.splice(i,1);else{if(st.w.length>=PATH.w)st.w.pop();st.w.push(k);}SND.sfx('sfx_click');draw();}),c=el_('img');c.src=pathWpnIc(k);c.alt='';b.append(c,el_('b',null,PATH_WN(k)),el_('i'));b.dataset.k=k;b.setAttribute('role','checkbox');ws.append(b);}
  box.addEventListener('click',()=>{const e=box.parentElement?.querySelector('.fdErr');if(e)e.textContent='';});
  const a=el_('div','pathCol'),b=el_('div','pathCol');a.append(el_('div','fdLab','내공'),qi,dots);b.append(el_('div','fdLab','무기 두 가지 · 먼저 고른 것이 주무기'),ws,note);box.append(a,b);host.append(box);draw();return box;}
const pathErr=st=>!st.el?'내공을 하나 고르세요':st.w.length!==PATH.w?'무기를 두 가지 고르세요':'';
/* 이미 세운 문파가 길을 고르거나 다시 고르는 창 */
function pathAsk(){const S=SECT.load(),p=pathOf(S),host=$('#sectM');if(!pathFree(S))return;const st=p?{el:p.el,w:p.w.slice()}:{el:null,w:[]},o=el_('div','bdAsk pathAsk'),c=el_('div','fdBox'),err=el_('p','fdErr');
  c.append(el_('h2',null,p?'문파의 길 다시 고르기':'문파의 길'),el_('p','fdNote',p?'처음 7일 안에 한 번만 바꿀 수 있습니다. 뺀 무기의 무공은 제자에게서 빠지고 더는 쓸 수 없습니다. 쓴 비급 조각은 돌아오지 않습니다. 문파 교류로 얻은 무공과 숙련은 남습니다.':'고른 내공과 무기의 무공만 장경각에서 연구합니다. 이미 배운 무공과 제자는 그대로입니다.'));pathPick(c,st);err.setAttribute('role','alert');
  const row=el_('div','pathRow');row.append(btn_('svBtn','나중에',()=>o.remove()),btn_('svBtn red','이 길로 정하기',()=>{const e=pathErr(st);if(e){err.textContent=e;return;}if(pathSet(st.el,st.w)){o.remove();SND.sfx('sfx_level_up');sectRender();lobbyInfo();}}));c.append(err,row);o.append(c);host.append(o);}
/* 장문전에 보이는 줄: 성향과 길 */
function pathRow(host){const S=SECT.load(),p=pathOf(S),n=alignNum(S),a=alignOf(n),c=el_('div','pathCard'),h=el_('div','pathHead'),b=el_('b',null,ALIGN_N[a]);b.style.color=ALIGN_C[a];h.append(el_('span',null,'성향'),b,el_('small',null,(n>0?'+':'')+n));
  const bar=el_('div','pathBar'),i=el_('i');i.style.left=(n+ALIGN.max)/(2*ALIGN.max)*100+'%';bar.append(i);bar.setAttribute('role','img');bar.setAttribute('aria-label','마 −100, 정 +100 가운데 '+n);
  const ends=el_('div','pathEnds');ends.append(el_('span',null,'마'),el_('span',null,'중립'),el_('span',null,'정'));
  const f=el_('div','pathFoot');f.append(el_('span',null,p?qiElements[p.el]+' 내공 · '+pathWeapons(S).map(PATH_WN).join(', '):'내공과 무기를 아직 고르지 않았습니다'));if(pathFree(S))f.append(btn_('svBtn'+(p?'':' red'),p?'다시 고르기':'고르기',pathAsk));
  c.append(h,bar,ends,f,el_('small','pathTip','산채 토벌은 정, 정파 약탈은 마 쪽으로 움직입니다. ±'+ALIGN.cut+'을 넘으면 정파나 마도가 됩니다.'));host.append(c);}
