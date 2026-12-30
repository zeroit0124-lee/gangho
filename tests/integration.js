() => {
 const t=window.__t,G=t.G;
 function check(ok,msg){if(!ok)throw Error(msg)}
 check(t.state==='play'&&G.wave===1,'start');
 const start=performance.now();
 for(let n=2;n<=100;n++){
   G.spawnLeft=0;t.startWave();
   check(G.wave===n&&G.waveT===(n<6?10:n<30?13:11),'schedule '+n);
 }
 const final=G.enemies.filter(e=>e.final);
 check(final.length===1&&G.bossN===10&&G.eliteN===10,'boss count');
 t.startWave();check(G.wave===100,'limit');
 t.kill(final[0]);t.update(.01,.01);
 check(t.state==='over'&&G.rew===1&&G.clear,'victory');
 const gold=t.store.get('gh-gold');
 t.showOver();check(t.store.get('gh-gold')===gold,'duplicate');
 const q=t.DISC.load().list.find(q=>q.lv===50);
 const old=[G.fighter,G.quit,t.P.hp], injury=[q.inj,q.injWhy];
 G.fighter={k:'head',q};
 for(const quit of [0,1]){
   G.quit=quit;t.P.hp=quit?1:0;
   const rows=t.runEnd();
   check(q.inj===injury[0]&&q.injWhy===injury[1]&&!JSON.stringify(rows).includes('부상'),'run injury '+quit);
 }
 [G.fighter,G.quit,t.P.hp]=old;
 return {wave:G.wave,boss:G.bossN,elite:G.eliteN,ms:Math.round(performance.now()-start)};
}
