/* ---------- 렌더 ---------- */

/* 검기 궤적: 꼬리는 가늘고 머리는 두꺼운 초승달이 휘둘러지는 방향으로 쓸고 지나간다 */
const easeOut=t=>1-(1-t)*(1-t)*(1-t);
/* 주인공 발밑 고리: 어두운 테두리 + 밝은 선이라 밝은 바닥·어두운 바닥 모두에서 보인다 */
function footRing(x,y){ctx.beginPath();ctx.ellipse(x,y,21,9,0,0,6.283);ctx.lineWidth=5;ctx.strokeStyle='rgba(8,6,4,.8)';ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle='#ffe27a';ctx.stroke();}
function crescent(cx,cy,r,aT,aH,wMax,col,alpha){const N=16;ctx.globalAlpha=alpha;ctx.fillStyle=col;ctx.beginPath();
  for(let i=0;i<=N;i++){const t=i/N,a=aT+(aH-aT)*t,w=wMax*Math.pow(t,1.4);ctx.lineTo(cx+Math.cos(a)*(r+w*0.6),cy+Math.sin(a)*(r+w*0.6));}
  for(let i=N;i>=0;i--){const t=i/N,a=aT+(aH-aT)*t,w=wMax*Math.pow(t,1.4);ctx.lineTo(cx+Math.cos(a)*(r-w*0.4),cy+Math.sin(a)*(r-w*0.4));}
  ctx.closePath();ctx.fill();}
function drawSlash(s,p){const cx=P.x,cy=P.y;
  if(s.fin){const sw=Math.PI*2.2,head=s.ang+sw*easeOut(Math.min(1,p*1.5))*s.dir,tail=s.ang+sw*easeOut(Math.max(0,p*1.5-0.45))*s.dir,fade=p<0.7?1:1-(p-0.7)/0.3,r=s.r*0.85;
    crescent(cx,cy,r,tail,head,s.r*0.42,'#f08ca0',0.55*fade);crescent(cx,cy,r+2,tail+(head-tail)*0.35,head,s.r*0.2,'#ffffff',0.9*fade);
    const rr=s.r*(0.4+0.9*easeOut(p));ctx.globalAlpha=0.5*(1-p);ctx.strokeStyle='#ffe1e8';ctx.lineWidth=4*(1-p)+1;ctx.beginPath();ctx.arc(cx,cy,rr,0,6.283);ctx.stroke();}
  else{const sw=Math.PI*0.62,a0=s.ang-sw*s.dir,head=a0+sw*2*easeOut(Math.min(1,p*1.5))*s.dir,tail=a0+sw*2*easeOut(Math.max(0,p*1.5-0.4))*s.dir,fade=p<0.65?1:1-(p-0.65)/0.35,r=s.r*0.74;
    crescent(cx,cy,r,tail,head,s.r*0.66,'#ff7fa0',0.72*fade);crescent(cx,cy,r+3,tail+(head-tail)*0.25,head,s.r*0.3,'#ffffff',fade);
    if(p<0.55){const hx=cx+Math.cos(head)*(r+4),hy=cy+Math.sin(head)*(r+4);ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.fillRect((hx-1)|0,(hy-4)|0,2,8);ctx.fillRect((hx-4)|0,(hy-1)|0,8,2);}}
  ctx.globalAlpha=1;}
