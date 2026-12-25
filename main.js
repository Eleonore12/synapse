const clean=s=>String(s).toLowerCase().replaceAll("₂","2").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const map=$('#map'),view=$('#view'),plane=$('#plane'),panel=$('#panel'),modal=$('#modal'),shade=$('#shade');
const paths={
search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.2 5.2"/>',
mark:'<path d="M5 4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17l-7-4.8L5 21Z"/>',
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.4"/>',
play:'<path fill="currentColor" stroke="none" d="M5 4.8C5 3.2 6.4 2.4 7.8 3.2l12.5 7.3q2.4 1.5 0 3L7.8 20.8C6.4 21.6 5 20.8 5 19.2Z"/>',
waves:'<path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-10v6"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
x:'<path d="m6 6 12 12M6 18 18 6"/>',back:'<path d="m14 5-7 7 7 7"/>',
pause:'<path stroke-width="4" d="M8 5v14m8 0V5"/>',
grid:'<circle cx="6" cy="7" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="9" cy="18" r="2"/><path d="m8 7 8 2m.5 1.5-6 6M6 9l2.5 7"/>'};
function icon(k,size=20,fill=false){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'}
$$('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i,x.dataset.i==='play'?16:x.dataset.i==='waves'?21:20));

let saved=[];
try{saved=JSON.parse(localStorage.constellation_v1||'[]').filter(k=>lookup[k]?.id||episodes[k]?.title)}catch{}
const countFav=()=>$('#num').textContent=saved.length+practices.length||'';
let current=null,trail=[],camera={x:0,y:0,k:1},uid=0,scene,rf,mode='',tab='',search='',previous,tip=null,tour=-1,playing=false,timer,toast,origin,prevHover;
let pointerMap=new Map(),moving=false,pinch=null,blockClick=false,camTarget=null;
const clamp=(v,lo,hi)=>max(lo,min(hi,v)),isMobile=()=>matchMedia('(max-width:760px) and (orientation:portrait),(max-width:600px)').matches;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localColor=id=>colors[lookup[id].g];
const isEp=k=>Object.hasOwn(episodes,k)&&!!episodes[k]?.title;
const keyColor=k=>isEp(k)?'#ffdc99':localColor(k);
const related=k=>isEp(k)?ideas.filter(t=>Object.hasOwn(t.refs,k)).sort((a,b)=>+!!b.refs[k]- +!!a.refs[k]):neighbors(k).map(e=>e.t);
function cameraBox(){
 let mobile=current&&isMobile()&&innerHeight>=innerWidth,short=innerHeight<=550&&innerWidth>innerHeight;
 let w=current&&!mobile?panel.offsetLeft:innerWidth,h=mobile?panel.offsetTop:innerHeight,
 top=short?46:innerWidth<761?64:86,bottom=mobile?10:short?57:innerWidth<761?80:105;
 return {mobile,w,h,top,bottom,cx:w/2,cy:top+(h-bottom-top)/2,space:h-bottom-top};
}
function project(){
 const {w,h,top,bottom,cx,cy,space,mobile}=cameraBox(),portrait=(w<760&&w<h)||(w<601&&h>540),short=h<540&&w>h;
 let points={},connections=[],sz=portrait?min(w/380,space/628):min(w/1400,space/672);
 let font=portrait?clamp(w/29,12,16):clamp(w/91,short?12:14,21),large=portrait?clamp(w/22.5,15,23):clamp(23.5*pow(sz,.64),short?16:19,36);
 if(!current){
   let rows=portrait?mobileNodes:homeNodes;
   let dx=portrait?0:max(0,1420-w)*.051+28;
   let off=portrait?top+12:top+10,dh=space-(portrait?27:16);
   for(let [id,x,y,attr] of rows){
    let t=lookup[id],big=typeof attr==='number';
    if((short||space<435||w<355)&&['omega','hot','work','breath','cafe','mg','dop','force','clock','gut','crea'].includes(id))continue;
    if(!portrait&&w<1030&&['mg','dop','gut','clock'].includes(id))continue;
    let px=dx+(w-2*dx)*x,py=off+y*dh;
    points[id]={x:px,y:py,pos:big?'':attr,r:big?attr*clamp(sz,short?.42:portrait?.65:.62,1.8):0};
   }
   connections=homeLines.filter(([a,b])=>points[a]&&points[b]);expandMap(points,connections,w,h,font,large);
 }else{
   let ep=isEp(current),center=ep?'episode':current,compact=mobile||w<610||space<380;
   font=compact?13:clamp(w/60,14,18);large=compact?17:clamp(w/38,21,30);
   const nearby=related(current),main=ep?(nearby[0]?.g||'l'):lookup[current].g;
   points[center]={x:cx,y:cy-(compact?15:16),r:compact?clamp(space*.255,45,79):clamp(w*.15,102,165),art:center==='sup'?'sup':roots[main],ep};
   let num=min(nearby.length,compact?4:w>800?8:6);
   let radiusX=w*(compact?.34:.32),radiusY=space*(compact?.344:.36);
   for(let j=0;j<num;j++){
    let id=nearby[j].id,angle=-Math.PI*.5+TAU*(j+(num%2?0:.5))/num;
    let x=cx+radiusX*cos(angle),y=cy+radiusY*sin(angle),pos=sin(angle)>.2?'down':'up';
    points[id]={x,y,pos,r:0};connections.push([center,id,j%2?.13:-.13]);
   }
   for(let i=0;i<num;i++){let a=nearby[i].id,b=nearby[(i+1)%num].id;if(i+1===num&&num<3)continue;
     if(a!==b&&(bridges[a]?.[b]||shared(a,b).length>0)&&num>2)connections.push([a,b,-.19,true])}
 }
 return {points,connections,font,large,label:clamp(w*.278,92,162)}
}
function draw(){
 hideTip();const {points,connections,font,large,label}=project(),tag='z'+(++uid);
 let world=document.createElement('div');world.className='world'+(current?' local':'');
 world.style.cssText='--font:'+font+'px;--large:'+large+'px;--label:'+label+'px';
 const color=id=>id==='episode'?'#ffdc99':localColor(id);
 let travelers='';let defs='<defs><filter id="'+tag+'blur" x="-60%" y="-70%" width="220%" height="240%"><feGaussianBlur stdDeviation="3"/></filter>',lines='';
 connections.forEach(([a,b,s,faint,level],i)=>{
    let A=points[a],B=points[b],x=B.x-A.x,y=B.y-A.y,mx=A.x+x*.5-y*s,my=A.y+y*.5+x*s;
    let id=tag+'e'+i,path='M'+A.x+' '+A.y+' Q'+mx+' '+my+' '+B.x+' '+B.y;
    let ca=color(a),cb=color(b),sun=(a==='sun'||b==='sun'),main=sun&&['focus','walk','sleep'].includes(a==='sun'?b:a);
    let alp=level?.40:faint?.17:main?.82:A.r&&B.r&&!current?.245:current?.57:.48;
    defs+='<linearGradient gradientUnits="userSpaceOnUse" id="'+id+'" x1="'+A.x+'" y1="'+A.y+'" x2="'+B.x+'" y2="'+B.y+'"><stop stop-color="'+ca+'"/><stop offset="1" stop-color="'+cb+'"/></linearGradient>';
    let stroke='url(#'+id+')',d=' d="'+path+'" pathLength="1000" ',anim='style="--dur:'+(8+(i*3.9)%10)+'s;--time:-'+((i+1)*5.24%14)+'s"';
    if(level){lines+='<g class="edge extra tier'+level+'" data-a="'+a+'" data-b="'+b+'"><path class="beam" '+d+' stroke="'+stroke+'" stroke-width=".58" opacity=".48"/><path class="hit" '+d+' style="stroke-width:6"/></g>';return}
    lines+='<g class="edge" data-a="'+a+'" data-b="'+b+'" '+anim+'><path class="blur" '+d+' stroke="'+stroke+'" stroke-width="4" opacity="'+(alp*.19)+'" filter="url(#'+tag+'blur)"/><path class="beam" '+d+' stroke="'+stroke+'" stroke-width="'+(main?1.38:1.04)+'" opacity="'+alp+'"/>';
    if(!faint&&(main||i%3!==1))travelers+='<span class="ray" style="offset-path:path(&quot;'+path+'&quot;);--dur:'+(9+(i*3.9)%9)+'s;--time:-'+((i+1)*5.24%14)+'s;--c:'+(sun?'#ffcd70':cb)+';opacity:'+(main?.98:.78)+'"></span>';
    lines+='<path class="hit" '+d+'/></g>';
 });
 world.innerHTML='<svg class="links" aria-hidden="true" width="100%" height="100%">'+defs+'</defs>'+lines+'</svg>'+travelers;
 for(let [id,p] of Object.entries(points)){
  let t=lookup[id],node=document.createElement('button'),c=color(id),text=p.ep?centerName(current):t.title;
  let art=p.art||id;
  node.className='star '+id+' '+(p.r?'big':p.pos);if(id==='vo2'||id==='mito'||id==='exposure'||id==='biohack')node.classList.add('featured');node.style.cssText='top:'+p.y+'px;left:'+p.x+'px;--r:'+p.r+'px;--c:'+c;
  if(p.level){node.classList.add('extra','tier'+p.level);node.style.setProperty('--small',p.sz+'px')}
  if((chosen.length||activeShow)&&!current)node.classList.add(targeted.has(id)?'lit':'dimmed');node.dataset.node=id;node.setAttribute('aria-label',text);node.innerHTML=(p.r?'<span class="aura"></span><img draggable="false" alt="" class="art" src="'+glyph(art)+'"><span class="area"></span>':'<span class="dot"></span>')+'<span class="title">'+esc(text)+'</span>';
  world.append(node);
 }
 if(scene){let old=scene;old.classList.add('exiting');old.inert=true;setTimeout(()=>old.remove(),350)}
 if((chosen.length||activeShow)&&!current){world.classList.add('filtered');for(let e of world.querySelectorAll('.edge'))if(!targeted.has(e.dataset.a)||!targeted.has(e.dataset.b))e.classList.add('soft')}scene=world;plane.append(scene);
 if(!current)updateZoom();else document.body.classList.remove('zoomed');
 if(current&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  world.animate([{transform:'scale(.91)'},{transform:'scale(1)'}],{duration:570,easing:'cubic-bezier(.15,.64,.26,1)'})
 }
}
function highlight(ids=[]){
 if(scene.classList.contains('exiting'))return;
 scene.classList.toggle('hover',!!ids.length);
 let set=new Set(ids);
 scene.querySelectorAll('.edge').forEach(e=>{
   let match=(ids.length===1?[e.dataset.a,e.dataset.b].includes(ids[0]):ids.includes(e.dataset.a)&&ids.includes(e.dataset.b));
   e.classList.toggle('highlight',match);if(match){set.add(e.dataset.a);set.add(e.dataset.b)}
 });
 scene.querySelectorAll('.star').forEach(n=>n.classList.toggle('active',set.has(n.dataset.node)))
}
function hideTip(){tip?.remove();tip=null;prevHover=null;if(scene)highlight()}
function why(a,b){
 if([a,b].includes('episode'))return tr('Ce sujet apparaît dans l’épisode sélectionné.',"This topic appears in the selected episode.");
 let mutual=shared(a,b);
 return bridges[a]?.[b]||(mutual.length?tr('Épisode en commun · ',"Shared episode · ")+episodes[mutual[0]].title:'')
}
map.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||pointerMap.size)return;
 let node=e.target.closest('.star,.edge');
 if(node===prevHover)return;hideTip();if(!node)return;prevHover=node;
 if(node.dataset.node)highlight([node.dataset.node]);
 else{let {a,b}=node.dataset;highlight([a,b]);let note=why(a,b);if(!note)return;
 tip=document.createElement('div');tip.className='tip';tip.textContent=note;document.body.append(tip);
 tip.style.left=clamp(e.clientX-120,14,innerWidth-tip.offsetWidth-14)+'px';tip.style.top=clamp(e.clientY+18,10,innerHeight-tip.offsetHeight-12)+'px'}
});
map.onpointerleave=hideTip;
function updateZoom(){
 const k=camera.k,z=k>=2.95?3:k>=2.1?2:k>=1.48?1:0;
 if(scene&&scene.dataset.zoom!=z)scene.dataset.zoom=z;document.body.classList.toggle('zoomed',k>1.08)
}
function position({k,x,y}){
 const {w,h}=cameraBox(),a=w*max(.35,k-.63),b=h*max(.35,k-.63);
 camera={k,x:clamp(x,-a,w*.69),y:clamp(y,-b,h*.69)};
 if(!current)updateZoom();else document.body.classList.remove('zoomed');
 view.style.transform='translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+k+')';
 $('#sky').style.transform='translate('+clamp(x*.025,-24,24)+'px,'+clamp(y*.025,-16,16)+'px)';
}
function stopAnim(){cancelAnimationFrame(rf);camTarget=null}
function animate(target){
 stopAnim();camTarget=target;let start=performance.now(),from=camera;
 function frame(now){let f=1-(1-clamp((now-start)/270,0,1))**3;
   position(Object.fromEntries(['x','y','k'].map(key=>[key,from[key]+f*(target[key]-from[key])])));
   if(f<1)rf=requestAnimationFrame(frame);else camTarget=null
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){position(target);camTarget=null}else rf=requestAnimationFrame(frame)
}
function zoom(f,x,y){
 let {cx,cy}=cameraBox();x??=cx;y??=cy;let a=camTarget||camera,k=clamp(a.k*f,.64,3.8);
 animate({k,x:x-(x-a.x)*k/a.k,y:y-(y-a.y)*k/a.k})
}
function reset(smooth=true){stopAnim();let t={x:0,y:0,k:1};if(smooth)animate(t);else position(t)}
map.addEventListener('wheel',e=>{e.preventDefault();hideTip();zoom(exp(-clamp(e.deltaY*(e.ctrlKey?.009:.0016),-.38,.38)),e.clientX,e.clientY)},{passive:false});
function centerTouch(){let [[x,y],[a,b]]=[...pointerMap.values()];return {x:(x+a)/2,y:(y+b)/2,d:max(1,Math.hypot(x-a,y-b))}}
map.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;stopAnim();hideTip();pointerMap.set(e.pointerId,[e.clientX,e.clientY]);blockClick=false;
 origin={...camera,sx:e.clientX,sy:e.clientY};if(pointerMap.size===2){pinch=centerTouch();moving=true}
});
window.addEventListener('pointermove',e=>{
 if(!pointerMap.has(e.pointerId))return;pointerMap.set(e.pointerId,[e.clientX,e.clientY]);
 let x=e.clientX-origin.sx,y=e.clientY-origin.sy;if(Math.hypot(x,y)>5)moving=true;
 if(!moving)return;map.classList.add('drag');blockClick=true;
 if(pointerMap.size===2&&pinch){let m=centerTouch(),k=clamp(origin.k*m.d/pinch.d,.64,3.8);
 position({x:m.x-(pinch.x-origin.x)*k/origin.k,y:m.y-(pinch.y-origin.y)*k/origin.k,k})}
 else position({x:origin.x+x,y:origin.y+y,k:origin.k});
});
for(let evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>{
 if(!pointerMap.delete(e.pointerId))return;
 if(pointerMap.size){let [[sx,sy]]=[...pointerMap.values()];origin={...camera,sx,sy};pinch=null}
 else{moving=false;map.classList.remove('drag');setTimeout(()=>blockClick=false,120)}
});
map.addEventListener('click',e=>{
 if(blockClick)return;let n=e.target.closest('.star'),edge=e.target.closest('.edge');
 if(n){let k=n.dataset.node;if(k==='episode'||k===current){panel.querySelector('.scroll')?.scrollTo({top:0,behavior:'smooth'});return}openKey(k)}
 else if(edge){let {a,b}=edge.dataset;
 let src=(b===current||b==='episode')?b:a,dest=src===a?b:a;
 if(src!==current&&src!=='episode'&&bridges[src]?.[dest]){if(current)trail.push(current);trail.push(src);openKey(dest,false)}
 else openKey(dest)}
});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{reset(false);draw()},90)});

