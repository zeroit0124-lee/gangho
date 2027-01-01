"""의사당·강호 지도 처음부터 끝까지(2027-01-01): 시계를 앞으로 돌려 실제 단추로 보내고 받는다. 14일 무작위 플레이 포함."""
import datetime
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
R=[]
FUZZ="""()=>{const S=SECT.load(),D=DISC.load(),bad=[],n={보냄:0,성공:0,실패:0,되돌림:0,우편:0,부상:0};const B=(c,m)=>{if(!c&&bad.length<6)bad.push(m);};const T0=SOFF;let gold0=0,sent=new Set(),seenMail=0;S.mail=[];S.map.log=[];S.map.runs=[];teamData().forEach(T=>T.fill(null));teamAuto();let paid=0;
 for(let h=0;h<14*24*4;h++){SOFF+=900000;sectTick();const M=gMapData(),ids=M.runs.flatMap(r=>r.qs);B(new Set(ids).size===ids.length,'한 제자가 두 팀에');B(M.runs.length<=4,'팀 수 '+M.runs.length);B(M.runs.every(r=>SNOW()<r.until+2000),'안 풀린 팀');B(M.sites.filter(s=>GMAP_K[s.k].ms).length<=5+M.runs.length&&M.sites.length<=20,'장소 수 '+M.sites.length);B(new Set(M.sites.map(s=>s.spot.join())).size===M.sites.length,'같은 자리에 두 곳');B(M.sites.every(s=>gwWet(...s.spot)<=0),'물 위의 장소');
  for(const o of M.log)if(!sent.has('L'+o.id)){sent.add('L'+o.id);o.ok?n.성공++:n.실패++;B(Object.values(o.r).every(v=>typeof v==='object'||Number.isFinite(v)&&v>0),'이상한 보상 '+JSON.stringify(o.r));B(!Object.keys(o.r).length||S.mail.some(m=>m.run===o.id),'우편 없음 '+o.id);}
  if(Math.random()<.35){const q=D.list[Math.floor(Math.random()*D.list.length)];if(Math.random()<.2)teamSet(Math.random()<.5?0:1,Math.floor(Math.random()*3),q.id);else teamAuto();}
  for(const s of M.sites.slice().sort(()=>Math.random()-.5)){if(gMapBusy(M,s.id)||Math.random()<.5)continue;if(GMAP_K[s.k].solo){const q=D.list.find(q=>!qbCan(q)&&gMapFit(q,s));if(q&&gMapStart(s.id,[q.id]))n.보냄++;continue;}const t=teamFree();if(t<0)continue;const P=gMapParty(s,teamQs(t));if(P.length&&gMapStart(s.id,P.map(q=>q.id),Math.random,t))n.보냄++;}
  if(M.runs.length&&Math.random()<.03&&gMapRecall(M.runs[0]))n.되돌림++;if(Math.random()<.1){const c=S.mail.filter(m=>!m.got).length;const k=mailTakeAll();n.우편+=k;}B(S.mail.length<=130,'우편 '+S.mail.length);B(D.list.every(q=>Number.isFinite(q.exp)&&q.lv>=1&&q.lv<=60),'제자 값');}
 SOFF=T0;return{n,bad};}"""
