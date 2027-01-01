/* ---------- 의사당 팀 편성 (사용자 2027-01-01): 세 팀까지 셋씩 짜 두고, 지도에서 장소를 눌러 팀을 보낸다 ----------
   의사당을 짓기 전에는 1팀만 쓴다. 한 제자는 한 팀에만 든다. 나가 있거나 다친 사람은 두고, 갈 수 있는 사람만 떠난다.
   저장 = SECT.d.teams = [[id,id,id]×3] */
function teamData(S=SECT.load()){const T=Array.isArray(S.teams)?S.teams:(S.teams=[]);for(let i=0;i<GMAP_TN;i++){if(!Array.isArray(T[i]))T[i]=[];while(T[i].length<GMAP_TEAM)T[i].push(null);T[i].length=GMAP_TEAM;}return T;}
const teamQs=i=>teamData()[i].map(tsFind).filter(Boolean);
/* 지금 그 팀이 나가 있는 길 */
const teamRun=i=>gMapData().runs.find(r=>r.team===i&&!r.solo)||null;
/* 보낼 수 있는 팀 번호. t 를 주면 그 팀만 본다. 없으면 -1 */
const teamFree=(t=null)=>{const ok=i=>i>=0&&i<gMapTeams()&&!teamRun(i);return t!=null?ok(t)?t:-1:[0,1,2].find(ok)??-1;};
/* 팀에 들 수 없는 까닭(자리 때문에). 부상·폐관처럼 지나가는 것은 들 수 있다 */
const teamCant=q=>DISC.head()===q?'장문인':DISC.guardSlot(q)?'호법':asgRole(q.id)?.t==='wk'?roleName(asgRole(q.id)):'';
function teamSet(t,i,id){if(t<0||t>=gMapTeams()||i<0||i>=GMAP_TEAM)return false;const q=id==null?null:tsFind(id);if(id!=null&&(!q||teamCant(q)))return false;const T=teamData();if(id!=null)for(const A of T)for(let j=0;j<A.length;j++)if(A[j]===id)A[j]=null;T[t][i]=id;SECT.save();return true;}
/* 자동 편성: 빈 칸만 강한 순서로 팀마다 나눠 채운다. 관문 방어 인원은 되도록 남겨 둔다. 팀에 들 수 없게 된 사람(장문인·호법·일꾼)의 칸은 빈 칸으로 본다 */
function teamAuto(){const T=teamData(),n=gMapTeams(),def=gateData().def,open=(i,j)=>{const q=tsFind(T[i][j]);return!q||!!teamCant(q);};for(let i=0;i<n;i++)for(let j=0;j<GMAP_TEAM;j++)if(open(i,j))T[i][j]=null;
  const inT=new Set(T.flat()),L=DISC.load().list.filter(q=>!inT.has(q.id)&&!teamCant(q)&&!NOFIGHT[postOf(q)]&&!q.deviation&&!injLeft(q)).sort((a,b)=>def.includes(a.id)-def.includes(b.id)||b.lv-a.lv||jl(b).sb-jl(a).sb);let k=0,left=0;
  for(let c=0;c<GMAP_TEAM*n;c++){const i=[0,1,2].filter(i=>i<n&&T[i].includes(null)).sort((a,b)=>T[a].filter(x=>x!=null).length-T[b].filter(x=>x!=null).length)[0];if(i==null)break;if(!L[k]){left=T.slice(0,n).flat().filter(x=>x==null).length;break;}T[i][T[i].indexOf(null)]=L[k++].id;}
  SECT.save();return{n:k,left};}
/* 제자 고르기 창 */
function teamPick(title,why,done,note,off){const box=sheetBox(title),list=el_('div','asgList');if(off)box.append(btn_('svBtn','빼기',()=>{sheetClose();off();}));
  for(const q of DISC.load().list.slice().sort((a,b)=>b.lv-a.lv)){if(why(q))continue;const r=asgRole(q.id),b=btn_('asgCand',null,()=>{sheetClose();done(q);});b.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+' '+rlmName(rlmOf(q))+' · 신법 '+jl(q).sb+(r?' · '+roleName(r)+' 겸직':'')+(hasLife(q,'pyosa')?' · 표사':'')+(note&&note(q)?' · '+note(q):'')));list.append(b);}
  if(!list.children.length)list.append(el_('p','sd','고를 수 있는 제자가 없습니다.'));box.append(list);}
