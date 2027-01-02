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
 // 장착 목록: 고른 길의 무공만. 다른 무기·내공의 입문은 안 나오고, 직접 익힌 것과 교류로 얻은 문파 무공은 나온다
 {D.own={};D.list=[];delete S.path;S.book={};const ids=(q,i)=>slotCands(q,i).map(c=>c.id),mk=w=>{const q=rcNew(D,'gi');q.lv=40;q.eq=newEq(w);q.eqp={w:null,a:null,c:null};D.list.push(q);return q;};
  ok(pathSet('none',['sword','fist']),'p');const q=mk('sword'),a=ids(q,0);ok(a.length>0&&a.every(k=>['sword','fist','dagger'].includes(CS_DEF[k].w)),'only path '+a);ok(a.includes('sj')&&['sword','fist','dagger'].every(w=>a.includes(WPN[w].basic)),'basics');
  ok(ids(q,6).every(k=>k==='tn'||qiFamily(k)==='none')&&ids(q,6).includes('tn')&&ids(q,5).length===Object.keys(EX_DEF).length,'sim '+ids(q,6));
  const old=mk('blade');ok(ids(old,0).includes(old.eq.cs[0])&&!ids(q,0).includes(old.eq.cs[0]),'keeps equipped');D.list.pop();
  const gp=MAIN_OF.blade.find(k=>CS_DEF[k].gr===1&&!ART_SECT[k]);D.own[SETS[gp][1]]=1;D.own[SETS[gp][2]]=1;ok(ids(q,0).includes(gp),'learned');delete D.own[SETS[gp][1]];delete D.own[SETS[gp][2]];
  // 무기 바꾸기: 검을 뺀다. 교류로 얻은 검 무공(태극혜검)과 공통 초식은 남는다
  const lh=MAIN_OF.sword.find(k=>CS_DEF[k].gr===1&&!ART_SECT[k]),L=SETS[lh].slice(1),T=SETS.tjh.slice(1);for(const k of [...L,...T,'iyc','s_'+lh,'s_tjh'])if(MUG[k])D.own[k]=1;
  const A=mk('sword');A.eq.cs=[lh,L[1],'iyc',null,null];A.eq.secrets=['s_'+lh,null];A.pf={[lh]:500};A.eqp.w={t:'eq',u:91,p:'w',g:1,w:'sword',v:12,en:3};const B=mk('sword');B.eq.cs=['tjh',T[1],null,null,null];B.eq.secrets=['s_tjh',null];B.eqp.w={t:'eq',u:92,p:'w',g:1,w:'sword',v:12,en:0};const C=mk('fist');C.eq.si='tn';const c0=JSON.stringify(C.eq),bag=bagOf(S).it.length;
  ok(pathUse(lh)&&pathSet('none',['fist','spear'])&&S.path.drop.join()==='sword','drop');
  ok(eqWeapon(A.eq)==='fist'&&CS_DEF[A.eq.cs[0]].gr===0&&A.eq.cs[2]==='iyc'&&!A.eq.cs[1]&&!A.eq.secrets[0]&&A.pf[lh]===500,'A '+JSON.stringify(A.eq));ok(!A.eqp.w&&bagOf(S).it.length===bag+1&&bagOf(S).it.some(i=>i.w==='sword'&&i.en===3),'gear '+JSON.stringify([A.eqp.w,bag,bagOf(S).it,mailList().slice(-1)]));
  ok(B.eq.cs[0]==='tjh'&&B.eq.cs[1]===T[1]&&B.eq.secrets[0]==='s_tjh'&&B.eqp.w.u===92,'B');ok(JSON.stringify(C.eq)===c0,'C');
  const b=ids(C,0);ok(b.includes('tjh')&&!b.includes(lh)&&!b.includes('sj')&&b.some(k=>CS_DEF[k].w==='spear'),'after '+b);ok(!pathSeen(lh)&&!pathSeen('s_'+lh)&&pathSeen('tjh')&&!pathUse('s_'+lh)&&pathUse('s_tjh'),'library');
  ok(D.own[L[1]]===1,'kept data');D.own={};D.list=[];S.path={el:'yin',w:['sword','spear'],at:SNOW()-8*864e5,n:0};}
 // 성향
 ok(alignNum()===0&&alignOf()==='mid','zero');const run=(k,o={})=>alignRun({ok:1,site:{k,name:o.name},...o});ok(run('band')===3&&run('horse')===3&&run('farm')===0&&alignRun({ok:0,site:{k:'band'}})===0,'lair');
 ok(run('loot',{loot:{},name:'소림사'})===-8&&run('loot',{loot:{},name:'남궁세가'})===-8&&run('loot',{loot:{},name:'마교'})===0&&run('loot',{loot:{},name:'아무개문'})===-4,'loot');
 S.align=29;alignAdd(3);ok(alignOf()==='good','good');S.align=-95;alignAdd(-30);ok(S.align===-100&&alignOf()==='evil','clamp');ok(sideOf('무당파')==='nine'&&sideOf('사천당가')==='clan'&&sideOf('태양궁')==='evil'&&sideOf('혈교')==='evil'&&sideOf('살문')==='evil'&&sideOf('녹림')==='rogue'&&alignLoot('장강수로채')===0&&sideOf('산동악가')==='clan'&&!sideOf('아무개'),'side');
 ok(GW_SECT.every(s=>sideOf(s[0]))&&Object.keys(SIDE_OF).every(k=>GW_SECT.some(s=>s[0]===k)),'names');
 // 다른 유저와는 서로 Lv20부터
 LNET.rows=[{key:'u1',user:'u1',name:'가',lv:22,lot:3},{key:'u2',user:'u2',name:'나',lv:15,lot:4}];ok(lootRows().some(r=>r.key==='u1')&&lootRows().some(r=>r.key==='u2')&&!!lootBlock(lootRows().find(r=>r.key==='u2'),[D.list[0]]),'lv20');S.lv.main=19;ok(lootBlock({key:'u1',user:'u1',lv:20},[]).includes('Lv20'),'lv19');LNET.rows=[];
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
