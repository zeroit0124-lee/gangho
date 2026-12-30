"""Run against the isolated preview. Timings in ms, including first battle readiness."""
from playwright.sync_api import sync_playwright
from shutil import which
from sys import argv
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'))
    for n in range(3):
        page=browser.new_page(viewport={'width':390,'height':844})
        page.add_init_script("performance.setResourceTimingBufferSize(2000)")
        page.goto(argv[1],timeout=90000)
        print(page.evaluate("""async()=>{
          const t=window.__t,frame=()=>new Promise(requestAnimationFrame);
          await t.passetsP;
          const ready=performance.now(),res=performance.getEntriesByType('resource');
          t.uiTest('lib');
          const tabs=[];
          for(let i=0;i<10;i++){
            await frame();
            const start=performance.now();
            document.querySelectorAll('#svBody .buildingTabs button')[i%2].click();
            await frame();tabs.push(performance.now()-start);
          }
          t.uiTest('close');
          const click=performance.now();
          await t.startGame();
          const play=performance.now(),first=await frame();
          let end=first,count=0;
          while(end-first<3000){
            if(t.state!=='play')throw Error(t.state);
            end=await frame();count++;
          }
          return {ready:Math.round(ready),requests:res.length,bytes:res.reduce((s,r)=>s+r.transferSize,0),
            tabMedian:Math.round(tabs.sort((a,b)=>a-b)[4]),battleWait:Math.round(play-click),
            play:Math.round(play),fps:+(count*1000/(end-first)).toFixed(1)};
        }"""),flush=True)
        page.close()
    browser.close()
