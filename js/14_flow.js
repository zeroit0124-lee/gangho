/* ---------- 화면 전환 ---------- */
const show=(id,on)=>$(id).classList.toggle('on',on);
let curOpts=[];
const lvCard=(c,n)=>{const v=cardView(c);return `<button class="opt" data-i="${n}"><span class="oic">${v.ic?`<img class="hzi" src="${SKI[v.ic]}" alt="">`:`<span class="hz">${v.hz}</span>`}${v.rk?`<i class="rk rk${v.rk}">${v.rk}</i>`:''}</span><span class="otx"><small>${v.tag}</small><b>${v.name}<em>${v.em}</em></b><span>${v.desc}</span></span></button>`;};
function lvRender(){const L=P.lv-G.pendingLv+1;$('#lvWhere').textContent=(WM.m?WM.m.name+' · ':'')+mmss(G.t);$('#lvT').textContent='Lv '+(L-1)+' → '+L+' · 하나를 고르세요';
  $('#opts').innerHTML=curOpts.map(lvCard).join('');$('#lvRe').disabled=G.lvRe<1;$('#lvRe').textContent=G.lvRe>0?'다시 뽑기 ('+G.lvRe+'회)':'다시 뽑기 (없음)';
  const sw=$('#lvAutoSw');sw.disabled=!allMax()&&!G.auto;sw.setAttribute('aria-checked',String(!!G.auto));}
function openLevelUp(){SND.sfx('sfx_level_up');heal(P.maxHp*LV_HEAL);heartKey='';
  if(G.auto){autoPick();G.pendingLv--;if(G.pendingLv>0)openLevelUp();return;}
  state='lvup';hudT=0;hud(0);curOpts=ldOptions();lvRender();show('#lvup',true);setTimeout(()=>{const f=$('#opts .opt');if(f)f.focus({preventScroll:true});},50);}
