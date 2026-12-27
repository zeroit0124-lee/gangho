/* ---------- 철광·약전 (PLAN §3-12). 쌓임 = SECT.d.prod {ore,hy,herb,sh}, 12시간분까지. sh = 산삼 판정이 쌓인 시간×심마니 수 ---------- */
const PROD_DEF={mine:{mats:['ore','hy'],desc:'철광석이 쌓입니다. 병기방에서 장비를 만듭니다.'},herb:{mats:['herb'],desc:'약초가 자랍니다. 의약당에서 단약을 만듭니다.'}};
const MAT_N={ore:'철광석',hy:'현철',herb:'약초'},PROD_H=12,SAN_P=.05;
const prodData=(S=SECT.load())=>{const p=S.prod||(S.prod={});for(const k of ['ore','hy','herb','sh'])p[k]=p[k]||0;return p;};
const wkN=(w,l)=>w.filter(q=>hasLife(q,l)).length;
/* 시간당 생산량: 기본 × (1 + 당주 + 장문인 5% + 일꾼 1명 10% + 생활 재능) */
function prodRate(m){const b=m==='herb'?'herb':'mine',L=SECT.load().lv[b]|0;if(!L)return 0;const w=wkList(b),base=prodMul(b)+.1*w.length;
  return lvv(b,m,L)*(base+(m==='herb'?.2*wkN(w,'yakcho'):m==='hy'?.5*wkN(w,'jeryeon'):0));}
function prodTick(S,hr){const P_=prodData(S);
  for(const m of ['ore','hy','herb']){const r=prodRate(m),cap=r*PROD_H;if(P_[m]<cap)P_[m]=Math.min(cap,P_[m]+r*hr);}   // 배치를 빼서 상한이 줄어도 쌓인 것은 그대로
  if(S.lv.herb){const n=wkN(wkList('herb'),'simmani'),cap=PROD_H*n;if(P_.sh<cap)P_.sh=Math.min(cap,P_.sh+n*hr);}}
const prodReady=k=>{const p=prodData();return PROD_DEF[k].mats.some(m=>p[m]>=1)||(k==='herb'&&p.sh>=1);};
/* 수확: 재료는 행낭 재료 칸, 산삼은 행낭(가득하면 우편). 산삼은 쌓인 1시간마다 5% 판정 */
function prodHarvest(k,rnd=Math.random){sectTick();const S=SECT.load(),p=prodData(S),B=bagOf(S),out={san:0,mail:0};
  for(const m of PROD_DEF[k].mats){const v=Math.floor(p[m]);if(v<1)continue;p[m]-=v;B.mat[m]+=v;out[m]=v;}
  if(k==='herb'){const n=Math.floor(p.sh);p.sh-=n;for(let i=0;i<n;i++)if(rnd()<SAN_P){out.san++;if(bagGive({t:'cs',k:'sansam',x:0,n:1})==='mail')out.mail++;}}
  SECT.save();return out;}
const prodTxt=o=>['ore','hy','herb'].filter(m=>o[m]).map(m=>MAT_N[m]+' +'+fmt(o[m])).concat(o.san?['산삼 +'+o.san+(o.mail?' (행낭 가득 · 우편)':'')]:[]).join(' · ');
function bodyProd(P_,k){const S=SECT.load(),lv=S.lv[k]|0;P_.append(el_('p','sd',PROD_DEF[k].desc));if(!lv)return;
  const p=prodData(S),box=el_('div','prodBox');
  for(const m of PROD_DEF[k].mats){const rate=prodRate(m),max=rate*PROD_H;if(m==='hy'&&!rate&&p.hy<1){box.append(el_('p','bdStat','현철은 철광 Lv11부터 나옵니다'));continue;}
    const bar=el_('div','prodBar'),fill=el_('i');fill.style.width=Math.min(100,max?p[m]/max*100:0).toFixed(1)+'%';bar.append(fill,el_('span',null,MAT_N[m]+' '+fmt(Math.floor(p[m]))+' / '+fmt(Math.floor(max))));
    box.append(bar,el_('p','bdStat','시간당 '+pfTxt(rate)+' · 최대 '+fmt(Math.floor(max))+' (12시간분) · 보유 '+fmt(bagOf().mat[m])));}
  if(k==='herb'&&(p.sh>=1||wkN(wkList('herb'),'simmani')))box.append(el_('p','bdStat','산삼 판정 '+Math.floor(p.sh)+'번 쌓임 (수확할 때 1번마다 5%)'));
  const get=btn_('svBtn red','수확',()=>{const o=prodHarvest(k),t=prodTxt(o);SND.sfx('sfx_reward');devToast('',t||'산삼은 나오지 않았습니다');sectRender();lobbyInfo();});get.id='prodGet';get.disabled=!prodReady(k);box.append(get);P_.append(box);
  const n=slotsOf(k,'wk',lv),list=[];for(let i=0;i<n;i++)list.push({t:'wk',b:k,i});
  P_.append(el_('div','sh','일꾼 '+list.filter(a=>asgGet(a)!=null).length+' / '+n),btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,'일꾼 '+(a.i+1),q?[wkText(k,q)]:[]));}
  for(let i=n;i<3;i++)g.append(lockSlot('일꾼 '+(i+1),i));
  P_.append(g,el_('p','sd',(k==='herb'?'일꾼 1명 +10% (약초감별 +30%). 심마니 일꾼은 산삼을 찾습니다. ':'일꾼 1명 +10%. 제련기재 일꾼은 현철 +50%. ')+'일꾼은 출전·당주·교관을 겸하지 않고, 연무장 수련은 함께 할 수 있습니다.'));}
/* 산삼: 자질 6종 중 무작위 하나 +1 (깨달음 상한 안) */
function sansamUse(q,x,rnd=Math.random){const ks=['gn','ch','sb','ng','os','ss'].filter(k=>gkLeft(q,k)>0);if(!ks.length||bagCount('sansam',x)<1)return null;
  const k=ks[(rnd()*ks.length)|0];bagTake('sansam',x);gkAdd(q,k);SECT.save();DISC.save();return k;}
ITEM_ACTS.push((it,q)=>it.k==='sansam'&&q&&q.id!=null?{n:q.n+'에게 사용',run:()=>{const k=sansamUse(q,it.x|0);lobbyInfo();return k?q.n+' · '+JLN[k]+' +1':'깨달음 상한이라 쓸 수 없습니다';}}:null);
