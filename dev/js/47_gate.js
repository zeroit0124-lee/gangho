/* ---------- 관문 (강호 지도 2단계, 사용자 2027-01-01) ----------
   장문전 Lv10 에 열린다. 그때부터 지도에 남겨 둔 산적·마적이 쳐들어온다. 그 소굴을 먼저 토벌하면 습격이 사라진다.
   방어 인원은 직책·수련·장문인·호법과 겸한다. 습격이 닿을 때 출정·협행·부상 등으로 자리에 없으면 막지 못한다.
   지면 장원에 쌓인(수확 전) 은자·재료의 10%만 잃는다. 저장 = SECT.d.gate {def:[id], raid:{id,k,g,spot,at,until}, log:[], news}. 수치는 임시값 */
const GATE={p:.5,wait:[60,180],fail:[.3,.4,.5,.6],lv:.01,lose:.1,gold:.5,log:8};
const gateData=(S=SECT.load())=>{const G_=S.gate||(S.gate={def:[],raid:null,log:[],news:null});while(G_.def.length<3)G_.def.push(null);return G_;};
const gateLv=()=>SECT.load().lv.gate|0,gateSeats=()=>slotsOf('gate','seat',gateLv());
/* 지금 막을 수 없는 까닭. '' = 가능 */
const gateOff=q=>!q?'비어 있음':NOFIGHT[postOf(q)]||(q.deviation?'주화입마':injLeft(q)?injWhy(q):'');
const gateTeam=()=>gateData().def.slice(0,gateSeats()).map(tsFind).filter(q=>q&&!gateOff(q));
/* 막을 확률: 협행과 같은 식(가장 높은 레벨, 인원)에 관문 레벨 1당 1%p. 방어 인원이 없으면 0 */
const gateRate=(g,qs=gateTeam())=>!gateLv()||!qs.length?0:1-Math.max(.05,missionFail({fail:GATE.fail[g],need:GMAP_G.need[g]},qs)-GATE.lv*gateLv());
function gateSet(i,id){const G_=gateData();if(i<0||i>=gateSeats()||id!=null&&(!tsFind(id)||G_.def.some((x,j)=>x===id&&j!==i)))return false;G_.def[i]=id;SECT.save();return true;}
/* 빈 자리만 강한 순서로 채운다. 의사당 팀에 없는 제자부터 */
function gateAuto(){const G_=gateData(),team=new Set(teamData().flat()),L=DISC.load().list.filter(q=>!gateOff(q)&&!G_.def.includes(q.id)).sort((a,b)=>team.has(a.id)-team.has(b.id)||b.lv-a.lv);let n=0;
  for(let i=0;i<gateSeats();i++)if(!tsFind(G_.def[i])){const q=L.shift();G_.def[i]=q?q.id:null;if(q)n++;}SECT.save();return n;}
/* 자동 배치 뒤의 안내. n = 채운 칸, left = 남은 빈 칸 */
const autoTxt=(n,left)=>n?n+'칸 배치'+(left?' · 빈 칸 '+left:''):left?'배치할 제자가 없습니다':'빈 칸이 없습니다';
const gateDrop=(id,S)=>{if(S.gate)S.gate.def=S.gate.def.map(x=>x===id?null:x);};
/* 갱신 때(gMapTick) 부른다. lairs = 앞 시간대부터 남아 있는 소굴 */
function gatePlan(S,lairs,now,rnd){if((S.lv.main|0)<unlockLv('gate')||gateData(S).raid||!lairs.length||rnd()>=GATE.p)return;const s=lairs[Math.floor(rnd()*lairs.length)];
  S.gate.raid={id:s.id,k:s.k,g:s.g,spot:s.spot,at:now,until:now+Math.round(GATE.wait[0]+rnd()*(GATE.wait[1]-GATE.wait[0]))*60000};}