const getTours=()=>[
 ['sun',tr('Du réveil à l’attention',"From waking to attention"),tr('Au réveil, la rétine transmet un signal lumineux à l’horloge interne. Une même sortie prépare donc deux moments très éloignés, le début de la journée et l’endormissement du soir.',"On waking, your retina sends a light signal to your body clock. A single outing connects two distant moments, starting the day and falling asleep at night.")],
 ['sleep',tr('Ce que la nuit prépare',"What sleep prepares"),tr('Pendant la journée, la pression de sommeil augmente. Le sommeil permet ensuite de récupérer et participe à la consolidation de ce que l’on a appris. Que change le premier café du lendemain ?',"Sleep pressure builds over the day. Sleep supports recovery and helps consolidate learning. What does tomorrow’s first coffee change?")],
 ['cafe',tr('Le café et la fatigue',"Coffee and fatigue"),tr('La caféine atténue le message de fatigue sans effacer le besoin de sommeil. Son effet peut être utile pour se sentir éveillé et gênant s’il persiste au coucher.',"Caffeine dampens the signal of fatigue while the need for sleep remains. The alertness it offers may interfere with sleep if it lasts until bedtime.")],
 ['focus',tr('Orienter cet éveil',"Directing alertness"),tr('Être éveillé ne dit pas où porter son attention. Le travail profond protège une tâche des interruptions. La méditation entraîne le retour de l’attention quand elle s’échappe.',"Being awake doesn’t tell you where to focus. Deep work protects a task from interruptions. Meditation trains you to bring attention back when it wanders.")],
 ['medit',tr('Le souffle comme repère',"Breath as an anchor"),tr('Lorsqu’on remarque une pensée puis qu’on revient au souffle, on exerce un déplacement volontaire de l’attention. Le souffle peut aussi agir sur le niveau de tension.',"Noticing a thought and returning to the breath is a deliberate shift of attention. Breathing can also influence tension.")],
 ['breath',tr('De la tension au mouvement',"From tension to movement"),tr('Respirer accompagne aussi bien le retour au calme que l’effort. Pendant une marche rapide, la possibilité de finir une phrase donne un indice simple de l’intensité.',"Breathing accompanies both relaxation and exertion. On a brisk walk, being able to finish a sentence offers a simple clue about intensity.")],
 ['sport',tr('L’effort et ses ressources',"Fueling effort"),tr('L’endurance et la musculation ne posent pas la même question au corps. Pour développer sa force, l’entraînement va de pair avec les ressources nécessaires au renouvellement du muscle.',"Endurance and strength training make different demands. Strength development pairs training with the resources needed for muscle renewal.")],
 ['protein',tr('Le rôle des repas',"How meals fit in"),tr('Le repas apporte des acides aminés au muscle. Son horaire donne aussi un repère aux horloges périphériques. On retrouve le fil du départ, le rythme quotidien.',"Meals deliver amino acids to muscle. Their timing also cues peripheral clocks, bringing us back to daily rhythms.")],
 ['clock',tr('Retour à l’horloge interne',"Back to the body clock"),tr('Lumière, activité et repas sont trois repères qui reviennent chaque jour. Explore leurs liens sur la carte ou retrouve les idées qui t’intéressent dans tes favoris.',"Light, activity and meals are three recurring daily cues. Explore their connections on the map or revisit ideas in your favorites.")]
];
function tell(msg){clearTimeout(toast);$('#note').textContent=msg;$('#note').classList.add('show');toast=setTimeout(()=>$('#note').classList.remove('show'),1900)}
function toggle(k){
 saved=saved.includes(k)?saved.filter(x=>x!==k):[k,...saved];
 let here=saved.includes(k);try{localStorage.constellation_v1=JSON.stringify(saved);tell(here?tr('Ajouté aux favoris',"Added to favorites"):tr('Retiré des favoris',"Removed from favorites"))}catch{tell(tr('Favoris conservés pour cette session',"Favorites saved for this session"))}
 countFav();let el=panel.querySelector('[data-do="mark"]');if(el){el.innerHTML=icon('mark',19,here);el.classList.toggle('on',here);el.setAttribute('aria-label',here?tr('Retirer des favoris',"Remove from favorites"):tr('Ajouter aux favoris',"Add to favorites"));el.title=el.getAttribute('aria-label')}
}
function seconds(t){return t.split(':').reduce((n,s)=>n*60+Number(s),0)}
const shortTime=t=>t.replace(/^00:/,'').replace(/^0(?=\d:..:)/,'');
const yt=(n,t)=>'https://www.youtube.com/watch?v='+episodes[n].id+(t?'&amp;t='+seconds(t)+'s':'');
const views=n=>episodes[n].n==null?tr('Vues indisponibles',"Views unavailable"):(episodes[n].n/1e6).toLocaleString(tr('fr-FR','en-US'),{maximumFractionDigits:2})+tr(' M de vues',"M views");
const guest=d=>{if(d.pod!=='hub')return shows[d.pod].name;let s=d.original.split(' | ');if(s[1]&&!s[1].includes('Huberman Lab'))return s[1];if(/^(Dr\.? |Rick Rubin)/.test(s[0]))return s[0].split(':')[0];return 'Andrew Huberman'};
const fmt=n=>new Date(episodes[n].date+'T12:00:00').toLocaleDateString(tr('fr-FR','en-US'),{day:'numeric',month:'long',year:'numeric'});
const dot=t=>'<i class="mini" style="--c:'+colors[t.g]+'"></i>';
function chip(t){return '<button class="chip" data-key="'+t.id+'">'+dot(t)+esc(t.title)+'</button>'}
function episodeRow(n,time='',sub=false){
 return sourceRow(n,time,sub)
}
function ideaRow(t,desc=''){return '<button class="row" data-key="'+t.id+'">'+dot(t)+'<span><b>'+esc(t.title)+'</b><small>'+esc(desc||t.type+' · '+names[t.g]+' · '+Object.keys(t.refs).length+tr(' épisode'," episode")+(Object.keys(t.refs).length>1?'s':''))+'</small></span></button>'}
function topBar(){
 let liked=saved.includes(current),lbl=liked?tr('Retirer des favoris',"Remove from favorites"):tr('Ajouter aux favoris',"Add to favorites");
 return '<div class="bar"><button class="plain" data-do="'+(tour>=0||!trail.length?'home':'back')+'">'+icon(tour>=0||!trail.length?'grid':'back',18)+(tour>=0?tr('Quitter la visite',"Exit tour"):trail.length?tr('Retour',"Back"):tr('Vue d’ensemble',"Overview"))+'</button><button class="ctrl '+(liked?'on':'')+'" title="'+lbl+'" aria-label="'+lbl+'" data-do="mark">'+icon('mark',19,liked)+tr('</button><button class="close" data-do="home" aria-label="Fermer">',"</button><button class=\"close\" data-do=\"home\" aria-label=\"Close\">")+icon('x')+'</button></div>'
}
const title=(color,small,text)=>'<div class="cap" style="--c:'+color+'"><i class="mini"></i>'+small+'</div><h1 tabindex="-1">'+esc(text)+'</h1>';
const cList=(l)=>'<div class="chips">'+l.map(chip).join('')+'</div>';
function more(items,label,limit=4){if(items.length<=limit)return items.join('');return items.slice(0,limit).join('')+'<button class="chip" style="margin-top:13px" data-do="more">'+label+' ('+(items.length-limit)+')</button><div hidden>'+items.slice(limit).join('')+'</div>'}
function dive(t){
 if(t.kaylaTopic)return '<p>'+esc(t.desc)+'</p><div class="take"><p>'+esc(t.take)+'</p></div>'
 if(t.extra)return "";if(topics5.some(r=>r[0]===t.id))return '<div class="take"><p>'+esc(t.take)+'</p></div>'
 let base='<p>'+esc(t.desc)+'</p><div class="take"><b>'+(t.type===tr('Complément',"Supplement")?tr('Point de vigilance',"Caution"):tr('À retenir',"Key takeaway"))+'</b><p>'+esc(t.take)+'</p></div>';
 return (t.parent?'<p>'+esc(t.desc)+'</p>':'')+'<h3>'+(t.parent?tr('Regards croisés',"Two perspectives"):tr('Pour approfondir',"Go deeper"))+'</h3>'+t.insights.map(([q,a,n,time,pm],i)=>
 '<details class="point" '+(!i?'open':'')+'><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p><div class="refs"><button data-key="'+n+'">'+(time?esc(episodes[n].title):tr('Fiche de l’épisode',"Episode details"))+' ↗</button>'+
 (time?'<a target="_blank" rel="noopener noreferrer" href="'+yt(n,time)+'">'+icon('play',11)+' '+shortTime(time)+'</a>':'')+
 (pm?'<a target="_blank" rel="noopener noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/'+pm+tr('/">Étude · PubMed ↗</a>',"/\">Study · PubMed ↗</a>"):'')+'</div></details>').join('')+
 (t.parent?'<div class="take"><p>'+esc(t.take)+'</p></div>':t.type===tr('Complément',"Supplement")||t.id==='hot'?base:tr('<details class="point"><summary>Les bases</summary>',"<details class=\"point\"><summary>The basics</summary>")+base+'</details>')
}
function questionRow(t,i){return '<button class="row" data-point="'+i+'" data-key="'+t.id+'">'+dot(t)+'<span><b>'+esc(t.insights[i][0])+'</b><small>'+esc(t.title)+'</small></span></button>'}
const questions=ideas.flatMap(t=>t.insights.flatMap(([q,a,n,time],i)=>time?[{t,i,n,text:clean([EN.I[t.id][0],...EN.Q[t.id][i]].join(" ")+" "+t.title+' '+q+' '+a)}]:[]));
function follow(k){let rows=questions.filter(x=>x.n==k).map(({t,i})=>questionRow(t,i));return rows.length?tr('<h3>Pour approfondir</h3>',"<h3>Go deeper</h3>")+more(rows,tr('Autres questions',"More questions"),2):''}
function renderPanel(){
 const k=current,ep=isEp(k),t=ep?episodes[k]:lookup[k],c=keyColor(k);
 panel.style.setProperty('--c',c);
 let s=topBar()+'<div class="scroll">';
 if(tour>=0){
  let [id,h,b]=getTours()[tour],next=getTours()[tour+1];
  s+=title(c,tr('Visite guidée · ',"Guided tour · ")+(tour+1)+' / '+getTours().length,h)+'<p>'+b+tr('</p><h3>Dans les podcasts</h3>',"</p><h3>In the podcasts</h3>")+sources(t,1,false)+tr('<p><button class="chip" data-do="read">Ouvrir la fiche · ',"<p><button class=\"chip\" data-do=\"read\">Explore · ")+t.title+'</button></p></div><div class="track"><div style="width:'+(100*(tour+1)/getTours().length)+'%"></div></div><div class="tour-controls"><button class="ctrl" data-do="toggleplay" aria-label="'+(playing?'Pause':tr('Lecture automatique',"Autoplay"))+'" title="'+(playing?'Pause':tr('Lecture automatique',"Autoplay"))+'">'+icon(playing?'pause':'play',16)+'</button><button class="chip" data-do="prior" '+(!tour?'disabled':'')+tr('>Précédent</button><button class="primary" data-do="next">',">Previous</button><button class=\"primary\" data-do=\"next\">")+(next?tr('Suivant',"Next"):tr('Terminer',"Finish"))+'</button></div>';
 }else if(ep&&t.pod!=="hub"){s+=newPanel(k,t)
 }else if(ep){
  s+=title(c,'Huberman Lab · '+(k==327?tr('Hors classement',"Unranked"):tr('Rang ',"Rank ")+k)+' · '+views(k),t.title)+'<p class="muted">'+esc(t.original)+'</p><p class="muted">'+fmt(k)+'</p><p>'+esc(t.idea)+'</p>'+follow(k)+tr('<h3>Idées reliées</h3>',"<h3>Related ideas</h3>")+cList(related(k))+tr('<h3>Passages à écouter</h3>',"<h3>Listen to key moments</h3>")+t.moments.map(([time,label])=>'<a class="row" href="'+yt(k,time)+'" rel="noopener noreferrer" target="_blank"><span class="time">'+icon('play',13)+shortTime(time)+'</span><span>'+esc(label)+'</span></a>').join('')+'<p><a target="_blank" rel="noopener noreferrer" href="'+yt(k)+'" class="primary">'+icon('play',15)+tr('Écouter sur YouTube</a></p><p class="disclaimer">Synthèse indépendante de l’épisode. Les repères ouvrent la vidéo originale en anglais.</p></div>',"Listen on YouTube</a></p><p class=\"disclaimer\">Independent summary. Timestamps open the original video.</p></div>");
 }else{
   let links=neighbors(k),prev=trail.at(-1),explain=prev&&!isEp(prev)&&bridges[prev]?.[k],num=Object.keys(t.refs).length;
   s+=title(c,t.type+' · '+num+tr(' épisode'," episode")+(num>1?'s':''),t.title)+(topics5.some(r=>r[0]===t.id)?'<p>'+esc(t.desc)+'</p>':'')+practiceButton(t)+more6(t)+perspectives(t)+dive(t);
   if(t.type===tr('Complément',"Supplement"))s+=tr('<p class="muted">Mention du podcast, sans recommandation de prise. <a href="https://www.anses.fr/fr/actualite/complements-alimentaires-aliments-enrichis-sportifs-consommations-risque" rel="noopener noreferrer" target="_blank">Précautions de l’Anses</a></p>',"<p class=\"muted\">Mentioned on the podcast. This is not a recommendation to take it. <a href=\"https://www.anses.fr/fr/actualite/complements-alimentaires-aliments-enrichis-sportifs-consommations-risque\" rel=\"noopener noreferrer\" target=\"_blank\">ANSES safety advice</a></p>");
   if(explain)s+=tr('<h3>Lien avec « ',"<h3>Connection to “")+lookup[prev].title+tr(' »</h3><p>',"”</h3><p>")+esc(explain)+'</p>';
   s+=tr('<h3>Épisodes associés <small>',"<h3>Related episodes <small>")+num+'</small></h3>'+sources(t,3)+tr('<h3>Connexions <small>',"<h3>Connections <small>")+links.length+'</small></h3>'+more(links.map(l=>ideaRow(l.t,l.reason)),tr('Toutes les connexions',"All connections"),5)+tr('<p class="disclaimer">Les liens rapprochent des notions discutées dans le podcast. Ils ne prouvent pas de causalité.</p></div>',"<p class=\"disclaimer\">Connections show related ideas discussed on the podcast. They do not establish causation.</p></div>");
 }
 panel.innerHTML=s;
}
function sources(t,n=2,expand=true){
 let list=t.order.map(n=>[n,t.refs[n]]).sort((a,b)=>+!!b[1]- +!!a[1]);if(!expand)list=t.order.map(n=>[n,t.refs[n]]);
 if(expand)list=mixSources(list);let items=list.map(([idx,stamp])=>episodeRow(idx,stamp));
 return expand?more(items,tr('Autres épisodes',"More episodes"),n):items.slice(0,n).join('')
}
function showState(k){
 current=k;document.body.classList.toggle('detail',!!k);panel.hidden=!k;
 if(k)renderPanel();else panel.innerHTML='';
 reset(false);draw();
 if(k)panel.querySelector('h1')?.focus({preventScroll:true});else map.focus({preventScroll:true})
}
function openKey(k,saveTrail=true){
 closeModal();stopTour();if(current&&current!==k&&saveTrail)trail.push(current);
 showState(k);history.replaceState(null,'','#'+k)
}
function home(){
 closeModal();stopTour();trail=[];if(current)showState(null);else reset();history.replaceState(null,'',location.pathname+location.search)
}
function stopTour(){clearTimeout(timer);tour=-1;playing=false}
function schedule(){clearTimeout(timer);if(playing&&tour>=0)timer=setTimeout(()=>tourStep(tour+1),19500)}
function tourStep(n){if(n<0)return;if(n>=getTours().length){home();return}tour=n;showState(getTours()[tour][0]);schedule()}

