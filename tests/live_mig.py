"""본섭 준비: 지금 운영 중인 옛 화면(저장소 루트 index.html)에서 만든 저장이 새 버전으로 넘어오는지, 새 버전을 쓴 뒤 옛 화면으로 되돌려도 열리는지.
서버 호출은 모두 여기서 가로챈다. 실제 운영 서버에는 아무것도 보내지 않는다."""
import json,sys
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import threading
from shutil import which
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(ROOT/'tools'))
import tempfile,build_live
NEW=Path(tempfile.mkdtemp())/'live';build_live.build(NEW)   # 테스트 도구를 뺀 본섭 묶음
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def translate_path(self,p):return str(NEW/(p.split('?')[0][6:] or 'index.html')) if p.startswith('/live/') else super().translate_path(p)
ThreadingHTTPServer.request_queue_size=128
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}'
OLD=r"""(o)=>{const S=SECT.load(),D=DISC.load();Object.assign(S.b,o.b);S.cash=1234;if(o.up)S.up={k:o.up,until:Date.now()+36e5};D.list.length=0;
 o.q.forEach((x,i)=>D.list.push({id:1000+i,n:x.n,lv:x.lv,exp:5,eq:x.eq,post:x.post||null,mis:x.mis?{id:'escort',at:Date.now()-9e6,until:Date.now()-1e6,rate:.9}:null,st:x.st||{hp:0,ng:0,wu:0},pt:x.pt||0,look:{robe:DYEK.robe[i%7],hair:DYEK.hair[i%4]}}));
 D.cur=0;for(const k of o.own||[])D.own[k]=1;D.use=o.use||0;SECT.save();DISC.save();for(const [k,v] of Object.entries(o.s))localStorage.setItem(k,String(v));localStorage.setItem('gh-name','옛유저');localStorage.setItem('gh-nick','옛별호');localStorage.setItem('gh-acct','옛유저');localStorage.setItem('gh-pin','0000');localStorage.setItem('gh-agree','1');}"""
E1=dict(main='sj',ext=['ny'],sim='tn');E2=dict(main='bd',ext=['cj','md'],sim='hw');E3=dict(main='sj',ext=['mh','nj','iyc'],sim='tc')
CASES={
 '갓 시작':dict(b={},q=[dict(n='대제자',lv=1,eq=dict(main='sj',ext=[],sim='tn'))],s={'gh-gold':300,'gh-geum':0,'gh-scroll':2,'gh-best':1200,'gh-aexp':50}),
 '중간':dict(b=dict(main=2,lib=1,train=2,inn=1,dorm=2,bank=1,quest=1),up='lib',q=[dict(n='청풍',lv=14,eq=E1,st=dict(hp=2,ng=1,wu=3)),dict(n='운학',lv=9,eq=E2,post='train'),dict(n='백리',lv=22,eq=E3,post='quest',mis=1),dict(n='소연',lv=3,eq=E1)],own=['ny','cj','md','mh'],s={'gh-gold':45000,'gh-geum':37,'gh-scroll':61,'gh-best':88000,'gh-aexp':5200}),
 '끝까지':dict(b=dict(main=3,lib=3,train=3,inn=3,dorm=3,bank=3,quest=3,cave=3),use=1,q=[dict(n=f'제자{i}',lv=50-i*4,eq=[E1,E2,E3][i%3],st=dict(hp=3,ng=5,wu=10),pt=4,post='cave' if i==3 else None) for i in range(7)],own=['ny','cj','md','mh','nj','iyc','gt','yb','ygs','hw','tc','hy'],s={'gh-gold':9876543,'gh-geum':812,'gh-scroll':431,'gh-best':512345,'gh-aexp':99000})}