function gateLog(S,o){const G_=gateData(S);G_.log.unshift(o);G_.log.length=Math.min(G_.log.length,GATE.log);G_.news=o;}
function gateTick(S=SECT.load(),now=SNOW(),rnd=Math.random){const G_=S.gate,r=G_?.raid;if(!r)return false;
  if(!gMapData(S).sites.some(s=>s.id===r.id)){G_.raid=null;gateLog(S,{at:now,k:r.k,st:'stop'});return true;}   // 소굴을 먼저 토벌했다
  if(now<r.until)return false;G_.raid=null;if(guardAt(r.until,S)){gateLog(S,{at:r.until,k:r.k,st:'guard'});return true;}   // 보호패
  const qs=gateTeam(),win=rnd()<gateRate(r.g,qs);
  if(win){const gold=Math.round(GMAP_G.gold[r.g][0]*GATE.gold*gMapMul());store.set('gh-gold',String(ACC.gold+gold));rlGold('quest',gold);S.fame=(S.fame|0)+3;gateLog(S,{at:r.until,k:r.k,st:'win',gold,n:qs.length});}
  else{const o={at:r.until,k:r.k,st:'lose',n:qs.length,gold:Math.floor(S.cash*GATE.lose)},p=prodData(S);S.cash-=o.gold;for(const m of ['herb','ore','hy']){const v=Math.floor(p[m]*GATE.lose);if(v){p[m]-=v;o[m]=v;}}gateLog(S,o);}
  return true;}
const gateText=o=>{if(o.st==='guard')return'보호패가 '+(o.k==='siege'?'「'+o.who+'」의 침공':GMAP_K[o.k].who+' 습격')+'을 막았습니다';if(o.k==='siege')return siegeText(o);if(o.k==='loot'&&o.st==='win')return'「'+o.who+'」의 약탈을 막았습니다 · 명성 +3';const n=o.k==='loot'?'「'+o.who+'」의':GMAP_K[o.k].who;if(o.st==='stop')return n+' 습격이 사라졌습니다 · 먼저 토벌';if(o.st==='win')return n+' 습격을 막았습니다 · 은자 +'+fmt(o.gold);
  const L=[o.gold?'은자 −'+fmt(o.gold):'',...['herb','ore','hy'].map(m=>o[m]?MAT_N[m]+' −'+fmt(o[m]):'')].filter(Boolean);return n+' '+(o.k==='loot'?'약탈':'습격')+'을 막지 못했습니다 · '+(L.length?'장원에 쌓인 '+L.join(' · '):'잃은 것 없음')+(o.n?'':' · 방어 인원 없음');};
/* 습격을 보낸 소굴과 그곳으로 간 팀. late = 토벌이 끝나기 전에 습격이 닿는다 */
const gateLair=(S=SECT.load())=>S.gate?.raid?gMapData(S).sites.find(s=>s.id===S.gate.raid.id):null;
const gateHunt=(S=SECT.load())=>{const r=S.gate?.raid,u=r&&gMapData(S).runs.find(u=>u.site.id===r.id&&!u.recall&&!u.settled);return u?{u,late:Math.min(u.leave,u.until)>=r.until}:null;};
/* 습격 경고와 지난 결과. 지도와 관문 화면이 함께 쓴다 */
function gateCards(P_,redraw,here){const G_=gateData(),r=G_.raid;
  if(G_.news){const o=G_.news,c=el_('div','mapCard gateNews '+o.st);c.setAttribute('role','status');c.append(el_('b',null,gateText(o)),btn_('svBtn','확인',()=>{G_.news=null;SECT.save();redraw();}));P_.append(c);}
  siegeCard(P_,here);
  if(r){const c=el_('div','mapCard gateRaid'),b=el_('b',null,GMAP_K[r.k].who+'이 쳐들어옵니다 '),sm=el_('small',null,'필요 '+rlmName(r.g)+' 수준 · 막을 확률 '+Math.round(gateRate(r.g)*100)+'% · ');sm.append(tmEl('span',null,r.until,'도착까지 '));b.append(sm);c.append(b);const s=gateLair(),h=gateHunt();c.append(el_('p','sd',h?(h.u.team+1)+'팀이 토벌하러 갔습니다'+(h.late?' · 습격이 먼저 닿습니다':''):'「습격 중」 표시가 붙은 '+GMAP_K[r.k].n+'를 토벌하면 사라집니다.'));
    const act=el_('div','asgBtns');c.append(act);if(s)act.append(btn_('svBtn gateFind',GMAP_K[r.k].n+' 찾기',()=>{SND.sfx('sfx_click');if(!gMapOn()){show('#sectM',false);gMapOpen();}if(gMapOn()&&!gMapPick)gMapGoTo(s);}));
    if(!here)act.append(btn_('svBtn red gateGo',gateLv()?'방어 인원 배치':'관문 짓기',()=>{show('#mapM',false);sectOpen();sectSel='gate';sectRender();}));P_.append(c);}}