function lvNext(){G.pendingLv--;if(G.pendingLv>0){openLevelUp();if(G.auto&&G.pendingLv<=0){show('#lvup',false);state='play';}}else{show('#lvup',false);state='play';}}
function choose(n){if(state!=='lvup')return;const c=curOpts[n];if(!c)return;cardApply(c);SND.sfx('sfx_upgrade');ring(P.x,P.y,10,120,0.5,'#a6edc9');lvNext();}
function lvReroll(){if(state!=='lvup'||G.lvRe<1)return;G.lvRe--;curOpts=ldOptions();lvRender();}
function lvSkip(){if(state!=='lvup')return;G.skipN++;lvNext();}
function lvAuto(){if(state!=='lvup'||(!G.auto&&!allMax()))return;G.auto=G.auto?0:1;lvRender();if(G.auto){autoPick();lvNext();if(state==='lvup'){show('#lvup',false);state='play';}}}
$('#opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)choose(+b.dataset.i);});
$('#lvRe').addEventListener('click',lvReroll);$('#lvSkip').addEventListener('click',lvSkip);$('#lvAutoSw').addEventListener('click',lvAuto);
function dash(){if(state!=='play'||P.dashCh<=0||stBar('slow','seal'))return;P.dashCh--;if(P.dashCd<=0)P.dashCd=DASHCD*P.dashCdM;SND.sfx('sfx_dash',{vol:.7});
  P.dashT=DASH_T*P.dashD;P.dashOn=1;P.hySet=new Set();P.inv=Math.max(P.inv,P.dashT+P.dashPost);P.dvx=P.dx;P.dvy=P.dy;G.gt=0;bfx('after',P.x,P.y-12,110,.3,Math.atan2(P.dy,P.dx));
  {const a=Math.atan2(P.dy,P.dx);if(P.sect==='hwasan')sfx({k:'h_wave',x:P.x+P.dx*70,y:P.y+P.dy*70+6,ang:a,sc:0.5,dur:0.38,fl:Math.cos(a)<0,alpha:0.85});else sfx({k:'d_spin',x:P.x,y:P.y,sc:0.45,dur:0.3,alpha:0.8});}
  for(let i=0;i<12;i++){const a=Math.random()*6.283;part(P.x,P.y+14,Math.cos(a)*rand(20,80),Math.sin(a)*rand(10,40),rand(.25,.5),'#cfd8c8',3);}
  dashFx('start');simDash();hudT=0;}

/* ---------- 필살기 ---------- */
const ULTN={hwasan:['태극검진','太極劍陣 · 검진을 펼쳐 주변을 검기로 휩쓴다'],dang:['만천화우','滿天花雨 · 바라보는 방향으로 비도를 쏟아붓는다'],blade:['단악참','斷嶽斬 · 산을 가르는 참격을 잇달아 내려친다'],spear:['창룡출해','蒼龍出海 · 창끝에서 용이 잇달아 뛰쳐나가 꿰뚫는다'],fist:['진천권무','震天拳舞 · 둘레의 적을 잇달아 치고 땅을 울린다']};
/* 판 보상은 한 판에 한 번만 (G.rew) */
/* 통과한 파 = 쓰러진 파 − 1. 지금 판 구조에는 100파 클리어가 없다 */
function runPay(){const passed=G.clear?waveMax():Math.max(0,G.wave-1);const mult=gMul('rew'),own=G.fighter?.k==='head'?G.fighter.q:null;let s=G.clear?RUN.clear:0;for(let n=1;n<=passed;n++)s+=RUN.base+n;
  return{passed,gold:Math.round((s+G.elites*RUN.elite+G.bosses*RUN.boss)*mult*(1+perOf(own,'gold')))+G.skipN*SKIP_GOLD,frag:Math.round((G.elites*RUN.frag.elite+G.bosses*RUN.frag.boss+(G.clear?RUN.frag.clear:0))*mult*DROP_X*(1+perOf(own,'frag'))),xp:Math.round((passed*RUN.xp.wave+G.elites*RUN.xp.elite+G.bosses*RUN.xp.boss)*mult)};}
function runReward(rec){
  const pay=runPay(),gg=pay.gold,sc=pay.frag;
  store.set('gh-gold',String(ACC.gold+gg));store.set('gh-scroll',String(ACC.scroll+sc));store.set('gh-aexp',String(ACC.aexp+xgain(rec.score)));SND.sfx('sfx_reward');rlGold('run',gg);
  const g=runGrowth(),box=$('#oreward'),END=runEnd();box.textContent='';
  const cell=(label,val)=>{const e=document.createElement('span');e.textContent=label+' ';if(label.length>5||String(val).length>14)e.className='wide';const b=document.createElement('b');b.textContent=val;e.append(b);box.append(e);};
  const maps=mapDrops();if(maps)cell('장보도 조각','+'+maps);cell('은자','+'+fmt(gg));
  for(const [a,b] of G.ef?efFinish():efUnlock()?[['정예 사냥터','열렸습니다']]:[])cell(a,b);
  const extraScroll=Object.values(G.frags||{}).reduce((a,b)=>a+b,0);if(sc+extraScroll)cell('비급 조각','+'+fmt(sc+extraScroll));
  if(g){cell('경험치','+'+fmt(xgain(g.ex)));cell(g.q.n,g.lv>g.lv0?'Lv '+g.lv0+' → '+g.lv:'Lv '+g.lv);const nw=SLOT_N.filter((_,i)=>slotLv(i)>g.lv0&&slotLv(i)<=g.lv);if(nw.length)cell('새 칸 열림',nw.join(' · '));}else cell('협객 경험치','+'+fmt(xgain(rec.score)));
  for(const [a,b] of G.ef?[]:wakeRun(pay.passed))cell(a,b);
  for(const [a,b] of END)cell(a,b);
  rlRun(rec,pay,g?g.add:0);if(G.wave>=1){msBest(G.wave);msHit('fight');msHit('boss',G.bosses);}
  const goal=nextGoal();if(goal){const e=document.createElement('span');e.className='rsNext';e.textContent=goal;box.append(e);}
  const pb=$('#opfBox'),P_=$('#opf');P_.textContent='';pb.hidden=!(g&&g.lines.length&&g.add>0);if(pb.hidden)return;
  const row=(cls,name,html)=>{const r=document.createElement('div');r.className='pfRow'+cls;const a=document.createElement('span');a.textContent=name;const b=document.createElement('span');b.innerHTML=html;r.append(a,b);P_.append(r);};
  const up=g.lines.filter(l=>l.r>l.r0).sort((a,b)=>b.r-a.r).slice(0,2),rest=g.lines.filter(l=>!up.includes(l));
  for(const l of up)row('',l.n,rankFull(l.r0)+' → <b>'+rankFull(l.r)+'</b>'+(l.r===4?'<em>고유 효과 개방</em>':''));
  if(rest.length)row(' rest',rest[0].n+(rest.length>1?' 외 '+(rest.length-1)+'개':''),'+'+(+g.add.toFixed(2))+'판');}

/* 기세: 모든 증가에 P.ultK(내공 자질) 곱. 필살기가 나가는 동안에는 오르지 않는다 */
const ultBusy=()=>!!(G.ultH||G.ultD||G.ultB||G.ultS||G.ultF);
function ultGain(v){if(!ultBusy())G.ult=Math.min(100,G.ult+v*(P.ultK||1)*(P.giK||1));}
function ultKill(d){if(ultBusy())return;if(d.boss)ultGain(20);else if(d.elite)ultGain(10);else{const s=Math.floor(G.t);if(G.kgS!==s){G.kgS=s;G.kgN=0;}if(G.kgN<2){G.kgN++;ultGain(1);}}}
/* 필살기의 판 밖 합: 제자는 주공격과 같은 값(숙련·장비·특성·장로), 기본 호법은 없음 */
const ultSrc=S=>P.ld&&P.ld.who==='head'&&P.ld.cs[0]?Object.assign({},S,{out:Math.min(OUT_CAP,(1+P.ld.cs[0].out)*(1+P.ultPow)-1)}):S;
function ultimate(){if(state!=='play'||G.ult<100||ultBusy()||stBar('seal'))return;if(P.ld.ultLock){text(P.x,P.y-56,'필살기 칸은 제자 Lv.'+SLOT_LV.ult+'에 열립니다','#ffd36b',1.6);return;}
  G.ult=0;SND.sfx(P.sect==='dang'?'sfx_poison_needle':'sfx_sword_energy');G.ultFx=0.7;P.inv=Math.max(P.inv,1);hudT=0;
  ring(P.x,P.y,10,260,0.6,P.sect==='dang'?'#c59bff':'#7fb8ff');
  const n=ULTN[ULTN[P.ld.w]?P.ld.w:P.sect];banner(n[0],n[1]);
  if(P.ld.w==='fist')G.ultF={n:11,t:0};else if(P.ld.w==='blade')G.ultB={n:4,t:0};else if(P.ld.w==='spear')G.ultS={n:6,t:0};else if(P.sect==='hwasan')G.ultH={t:1.75,tick:0};else{G.ultD={n:12,tick:0,ang:Math.atan2(P.dy,P.dx)};sfx({k:'d_spin',follow:1,sc:1.25,dur:0.7});}}
function updateUlt(dt,rdt){
  ultGain(0.5*rdt);if(G.ultB)bladeUlt(dt);if(G.ultS)spearUlt(dt);if(G.ultF)fistUlt(dt);
  if(G.ultH){const u=G.ultH;u.t-=dt;u.tick-=dt;P.inv=Math.max(P.inv,0.2);const R=150;
    if(u.tick<=0){u.tick=0.25;SND.sfx('sfx_sword_slash',{vol:.45,rate:1.15+Math.random()*0.2});const src=ultSrc(SRC_UH);query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,42*atkMul(),e.x-P.x,e.y-P.y,160,false,true,true,src);}
      for(let i=0;i<3;i++){const a=Math.random()*6.283,rr=rand(40,R*0.8);sfx({k:'h_cres',x:P.x+Math.cos(a)*rr,y:P.y+Math.sin(a)*rr,ang:a+1.57*(Math.random()<.5?1:-1),sc:rand(0.9,1.2),dur:0.3,fl:Math.random()<.5});}
      for(let i=0;i<2;i++){const a=Math.random()*6.283,rr=rand(30,R);sfx({k:'h_burst',x:P.x+Math.cos(a)*rr,y:P.y+Math.sin(a)*rr*0.7+10,sc:rand(0.7,1),dur:0.4,g:1});}
      for(let i=0;i<4;i++){const a=Math.random()*6.283;sfx({k:'h_fsword',x:P.x,y:P.y-6,vx:Math.cos(a)*480,vy:Math.sin(a)*480,ang:a,sc:0.6,dur:0.32,fl:Math.cos(a)<0});}
      for(let i=0;i<26;i++){const a=Math.random()*6.283,rr=Math.random()*R;part(P.x+Math.cos(a)*rr,P.y+Math.sin(a)*rr-30,rand(-30,30),rand(20,70),rand(.6,1.1),Math.random()<.7?'#7fc0ff':'#e6f3ff',3);}}
    if(u.t<=0){G.ultH=null;query(P.x,P.y,R+40,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+40+e.r)continue;damage(e,130*atkMul(),e.x-P.x,e.y-P.y,900,true,true,false,ultSrc(SRC_UH));}
      SND.sfx('sfx_sword_spin');sfx({k:'h_swirl',follow:1,sc:(R+40)*2.2/96,dur:0.55});for(let i=0;i<14;i++){const a=i/14*6.283;sfx({k:'h_fsword',x:P.x,y:P.y-6,vx:Math.cos(a)*560,vy:Math.sin(a)*560,ang:a,sc:0.7,dur:0.4,fl:Math.cos(a)<0});}ring(P.x,P.y,20,R+60,0.5,'#ffffff');}}
  if(G.ultD){const u=G.ultD;u.tick-=dt;P.inv=Math.max(P.inv,0.2);
    if(u.tick<=0){u.tick=0.09;u.n--;SND.sfx('sfx_poison_needle',{vol:.3,gap:.08,rate:1+Math.random()*.15});const tgt=Math.atan2(P.dy,P.dx);let df=tgt-u.ang;df=Math.atan2(Math.sin(df),Math.cos(df));u.ang+=df*0.5;const ca=Math.cos(u.ang),sa=Math.sin(u.ang);const src=ultSrc(SRC_UD);for(let i=-3;i<=3;i++){const o=i*12+rand(-3,3),a=u.ang+i*0.035+rand(-0.02,0.02);G.proj.push({x:P.x-sa*o,y:P.y+ca*o,vx:Math.cos(a)*540,vy:Math.sin(a)*540,a,life:0.85,pierce:5,bounce:0,hits:[],m:1.4,src});}
      sfx({k:'d_fan',follow:1,ox:ca*18,oy:sa*18-6,ang:u.ang,sc:0.75,dur:0.2,fl:ca<0});if(Math.abs(ca)>0.2)P.face=ca<0?-1:1;for(let i=0;i<10;i++)part(P.x+Math.cos(u.ang)*14,P.y+Math.sin(u.ang)*14-4,Math.cos(u.ang)*rand(60,220)+rand(-40,40),Math.sin(u.ang)*rand(60,220)+rand(-40,40),0.3,i%2?'#ffffff':'#c59bff',2);
      if(u.n<=0){G.ultD=null;const cx2=P.x+ca*150,cy2=P.y+sa*150;SND.sfx('sfx_poison_burst');sfx({k:'d_cloud',x:cx2,y:cy2+40,sc:1.5,dur:1.1,g:1});query(cx2,cy2,100,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-cx2,e.y-cy2)>100+e.r)continue;damage(e,90*atkMul(),e.x-cx2,e.y-cy2,300,true,true,true,ultSrc(SRC_UD));}}}}
}
function togglePause(){if(state==='play'){state='pause';document.querySelectorAll('#pause .mwAsk').forEach(e=>e.remove());show('#pause',true);$('#resumeBtn').focus();}else if(state==='pause'){state='play';show('#pause',false);}}
// 첫 화면이 준비된 뒤 전투 자료를 미리 읽고, 빠른 출전도 같은 요청을 기다린다.
let battleAssets;
function prepareBattle(){
  return battleAssets??=Promise.all([passetsP,mapP,loadBaseSprites(),loadWorldImages(),loadEffects(),loadMonsters(),loadBosses()]);
}
window.addEventListener('load',()=>setTimeout(prepareBattle,0),{once:true});
let startingBattle=false;
/* cm = {foe,st}: 천마레이드(55_cheonma). 그 밖에는 사냥터 전투 */
async function startGame(_ev,cm){
  if(startingBattle)return;
  startingBattle=true;
  try{await prepareBattle();if(!cm?.foe&&EF[huntId()])await efLoad(huntId());}finally{startingBattle=false;}
  const nm=(ACC.id||$('#nm').value||'').trim().slice(0,8)||'무명객';store.set('gh-sect',sect);const F=cm?.q?{k:'head',q:cm.q}:fighter();if(F.k==='head'){if(injLeft(F.q)&&!NOFIGHT[postOf(F.q)]){injPopup(F.q);return;}const w=fightBlock(F.q);if(w){devToast('',w);return;}}const _ks=sect;sect=F.k==='head'?sectOf(eqWeapon(F.q.eq)):F.s;newGame(nm);sect=_ks;G.rt0=performance.now();G.fighter=F;if(F.k==='head')discApply(F.q);else mgApply();hpInit(F);ldBuild(F);if(cm?.foe)cmBuild(cm.foe,cm.st);else if(cm?.storm)stormBuild();else{const id=huntId();if(EF[id])efStart(id);buildWorld(id);}
  $('#ultHz').textContent=P.ld.w==='fist'?'震':P.ld.w==='blade'?'嶽':P.ld.w==='spear'?'龍':P.sect==='dang'?'雨':'劍';$('#ultBtn').style.setProperty('--ulti','url("'+SKI[ultOf(P.ld.w).ic]+'")');show('#title',false);show('#lobby',false);show('#over',false);show('#dex',false);show('#pause',false);show('#lvup',false);$('#hud').classList.add('on');state='play';hudT=0;consStart();if(G.cm)cmBegin();else if(G.storm)stormBegin();else startWave();if(G.pendingLv>0)openLevelUp();}
