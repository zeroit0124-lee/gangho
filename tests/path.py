"""문파의 길(내공 1·무기 2·암기 기본)과 성향: 연구 제한, 보이는 무공, 모집, 다시 고르기, 성향 변화, 다른 유저 약탈 Lv20."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
RUN=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);};const S=SECT.load(),D=DISC.load();S.founded=SNOW();S.ver=3;S.lv.lib=10;S.lv.main=20;S.wpn=null;delete S.path;delete S.align;D.own={};D.list=[];ACC.scroll=999;store.set('gh-scroll','999');
 // 아직 고르지 않은 문파는 예전과 같다
 ok(Object.keys(SETS).every(k=>pathOpen(k)&&pathSeen(k))&&pathWeapons().length===WPN_K.length,'old');
 ok(!pathSet('fire',['sword'])&&!pathSet('fire',['sword','dagger'])&&!pathSet('fire',['sword','sword'])&&!pathSet('x',['sword','blade']),'bad');
 ok(pathSet('fire',['blade','spear'])&&S.wpn==='blade','set');
 ok(pathOpen('gp')&&pathOpen('yr')&&pathOpen('yb')&&!pathOpen('ny')&&!pathOpen('mh'),'weapon');ok(pathOpen('yhg')&&pathOpen('tn')&&!pathOpen('jcg')&&!pathOpen('tdg'),'inner');ok(pathOpen('iyc')&&pathOpen('gj')&&pathOpen('s_gp')&&!pathOpen('s_ny'),'common');
 ok(DISC.own('jy')&&DISC.own('dm')&&DISC.own('yk'),'start');
 const sc=ACC.scroll;ok(study('ny')===null&&ACC.scroll===sc&&study('gp'),'study');
 // 배운 것이나 쓰는 제자가 있는 무기는 보인다
 ok(!pathSeen('ny')&&!pathSeen('sj')&&!pathSeen('jcg'),'hidden');D.own.ny3=1;ok(pathSeen('ny')&&!pathSeen('yus')&&!pathOpen('ny'),'learned');D.own.jcg=1;ok(pathSeen('jcg'),'learned sim');
 {const q=rcNew(D,'gi');q.eq=newEq('sword');D.list.push(q);ok(pathSeen('sj')&&pathSeen('yus')&&!pathOpen('yus'),'user');D.list.pop();}
 // 모집: 고른 무기와 암기만, 체질과 재능도 어긋나지 않는다
 const n={};for(let i=0;i<1500;i++){const q=rollDisc(rcNew({list:[]},['gi','cheon','godk'][i%3]),true),w=eqWeapon(q.eq);n[w]=(n[w]|0)+1;ok(!talWeapon(q.tal)||talWeapon(q.tal)===w,'tal');ok(q.tal2.every(k=>!lifeWeapon(k)||lifeWeapon(k)===w),'life');}ok(Object.keys(n).sort().join()==='blade,dagger,spear','recruit '+Object.keys(n));
 // 처음 7일 안에 한 번만 다시 고른다
 ok(pathFree()&&pathSet('yin',['sword','spear'])&&!pathFree()&&!pathSet('yin',['sword','blade'])&&S.path.w[0]==='sword','again');S.path.n=0;S.path.at=SNOW()-8*864e5;ok(!pathFree(),'late');
 // 성향
 ok(alignNum()===0&&alignOf()==='mid','zero');const run=(k,o={})=>alignRun({ok:1,site:{k,name:o.name},...o});ok(run('band')===3&&run('horse')===3&&run('farm')===0&&alignRun({ok:0,site:{k:'band'}})===0,'lair');
 ok(run('loot',{loot:{},name:'소림사'})===-8&&run('loot',{loot:{},name:'남궁세가'})===-8&&run('loot',{loot:{},name:'마교'})===0&&run('loot',{loot:{},name:'아무개문'})===-4,'loot');
 S.align=29;alignAdd(3);ok(alignOf()==='good','good');S.align=-95;alignAdd(-30);ok(S.align===-100&&alignOf()==='evil','clamp');ok(sideOf('무당파')==='nine'&&sideOf('사천당가')==='clan'&&sideOf('태양궁')==='evil'&&sideOf('혈교')==='evil'&&sideOf('살문')==='evil'&&sideOf('녹림')==='rogue'&&alignLoot('장강수로채')===0&&sideOf('산동악가')==='clan'&&!sideOf('아무개'),'side');
 ok(GW_SECT.every(s=>sideOf(s[0]))&&Object.keys(SIDE_OF).every(k=>GW_SECT.some(s=>s[0]===k)),'names');
 // 다른 유저와는 서로 Lv20부터
 LNET.rows=[{key:'u1',user:'u1',name:'가',lv:22,lot:3},{key:'u2',user:'u2',name:'나',lv:15,lot:4}];ok(lootRows().some(r=>r.key==='u1')&&!lootRows().some(r=>r.key==='u2'),'lv20');S.lv.main=19;ok(!lootRows().some(r=>r.user)&&lootRows().length>0&&lootBlock({key:'u1',user:'u1',lv:20},[]).includes('Lv20'),'lv19');LNET.rows=[];
 S.align=41;SECT.save();DISC.save();return 1;}"""
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for w,h in ((393,760),(844,390)):
            page=b.new_context(viewport=dict(width=w,height=h)).new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000)
            assert page.evaluate(RUN);page.reload(timeout=90000);page.wait_for_timeout(500);assert page.evaluate("()=>[SECT.load().path.el,alignOf()].join()")=='yin,good'
            # 아직 고르지 않은 문파: 장문전에서 고른다
            page.evaluate("()=>{delete SECT.load().path;show('#start',false);sectOpen();sectSel='main';sectRender();}");card=page.locator('.pathCard');assert '정파' in card.inner_text();card.locator('.svBtn').click();a=page.locator('.pathAsk');a.get_by_text('이 길로 정하기').click();assert '무기' in a.locator('.fdErr').inner_text()
            [a.locator('.pathArr.next').click() for _ in range(3)];assert '수 내공' in a.locator('.pathNow').inner_text();assert a.locator('.pathWs img').count()==4 and a.evaluate("e=>[...e.querySelectorAll('.pathBox img')].every(i=>i.complete&&i.naturalWidth>0)");a.locator('[data-k="sword"]').click();a.locator('[data-k="blade"]').click();page.screenshot(path=f'/tmp/path{w}a.png');a.get_by_text('이 길로 정하기').click();assert a.count()==0 and '수 내공 · 검, 도·대부, 암기' in card.inner_text();page.screenshot(path=f'/tmp/path{w}b.png')
            page.evaluate("()=>{SECT.load().founded=0;show('#sectM',false);show('#lobby',true);fdOpen();}");page.wait_for_timeout(200);page.screenshot(path=f'/tmp/path{w}c.png')
            assert not errors,errors[:3]
        print('path PASS',flush=True);b.close()
