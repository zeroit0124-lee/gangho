"""팀이 나가 있는 동안 강호 지도: 산지·교류·약탈·토벌, 가까운 지역과 먼 지역, 가는 길·머무름·오는 길 모두에서 전경과 지역 지도가 열린다."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RUN=r"""([name,kind,st])=>{const S=SECT.load(),D=DISC.load(),now=SNOW(),I=D.list.map(q=>q.id),r=lootRows().find(r=>r.name===name),t={go:[-1e5,9e5,2e6,3e6],stay:[-9e5,-1e5,2e6,3e6],back:[-3e6,-2e6,-1e5,9e5]}[st];
  const site=kind==='site'?{g:0,k:'farm',id:15,occ:1,born:qbWin(now),spot:[126.68,136.18]}:{g:0,k:kind==='trade'?'trade':'band',id:'T'+r.key,name,spot:r.spot};
  S.map={at:qbWin(now),qat:qbWin(now),lot:217,seq:18,log:[],sites:[{g:0,k:'farm',id:15,occ:1,born:qbWin(now),spot:[126.68,136.18]}],runs:[{at:now+t[0],arr:now+t[1],leave:now+t[2],until:now+t[3],id:18,ok:1,qs:I.slice(3,6),up:[1.5,2.2],rew:1,fail:0,team:0,site,...(kind==='trade'?{trade:{n:3,art:'tjh'}}:kind==='site'?{}:{loot:{gain:{gold:10},quell:kind==='quell'?1:0,sh:now}})}]};SECT.save();
  if(document.querySelector('#mapM')){show('#mapM',false);gwV.reg=null;}gMapOpen();const over=document.querySelectorAll('#mapM .gwReg').length,team=document.querySelectorAll('#mapM .gwTeam,#mapM .gwTag .team').length;gMapRender();gMapTick?.();
  gMapFind(S.map.runs[0]);const at=gwV.reg;gwEnter(gwRegOf(gwHome()));const lines=document.querySelectorAll('#mapM .mapRun').length;miOpen(18);miClose();return{over,team,at:at!=null,lines};}"""
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for w,h in [(393,760),(844,390)]:
            g=b.new_context(bypass_csp=True,viewport=dict(width=w,height=h)).new_page();g.set_default_timeout(9000);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);g.evaluate(SETUP)
            g.evaluate("()=>{show('#start',false);show('#lobby',true);const S=SECT.load();for(const k of BKEYS)S.lv[k]=30;S.founded=1;SECT.save();}")
            far=g.evaluate("()=>{gMapData().lot=217;const H=gwRegOf(217),L=lootRows().filter(r=>sideOf(r.name));return[L.find(r=>gwRegOf(r.lot)===H)?.name,L.find(r=>gwRegOf(r.lot)!==H).name,'무당파'].filter(Boolean);}");assert len(far)>=2
            for n in far:
                for k in ('trade','loot','quell','site'):
                    for st in ('go','stay','back'):
                        r=g.evaluate(RUN,[n,k,st]);g.wait_for_timeout(60);assert r['over']>5 and r['team']==1 and r['at'] and r['lines']==1,(n,k,st,r)
            g.evaluate(RUN,['무당파','trade','go']);g.evaluate("()=>{show('#mapM',false);gMapOpen();}");g.wait_for_timeout(300);g.screenshot(path=f'/tmp/w/ui/trip_{w}.png')
            assert not er,er[:2];print('map_trip',w,len(far),'PASS');g.context.close()
        b.close()
