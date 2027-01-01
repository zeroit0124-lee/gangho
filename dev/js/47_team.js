/* ---------- 의사당 팀 편성 (사용자 2027-01-01): 두 팀을 셋씩 짜 두고, 지도에서 장소를 눌러 팀을 보낸다 ----------
   의사당을 짓기 전에는 1팀만 쓴다. 한 제자는 한 팀에만 든다. 나가 있거나 다친 사람은 두고, 갈 수 있는 사람만 떠난다.
   저장 = SECT.d.teams = [[id,id,id],[id,id,id]] */
function teamData(S=SECT.load()){const T=Array.isArray(S.teams)?S.teams:(S.teams=[]);for(let i=0;i<2;i++){if(!Array.isArray(T[i]))T[i]=[];while(T[i].length<GMAP_TEAM)T[i].push(null);T[i].length=GMAP_TEAM;}return T;}
const teamQs=i=>teamData()[i].map(tsFind).filter(Boolean);
/* 지금 그 팀이 나가 있는 길 */
const teamRun=i=>gMapData().runs.find(r=>r.team===i&&!r.solo)||null;
/* 보낼 수 있는 팀 번호. t 를 주면 그 팀만 본다. 없으면 -1 */
const teamFree=(t=null)=>{const ok=i=>i>=0&&i<gMapTeams()&&!teamRun(i);return t!=null?ok(t)?t:-1:[0,1].find(ok)??-1;};
/* 팀에 들 수 없는 까닭(자리 때문에). 부상·폐관처럼 지나가는 것은 들 수 있다 */
const teamCant=q=>DISC.head()===q?'장문인':DISC.guardSlot(q)?'호법':asgRole(q.id)?.t==='wk'?roleName(asgRole(q.id)):'';
function teamSet(t,i,id){if(t<0||t>=gMapTeams()||i<0||i>=GMAP_TEAM)return false;const q=id==null?null:tsFind(id);if(id!=null&&(!q||teamCant(q)))return false;const T=teamData();if(id!=null)for(const A of T)for(let j=0;j<A.length;j++)if(A[j]===id)A[j]=null;T[t][i]=id;SECT.save();return true;}
/* 자동 편성: 강한 제자를 두 팀에 나누고, 관문 방어 인원은 되도록 남겨 둔다 */
function teamAuto(){const T=teamData(),n=gMapTeams(),def=gateData().def,L=DISC.load().list.filter(q=>!teamCant(q)&&!NOFIGHT[postOf(q)]&&!q.deviation&&!injLeft(q)).sort((a,b)=>def.includes(a.id)-def.includes(b.id)||b.lv-a.lv||jl(b).sb-jl(a).sb),free=[0,1].filter(i=>i<n&&!teamRun(i)),hold=new Set([0,1].filter(i=>!free.includes(i)).flatMap(i=>T[i])),A=L.filter(q=>!hold.has(q.id));
  for(const i of free)T[i]=[null,null,null];for(let j=0,k=0;j<GMAP_TEAM;j++)for(const i of j%2?free.slice().reverse():free)if(A[k])T[i][j]=A[k++].id;SECT.save();return free.length;}
/* 제자 고르기 창 */
function teamPick(title,why,done,note,off){const box=sheetBox(title),list=el_('div','asgList');if(off)box.append(btn_('svBtn','빼기',()=>{sheetClose();off();}));
  for(const q of DISC.load().list.slice().sort((a,b)=>b.lv-a.lv)){if(why(q))continue;const r=asgRole(q.id),b=btn_('asgCand',null,()=>{sheetClose();done(q);});b.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+' '+rlmName(rlmOf(q))+' · 신법 '+jl(q).sb+(r?' · '+roleName(r)+' 겸직':'')+(hasLife(q,'pyosa')?' · 표사':'')+(note&&note(q)?' · '+note(q):'')));list.append(b);}
  if(!list.children.length)list.append(el_('p','sd','고를 수 있는 제자가 없습니다.'));box.append(list);}
