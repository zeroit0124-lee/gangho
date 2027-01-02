/* ---------- 1단계: 무공 10칸 그리기 · 무공 고르기 · 비급 구매 ---------- */
const SLOT_N=['초식1','초식2','초식3','초식4','초식5','외공','심법','경공','필살기','강기',...Array.from({length:SECRET_N},(_,i)=>'비전'+(i+1))];
const SLOT_KEY=[null,null,null,null,null,'ex','si','mv','ult','aura'];
let eqSel=null,eqSlot=null,eqFilter='all';
const el_=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const btn_=(cls,text,fn)=>{const b=el_('button',cls,text);b.type='button';if(fn)b.addEventListener('click',fn);return b;};
const slotId=(E,i)=>i>=10?E.secrets?.[i-10]||null:i<5?E.cs[i]||null:i===8?null:E[SLOT_KEY[i]];
/* 필살기: 주공격 무기로 정해진다 (ANSWERS 12/27 18:56). 새 필살기가 생기면 여기서 고른다 */
const ultOf=w=>w==='fist'?{n:ULTN.fist[0],d:ULTN.fist[1],ic:'mg_ultf'}:w==='spear'?{n:ULTN.spear[0],d:ULTN.spear[1],ic:'mi_n_ults'}:w==='blade'?{n:ULTN.blade[0],d:ULTN.blade[1],ic:'mi_n_ultb'}:w==='sword'?{n:ULTN.hwasan[0],d:ULTN.hwasan[1],ic:'sk_ult_h'}:{n:ULTN.dang[0],d:ULTN.dang[1],ic:'sk_ultd2'};
const slotLv=i=>i<5?SLOT_LV.cs[i]:i===5?SLOT_LV.ex:i===6?SLOT_LV.sim:i===8?SLOT_LV.ult:i===9?31:i>=10?SLOT_LV.bj:1;
const bjOpen=q=>!!q&&(q.lv>=SLOT_LV.bj||(q.rlm|0)>=BJ_RLM);
/* 10칸 격자(윗줄 공격 5칸, 아랫줄 5칸). 비전 칸은 누르면 안내만(2a 에는 장착할 것이 없음). o = {q(제자, 호법이면 null), E(장착), sel(고른 칸), pick(칸 누름; 없으면 보기만), src(숙련 배지 누름)} */
function mainArtSlot(q,E){
  const open=slotOpen(q.lv).cs;
  const art=mainArtState(E.cs.map((id,i)=>open[i]&&DISC.own(id)?id:null));
  const row=el_('div','mainArt'+(art?.active?' active':''));
  const icon=el_('span','artIcon'),info=el_('div');
  if(art?.active){
    const img=el_('img');img.alt='';img.src=SKI[icOf(art.key)];icon.append(img);
  }
  const title=art?.active?art.name:'빈칸';
  const weapon=WPN[eqWeapon(E)].third;
  const hint=(art?.active?art.effect:art?art.ids.map(id=>MUG[id].n).join(' · '):'같은 무공 초식 3개 장착')
    +' / 1초식 3회 적중 시 '+weapon;
  info.append(el_('b',null,'주무공 · '+title),el_('small',null,hint));
  row.append(icon,info,el_('strong',null,(art?.count||0)+'/3'));
  return row;
}
function slotGrid(o){const g=el_('div','eqGrid'),q=o.q,open=q?slotOpen(q.lv):ALL_OPEN;
  for(let i=0;i<SLOT_N.length;i++){const bj=i>=10,id=slotId(o.E,i),lock=i<5?!open.cs[i]:i===5?!open.ex:i===6?!open.sim:i===8?!open.ult:bj?!bjOpen(q):i===9&&rlmOf(q||{lv:31})<3;
    const b=btn_('eqSlot'+(lock?' lock':'')+(o.sel===i?' sel':''),null,lock?()=>devToast('',bj?'초절정 필요':'개방 Lv'+slotLv(i)):o.pick?()=>o.pick(i):null);if(!o.pick)b.disabled=true;if(o.sel!=null)b.setAttribute('aria-pressed',String(o.sel===i));
    b.append(el_('small',null,SLOT_N[i]));
    let name,full;
    if(lock){const im=el_('img','eqLockImg');im.alt='';im.src='assets/ui_slot_locked.webp';b.append(im);name=id?MUG[id].n:'';}
    else if(i===8){const u=ultOf(eqWeapon(o.E)),im=el_('img');im.alt='';im.src=SKI[u.ic];b.append(im);name=u.n;}
    else if(id){const im=el_('img');im.alt='';im.src=SKI[icOf(id)];b.append(im);name=MUG[id].n;if(q){b.append(el_('em','eqRk',RANKN[pfRank(q,id)]));full=rankFull(pfRank(q,id));}}
    else{b.append(el_('i','eqNone','+'));name='비어 있음';}
    if(name)b.append(el_('b',null,name));if(full)b.append(el_('small','eqRkN',full));const lockT=bj?'초절정에 열림':'잠김 Lv'+slotLv(i);if(lock)b.append(el_('span','eqLk',lockT));
    b.setAttribute('aria-label',SLOT_N[i]+(name?' '+name:'')+(lock?' '+lockT:''));
    if(o.src&&q&&id&&i<8&&!lock){const c=el_('div','eqCell'),h=btn_('eqRkHit',null,()=>o.src(id));h.setAttribute('aria-label',name+' 숙련 '+RANKN[pfRank(q,id)]+', 숙련 얻는 곳 보기');c.append(b,h);g.append(c);}else g.append(b);}
  return g;}
