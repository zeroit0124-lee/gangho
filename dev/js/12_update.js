/* ---------- 효과 ---------- */
function part(x,y,vx,vy,life,col,size){if(G.parts.length>=MAXP)return;G.parts.push({x,y,vx,vy,life,max:life,col,size});}
function text(x,y,s,col,life,sz){if(G.texts.length>=MAXT)G.texts.shift();G.texts.push({x,y,s,col,life:life||0.6,max:life||0.6,sz:sz||14});}
function ring(x,y,r0,r1,life,col){G.rings.push({x,y,r0,r1,life,max:life,col});}
function updateFx(dt){
  const dr=Math.pow(0.06,dt);
  let j=0;for(const q of G.parts){q.life-=dt;if(q.life<=0)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=dr;q.vy*=dr;G.parts[j++]=q;}G.parts.length=j;
  j=0;for(const t of G.texts){t.life-=dt;if(t.life<=0)continue;t.y-=34*dt;G.texts[j++]=t;}G.texts.length=j;
  j=0;for(const s of G.slashes){s.life-=dt;if(s.life>0)G.slashes[j++]=s;}G.slashes.length=j;
  j=0;for(const f of G.sfx){f.t+=dt;if(f.vx){f.x+=f.vx*dt;f.y+=f.vy*dt;}if(f.t<f.dur)G.sfx[j++]=f;}G.sfx.length=j;
  j=0;for(const g of G.ghosts){g.life-=dt;if(g.life>0)G.ghosts[j++]=g;}G.ghosts.length=j;
  j=0;for(const r of G.rings){r.life-=dt;if(r.life>0)G.rings[j++]=r;}G.rings.length=j;
  G.shake=Math.max(0,G.shake-dt*30);G.hurt=Math.max(0,G.hurt-dt);
}

