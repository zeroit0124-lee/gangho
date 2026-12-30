"""Local isolated combat probes. Run from the repository root."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dev')) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page()
    page.add_init_script("window.requestAnimationFrame=()=>0")
    def route(r):
        if '127.0.0.1' not in r.request.url:
            return r.abort()
        if '/js/99_test.js' in r.request.url:
            body=Path('dev/js/99_test.js').read_text()+"""
window.audit=async()=>{
 await startGame();
 let hits=[];
 const original=damage;
 damage=(e,...args)=>{
   const hp=e.hp;
   original(e,...args);
   if(e.hp<hp)hits.push(args[7]?.id||'-');
 };
 const baseP=structuredClone(P),baseG=structuredClone(G);
 const results={};
 for(const [id,d] of Object.entries({...CS_DEF,ultH:{w:'sword',role:'ult'},ultD:{w:'dagger',role:'ult'}})){
   P=structuredClone(baseP); Object.assign(G,structuredClone(baseG));
   const L=P.ld;
   L.w=d.w;
   P.sect=d.w==='sword'?'hwasan':'dang';
   L.cs=[mkSlot('cs',0,d.role==='main'?id:d.w==='sword'?'sj':'bd',0)];
   if(d.role!=='main'&&d.role!=='ult')L.cs.push(mkSlot('cs',1,id,0));
   for(const s of L.cs)s.lv=1;
   ldRecalc();
   if(id==='iyc')P.dblB=1;
   const independent=d.role==='atk'||d.role==='ult';
   const snapshot=()=>[P.cdK,P.plife,P.natureArea,L.baseS.out].join(',');
   const initial=snapshot();ldRecalc();
   if(snapshot()!==initial)throw Error('stack drift '+id);
   G.spawnLeft=0;G.waveT=30;G.enemies=[];
   const enemy=spawnEnemy('wolf');
   Object.assign(enemy,{hp:1e7,r:18});
   Object.assign(P,{cd:independent?99:0,atkT:0,dx:1,dy:0,inv:99});
   const second=['gt','yb'].includes(id)?spawnEnemy('wolf'):null;
   if(second)Object.assign(second,{hp:1e7,r:18});
   if(d.role==='ult'){L.ultLock=0;G.ult=100;ultimate();}
   hits=[];
   let motion=false,poison=false;
   for(let j=0;j<620;j++){
     enemy.x=P.x+50;enemy.y=P.y;
     if(second){second.x=P.x+105;second.y=P.y+(id==='yb'?60:0);}
     update(1/60,1/60);
     if([0,5,12,30,100,240,420].includes(j))render();
     motion ||= P.atkT>0;
     poison ||= enemy.pT>0;
   }
   const ok=second?second.hp<1e7:id==='md'?poison&&hits.includes('dot'):hits.includes(d.role==='ult'?'ultw':id);
   if(!ok||independent&&motion||d.role==='main'&&(id!=='syg')!==motion)throw Error(id+' '+hits.join(',')+' motion '+motion);
   results[id]=[...new Set(hits)].join(',')+' '+(motion?'atk':'-')+(poison?' poison':'');
 }
 return results;
};
"""
            return r.fulfill(body=body,content_type='application/javascript')
        return r.continue_()
    page.route('**/*',route)
    page.goto(f'http://127.0.0.1:{server.server_port}/?test=1')
    print(page.evaluate('audit()'))
    b.close()
    server.shutdown()