/* 칸에 넣을 수 있는 것: {id, own, r} (id null = 비우기) */
function slotCands(q,i){const E=q.eq,w=eqWeapon(E);let ids;
  if(i===0)ids=WPN_K.flatMap(w=>MAIN_OF[w]);
  else if(i<5)ids=Object.keys(CS_DEF).filter(k=>(CS_DEF[k].w===w&&sameKind(E.cs[0],k)||CS_DEF[k].common)&&CS_DEF[k].role!=='main');
  else if(i===5)ids=Object.keys(EX_DEF);else if(i===6)ids=Object.keys(SIM_DEF);else if(i===7)ids=Object.keys(MV_DEF);else if(i===9)ids=['aura'];else if(i>=10)ids=Object.keys(SECRET).filter(k=>DISC.own(k));else return[];
  const on=[...E.cs,E.ex,E.si,E.mv,...(E.secrets||[])];   // 이미 쓰고 있는 것은 고른 길과 달라도 보인다
  return ids.filter(k=>MUG[k]&&(k==='aura'||on.includes(k)||pathUse(k))).map(id=>({id,own:DISC.own(id),r:pfRank(q,id)}));}
/* 새 장착표(저장 전). 다른 칸에 있으면 맞바꿈 */
function eqWith(q,i,c){const E=JSON.parse(JSON.stringify(q.eq));const id=c.id;
  if(i>=10){
    E.secrets=E.secrets||Array(SECRET_N).fill(null);
    const j=id?E.secrets.indexOf(id):-1;
    if(j>=0)E.secrets[j]=E.secrets[i-10];
    E.secrets[i-10]=id;
  }else if(i>=5)E[SLOT_KEY[i]]=id;
  else if(i===0){if(!sameKind(E.cs[0],id))E.cs=[id,null,null,null,null];else{const j=E.cs.indexOf(id);if(j>0)E.cs[j]=null;E.cs[0]=id;}}
  else{const j=E.cs.indexOf(id);if(j>0&&j!==i)E.cs[j]=E.cs[i];E.cs[i]=id;}
  return E;}
