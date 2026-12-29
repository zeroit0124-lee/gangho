()=>{
 const t=window.__t;
 t.mailSend({src:'gift',title:'test',r:{scroll:1}});
 const m=t.mailList().at(-1);m.exp=0;t.mailSweep();
 if(!t.mailList().includes(m)||t.mailTake(m.id)!==1||t.mailTake(m.id)!==0)throw Error('mail');
 Object.assign(t.G,{grade:5,elites:4,bosses:1,clear:true});
 const k=t.qiItem(3,'none'),n=t.bagCount(k);
 if(t.mapDrops(()=>0)!==5||!t.mapOpen('H',()=>0)||t.mapOpen('H')||t.bagCount(k)!==n+1)throw Error('treasure');
}
