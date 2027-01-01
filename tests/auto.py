"""자동 배치(2027-01-01): 어느 자동 배치를 눌러도 이미 배치된 제자는 빠지거나 옮겨지지 않는다. 장원 자동 배치."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

FUZZ=r"""()=>{const S=SECT.load(),D=DISC.load(),bad={};let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const snap=()=>{const o={};const H=(k,v)=>{if(v!=null)o[k]=v;};H('head',D.pos.head);for(const s of ['hwasan','dang'])H('guard-'+s,(D.pos.guard||{})[s]);(S.elder||[]).forEach((v,i)=>H('elder'+i,v));for(const b in S.dang)H('dang-'+b,S.dang[b]);for(const b in S.wk)S.wk[b].forEach((v,i)=>H('wk-'+b+i,v));S.trn.forEach((v,i)=>H('trn'+i,v));gateData(S).def.forEach((v,i)=>H('gate'+i,v));teamData(S).forEach((T,t)=>T.forEach((v,i)=>H('team'+t+i,v)));return o;};
 const all=()=>[...ELD_ORDER.filter(i=>i<eldN(S)).map(i=>({t:'elder',b:'elder',i})),...DANG_B.filter(b=>S.lv[b]).map(b=>({t:'dang',b}))],trn=()=>[0,1,2,3,4,5].filter(i=>i<slotsOf('train','trn',S.lv.train)).map(i=>({t:'trn',b:'train',i})),wk=()=>openWorks().flatMap(b=>[0,1,2].filter(i=>i<slotsOf(b,'wk',workLv(b))).map(i=>({t:'wk',b,i})));
 const A={staff:()=>asgAuto(all()),train:()=>asgAuto(trn()),gate:gateAuto,team:teamAuto,cave:()=>{for(const q of caveRank())if(caveAutoCan(q))caveStart(q.id,8);},estate:wkAuto};
 for(const k of BKEYS)S.lv[k]=30;S.lv.gate=30;D.list.forEach((q,i)=>{q.inj=q.injUntil=0;q.deviation=false;q.lv=35;q.rlm=3;});
 for(let n=0;n<150;n++){S.elder=[null,null,null];S.dang={};S.wk={bank:[],herb:[],mine:[]};S.trn=S.trn.map(()=>null);D.list.forEach(q=>q.post=null);S.gate=null;S.teams=null;S.cave2=[];S.map={lot:gwFree()[6],at:qbWin(SNOW()),qat:qbWin(SNOW()),seq:1,sites:[],runs:[]};
  const pick=()=>D.list[Math.floor(rnd()*D.list.length)].id;for(const a of [...all(),...trn(),...wk()])if(rnd()<.45)asgSet(a,pick());for(let i=0;i<3;i++){if(rnd()<.6)gateSet(i,pick());for(let t=0;t<2;t++)if(rnd()<.5)teamSet(t,i,pick());}
  for(const k of Object.keys(A).sort(()=>rnd()-.5)){const b=snap(),cant=id=>{const q=tsFind(id);return!q||teamCant(q);};A[k]();const a=snap();for(const s in b)if(a[s]!==b[s])bad[k+' → '+s.replace(/[0-9]/g,'')]=(bad[k+' → '+s.replace(/[0-9]/g,'')]|0)+1;
   if(k==='estate')for(const s in a)if(s.startsWith('wk')&&!b[s]&&teamData(S).flat().includes(a[s]))bad['estate took team member']=1;}}
 return bad;}"""

def check(browser,url,size):
    page=browser.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000)
    bad=page.evaluate(FUZZ);assert not bad,bad
    # 장원 화면의 단추: 빈 칸을 채우고, 의사당 팀에 든 제자는 남긴다. 다시 눌러도 그대로다
    page.evaluate("""()=>{const S=SECT.load(),D=DISC.load();S.elder=[null,null,null];S.dang={};S.wk={bank:[],herb:[],mine:[]};S.trn=S.trn.map(()=>null);S.gate=null;S.cave2=[];S.teams=null;S.map.runs=[];D.list.forEach(q=>q.post=null);S.teams=[[D.list[0].id,null,null],[null,null,null]];SECT.save();show('#start',false);show('#lobby',true);sectOpen();sectSel='bank';sectRender();}""")
    b=page.locator('#svBody');b.locator('.asgAutoB').click();w=page.evaluate("()=>JSON.stringify(SECT.load().wk)");n=page.evaluate("()=>Object.values(SECT.load().wk).flat().filter(x=>x!=null).length")
    assert n>=3 and page.evaluate("()=>!Object.values(SECT.load().wk).flat().includes(DISC.load().list[0].id)"),w
    assert b.evaluate('e=>e.scrollWidth<=e.clientWidth+2');page.screenshot(path=f'/tmp/auto{size[0]}.png')
    b.locator('.asgAutoB').click();assert page.evaluate("()=>JSON.stringify(SECT.load().wk)")==w
    # 팀 비우기
    page.evaluate("()=>{sectSel='quest';sectRender();}");b.locator('.teamClear').first.click();assert page.evaluate('()=>teamQs(0).length')==0;page.evaluate("()=>{teamAuto();sectRender();}");page.screenshot(path=f'/tmp/autoq{size[0]}.png')
    assert not errors,errors[:3];print(size,'PASS',flush=True);page.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(390,844),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