/* 나가 있는 팀의 단추: 받기 또는 금자 가속 */
function teamRunBtn(r,redraw,host){return SNOW()>=r.until?btn_('svBtn red mapGet','받기',()=>{const o=gMapClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);redraw();lobbyInfo();perAsk(host);}):rushBtn(r,gMapName(r.site)+' · '+r.qs.map(id=>(tsFind(id)||{n:'?'}).n).join('·'),'팀이 바로 돌아옵니다',host||$('#sectM'),redraw);}
/* 편성 화면: 의사당과 지도(의사당을 짓기 전)가 함께 쓴다 */
function teamCards(P_,redraw,host){const n=gMapTeams(),now=SNOW(),hd=el_('div','dangLine');hd.append(el_('div','sh','팀 편성'),btn_('svBtn teamAuto','⚡ 자동 편성',()=>{const k=teamAuto();SND.sfx('sfx_click');devToast('',k?'쉬는 팀을 새로 짰습니다':'모든 팀이 나가 있습니다');redraw();}));P_.append(hd);
  const box=el_('div','teamBox');for(let t=0;t<2;t++){const c=el_('div','teamCard'+(t>=n?' lock':'')),r=t<n&&teamRun(t),h=el_('b',null,(t+1)+'팀 ');if(t>=n){h.append(el_('small',null,'🔒 의사당을 지으면 열립니다'));c.append(h);box.append(c);continue;}
    const sm=el_('small',null,r?gMapName(r.site)+(now>=r.until?' · 귀환!':' · '):'대기 중');if(r&&now<r.until)sm.append(tmEl('span',null,r.until,'귀환까지 '));h.append(sm);c.append(h);
    const g=el_('div','asgRow teamRow');for(let i=0;i<GMAP_TEAM;i++){const q=tsFind(teamData()[t][i]),why=q&&!(r&&r.qs.includes(q.id))?teamCant(q)||qbCan(q):'',b=btn_('asgSlot teamSlot'+(why?' away':''),null,()=>teamPick((t+1)+'팀 · '+(i+1)+'번 자리',x=>teamCant(x)||(teamData()[t].includes(x.id)?'이 팀':''),x=>{teamSet(t,i,x.id);SND.sfx('sfx_click');redraw();},x=>{const o=teamData()[1-t].includes(x.id)?(2-t)+'팀에서 옮김':'';return[o,qbCan(x)].filter(Boolean).join(' · ');},q&&(()=>{teamSet(t,i,null);redraw();})));
      if(q)b.append(gradeCard({k:'q',id:q.id},'seat',60,75),el_('span',null,q.n),el_('em',null,why||'Lv'+q.lv+' '+rlmName(rlmOf(q))));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));b.setAttribute('aria-label',(t+1)+'팀 '+(i+1)+'번 '+(q?q.n:'비어 있음'));g.append(b);}
    c.append(g);if(r)c.append(teamRunBtn(r,redraw,host));box.append(c);}P_.append(box);}
function teamSheet(){const draw=()=>{const b=sheetBox('팀 편성');teamCards(b,()=>{gMapRender();draw();},$('#mapM'));};draw();}
/* 지도에서 장소를 눌렀을 때의 팀 단추. plan(제자들) → {ids, why, txt} */
function teamRows(c,plan,send){for(let t=0;t<gMapTeams();t++){const r=teamRun(t),qs=teamQs(t),row=el_('div','teamGo'),h=el_('b',null,(t+1)+'팀 '),sm=el_('small');let b;
    if(r){sm.append(gMapName(r.site)+' · ',tmEl('span',null,r.until,'귀환까지 '));b=btn_('svBtn','나가 있음');b.disabled=true;}
    else if(!qs.length){sm.textContent='아직 짜지 않았습니다';b=btn_('svBtn teamNew','편성',teamSheet);}
    else{const p=plan(qs);sm.textContent=(p.ids.length?p.ids:qs.map(q=>q.id)).map(id=>tsFind(id).n).join('·')+(p.ids.length&&p.ids.length<qs.length?' ('+p.ids.length+'명만)':'')+' · '+(p.why||p.txt);b=btn_('svBtn red mapGoB','보내기',()=>send(p.ids,t,b));b.disabled=!!p.why;}
    h.append(sm);row.append(h,b);c.append(row);}
  if(gMapTeams()<2)c.append(el_('p','sd','의사당을 지으면 2팀이 열립니다.'));}
/* 의사당에서 고른 임무로 지도를 옮긴다 */
function gMapGoTo(s){gwEnter(gwRegAt(...s.spot),s.spot);gMapSel=s.id;gMapRender();}