/* 나가 있는 팀의 단추: 진행 화면과 금자 가속 */
function teamRunBtn(r,redraw,host){const a=el_('div','asgBtns');a.append(btn_('svBtn miView','진행 보기',()=>miOpen(r.id)),rushBtn(r,gMapName(r.site)+' · '+r.qs.map(id=>(tsFind(id)||{n:'?'}).n).join('·'),'팀이 바로 돌아옵니다',host||$('#sectM'),()=>{sectTick();redraw();}));return a;}
/* 편성 화면: 의사당과 지도(의사당을 짓기 전)가 함께 쓴다 */
function teamCards(P_,redraw,host){const n=gMapTeams(),now=SNOW(),hd=el_('div','dangLine');hd.append(el_('div','sh',host?'한 팀에 세 명':'팀 편성'),btn_('svBtn teamAuto','⚡ 자동 편성',()=>{const o=teamAuto();SND.sfx('sfx_click');devToast('',autoTxt(o.n,o.left));redraw();}));P_.append(hd);
  const box=el_('div','teamBox');for(let t=0;t<Math.min(GMAP_TN,n+1);t++){const c=el_('div','teamCard'+(t>=n?' lock':'')),r=t<n&&teamRun(t),h=el_('b',null,(t+1)+'팀 ');if(t>=n){h.append(el_('small',null,t>1?'🔒 의사당 Lv'+GMAP_T3+'에 열립니다':'🔒 의사당을 지으면 열립니다'));c.append(h);box.append(c);continue;}
    const sm=el_('small',null,r?gMapName(r.site)+(now>=r.until?' · 귀환!':' · '):'대기 중');if(r&&now<r.until)sm.append(tmEl('span',null,r.until,'귀환까지 '));h.append(sm);c.append(h);if(teamQs(t).length)h.append(btn_('svBtn teamClear','비우기',()=>{teamData()[t]=[null,null,null];SECT.save();SND.sfx('sfx_click');redraw();}));
    const g=el_('div','asgRow teamRow');for(let i=0;i<GMAP_TEAM;i++){const q=tsFind(teamData()[t][i]),why=q&&!(r&&r.qs.includes(q.id))?teamCant(q)||qbCan(q):'',b=btn_('asgSlot teamSlot'+(why?' away':''),null,()=>teamPick((t+1)+'팀 · '+(i+1)+'번 자리',x=>teamCant(x)||(teamData()[t].includes(x.id)?'이 팀':''),x=>{teamSet(t,i,x.id);SND.sfx('sfx_click');redraw();},x=>{const u=teamData().findIndex((T,j)=>j!==t&&T.includes(x.id)),o=u>=0?(u+1)+'팀에서 옮김':'';return[o,qbCan(x)].filter(Boolean).join(' · ');},q&&(()=>{teamSet(t,i,null);redraw();})));
      if(q)b.append(gradeCard({k:'q',id:q.id},'seat',60,75),el_('span',null,q.n),el_('em',null,why||'Lv'+q.lv+' '+rlmName(rlmOf(q))));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));b.setAttribute('aria-label',(t+1)+'팀 '+(i+1)+'번 '+(q?q.n:'비어 있음'));g.append(b);}
    c.append(g);if(r)c.append(teamRunBtn(r,redraw,host));box.append(c);}P_.append(box);}
function teamSheet(){const draw=()=>{const b=sheetBox('팀 편성');teamCards(b,()=>{gMapRender();draw();},$('#mapM'));};draw();}
/* 지도에서 장소를 눌렀을 때의 팀 단추. plan(제자들) → {ids, why, txt} */
function teamRows(c,plan,send){for(let t=0;t<gMapTeams();t++){const r=teamRun(t),qs=teamQs(t),row=el_('div','teamGo'),h=el_('b',null,(t+1)+'팀 '),sm=el_('small');let b;
    if(r){sm.append(gMapName(r.site)+' · ',tmEl('span',null,r.until,'귀환까지 '));b=btn_('svBtn','나가 있음');b.disabled=true;}
    else if(!qs.length){sm.textContent='아직 짜지 않았습니다';b=btn_('svBtn teamNew','편성',teamSheet);}
    else{const p=plan(qs);sm.textContent=(p.ids.length?p.ids:qs.map(q=>q.id)).map(id=>tsFind(id).n).join('·')+(p.ids.length&&p.ids.length<qs.length?' ('+p.ids.length+'명만)':'')+' · '+(p.why||p.txt);b=btn_('svBtn red mapGoB','보내기',()=>send(p.ids,t,b));b.disabled=!!p.why;}
    h.append(sm);row.append(h,b);c.append(row);}
  if(gMapTeams()<GMAP_TN)c.append(el_('p','sd',gMapTeams()<2?'의사당을 지으면 2팀이 열립니다.':'의사당 Lv'+GMAP_T3+'에 3팀이 열립니다.'));}
/* 의사당에서 고른 임무로 지도를 옮긴다 */
function gMapGoTo(s){gwEnter(gwRegAt(...s.spot),s.spot);gMapSel=s.id;gMapRender();}
