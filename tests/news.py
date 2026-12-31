"""로비: 공지·출석 달력, 임무 [완료] 단추로 보상 받기, 행낭은 소지품만."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

SETUP=r"""()=>{const t=__t,D=t.DISC.load(),S=t.SECT.load();S.ver=3;S.founded=1;S.b.train=1;S.lv.train=1;S.lv.main=10;S.lv.inn=1;D.list.length=0;for(let i=0;i<6;i++){const q=t.rcNew(D,'gi');q.lv=12+i;q.rlm=t.rlmOf(q);D.list.push(q);}t.DISC.save();t.SECT.save();}"""
RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},gold=()=>+store.get('gh-gold')||0;let S=SECT.load();msReady=true;msTick();let M=S.ms;
  // 이미 이룬 것은 처음 한 통으로, 출석은 우편 한 통
  ok(mailList().filter(m=>m.src==='att').length===1&&mailList().filter(m=>m.src==='story').length===1&&msCount()===0,'init');
  // 채워도 바로 끝나지 않고, 누르면 그 자리에서 받는다
  const n0=mailList().length;msHit('rc');ok(msReadyIds('d').join()==='rc'&&!M.d.done.rc&&mailList().length===n0,'ready');let g=gold();ok(msClaim('d',['rc','fight']).n===1&&gold()===g+800&&M.d.done.rc===1&&msClaim('d',['rc']).n===0&&gold()===g+800&&mailList().length===n0,'claim once');
  msHit('fight',2);for(const x of msVisible('d'))if(x.k!=='rc'&&x.k!=='fight')msHit(x.k,x.need);ok(msReadyIds('d').includes('all'),'all ready');g=store.get('gh-geum')|0;ok(msClaim('d',msReadyIds('d')).n===msVisible('d').length&&(store.get('gh-geum')|0)===g+2&&M.d.done.all===1&&!msReadyIds('d').length,'claim all');
  // 스토리: 이룬 뒤 조건이 풀려도 남고, 다음 할 일은 다음 단계로 간다
  delete M.st.g4;const t0=nextTodo();DISC.setHead(DISC.load().list[0].id);msTick();ok(M.rdy.g4&&!M.st.g4&&msStoryIds().includes('g4'),'latched');DISC.setHead(null);msTick();ok(msStoryIds().includes('g4')&&(!nextTodo()||nextTodo().id!=='g4'),'kept');g=gold();ok(msClaim('st',['g4']).n===1&&gold()===g+3500&&M.st.g4===1&&!msStoryIds().includes('g4'),'story');
  // 하루가 지나면 안 받은 보상은 우편으로 한 번만
  M.d.done={};M.d.n={fight:2};M.day='2000-01-01';const a=mailList().length;msTick();ok(mailList().slice(a).filter(m=>m.src==='daily').map(m=>m.title).join()==='일일 임무 · 전투 2판'&&!Object.keys(M.d.n).length,'left over '+mailList().slice(a).map(m=>m.title));const c=mailList().length;msTick();ok(mailList().length===c,'once');
  M.w.done={};M.w.n={att:5};M.wk='2000-01-03';msTick();ok(mailList().some(m=>m.src==='weekly'&&m.title.includes('출석 5일')),'weekly left');
  // 행낭에 자리가 없으면 우편
  M.d.done={};M.d.n={fight:2};const B=bagOf(),cap=B.cap;MS_DEF.d[0].r={hy:1};B.cap=0;const e=mailList().length,r=msClaim('d',['fight']);ok(r.n===1&&r.mail===1&&mailList().length===e+1,'full bag');B.cap=cap;MS_DEF.d[0].r={gold:1000};
  M.d.done={};M.d.n={fight:2};M.w.n={fight:15};bagAdd({t:'cs',k:'hoebok',x:0,n:3});bagAdd({t:'cs',k:'sansam',x:0,n:1});bagAdd({t:'eq',u:9001,p:'w',g:0,w:'sword',v:7,en:0});SECT.save();lobbyInfo();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(9000);errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate("()=>{show('#start',false);show('#lobby',true);}");page.evaluate(RULES);pre='p' if size[1]>size[0] else 'l'
    # 달력: 공지를 보면 새 소식이 사라지고, 출석 보상은 여기서 받는다
    cal=page.locator(f'#{pre}zCal');assert int(cal.locator('.lbDot').inner_text())==page.evaluate("()=>NOTICE.length+1");cal.click();news=page.locator('#newsM');assert news.locator('.newsRow').count()==page.evaluate("()=>NOTICE.length") and page.evaluate("()=>noticeNew()")==0
    news.get_by_role('tab',name='출석').click();assert news.locator('.msDay').count()==7;g=page.evaluate("()=>[ACC.gold,mailUnread()]");news.locator('.newsGet').click();assert news.locator('.newsGet').is_enabled()==page.evaluate("()=>!!attMail()") and page.evaluate("()=>mailUnread()")==g[1]-1
    while news.locator('.newsGet').is_enabled():news.locator('.newsGet').click()
    news.locator('.msBack').click();assert not cal.locator('.lbDot').is_visible()
    # 임무: 출석 탭이 없고 [완료]로 받는다
    page.locator(f'#{pre}zMs').click();ms=page.locator('#msM');assert ms.get_by_role('tab').all_inner_texts()==['일일','주간','스토리'];b=ms.locator('.msGet').first;assert b.inner_text()=='완료';g=page.evaluate("()=>ACC.gold");b.click();assert page.evaluate("()=>ACC.gold")==g+1000 and '받음' in ms.locator('.msRow.done').first.inner_text()
    ms.get_by_role('tab',name='주간').click();ms.get_by_text('모두 받기').click();assert page.evaluate("()=>ACC.gold")==g+11000 and ms.get_by_text('모두 받기').is_disabled()
    assert page.evaluate("()=>{const r=document.querySelector('#msM .msWrap').getBoundingClientRect();return [...document.querySelectorAll('#msM button')].every(b=>b.getBoundingClientRect().right<=r.right+1);}");ms.locator('.msBack').click()
    # 행낭: 장비 칸 없이 소지품만. 제자가 필요한 일은 문원으로
    page.locator(f'#{pre}zBag').click();bag=page.locator('#bagM');assert bag.locator('.eqpRow').count()==0 and not page.locator('#mwM').is_visible() and bag.locator('.bagCell:not(.empty)').count()>=3 and '철광석' in bag.inner_text()
    assert page.evaluate("()=>eqLow().length")==1;bag.locator('.bagCell.g0').click();bag.get_by_text('분해 ·').click();bag.get_by_text('확인',exact=True).click();assert page.evaluate("()=>!eqLow().length") and bag.is_visible()
    bag.get_by_label('백년삼왕').first.click();bag.get_by_text('먹일 제자 고르기').click();assert page.locator('#mwM .eqpRow').is_visible() and not bag.is_visible()
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start();browser=p.chromium.launch(executable_path=which("chromium"))
        for size in ((390,844),(844,390)):check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