const index=new Map(),catalog=[...ideas.map(t=>t.id),...episodes.slice(1).map(d=>String(d.rank))];
function addIndex(){for(let k of catalog){let e=isEp(k),t=e?episodes[k]:lookup[k];index.set(k,(index.get(k)||"")+" "+clean([t.title,e?[k,shows[t.pod].name,shows[t.pod].host,t.date,t.original,t.idea,...t.moments.map(m=>m[1]),...ideas.filter(i=>i.refs[k]!=null).map(i=>i.title)].join(' '):[t.kw,...t.insights.flatMap(x=>x.slice(0,2)),t.desc,t.take,t.type,names[t.g],...Object.keys(t.refs).map(i=>guest(episodes[i]))].join(' ')].join(' ')))}
}
function closeModal(){
 if(shade.hidden)return;
 shade.hidden=true;mode='';modal.innerHTML='';for(let el of [map,panel,$('header'),$('footer')])el.inert=false;
 previous?.focus?.({preventScroll:true});schedule()
}
function showModal(m){
 clearTimeout(timer);hideTip();mode=m;showFilter=m==='episodes'?activeShow:'';recent=false;tab=m==='episodes'?tr('Épisodes',"Episodes"):tr('Tout',"All");search='';previous=document.activeElement;shade.hidden=false;
 for(let el of [map,panel,$('header'),$('footer')])el.inert=true;
 const close=tr('<button class="close" data-do="close" aria-label="Fermer la fenêtre">',"<button class=\"close\" data-do=\"close\" aria-label=\"Close dialog\">")+icon('x')+'</button>';
 if(mode==='shows'){showPicker(close);return}
 if(mode==='goals'||mode==='collection'){customModal(close);return}
 if(mode==='info'){
  modal.innerHTML=tr('<div class="bar"><h2>À propos de Synapse</h2>',"<div class=\"bar\"><h2>About Synapse</h2>")+close+tr('</div><div class="scroll"><p>Choisis une étoile pour explorer les idées qui l’entourent. Zoome pour faire apparaître davantage de notions. Sur ordinateur, survole un trait pour lire la relation. Déplace la carte en la faisant glisser et zoome à la molette ou avec deux doigts.</p><p>Utilise la recherche avec ⌘ K ou Ctrl K. Les favoris restent dans ce navigateur. Échap ferme la vue active.</p><h3>Comment lire les liens</h3><p>Les six symboles sont des points d’entrée. La taille des astres ne mesure ni les vues ni le niveau de preuve. Les traits représentent un rapprochement éditorial ou un épisode partagé. La fiche précise le lien et donne les sources.</p><h3>Huberman Lab · 327 épisodes longs</h3><p>Estimation au 16 décembre 2026 à partir des vues publiques indexées des vidéos complètes de la <a href="https://www.youtube.com/@hubermanlab" target="_blank" rel="noopener">chaîne officielle</a>, croisées avec le <a href="https://www.hubermanlab.com/all-episodes" target="_blank" rel="noopener">catalogue Huberman Lab</a> et les relevés de <a href="https://huberman.cosmicflow.app/en/top" target="_blank" rel="noopener">CosmicFlow</a> et <a href="https://digitalcreators.jp/en/channel/en/UC2D2CMWXMOVWx7giW1n3LIg/popular-videos/" target="_blank" rel="noopener">Digital Creators</a>.</p><p>Les épisodes solo, invités et séries sont inclus. Extraits, annonces, AMA et versions Essentials sont écartés. Les compteurs sont arrondis et les relevés ne sont pas simultanés. Sur les 479 épisodes longs repérés de janvier 2021 au 14 décembre 2026, 326 avaient un compteur YouTube exploitable. Un épisode de 2023 sur les objectifs, « Goals Toolkit », figure hors classement faute de relevé récent. Les places proches peuvent varier. Les écoutes Spotify et Apple Podcasts ne sont pas incluses.</p><h3>Sources et santé</h3><p>Les synthèses en français s’appuient sur les descriptions et les chapitres publiés. Les questions proposent une lecture éditoriale. Les minutages renvoient à un chapitre lié, qui ne reprend pas nécessairement toute l’analyse. Les idées retenues ne recensent pas chaque mention. Les liens minutés ouvrent les vidéos originales. Un thème associé peut servir de contexte.</p><p>Ce projet indépendant ne constitue pas un avis médical. La popularité d’une idée n’établit pas son efficacité. Avant de prendre un complément ou de modifier un traitement, demande conseil à un professionnel de santé.</p><p class="muted"><a href="https://www.anses.fr/fr/actualite/complements-alimentaires-aliments-enrichis-sportifs-consommations-risque" target="_blank" rel="noopener">Anses · Compléments sportifs</a> · <a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/" target="_blank" rel="noopener">NIH · Sport et nutrition</a> · <a href="https://www.nhlbi.nih.gov/health/sleep/sleep-wake-cycle" target="_blank" rel="noopener">NIH · Veille et sommeil</a></p></div>',"</div><div class=\"scroll\"><p>Select a star to explore nearby ideas. Zoom to reveal more concepts. Hover over a line to read the connection. Drag to move and pinch or scroll to zoom.</p><p>Search in either language with ⌘ K or Ctrl K. Choose goals to highlight related ideas. Your goals, practices and favorites stay in this browser. Escape closes the active view.</p><h3>Reading the map</h3><p>The six symbols are starting points. Size indicates neither views nor strength of evidence. Lines show editorial links or shared episodes.</p><h3>Huberman Lab · 327 full-length episodes</h3><p>Estimated on December 16, 2026 using indexed views from the <a href=\"https://www.youtube.com/@hubermanlab\" target=\"_blank\" rel=\"noopener\">official channel</a>, the <a href=\"https://www.hubermanlab.com/all-episodes\" target=\"_blank\" rel=\"noopener\">Huberman Lab catalog</a>, <a href=\"https://huberman.cosmicflow.app/en/top\" target=\"_blank\" rel=\"noopener\">CosmicFlow</a> and <a href=\"https://digitalcreators.jp/en/channel/en/UC2D2CMWXMOVWx7giW1n3LIg/popular-videos/\" target=\"_blank\" rel=\"noopener\">Digital Creators</a>.</p><p>Includes solo episodes, guests and series from January 2021 through December 14, 2026. Excludes clips, announcements, AMAs and Essentials. YouTube counts are rounded and measured at different times. Rankings may shift. Goals Toolkit lacked a recent count and appears after the 326 ranked episodes. Spotify and Apple plays are excluded.</p><h3>Sources and health</h3><p>Summaries use published descriptions and chapters. Questions offer editorial interpretations. Timestamps open related chapters which may cover only part of the analysis. Topics are selective and can provide context.</p><p>This independent project does not provide medical advice. Popularity does not establish efficacy. Consult a healthcare professional before taking supplements or changing treatment.</p><a href=\"https://www.anses.fr/fr/actualite/complements-alimentaires-aliments-enrichis-sportifs-consommations-risque\" target=\"_blank\" rel=\"noopener\">Anses · Sports supplements</a> · <a href=\"https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/\" target=\"_blank\" rel=\"noopener\">NIH · Sports nutrition</a> · <a href=\"https://www.nhlbi.nih.gov/health/sleep/sleep-wake-cycle\" target=\"_blank\" rel=\"noopener\">NIH · Sleep and wakefulness</a></div>");
  modal.querySelector('.scroll').insertAdjacentHTML('afterbegin',methods());modal.querySelector('button').focus();return
 }
 let fav=m==='saved';modal.innerHTML='<div class="bar">'+(fav?icon('mark',20)+tr('<h2>Mes favoris</h2>',"<h2>Favorites</h2>"):icon('search',21)+tr('<input type="search" autocomplete="off" placeholder="Idée, épisode, invité…" id="query" aria-label="Rechercher dans la constellation">',"<input type=\"search\" autocomplete=\"off\" placeholder=\"Idea, episode, guest…\" id=\"query\" aria-label=\"Search the constellation\">"))+close+'</div><div class="filters"></div><div class="scroll"><div id="count" aria-live="polite"></div><div id="results"></div></div>';
 if(!fav){$('#query').oninput=e=>{search=e.target.value;results()};$('#query').focus()}else modal.querySelector('button').focus();
 results();
}
function results(){
 const tabs=[tr('Tout',"All"),...(mode==='saved'?[]:['Questions']),'Concepts',tr('Pratiques',"Practices"),tr('Compléments',"Supplements"),tr('Épisodes',"Episodes")];
 $('.filters').innerHTML=tabs.map(t=>'<button class="chip '+(tab===t?'checked':'')+'" data-tab="'+t+'" aria-pressed="'+(tab===t)+'">'+t+'</button>').join('');
 let directory=tab===tr('Épisodes','Episodes');if(directory)directoryTools();
 if(tab==='Questions'){
  let found=questions.filter(x=>clean(search).split(' ').every(w=>x.text.includes(w)));
  $('#count').textContent=found.length+' question'+(found.length===1?'':'s');
  $('#results').innerHTML=found.map(({t,i})=>questionRow(t,i)).join('')||tr('<p>Essaie un autre terme.</p>',"<p>Try a different search.</p>");
  modal.querySelector('.scroll').scrollTop=0;return
 }
 let q=clean(search),keys=(mode==='saved'?saved:catalog).filter(k=>(tab===tr('Tout',"All")||(isEp(k)?tab===tr('Épisodes',"Episodes"):(doable(lookup[k])?tr(tr('Pratiques',"Practices"),'Practices'):lookup[k].type+'s')===tab))&&q.split(' ').every(s=>index.get(k)?.includes(s)));
 if(directory){if(showFilter)keys=keys.filter(k=>episodes[k].pod===showFilter);if(!showFilter||recent)keys.sort((a,b)=>episodes[b].date.localeCompare(episodes[a].date))}
 function score(k){let t=isEp(k)?episodes[k]:lookup[k],name=clean(t.title);
 return name===q?10:name.startsWith(q)?8:name.includes(q)?7:clean(t.kw||t.original||'').includes(q)?5:0}
 if(q)keys.sort((a,b)=>score(b)-score(a));else if(![tr('Tout',"All"),tr('Épisodes',"Episodes")].includes(tab)&&mode!=='saved')keys.sort((a,b)=>lookup[a].title.localeCompare(lookup[b].title,tr('fr','en')));
 $('#count').textContent=directory?keys.length+tr(' épisodes',' episodes')+(showFilter?' · '+showNote(showFilter):''):!q&&tab===tr('Tout','All')?ideas.length+tr(' idées et ',' ideas and ')+(episodes.length-1)+tr(' épisodes',' episodes'):keys.length+tr(' résultat',' result')+(keys.length===1?'':'s');
 $('#results').innerHTML=keys.length?keys.map(k=>isEp(k)?episodeRow(k,'',true):ideaRow(lookup[k])).join(''):'<div class="empty">'+(mode==='saved'?tr('Aucun favori dans cette sélection.<p class="muted">Utilise le marque-page d’une fiche pour la retrouver ici.</p>',"No favorites here yet.<p class=\"muted\">Bookmark an idea or episode to find it here.</p>"):tr('Aucun résultat dans cette sélection.<p class="muted">Essaie un autre terme ou choisis « Tout ».</p>',"No matching results.<p class=\"muted\">Try another term or select All.</p>"))+'</div>';
 modal.querySelector('.scroll').scrollTop=0
}
document.addEventListener('click',e=>{
 if(e.target===shade){closeModal();return}
 let b=e.target.closest('button');if(!b)return;let {key,do:action,tab:filter}=b.dataset;
 if(key){openKey(key);if(b.hasAttribute('data-point')){
 let pts=panel.querySelectorAll('.point');pts.forEach((p,i)=>p.open=i==b.dataset.point);
 let summary=pts[b.dataset.point]?.querySelector('summary');summary?.focus({preventScroll:true});summary?.scrollIntoView({block:'start'})
 }return}
 if(filter){showFilter='';tab=filter;results();return}
 if(showEvent(b)||handle(b))return;
 switch(action){
 case 'search':case 'saved':case 'episodes':case 'info':showModal(action);break;
 case 'close':closeModal();break;
 case 'in':zoom(1.26);break;case 'out':zoom(1/1.26);break;case 'reset':reset();break;
 case 'home':home();break;
 case 'back':if(trail.length)openKey(trail.pop(),false);else home();break;
 case 'mark':toggle(current);break;
 case 'more':b.nextElementSibling.hidden=false;b.hidden=true;break;
 case 'tour':trail=[];playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;tourStep(0);break;
 case 'toggleplay':playing=!playing;b.innerHTML=icon(playing?'pause':'play',16);b.title=playing?'Pause':tr('Lecture automatique',"Autoplay");b.setAttribute('aria-label',b.title);schedule();break;
 case 'next':tourStep(tour+1);break;
 case 'prior':tourStep(tour-1);break;
 case 'read':openKey(current,false);break;
 }
});
document.addEventListener('keydown',e=>{
 let k=e.key;
 if(k==='Escape'){if(!shade.hidden)closeModal();else if(current)home();else reset();return}
 if((k.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))||(k==='/'&&shade.hidden)){e.preventDefault();if(!shade.hidden)closeModal();showModal('search');return}
 if(!shade.hidden){
 if(k==='Enter'&&e.target.id==='query')$('#results button')?.click();
 if(k==='Tab'){let nodes=$$('#modal button:not([hidden]),#modal a,#modal select,#modal input');if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}
 return
 }
 if(k==='+'||k==='=')zoom(1.22);else if(k==='-')zoom(1/1.22);else if(k==='0')reset();
 if(tour>=0&&k==='ArrowRight')tourStep(tour+1);if(tour>0&&k==='ArrowLeft')tourStep(tour-1)
});
function init(){
 let h=location.hash.slice(1);if(lookup[h]?.id||episodes[h]?.title)showState(h);else draw()
}
let activeShow='',showFilter='',recent=false
const displayCount=n=>n.toLocaleString(tr('fr-FR','en-US'))
const podDot=p=>'<i class="pd" style="--pc:'+shows[p].color+'"></i>'
const centerName=k=>{let e=episodes[k];return shows[e.pod].short+(e.place?' · '+e.place:'')}
const allLabel=()=>tr('Tous les podcasts','All podcasts')
const orderLabel=p=>p==='easter'?'Interactions':tr('Vues YouTube','YouTube views')
function measure(e){
 if(e.eng)return e.eng+' interactions · Substack'
 if(e.bonus)return tr('Bonus · hors classement 2026','Bonus · outside 2026 ranking')+(e.premium?tr(' · contenu intégral sur abonnement',' · full content requires subscription'):'');
 if(e.n==null)return tr('Hors classement','Unranked')
 return (e.approx||e.pod==='found'||(e.pod==='attia'&&!e.yt)?'≈ ':'')+displayCount(e.n)+tr(' vues YouTube',' YouTube views')
}
function showNote(p){
 return {kayla:tr('2026 · 43 épisodes par date de publication','2026 · 43 episodes by release date'),hub:tr('2021–2026 · 326 classés par vues YouTube','2021–2026 · 326 ranked by YouTube views'),
 found:tr('2026 · Flux principal + bonus 2024–2026','2026 · Main feed + 2024–2026 bonuses'),
 attia:tr('2026 · 22 classés, 22 hors classement, 3 rediffusions incluses','2026 · 22 ranked, 22 unranked, including 3 reruns'),
 hyman:tr('2026 · 50 sur 72 vidéos avec vues disponibles','2026 · 50 of 72 videos with view counts'),
 easter:tr('2026 · 50 sur 71 publications par interactions Substack','2026 · 50 of 71 posts by Substack interactions')}[p]
}
function updateShows(){
 let h=$('#shows'),s=shows[activeShow]
 h.innerHTML=(s?podDot(activeShow):'<span class="pdset">'+Object.keys(shows).map(podDot).join('')+'</span>')+'<span class="showName">'+(s?s.short:'6 podcasts')+'</span><span class="shortcode">'+(s?s.code:'6')+'</span><span aria-hidden="true">⌄</span>'
 h.setAttribute('aria-label',s?s.name+' · Podcasts':'6 podcasts')
 if(s){
   let ids=s.topics.map(t=>t.id)
   targeted=new Set(chosen.length?ids.filter(k=>targeted.has(k)):ids)
 }
 $('.directory').setAttribute('aria-label',tr('Explorer les épisodes','Explore episodes')+' · '+(s?s.name:allLabel()))
 $('.directory span').textContent=(s?s.keys.length:episodes.length-1)+tr(' épisodes',' episodes')
 $('.directory small').textContent=(s?s.topics.length:ideas.length)+tr(' idées',' ideas')
}
function showPicker(close){
 modal.innerHTML='<div class="bar"><h2>Podcasts</h2>'+close+'</div><div class="scroll"><p class="muted">'+tr('Choisis un podcast pour éclairer ses thèmes. Les objectifs actifs affinent la sélection.','Pick a podcast to light up its topics. Active goals narrow the selection.')+'</p>'+
 ['',...Object.keys(shows)].map(p=>{
 let s=shows[p],on=activeShow===p
 return '<button class="podrow row" data-show="'+p+'" aria-pressed="'+on+'"><span class="podlogo" style="--pc:'+(s?s.color:'#ebf3ff')+'">'+(s?s.code:'✧')+'</span><span><b>'+(s?s.name:allLabel())+'</b><small>'+(s?s.host+' · '+(p==='hub'?'2021–26':'2026'):tr('Carte complète','Full map'))+'</small></span><strong>'+(s?s.keys.length:episodes.length-1)+'</strong><span class="radio">'+(on?'✓':'')+'</span></button>'
 }).join('')+'<div class="actions"><button class="primary" data-do="apply">'+tr('Voir la carte','View map')+'</button><button class="plain" data-do="listShow">'+tr('Voir les épisodes','View episodes')+' →</button></div></div>'
 modal.querySelector('.scroll').insertAdjacentHTML('beforeend','<h3>'+tr('Thèmes communs aux six podcasts','Across all six podcasts')+'</h3>'+cList(ideas.filter(t=>Object.keys(shows).every(p=>t.order.some(k=>episodes[k].pod===p)))))
 modal.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function showEvent(b){
 const a=b.dataset.do
 if(a==='shows')showModal('shows')
 else if(b.hasAttribute('data-show')){
   activeShow=b.dataset.show;refresh();draw();showPicker(modal.querySelector('.close').outerHTML)
 }else if(a==='listShow'){recent=false;closeModal();showModal('episodes')}
 else if(a==='method'){closeModal();showModal('info')}
 else if(b.hasAttribute('data-voice')){
   let box=b.closest('.voices'),p=b.dataset.voice
   box.querySelectorAll('[data-voice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   box.querySelector('.voiceText').innerHTML=voiceContent(lookup[current],p,0)
 }else if(b.hasAttribute('data-skip')){
   let p=b.dataset.from
   b.closest('.voiceText').innerHTML=voiceContent(lookup[current],p,+b.dataset.skip)
   panel.querySelector('[data-skip]')?.focus({preventScroll:true})
 }else return false
 return true
}
function directoryTools(){
 let area=$('.filters')
 area.insertAdjacentHTML('beforeend','<div class="pickers"><select aria-label="Podcast" id="podsel"><option value="">'+allLabel()+'</option>'+Object.entries(shows).map(([p,s])=>'<option value="'+p+'" '+(showFilter===p?'selected':'')+'>'+s.name+' ('+s.keys.length+')</option>').join('')+'</select>'+(showFilter&&showFilter!=='kayla'?'<select id="sortby" aria-label="'+tr('Trier','Sort')+'"><option value="rank">'+orderLabel(showFilter)+'</option><option value="date" '+(recent?'selected':'')+'>'+tr('Plus récents','Newest first')+'</option></select>':'<small>'+tr('Plus récents','Newest first')+'</small>')+'<button data-do="method" aria-label="'+tr('Méthode','Method')+'">'+icon('info',17)+'</button></div>')
 $('#podsel').onchange=e=>{showFilter=e.target.value;recent=false;results();$('#podsel').focus()}
 if($('#sortby'))$('#sortby').onchange=e=>{recent=e.target.value==='date';results();$('#sortby').focus()}
}
function sourceRow(n,time,sub){
 let e=episodes[n],s=shows[e.pod]
 return '<div class="source"><button class="row" data-key="'+n+'"><span class="rank" style="color:'+s.color+'">'+(sub&&showFilter&&e.pod!=='kayla'?(e.place||'–'):s.code)+'</span><span><b>'+esc(e.title)+'</b><small>'+s.short+' · '+(sub?(showFilter?s.host+' · ':'')+fmt(n)+' · '+measure(e):e.pod==='hub'?esc(guest(e)):fmt(n))+'</small></span></button>'+(time?'<a class="time" rel="noopener noreferrer" target="_blank" href="'+yt(n,time)+'">'+icon('play',11)+shortTime(time)+'</a>':'')+'</div>'
}
function mixSources(list){
 let pending=new Map(),rest=[]
 for(let pair of list){
  let p=episodes[pair[0]].pod
  if(!pending.has(p))pending.set(p,pair);else rest.push(pair)
 }
 let all=[...pending.values()]
 if(activeShow)all.sort((x,y)=>Number(episodes[y[0]].pod===activeShow)-Number(episodes[x[0]].pod===activeShow))
 return [...all,...rest]
}
function voiceRows(t,p){
 return t.order.filter(k=>episodes[k].pod===p).sort((a,b)=>(episodes[a].tags?.indexOf(t.id)??0)-(episodes[b].tags?.indexOf(t.id)??0))
}
function voiceContent(t,p,i){
 let ids=voiceRows(t,p),e=episodes[ids[i]],s=shows[p]
 return '<div class="voiceCard" data-offset="'+i+'" style="--pc:'+s.color+'"><b>'+s.name+'</b><p>'+esc(e.idea)+'</p><button class="readSource" data-key="'+e.rank+'">'+esc(e.title)+' ↗</button>'+(ids.length>1?'<button class="moreVoice" data-from="'+p+'" data-skip="'+((i+1)%ids.length)+'">'+tr('Épisode suivant','Next episode')+' · '+(i+1)+' / '+ids.length+' →</button>':'')+'</div>'
}
function perspectives(t){
 let ids=Object.keys(shows).filter(p=>voiceRows(t,p).length)
 let extra=t.id==='hot'?'<a class="bonus" href="https://podcasts.apple.com/sg/podcast/17-the-power-of-the-heat-and-sauna/id1736501883?i=1000771166470" target="_blank" rel="noopener noreferrer">'+tr('Hors classement · Two Percent nº 17 — Chaleur et sauna ↗','Unranked · Two Percent #17 — Heat and sauna ↗')+'</a>':''
 if(ids.length<2)return extra
 let prev=episodes[trail.at(-1)]?.pod
 let p=[prev,activeShow,...ids.filter(k=>k!=='hub'),...ids].find(k=>ids.includes(k))
 return '<section class="voices"><h3>'+tr('Comparer les podcasts','Compare podcasts')+'</h3><div class="chips">'+ids.map(k=>'<button class="chip" data-voice="'+k+'" aria-pressed="'+(k===p)+'">'+podDot(k)+shows[k].short+'</button>').join('')+'</div><div class="voiceText" aria-live="polite">'+voiceContent(t,p,0)+'</div></section>'+extra
}
function ext(url,text,cl=''){
 return '<a target="_blank" rel="noopener noreferrer" class="'+cl+'" href="'+esc(url)+'">'+text+' ↗</a>'
}
function newPanel(k,t){
 let s=shows[t.pod],hasMoments=t.moments.length&&t.id
 return title(s.color,s.name+(t.place?' · #'+t.place:''),t.title)+(t.title!==t.original?'<p class="muted">'+esc(t.original)+'</p>':'')+
 '<p class="muted">'+s.host+' · '+fmt(k)+'<br>'+measure(t)+'</p><p>'+esc(t.idea)+'</p><h3>'+tr('Idées reliées','Related ideas')+'</h3>'+cList(related(k))+
 (hasMoments?'<h3>'+tr('Passages à écouter','Key moments')+'</h3>'+t.moments.map(([time,label])=>'<a class="row" href="'+yt(k,time)+'" rel="noopener noreferrer" target="_blank"><span class="time">'+icon('play',13)+shortTime(time)+'</span><span>'+esc(label)+'</span></a>').join(''):'')+
 '<p>'+ext(t.url,tr('Ouvrir l’épisode','Open episode'),'primary')+'</p>'+
 (t.post?'<p>'+ext(t.post,tr('Publication et interactions','Post and interactions'))+'</p>':'')+
 (t.yt?'<p>'+ext(t.yt,'YouTube')+'</p>':'')+
 '<p class="disclaimer">'+showNote(t.pod)+'. '+(t.pod==='attia'?tr('Certains formats nécessitent un abonnement. ','Some episodes require a subscription. '):'')+tr('Synthèse indépendante. Les titres originaux reflètent la formulation de l’émission.','Independent summary. Original titles reflect the show’s own wording.')+'</p></div>'
}
function methods(){
 return '<h3>'+ext('https://podcasts.apple.com/us/podcast/id1591130227',shows.kayla.name)+'</h3><p>'+tr('Au 25 décembre 2026, le flux public recense 43 épisodes du 1er janvier au 17 décembre. Les fiches bilingues reposent sur les titres et descriptifs publics. Tri par date, sans classement d’audience.','As of December 25, 2026, the public feed lists 43 episodes from January 1 to December 17. Bilingual notes draw on public titles and descriptions. Episodes appear by date, without popularity rankings.')+'</p>'+
 '<h3>'+tr('Extension Biohacking 2024–2026','Biohacking expansion 2024–2026')+'</h3><p>'+tr('Dix ressources hors classement ont été ajoutées à la sélection existante, dont des émissions avec accès premium et une publication audio de Two Percent. Les chapitres Huberman et FoundMyFitness vérifiés ouvrent les vidéos originales. Les autres liens ouvrent les pages officielles. Aucun rang de 2026 n’est modifié.','Ten unranked resources were added to the existing selection, including premium episodes and one Two Percent audio post. Verified Huberman and FoundMyFitness chapters open the original videos. Other links open official pages. Existing 2026 rankings are unchanged.')+'</p>'+'<h3>'+tr('Pourquoi le sommeil au centre ?','Why sleep at the center?')+'</h3><p>'+tr('Le sommeil relie plusieurs émissions et thèmes, de la récupération à la concentration.','Sleep connects several shows and topics, from recovery to focus.')+'</p><p>'+tr('Les nouvelles fiches utilisent les chapitres disponibles, titres et résumés des 533 épisodes et ressources. Une mention peut être brève. Les liens sont éditoriaux et la visibilité ne mesure pas le niveau de preuve.','New entries use available chapters, titles and summaries across 533 episodes and resources. Mentions can be brief. Links are editorial and prominence does not measure evidence quality.')+'</p><h3>'+tr('Sélection 2026 · 17 décembre','2026 selection · December 17')+'</h3><p>'+tr('Les quatre nouvelles émissions couvrent principalement les publications du 1er janvier au 17 décembre 2026. Le rang est propre à chaque émission. Les compteurs publics sont relevés à des dates différentes, parfois arrondis. Ce ne sont pas les écoutes cumulées des applications audio.','The four additions primarily cover releases from January 1 to December 17, 2026. Each show has its own ranking. Public counts were collected at different times and may be rounded. They do not measure total audio plays.')+'</p>'+
 ['found','hyman','attia','easter'].map((p,i)=>'<p>'+podDot(p)+' '+ext(['https://podcasts.apple.com/us/podcast/foundmyfitness/id818198322','https://drhyman.com/','https://peterattiamd.com/podcast/archive/','https://www.twopct.com/'][i],shows[p].name)+'<br>'+[
 tr('Les 8 épisodes de 2026 du flux principal, classés selon les vues YouTube, plus des bonus 2024–2026 hors classement.','All 8 main-feed episodes from 2026 ranked by YouTube views, plus unranked bonuses from 2024–2026.'),
 tr('Les 50 vidéos les plus vues parmi 72 épisodes identifiés avec compteur YouTube. La date de mise en ligne peut différer de la sortie audio.','The 50 most viewed of 72 identified episodes with public YouTube counts. Upload and audio dates can differ.'),
 tr('44 publications, dont 3 rediffusions. Les 22 avec des vues YouTube exploitables précèdent les 22 autres, triées par date. Les aperçus ne servent pas à classer un épisode.','44 releases including 3 rebroadcasts. The 22 with usable YouTube counts precede 22 unranked entries sorted by date. Preview views are excluded.'),
 tr('50 publications sur 71 avec compteurs Substack disponibles pour 72 épisodes. Somme des réactions, commentaires et republications affichés, puis date la plus récente en cas d’égalité. L’engagement sur la publication ne mesure pas l’audience audio.','50 of 71 posts with available Substack counts across 72 episodes. Ranked by the sum of visible likes, comments and restacks, breaking ties by most recent release. Post engagement does not measure audio audience.')
 ][i]+'</p>').join('')
}

const FR=structuredClone({ideas,episodes,names,bridges})
let english=false
function tr(fr,en){return english?en:fr}
function stored(k,f){try{return JSON.parse(localStorage['atlas_'+k])??f}catch{return f}}
function savePref(k,v){try{localStorage['atlas_'+k]=JSON.stringify(v)}catch{tell(tr('Pour cette session uniquement','This session only'))}}
const objectives=[
 ['Concentration & mémoire','Focus & memory','vo2 mito cognitive focus work memory learn error visual workspace music sleep nsdr cafe dop medit plastic sun crea habit adhd eyes'],
 ['Sommeil','Sleep quality','sleep apnea sun clock night deep dream nap jetlag mel cafe alcohol hot heatbalance nsdr mind breath mg'],
 ['Longévité','Longevity','ovarian thymus screening apob bone bp inflammation exposure biohack heatadapt hsp mitophagy pbm biomarkers exposure micro pfas endocrine bpa phthalates packaging waterfilter indoorair bioclock screen lipids life mito vo2 sleep sport walk zone force balance grip hot recovery food protein fiber immune oral science bonds'],
 ['Force & muscle','Strength & muscle','anaerobic aerobic challenge sport force mass speed grip plan push calf mobility warmup recovery cold sleep food protein whey crea'],
 ['Gestion du stress','Stress management','hrv mind cort burn breath box sigh vagus medit nsdr journal thanks emotion mood bonds talk walk sleep hot'],
 ['Énergie & métabolisme','Energy & metabolism','carbs insulin calories aerobic anaerobic lactate processing oils glpone food sugar hunger fast gut gutbrain fiber eating mito thyroid cafe water protein sport walk interval zone sun clock sleep']
]
let chosen=stored('goals',[]).filter(i=>objectives[i]),targeted=new Set()
const doable=t=>t&&(FR.ideas.find(u=>u.id===t.id)?.type==='Pratique'||'nap visual workspace play'.split(' ').includes(t.id))
let practices=stored('practices',[]).filter(k=>doable(lookup[k]))
function refresh(){
 targeted=new Set(chosen.flatMap(i=>objectives[i][2].split(' ')))
 updateShows();
 let aim=$('#aim'),label=tr('Objectifs','Goals')
 aim.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><span>'+label+'</span>'+(chosen.length?'<b>'+chosen.length+'</b>':'')
 aim.title=label;aim.setAttribute('aria-label',label+' '+(chosen.length||''));aim.classList.toggle('on',!!chosen.length)
}
function translate(en){
 english=en
 document.documentElement.lang=en?'en':'fr'
 for(let [i,t] of ideas.entries()){
  let f=FR.ideas[i],k=t.id
  Object.assign(t,f)
  if(en){
   ;[t.title,t.desc,t.take]=EN.I[k]
   t.insights=f.insights.map((row,j)=>[...EN.Q[k][j],...row.slice(2)])
   t.type=({'Complément':'Supplement','Pratique':'Practice'})[f.type]||'Concept'
  }
 }
 for(let e of episodes.slice(1)){
  let f=FR.episodes[e.rank],v=EN.E[e.rank]
  Object.assign(e,f)
  if(en){e.title=v[0];e.idea=v[1];e.moments=f.moments.map(([time],j)=>[time,v[j+2]])}
 }
 Object.assign(names,en?{s:'Sleep',f:'Focus',l:'Light & biology',a:'Movement',n:'Nutrition',m:'Stress & emotions',e:'Environment',b:'Biohacking'}:FR.names)
 for(let a in bridges)for(let b in bridges[a])bridges[a][b]=en?EN.L[a+' '+b]||EN.L[b+' '+a]:FR.bridges[a][b]
 const label=(sel,fr,eng)=>{let el=$(sel),v=tr(fr,eng);el.setAttribute('aria-label',v);el.title=v}
 label('#map','Carte interactive','Interactive idea map');label('.brand','Synapse · Accueil','Synapse · Home')
 label('.search','Rechercher une idée','Search ideas');label('.saved','Favoris et pratiques','Favorites and practices')
 label('.info','Mode d’emploi et sources','Guide and sources');label('.directory','Explorer les 533 épisodes','Explore 533 episodes')
 label('#lang','Switch to English','Passer en français');label('#panel','Détails','Details');label('#modal','Explorer','Explore')
 label('[data-do="in"]','Zoomer','Zoom in');label('[data-do="out"]','Dézoomer','Zoom out');label('[data-do="reset"]','Recentrer','Recenter')
 $('.search span').textContent=tr('Rechercher','Search')
 $('.saved span').textContent=tr('Ma collection','My collection')
 $('.directory span').textContent=tr('533 épisodes','533 episodes')
 $('.directory small').textContent=ideas.length+tr(' idées',' ideas')
 $('.tour').lastChild.textContent=tr('Visite guidée','Guided tour')
 $('#lang').innerHTML='<b class="'+(!en?'on':'')+'">FR</b> / <b class="'+(en?'on':'')+'">EN</b>'
 refresh();countFav()
}
function practiceButton(t){
 if(!doable(t))return ''
 let on=practices.includes(t.id)
 return '<button class="chip practice '+(on?'checked':'')+'" data-do="practice" aria-pressed="'+on+'">'+(on?'✓ '+tr('Dans mes pratiques','In my practices'):'＋ '+tr('Ajouter à mes pratiques','Add to my practices'))+'</button>'
}
function customModal(close){
 let goal=mode==='goals',g=chosen.length
 let s='<div class="bar"><h2>'+(goal?tr('Mes objectifs','My goals'):tr('Ma collection','My collection'))+'</h2>'+close+'</div><div class="scroll">'
 if(goal){
  s+='<p class="muted">'+tr('Choisis un ou plusieurs objectifs pour éclairer les idées liées sur la carte.','Choose one or more goals to highlight related ideas on the map.')+'</p><div class="chips">'+objectives.map((o,i)=>'<button data-goal="'+i+'" aria-pressed="'+chosen.includes(i)+'" class="chip '+(chosen.includes(i)?'checked':'')+'">'+(chosen.includes(i)?'✓ ':'')+tr(o[0],o[1])+'</button>').join('')+'</div><div class="actions"><button class="primary" data-do="apply">'+tr('Voir la carte','View map')+'</button>'+(g?'<button class="plain" data-do="clearGoals">'+tr('Tout effacer','Clear all')+'</button>':'')+'</div>'
  if(g&&!targeted.size)s+='<p>'+tr("Aucune idée commune avec le podcast sélectionné.","No topics overlap with the selected podcast.")+'</p>';else if(g)s+='<h3>'+tr('Idées associées','Related ideas')+' · '+targeted.size+'</h3>'+cList([...targeted].sort((a,b)=>matches(b)-matches(a)).map(id=>lookup[id]))
 }else{
  s+='<p class="muted">'+tr('Enregistrés dans ce navigateur','Saved in this browser')+'</p><h3>'+tr('Mes pratiques','My practices')+' · '+practices.length+'</h3>'+(practices.length?cList(practices.map(k=>lookup[k])):'<p>'+tr('Ajoute une pratique depuis sa fiche.','Add a practice from its details.')+'</p>')+'<button class="plain browse" data-do="browse">'+tr('Explorer les pratiques','Browse practices')+' →</button><h3>'+tr('Mes favoris','Favorites')+' · '+saved.length+'</h3>'+(saved.length?saved.map(k=>isEp(k)?episodeRow(k):ideaRow(lookup[k])).join(''):'<p>'+tr('Utilise le marque-page sur une idée ou un épisode.','Use the bookmark on an idea or episode.')+'</p>')
 }
 modal.innerHTML=s+'</div>';modal.querySelector('.close').focus()
}
function matches(k){return chosen.filter(i=>objectives[i][2].split(' ').includes(k)).length}
function handle(b){
 let a=b.dataset.do
 if(a==='lang'){
  let voice=panel.querySelector('[data-voice][aria-pressed=true]')?.dataset.voice,offset=Number(panel.querySelector('.voiceCard')?.dataset.offset||0)
  let old=panel.querySelector('.scroll')?.scrollTop,open=$$('#panel details').map(d=>d.open)
  translate(!english);savePref('english',english)
  if(current){renderPanel();if(voice&&panel.querySelector('.voiceText')){
  panel.querySelectorAll('[data-voice]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.voice===voice)))
  panel.querySelector('.voiceText').innerHTML=voiceContent(lookup[current],voice,offset)
  }$$('#panel details').forEach((d,i)=>d.open=open[i]);panel.querySelector('.scroll').scrollTop=old}
  draw()
 }else if(a==='saved'||a==='goals')showModal(a==='saved'?'collection':a)
 else if(a==='practice'){
  let k=current
  practices=practices.includes(k)?practices.filter(x=>x!==k):[k,...practices]
  tell(practices.includes(k)?tr('Ajouté à Ma collection','Added to My collection'):tr('Pratique retirée','Practice removed'))
  savePref('practices',practices);countFav();b.outerHTML=practiceButton(lookup[k]);panel.querySelector('.practice').focus({preventScroll:true})
 }else if(a==='browse'){closeModal();showModal('search');tab=tr('Pratiques','Practices');results()}
 else if(a==='apply'){home()}
 else if(a==='clearGoals'||b.hasAttribute('data-goal')){
  let i=Number(b.dataset.goal)
  chosen=a==='clearGoals'?[]:chosen.includes(i)?chosen.filter(x=>x!==i):[...chosen,i]
  savePref('goals',chosen);refresh();draw();customModal(modal.querySelector('.close').outerHTML)
  modal.querySelector('[data-goal="'+i+'"]')?.focus({preventScroll:true})
 }else return false
 return true
}
addIndex();translate(true);addIndex();translate(stored('english',true))

init();
window.onhashchange=()=>{trail=[];stopTour();closeModal();let h=location.hash.slice(1);showState(lookup[h]?.id||episodes[h]?.title?h:null)};


function more6(t){
 if(t.id==='exposure')return environmentPanel(t);
 if(t.id==='biohack')return bioPanel(t);
 if(t.id==='sup'){
 let list=ideas.filter(x=>x.type===t.type&&x.id!=='sup').sort((a,b)=>a.title.localeCompare(b.title))
 return '<p>'+tr('Les podcasts abordent ces produits dans des contextes différents. Leur présence ici ne constitue pas une recommandation de prise.','These products are discussed in different contexts. Inclusion does not imply a recommendation to take them.')+'</p>'+ext('https://ods.od.nih.gov/factsheets/ExerciseandAthleticPerformance-HealthProfessional/',tr('Efficacité et précautions · NIH','Evidence and safety · NIH'),'bonus')+'<h3>'+tr('Explorer les fiches','Browse entries')+' · '+list.length+'</h3>'+cList(list)
 }
 const ids=pinned[t.id]
 return bioEvidenceBox(t)+(t.id==='pfas'||t.id==='fiber'||t.id==='clearance'?'<section class="take"><b>'+tr('β-glucanes et PFAS · piste étudiée en 2026','β-glucans and PFAS · research discussed in 2026')+'</b><p>'+tr('Les fibres visqueuses d’avoine peuvent modifier la réabsorption des acides biliaires. Certains PFAS empruntent aussi le cycle entérohépatique. Des travaux préliminaires explorent donc les effets des β-glucanes sur leur concentration sanguine. Le bénéfice clinique et la généralisation à tous les PFAS restent à établir.','Viscous oat fiber can alter bile acid reabsorption. Some PFAS also undergo enterohepatic recycling. Preliminary studies therefore explore whether β-glucans affect blood concentrations. Clinical benefit and generalization to all PFAS remain unproven.')+'</p>'+ext('https://www.foundmyfitness.com/episodes/how-oat-beta-glucan-lowers-ldl-and-may-affect-pfas-levels',tr('FoundMyFitness · 4 août 2026','FoundMyFitness · August 4, 2026'))+'<p>'+ext('https://ehjournal.biomedcentral.com/articles/10.1186/s12940-025-01165-8',tr('Étude exploratoire · 2025','Exploratory study · 2025'))+'</p></section>':'')+ (t.extra?'<p>'+esc(t.desc)+'</p><div class="take"><p>'+esc(t.take)+'</p></div>'+ext(t.source,tr('Consulter la référence','Read the reference'),'bonus'):'')+(ids?'<h3>'+tr('Explorer les liens','Explore connections')+'</h3>'+cList(ids.split(' ').map(k=>lookup[k])):'')
}

function environmentPanel(t){
 const groups=[
 [tr('Familles de contaminants','Contaminant families'),'micro nano pfas bpa phthalates endocrine air'],
 [tr('Mécanismes & santé','Mechanisms & health'),'bioaccum neuro vascular hormone fertility inflammation'],
 [tr('Réduire son exposition','Reduce exposure'),'packaging waterfilter indoorair textiles receipts'],
 [tr('Élimination et niveau de preuve','Clearance and evidence'),'clearance sulfo fiber hot']
 ]
 return '<p>'+tr('Les expositions passent notamment par les aliments, l’eau, l’air et certains contacts cutanés. Explore leurs sources, mécanismes et les gestes de prévention.','Exposure can occur through food, water, air and some skin contact. Explore sources, mechanisms and preventive actions.')+'</p><div class="take"><b>'+tr('Épisode de référence · FoundMyFitness nº 95','Reference episode · FoundMyFitness #95')+'</b>'+episodeRow(480)+'</div><div class="environment-groups">'+groups.map(([h,ks])=>'<h3>'+h+'</h3>'+cList(ks.split(' ').map(k=>lookup[k]))).join('')+'</div><p class="muted">'+tr('Les pistes de détoxification présentées dans le podcast sont distinguées des résultats humains établis.','Detoxification hypotheses discussed in the podcast are distinguished from established human findings.')+'</p>'
}

function bioEvidenceBox(t){
 const labels={human:tr('Résultats humains · selon le contexte','Human outcomes · context-specific'),mixed:tr('Preuves mixtes ou résultats préliminaires','Mixed evidence or preliminary outcomes'),mechanism:tr('Mécanisme biologique · bénéfice clinique à distinguer','Biological mechanism · separate from clinical benefit'),hypothesis:tr('Hypothèse adaptative · extrapolation limitée','Adaptive hypothesis · limited extrapolation'),medical:tr('Intervention médicale ou expérimentale · pas d’auto-traitement','Medical or experimental intervention · no self-treatment'),safety:tr('Sécurité · risque aigu','Safety · acute risk')}
 return t.bioEvidence?'<span class="bio-level">'+labels[t.bioEvidence]+'</span>':''
}
function bioPanel(t){
 const groups=[
 [tr('Chaleur, sauna & thermorégulation','Heat, sauna & thermoregulation'),'hot heatadapt hsp infraredsauna hotbath hormesis palmcool heatbalance electro'],
 [tr('Froid & récupération','Cold & recovery'),'cold coldshock cwi brownfat ucp1 cryotherapy recovery'],
 [tr('Lumière & chronobiologie','Light & chronobiology'),'ir pbm cco fluence melanopsin lighttiming sun night clock'],
 [tr('Oxygène, respiration & circulation','Oxygen, breathing & circulation'),'hbot hbotpressure hypoxia co2 breath bfr aerobic vo2 vns pemf vibration'],
 [tr('Mitochondries & signalisation cellulaire','Mitochondria & cellular signaling'),'mito pgc1a ros autophagy mitophagy ampk mtor sirtuin nad urolithin res methylation'],
 [tr('Interventions médicales & expérimentales','Medical & experimental interventions'),'rapamycin metformin senolytic reprogram peptide bpc157 ghpeptide ss31 methylene nadiv plasmaexchange stemcells'],
 [tr('Mesure, récupération & habitudes','Measurement, recovery & habits'),'biomarkers bioclock cgm wearables hrv hrvtrend bp apob nsdr sleep exercisesnack fast grounding']
 ]
 return '<p>'+tr('Explore les outils, les voies biologiques et les données cliniques, avec un niveau de preuve indiqué sur chaque nouvelle fiche. Les interventions médicales et expérimentales sont documentées sans recommandation d’auto-traitement.','Explore tools, biological pathways and clinical evidence, with an evidence label on each new entry. Medical and experimental interventions are documented without self-treatment recommendations.')+'</p><div class="bio-groups">'+groups.map(([h,ks])=>'<h3>'+h+'</h3>'+cList(ks.split(' ').map(k=>lookup[k]))).join('')+'</div><h3>'+tr('Sélection complémentaire 2024–2026','Additional selection 2024–2026')+'</h3>'+bioBonus8.map(([e])=>episodeRow(e.rank)).join('')+'<p class="muted">'+tr('La sélection inclut des émissions premium et une publication audio avec aperçu. Les fiches s’appuient sur les informations publiques disponibles.','The selection includes premium episodes and one audio post with a preview. Entries use publicly available information.')+'</p>'
}
