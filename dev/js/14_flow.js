/* ---------- 화면 전환 ---------- */
const show=(id,on)=>$(id).classList.toggle('on',on);
let curOpts=[];
function openLevelUp(){state='lvup';SND.sfx('sfx_level_up');P.hp=Math.min(P.maxHp,P.hp+1);heartKey='';hudT=0;hud(0);
  const L=P.lv-G.pendingLv+1;let list=(P.disc?P.pool:UPS[P.sect].map((u,i)=>({u,i}))).filter(o=>P.ups[o.i]<(o.u.max||MAXUP)&&(P.disc||!o.u.lock||MG.unl(o.u.lock))&&(!o.u.every5||L%5===0));
  if(list.length>3){const sp=list.filter(o=>o.u.every5),ot=list.filter(o=>!o.u.every5).sort(()=>Math.random()-0.5);list=ot.slice(0,3-sp.length).concat(sp);}curOpts=list.length?list:[{u:FALLBACK,i:-1}];
  $('#lvT').textContent='레벨 '+L+' 달성';
  $('#opts').innerHTML=curOpts.map((o,n)=>`<button class="opt" data-i="${n}">${o.u.ic?`<img class="hzi" src="${SKI[o.u.ic]}" alt="">`:`<span class="hz">${o.u.hz}</span>`}<b>${n+1}. ${o.u.name}</b><span>${o.u.d()}</span><em>${o.i>=0?'단계 '+P.ups[o.i]+' / '+(o.u.max||MAXUP):'무한'}</em></button>`).join('');
  show('#lvup',true);setTimeout(()=>{const f=$('#opts .opt');if(f)f.focus({preventScroll:true});},50);}
function choose(n){if(state!=='lvup')return;const o=curOpts[n];if(!o)return;o.u.ap();SND.sfx('sfx_upgrade');if(o.i>=0)P.ups[o.i]++;G.pendingLv--;ring(P.x,P.y,10,120,0.5,'#a6edc9');
  if(G.pendingLv>0)openLevelUp();else{show('#lvup',false);state='play';}}
