()=>{
 const t=window.__t,q=t.DISC.load().list[0],stats=JSON.stringify(t.jl(q));
 const host=document.createElement('div');
 t.lookUI(host,q,()=>{});
 const buttons=[...host.querySelectorAll('button.mwChip')];
 if(buttons.length!==10)throw Error('look options');
 for(const name of ['상투','망토'])buttons.find(b=>b.textContent===name).click();
 if(q.look.hairShape!=='bun'||q.look.robeShape!=='cape'||stats!==JSON.stringify(t.jl(q)))throw Error('look');
}
