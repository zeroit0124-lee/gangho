/* ---------- 장원 재료 (PLAN §3-12). 쌓임 = SECT.d.prod {ore,hy,herb,sh}, 12시간분까지. sh = 백년삼왕 판정이 쌓인 시간×심마니 수×2 ---------- */
const WORK_MAT={herb:['herb'],mine:['ore','hy']};
const MAT_N={ore:'철광석',hy:'현철',herb:'약초'},PROD_H=12,SAN_P=.05;
const prodData=(S=SECT.load())=>{const p=S.prod||(S.prod={});for(const k of ['ore','hy','herb','sh'])p[k]=p[k]||0;return p;};
const wkN=(w,l)=>w.filter(q=>hasLife(q,l)).length;
/* 시간당 생산량: 기본 × (1 + 직책별 운영 효과 + 일꾼 20% + 생활 재능) */
function prodRate(m){const b=m==='herb'?'herb':'mine',L=workLv(b);if(!L)return 0;const w=wkList(b),special=m==='herb'?['yakcho',.4]:m==='hy'?['jeryeon',1]:['',0];
  return siegeCut('bank')*lvv(b,m,L)*(prodMul(b)+w.reduce((v,q)=>v+workMul(q,b)*(WK_UP+(hasLife(q,special[0])?special[1]:0)),0));}
function prodTick(S,hr){const P_=prodData(S);
  for(const m of ['ore','hy','herb']){const r=prodRate(m),cap=r*PROD_H;if(P_[m]<cap)P_[m]=Math.min(cap,P_[m]+r*hr);}   // 배치를 빼서 상한이 줄어도 쌓인 것은 그대로
  if(workLv('herb')){const n=2*wkN(wkList('herb'),'simmani'),cap=PROD_H*n;if(P_.sh<cap)P_.sh=Math.min(cap,P_.sh+n*hr);}}
const prodReady=()=>{const p=prodData();return['ore','hy','herb','sh'].some(m=>p[m]>=1);};
/* 수확: 재료는 행낭 재료 칸, 백년삼왕은 행낭(가득하면 우편). 백년삼왕은 쌓인 1시간마다 5% 판정 */
function prodHarvest(rnd=Math.random){sectTick();const S=SECT.load(),p=prodData(S),B=bagOf(S),out={san:0,mail:0};
  for(const m of ['herb','ore','hy']){const v=Math.floor(p[m]);if(v<1)continue;p[m]-=v;B.mat[m]+=v;out[m]=v;}
  const n=Math.floor(p.sh);p.sh-=n;for(let i=0;i<n;i++)if(rnd()<SAN_P){out.san++;if(bagGive({t:'cs',k:'sansam',x:0,n:1})==='mail')out.mail++;}
  SECT.save();return out;}
const prodTxt=o=>['ore','hy','herb'].filter(m=>o[m]).map(m=>MAT_N[m]+' +'+fmt(o[m])).concat(o.san?['백년삼왕 +'+o.san+(o.mail?' (행낭 가득 · 우편)':'')]:[]).join(' · ');
/* 장원 수확: 은자까지 한 번에. 건물 화면과 「모두 받기」가 함께 쓴다 */
const estateReady=()=>Math.floor(SECT.load().cash)>=1||prodReady();
function estateHarvest(rnd=Math.random){const o=prodHarvest(rnd),S=SECT.load(),v=Math.floor(S.cash);o.gold=v;
  if(v>=1){S.cash-=v;SECT.save();store.set('gh-gold',String(ACC.gold+v));rlGold('bank',v);}return o;}
/* 장원 화면: 은자·약초·철광 세 칸(위 = 시간당 생산량, 가운데 = 일꾼, 아래 = 일꾼 효과) + 쌓인 양 막대 */
function bodyEstate(P_){const S=SECT.load(),p=prodData(S),g=el_('div','estGrid'),bars=el_('div','estBars'),top=el_('div','dangLine');
  const get=btn_('svBtn red','모두 수확',()=>{const o=estateHarvest(),t=[o.gold?'은자 +'+fmt(o.gold):'',prodTxt(o)].filter(Boolean).join(' · ');SND.sfx('sfx_reward');devToast('',t||'백년삼왕은 나오지 않았습니다');sectRender();lobbyInfo();});
  get.id='bankGet';get.disabled=!estateReady();const auto=btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const o=wkAuto();SND.sfx('sfx_click');devToast('',!o.n&&o.left?'배치할 제자가 없습니다 · 의사당 팀은 남겨 둡니다':autoTxt(o.n,o.left));sectRender();});top.append(el_('p','sd',UNLOCK_TXT.bank),auto,get);
  const bar=(name,v,rate,own)=>{const max=rate*PROD_H,box=el_('div'),b=el_('div','prodBar'),f=el_('i');f.style.width=Math.min(100,max?v/max*100:0).toFixed(1)+'%';
    b.append(f,el_('span',null,fmt(Math.floor(v))+' / '+fmt(Math.floor(max))));box.append(el_('p','bdStat',name+' · 보유 '+fmt(own)),b);bars.append(box);};
  for(const k of WORKS){const box=el_('div','estBox'),out=el_('div','estOut');box.dataset.work=k;box.append(el_('div','sh',WORK[k].n),out);g.append(box);
    if(!workLv(k)){out.append(el_('small',null,'잠김'));box.append(lockSlot('일꾼',BDEF.bank.n+' Lv'+WORK[k].open));continue;}
    const line=(t,r)=>{const e=el_('b',null,r);e.prepend(el_('small',null,t+' '));out.append(e);};
    if(k==='bank'){const r=bankRate();line('시간당',fmt(Math.round(r)));bar('은자',S.cash,r,ACC.gold);}
    else for(const m of WORK_MAT[k]){const r=prodRate(m);line(m==='herb'?'시간당':MAT_N[m],String(+r.toFixed(1)));bar(MAT_N[m],p[m],r,bagOf().mat[m]);}
    workerRow(box,k);}
  P_.append(top,g,el_('div','sh','쌓인 양 (최대 '+PROD_H+'시간분)'),bars);
  if(workLv('herb')&&(p.sh>=1||wkN(wkList('herb'),'simmani')))P_.append(el_('p','bdStat','백년삼왕 판정 '+Math.floor(p.sh)+'번 쌓임 (수확할 때 1번마다 5%)'));}
