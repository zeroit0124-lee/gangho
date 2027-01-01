"""문파 침공: 열림, 성향별 상대, 예고 시각, 지원, 승패와 벌칙, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),now=SNOW(),side=a=>{S.align=a;const r=[...new Set(siegeFoes().map(i=>sideOf(duelBotName(i))))].sort().join();S.align=0;return r;};
  S.map={lot:gwFree()[6],at:qbWin(now),qat:qbWin(now),seq:50,runs:[],sites:[]};S.amity={};S.lv.gate=20;S.lv.bank=20;S.lv.lib=20;S.align=0;
  ok(side(50)==='evil'&&side(0)==='clan,rogue'&&side(-50)==='nine','sides '+[side(50),side(0),side(-50)]);S.align=-50;S.amity={무당파:{v:60,at:now}};ok(!siegeFoes().map(duelBotName).includes('무당파'),'friend stays home');S.align=0;
  // 시각: 밤 9시, 적어도 6시간 뒤
  for(let h=0;h<30;h++){const t=siegeWhen(now+h*36e5);ok((t+KST)%864e5===21*36e5&&t-(now+h*36e5)>=6*36e5&&t-(now+h*36e5)<30*36e5,'nine');}
  // 열림과 일정
  S.siege=null;S.lv.main=19;ok(!siegeTick(S,now),'Lv19');S.lv.main=20;ok(siegeTick(S,now)&&S.siege.next===now+864e5&&!S.siege.cur,'first day');ok(!siegeTick(S,now+1e6),'wait');ok(siegeTick(S,now+9e7,()=>0)&&S.siege.cur.n===4&&S.siege.cur.lv===30&&['clan','rogue'].includes(sideOf(S.siege.cur.name)),'warn');S.lv.main=30;ok(siegeN()===5&&siegeLv()===45,'bigger');S.lv.main=20;
  // 지원: 우호도 50 이상, 셋까지, 쳐들어오는 문파는 빼고
  const nm=S.siege.cur.name;S.amity={무당파:{v:60,at:now},소림사:{v:90,at:now},화산파:{v:70,at:now},아미파:{v:55,at:now},청성파:{v:30,at:now},[nm]:{v:99,at:now}};ok(siegeAllies().join()==='소림사,화산파,무당파','allies '+siegeAllies());
  const men=siegeMen('무당파',30,1,3);ok(men.length===1&&men[0].lv===30&&setOf(men[0].eq.cs[0])==='tjh','their art');ok(siegeMen('소림사',30,5,3).length===5,'five');
  // 지원만으로도 막고, 아무도 없으면 진다
  const L=D.list.slice(0,3);for(const q of D.list){q.inj=q.injUntil=0;q.deviation=false;q.lv=50;q.rlm=4;}const cur=(x={})=>{S.siege={next:0,cur:{i:12,name:'남궁세가',n:4,lv:30,seed:7,at:now-9e7,until:now-1,...x},hurt:null};S.gate={def:L.map(q=>q.id),raid:null,log:[],news:null};siegeMemo={};};
  S.amity={};cur();ok(siegeRate()>.9,'strong '+siegeRate());S.fame=100;S.amity={무당파:{v:60,at:now}};let b=JSON.stringify(S.book||{});ok(siegeTick(S,now)&&!S.siege.cur&&S.gate.news.st==='win'&&S.fame===110&&amityOf('무당파')===65&&JSON.stringify(S.book||{})===b&&S.siege.next>now,'win '+JSON.stringify(S.gate.news));ok(siegeText(S.gate.news).includes('무당파 지원'),'text');
  S.amity={};cur();S.gate.def=[null,null,null];S.cash=10000;prodData(S).ore=100;const b0=(S.siege.hurt=null,bankRate()),l0=libTotal();ok(siegeTick(S,now,()=>0)&&S.gate.news.st==='lose'&&S.cash===8500&&prodData(S).ore===85&&S.fame===105&&S.siege.hurt.k==='bank','lose '+JSON.stringify(S.gate.news));ok(Math.abs(bankRate()/b0-.5)<1e-9&&libTotal()===l0&&gateText(S.gate.news).includes('방어 인원 없음'),'half');
  S.siege.hurt={k:'lib',until:now+1e6};ok(Math.abs(libTotal()/l0-.5)<1e-9&&bankRate()===b0,'lib half');S.siege.hurt.until=now-1;siegeTick(S,now);ok(!S.siege.hurt&&libTotal()===l0,'mend');
  for(const q of L){q.lv=5;q.rlm=0;}cur({lv:50});ok(siegeTick(S,now,()=>0)&&S.gate.news.st==='lose'&&L.every(q=>injLeft(q)>0),'hurt');for(const q of L){q.inj=0;q.lv=50;q.rlm=4;}
  cur({until:now+5e7});S.amity={무당파:{v:60,at:now}};SECT.save();DISC.save();}"""
def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();}");pre='p' if size[1]>size[0] else 'l'
    z=page.locator(f'#{pre}zMap');assert '침공' in z.inner_text();z.click();m=page.locator('#mapM');m.locator('.gwReg.home').click();c=m.locator('.siegeCard');t=c.inner_text();assert '남궁세가' in t and '무당파' in t and '막을 가능성' in t and '도착까지' in t,t
    page.screenshot(path=f'/tmp/w/ui/siege_{size[0]}.png');m.locator('.siegeGo').click();s=page.locator('#sectM');assert s.locator('.siegeCard').count()==1 and s.locator('.gateSlot').count()==3;page.screenshot(path=f'/tmp/w/ui/siege_gate_{size[0]}.png')
    page.evaluate("()=>{SECT.load().siege.cur.until=1;sectTick();sectRender();}");assert s.locator('.siegeCard').count()==0 and '침공' in s.locator('.gateLog').first.inner_text()
    page.evaluate("()=>{const S=SECT.load();S.lv.main=19;S.ups=[];store.set('gh-gold','99999999');ACC.gold=99999999;sectSel='main';sectRender();}");s.locator('.bdGo').first.click();a=s.locator('.siegeAsk');assert '침공' in a.inner_text() and '관문' in a.inner_text();page.screenshot(path=f'/tmp/w/ui/siege_ask_{size[0]}.png')
    bx=a.locator('> div').bounding_box();assert bx['y']>=0 and bx['y']+bx['height']<=size[1],bx;a.get_by_text('나중에').click();assert page.evaluate("()=>bState('main').st")=='ok';s.locator('.bdGo').first.click();a.get_by_text('승급',exact=True).click();assert page.evaluate("()=>bState('main').st")=='busy'
    assert not errors,errors;print(size,'ok')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):check(b,f'http://127.0.0.1:{server.server_port}/dev/?test=1',s)
    b.close()
print('siege PASS')