READ="()=>{const S=SECT.load(),D=DISC.load();return{dev:GH_DEV,gold:ACC.gold,geum:ACC.geum,scroll:ACC.scroll,best:+store.get('gh-best'),aexp:+store.get('gh-aexp'),lv:S.lv,cap:SECT.cap(),list:D.list.map(q=>({n:q.n,lv:q.lv,cs:q.eq.cs,si:q.eq.si,rlm:rlmOf(q),st:q.st,pt:q.pt,jl:jl(q),post:q.post,look:q.look})),own:Object.keys(D.own).filter(k=>D.own[k]),name:S.name,founded:S.founded,err:window.__mig3Err||0,sb:SB_ON}}"
def page_(br,calls):
    c=br.new_context(viewport=dict(width=393,height=760),service_workers='block');pg=c.new_page();pg.set_default_timeout(20000);err=[];pg.on('pageerror',lambda e:err.append(str(e)+' '+'|'.join((e.stack or '').split(chr(10))[1:4])))
    def rt(r):
        u=r.request.url
        if u.startswith(U):return r.continue_()
        if 'supabase' in u:
            fn=u.split('/rpc/')[-1] if '/rpc/' in u else u.split('/rest/v1/')[-1].split('?')[0];body=r.request.post_data;calls.append((fn,json.loads(body) if body else None))
            
            if fn=='gh2_duel_delete':return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'status':DEL[0]}))
            if fn=='gh_claim' and GIFT[0]:return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'status':'ok','gift':GIFT[0]}))
            if fn=='gh2_save':return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(SAVE[0]))
            if fn.startswith('gh2_'):out=json.dumps({'status':'ok','rows':[],'rank':101,'total':101,'prizes':[],'wk':'2026-12-28','beast':'dragon'});return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=out)
            out={'gh_now':'1798840000000','gh_submit':'{"status":"ok","id":1}','gh_claim':'{}'}.get(fn,'[]' if fn.startswith('lb') else '{"status":"ok"}');
            if fn=='gh_now':
                import time;out=str(int(time.time()*1000))
            return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body=out)
        return r.abort()
    pg.route('**/*',rt);return pg,err
