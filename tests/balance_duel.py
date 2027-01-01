"""대련 균형: 같은 등급의 무공끼리 겨룬 승률이 한쪽으로 쏠리지 않고, 짧은 무기일수록 공격이 빠르다."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
RUN=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);};await prepareBattle();const K=Object.keys(SETS);
 ok(K.every(k=>DUEL_BAL[k]?.length===2),'every set');ok(reachHaste('sj')>reachHaste('dm')&&reachHaste('dm')>reachHaste('yk')&&!reachHaste('yk')&&!reachHaste('bd')&&MUG.sj.d.includes('공격 속도')&&!MUG.yk.d.includes('공격 속도'),'haste');ok(swingCd('sj')<1&&swingCd('yk')===1,'cd');
 const st=k=>duelStat({id:1,n:'a',lv:50,rlm:4,apt:'gi',tal:null,tal2:[],personality:null,jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},pf:{},look:{},exp:0,qi:{years:1,at:0},eqp:{w:null,a:null,c:null},eq:{v:2,cs:[...SETS[k].slice(1),null,null],ex:'cps',si:'tn',mv:'csb',secrets:[]}},true),S=Object.fromEntries(K.map(k=>[k,st(k)]));
 const bad=[],all={};for(const team of [0,1])for(const G of [0,1,2]){const L=K.filter(k=>CS_DEF[k].gr===G),w=Object.fromEntries(L.map(k=>[k,[0,0]]));for(const a of L)for(const b of L)if(a!==b)for(let s=0;s<(team?8:20);s++){const m=u=>team?[null,u,u,null,u,u,null,null,u]:[u],r=duelRun(duelNew({at:m(S[a])},{at:m(S[b])},s*997+K.indexOf(a)*31+K.indexOf(b)*7)).win?1:0;w[a][0]+=r;w[a][1]++;w[b][0]+=1-r;w[b][1]++;}
  for(const k of L){const v=Math.round(w[k][0]/w[k][1]*100);all[k+(team?'t':'')]=v;if(v<25||v>75)bad.push(k+team+':'+v);}}
 ok(!bad.length,'winrate '+bad);return JSON.stringify(all);}"""
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'));page=b.new_page();page.add_init_script("window.requestAnimationFrame=()=>0")
        page.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);print(page.evaluate(RUN));print('balance_duel PASS',flush=True);b.close()