const eqCost=E=>[...E.cs.slice(1),E.ex,E.si,E.mv].reduce((n,k)=>n+((k&&MUG[k]&&MUG[k].cost)||0),0);
function eqBlock(q,i,c){if(i>0&&i<5&&c.id===q.eq.cs[0])return '1초식 장착 중';if(i<5&&conflictOf(q,c.id))return'상극 속성';if(i===6&&qiBlock(q,c.id))return qiBlock(q,c.id);const E=eqWith(q,i,c),after=eqCost(E);return after>DISC.ngMax(q)&&after>eqCost(q.eq)?'내공 부족':'';}
function eqSave(q,E){if(q.eq.si!==E.si&&!qiEquip(q,E.si))return false;q.eq=legacyMirror(E);DISC.save();SND.sfx('sfx_click');lobbyInfo();}
/* 무공 해금 비용: 표시·버튼 활성·차감은 모두 아래 함수만 쓴다 (C15·C17). 조각 = 공용 비급 조각, pay = [재화, 값] 또는 없음 */
const CUR={gold:['은자','gh-gold'],geum:['금자','gh-geum']};
function mgCost(k){const m=MUG[k];if(m.ref){const r=MGNEW[m.ref];return{frag:r.need,pay:r.cost||null};}return{frag:m.frag||0,pay:(m.frag?m.unlock:m.buy)||null};}
const mgFrag=()=>ACC.scroll;
const mgPayTxt=k=>{const p=mgCost(k).pay;return p?CUR[p[0]][0]+' '+fmt(p[1]):'';};
/* 해금할 수 없는 까닭 ('' = 가능) */
function mgBlock(k){if(SECT.load().studies?.some(j=>j.id===k))return '연구 중';if(DISC.own(k))return'보유';if(MUG[k].k==='secret'||libGroups().includes(setOf(k)))return '장경각 연구 필요';const c=mgCost(k),f=mgFrag(k);if(f<c.frag)return'조각 '+f+'/'+c.frag;if(c.pay&&ACC[c.pay[0]]<c.pay[1])return CUR[c.pay[0]][0]+' 부족';return'';}
function mgPay(k){if(mgBlock(k))return false;const m=MUG[k],c=mgCost(k);
  if(c.pay){store.set(CUR[c.pay[0]][1],String(ACC[c.pay[0]]-c.pay[1]));if(c.pay[0]==='gold')rlGold('unl',-c.pay[1]);}
  if(c.frag)store.set('gh-scroll',String(ACC.scroll-c.frag));
  if(m.ref){const L=MG.load();L.unl[m.ref]=1;MG.save();}else{const D=DISC.load();D.own[k]=1;DISC.save();}
  return true;}
/* 조각이 드는 것의 단추 글: 모자라면 조각 수, 되면 드는 것 */
const mgFragLabel=(k,verb)=>{const c=mgCost(k),w=mgBlock(k);if(mgFrag(k)<c.frag)return verb+' · 조각 '+mgFrag(k)+'/'+c.frag;return w?w+' · '+mgPayTxt(k):verb+' · '+(mgPayTxt(k)||'조각 '+c.frag);};
/* 미보유 무공: 구매 / 조각 해방 / 비급 개방 안내 */
function mgBuyBtn(k,done){const m=MUG[k];
  if(m.ref||libGroups().includes(setOf(k))||SECRET[k]){const b=btn_('sbtn eqAct','장경각 연구 필요');b.disabled=true;return b;}
  const why=mgBlock(k),label=m.frag?mgFragLabel(k,'해방'):(why?why+' · ':'구매 · ')+mgPayTxt(k);
  const b=btn_('sbtn eqAct',label,()=>{if(!mgPay(k))return;SND.sfx(m.frag?'sfx_level_up':'sfx_reward');lobbyInfo();done();});b.disabled=!!why;return b;}
function eqDesc(q,i,id){if(!id)return'이 칸을 비운다';
  const m=MUG[id],r=pfRank(q,id),pf=pfInfo(q,id);
  return '숙련 '+pf.txt+(r?' · 위력 +'+Math.round(PF_ADD[r]*100)+'%':'')+(i<5?(r>=3?' · 판 안 Lv2로 시작':r>=2&&i>0?' · 판 안 Lv1로 켜짐':''):r>=3?' · 판 안 Lv2로 시작':'')+(r===4?' · 고유 효과':'')+' — '+m.d;}
function eqKind(id){const m=MUG[id],d=CS_DEF[id]||SIM_DEF[id];const a=[gradeName(id)];if(d?.nature)a.push(natureLabel(id));
  if(d&&d.el)a.push(EL_N[d.el]);if(d&&d.yy)a.push(YY_N[d.yy]);if(m.cost)a.push('내공 '+m.cost);return a.join(' · ');}