$('#opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)choose(+b.dataset.i);});
const DASHCD=3;
function dash(){if(state!=='play'||P.dashCd>0)return;P.dashCd=DASHCD;SND.sfx('sfx_dash',{vol:.7});P.dashT=0.18;P.dvx=P.dx;P.dvy=P.dy;G.gt=0;if(P.disc)bfx('after',P.x,P.y-12,110,.3,Math.atan2(P.dy,P.dx));{const a=Math.atan2(P.dy,P.dx);if(P.sect==='hwasan')sfx({k:'h_wave',x:P.x+P.dx*70,y:P.y+P.dy*70+6,ang:a,sc:0.5,dur:0.38,fl:Math.cos(a)<0,alpha:0.85});else sfx({k:'d_spin',x:P.x,y:P.y,sc:0.45,dur:0.3,alpha:0.8});}for(let i=0;i<12;i++){const a=Math.random()*6.283;part(P.x,P.y+14,Math.cos(a)*rand(20,80),Math.sin(a)*rand(10,40),rand(.25,.5),'#cfd8c8',3);}hudT=0;}

/* ---------- 필살기 ---------- */
const ULTN={hwasan:['태극검진','太極劍陣 · 검진을 펼쳐 주변을 검기로 휩쓴다'],dang:['만천화우','滿天花雨 · 바라보는 방향으로 비도를 쏟아붓는다']};
function ultimate(){if(P&&P.disc)return;if(state!=='play'||G.ult<100)return;G.ult=0;G.ultCool=10;SND.sfx(P.sect==='dang'?'sfx_poison_needle':'sfx_sword_energy');const n=ULTN[P.sect];banner(n[0],n[1]);G.ultFx=0.7;P.inv=Math.max(P.inv,0.6);hudT=0;
  if(!RM)G.shake=10;ring(P.x,P.y,10,260,0.6,P.sect==='dang'?'#c59bff':'#7fb8ff');
  if(P.sect==='hwasan')G.ultH={t:1.75,tick:0};else{G.ultD={n:12,tick:0,ang:Math.atan2(P.dy,P.dx)};sfx({k:'d_spin',follow:1,sc:1.25,dur:0.7});}}
function updateUlt(dt,rdt){
  if(!G.ultH&&!G.ultD){if(G.ultCool>0)G.ultCool-=rdt;else G.ult=Math.min(100,G.ult+rdt*1.2);}
  if(G.ultH){const u=G.ultH;u.t-=dt;u.tick-=dt;P.inv=Math.max(P.inv,0.2);const R=150;
    if(u.tick<=0){u.tick=0.25;SND.sfx('sfx_sword_slash',{vol:.45,rate:1.15+Math.random()*0.2});query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,42*atkMul(),e.x-P.x,e.y-P.y,160,false,true,true);}
      for(let i=0;i<3;i++){const a=Math.random()*6.283,rr=rand(40,R*0.8);sfx({k:'h_cres2',x:P.x+Math.cos(a)*rr,y:P.y+Math.sin(a)*rr,ang:a+1.57*(Math.random()<.5?1:-1),sc:rand(0.9,1.2),dur:0.3,fl:Math.random()<.5});}
      for(let i=0;i<2;i++){const a=Math.random()*6.283,rr=rand(30,R);sfx({k:'h_burst',x:P.x+Math.cos(a)*rr,y:P.y+Math.sin(a)*rr*0.7+10,sc:rand(0.7,1),dur:0.4,g:1});}
      for(let i=0;i<4;i++){const a=Math.random()*6.283;sfx({k:'h_fsword',x:P.x,y:P.y-6,vx:Math.cos(a)*480,vy:Math.sin(a)*480,ang:a,sc:0.6,dur:0.32,fl:Math.cos(a)<0});}
      for(let i=0;i<26;i++){const a=Math.random()*6.283,rr=Math.random()*R;part(P.x+Math.cos(a)*rr,P.y+Math.sin(a)*rr-30,rand(-30,30),rand(20,70),rand(.6,1.1),Math.random()<.7?'#7fc0ff':'#e6f3ff',3);}}
    if(u.t<=0){G.ultH=null;query(P.x,P.y,R+40,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+40+e.r)continue;damage(e,130*atkMul(),e.x-P.x,e.y-P.y,900,true,true);}
      SND.sfx('sfx_sword_spin');sfx({k:'h_swirl',follow:1,sc:(R+40)*2.2/96,dur:0.55});for(let i=0;i<14;i++){const a=i/14*6.283;sfx({k:'h_fsword',x:P.x,y:P.y-6,vx:Math.cos(a)*560,vy:Math.sin(a)*560,ang:a,sc:0.7,dur:0.4,fl:Math.cos(a)<0});}ring(P.x,P.y,20,R+60,0.5,'#ffffff');if(!RM){G.shake=12;G.hitstop=0.1;}}}
  if(G.ultD){const u=G.ultD;u.tick-=dt;P.inv=Math.max(P.inv,0.2);
    if(u.tick<=0){u.tick=0.09;u.n--;SND.sfx('sfx_poison_needle',{vol:.3,gap:.08,rate:1+Math.random()*.15});const tgt=Math.atan2(P.dy,P.dx);let df=tgt-u.ang;df=Math.atan2(Math.sin(df),Math.cos(df));u.ang+=df*0.5;const ca=Math.cos(u.ang),sa=Math.sin(u.ang);for(let i=-3;i<=3;i++){const o=i*12+rand(-3,3),a=u.ang+i*0.035+rand(-0.02,0.02);G.proj.push({x:P.x-sa*o,y:P.y+ca*o,vx:Math.cos(a)*540,vy:Math.sin(a)*540,a,life:0.85,pierce:5,bounce:0,hits:[],m:1.4});}
      sfx({k:'d_fan',follow:1,ox:ca*18,oy:sa*18-6,ang:u.ang,sc:0.75,dur:0.2,fl:ca<0});if(Math.abs(ca)>0.2)P.face=ca<0?-1:1;for(let i=0;i<10;i++)part(P.x+Math.cos(u.ang)*14,P.y+Math.sin(u.ang)*14-4,Math.cos(u.ang)*rand(60,220)+rand(-40,40),Math.sin(u.ang)*rand(60,220)+rand(-40,40),0.3,i%2?'#ffffff':'#c59bff',2);if(!RM)G.shake=Math.max(G.shake,3);
      if(u.n<=0){G.ultD=null;const cx2=P.x+ca*150,cy2=P.y+sa*150;SND.sfx('sfx_poison_burst');sfx({k:'d_cloud',x:cx2,y:cy2+40,sc:1.5,dur:1.1,g:1});query(cx2,cy2,100,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-cx2,e.y-cy2)>100+e.r)continue;damage(e,90*atkMul(),e.x-cx2,e.y-cy2,300,true,true,true);}if(!RM)G.shake=Math.max(G.shake,7);}}}
}
function togglePause(){if(state==='play'){state='pause';show('#pause',true);$('#resumeBtn').focus();}else if(state==='pause'){state='play';show('#pause',false);}}
async function startGame(){await assetsP;await wmapP;await mapP;await passetsP;await fxP;await massetsP;await bassetsP;const nm=(ACC.id||$('#nm').value||'').trim().slice(0,8)||'무명객';store.set('gh-sect',sect);const _ks=sect,_ud=DISC.use();if(_ud&&BUSY.includes(DISC.cur().post)){const q=DISC.cur();devToast('',q.n+(q.post==='quest'?'은(는) 협행 중이라 출전할 수 없습니다':'은(는) 폐관수련 중이라 출전할 수 없습니다'));return;}if(_ud)sect=DISC.body();newGame(nm);sect=_ks;if(_ud)discApply();else{mgApply();$('#ultBtn').style.display='';}buildWorld();
  $('#ultHz').textContent=P.sect==='dang'?'雨':'劍';$('#ultBtn').style.setProperty('--ulti','url("'+SKI[P.sect==='dang'?'sk_ultd2':'sk_ult_h']+'")');show('#title',false);show('#lobby',false);show('#over',false);show('#dex',false);show('#pause',false);show('#lvup',false);$('#hud').classList.add('on');state='play';hudT=0;startWave();}