function toTitle(){state='title';$('#hud').classList.remove('on');show('#over',false);show('#pause',false);show('#lvup',false);show('#title',true);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);renderBoards();loadBoard();}
function showOver(){if(G.cm){cmEnd();return;}if(G.storm){stormEnd();return;}$('#over h2').textContent=G.clear?waveMax()+'파 돌파 · 승리':'강호에 쓰러지다';$('#over .seal').textContent=G.clear?'平定':'敗北';state='over';$('#hud').classList.remove('on');$('#bossbar').classList.remove('on');
  const rec={name:G.name,sect:P.disc?'disc':P.sect,score:score(),kills:G.kills,lv:P.lv,time:Math.floor(G.t),elites:G.elites,bosses:G.bosses};
  const st=[['생존',mmss(rec.time)],['처치',fmt(rec.kills)],['레벨',rec.lv],['보스 격파',rec.bosses]];
  $('#ostats').innerHTML=st.map(s=>`<div><small>${s[0]}</small><b>${s[1]}</b></div>`).join('');$('#oscore').textContent=fmt(rec.score);
  show('#over',true);$('#againBtn').focus({preventScroll:true});if(G.ef)$('#osave').textContent='정예 사냥터 기록은 명인록에 넣지 않습니다.';else submitScore(rec);
  $('#owhere').textContent=(WM.m?WM.m.name+' · ':'')+(G.ef?'정예 '+G.ef.st+'단계':'강호 '+(G.grade||1)+'등급')+' · '+mmss(rec.time);
  if(!G.rew){G.rew=1;runReward(rec);}}

