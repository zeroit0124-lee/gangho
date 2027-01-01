"""상점 네 곳(재고·품절·갱신·코인·경험치책·청심단·절세 조각)과 명인록 주간 시즌. 실제 서버에는 접속하지 않는다."""
import json
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),B=()=>bagOf(),n=k=>bagCount(k,0);store.set('gh-gold','100000');store.set('gh-geum','200');store.set('gh-scroll','0');
  for(const k in SHOP){const L=SHOP[k].L;ok(new Set(L.map(x=>x[0])).size===L.length&&L.every(x=>x[3]>=1&&x[3]<=3&&x[2]>0&&shopName(x[1])&&shopDesc(x[1])&&shopIcon(x[1])),'table '+k);}
  // 재고가 줄고, 다 사면 품절. 돈이 모자라면 그대로
  let g=ACC.gold;ok(shopLeft('silver','herb')===3&&shopBuy('silver','herb')&&shopBuy('silver','herb')&&shopBuy('silver','herb')&&!shopBuy('silver','herb')&&B().mat.herb===30&&ACC.gold===g-3000&&shopBlock('silver','herb')==='품절','sold out');
  ok(shopBlock('honor','book2')==='무훈 코인 부족'&&!shopBuy('honor','book2')&&shopLeft('honor','book2')===3,'poor');ok(shopBuy('gold','hy')&&shopBuy('silver','hy')&&B().mat.hy===2&&ACC.geum===198,'both shops');
  // 날짜가 앞으로 갈 때만 다시 채운다
  const d=shopData();d.day='2999-01-01';ok(shopLeft('silver','herb')===0,'clock back');d.day='2000-01-01';ok(shopLeft('silver','herb')===3,'daily');S.coin={duel:200,raid:300};ok(coinOf().n===500&&!('duel' in S.coin),'merge coin');ok(shopBuy('honor','jeol')&&shopBuy('honor','jeol')&&shopBuy('honor','jeol')&&!shopBuy('honor','jeol'),'weekly stock');d.day='2000-01-01';ok(shopLeft('honor','jeol')===0,'daily keeps weekly');d.wk='2000-01-03';ok(shopLeft('honor','jeol')===3,'weekly');
  // 영약은 속성을 고르고, 칭호는 한 번
  ok(!shopBuy('honor','qi3')&&!shopBuy('honor','qi3','zz')&&shopBuy('honor','qi3','fire')&&n('qi_3_fire')===1,'element');ok(shopBuy('honor','title')&&S.titles.includes('비무대의 주인')&&coinOf().n===500-60-120-300,'title');d.wk='2000-01-03';ok(shopBlock('honor','title')==='보유 중','title once');
  // 행낭이 가득하면 돈을 쓰지 않는다
  const cap=B().cap;B().cap=0;g=ACC.gold;ok(shopBlock('silver','book')==='행낭 가득'&&!shopBuy('silver','book')&&ACC.gold===g,'full');B().cap=cap;
  // 경험치책: 정해진 경험치만, 돌파 앞에서는 쓰지 않는다
  const q=D.list[0];q.lv=11;q.rlm=1;q.exp=0;ok(shopBuy('silver','book')&&n('book1')===1,'book');const want=(()=>{let l=11,e=BOOK_XP.book1;while(l<20&&e>=dneed(l))e-=dneed(l++);return[l,l>=20?0:e];})();bookUse(q,'book1');ok(q.lv===want[0]&&Math.abs(q.exp-want[1])<1&&!n('book1'),'xp '+[q.lv,q.exp,want]);
  q.lv=20;q.rlm=1;ok(shopBuy('gold','book')&&bookUse(q,'book1').includes('돌파')&&n('book1')===1,'cap');
  // 청심단
  ok(shopBuy('gold','calm')&&calmUse(q).includes('아닙니다')&&n('calmdan')===1,'calm none');q.deviation=true;ok(itemActions({t:'cs',k:'calmdan',x:0},q).length===1);calmUse(q);ok(!q.deviation&&!n('calmdan'),'calm');
  // 절세 비급 조각
  const L0=Object.keys(MUG).filter(k=>mugGr(MUG[k])===2);for(const k of L0)delete D.own[k];for(const k of Object.keys(MG.load().unl))if(L0.some(i=>MUG[i].ref===k))delete MG.d.unl[k];const left=jeolLeft().length;ok(left>3,'left '+left);B().mat.jeol=9;ok(jeolOpen()===null,'nine');B().mat.jeol=12;ok(jeolOpen().includes('절세 무공')&&B().mat.jeol===2&&jeolLeft().length===left-1,'learn');for(const k of jeolLeft())D.own[k]=1;for(const k of jeolLeft())MG.d.unl[MUG[k].ref]=1;const s=ACC.scroll;ok(!jeolLeft().length&&jeolOpen()==='비급 조각 +10'&&ACC.scroll===s+10&&!B().mat.jeol,'convert');
  // 코인: 대련 승패, 레이드 단계, 우편
  let c=coinOf().n;duelReward('solo',[q],true);duelReward('solo',[q],false);ok(coinOf().n===c+4,'duel coin');S.lv.main=14;duelTab='raid';duelLine('mh');c=coinOf().n;const r=raidPlay(()=>.3);ok(r&&coinOf().n===c+COIN.raid.tier[r.tier],'raid coin');mailSend({src:'raid',title:'t',r:{cduel:5,craid:7}});mailSend({src:'duel',title:'t',r:{coin:3}});c=coinOf().n;mailTakeAll();ok(coinOf().n===c+15,'mail coin');ok(coinWeek('duel',1)===60&&coinWeek('raid',51)===6,'week');
  // 시즌 기록: 주가 바뀌면 새로
  store.set('gh-fightwk',JSON.stringify({wk:'2000-01-03',sword:{score:9}}));ok(!rkOwn().sword,'old season');d.day=d.wk='2000-01-03';S.titles=[];SECT.save();DISC.save();}"""

def check(browser,url,size):
    page=browser.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers="block").new_page();page.set_default_timeout(9000);errors=[];calls=[];page.on("pageerror",lambda e:errors.append(str(e)))
    def api(route):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'};r=route.request
        if r.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        fn=r.url.split('/rpc/')[1];a=json.loads(r.post_data);calls.append((fn,a));j=dict(status='ok',rank=3,best=1,rows=[],prizes=[])
        if fn=='dev_rank_board':
            row=dict(rank=1,user='다른이',name='<b>방</b>',score=88000,lv=40,who='무백',secs=900);rows=[] if a['p_back'] else [row,dict(rank=2,bot=4,score=700)] if a['p_kind']!='fight' else [row,dict(rank=3,user=a['p_name'],name='청운문',score=5000,lv=9,who='나',secs=60)]
            j=dict(status='ok',wk='2026-12-28',rank=3 if rows and a['p_kind']=='fight' else None,total=len(rows),rows=rows)
        route.fulfill(status=200,headers=H,body=json.dumps(j))
    page.route('**/*.supabase.co/**',api);page.goto(url+'&duelnet=1',timeout=90000);page.evaluate(SETUP);page.evaluate(RULES);page.reload(timeout=90000);page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();}");pre='p' if size[1]>size[0] else 'l'
    page.locator(f'#{pre}mShop').click();shop=page.locator('#shopM');assert shop.get_by_role('tab').all_inner_texts()==['일반','금자','무훈']
    shop.locator('[data-id=sohwan]').click();shop.get_by_text('확인',exact=True).click();assert '품절' in shop.locator('[data-id=sohwan]').inner_text() and shop.locator('[data-id=sohwan]').is_disabled()
    page.evaluate("()=>{coinOf().n=300;SECT.save();}");shop.get_by_role('tab',name='무훈').click();assert '300' in shop.locator('.shopTop').inner_text();shop.locator('[data-id=qi3]').click();shop.locator('.shopEls').get_by_text('수',exact=True).click();assert page.evaluate("()=>bagCount('qi_3_water',0)")==1 and '180' in shop.locator('.shopTop').inner_text()
    assert page.evaluate("()=>{const r=document.querySelector('#shopM .msWrap').getBoundingClientRect();return [...document.querySelectorAll('#shopM .shopCell')].every(b=>{const q=b.getBoundingClientRect();return q.right<=r.right+1&&b.scrollWidth<=b.clientWidth+1;});}");shop.locator('.msBack').click()
    # 명인록: 전투 기록은 무기별로 한 번만 보내고, 갈래·시즌마다 따로 부른다
    page.evaluate("()=>{G.fighter={k:'hero',s:'dang'};state='over';return submitScore({score:5000,lv:9,time:60,bosses:0}).then(()=>submitScore({score:4000,lv:9,time:60,bosses:0})).then(()=>{state='title';});}")
    puts=[a for f,a in calls if f=='dev_fight_put'];assert len(puts)==1 and puts[0]['p_weapon']=='dagger' and puts[0]['p_score']==5000 and page.evaluate("()=>localBest")>=5000,puts
    page.evaluate("()=>rkOpen()");M=page.locator('#rankM');page.wait_for_function("()=>document.querySelector('#rankM .rkList')");assert M.locator('.msTab').all_inner_texts()==['전투','레이드','대련'] and '<b>방</b>' in M.inner_text() and '내 순위 3위' in M.inner_text() and '나' in M.locator('.me').inner_text()
    M.get_by_role('tab',name='암기').click();M.get_by_role('tab',name='지난 시즌').click();M.get_by_text('지난 시즌 기록이 없습니다').wait_for();M.get_by_role('tab',name='이번 시즌').click();M.get_by_role('tab',name='레이드').click();assert M.locator('.rkTabs').nth(1).locator('button').all_inner_texts()==['청룡','주작','기린','백호','현무'];M.get_by_role('tab',name='백호').click();page.wait_for_function("()=>document.querySelector('#rankM .rkList')");M.get_by_role('tab',name='대련').click();M.get_by_role('tab',name='단체전').click();page.wait_for_function("()=>document.querySelector('#rankM .rkList')")
    asked={(a['p_kind'],a['p_sub'],a['p_back']) for f,a in calls if f=='dev_rank_board'};assert {('fight','dagger',1),('raid','tiger',0),('duel','team',0)}<=asked,asked
    M.locator('.msBack').click();assert page.locator('#lobby').is_visible() and not errors,errors;page.context.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start();browser=p.chromium.launch(executable_path=which("chromium"))
        for size in ((390,844),(844,390)):check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