function toTitle(){state='title';$('#hud').classList.remove('on');show('#over',false);show('#pause',false);show('#lvup',false);show('#title',true);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);renderBoards();loadBoard();}
function showOver(){$('#over h2').textContent=G.reaper?'30분 생존 · 천마에게 쓰러지다':'강호에 쓰러지다';$('#over .seal').textContent=G.reaper?'平定':'敗北';state='over';$('#hud').classList.remove('on');$('#bossbar').classList.remove('on');
  const rec={name:G.name,sect:P.disc?'disc':P.sect,score:score(),kills:G.kills,lv:P.lv,time:Math.floor(G.t),elites:G.elites,bosses:G.bosses};
  const st=[['생존',mmss(rec.time)],['처치',fmt(rec.kills)],['레벨',rec.lv],['보스 격파',rec.bosses]];
  $('#ostats').innerHTML=st.map(s=>`<div><small>${s[0]}</small><b>${s[1]}</b></div>`).join('');$('#oscore').textContent=fmt(rec.score);
  show('#over',true);$('#againBtn').focus({preventScroll:true});submitScore(rec);
  {const gg=Math.floor(rec.score/10),gj=G.bosses+(G.reaper?5:0),sc=G.elites+G.bosses*3;store.set('gh-gold',String(ACC.gold+gg));store.set('gh-geum',String(ACC.geum+gj));store.set('gh-scroll',String(ACC.scroll+sc));store.set('gh-aexp',String(ACC.aexp+rec.score));SND.sfx('sfx_reward');$('#oreward').textContent='보상 · 은자 +'+fmt(gg)+(gj?' · 금자 +'+gj:'')+(sc?' · 비급 조각 +'+sc:'')+Object.entries(G.frags||{}).map(([k,n])=>' · '+(MGNEW[k]||MUG[k]).name+' 비급 조각 +'+n).join('')+' · 협객 경험치 +'+fmt(rec.score);if(P.disc)discRunExp(rec.score);}}

