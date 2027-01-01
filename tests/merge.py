"""폐관동→연무장 통합, 당주 한 자리, 장문전 배치, 정원. Run with python3 -B tests/merge.py"""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""()=>{
 const ok=(v,m)=>{if(!v)throw Error(m);},near=(a,b,m)=>ok(Math.abs(a-b)<1e-9,m+' '+a+' '+b),D=DISC.load(),S=SECT.load();
 ok([1,10,20,30].map(dormCap).join()==='10,16,18,20'&&dormCap(0)===10,'capacity');
 ok([1,9,10,20,29,30].map(l=>slotsOf('train','trn',l)).join()==='2,2,3,4,4,5','trainees');
 ok(DANG_B.length===6&&!DANG_B.some(k=>['main','quest','elder','gate'].includes(k)),'chief buildings');
 S.founded=1;for(const k of BKEYS)S.lv[k]=30;
 for(let i=0;i<20;i++){const q=rcNew(D,'cheon');q.lv=25;q.personality='의협심';q.tal2=[];q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};q.lg={};q.gk={};q.st={};q.pf={};D.list.push(q);}
 const [a,b]=D.list;
 ok(!asgSet({t:'dang',b:'elder'},a.id)&&!asgSet({t:'dang',b:'quest'},a.id)&&!asgSet({t:'dang',b:'main'},a.id),'removed seats');
 S.lv.arm=0;ok(!asgSet({t:'dang',b:'arm'},a.id),'unbuilt');S.lv.arm=30;
 ok(!asgSet({t:'wk',b:'elix',i:0},a.id)&&!asgSet({t:'wk',b:'bank',i:1},a.id)&&asgSet({t:'wk',b:'bank',i:0},a.id),'workers');
 ok(!asgSet({t:'dang',b:'inn'},a.id),'one seat each');asgSet({t:'wk',b:'bank',i:0},null);
 // 연무장 레벨이 폐관 칸·시간·돌파를 정한다
 for(const [l,n] of [[4,0],[5,1],[10,2],[20,2],[30,3]]){S.lv.train=l;ok(caveSlots()===n,'cave slots '+l);}
 S.lv.train=4;S.b.train=1;ok(!caveStart(a.id,8),'closed');const r0=brkRate(a,null);S.lv.train=30;near(brkRate(a,null)-r0,.15,'breakthrough');near(caveHours(8,b),8*.6,'time');
 S.dang.train=b.id;near(brkRate(a,null)-r0,.15+.5*.15,'chief body');near(caveHours(8,a),8*.6/1.1,'chief heart');
 b.pf={sj:1e6};near(trainBonus(a).of('sj'),.5,'teaching');ok(trainBonus(a).of('ny')===0,'only known arts');S.dang={};
 for(let i=0;i<5;i++)ok(asgSet({t:'trn',b:'train',i},D.list[i+5].id),'trainee '+i);ok(!asgSet({t:'trn',b:'train',i:5},D.list[12].id),'five only');
 ok(caveStart(a.id,8)&&postOf(a)==='cave'&&S.trn.filter(x=>x!=null).length===5,'separate');
 // 모든 건물이 장문전 레벨일 때 정원으로 모든 자리를 채운다(수련은 겸직)
 for(let m=1;m<=30;m++){for(const k of BKEYS)S.lv[k]=k==='main'||unlockLv(k)<=m?m:0;const L=S.lv;
  const need=3+DANG_B.filter(k=>L[k]).length+openWorks().length+eldN()+caveSlots(),go=gMapTeams()*GMAP_TEAM+slotsOf('gate','seat',L.gate|0);{const pool=dormCap(L.inn)-3-openWorks().length-caveSlots();ok(go<=pool,'two teams and gate '+m+' '+go+' '+pool);};ok(need<=dormCap(L.inn),'enough at '+m+' '+need);if(m===30)ok(need===18,'full');}
 for(const k of BKEYS)S.lv[k]=30;ok(seatLv('lib','job',2)===30&&seatLv('train','trn',3)===20,'open level');
 // 수련 겸직: 협행·폐관·부상 동안 칸은 남고 수련만 멈춘다
 {S.cave2=[];const c=D.list[5],xp=()=>{const v=c.exp,l=c.lv;sectTick2(S,D,.01);return c.exp!==v||c.lv!==l;};ok(S.trn[0]===c.id&&xp(),'training');
  ok(caveStart(c.id,8)&&S.trn[0]===c.id&&!xp(),'paused in seclusion');sectTick();ok(S.trn[0]===c.id,'seat kept');S.cave2=[];ok(xp(),'resumed');
  injure(c,'quest');ok(S.trn[0]===c.id&&!xp(),'paused by injury');c.inj=0;ok(xp(),'healed');
  ok(asgSet({t:'dang',b:'inn'},c.id)&&S.trn[0]===c.id&&xp(),'chief trains');S.dang={};
  S.elder=[null,null,D.list[9].id];S.lv.elder=10;asgClean();ok(!asgRole(D.list[9].id),'closed elder seat');S.lv.elder=30;}
 // 폐관 내공 2배: 과정 시간 기준으로 더하고, 상한을 넘거나 깎지 않으며 취소하면 없다
 {const q=D.list[6],go=(h,y,cancel)=>{S.cave2=[];q.pc=0;q.inj=0;q.qi={years:y,at:SNOW(),lock:null,bonus:false};ok(caveStart(q.id,h),'start '+h);if(cancel){ok(caveCancel(q.id),'cancel');return q.qi.years-y;}S.cave2[0].until=1;const r=caveClaim(q.id,()=>1);near(Math.round((q.qi.years-y-r.qi)*1e3),0,'reported');return r.qi;};
  q.lv=25;q.rlm=2;q.eq.si='tn';const rate=qiRate(q);near(rate*24,6,'base rate');near(Math.round(go(8,0)*1e3),2000,'8h');near(Math.round(go(24,0)*1e3),6000,'24h');near(Math.round(go(24,qiCap(q)-1)*1e3),1000,'cap');ok(go(24,qiCap(q)+5)===0&&q.qi.years>=qiCap(q)+5,'over cap kept');ok(go(8,3,true)<.001,'cancelled');
  q.eq.si=null;ok(go(8,0)===0,'no heart method');S.cave2=[];q.post=null;}
 // 의사당 겸직: 당주·장로·연구·수련은 자리를 지키고, 장문인·호법·일꾼은 못 간다
 {const [h,g,w,c1,e1,l1,t1]=D.list.slice(10,17);for(const q of D.list)q.post=null;S.trn=[null,null,null,null,null];S.elder=[null,null,null];
  DISC.setHead(h.id);DISC.setGuard('hwasan',g);const seat=(a,q)=>ok(asgSet(a,q.id),'seat '+a.t);
  seat({t:'wk',b:'bank',i:0},w);seat({t:'dang',b:'inn'},c1);seat({t:'elder',b:'elder',i:0},e1);seat({t:'trn',b:'train',i:0},t1);
  ok([h,g,w].every(q=>qbCan(q))&&[c1,e1,l1,t1].every(q=>!qbCan(q)),'who can go');
  const old=(k,ids)=>{(PYO_DEF[k]?pyoData(S):qbData(S).run).push(PYO_DEF[k]?{k,qs:ids,until:SNOW()+9e6,rew:1000}:{k,qs:ids,until:SNOW()+9e6,fail:0,rew:1});return true;};const eff=dangEff('inn'),rate=libTotal();ok(old('bandit',[c1.id,e1.id])&&old('near',[t1.id]),'sent');
  sectTick();SECT.save();const x=t1.exp,l=t1.lv;sectTick2(S,D,.01);
  ok(S.dang.inn===c1.id&&S.elder[0]===e1.id&&S.trn[0]===t1.id,'seats kept');near(dangEff('inn'),eff,'chief works');near(libTotal(),rate,'research works');ok(t1.exp!==x||t1.lv!==l,'training goes on');
  ok([c1,e1,t1].every(q=>qbCan(q)&&caveCan(q)),'one mission, no seclusion');ok(!asgSet({t:'wk',b:'mine',i:0},t1.id)&&asgSet({t:'dang',b:'arm'},t1.id),'seat while away');
  S.qb.run[0].until=1;const o=qbClaim(S.qb.run[0],()=>0);ok(o&&S.dang.inn===c1.id,'returned');S.pyo=[];S.qb.run=[];S.dang={};S.wk={};S.elder=[null,null,null];DISC.setHead(null);D.pos.guard=null;for(const q of D.list)q.post=null;}
 // 장원: 생산은 Lv1·6·12에 열리고, 옛 세 건물 저장은 가장 높은 레벨·당주·일꾼·재료를 이어받는다
 {ok(BKEYS.length===10&&!BDEF.herb&&!BDEF.mine&&!BDEF.dorm,'nine buildings');for(const [l,n] of [[0,0],[1,1],[5,1],[6,2],[11,2],[12,3],[30,3]]){S.lv.bank=l;ok(openWorks().length===n,'works '+l);}
  S.lv.bank=5;S.b.bank=1;ok(prodRate('herb')===0&&!asgSet({t:'wk',b:'herb',i:0},a.id),'herb locked');S.lv.bank=12;ok(prodRate('hy')>0&&near(prodRate('ore'),lvv('mine','ore',12),'ore')===undefined,'mine open');
  near(bdCost('bank',1),4000,'cost');ok([1,10,20,30].map(l=>lvv('bank','gold',l)).join()==='300,1600,5000,10000','silver table');S.dang={bank:a.id};a.jl={gn:18,ch:9,sb:5,ng:5,os:5,ss:5};near(dangEff('bank'),.1,'os');near(dangEff('herb'),.18,'ch');near(dangEff('mine'),.36,'gn');
  const o=JSON.parse(JSON.stringify(S));o.lv.bank=8;o.lv.herb=14;o.lv.mine=3;o.dang={mine:b.id};o.ups=[{k:'mine',to:15,until:9e15},{k:'bank',to:9,until:9e15},{k:'inn',to:9,until:9e15}];o.wk={herb:[a.id,null],mine:[null,b.id]};o.prod={ore:7,hy:1,herb:9,sh:0};o.cash=55;
  sectDefaults(o);ok(o.lv.bank===15&&o.lv.herb===undefined&&o.dang.bank===b.id&&o.ups.length===1&&o.wk.herb[0]===a.id&&o.wk.mine[1]===b.id&&o.prod.ore===7&&o.cash===55,'old save');const x=JSON.stringify(o);sectDefaults(o);ok(JSON.stringify(o)===x,'once');
  S.wk={mine:[b.id,null]};S.lv.bank=11;asgClean();ok(S.wk.mine[0]===null,'closed seat cleared');
  S.lv.bank=30;S.wk={};S.dang={};S.cash=100.5;S.prod={ore:5.5,hy:2,herb:3,sh:0};const g=ACC.gold,B=bagOf(S).mat,h=B.herb,r=B.ore;const c=svCollect();ok(ACC.gold===g+c.gold&&c.gold>=100&&B.herb===h+c.mat.herb&&B.ore===r+c.mat.ore&&!estateReady(),'collect all');
  a.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};S.wk={};}
 // 의사당은 당주가 없고 보낸 제자의 신법이 시간·호위 은자를 맡는다. 일꾼 한 명은 옛 두 명과 같은 효과다
 {const [p,q]=D.list;p.jl={gn:5,ch:5,sb:18,ng:5,os:5,ss:5};q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};p.tal2=q.tal2=[];p.personality=q.personality='의협심';S.dang={};S.wk={};
  near(missionEff([p,q]),.36,'best only');near(missionEff([q]),.1,'five');near(missionEff([]),0,'none');ok(gMapStay({k:'heart'},[p])===Math.round(7200/1.36)&&pyoGold('near',[p])>pyoGold('near',[q]),'body art');
  q.tal2=['myeongsa'];near(missionEff([q]),.2,'mentor');q.tal2=[];S.lv.bank=30;const g=bankRate(),h=prodRate('hy');S.wk={bank:[p.id],mine:[q.id]};near(bankRate()-g,2000,'worker');q.tal2=['jeryeon'];near(prodRate('hy')-h,2.4,'smith');q.tal2=[];S.wk={};p.jl=q.jl;}
 // 객잔: 정원과 모집이 한 레벨을 쓰고, 옛 초빙관·제자원 저장은 높은 레벨과 정원 하한을 이어받는다
 {S.lv.inn=10;S.b.inn=1;ok(SECT.cap()===16,'cap by inn');near(bdCost('inn',1),2000,'inn cost');S.lv.inn=30;
  const o=JSON.parse(JSON.stringify(S));o.lv.inn=4;o.lv.dorm=11;o.capMin=16;o.free=2;o.dang={inn:a.id};o.ups=[{k:'dorm',to:12,until:9e15},{k:'inn',to:5,until:9e15},{k:'train',to:9,until:9e15}];
  sectDefaults(o);ok(o.lv.inn===12&&o.lv.dorm===undefined&&o.ups.length===1&&o.capMin===16&&o.free===2&&o.dang.inn===a.id&&o.b.inn===2,'old inn save');const x=JSON.stringify(o);sectDefaults(o);ok(JSON.stringify(o)===x,'inn once');
  const v={b:{main:2,inn:1,dorm:2,lib:0,train:1,bank:0,quest:0},cash:0,up:{k:'dorm',until:9e15},t:SNOW()};sectMig3(v);ok(v.lv.inn===20&&!v.ups.length&&v.ver===3&&Math.max(dormCap(v.lv.inn),v.capMin)>=16,'first version save '+JSON.stringify(v.lv));SECT.save();}
 // 철방: 일반제작은 철광석만, 특수제작은 현철을 더 넣어 중급 확률이 높다. 실패·하급·중급의 합은 100%
 {const B=bagOf(S).mat,A=armData(S),set=(o,h,g)=>{B.ore=o;B.hy=h;store.set('gh-gold',String(g));},fin=r=>{A.jobs[0].until=1;return armClaim(0,()=>r);};S.dang={};A.jobs=[null,null,null];A.miss=0;A.bad=0;
  const tbl=k=>[1,10,20,30].map(l=>['fail','low','mid'].map(x=>Math.round(armOdds(k,l)[x]*100)).join('/')).join();
  ok(tbl('n')==='30/70/0,20/70/10,10/70/20,0/70/30'&&tbl('s')==='30/50/20,20/40/40,10/25/65,0/10/90','odds '+tbl('n')+' '+tbl('s'));
  for(let l=1;l<30;l++)for(const k of ['n','s']){const a=armOdds(k,l),b=armOdds(k,l+1);ok(Math.abs(a.fail+a.low+a.mid-1)<1e-9&&b.fail<a.fail&&b.mid>a.mid,'each level');}
  S.lv.arm=1;set(100,20,99999);ok(armStart('w','n','sword')&&B.ore===80&&ACC.gold===98499&&B.hy===20&&fin(.99).item.g===0,'normal');
  ok(armStart('w','s','sword')&&B.ore===60&&B.hy===17&&ACC.gold===95499&&fin(.3).item.g===1&&armStart('w','s','sword')&&fin(.5).item.g===0,'special');
  set(100,20,99999);ok(armStart('w','n','sword'),'f1');let o=fin(0);ok(o.fail&&B.ore===90&&A.bad===1&&!A.jobs[0],'fail refund');ok(armStart('w','s','sword'),'f2');o=fin(.29);ok(o.fail&&B.ore===80&&B.hy===20&&A.bad===2,'special refund');
  ok(armOdds('n').fail===0&&armStart('w','n','sword')&&fin(0).item.g===0&&A.bad===0&&armOdds('n').fail===.3,'sure after two');
  {const m=Math.random,E=elixData();S.lv.elix=1;E.bad=0;armStart('w','s','sword');A.jobs[0].until=1;E.pots[0]={sz:'dan',f:1,root:false,until:1};const h=B.herb,r=B.ore;Math.random=()=>0;try{o=svCollect();}finally{Math.random=m;}
   ok(o.broke===2&&!o.arm&&!o.elix&&B.herb-h===10&&B.ore-r===10,'collect failures');A.bad=0;E.bad=0;}
  S.lv.arm=30;const g=[];for(let i=0;i<11;i++){A.jobs[0]={p:'w',k:'s',w:'dagger'};const it=fin(.99).item;ok(eqVal(it)===(it.g===2?24:30),'old special value');g.push(it.g);}ok(g.join('')==='22222222232'&&A.miss===1,'old pity '+g);
  set(9999,999,9999999);
  // 명품제작: 철방 Lv20, 정수 20개. 실패 없이 명품이 나오고 실패 보정은 건드리지 않는다. 모두 다시 만들기에는 들어가지 않는다
  S.lv.arm=19;B.jung=45;set(500,30,99999);ok(armBlock('w','m')==='철방 Lv20 필요'&&!armStart('w','m','sword'),'best lock');S.lv.arm=20;A.bad=1;
  ok(armStart('w','m','sword')&&B.jung===25&&B.ore===420&&B.hy===24&&ACC.gold===84999&&armSec('m')<=28800,'best pay');{const o=fin(0);ok(!o.fail&&o.item.g===2&&o.item.v===19&&A.bad===1&&eqName(o.item)==='청강검','best made');}
  ok(armStart('c','m',null)&&fin(.999).item.v===13&&B.jung===5&&armBlock('a','m')==='신수의 정수 부족','best again');{const sk=[];A.last=[{p:'w',k:'m',w:'sword'},null,null];B.jung=99;ok(armRepeat(sk)===0&&B.jung===99,'no repeat');A.last=[null,null,null];}A.bad=0;S.lv.arm=30;
  const base=[eqVal({p:'w',g:2}),eqVal({p:'a',g:2}),eqVal({p:'c',g:2})];ok(base.join()==='21,17,11','old best value');
  const nm={w:['철검','강철검','청강검'],a:['철갑','강철갑','현철갑'],c:['청옥패','백옥패','자옥패']},rg={w:[[5,9],[11,18],[19,24]],a:[[4,7],[9,14],[15,19]],c:[[3,5],[6,9],[10,13]]};
  for(const p of ['w','a','c'])for(const x of [0,1,2]){const got=new Set();for(let i=0;i<400;i++)got.add(eqRoll(p,x));const [a,b]=rg[p][x];ok(Math.min(...got)===a&&Math.max(...got)===b&&got.size===b-a+1,'range '+p+x);
   ok(eqName({t:'eq',p,g:x,w:'sword',en:0})===nm[p][x],'name '+p+x);}
  ok(eqName({t:'eq',p:'w',g:1,w:'dagger',en:0})==='강철비도'&&eqName({t:'eq',p:'w',g:3,w:'sword',en:0})==='신병 검','names');
  bagOf(S).it=[];for(const it of [{p:'w',g:0,w:'sword',v:9},{p:'a',g:0},{p:'c',g:0,op:{k:'spd'},en:1},{p:'w',g:1,w:'sword',v:12}])bagPut(bagOf(S),{t:'eq',en:0,...it});bagPut(bagOf(S),{t:'cs',k:'hoebok',x:0,n:2});const o0=B.ore;
  ok(eqDismantleLow()===6&&B.ore===o0+6&&bagOf(S).it.length===3&&!eqDismantleLow(),'dismantle low');
  for(let x=0;x<4;x++){A.jobs[0]={p:'w',g:x,w:'sword',until:1};ok(armClaim(0,()=>0).item.g===x&&A.miss===1,'old job '+x);}
  ok(armKind({g:0})==='n'&&armKind({g:3})==='s'&&armKind({k:'s'})==='s'&&eqScrap({t:'eq',g:3,en:0}).hy===3,'old last and scrap');
  const n=eqPrice({g:3,en:0});ok(n<=15000&&eqPrice({g:1,en:0})<1500,'no resale profit');bagOf(S).it=[];A.miss=0;A.last=[null,null,null];S.lv.arm=30;}
 S.cave2=[];S.trn=[null,null,null,null,null];for(const q of D.list)q.post=null;S.lv.arm=0;S.lv.elix=0;SECT.save();DISC.save();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(7000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);assert not errors,errors
    page.evaluate(RULES)
    page.evaluate("window.__t.uiTest('bank')")
    body=page.locator('#svBody')
    assert body.locator('[data-slot^="wk-"]').count()==3 and body.locator('#bankGet').count()==1 and not body.locator('.mbTabs').count()
    page.screenshot(path=f'/tmp/merge-bank-{size[0]}.png')
    body.get_by_text('장문전에서 임명').click()
    assert body.locator('.chiefGrid [data-slot^="dang-"]').count()==4 and body.locator('.chiefGrid .lock').count()==2
    page.screenshot(path=f'/tmp/merge-empty-{size[0]}.png')
    body.locator('[data-slot="dang-inn"]').click()
    name=page.locator('.asgSheet .asgCand:not(:disabled) .tx b').first.inner_text().split(' ')[0]
    page.locator('.asgSheet .asgCand:not(:disabled)').first.click()
    assert name in body.locator('[data-slot="dang-inn"]').inner_text()
    body.get_by_text('자동 임명').click()
    assert '당주 4 / 4' in body.inner_text()
    page.wait_for_timeout(2500);page.screenshot(path=f'/tmp/merge-full-{size[0]}.png')
    page.evaluate("window.__t.uiTest('inn')");assert '당주 '+name in body.inner_text()
    for view in ['train','brk','cave']:
        page.evaluate("v=>{buildingView.train=v;window.__t.uiTest('train')}",view)
        assert body.locator('.bdBody').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),view
        page.screenshot(path=f'/tmp/merge-{view}-{size[0]}.png')
    page.evaluate("()=>{const S=SECT.load();S.lv.train=3;S.b.train=1;sectSel='train';sectRender()}");assert '연무장 Lv5부터' in body.inner_text()
    page.evaluate("window.__t.uiTest('lib')");page.screenshot(path=f'/tmp/merge-lib-{size[0]}.png')
    page.evaluate("()=>{sectSel=null;sectRender()}");assert '폐관동' not in body.inner_text();page.screenshot(path=f'/tmp/merge-map-{size[0]}.png')
    # 문파 맵: 건물 9곳이 겹치지 않는 터에 있고, 눌러서 들어가며, 못 짓는 곳은 잠긴다
    page.evaluate("()=>{const S=SECT.load();for(const k of BKEYS)S.lv[k]=0;for(const k in S.b)S.b[k]=0;S.ups=[];S.lv.main=5;S.lv.inn=3;for(const k of BKEYS)S.seen[k]=1;S.seen.par=9;sectSel=null;sectRender();}")
    cells=body.locator('.svMap .svCell');assert cells.count()==10 and body.locator('.svMap .lock').count()==5
    assert '장문전 Lv8' in body.locator('.svMap [data-k="quest"]').inner_text() and '장경각 건설' in body.locator('.svMap [data-k="lib"]').inner_text()
    box=page.evaluate("()=>{const G=document.querySelector('.svMap').getBoundingClientRect();return [...document.querySelectorAll('.svMap .svCell')].map(c=>{const n=c.querySelector('.nm').getBoundingClientRect(),s=c.querySelector('.st').getBoundingClientRect();return [Math.min(n.left,s.left)-G.left,n.top-G.top,G.right-Math.max(n.right,s.right),G.bottom-s.bottom]})}")
    assert all(min(b)>=-1 for b in box),box
    hit=page.evaluate("()=>['main','inn','train','bank','lib'].map(k=>{const r=document.querySelector('.svMap [data-k='+k+'] .nm').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.closest('.svCell')?.dataset.k===k})")
    assert all(hit),hit
    for k,n in [('inn','객잔'),('main','장문전')]:
        body.locator('.svMap [data-k="'+k+'"]').click();assert n in body.locator('.bdHead').inner_text();body.locator('.bdBack').click()
    page.set_viewport_size(dict(width=size[1],height=size[0]));page.wait_for_timeout(500);assert ('64d777bea303' if size[1]>size[0] else '1ae9e7b373bf') in body.locator('.svLand').evaluate('e=>e.style.backgroundImage');page.set_viewport_size(dict(width=size[0],height=size[1]))
    assert not errors,errors
    print(size,'PASS');page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(844,390)]:check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size)
