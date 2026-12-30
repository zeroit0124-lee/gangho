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
 for(const ids of [['sj','sx','tsap'],['bd','cj','gt']]){
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   const sword=ids[0]==='sj';
   const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.lv=30;
   q.eq=newEq(sword?'sword':'dagger');q.eq.cs=[...ids,null,null];
   for(const id of ids)DISC.load().own[id]=1;
   ldBuild({k:'head',q});
   if(P.ld.art!==ids[0]||!mainArtSlot(q,q.eq).classList.contains('active'))throw Error('main art');
   Object.assign(P,{dx:1,dy:0,cd:99,inv:99,cnt:3});
   G.enemies=[];G.spawnLeft=0;G.waveT=30;buildGrid();
   if(sword)swingHwasan();else fireDang();
   if(P.ld.artHits)throw Error('miss');
   G.proj=[];
   const front=spawnEnemy('wolf'),rear=spawnEnemy('wolf');
   const place=()=>{for(const e of [front,rear])Object.assign(e,{x:P.x+(e===front?45:-45),y:P.y,hp:1e6,r:15});buildGrid();};
   for(let n=1;n<=3;n++){
     place();
     if(sword)swingHwasan();else fireDang();
     if(!sword)for(let j=0;j<5;j++)update(1/60,1/60);
     if(P.ld.artHits!==n%3)throw Error('count '+n);
     if(n===3){
       if(sword&&rear.hp>=1e6)throw Error('rear slash');
       if(!sword&&G.proj.filter(p=>!p.volley).length!==8)throw Error('eight darts');
       render();
     }
     ldRecalc();
   }
   if(!sword){
     for(let j=0;j<10;j++)update(1/60,1/60);
     if(rear.hp>=1e6||P.ld.artHits)throw Error('rear dart or recursion');
   }
   q.eq.cs[2]=null;ldBuild({k:'head',q});
   if(P.ld.art||mainArtSlot(q,q.eq).classList.contains('active'))throw Error('deactivate');
   results[ids[0]+'Combo']='PASS';
 }
 for(const [label,[name,...ids]] of [...Object.entries(SETS),["commonDart",SETS.iyc]]){
   const key=ids[0];
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   const d=CS_DEF[key],sword=label!=='commonDart'&&d.w==='sword';
   const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.lv=50;q.eq=newEq(sword?'sword':'dagger');
   const slots=d.role==='main'?ids:[q.eq.cs[0],...ids];
   q.eq.cs=slots.concat(Array(5-slots.length).fill(null));
   for(const id of slots)DISC.load().own[id]=1;
   ldBuild({k:'head',q});
   const L=P.ld,B=L.baseS;
   if(L.art!==key||!mainArtSlot(q,q.eq).textContent.includes(name))throw Error('activate '+key);
   Object.assign(P,{dx:1,dy:0,inv:99,cd:99});
   G.enemies=[];G.spawnLeft=0;G.waveT=30;G.proj=[];G.np=[];G.rings=[];
   const enemy=spawnEnemy('wolf');
   for(let n=1;n<=3;n++){
     Object.assign(enemy,{hp:1e7,x:P.x+42,y:P.y,r:15});buildGrid();
     if(B.id==='sj')swingHwasan();
     else if(B.id==='syg')sygHit(B);
     else if(B.id==='bd'||B.id==='yb')fireDang();
     else MAINF[B.id](B);
     if(!sword)for(let j=0;j<5;j++)update(1/60,1/60);
     if(L.artHits!==n%3)throw Error('count '+key+' '+n);
     const fx=G.rings.some(f=>f.fx===key)||G.np.some(p=>p.artKey===key);
     if(fx!==(n===3))throw Error('effect '+key+' '+n);
   }
   render();results[label+'Triple']='PASS';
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
