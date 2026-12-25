const $=s=>document.querySelector(s);
const stage=$('#stage'),cv=$('#cv'),ctx=cv.getContext('2d');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=800,H=600,DPR=1,ZOOM=1,VW=800,VH=600;
let ROT=false;const COARSE=matchMedia('(pointer:coarse)');
function orient(){const st=document.getElementById('start'),pt=COARSE.matches&&innerHeight>innerWidth,onS=!!(st&&st.classList.contains('on'));document.documentElement.classList.toggle('portrait',pt);document.documentElement.classList.toggle('onstart',onS);}
addEventListener('resize',orient);addEventListener('orientationchange',()=>setTimeout(orient,120));orient();
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=stage.clientWidth||800;H=stage.clientHeight||600;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=false;}
const stageRO=new ResizeObserver(resize);stageRO.observe(stage);resize();

