
const byId=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const keyframes=[[0,768,512,1],[.19,285,696,1.40],[.29,285,696,1.40],[.46,755,760,1.43],[.58,755,760,1.43],[.75,1282,708,1.37],[.87,1282,708,1.37],[1,768,512,1]];
function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function ramp(p,a,b){return ease((p-a)/(b-a))}
const artwork=document.querySelector('.art svg');
const mobileTour=matchMedia('(max-width:760px), (max-width:1024px) and (hover:none) and (pointer:coarse)');

function frameMobileShot(x,y,zoom){
 const aspect=artwork.clientWidth/artwork.clientHeight;
 const fullWidth=Math.min(1536,1024*aspect);
 // Frame each subject across the phone while keeping every crop inside the photo.
 const width=fullWidth/zoom;
 const height=width/aspect;
 const left=Math.max(0,Math.min(1536-width,x-width/2));
 const top=Math.max(0,Math.min(1024-height,y-height/2));
 artwork.setAttribute('viewBox',[left,top,width,height].join(' '));
}

const tourCaption=byId('tour-caption');

function placeCaption(effect,name,offset=0){
 if(tourCaption.textContent!==name) tourCaption.textContent=name;
 tourCaption.hidden=!effect;
 if(!effect) return;

 const bounds=effect.getBoundingClientRect();
 const frame=artwork.getBoundingClientRect();
 const margin=8;
 const inset=tourCaption.offsetWidth/2+margin;
 const center=bounds.left+bounds.width/2-frame.left;
 const left=Math.max(inset,Math.min(frame.width-inset,center));
 const top=Math.max(margin,Math.min(frame.height-tourCaption.offsetHeight-margin,bounds.bottom-frame.top+margin+offset));
 tourCaption.style.left=left+'px';
 tourCaption.style.top=top+'px';
}

function draw(p){
 const i=keyframes.findIndex((f,i)=>i>0 && p<=f[0]);
 const a=keyframes[i-1], b=keyframes[i], mix=ramp(p,a[0],b[0]);
 const val=j=>a[j]+(b[j]-a[j])*mix;
 const scale=compact.matches ? 1+(val(3)-1)*.75 : val(3),dx=(1-scale)*val(1),dy=(1-scale)*val(2);
 if(mobileTour.matches){
   frameMobileShot(val(1),val(2),1+(val(3)-1)*3);
   byId('scene').removeAttribute('transform');
 } else {
   artwork.setAttribute('viewBox','0 0 1536 1024');
   byId('scene').setAttribute('transform','translate('+dx+' '+dy+') scale('+scale+')');
 }
 const glint=.52*ramp(p,.12,.21)*(1-ramp(p,.23,.34));
 byId('glint').setAttribute('opacity',glint);
 const watchActive=glint>.08;
 byId('watch-link').toggleAttribute('data-active',watchActive);
 const peek=ramp(p,.43,.48)*(1-ramp(p,.55,.61));
 byId('eye').setAttribute('opacity',peek);
 const kittenActive=peek>.15 && !byId('eye').style.visibility;
 byId('kitten-link').toggleAttribute('data-active',kittenActive);
 const travel=ramp(p,.73,.85);
 const flight=ramp(p,.69,.72)*(1-ramp(p,.88,.96));
 byId('flight').setAttribute('opacity',flight);
 const planeActive=flight>.15 && !byId('flight').style.visibility;
 byId('plane-link').toggleAttribute('data-active',planeActive);
 byId('plane').setAttribute('transform','translate('+(39*travel)+' '+(-11*Math.sin(travel*1.57))+') rotate('+(12*travel)+' 1282 708)');


 if(mobileTour.matches){
   if(watchActive) placeCaption(byId('glint'),'Mokosh Threads');
   else if(kittenActive) placeCaption(byId('eye'),'Unemployed Kittens',38);
   else if(planeActive) placeCaption(document.querySelector('#plane > image'),'Expirius Hair Transplant');
   else placeCaption(null,'');
 }
 if(compact.matches) return;
 const bounds=stage.getBoundingClientRect();
 const matrix=byId('scene').getScreenCTM();
 spots.forEach((link,index)=>{
   const point=new DOMPoint(anchors[index],885).matrixTransform(matrix);
   const half=link.offsetWidth/2;
   const slot=bounds.width/3;
   const x=Math.min((index+1)*slot-half-8,Math.max(index*slot+half+8,point.x-bounds.left));
   const y=Math.min(bounds.height-link.offsetHeight-12,Math.max(bounds.height*.74,point.y-bounds.top));
   link.style.left=x+'px';
   link.style.top=y+'px';
 });
}
const tour=document.querySelector('.tour');
const stage=tour.querySelector('.stage');
const spots=[...tour.querySelectorAll('.spots a')];
const anchors=[285,755,1282];
const compact=matchMedia('(max-width:760px), (max-height:539px), (max-width:1024px) and (hover:none) and (pointer:coarse)');
const touch=matchMedia('(hover: none) and (pointer: coarse)');
const workbench=tour.querySelector('.workbench');
let ready=false,visible=false,queued=false;
function refresh(){
 if(!tour.classList.contains('animated') || !visible || queued) return;
 queued=true;
 requestAnimationFrame(()=>{
   queued=false;
   if (!tour.classList.contains('animated')) return;
   const intro=compact.matches ? tour.querySelector('.copy').offsetHeight : 0;
   const pinned=compact.matches ? workbench : stage;
   const distance=tour.offsetHeight-intro-pinned.offsetHeight;
   draw(Math.max(0,Math.min(1,(-tour.getBoundingClientRect().top-intro)/Math.max(1,distance))));
 });
}
function configure(){
 tour.classList.toggle('animated',ready && (!reduced.matches || compact.matches || touch.matches));
 refresh();
}
if ('IntersectionObserver' in window) {
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(tour);
} else {
 visible=true;
}
for (const query of [reduced, compact, touch]) {
 if (query.addEventListener) query.addEventListener('change',configure);
 else query.addListener(configure);
}
addEventListener('scroll',refresh,{passive:true});
addEventListener('resize',refresh);

function loadArtwork(layer) {
 return new Promise((resolve,reject)=>{
   const image=new Image();
   image.onload=resolve;
   image.onerror=reject;
   image.src=layer.getAttribute('href');
 });
}

// The base scene can animate even if an optional effect image fails.
for (const effect of [byId('eye'),byId('flight')]) {
 const layers=effect.matches('image') ? [effect] : [...effect.querySelectorAll('image')];
 effect.style.visibility='hidden';
 Promise.all(layers.map(loadArtwork)).then(()=>{effect.style.visibility='';refresh();}).catch(()=>{});
}
loadArtwork(stage.querySelector('#scene > image')).then(()=>{ready=true;configure()}).catch(()=>{});
