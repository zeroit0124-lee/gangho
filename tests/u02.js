() => {
  const t=window.__t,D=t.DISC.load(),q=D.list[0],hour=3600000;
  const check=(ok,name)=>{if(!ok)throw Error(name)};
  for(const [lv,cap] of [[5,5],[11,10],[21,20],[31,40],[41,60]]){
    const a={lv,eq:{si:'tn'}};
    t.qiInit(a,0);
    check(t.qiTick(a,240*hour).years===cap,'natural cap '+lv);
    check(t.qiTick(a,0).at===240*hour,'clock rollback');
  }
  q.lv=20;
  const v=t.qiInit(q);
  v.years=0;v.at=Date.now()+hour;
  const use=(tier,el,n=1)=>{
    const k=t.qiItem(tier,el);
    t.bagAdd({t:'cs',k,n,x:0});
    t.qiUse(q,k,0,()=>0);
    return k;
  };
  check(t.qiClash('yin','yang')&&t.qiClash('fire','water')&&!t.qiClash('fire','wood'),'elements');
  use(1,'none');use(2,'none');
  check(v.years===11,'pills above natural cap');
  const gn=t.jl(q).gn;
  use(3,'none');use(3,'none');
  check(v.years===60&&t.jl(q).gn===gn+1,'one lifetime bonus');
  const k=use(1,'metal');
  check(t.bagCount(k)===1,'full cap no loss');
  const sim=si=>t.eqSave(q,{...q.eq,si});
  const host=document.createElement('div');
  const choose=(id,ok,msg)=>{
    t.qiConfirm(q,id,()=>sim(id),host);
    check(host.textContent.includes(msg),'prompt '+msg);
    host.querySelector(ok?'.gold':'.sub').click();
  };
  choose('hb',true,'유지');
  check(v.years===60&&v.lock==='water','neutral keeps years');
  sim('tc');
  choose('jy',false,'초기화');
  check(v.years===60&&v.lock==='water'&&q.eq.si==='tc','same family and cancel');
  sim(null);
  check(v.lock==='water'&&v.years===60,'empty keeps family');
  choose('jy',true,'수 → 화');
  check(v.years===0&&v.lock==='fire'&&v.bonus,'reset only years');
  v.years=3;
  choose('tn',true,'초기화');
  check(!v.lock&&v.years===0,'return neutral');
  sim('tc');
  v.years=12;
  const fire=use(1,'fire');
  check(v.years===12&&t.bagCount(fire)===1,'blocked pill');
  v.years=60;
  const S=t.SECT.load(),mat=t.bagOf().mat,gold=()=>+t.store.get('gh-gold');S.lv.elix=9;S.dang={};t.DISC.load().pos.head=null;
  mat.herb=1000;t.store.set('gh-gold','500000');
  const claim=r=>{t.elixData().pots[0].until=1;let i=0;return t.brewClaim(0,()=>r[Math.min(i++,r.length-1)]).item.k;};
  // 제약: 바로 만들어지고 재료만큼 빠지며, 피독단은 아직 못 만든다
  const n0=t.bagCount('hoebok');check(t.pillMake('hoebok',5,()=>0).item.n===5&&t.bagCount('hoebok')===n0+5&&mat.herb===985&&gold()===498500,'instant pill');
  check(t.pillMake('chiryo').item.k==='chiryo'&&mat.herb===980&&gold()===498000&&t.pillMake('haedok')===null&&t.pillMake('hoebok',0)===null,'pill rules');
  mat.herb=2;check(t.pillBlock('hoebok')==='약초 부족'&&t.pillMake('hoebok')===null&&mat.herb===2,'no herb');mat.herb=1000;
  // 영단: 확률표, 백년삼왕 관문과 소모, 결과 종류
  t.bagAdd({t:'cs',k:'sansam',x:0,n:4});
  check([1,9,10,20,30].map(l=>[t.danMid(false,l),t.danMid(true,l)].join('/')).join()==='0/0,0/0,0.1/0.5,0.2/0.6,0.3/0.7','odds');
  check(!t.brewStart(0,true)&&t.bagCount('sansam')===4&&t.brewStart(0)&&mat.herb===980&&gold()===495000&&!t.brewStart(0)&&!t.brewStart(1)&&t.brewSec()>18000&&t.brewSec()<=21600,'start gate');
  check(t.brewClaim(0)===null&&claim([0,0])==='qi_1_none','level 9 has only low');
  S.lv.elix=30;const run=(root,r)=>{check(t.brewStart(0,root),'start');return claim(r);};
  check(run(false,[.29,0])==='daehwan'&&run(false,[.29,.99,0])==='qi_2_none'&&run(false,[.3,.6])==='sohwan'&&run(false,[.3,.99])==='gongryeok','plain results');
  check(run(true,[.69,0])==='qi_2_none'&&run(true,[.7,0])==='qi_1_none'&&t.bagCount('sansam')===2&&!t.brewClaim(0),'root always gives elixir');
  for(const [sz,k] of [['low','qi_1_none'],['mid','qi_2_none']]){t.elixData().pots[0]={sz,until:1};check(claim([0])===k,'old pot '+sz);}
  t.elixData().pots[0]={sz:'s',until:1};check(!!claim([.5]),'old small pot');
  // 백년삼왕을 그냥 먹으면 하급 영약과 같다. 상극이 없다
  v.years=10;v.lock='water';check(t.qiUse(q,'sansam').includes('+1년')&&v.years===11&&t.bagCount('sansam')===1,'eat root');v.lock=null;v.years=60;t.bagTake('sansam');while(t.bagCount('chiryo'))t.bagTake('chiryo');
  t.DISC.save();
}
