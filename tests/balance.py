"""소요검 기준 자동 플레이 측정. python3 -B tests/balance.py [저장소 경로] [반복 수]
화면을 그리지 않고 update만 돌린다. 봇은 가까운 적 무리를 피하고 경공·필살기를 쓴다. 사람 실력이 아니라 변경 전후 비교용이다."""
import json
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

from u00 import Handler

RUN = r"""async([kind,grade,seed])=>{
 let s=seed*7919+17;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
 await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};
 const D=DISC.load(),S=SECT.load(),max=kind==='max';D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));
 for(const k of BKEYS)S.lv[k]=max?30:15;S.wpn='sword';D.study=Object.fromEntries(libGroups().map(k=>[k,max?10:3]));
 const v=max?18:8,pf={},ids=['syg','syg2','syg3','iyc','mh'];
 for(const id of [...ids,'jy','ycg','csb'])pf[id]=max?99:id==='syg'?8:4;
 const q={id:1,n:'측정',lv:max?50:35,rlm:max?4:3,apt:max?'cheon':'gi',personality:max?'호전적':'의협심',tal:max?'geomche':null,tal2:max?['sword3','swift']:['sword1'],inherited:max?'calm':null,
   jl:{gn:v,ch:v,sb:v,ng:v,os:v,ss:v},gk:{},pf,look:{robe:DYEK.robe[0],hair:'blk'},exp:0,pt:0,post:null,qi:{years:40,at:SNOW(),lock:'fire',bonus:false},
   eqp:{w:{t:'eq',p:'w',g:max?3:1,en:0,w:'sword'},a:{t:'eq',p:'a',g:max?3:1,en:0},c:null},
   eq:legacyMirror({v:2,ult:null,bj:null,cs:ids,ex:'ycg',si:'jy',mv:'csb',aura:max?'aura':null,secrets:max?['edge','swiftStep']:[]})};
 D.list=[q];D.pos={head:1,elder:[]};
 if(max){for(let i=2;i<5;i++)D.list.push({...structuredClone(q),id:i});S.elder=[2,3,4];}
 newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);buildWorld('plain');G.grade=grade;state='play';startWave();
 const out=P.ld.cs[0].out,hp=P.maxHp;let n=0,flee=0;const dt=1/30;
 for(;n<60000&&state!=='over'&&state!=='dying'&&!G.clear;n++){
   if(state==='lvup'){choose(0);continue;}
   // 생명력이 넉넉하면 사거리 끝에서 싸우고, 낮으면 물러난다.
   if(P.hp<P.maxHp*.4)flee=1;else if(P.hp>P.maxHp*.7)flee=0;
   let ax=0,ay=0,near=null,nd=1e9;for(const e of G.enemies){if(e.dead)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);if(d<250){const w=1/(d*d+400);ax+=dx*w;ay+=dy*w;}const pri=d-(ET[e.t].boss?400:0);if(pri<nd){nd=pri;near=[dx,dy,d,e.r];}}
   for(const h of G.hazards)if(!h.hit&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+30){ax+=(P.x-h.x)*.05;ay+=(P.y-h.y)*.05;}
   const a=n*dt*.35,l=Math.hypot(ax,ay)||1;let mx=ax/l+Math.cos(a)*.7-P.x/2560,my=ay/l+Math.sin(a)*.7-P.y/2560;
   if(!flee&&near){const [dx,dy,d,r]=near,want=62+r,k=(want-d)/40;mx=dx/d*k-dy/d*.8;my=dy/d*k+dx/d*.8;}
   keys.KeyD=mx>.25;keys.KeyA=mx<-.25;keys.KeyS=my>.25;keys.KeyW=my<-.25;
   if(flee)dash();if(G.ult>=100)ultimate();
   G.parts.length=G.texts.length=G.sfx.length=G.rings.length=0;update(dt,dt);
 }
 return{wave:G.clear?101:G.wave,time:Math.round(G.t),kills:G.kills,out:+out.toFixed(3),hp};
}"""


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1])
    runs = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        for kind in ("avg", "max"):
            for grade in (1, 2, 3, 5):
                rows = []
                for seed in range(runs):
                    page = browser.new_page()
                    page.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or
                               r.request.url.startswith(("data:", "blob:")) else r.abort())
                    page.add_init_script("window.requestAnimationFrame=()=>0")
                    page.goto(f"http://127.0.0.1:{server.server_port}/dev/?test=1")
                    rows.append(page.evaluate(RUN, [kind, grade, seed]))
                    page.close()
                waves = sorted(r["wave"] for r in rows)
                print(json.dumps(dict(kind=kind, grade=grade, median=waves[len(waves) // 2], waves=waves, time=[r['time'] for r in rows], kills=[r['kills'] for r in rows],
                                      out=rows[0]["out"], hp=rows[0]["hp"])), flush=True)
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
