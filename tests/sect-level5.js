()=>{
 const t=window.__t,S=t.SECT.load(),root=document.querySelector('#svBody');
 t.uiTest('main');
 for(const key in S.lv)S.lv[key]=['inn','dorm','train'].includes(key)?1:0;
 S.lv.main=5;S.name='검문';S.ups=[];
 t.store.set('gh-gold','9999999');
 root.querySelector('.mbTabs button').click();
 if(root.querySelector('.dangLine')||root.querySelectorAll('.mbTabs button').length!==2)throw Error('old hall');
 if(!root.querySelector('.bdHead').textContent.includes('10,057'))throw Error('main cost');
 const train=[...root.querySelectorAll('.mbRow')].find(el=>el.textContent.includes('연무장'));
 if(!train.textContent.includes('1,150'))throw Error('train cost');
 train.querySelector(".bdGo").click();
 if(Number(t.store.get("gh-gold"))!==9998849)throw Error("train debit");
 return true;
}