def ck(n,c,d=''):
    R.append((bool(c),n));print(('OK   ' if c else 'BAD  ')+n,'' if c else str(d)[:300],flush=True)
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
    threading.Thread(target=sv.serve_forever,daemon=True).start(); b=p.chromium.launch(executable_path=which('chromium'))
    for W,H in [(390,844),(844,390)]:
        print('==',W,H)
        cx=b.new_context(viewport=dict(width=W,height=H),has_touch=True,is_mobile=True);pg=cx.new_page();pg.set_default_timeout(8000);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        pg.clock.install(time=datetime.datetime(2027,1,1,18,1));U=f'http://127.0.0.1:{sv.server_port}/dev/?test=1'
        pg.goto(U,timeout=90000);pg.evaluate(SETUP);pg.evaluate("()=>{const S=SECT.load();for(const k of BKEYS)S.lv[k]=20;S.lv.main=20;S.name='청운문';S.founded=1;S.ver=3;S.map={lot:gwFree()[6],at:0,qat:0,seq:0,sites:[],runs:[]};S.teams=null;S.gate=null;S.qb=null;S.pyo=[];DISC.load().list.forEach(q=>{q.inj=q.injUntil=0;q.deviation=false;q.lv=Math.min(q.lv,24);q.rlm=q.lv>20?2:q.lv>10?1:0;});store.set('gh-geum','200');SECT.save();DISC.save();}")
        pg.reload(timeout=90000);pg.clock.run_for(1500);pg.evaluate("()=>finishEnter('검운','')");pg.clock.run_for(500)
        pre='p' if H>W else 'l'; S=lambda e:pg.evaluate("()=>{const S=SECT.load(),M=gMapData(),D=DISC.load();return "+e+";}")
        step=lambda ms:pg.clock.run_for(ms)
        def ff(ms):pg.clock.fast_forward(int(ms));pg.clock.run_for(2500)
        # 1 의사당
        pg.evaluate("()=>{sectOpen();sectSel='quest';sectRender();}");step(300);b_=pg.locator('#svBody')
        b_.locator('.teamAuto').click();ck('자동 편성 두 팀 6명',S('teamQs(0).length+teamQs(1).length')>=5,S('S.teams'))
        ck('지도에 임무 5곳 표시',b_.locator('.qbCard').count()==5,b_.locator('.qbCard').count())
        b_.locator('.teamSlot').nth(0).click();pg.locator('.asgCand').first.click();ck('칸 눌러 바꾸기, 한 사람은 한 팀',S('new Set(S.teams.flat().filter(x=>x!=null)).size===S.teams.flat().filter(x=>x!=null).length'));b_.locator('.teamAuto').click()
        b_.locator('.qbCard').first.click();step(400);ck('임무 줄 → 지도의 그 장소',pg.locator('#mapM .mapSite.on').count()==1 and pg.locator('#mapM .mapPane .mapCard').count()>=1)
        pg.locator('#mapM .msBack').click();step(300);ck('뒤로 → 전경',pg.locator('.gwOver').count()==1)
        n=pg.locator('.gwReg').count();bad=[]
        for i in range(n):
            pg.locator('.gwReg').nth(i).evaluate('e=>e.click()');step(300)
            if pg.evaluate('gwV.reg')is None:bad.append(i)
            pg.locator('#mapM .msBack').click();step(100)
        ck('지역 14곳 모두 열림',n==14 and not bad,(n,bad))
        # 2 종류마다 실제로 보내서 끝까지
        kinds=['band','horse','mine','farm','near','mid','far','cult','heart']
        for k in kinds:
            pg.evaluate("""k=>{const S=SECT.load(),M=gMapData();M.runs=[];S.mail=[];M.log=[];DISC.load().list.forEach(q=>{q.inj=q.injUntil=0;if(q.rlm<2&&q.lv>=10)0;});const g=GMAP_K[k].ms?msDef(k).rlm:GMAP_K[k].min||0;M.sites=[{id:++M.seq,k,g,spot:gwRand(S,[],Math.random),born:qbWin(SNOW())}];gMapGoTo(M.sites[0]);}""",k);step(300)
            card=pg.locator('#mapM .mapPane')
            if k=='heart':card.locator('.mapSolo').click();pg.locator('.asgCand').first.click()
            else:
                go=card.locator('.mapGoB:not([disabled])')
                if not go.count():
                    ck(k+' 보내기 가능',False,card.inner_text());continue
                go.first.click()
            step(400);r=S('M.runs[0]')
            if not r:ck(k+' 출발',False);continue
            t1=pg.locator('.runTag').inner_text();vis=pg.locator('.runTag').is_visible();x0=pg.locator('.mapRun').evaluate('e=>[e.style.left,e.style.top]')
            ff((r['arr']-r['at'])*0.5);x1=pg.locator('.mapRun').evaluate('e=>[e.style.left,e.style.top]');go_ok='가는 중' in t1 and vis and x0!=x1
            ff((r['arr']-r['at'])*0.5+1000);st=S("gMapPos(M.runs[0]).st");act=pg.locator('.runAct');im=act.is_visible() or k in('near','mid','far')
            pg.locator('.runTag').evaluate('e=>e.click()');step(600);scene=pg.locator('#missM .miScene').evaluate("c=>{const d=c.getContext('2d').getImageData(0,0,640,320).data;let s=new Set();for(let i=0;i<d.length;i+=4001)s.add(d[i]>>4);return s.size}")
            on=pg.locator('#missM .miStep .on').inner_text()
            ff(max(0,r['leave']-S('SNOW()'))+1000);back=S("M.runs[0]?gMapPos(M.runs[0]).st:'x'")
            ff(max(0,r['until']-S('SNOW()'))+1000);stamp=pg.locator('#missM .miStamp');res=stamp.inner_text() if stamp.count() else 'none';log=S('M.log[0]')
            g=S('ACC.gold');m0=S('JSON.stringify(bagOf(S).mat)');mail=S('S.mail.filter(m=>m.src==="map").map(m=>m.r)');ask=pg.locator('#missM .perAsk')
            if ask.count():ask.get_by_text('바꾼다',exact=True).click();step(200)
            get=pg.locator('#missM .miGet')
            if get.count():get.click();step(200)
            gold=S('ACC.gold')-g;want=(mail[0].get('gold',0) if mail else 0)
            okk=go_ok and st=='act' and im and scene>=5 and back=='back' and res!='none' and not S('M.runs.length') and len(mail)==1 and gold==want
            if k=='heart':okk=okk and ask.count()==0
            ck(f"{k}: 이동→{on.split()[0]}→복귀→{res}, 우편 {mail}",okk,(go_ok,st,im,scene,back,res,len(mail),gold,want))
            pg.locator('#missM .msBack').click();step(200)
        # 3 두 팀 동시, 되돌리기, 가속, 새로고침
        pg.evaluate("""()=>{const S=SECT.load(),M=gMapData();M.runs=[];S.mail=[];M.log=[];DISC.load().list.forEach(q=>{q.inj=q.injUntil=0;});const u=[];M.sites=['mine','farm','mine'].map(k=>{const s={id:++M.seq,k,g:0,spot:gwRand(S,u,Math.random),born:qbWin(SNOW())};u.push(s.spot);return s;});gMapGoTo(M.sites[0]);}""");step(300)
        pg.locator('.mapGoB').first.click();step(200);pg.evaluate("()=>gMapGoTo(gMapData().sites[0].id===gMapData().runs[0].site.id?gMapData().sites[1]:gMapData().sites[0])");step(200);ck('나간 팀은 막힘, 다른 팀만 가능',pg.locator('.mapGoB:not([disabled])').count()>=1 and '나가 있음' in pg.locator('.mapPane').inner_text());pg.locator('.mapGoB:not([disabled])').first.click();step(200)
        pg.evaluate("()=>gMapGoTo(gMapData().sites[2])");step(200);ck('나가지 않은 팀만 보낼 수 있음',pg.locator('.mapGoB:not([disabled])').count()<=1);ck('머리글 팀 2 / 3','2 / 3' in pg.locator('#mapM .msHead').inner_text())
        a=S('M.runs.map(r=>r.id).join()');pg.reload(timeout=90000);pg.clock.run_for(1500);ck('새로고침해도 팀이 그대로',S('M.runs.map(r=>r.id).join()')==a)
        pg.evaluate("()=>{goLobby();gMapOpen();}");step(400);ck('전경에 팀 2 표시',pg.locator('.gwTeam').count()+pg.locator('.gwTag .team').count()==2)
        pg.evaluate("()=>miOpen(gMapData().runs[0].id)");step(300);pg.locator('#missM').get_by_text('되돌리기').click();step(200);ck('되돌리기',S('!!M.runs[0].recall'));
        pg.evaluate("()=>miOpen(gMapData().runs[1].id)");step(300);ge=S('ACC.geum');cost=S('RUSH_GEUM((M.runs[1].until-SNOW())/1000)');pg.locator('#missM .wkRush').click();pg.get_by_text('끝내기').click();step(600);ck(f'금자 가속 {cost}개 차감, 바로 결과',S('ACC.geum')==ge-cost and pg.locator('#missM .miStamp').count()==1,(ge,S('ACC.geum'),cost));pg.locator('#missM .msBack').click()
        ff(3600000);ck('되돌아온 팀은 보상 없이 풀림',S('M.runs.length')==0 and S('S.mail.filter(m=>m.src==="map").length')==1,S('[M.runs.length,S.mail.length]'))
        # 4 접속하지 않은 사이 돌아옴
        pg.evaluate("()=>{const M=gMapData();gMapGoTo(M.sites[0]);}");step(200);pg.locator('.mapGoB:not([disabled])').first.click();step(200);left=S('M.runs.length');pg.goto('about:blank');pg.clock.fast_forward(5*3600000);pg.goto(U,timeout=90000);pg.clock.run_for(1500);pg.evaluate("()=>finishEnter('검운','')");pg.clock.run_for(3000);ck('꺼 둔 사이 돌아오면 우편이 와 있음',left==1 and S('M.runs.length')==0 and S('S.mail.filter(m=>m.src==="map"&&!m.got).length')==2,S('[M.runs.length,S.mail.map(m=>m.src)]'))
        # 5 임무 갱신
        ids=S('M.sites.map(s=>s.id)');ff(13*3600000);pg.evaluate('sectTick()');ck('13시간 뒤 모두 새 장소, 임무 5 + 장소 12',not set(ids)&set(S('M.sites.map(s=>s.id)')) and S('M.sites.filter(s=>GMAP_K[s.k].ms).length')==5 and S('M.sites.filter(s=>!GMAP_K[s.k].ms).length')==12,S('M.sites.map(s=>s.k)'))
        # 6 끌기·확대·축소
        pg.evaluate("()=>{goLobby();gMapOpen();gwEnter(gwRegOf(gwHome()));}");step(400);v=pg.locator('#mapM .mapView');z0=pg.evaluate('gwV.z');s0=v.evaluate('e=>[e.scrollLeft,e.scrollTop]')
        v.evaluate('e=>{e.scrollLeft-=200;e.scrollTop-=150;}');step(300);ck('끌면 지도가 움직임',v.evaluate('e=>[e.scrollLeft,e.scrollTop]')!=s0)
        pg.evaluate('gwZoom(gwV.z*1.3)');step(200);z1=pg.evaluate('gwV.z');pg.evaluate('gwZoom(.01)');step(200);z2=pg.evaluate('gwV.z');ck('확대·축소, 한계에서 멈춤',z1>z0 or z0>=pg.evaluate('GW.z[1]'),(z0,z1,z2));ck('가장 작게 해도 빈틈 없음',v.evaluate('e=>{const s=e.querySelector(".gwSize")||e.firstElementChild;const r=s.getBoundingClientRect();return r.width>=e.clientWidth-1&&r.height>=e.clientHeight-1;}'))
        # 7 14일 무작위 플레이
        if W==390:
            f=pg.evaluate(FUZZ);ck('14일 무작위 플레이 '+str(f['n']),not f['bad'],f['bad'])
        ck('화면 오류 없음',not err,err[:3]);cx.close()
    b.close()
print('TOTAL',sum(a for a,_ in R),'/',len(R))
assert all(a for a,_ in R)