/* ---------- 업데이트 ---------- */
function update(dt,rdt){
  if(rdt===undefined)rdt=dt; // rdt: 실제 시간 (몹 리젠·웨이브·생존시간), dt: 느려진 게임 시간
  G.t+=rdt;G.ct+=dt;for(const k in G.buffs)if(G.buffs[k]>0)G.buffs[k]=Math.max(0,G.buffs[k]-dt);
  if(G.clear){showOver();return;}
  if(G.storm)stormUpdate(rdt);else if(!G.cm){G.waveT=Math.max(0,G.waveT-rdt);if(!G.waveT&&G.wave<waveMax())startWave();}
  if(G.spawnLeft>0){G.spawnCd-=rdt;while(G.spawnCd<=0&&G.spawnLeft>0){if(G.enemies.length>=MAXE){G.spawnCd=0.25;break;}spawnEnemy(G.ef?efPick():pickType(G.wave));G.spawnLeft--;G.spawnCd+=G.spawnGap;}}
  // 이동
  let mx=0,my=0;
  if(keys.ArrowLeft||keys.KeyA)mx-=1;if(keys.ArrowRight||keys.KeyD)mx+=1;if(keys.ArrowUp||keys.KeyW)my-=1;if(keys.ArrowDown||keys.KeyS)my+=1;
  if(joy){const jx=joy.x-joy.x0,jy=joy.y-joy.y0,jl=Math.hypot(jx,jy);if(jl>6){mx=jx/Math.max(jl,46);my=jy/Math.max(jl,46);}}
  stTick(dt);{const k=stDir();mx*=k;my*=k;}
  let ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;ml=1;}
  P.slowLeft=Math.max(0,(P.slowLeft||0)-dt);P.cleanseT=Math.max(0,(P.cleanseT||0)-dt);if(P.cleanse&&P.slowLeft&&!P.cleanseT){P.slowLeft=0;P.cleanseT=CLEANSE_T;}const sp=100*(P.slowLeft?0.8:1)*stSpd()*(G.buffs.spd>0?1.4:1)*P.spdM*(galeOn()?1+MV2.wind.spd*P.ppb:1)*(P.hp<=P.maxHp*.3?1+(P.flee||0):1);P.dashCd=Math.max(0,P.dashCd-dt);if(P.dashCd<=0&&P.dashCh<P.dashMax){P.dashCh++;if(P.dashCh<P.dashMax)P.dashCd=DASHCD*P.dashCdM;}
  if(P.dashT>0){const step=Math.min(dt,P.dashT);P.x+=P.dvx*820*step;P.y+=P.dvy*820*step;G.gt-=dt;if(G.gt<=0){G.gt=0.03;G.ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3});}}
  else{P.x+=mx*sp*dt;P.y+=my*sp*dt;}
  if(P.dashT>-1)P.dashT-=dt;if(P.dashOn&&P.dashT<=0){P.dashOn=0;dashFx('end');}pushObs(P,P.r);clampArena(P);P.moving=ml>0.1;
  if(P.moving){P.dx=mx/ml;P.dy=my/ml;P.anim+=dt;if(Math.abs(mx)>0.15)P.face=mx<0?-1:1;}
  P.inv=Math.max(0,P.inv-dt);P.atkT=Math.max(0,(P.atkT||0)-dt);
  // 적 이동
  const farX=VW*0.9+220,farY=VH*0.9+220;
  for(const e of G.enemies){if(e.dead)continue;if(e.scd>0)e.scd-=dt;if(e.pT>0){e.pT-=dt;e.ptk=(e.ptk||0)-dt;if(e.ptk<=0){e.ptk=0.5;damage(e,e.psn*(3+3*P.poison)*0.5*atkMul()*P.psnM,0,0,0,false,false,true,SRC_DOT);for(let q=0;q<2;q++)part(e.x+rand(-8,8),e.y-8,rand(-15,15),rand(-40,-15),0.5,q?'#9be36b':'#c59bff',2);if(e.dead)continue;}}
    if(e.blT>0){e.blT-=dt;e.blk-=dt;if(e.blk<=0){e.blk=0.5;damage(e,e.blD*BLEED_P*e.bl*0.5,0,0,0,false,false,true,SRC_BLEED);if(e.dead)continue;}}else e.bl=0;
    if(e.brk>0){e.brk-=dt;if(e.brk<=0)e.po=e.pom;}if(e.vulT>0)e.vulT-=dt;if(e.yinT>0)e.yinT-=dt;if(e.sapT>0)e.sapT-=dt;if(e.shT>0)e.shT-=dt;if(e.root>0)e.root-=dt;if(e.frz>0)e.frz-=dt;
    if(e.cm){cmStep(e,dt,rdt);if(state!=='play'){updateFx(dt);return;}continue;}
    const d=ET[e.t];let dx=P.x-e.x,dy=P.y-e.y;
    if(Math.abs(dx)>farX||Math.abs(dy)>farY){const side=Math.abs(P.dx)>Math.abs(P.dy)?(P.dx>0?1:3):(P.dy>0?2:0);const p=edgePos(side);e.x=p[0];e.y=p[1];dx=P.x-e.x;dy=P.y-e.y;}
    const l=Math.hypot(dx,dy)||1;let vx=dx/l*e.spd,vy=dy/l*e.spd;
    if(d.fly){const w=Math.sin(G.t*6+e.ph)*0.7*e.spd;vx+=-dy/l*w;vy+=dx/l*w;}
    if(e.stun>0){e.stun-=dt;vx=0;vy=0;}if(e.wsT>0)e.wsT-=dt;if(e.slT>0){e.slT-=dt;vx*=.45;vy*=.45;}else if(e.wsT>0){vx*=1-MVFX.wind.slow;vy*=1-MVFX.wind.slow;}if(e.sapT>0){vx*=1-P.sap;vy*=1-P.sap;}
    if(d.boss&&e.sk&&MSPR[e.sk]&&MSPR[e.sk].pat&&!(e.brk>0)){e.patT-=dt;if(e.patT<=0){e.patT=rand(4.5,6.5);SND.sfx('sfx_warning',{vol:.5,gap:.3});if(G.ef)efPat(e);else G.hazards.push({x:P.x,y:P.y,sk:e.sk,t:0,warn:0.9,r:48,hit:false,col:({dragon:'#7fb4ff',general:'#ff7040',fox:'#ff8ad0'})[e.sk]||'#ff5050'});}}
    if(d.boss){e.dt-=dt;if(e.st===0&&e.dt<=0){e.st=1;e.dt=0.75;}else if(e.st===1){vx=0;vy=0;if(e.dt<=0){e.st=2;e.dt=0.55;e.ax=dx/l;e.ay=dy/l;}}else if(e.st===2){vx=e.ax*e.spd*5;vy=e.ay*e.spd*5;if(e.dt<=0){e.st=0;e.dt=4.5;}}}
    if(e.brk>0||e.root>0||e.frz>0){vx=0;vy=0;}
    e.x+=(vx+e.kx)*dt;e.y+=(vy+e.ky)*dt;if(!d.fly&&e.t!=='magyo'&&!e.reaper)pushObs(e,e.r*0.7,(e.id&1?1:-1)*e.spd*dt*0.9);const kd=Math.min(1,dt*9);e.kx-=e.kx*kd;e.ky-=e.ky*kd;e.flash-=dt;if(e.sq>0)e.sq-=dt;if(Math.abs(dx)>4)e.face=dx<0?-1:1;}
  // 시체(사망 연출)·보스 패턴 장판
  {let j=0;for(const c of G.corpses){c.t+=dt;if(c.t<1.3)G.corpses[j++]=c;}G.corpses.length=j;}
  {let j=0;for(const h of G.hazards){h.t+=dt;if(!h.hit&&h.t>=h.warn){h.hit=true;if(h.storm)stormHit(h);if(state==='play'&&P.inv<=0&&P.dashT<-0.1&&Math.hypot(P.x-h.x,P.y-h.y)<h.r){{const b=P.hp;if(h.storm){G.storm.hit++;hurt(P.maxHp*STORM.hit);if(P.hp<b&&P.hp>0)stAdd('shock');}else{hurt(enemyHit('pat'));if(Math.random()>=P.resist)P.slowLeft=1;if(P.hp<b)stFoe(h);}}}}if(h.t<h.warn+0.6)G.hazards[j++]=h;}G.hazards.length=j;}
  buildGrid();
  // 겹침 방지
  for(const a of grid.values()){const n=Math.min(a.length,10);for(let i=0;i<n;i++)for(let k=i+1;k<n;k++){const p=a[i],q=a[k];const dx=q.x-p.x,dy=q.y-p.y,rr=(p.r+q.r)*0.8,d2=dx*dx+dy*dy;if(d2<rr*rr&&d2>0.01){const d=Math.sqrt(d2),push=(rr-d)*0.5;const ux=dx/d,uy=dy/d;const wp=ET[p.t].boss?0.05:1,wq=ET[q.t].boss?0.05:1;p.x-=ux*push*wp;p.y-=uy*push*wp;q.x+=ux*push*wq;q.y+=uy*push*wq;}}}
  // 공격
  updateUlt(dt,rdt);
  if(P.moon){P.moonT=(P.moonT||0)-dt;if(P.moonT<=0){P.moonT=Math.max(1.6,3.6*Math.pow(.9,P.moon-1))*P.cdK;query(P.x,P.y,300,tmp);const c=tmp.filter(e=>!e.dead).sort(()=>Math.random()-.5).slice(0,2+P.moon+(P.sx.moon?1:0));if(c.length)SND.sfx('sfx_sword_slash',{vol:.4,rate:1.4});
    for(const e of c){const ex=e.x,ey=e.y;sfx({k:'h_moon',x:ex,y:ey+16,sc:.84,dur:.55,at:[0,.07,.18,.68]});const hit=[];query(ex,ey,48,hit);for(const h of hit){if(h.dead||Math.hypot(h.x-ex,h.y-ey)>48+h.r)continue;damage(h,40*atkMul()*(1+.15*(P.moon-1)),h.x-ex,h.y-ey,120,false,false,true,P.ld.byId.moon);}}}}
  if(P.tjh){if(G.tjT>0){G.tjT-=dt;P.tjA=(P.tjA||0)+5*dt;P.tjk=(P.tjk||0)-dt;const Rj=tjR();if(P.tjk<=0){P.tjk=0.25;query(P.x,P.y,Rj,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>Rj+e.r)continue;damage(e,TJ.dmg*atkMul()*(1+.2*(P.tjh-1)),e.x-P.x,e.y-P.y,160,false,true,true,P.ld.byId.tjh);}}}
    else{P.tjC=(P.tjC||4)-dt;if(P.tjC<=0){P.tjC=Math.max(5,9*Math.pow(.9,P.tjh-1))*P.cdK;G.tjT=G.tjD=2.2+.3*P.tjh;SND.sfx('sfx_sword_spin');}}}
  if(P.mist){P.mistT=(P.mistT||0)-dt;if(P.mistT<=0){P.mistT=2.2*P.cdK;const r=(55+8*P.mist)*(P.sx.mist?1.15:1)*P.natureArea,du=3+.3*P.mist;G.clouds.push({x:P.x,y:P.y,r,t:du,k:0});sfx({k:'d_fog',x:P.x,y:P.y+4,sc:r*2.1/160,dur:du,g:1,alpha:.72,at:[0,.04,.1,.88]});}}
  if(G.clouds.length){let j=0;for(const c of G.clouds){c.t-=dt;c.k-=dt;if(c.k<=0){c.k=0.5;query(c.x,c.y,c.r,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-c.x,e.y-c.y)>c.r+e.r)continue;damage(e,(8+5*P.mist)*atkMul(),0,0,0,false,false,true,P.ld.byId.mist);}}if(c.t>0)G.clouds[j++]=c;}G.clouds.length=j;}
  if(P.tdg){P.tdgT=(P.tdgT||3)-dt;if(P.tdgT<=0){P.tdgT=Math.max(4,8*Math.pow(.9,P.tdg-1));const Rn=200+20*P.tdg;SND.sfx('sfx_poison_burst');ring(P.x,P.y,10,Rn,0.55,'#b06bff');sfx({k:'d_cloud',x:P.x,y:P.y+Rn*0.5,sc:Rn*2/(FXS.d_cloud?FXS.d_cloud.cw:120),dur:0.9,g:1,alpha:.7});query(P.x,P.y,Rn,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>Rn+e.r)continue;damage(e,35*atkMul()*(1+.25*(P.tdg-1)),e.x-P.x,e.y-P.y,200,false,false,true);if(!e.dead){e.psn=3;e.pT=3*P.dotK;}}}}
  if(P.orb){const n=P.orb,Ro=62;P.orbA+=3.4*dt;query(P.x,P.y,Ro+40,tmp);const hit=tmp.slice();for(let i=0;i<n;i++){const a=P.orbA+i*6.283/n,ox=P.x+Math.cos(a)*Ro,oy=P.y+Math.sin(a)*Ro;for(const e of hit){if(e.dead||(e.oT||0)>G.t)continue;const dx=e.x-ox,dy=e.y-oy;if(dx*dx+dy*dy<(e.r+14)*(e.r+14)){e.oT=G.t+0.45;damage(e,P.sec.s_syg?mainHit()*.8:16*atkMul(),e.x-P.x,e.y-P.y,P.sec.s_syg?60:220,false,true,true,P.sec.s_syg?P.ld.baseS:undefined);}}}}
  if(P.ld)discUpdate(dt);
  if(P.pend>0){P.pend-=dt;if(P.pend<=0&&P.ld.w!=='dagger')P.ld.w==='fist'?fistMain(true):swingHwasan(true);}
  csUpdate(dt);
  const pd=20*atkMul()*P.ddm;let j=0;
  for(const p of G.proj){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;let alive=p.life>0;
    if(alive&&p.pierce<=1&&WM.m){for(const o of nearObs(p.x,p.y,90,_no)){if(o.r&&(p.x-o.x)**2+(p.y-o.y)**2<(o.r*0.85)**2){alive=false;for(let q=0;q<4;q++)part(p.x,p.y,rand(-70,70),rand(-70,70),0.25,'#d8d0c0',2);break;}}}
    if(alive){query(p.x,p.y,10,tmp);for(const e of tmp){if(e.dead||p.hits.indexOf(e.id)>=0)continue;const dx=e.x-p.x,dy=e.y-p.y;if(dx*dx+dy*dy<(e.r+7)*(e.r+7)){if(p.volley&&!p.volley.hit){p.volley.hit=true;weaponHit();}
      damage(e,p.dmg!=null?p.dmg:pd*(p.m||1),p.vx,p.vy,60,false,false,!!p.m,p.src||null);if(!p.fs){const d0=ET[e.t];if(!p.src&&!d0.boss&&!(e.scd>0)){e.stun=Math.max(e.stun||0,d0.elite?0.08:0.2);e.scd=0.6;}if(P.poison&&!(p.src&&p.src.nofx)){e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;}}p.hits.push(e.id);part(p.x,p.y,rand(-60,60),rand(-60,60),0.25,'#dfe7f0',2);if(--p.pierce<=0){if(p.bounce>0){let t=null,bd=320*320;for(const o of G.enemies){if(o.dead||p.hits.indexOf(o.id)>=0)continue;const dx=o.x-p.x,dy=o.y-p.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;t=o;}}if(t){p.bounce--;p.pierce=1;p.a=Math.atan2(t.y-p.y,t.x-p.x);p.vx=Math.cos(p.a)*470;p.vy=Math.sin(p.a)*470;p.life=Math.max(p.life,0.9);skillBurst('hop',p.x,p.y,Math.hypot(t.x-p.x,t.y-p.y),.3,p.a);for(let q=0;q<4;q++)part(p.x,p.y,rand(-80,80),rand(-80,80),0.25,'#ffd36b',2);break;}}alive=false;break;}}}}
    if(alive)G.proj[j++]=p;else if(P.sec.rain&&p.src===P.ld.baseS&&!p.ret&&!p.weaponDart&&!p.fs)G.secQ.push(p);}G.proj.length=j;
  // 투사체 순회와 압축이 끝난 뒤에만 새 비도를 추가한다.
  while(P.ld.artPending>0){P.ld.artPending--;artDarts();}
  // 30분 천마 강림
  if(G.reaper&&!G.reaper.dead&&state==='play'){const e=G.reaper;e.spd+=dt*30;e.stun=0;e.brk=e.root=e.frz=0;e.kx=0;e.ky=0;if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+4){P.inv=0;hurt(1e9);}}
  // 접촉 피해
  if(!G.cm&&P.inv<=0&&P.dashT<-0.1&&state==='play'){query(P.x,P.y,P.r+50,tmp);for(const e of tmp){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,rr=e.r*0.8+P.r;if(dx*dx+dy*dy<rr*rr){const b=P.hp;hurt(enemyHit(hitKind(e),e));if(P.hp<b)stFoe(e);break;}}}
  if(P.regen&&state==='play')heal(P.maxHp*P.regen*(P.simU?.low&&P.hp<=P.maxHp*.5?P.simU.low:1)*dt,true);if(state==='play')secUpdate(dt);if(P.drT>0)P.drT-=dt;
  // 경험치 구슬
  j=0;for(const g of G.gems){const dx=P.x-g.x,dy=P.y-g.y,d=Math.hypot(dx,dy)||1;if(d<60*(1+.2*sdLv('mag')))g.mag=true;if(g.mag){const s=g.fast?950:Math.max(380,600-d);g.x+=dx/d*s*dt;g.y+=dy/d*s*dt;}
    if(d<P.r+8){gainExp(g.v);continue;}G.gems[j++]=g;}G.gems.length=j;
  // 아이템
  if(!G.cm)G.itemT-=rdt;if(G.itemT<=0){G.itemT=rand(15,22);spawnItemNear();}
  j=0;for(const it of G.items){it.life-=rdt;if(it.life<=0)continue;if(Math.hypot(P.x-it.x,P.y-it.y)<P.r+18){applyItem(it);continue;}G.items[j++]=it;}G.items.length=j;
  // 정리
  j=0;for(const e of G.enemies)if(!e.dead)G.enemies[j++]=e;G.enemies.length=j;
  if(G.boss&&G.boss.dead)G.boss=G.enemies.find(e=>ET[e.t].boss)||null;
  updateFx(dt);
}