/* 고른 칸의 후보 목록 화면. host 에 그리고, redraw 로 다시 그린다 */
function equipPick(host,q,redraw){const i=eqSlot,E=q.eq;
  /* 오른쪽 위 ✕: 아무것도 바꾸지 않고 상태창으로 */
  {const x=btn_('pickX','✕',()=>{eqSlot=null;eqSel=undefined;SND.sfx('sfx_click');redraw();});x.setAttribute('aria-label','무공 선택 닫기');host.append(x);}
  if(i===8){const u=ultOf(eqWeapon(E)),t=el_('h4','eqTitle','필살기'),bar=el_('div','eqInfo'),im=el_('img'),tx=el_('div'),b=btn_('sbtn eqAct','장착 중');b.disabled=true;im.alt='';im.src=SKI[u.ic];
    t.append(el_('small',null,' 주공격 무기에 따라 정해집니다'));tx.append(el_('b',null,u.n),el_('span',null,u.d));bar.append(im,tx,b);
    host.append(t,bar,el_('p','mwNote',WPN_K.map(w=>WPN[w].n+' · '+ultOf(w).n).join(' / ')+'. 기세가 가득 차면 전투에서 쓸 수 있습니다.'));return;}
  const cands=slotCands(q,i),sim=E.si&&SIM_DEF[E.si];
  const bonus=id=>sim&&CS_DEF[id]?simBonus(sim,1,1,CS_DEF[id]):0;
  let list=cands.filter(c=>c.id);
  const forms=i<5,first=i===0;
  const options=first?[['all','전체'],...WPN_K.filter(w=>list.some(c=>CS_DEF[c.id].w===w)).map(w=>[w,WPN[w].art]),['own','보유']]:
    forms?[['all','전체'],['family','무공'],['common','공통'],['own','보유']]:
    [['all','전체'],['pf','숙련순'],['gr','등급순']];
  if(!options.some(([k])=>k===eqFilter))eqFilter='all';
  if(eqFilter==='own')list=list.filter(c=>c.own);
  if(eqFilter==='common')list=list.filter(c=>CS_DEF[c.id].common);
  if(eqFilter==='family')list=list.filter(c=>!CS_DEF[c.id].common);
  if(first&&eqFilter in MAIN_OF)list=list.filter(c=>CS_DEF[c.id].w===eqFilter);
  if(eqFilter==='pf')list.sort((a,b)=>b.r-a.r);if(eqFilter==='gr')list.sort((a,b)=>(MUG[b.id].gr||0)-(MUG[a.id].gr||0));
  list.sort((a,b)=>b.own-a.own||(i>=10?secretOn(E,b.id)-secretOn(E,a.id):0));
  if(i===5||i===6||i>=9)list.unshift(cands.find(c=>!c.id)||{id:null,own:true,r:0});
  const cur=slotId(E,i);
  if(eqSel===undefined||!list.some(c=>c.id===eqSel))eqSel=list.some(c=>c.id===cur)?cur:(list[0]?list[0].id:null);
  host.setAttribute('role','region');host.setAttribute('aria-label',SLOT_N[i]+' 무공 선택');
  {const chips=el_('div','eqChips');for(const [k,n] of options){const b=btn_('eqChip',n,()=>{eqFilter=k;redraw();});b.setAttribute('aria-pressed',String(eqFilter===k));chips.append(b);}host.append(chips);}
  const grid=el_('div','eqCands'+(forms?' formRows':''));
  const buttons=new Map();
  const refresh=()=>{
    const y=grid.scrollTop,outer=host.closest('.mwBody'),top=outer?.scrollTop;
    redraw();
    const next=$('#mwBody .eqCands');
    if(next){next.scrollTop=y;next.closest('.mwBody').scrollTop=top||0;}
  };
  for(const c of list){const equipped=c.id&&(i<5?E.cs.includes(c.id):slotId(E,i)===c.id);
    const b=btn_('eqCand'+(c.id===eqSel?' sel':'')+(equipped?' on':'')+(!c.own?' no':''),null,()=>{eqSel=c.id;refresh();});b.setAttribute('aria-pressed',String(c.id===eqSel));
    if(c.id){const im=el_('img');im.alt='';im.dataset.form=c.id;im.src=SKI[icOf(c.id)];b.append(im);if(c.own&&i<9)b.append(el_('em','eqRk',RANKN[c.r]));b.append(el_('b',null,MUG[c.id].n));
      const bn=bonus(c.id);const tag=!c.own?'미보유':equipped?'장착 중':i>=10?(secretOn(E,c.id)?'':SETS[secretArt(c.id)][0]+'용'):forms?CS_DEF[c.id].natures.join('·'):bn>0?'심법'+' +'+Math.round(bn*100)+'%':'';if(tag)b.append(el_('span',null,tag));}
    else{b.append(el_('i','eqNone','－'),el_('b',null,'비우기'));}
    if(forms){b.dataset.form=c.id;buttons.set(c.id,b);}else grid.append(b);}
  if(forms){
    const common=Object.keys(COMMON_CS).filter(id=>buttons.has(id));
    if(common.length){
      const strip=el_('div','commonStrip');
      for(const id of common)strip.append(buttons.get(id));
      grid.append(el_('b','formHeading','공통 초식'),strip);
    }
    for(const w of WPN_K){
      const keys=MAIN_OF[w].filter(k=>SETS[k].slice(1).some(id=>buttons.has(id)));
      if(!keys.length)continue;
      grid.append(el_('b','formHeading',WPN[w].art));
      if(first){
        const strip=el_('div','firstStrip');
        for(const key of keys){
          const b=buttons.get(key);
          if(MUG[key].n!==SETS[key][0])b.querySelector('b').textContent=SETS[key][0];
          strip.append(b);
        }
        grid.append(strip);continue;
      }
      for(const key of keys){
        const [name,...ids]=SETS[key],row=el_('div','studyRow formRow'),title=el_('div','studyTitle');
        title.append(studyIcon(key),el_('b',null,name),el_('small',null,gradeName(key)));
        row.append(title);
        for(const id of ids){
          if(buttons.has(id)){row.append(buttons.get(id));continue;}
          const locked=el_('div','formUnavailable');
          if(eqFilter!=='own'||DISC.own(id))locked.append(studyIcon(id),el_('small',null,'1초식 전용'));
          row.append(locked);
        }
        grid.append(row);
      }
    }
  }
  if(i>=10)host.append(el_('p','mwNote','무공의 초식을 모두 익히고 숙련 S가 되면 장경각에서 연구 · 1초식이 그 무공일 때 발동'));if(!list.length)grid.append(el_('p','eqEmpty','맞는 무공이 없습니다'));
  host.append(grid);
  const sel=list.find(c=>c.id===eqSel);if(!sel)return;
  const bar=el_('div','eqInfo');if(sel.id){const im=el_('img');im.alt='';im.src=SKI[icOf(sel.id)];bar.append(im);}
  const tx=el_('div');const nm=el_('b',null,sel.id?MUG[sel.id].n:'비우기');if(sel.id)nm.append(el_('small',null,' '+eqKind(sel.id)));tx.append(nm,el_('span',null,eqDesc(q,i,sel.id)));bar.append(tx);
  if(!sel.own)bar.append(mgBuyBtn(sel.id,redraw));
  else{const same=sel.id===cur,why=same?'장착 중':eqBlock(q,i,sel);
    const b=btn_('sbtn eqAct',why||'장착',()=>{const next=eqWith(q,i,sel),wipe=i===0&&sel.id&&!sameKind(E.cs[0],sel.id)&&E.cs.slice(1).some(Boolean);
      const go=()=>{eqSave(q,next);refresh();};if(i===6)qiConfirm(q,sel.id,go);else if(wipe)mwAsk('무기가 바뀝니다. 초식2~5가 비워집니다. 바꿀까요?',go);else go();});b.disabled=!!why;bar.append(b);}
  host.append(bar);}