/* 관문 화면 */
function bodyGate(P_){const G_=gateData(),n=gateSeats(),grid=el_('div','asgRow gateRow');gateCards(P_,sectRender,true);
  P_.append(el_('p','sd',UNLOCK_TXT.gate));const head=el_('div','sh','방어 인원 '+gateTeam().length+' / '+n),auto=btn_('svBtn gateAuto','⚡ 자동 배치',()=>{const k=gateAuto();SND.sfx('sfx_click');devToast('',autoTxt(k,gateSeats()-gateData().def.slice(0,gateSeats()).filter(tsFind).length));sectRender();}),hd=el_('div','dangLine');hd.append(head,auto);P_.append(hd);
  for(let i=0;i<3;i++){if(i>=n){grid.append(lockSlot('방어 '+(i+1),'Lv'+seatLv('gate','seat',i)));continue;}const q=tsFind(G_.def[i]),why=q?gateOff(q):'',b=btn_('asgSlot gateSlot'+(why?' away':''),null,()=>gatePick(i));b.append(el_('small',null,'방어 '+(i+1)));
    if(q)b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('span',null,q.n),el_('em',null,why||'Lv'+q.lv+' · '+rlmName(rlmOf(q))));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));grid.append(b);}
  P_.append(grid);const top=Math.min(3,Math.max(0,...DISC.load().list.map(rlmOf)));
  P_.append(el_('p','bdStat','막을 확률 · '+[0,1,2,3].filter(g=>g<=top).map(g=>rlmName(g)+' '+Math.round(gateRate(g)*100)+'%').join(' · ')),el_('p','sd','당주·장로·수련·장문인·호법도 맡을 수 있습니다. 습격이 닿을 때 출정이나 협행을 나가 있거나 다쳐 있으면 막지 못합니다. 다른 유저의 약탈과 다른 문파의 침공(장문전 Lv20)도 이 팀이 막습니다. 지면 장원에 쌓인 은자와 재료의 10%를 잃습니다.'));
  P_.append(el_('div','sh','지난 습격'));if(!G_.log.length)P_.append(el_('p','sd','아직 습격이나 약탈이 없었습니다.'));for(const o of G_.log)P_.append(el_('p','gateLog '+o.st,gateText(o)+' · '+ago(o.at)));}
const ago=t=>{const m=Math.max(0,Math.floor((SNOW()-t)/60000));return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전';};
function gatePick(i){const G_=gateData(),box=sheetBox('관문 방어 '+(i+1)),list=el_('div','asgList'),set=id=>{gateSet(i,id);sheetClose();SND.sfx('sfx_click');sectRender();};if(G_.def[i]!=null)box.append(btn_('svBtn','빼기',()=>set(null)));
  for(const q of DISC.load().list.slice().sort((a,b)=>b.lv-a.lv)){if(G_.def.includes(q.id))continue;const why=gateOff(q),b=btn_('asgCand',null,()=>set(q.id));b.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+' '+rlmName(rlmOf(q))+(why?' · '+why:'')));list.append(b);}
  if(!list.children.length)list.append(el_('p','sd','배치할 제자가 없습니다.'));box.append(list);}