SAVE=['ok'];DEL=['bad'];GIFT=[None]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'));bad=[]
    for name,o in CASES.items():
        calls=[];pg,err=page_(br,calls);pg.goto(U+'/index.html',timeout=90000);pg.wait_for_timeout(600);pg.evaluate(OLD,o);raw=pg.evaluate("()=>[localStorage.getItem('gh-sect2'),localStorage.getItem('gh-mg2')]");olderr=len(err);old=len(calls)
        pg.goto(U+'/live/?duelnet=1',timeout=90000);pg.wait_for_function("()=>typeof DISC==='object'&&typeof jl==='function'&&!!DISC.load().list");pg.wait_for_timeout(600);r=pg.evaluate(READ)
        ck=lambda c,m:None if c else bad.append(name+' · '+str(m))
        ck(not r['dev'] and r['sb'] and not r['err'],'mode '+str([r['dev'],r['sb'],r['err']]))
        for k,g in [('gold','gh-gold'),('geum','gh-geum'),('scroll','gh-scroll'),('best','gh-best'),('aexp','gh-aexp')]:ck(r[k]==o['s'][g],f'{k} {o["s"][g]} -> {r[k]}')
        ck([(q['n'],q['lv']) for q in r['list']]==[(q['n'],q['lv']) for q in o['q']],'제자 '+str([(q['n'],q['lv']) for q in r['list']]))
        ck(r['cap']>=len(o['q']),'정원 '+str(r['cap']));ck(all(q['cs'][0]==x['eq']['main'] for q,x in zip(r['list'],o['q'])),'주초식')
        ck(all(k in r['own'] or k in ('hw','tc','tn') and k in r['own'] for k in o.get('own',[])),'무공 '+str([k for k in o.get('own',[]) if k not in r['own']]))
        print(name,'| 건물',r['lv'],'| 정원',r['cap'],'| 세움',bool(r['founded']));[print('   ',q['n'],q['lv'],q['cs'],q['si'],'경지',q['rlm'],q['st'],q['pt'],q['post']) for q in r['list'][:4]]
        # 모든 화면을 열어 본다
        pg.evaluate("()=>{show('#start',false);show('#lobby',true);try{finishEnter('옛유저');}catch(e){}}");pg.wait_for_timeout(300)
        for s in ["sectOpen()","mwOpen('st')","mwOpen('list')","mwOpen('dex')","gMapOpen()","duelOpen()","raidOpen()","cmOpen()","shopOpen('silver')","bagOpen&&bagOpen()","msOpen('d')","mailOpen()","newsOpen()","rkOpen()","setOpen()","huntOpen()"]:
            e=pg.evaluate("s=>{try{eval(s);return ''}catch(e){return s+' '+e}}",s)
            if e:ck('not defined' in e,e)
            pg.wait_for_timeout(120);pg.evaluate("()=>document.querySelectorAll('.screen.modal.on').forEach(e=>e.classList.remove('on'))")
        # 선물 우편의 제자 카드: 받으면 객잔 후보로, 등급·체질은 그대로 재능은 무작위. 이상한 값은 걸러진다
        GIFT[0]={'msg':'선물','cards':[{'apt':'godk','tal':'geomche'},{'apt':'godk','tal':'geomche'},{'apt':'zz','tal':'<b>'}]};R=pg.evaluate("""async()=>{store.set('gh-acct',ACC.id);const D=DISC.load();D.offers=[];ghClaim();await new Promise(r=>setTimeout(r,500));const m=mailList().at(-1),t=rwChips(m.r).textContent,k=mailKeep(m)&&!mailBlocked(m);mailTake(m.id);const o=DISC.load().offers;return{t,k,got:!!m.got,n:o.length,a:o.map(q=>[q.apt,q.tal,eqWeapon(q.eq),q.tal2.length>0&&new Set(q.tal2).size===q.tal2.length,Object.values(q.jl).every(v=>v>0),!!q.personality]),cap:SECT.cap(),len:DISC.load().list.length,ver:snapSave()['gh-ver']};}""");GIFT[0]=None
        ck(R['k'] and R['got'] and R['n']==3 and R['a'][:2]==[['godk','geomche','sword',True,True,True]]*2 and R['a'][2][:2]==['gi',None] and R['t'].count('선천검체')==2 and R['ver']=='285','카드 '+str(R))
        R=pg.evaluate("()=>{const D=DISC.load(),l=D.list.length,S=SECT.load(),c=S.capMin;const [a,b]=D.offers;S.lv.inn=1;S.capMin=l;const full=D.list.length>=SECT.cap()?rcDecide(a.id,true):false;S.capMin=l+9;const ok=rcDecide(a.id,true),q=D.list.at(-1);const r=[full,D.offers.length,ok,q.id===a.id&&q.tal==='geomche'&&!!q.qi];D.list.pop();D.offers=[];S.capMin=c;DISC.save();SECT.save();return r;}");ck(R==[False,2,True,True],'카드 영입 '+str(R))
        # 저장: 새 함수로 보내고, 거절되면 알린다. 서버에 못 올린 새 기록은 옛 저장으로 덮이지 않고, 서버가 더 새것이면 받는다
        R=pg.evaluate("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=[];const o=devToast;devToast=window.devToast=(a,b)=>{T.push(b);o(a,b);};store.set('gh-acct',ACC.id);store.set('gh-gold','777');const t=+store.get('gh-sat');ghSyncNow();await W(300);return[t>1e12,T.length,+snapSave()['gh-sat']>=t];}""");ck(R==[True,0,True],'저장 '+str(R));c=[x for x in calls if x[0]=='gh2_save'];ck(c and c[-1][1]['p_save']['gh-gold']=='777' and not any(x[0]=='gh_save' for x in calls[old:]),'새 저장 함수')
        SAVE[0]='badsave';R=pg.evaluate("async()=>{const T=[],o=devToast;devToast=window.devToast=(a,b)=>{T.push(b);};ghSyncNow();await new Promise(r=>setTimeout(r,300));devToast=window.devToast=o;return T;}");ck(len(R)==1 and '저장되지 않았습니다' in R[0],'거절 안내 '+str(R));SAVE[0]='ok'
        R=pg.evaluate("()=>{const a=JSON.parse(JSON.stringify(snapSave())),t=+store.get('gh-sat'),back=x=>{store.set('gh-gold','777');store.set('gh-sat',String(t));return x;};const old={...a,'gh-gold':'1','gh-sat':String(t-1000)};adoptSave(ACC.id,old);const keep=store.get('gh-gold');back();adoptSave(ACC.id,{...a,'gh-gold':'5','gh-sat':String(t+9e6)});const take=store.get('gh-gold');adoptSave(ACC.id,a);return[keep,take];}");ck(R==['777','5'],'새 기록 보호 '+str(R))
        n=len(calls);pg.evaluate("async()=>{await startGame();}");pg.wait_for_function("()=>state==='play'");pg.evaluate("()=>{G.t=62;G.kills=30;P.ignP=0;P.hp=1;P.inv=0;hurt(1e9);}");pg.wait_for_function("()=>state==='over'");pg.wait_for_timeout(500)
        sub=[c for c in calls[n:] if c[0]=='gh2_fight_put'];ck(sub and sub[0][1]['p_name']=='옛유저' and sub[0][1]['p_key']=='0000','점수 전송');ck(not any(c[0]=='gh_submit' or c[0].startswith(('lb_','dev_')) for c in calls[old:]),'옛 서버 기능을 부름 '+str({c[0] for c in calls[old:]}));print('    서버 호출:',sorted({c[0] for c in calls[old:]}));ck(pg.evaluate("()=>!window.devSettings&&!window.devTool&&!window.__t&&!document.querySelector('#devBadge')&&xgain(1)===1&&DROP_X===1&&rcGodk(1)<1&&!document.title.includes('테스트')"),'테스트 도구가 남음')
        pg.evaluate("()=>{ghSyncNow();}");pg.wait_for_timeout(300);sv=[c for c in calls if c[0]=='gh2_save'];print('    서버 저장 크기:',len(json.dumps(sv[-1][1])) if sv else '없음')
        ck(not err[olderr:],'오류 '+str(err[olderr:][:3]));err.clear()
        # 되돌리기: 새 버전을 쓴 뒤 옛 화면
        pg.goto(U+'/index.html',timeout=90000);pg.wait_for_timeout(700);b=pg.evaluate("()=>[DISC.load().list.map(q=>q.n+q.lv).join(),localStorage.getItem('gh-gold'),JSON.stringify(SECT.load().b)]");pg.evaluate("()=>{document.querySelectorAll('.screen.on').forEach(e=>e.classList.remove('on'));document.querySelector('#lobby').classList.add('on');for(const b of document.querySelectorAll('#lobby button'))try{b.click();}catch(_){}}");pg.wait_for_timeout(600)
        print('    되돌림:',b,'오류',err[:2]);ck(not err,'되돌림 오류 '+str(err[:2]));
        # 계정 삭제(본섭): 비밀번호 네 자리. 틀리면 그대로, 맞으면 이 기기의 본섭 저장만 비우고 새로 시작한다. 지운 뒤에는 저장을 보내지 않는다
        pg.goto(U+'/live/?duelnet=1',timeout=90000);pg.wait_for_function("()=>typeof DISC==='object'&&typeof accDelete==='function'");pg.evaluate("()=>{localStorage.setItem('ghdev-keep','1');ACC.id='옛유저';show('#start',false);show('#lobby',true);setOpen();}");m=pg.locator('#setM');DEL[0]='bad'
        ck('테스트' not in m.inner_text(),'설정에 테스트 도구');m.get_by_text('계정 삭제',exact=True).click();m.get_by_text('계속',exact=True).click();inp=m.locator('.accDelIn');go=m.get_by_text('영구 삭제');inp.fill('12');ck(go.is_disabled(),'두 자리');inp.fill('9999');go.click();pg.wait_for_timeout(400);ck('맞지 않습니다' in m.inner_text() and pg.evaluate("()=>!!localStorage.getItem('gh-sect2')"),'틀린 비밀번호')
        DEL[0]='ok';inp.fill('0000');k=len(calls)
        with pg.expect_navigation():go.click()
        pg.wait_for_function("()=>typeof accDelete==='function'");pg.wait_for_timeout(3000);d=[c for c in calls[k:] if c[0]=='gh2_duel_delete'];ck(len(d)==1 and d[0][1]=={'p_name':'옛유저','p_key':'0000'} and not any(c[0]=='gh2_save' for c in calls[k:]),'삭제 호출 '+str([c[0] for c in calls[k:]]));ck(pg.evaluate("()=>[localStorage.getItem('ghdev-keep'),localStorage.getItem('gh-acct'),!!SECT.load().founded,document.querySelector('#lobby').classList.contains('on')]")==['1',None,False,False],'삭제 뒤 '+str(pg.evaluate("()=>Object.keys(localStorage)")));ck(not err,'삭제 오류 '+str(err[:2]))
        pg.context.close()
    br.close()
print('\n'.join(bad) or '문제 없음');sys.exit(bool(bad))
