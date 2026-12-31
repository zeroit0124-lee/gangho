()=>{
 const t=window.__t,S=t.SECT.load(),root=document.querySelector('#svBody');
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const tabs=()=>[...root.querySelectorAll('.mbTabs button')];
 const expected={
  main:'문파 현황/배치/직위',dorm:'',train:'수련/돌파/폐관',lib:'연구/강화',
  elix:'치료/연단',arm:'제작/강화 잠김',elder:'전수/벌모세수',quest:'',inn:'',bank:'',mine:'',herb:''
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
     if(key==='main'&&i===2)for(const role of ['장문인','무당 호법','당문 호법','장로'])check(content.textContent.includes(role),role);
     if(key==='main'&&i===1)check(root.querySelectorAll('.chiefGrid>*').length===9,'chief board');
     else check(!root.querySelector('[data-slot^="dang-"]'),key+' chief only in main hall');
     if(key==='lib')check(root.querySelectorAll('[data-slot^="lib-lib-"]').length===(i===0?3:0),'researchers');
   }
   check(root.querySelectorAll('[data-slot^="wk-"]').length===(['bank','mine','herb'].includes(key)?1:0),key+' worker');
   if(key==='main')tabs()[0].click();
 }
 t.uiTest('close');
}
