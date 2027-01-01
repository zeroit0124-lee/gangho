()=>{
 const t=window.__t,S=t.SECT.load();S.lv.lib=1;t.store.set('gh-scroll','100');
 const up=(k,r)=>{if(!t.mupStart(k))return null;t.mupOf().job.until=1;return t.mupClaim(()=>r);};
 const first=t.study('sj');
 if(!first||t.DISC.own(first)||t.study('sj')||t.study('edge'))throw Error('timer or slots');
 S.studies[0].until=1;t.finishStudies();
 if(!t.DISC.own(first))throw Error('research completion');
 const second=t.study('sj');
 if(!second||second===first)throw Error('repeat');
 const j=S.studies[0];t.store.set('gh-geum','0');
 if(t.studyRush(j))throw Error('free rush');
 t.store.set('gh-geum','1');
 if(!t.studyRush(j)||t.studyRush(j)||t.study('sj')||!up('sj',0)||t.studyLevel('sj')!==1)throw Error('rush');
 if(up('sj',.99)?.ok!==false||t.studyLevel('sj')!==1||+t.store.get('gh-scroll')!==75)throw Error('failed upgrade');
 if(!t.study('edge')||t.study('edge'))throw Error('secret S');
 S.studies[0].until=1;t.finishStudies();
 t.store.set('gh-scroll','0');
 if(t.mupStart('sj')||t.study('nj'))throw Error('insufficient');
 const d=t.DISC.load(),prior=d.study.sj;
 t.store.set('gh-scroll','500');
 for(const [i,cost] of [5,10,15,20,25,30,40,50,70,100].entries()){
   d.study.sj=i;
   const before=+t.store.get('gh-scroll');
   if(!up('sj',0)||t.studyLevel('sj')!==i+1||before-t.store.get('gh-scroll')!==cost)throw Error('upgrade '+i);
 }
 if(t.mupStart('sj'))throw Error('cap');
 d.study.sj=prior;t.DISC.save();
 const old=S.lv.lib;S.lv.lib=30;
 const before=+t.store.get('gh-scroll');
 d.own.nj3=1;S.book={dwg:60,moon:60};   // 문파 무공은 개별 조각
 for(const k of ['nj','dwg','moon']){
   if(!t.study(k,()=>0))throw Error('shared scroll '+k);
 }
 if(before-t.store.get('gh-scroll')!==15||S.book.dwg!==50||S.book.moon!==45)throw Error('grade cost');
 S.studies.forEach(j=>j.until=1);t.finishStudies();
 if(!t.MG.unl('moon')||!t.DISC.own('dwg'))throw Error('shared unlock');
 const next=t.study('dwg',()=>.99);
 if(next!=='dwg3')throw Error('new form research');
 S.studies[0].until=1;t.finishStudies();
 if(!t.DISC.own(next))throw Error('new form unlock');
 const pre=+t.store.get('gh-scroll');
 const overlap=t.study('ny');
 if(!overlap)throw Error('overlap setup');
 for(const id of t.SETS.ny.slice(1))d.own[id]=1;
 S.studies[0].until=1;t.finishStudies();t.finishStudies();
 if(+t.store.get('gh-scroll')!==pre)throw Error('duplicate refund');
 S.lv.lib=old;
 const panel=document.createElement("div");t.studyPanel(panel);
 const grades=Array.from(panel.querySelectorAll(".studyRow"),r=>t.MUG[r.dataset.skill].gr);
 if(grades.length!==139||grades.some((g,i)=>i&&g<grades[i-1]))throw Error("catalog order");
}
