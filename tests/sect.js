()=>{
 const t=window.__t,S=t.SECT.load(),root=document.querySelector('#svBody');
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const tabs=()=>[...root.querySelectorAll('.mbTabs button')];
 const expected={
  main:'문파 현황/직위',dorm:'',train:'배치/수련',cave:'배치/돌파/깨달음',lib:'배치/연구/강화',
  elix:'배치/치료/연단',arm:'배치/제작/강화 잠김',elder:'전수/벌모세수',
  quest:'배치/임무',pyo:'배치/임무',inn:'배치/초빙',bank:'배치/생산 현황',mine:'배치/생산 현황',herb:'배치/생산 현황'
 };
 for(const [key,labels] of Object.entries(expected)){
   t.uiTest(key);
   check(tabs().map(b=>b.textContent).join('/')===labels,key+' tabs');
   if(key==='dorm')check(!root.querySelector('.asgSlot'),'dorm');
   for(let i=0;i<tabs().length;i++){
     const b=tabs()[i];if(b.disabled)continue;
     const header=root.querySelector('.bdHead');
     b.click();
     if(b.dataset.view)check(header===root.querySelector('.bdHead'),key+' header reused');
     check(tabs()[i].getAttribute('aria-pressed')==='true',key+' selected');
     const content=root.querySelector('.bdBody');
     check(content.scrollWidth<=content.clientWidth+2,key+' overflow');
     if(key==='main'&&i===1)for(const role of ['장문인','무당 호법','당문 호법','장로'])check(content.textContent.includes(role),role);
     if(key==='lib')check(b.dataset.view==='staff'?root.querySelectorAll('[data-slot^="lib-lib-"]').length===3:!root.querySelector('.asgSlot,.asgAutoB'),'library assignment tab');
     if(b.dataset.view==='staff'){
       check(root.querySelectorAll('[data-slot^="dang-"]').length===1,key+' chief');
       check(root.querySelectorAll('[data-slot^="dep-"],[data-slot^="kyo-"]').length===1,key+' deputy');
     }
   }
   if(key==='main')tabs()[0].click();
 }
 t.uiTest('close');
}