function render(){
  const zt=G.wave>=10?Math.max(0.7,1-(G.wave-9)*0.03):1;ZOOM+=(zt-ZOOM)*0.03;if(Math.abs(zt-ZOOM)<0.001)ZOOM=zt;VW=W/ZOOM;VH=H/ZOOM;const DZ=DPR*ZOOM;
  ctx.setTransform(DZ,0,0,DZ,0,0);ctx.imageSmoothingEnabled=false;
  const sx=G.shake?(Math.random()-0.5)*G.shake:0,sy=G.shake?(Math.random()-0.5)*G.shake:0;
  const cx=Math.round(P.x-VW/2+sx),cy=Math.round(P.y-VH/2+sy),T=GROUND.T;
  // drawGround가 화면 전체를 덮는 경우 이전 바탕을 생략한다.
  if(!WM.m){if(MAPI){ctx.fillStyle='#3b4560';ctx.fillRect(0,0,VW+2,VH+2);}else{ctx.save();ctx.translate(-(((cx%T)+T)%T),-(((cy%T)+T)%T));ctx.fillStyle=GROUND.pat||'#56702f';ctx.fillRect(0,0,VW+T,VH+T);ctx.restore();}}
  ctx.setTransform(DZ,0,0,DZ,-cx*DZ,-cy*DZ);
  drawGround(cx,cy);prepObs(cx,cy);
  if(MAPI){const S=MAPS,ix0=Math.max(0,Math.floor((cx-MAPOX)/S)-1),iy0=Math.max(0,Math.floor((cy-MAPOY)/S)-1),ix1=Math.min(MAPI.width,Math.ceil((cx+VW-MAPOX)/S)+1),iy1=Math.min(MAPI.height,Math.ceil((cy+VH-MAPOY)/S)+1);if(ix1>ix0&&iy1>iy0)ctx.drawImage(MAPI,ix0,iy0,ix1-ix0,iy1-iy0,MAPOX+ix0*S,MAPOY+iy0*S,(ix1-ix0)*S,(iy1-iy0)*S);}
  const x0=cx-90,x1=cx+VW+90,y0=cy-90,y1=cy+VH+90,vis=(x,y)=>x>x0&&x<x1&&y>y0&&y<y1;
  for(const g of G.gems)if(vis(g.x,g.y))ctx.drawImage(GEM[g.v>=10?2:g.v>=2?1:0].n,(g.x-5)|0,(g.y-5)|0);
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const it of G.items){if(!vis(it.x,it.y)||(it.life<5&&((G.t*7)|0)%2))continue;const d=IT[it.k],y=it.y+Math.sin(G.t*4+it.ph)*3;
    ctx.globalAlpha=0.35+0.25*Math.sin(G.t*4);ctx.strokeStyle=d.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(it.x,it.y,24+6*Math.sin(G.t*3+it.ph),0,6.283);ctx.stroke();
    ctx.globalAlpha=0.25;ctx.fillStyle=d.col;ctx.beginPath();ctx.ellipse(it.x,it.y+16,14,4,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
    ctx.drawImage(ICON[it.k],(it.x-16)|0,(y-20)|0,32,32);badge(it.x,it.y+24,d.lab,d.col,10);}
  ctx.textBaseline='alphabetic';
  if(G.enemies.length<900)G.enemies.sort((a,b)=>a.y-b.y);
  let playerDrawn=false;
  const pd=dirOf(P.dx,P.dy);
  const drawPlayer=()=>{playerDrawn=true;const PS=PSPR[P.disc&&PSPR.disc?'disc':P.sect];if(!PS)return;const axf=f=>f<0?PS.ax2:PS.ax;
    if(G.ghosts.length){const S0=PS.dash[1];for(const g of G.ghosts){ctx.globalAlpha=g.life/0.3*0.45;ctx.drawImage(g.face<0?S0.wf:S0.wn,(g.x-axf(g.face))|0,(g.y+PS.oy-PS.h)|0);}ctx.globalAlpha=1;}
    let S=null;const cyc=(a,sp,t)=>a[((t*sp)|0)%a.length];
    if(state==='dying'||state==='over'){const a=PS.death;S=a[Math.min(a.length-1,Math.floor(Math.max(0,1.1-G.overT)/0.85*a.length))];}
    else if(G.hurt>0&&P.atkT<=0&&P.dashT<=0)S=PS.hurt[0];
    else if(!(P.inv>0&&G.hurt<=0&&P.dashT<=0&&((G.t*18)|0)%2)){
      if(P.atkT>0){const a=P.atkFin&&P.sect==='hwasan'?PS.fin:PS.atk;S=a[Math.min(a.length-1,Math.floor((1-P.atkT/(P.atkMax||0.3))*a.length))];}
      else if(P.dashT>0)S=cyc(PS.dash,14,P.anim);else if(P.moving&&G.buffs.spd>0)S=cyc(PS.run,12,P.anim);
      else if(P.moving)S=cyc(PS.walk,9,P.anim);else S=cyc(PS.idle,4,G.t);}
    footRing(P.x,P.y+PS.oy-3);   // 무적 깜빡임으로 몸이 안 그려지는 프레임에도 보이게
    if(S){ctx.drawImage(SHADOW,(P.x-16)|0,(P.y+PS.oy-7)|0,32,8);ctx.drawImage(P.face<0?S.f:S.n,(P.x-axf(P.face))|0,(P.y+PS.oy-PS.h)|0);if(P.disc&&P.dname)badge(P.x,(P.y+PS.oy-PS.h+2)|0,P.dname,'#ffe6a0',9);}};
  if(G.ultH&&FXS.h_form){const u=G.ultH,F=FXS.h_form,el=1.75-u.t,i=el<0.5?Math.floor(el/0.5*3):3+(((el*6)|0)%2),k=(150*2.1)/F.cw;ctx.globalAlpha=u.t<0.25?u.t/0.25:1;ctx.drawImage(F.fr[i],P.x-F.cw*k/2,P.y+26-F.ch*k+18,F.cw*k,F.ch*k);ctx.globalAlpha=1;}
  for(const r of G.rings)if(r.shape?.width||r.fx==='bud'||bladeBehind(r))drawSkillBurst(r);
  for(const f of G.sfx)if(f.g)drawFX(f,cx,cy,DZ);
  for(const h of G.hazards){const M=MSPR[h.sk];if(h.t<h.warn){const k=h.t/h.warn;ctx.globalAlpha=0.18+0.25*k;ctx.fillStyle=h.col;ctx.beginPath();ctx.ellipse(h.x,h.y,h.r,h.r*0.55,0,0,6.283);ctx.fill();ctx.globalAlpha=0.9;ctx.strokeStyle=h.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(h.x,h.y,h.r*k,h.r*0.55*k,0,0,6.283);ctx.stroke();ctx.globalAlpha=1;}
    else if(M&&M.pat){const i=Math.min(M.pat.length-1,Math.floor((h.t-h.warn)/0.6*M.pat.length));ctx.globalAlpha=h.t-h.warn>0.45?Math.max(0,1-(h.t-h.warn-0.45)/0.15):1;ctx.drawImage(M.pat[i].n,(h.x-M.pw/2)|0,(h.y+14-M.ph)|0);ctx.globalAlpha=1;}}
  for(const c of G.corpses){const M=MSPR[c.sk];if(!M||!M.death)continue;const n=M.death.length,i=Math.min(n-1,Math.floor(c.t/0.6*n)),fr=M.death[i],fl=c.face<0;ctx.globalAlpha=c.t>0.9?Math.max(0,1-(c.t-0.9)/0.4):1;ctx.drawImage(fl?fr.f:fr.n,(c.x-(fl?M.ax2:M.ax))|0,(c.y-M.h/2)|0);ctx.globalAlpha=1;}
  for(const e of G.enemies){if(!playerDrawn&&e.y>P.y){flushObs(P.y);drawPlayer();}flushObs(e.y);if(!vis(e.x,e.y))continue;const d=ET[e.t];let S,ax;const MK=MSPR[e.sk||MSPRKEY[e.t]];
    if(MK){const fl=e.face<0,near=Math.hypot(P.x-e.x,P.y-e.y)<e.r+44||(d.boss&&e.st>0),arr=near?(MK.atk2&&((G.t*0.6+e.ph)|0)%2?MK.atk2:MK.atk):MK.move,fr=arr[((G.t*(near?9:7)+e.ph)|0)%arr.length];S={n:fl?fr.f:fr.n,wn:e.flash>0?(fl?fr.wf:fr.wn):null,w:MK.w,h:MK.h};ax=fl?MK.ax2:MK.ax;}
    else{S=SPR[e.t][dirOf(P.x-e.x,P.y-e.y)][((G.t*(d.fly?12:7)+e.ph)|0)&3];ax=S.w/2;}
    if(d.elite||d.boss){ctx.globalAlpha=0.2+0.08*Math.sin(G.t*6);ctx.fillStyle=d.boss?'#e0414f':'#b02030';ctx.beginPath();ctx.arc(e.x,e.y,e.r*1.5,0,6.283);ctx.fill();ctx.globalAlpha=1;}
    if(d.boss&&e.st===1){ctx.strokeStyle='rgba(255,70,80,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+10+Math.sin(G.t*30)*4,0,6.283);ctx.stroke();ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(P.x,P.y);ctx.stroke();ctx.setLineDash([]);}
    ctx.drawImage(SHADOW,(e.x-S.w*0.35)|0,(e.y+S.h/2-7+(d.fly?12:0))|0,(S.w*0.7)|0,8);
    if(e.sq>0){const q=e.sq/0.16,sx=1+0.22*q,sy=1-0.18*q;ctx.drawImage(e.flash>0?S.wn:S.n,(e.x-ax*sx)|0,(e.y+S.h/2-S.h*sy)|0,(S.w*sx)|0,(S.h*sy)|0);}else ctx.drawImage(e.flash>0?S.wn:S.n,(e.x-ax)|0,(e.y-S.h/2)|0);
    if(e.blT>0||e.pT>0||e.brk>0||e.frz>0){const hy=e.y-S.h/2-(d.elite?16:8);if(e.blT>0){ctx.fillStyle='#ff3b48';for(let i=0;i<e.bl;i++)ctx.fillRect((e.x-e.bl*3+i*6)|0,hy|0,4,6);}if(e.pT>0){ctx.fillStyle='#9be36b';ctx.fillRect((e.x+14)|0,hy|0,6,6);}
      if(e.frz>0){ctx.strokeStyle='#9fd8ff';ctx.lineWidth=2;ctx.strokeRect((e.x-S.w*.35)|0,(e.y-S.h*.35)|0,(S.w*.7)|0,(S.h*.7)|0);}
      if(e.brk>0){ctx.font='800 18px "Nanum Myeongjo",serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText('破',e.x,hy-6);ctx.fillStyle='#ffd36b';ctx.fillText('破',e.x,hy-6);}}
    if(d.elite){ctx.fillStyle='#000';ctx.fillRect(e.x-20,e.y-S.h/2-9,40,5);ctx.fillStyle='#e0414f';ctx.fillRect(e.x-20,e.y-S.h/2-9,40*Math.max(0,e.hp/e.mhp),5);}}
  if(!playerDrawn){flushObs(P.y);drawPlayer();}flushObs(1e9);
  discRender(vis);
  for(const p of G.proj){if(!vis(p.x,p.y))continue;
    if(p.weaponDart||p.src?.w==='dagger'&&!p.fs&&!p.src.ult){
      const color=p.weaponDart?'#ffbf48':P.poison&&!p.src.nofx?'#a3f367':artColor(p.src.id);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-18,sign*6,-34,sign*2);
        fxStroke(color+'9f',1.6);
      }
      paintTrail('d_dart',p.weaponDart?'bd':P.poison&&!p.src.nofx?'mist':setOf(p.src.id),.8, -57,-8,64,16);ctx.restore();continue;
    }
    ctx.beginPath();ctx.moveTo(p.x-p.vx*0.05,p.y-p.vy*0.05);ctx.lineTo(p.x,p.y);ctx.strokeStyle='rgba(12,16,30,.6)';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=p.fs?'#7beaff':p.src?.id==='tlm3'?'#ffb758':p.src?.id==='shb2'?'#e4acff':P.poison&&!p.src?.nofx?'#93ff70':p.bounce?'#6ffff1':P.ld.byId.gt?.lv?'#ffe68c':'#e1eeff';ctx.lineWidth=p.fs?4:2.5;ctx.stroke();   // 어두운 테두리: 밝은 바닥에서도 보이게
    const c=Math.cos(p.a)*DZ,s=Math.sin(p.a)*DZ;ctx.setTransform(c,s,-s,c,(p.x-cx)*DZ,(p.y-cy)*DZ);const HF=FXS.h_fsword;if(p.fs&&HF){const fr=HF.fr[Math.min(HF.fr.length-1,Math.max(0,((0.7-p.life)*14)|0))],k=0.5;ctx.drawImage(fr,-HF.cw*k*0.75,-HF.ch*k/2,HF.cw*k,HF.ch*k);}else{const DF=FXS.d_dart;if(DF){const fr=DF.fr[Math.min(DF.fr.length-1,(Math.max(0,(1.3-p.life)*14)|0))],k=p.m?0.5:0.42;ctx.drawImage(fr,-DF.cw*k+6,-DF.ch*k/2,DF.cw*k,DF.ch*k);}else ctx.drawImage(DART,-18,-5);}ctx.setTransform(DZ,0,0,DZ,-cx*DZ,-cy*DZ);}
  ctx.lineCap='round';
  for(const s of G.slashes){if(s.spr)continue;const p=1-s.life/s.max;drawSlash(s,p);}
  for(const f of G.sfx)if(!f.g)drawFX(f,cx,cy,DZ);
  if(G.tjT>0&&FXS.h_fsword){const F=FXS.h_fsword,fr=F.fr[3],k=0.6,Rj=(110+10*P.tjh)*(P.sx.tjh?1.15:1)*P.natureArea,n=8;for(let i=0;i<n;i++){const a=(P.tjA||0)+i*6.283/n,x=P.x+Math.cos(a)*Rj*0.8,y=P.y+Math.sin(a)*Rj*0.8-6,r=a+Math.PI/2,c=Math.cos(r)*DZ,sn=Math.sin(r)*DZ;ctx.globalAlpha=Math.min(1,G.tjT*3);ctx.setTransform(c,sn,-sn,c,(x-cx)*DZ,(y-cy)*DZ);ctx.drawImage(fr,-F.cw*k/2,-F.ch*k/2,F.cw*k,F.ch*k);}ctx.globalAlpha=1;ctx.setTransform(DZ,0,0,DZ,-cx*DZ,-cy*DZ);}
  if(P.orb&&FXS.h_fsword){const F=FXS.h_fsword,fr=F.fr[3],k=0.5;for(let i=0;i<P.orb;i++){const a=P.orbA+i*6.283/P.orb,x=P.x+Math.cos(a)*62,y=P.y+Math.sin(a)*62-6,r=a+Math.PI/2,c=Math.cos(r)*DZ,sn=Math.sin(r)*DZ;ctx.setTransform(c,sn,-sn,c,(x-cx)*DZ,(y-cy)*DZ);ctx.drawImage(fr,-F.cw*k/2,-F.ch*k/2,F.cw*k,F.ch*k);}ctx.setTransform(DZ,0,0,DZ,-cx*DZ,-cy*DZ);}
  for(const r of G.rings){if(r.fx){if(!r.shape?.width&&r.fx!=='bud'&&!bladeBehind(r))drawSkillBurst(r);continue;}const k=r.life/r.max;ctx.globalAlpha=k;ctx.strokeStyle=r.col;ctx.lineWidth=10*k+2;ctx.beginPath();ctx.arc(r.x,r.y,r.r1-(r.r1-r.r0)*k,0,6.283);ctx.stroke();}
  ctx.lineCap='butt';
  for(const q of G.parts){if(!vis(q.x,q.y))continue;ctx.globalAlpha=Math.max(0,q.life/q.max);ctx.fillStyle=q.col;ctx.fillRect((q.x-q.size/2)|0,(q.y-q.size/2)|0,q.size,q.size);}
  ctx.font='700 14px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';
  for(const t of G.texts){const a=t.life/t.max,pop=a>0.75?1+(a-0.75)*2.4:1;ctx.font='800 '+Math.round(t.sz*pop)+'px "Noto Sans KR",sans-serif';ctx.globalAlpha=Math.min(1,a*2.2);ctx.strokeText(t.s,t.x,t.y);ctx.fillStyle=t.col;ctx.fillText(t.s,t.x,t.y);}
  ctx.globalAlpha=1;ctx.setTransform(DPR,0,0,DPR,0,0);
  // 화면 밖 아이템 위치 표시
  for(const it of G.items){const sx=(it.x-cx)*ZOOM,sy=(it.y-cy)*ZOOM;if(sx>-10&&sx<W+10&&sy>-10&&sy<H+10)continue;if(it.life<5&&((G.t*7)|0)%2)continue;
    const d=IT[it.k],mx=W/2,my=H/2,dx=sx-mx,dy=sy-my,m=40,top=74;const tx=(dx>0?(W-m-mx):(m-mx))/(dx||1e-6),ty=(dy>0?(H-m-my):(top-my))/(dy||1e-6),t=Math.min(Math.abs(tx),Math.abs(ty));
    const ix=mx+dx*t,iy=my+dy*t,ang=Math.atan2(dy,dx),pul=1+0.08*Math.sin(G.t*6);
    ctx.fillStyle=d.col;ctx.beginPath();ctx.moveTo(ix+Math.cos(ang)*26,iy+Math.sin(ang)*26);ctx.lineTo(ix+Math.cos(ang+0.5)*17,iy+Math.sin(ang+0.5)*17);ctx.lineTo(ix+Math.cos(ang-0.5)*17,iy+Math.sin(ang-0.5)*17);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(15,12,10,.85)';ctx.beginPath();ctx.arc(ix,iy,16*pul,0,6.283);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=d.col;ctx.stroke();ctx.drawImage(ICON[it.k],(ix-12)|0,(iy-12)|0,24,24);
    ctx.textAlign='center';
    ctx.font='700 11px "Noto Sans KR",sans-serif';ctx.textBaseline='alphabetic';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';const lab=Math.round(Math.hypot(it.x-P.x,it.y-P.y)/10)+'m';ctx.strokeText(lab,ix,iy+28);ctx.fillStyle='#fff';ctx.fillText(lab,ix,iy+28);}
  ctx.textBaseline='alphabetic';
  if(G.ultFx>0){G.ultFx-=1/60;const a=Math.min(0.45,G.ultFx*0.7);const gr=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.15,W/2,H/2,Math.max(W,H)*0.7);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(10,4,16,'+a+')');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}
  if(G.hurt>0){ctx.fillStyle=`rgba(200,30,40,${G.hurt*0.55})`;ctx.fillRect(0,0,W,H);}
  if(joy&&state==='play'){ctx.globalAlpha=0.35;ctx.fillStyle='#ece3d0';ctx.beginPath();ctx.arc(joy.x0,joy.y0,46,0,6.283);ctx.fill();ctx.globalAlpha=0.75;const jx=joy.x-joy.x0,jy=joy.y-joy.y0,jl=Math.hypot(jx,jy),m=Math.min(jl,46)/(jl||1);ctx.beginPath();ctx.arc(joy.x0+jx*m,joy.y0+jy*m,20,0,6.283);ctx.fill();ctx.globalAlpha=1;}
}

/* ---------- HUD ---------- */
const heartSVG=col=>{const px=[".xx.xx.","xxxxxxx","xxxxxxx",".xxxxx.","..xxx..","...x..."];let s='';px.forEach((r,y)=>{for(let x=0;x<7;x++)if(r[x]==='x')s+=`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;});return `<svg viewBox="0 0 7 6" fill="${col}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;};
const HF='<i class="hrt"></i>',HE='<i class="hrt e"></i>';
let heartKey='',hudT=0,buffKey='';
function score(){return (G.wave*1000+G.kills)*G.grade;}
function hudText(el,value){
  const text=String(value);
  if(el.textContent!==text)el.textContent=text;
}
function hud(dt){hudT-=dt;if(hudT>0)return;hudT=0.1;
  const hk=Math.ceil(P.hp)+' / '+P.maxHp;if(hk!==heartKey){heartKey=hk;const r=Math.max(0,P.hp/P.maxHp),b=$('#hpbar');$('#hpFill').style.width=(r*100).toFixed(1)+'%';$('#hpTx').textContent=hk;b.classList.toggle('low',r<=.25);b.setAttribute('aria-label','생명력 '+hk);}
  $('#xpbar').style.width=(100*P.exp/P.next).toFixed(1)+'%';hudText($('#lv'),P.lv);hudText($('#wave'),'제 '+G.wave+' 파');{const h=(WM.m?WM.m.name+' · ':'')+'강호 '+(G.grade||1)+'등급',el=$('#hunt');if(el.textContent!==h)el.textContent=h;}hudText($('#time'),mmss(G.t));hudText($('#kills'),fmt(G.kills));hudText($('#score'),fmt(score()));
  let bk='',bh='';for(const k in G.buffs)if(G.buffs[k]>0){const sec=Math.ceil(G.buffs[k]);bk+=k+sec;bh+=`<span class="buff" style="color:${BUFFN[k][1]}">${BUFFN[k][0]} ${sec}초</span>`;}if(bk!==buffKey){buffKey=bk;$('#buffs').innerHTML=bh;}
  const ub=$('#ultBtn'),lock=!!(P.ld&&P.ld.ultLock);ub.style.setProperty('--ult',(G.ult/100).toFixed(3));ub.classList.toggle('ready',!lock&&G.ult>=100);ub.classList.toggle('lock',lock);hudText(ub.querySelector('small'),lock?'제자 Lv.'+SLOT_LV.ult:'기세 '+Math.floor(G.ult)+'%');const db_=$('#dashBtn');db_.style.setProperty('--cd',(P.dashCh<P.dashMax?P.dashCd/(DASHCD*P.dashCdM):0).toFixed(3));db_.classList.toggle('ready',P.dashCh>0);hudText(db_.querySelector('small'),P.dashCh>0?'경공':'경공 '+Math.ceil(P.dashCd));{const c=db_.querySelector('em');c.hidden=P.dashMax<2;hudText(c,P.dashCh);}
  const bb=$('#bossbar');if(G.boss&&!G.boss.dead){bb.classList.add('on');$('#bosshp').style.width=(100*Math.max(0,G.boss.hp/G.boss.mhp)).toFixed(1)+'%';}else bb.classList.remove('on');}
function banner(t,s){const b=$('#banner');b.textContent='';const h=document.createElement('b');h.textContent=t;b.append(h);if(s){const p=document.createElement('span');p.textContent=s;b.append(p);}b.classList.remove('show');void b.offsetWidth;b.classList.add('show');}

