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
  const S=t.SECT.load();S.lv.elix=9;
  t.bagOf().mat.herb=100;t.store.set('gh-gold','50000');
  check(!t.brewStart('low',0),'low gate');
  S.lv.elix=10;
  check(t.brewStart('low',0)&&!t.brewStart('mid',1),'low recipe');
  t.elixData().pots[0].until=1;
  check(t.brewClaim(0,()=>0).item.k==='qi_1_none','low claim');
  S.lv.elix=30;
  check(!t.brewStart('mid',0),'missing root');
  t.bagAdd({t:'cs',k:'sansam',x:0,n:1});
  check(t.brewStart('mid',0)&&!t.bagCount('sansam'),'root spent');
  t.elixData().pots[0].until=1;
  check(t.brewClaim(0,()=>.99).item.k==='qi_2_yang'&&!t.brewClaim(0),'mid claim');
  t.DISC.save();
}
