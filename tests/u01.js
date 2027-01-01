() => {
  const t=window.__t, D=t.DISC.load();
  const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
  const q=t.rcNew(D,'cheon');
  const traitUI=t.mwTraits(q);
  check(q.personality&&!traitUI.textContent.includes('[성격]'),'personality');
  D.list.push(q);
  q.jl={gn:10,ch:6};q.lg={gn:3};q.gk={gn:4};q.tal2=['sword1','sharp'];
  check(t.gkAdd(q,'gn')&&!t.gkAdd(q,'gn')&&t.jl(q).gn===18,'aptitude cap');
  check(t.realm(null)[1]==='절정'&&t.realm({lv:10})[1]==='삼류','guard and boundary');
  check(t.realm({lv:20,rlm:2})[1]==='일류','previous breakthrough');
  check(t.discGain(q,1e8)===19&&q.exp===0&&t.canBreak(q)&&q.lg.gn===3,'first cap');
  for(const [lv,g,z,s] of [[20,20000,0,10],[30,40000,1,0],[40,80000,2,0]]){
    check(q.lv===lv&&t.canBreak(q),'cap '+lv);
    for(const [key,value] of Object.entries({gold:g,geum:z,scroll:s}))t.store.set('gh-'+key,String(value));
    const qi=t.qiInit(q),need=lv===20?10:lv===30?20:40;
    check(t.brkTry(q,false,()=>0)===null&&+t.store.get('gh-gold')===g,'qi gate');
    qi.years=need;
    check(t.brkTry(q,false,()=>0)?.ok,'break '+lv+' '+t.brkBlock(q));
    check(qi.years===need,'qi retained');
    check(['gold','geum','scroll'].every(k=>+t.store.get('gh-'+k)===0),'payment');
    check(!t.canBreak(q)&&t.brkTry(q,false)===null,'repeat');
    t.discGain(q,1e8);
  }
  check(q.lv===50&&!t.canBreak(q)&&q.pt===1&&t.realm(q)[3]===.3,'final');
  check(t.advanceTalent(q,'sword1')&&!t.advanceTalent(q,'sharp'),'growth');
  check(t.tsTalents({tal2:['sword3','iron']},q).join()==='iron','family');
  check(t.talents({life:'muhak'})[0]==='muhak'&&t.talents({tal2:['a','b','c']}).length===3,'legacy');
  const pool=new Set();
  for(let i=0;i<200;i++){
    const a=t.rollLife('cheon',()=>i/200);
    check(a.length===2&&a[0]!==a[1],'recruit');
    pool.add(a[0]);
  }
  check([...pool].filter(k=>t.combatNames[k]).length===14&&!pool.has('sword2'),'pool');
  const host=document.createElement('div');
  document.body.append(host);
  const empty=t.mwTraits(null).querySelector('.life');
  check(empty.textContent.includes('없음')&&!empty.textContent.includes('도감'),'empty talents');
  t.mwCodex(host,'tal');
  check(host.querySelector('[aria-selected=true]').textContent==='재능','talent tab');
  check(host.textContent.includes('암기종사')&&host.textContent.includes('백락'),'book');
  host.remove();
  const m=t.rcNew(D,'su');
  D.list.unshift(m);
  Object.assign(m,{lv:40,tal2:['iron','sword1'],trainingCount:2});
  t.qiInit(m).years=40;
  t.store.set('gh-gold','80000');
  t.store.set('gh-geum','1');
  check(t.brkTry(m,false)===null&&+t.store.get('gh-gold')===80000,'insufficient');
  t.store.set('gh-geum','2');
  const fail=t.brkTry(m,false,()=>.99);
  check(!fail.ok&&+t.store.get('gh-geum')===1&&+t.store.get('gh-gold')===40000,'refund');
  check(m.trainingCount===2&&m.bk&&t.brkTry(m,false)===null,'cooldown');
  m.inj=m.bk=0;
  m.personality='의협심';
  t.cave2().push({q:m.id,h:8,until:1});
  check(t.caveClaim(m.id).pts===1&&!t.caveClaim(m.id),'cave');
  t.SECT.load().lv.main=20;
  const pupil=t.rcNew(D,'su');
  pupil.tal2=['sword2','muhak'];
  D.list.unshift(pupil);
  {const lv=pupil.lv;pupil.lv=m.lv;check(t.tsPupilWhy(m,pupil)==='','same level');pupil.lv=m.lv+1;check(t.tsPupilWhy(m,pupil)!=='','higher level');pupil.lv=m.lv;check(t.tsPupilWhy(m,m)!=='','self');}
  const skills=t.tsSkills(m).slice(0,2);
  check(t.tsDo(m.id,pupil.id,skills,['iron']),'transfer');
  check(t.talents(pupil).join()==='sword2,muhak,iron'&&!D.list.includes(m),'slots');
  t.DISC.save();
}
