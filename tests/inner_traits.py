"""심법 속성 특징과 강기. Run with python3 -B tests/inner_traits.py"""
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

from u00 import Handler

CASE = r"""async()=>{
 await startGame();state='test';
 const near=(a,b,m)=>{if(Math.abs(a-b)>1e-6)throw Error(m+' '+a+' != '+b);};
 const ok=(v,m)=>{if(!v)throw Error(m);};
 DISC.load().own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));
 const make=(si,{aura=null,tal=null,ex=null,s=false,cs='sj'}={})=>{
   const q={id:99,n:'시험',lv:45,rlm:4,apt:'beom',tal,jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},pf:s?{[si]:99}:{},
     eq:{cs:[cs,null,null,null,null],ex,si,mv:'csb',aura,secrets:[]}};
   newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);state='test';G.spawnLeft=0;G.waveT=99;return P;
 };
 const val=(...a)=>{const p=make(...a);return{out:p.ld.cs[0].out,cd:p.cdK,spd:p.spdM,take:p.dmgTake,regen:p.regen,yin:p.yin,dot:p.dotK,ult:p.ultPow};};
 const base=val(null);
 near(val('jy').out-base.out,.1,'fire');near(val('jy',{aura:'aura'}).out-base.out,.13,'fire aura');
 near(val('jy',{tal:'honwon'}).out-base.out,.15,'honwon');
 near(val('jy',{s:true}).out-base.out,.1*1.5*1.2*1.25,'S rank starts at Lv2');
 near(val('gg').cd,base.cd/1.06,'metal attack speed');ok(val('gg').spd>base.spd,'metal move speed');
 near(val('ht').take,base.take*.92,'earth');near(val('hw').take,base.take*.88,'advanced earth');
 near(val('cm').regen,.003,'wood');near(val('cm',{tal:'hyeolma'}).regen,.006,'wood constitution');
 near(val('sg').out-base.out,.04,'yang');near(val('sg').take,base.take*.98,'yang guard');
 near(val('sy').yin,.06,'yin');near(val('sy').dot,1.2,'yin duration');
 near(val('hb').ult,.1,'water');near(val('tc').ult,.15,'advanced water');
 near(val('hb',{ex:'cps'}).take,base.take*(1-.08*1.1),'water outer art');
 near(val('tg').out-base.out,.2,'neutral top');near(val('tdg').out-base.out,.1,'neutral advanced');near(val('tn').out-base.out,.05,'neutral base');
 // 다시 계산해도 누적되지 않는다.
 for(const si of Object.keys(SIM_DEF)){make(si,{aura:'aura'});const f=()=>[P.cdK,P.spdM,P.dmgTake,P.regen,P.yin,P.dotK,P.ultPow,P.ld.cs[0].out].join();const a=f();ldRecalc();ldRecalc();ok(a===f(),'drift '+si);}
 // 음: 첫 타격 뒤 3초 동안 6% 더 받고, 출혈 시간이 1.2배다.
 make('sy');COMBAT_CFG.crit=0;const e=spawnEnemy('boss');e.hp=1e9;const hit=()=>{const h=e.hp;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return h-e.hp;};
 const first=hit(),second=hit();near(second/first,1.06,'yin damage');near(e.blT,BLEED_T*1.2,'bleed');
 e.yinT=0;near(hit(),first,'yin expires');
 // 중독 지속
 make('sy',{cs:'bd'});P.poison=1;P.dx=1;P.dy=0;const w=spawnEnemy('boss');w.hp=1e9;w.x=60;w.y=0;P.cd=0;for(let i=0;i<30&&!(w.pT>0);i++)update(1/60);ok(w.pT>3,'poison duration '+w.pT);
 // 수: 둔화 해소 뒤 15초 대기
 make('hb');P.slowLeft=1;update(.01);ok(P.slowLeft===0&&P.cleanseT===CLEANSE_T,'cleanse');P.slowLeft=1;update(.01);ok(P.slowLeft>0,'cleanse cooldown');
 // 목: 실제 회복
 make('cm');state='play';P.hp=P.maxHp/2;P.inv=99;const hp=P.hp;for(let i=0;i<100;i++)update(.01);near(P.hp-hp,P.maxHp*.003,'regen');state='test';
 // 기본 호법은 영향 없음
 newGame('t');G.fighter={k:'hero',s:'hwasan'};hpInit(G.fighter);ldBuild(G.fighter);ok(!P.yin&&P.dotK===1&&!P.ultPow&&!P.cleanse,'hero');
 // 모든 속성 심법에 화면 설명이 있다.
 for(const [id,sim] of Object.entries(SIM_DEF))if(sim.el!=='none')ok(simTraitText(sim)&&MUG[id].d.includes(simTraitText(sim)),'text '+id);
 ok(!TAL_OFF.includes('hyeolma'),'wood constitution recruit');
}"""

if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    handler = partial(Handler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or
                   r.request.url.startswith(("data:", "blob:")) else r.abort())
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.goto(f"http://127.0.0.1:{server.server_port}/dev/?test=1")
        page.evaluate(CASE)
        assert not errors, errors[:4]
        browser.close()
        server.shutdown()
    print("inner traits PASS")
