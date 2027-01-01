"""레벨별 무공 난이도 자동 측정. python3 -B tests/balance_levels.py [저장소 경로] [반복 수] [레벨:무공(:1=3초식 제외),...] [등급,...]
예: python3 -B tests/balance_levels.py . 3 10:syg,20:syg,30:syg 1,3,5
적이 나오는 속도는 실제 시간, 전투는 GAME_SPEED 로 실제와 같게 돌린다. 장비 강화는 레벨에 맞춰 넣는다(레벨:무공:0 이면 강화 없음). 등급 11·12·13 은 정예 북해 1·2·3단계, 21~ 남만, 31~ 혈곡, 41~ 독지, 51~ 천산(51파 = 50파 통과).
화면을 그리지 않는 봇이며 사람 실력이 아니라 비교용이다."""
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
 const [lvs,art,cut]=kind.split(':'),lv=+lvs,plain=cut==='0',en={20:3,25:2,30:4,35:5,40:6,45:6,50:7}[lv]|0,D=DISC.load(),S=SECT.load(),T={10:[0,5,0,6,1,null],15:[1,10,1,7,2,0],20:[1,12,2,7,3,0],25:[2,18,3,8,5,1],30:[2,22,4,9,8,1],35:[3,25,5,10,12,1],40:[3,28,6,12,20,1],45:[4,30,8,14,99,1],50:[4,30,10,18,99,plain?1:2]}[lv],[rlm,bl,st,v,pfv,g]=T,max=lv===50;
 D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));for(const k of BKEYS)S.lv[k]=unlockLv(k)<=bl?bl:0;S.lv.main=bl;S.wpn=CS_DEF[art].w;D.study=Object.fromEntries(libGroups().map(k=>[k,st]));
 const S3=SETS[art],all=[art,S3[2],cut==='1'?null:S3[3],'iyc',art==='mh'?'yus':'mh'].map(x=>x),n0=lv<10?1:lv<20?2:lv<30?3:lv<40?4:5,ids=all.slice(0,n0),pf={};for(const id of [...ids.filter(Boolean),'jy','ycg','csb'])pf[id]=id===art?pfv*1.5:pfv;while(ids.length<5)ids.push(null);
 const eq=g==null?{w:null,a:null,c:null}:{w:{t:'eq',p:'w',g,v:g===2?21:g?14:7,en:plain?0:en,w:CS_DEF[art].w},a:{t:'eq',p:'a',g,v:g===2?17:g?11:6,en:plain?0:en},c:null};
 const q={id:1,n:'측정',lv,rlm,apt:max?'cheon':'gi',personality:'의협심',tal:null,tal2:max?['sword3','swift']:lv>=35?['sword2']:['sword1'],inherited:null,
   jl:{gn:v,ch:v,sb:v,ng:v,os:v,ss:v},gk:{},pf,look:{robe:DYEK.robe[0],hair:'blk'},exp:0,pt:0,post:null,qi:{years:rlm>=4?40:rlm*10,at:SNOW(),lock:'fire',bonus:false},eqp:eq,
   eq:legacyMirror({v:2,ult:null,bj:null,cs:ids,ex:'ycg',si:'jy',mv:'csb',aura:rlm>=3?'aura':null,secrets:rlm>=4?['edge','swiftStep']:[]})};
 if(CS_DEF[art].w==='dagger')q.tal2=q.tal2.map(k=>k.replace('sword','dagger'));
 D.list=[q];D.pos={head:1,elder:[]};
 if(bl>=20){for(let i=2;i<5;i++)D.list.push({...structuredClone(q),id:i});S.elder=[2,bl>=20?3:null,bl>=30?4:null];}
 newGame('t');G.fighter=false?{k:'hero',s:'hwasan'}:{k:'head',q};if(false){D.list=[];D.pos={head:null,elder:[]};D.study={};for(const k of BKEYS)S.lv[k]=1;}sect=CS_DEF[art].w==='dagger'?'dang':'hwasan';if(true)discApply(q);hpInit(G.fighter);ldBuild(G.fighter);if(grade>10){const id=['north','south','blood','toxic','thunder'][(grade/10|0)-1];await efLoad(id);store.set('gh-eg',String(grade%10));efData().open=1;efData().st[id]=3;buildWorld(id);efStart(id);}else{buildWorld('plain');G.grade=grade;}state='play';startWave();
 const out=P.ld.cs[0].out,hp=P.maxHp;let n=0,flee=0;const dt=1/30;
 for(;n<90000&&state!=='over'&&state!=='dying'&&!G.clear;n++){
   if(state==='lvup'){choose(0);continue;}
   // 생명력이 넉넉하면 사거리 끝에서 싸우고, 낮으면 물러난다.
   if(P.hp<P.maxHp*.4)flee=1;else if(P.hp>P.maxHp*.7)flee=0;
   let ax=0,ay=0,near=null,nd=1e9;for(const e of G.enemies){if(e.dead)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);if(d<250){const w=1/(d*d+400);ax+=dx*w;ay+=dy*w;}const pri=d-(ET[e.t].boss?400:0);if(pri<nd){nd=pri;near=[dx,dy,d,e.r];}}
   for(const h of G.hazards)if(!h.hit&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+30){ax+=(P.x-h.x)*.05;ay+=(P.y-h.y)*.05;}
   const a=n*dt*.35,l=Math.hypot(ax,ay)||1;let mx=ax/l+Math.cos(a)*.7-P.x/2560,my=ay/l+Math.sin(a)*.7-P.y/2560;
   if(!flee&&near){const [dx,dy,d,r]=near,want=62+r,k=(want-d)/40;mx=dx/d*k-dy/d*.8;my=dy/d*k+dx/d*.8;}
   keys.KeyD=mx>.25;keys.KeyA=mx<-.25;keys.KeyS=my>.25;keys.KeyW=my<-.25;
   if(flee)dash();if(G.ult>=100)ultimate();
   G.parts.length=G.texts.length=G.sfx.length=G.rings.length=0;update(dt,dt/GAME_SPEED);
 }
 return{cs:P.ld.cs.filter(Boolean).map(c=>c.id).join(),wave:G.clear?waveMax()+1:G.wave,time:Math.round(G.t),kills:G.kills,out:+out.toFixed(3),hp};
}"""


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1])
    runs = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        for kind in sys.argv[3].split(","):
            for grade in map(int,sys.argv[4].split(",")):
                rows = []
                for seed in range(runs):
                    page = browser.new_page(viewport=dict(width=390, height=844))
                    page.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or
                               r.request.url.startswith(("data:", "blob:")) else r.abort())
                    page.add_init_script("window.requestAnimationFrame=()=>0")
                    page.goto(f"http://127.0.0.1:{server.server_port}/dev/?test=1")
                    rows.append(page.evaluate(RUN, [kind, grade, seed]))
                    page.close()
                waves = sorted(r["wave"] for r in rows)
                low=waves[len(waves)//2]<45
                print(json.dumps(dict(kind=kind, grade=grade, median=waves[len(waves) // 2], waves=waves, time=[r['time'] for r in rows], kills=[r['kills'] for r in rows],
                                      out=rows[0]["out"], hp=rows[0]["hp"], cs=rows[0]["cs"])), flush=True)
                
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
