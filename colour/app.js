const $=id=>document.getElementById(id), art=$('art'), ctx=art.getContext('2d');
const allColors=['#26313a','#73838f','#995d47','#e05257','#ed83aa','#ed964b','#e8c94a','#55a86f','#38b6ae','#4285dc','#8562c4','#ffebc9','#ffffff'];
const names=['Black','Grey','Brown','Red','Pink','Orange','Yellow','Green','Teal','Blue','Purple','Cream','White'];
let book={};try{book=JSON.parse(localStorage.getItem('colourTogetherV1')||'{}')||{}}catch{}
const allAnimals=[...animals,...detailedAnimals];
let animal=(book.detailUpgrade?allAnimals.find(a=>a.id===book.last):detailedAnimals.find(a=>a.baseId===book.last))||detailedAnimals[0],mode='numbers',chosen=1,freeColor=allColors[0],history=[],hintIndex=-1,customColor='#c2a3ec',hintTimer;
for(const a of allAnimals){for(const r of a.regions)r.path=new Path2D(r.d);if(a.outlines)a.outlinePaths=a.outlines.map(d=>new Path2D(d))}
function fills(){return book[animal.id]||(book[animal.id]={})}
function persist(){book.detailUpgrade=true;book.last=animal.id;try{localStorage.setItem('colourTogetherV1',JSON.stringify(book))}catch{}}
function details(c,a){for(const d of a.details){if(d[0]==='eye'){const [,x,y,r]=d;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#303345';c.fill();if(r>=10){c.beginPath();c.arc(x-r*.3,y-r*.3,r*.28,0,Math.PI*2);c.fillStyle='#fff';c.fill()}}else{c.strokeStyle='#303345';c.lineWidth=4;c.stroke(new Path2D(d[1]))}}}
function paint(c,a,state,labels=false,highlight=-1){
 c.save();c.setTransform(c.canvas.width/500,0,0,c.canvas.height/420,0,0);
 c.fillStyle='white';c.fillRect(0,0,500,420);c.lineJoin='round';c.lineCap='round';
 if(a.detailed){
   for(let i=0;i<a.regions.length;i++){const r=a.regions[i];c.fillStyle=state[i]||'#fff';c.fill(r.path,'evenodd');c.strokeStyle=c.fillStyle;c.lineWidth=.8;c.stroke(r.path)}
   for(let i=0;i<a.regions.length;i++){const r=a.regions[i];if(!state[i]||labels&&state[i]!==a.colors[r.n-1]){c.strokeStyle='#9f9aa6';c.lineWidth=.65;c.stroke(r.path)}}
   c.strokeStyle='#303345';c.lineWidth=2.2;for(const p of a.outlinePaths)c.stroke(p);
 }else for(let i=0;i<a.regions.length;i++){const r=a.regions[i];c.fillStyle=state[i]||'#fff';c.fill(r.path);c.strokeStyle='#303345';c.lineWidth=3.4;c.stroke(r.path)}
 details(c,a);
 if(labels){c.textAlign='center';c.textBaseline='middle';for(let i=0;i<a.regions.length;i++){const r=a.regions[i];if(state[i]===a.colors[r.n-1])continue;
   const size=a.detailed?r.size:20;c.font='800 '+size+'px ui-rounded,system-ui,sans-serif';
   if(!a.detailed){c.fillStyle='#fff';c.beginPath();c.arc(r.x,r.y,12,0,Math.PI*2);c.fill()}
   if(a.detailed&&r.n===chosen&&c.canvas===art){c.fillStyle='#eaddff';c.beginPath();c.arc(r.x,r.y,Math.max(3.5,size*.65),0,Math.PI*2);c.fill()}
   c.fillStyle=i===highlight?'#7854c2':'#47435a';c.fillText(r.n,r.x,r.y+.5)
 }}
 if(highlight>=0){const r=a.regions[highlight];c.save();c.strokeStyle='#a17de8';c.lineWidth=a.detailed?2.2:5;c.setLineDash(a.detailed?[3,2]:[7,5]);c.stroke(r.path);c.restore()}c.restore()
}
const isDone=(r,i)=> mode==='numbers'?fills()[i]===animal.colors[r.n-1]:!!fills()[i];
function update(){const total=animal.regions.length,done=animal.regions.filter(isDone).length;$('name').textContent=animal.name;$('easy').setAttribute('aria-pressed',!animal.detailed);$('detailed').setAttribute('aria-pressed',!!animal.detailed);document.body.classList.toggle('detail-mode',!!animal.detailed);$('progressText').textContent=done+' of '+total+' coloured';$('progress').style.width=(done/total*100)+'%';$('undo').disabled=!history.length;$('save').disabled=!Object.keys(fills()).length;$('celebrate').hidden=done!==total;
paint(ctx,animal,fills(),mode==='numbers',hintIndex);palette();persist()}
function contrast(h){const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return r*.299+g*.587+b*.114>150?'#252337':'#fff'}
function palette(){const box=$('palette');const oldScroll=box.scrollLeft;box.replaceChildren();box.classList.toggle('free',mode==='free');box.classList.toggle('tones',mode==='numbers'&&!!animal.detailed);let colors=mode==='numbers'?animal.colors:allColors;
colors.forEach((c,i)=>{const b=document.createElement('button');b.className='swatch';b.style.setProperty('--c',c);b.style.setProperty('--fg',contrast(c));const active=mode==='numbers'?chosen===i+1:freeColor===c;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);b.setAttribute('aria-label',mode==='numbers'?'Colour '+(i+1):names[i]);if(mode==='numbers'){b.textContent=i+1;b.classList.toggle('done',animal.regions.every((r,j)=>r.n!==i+1||isDone(r,j)))}b.onclick=()=>{clearHint();if(mode==='numbers'){chosen=i+1;$('prompt').textContent='Find number '+chosen+'!'}else{freeColor=c;$('prompt').textContent='Tap any area to colour it.'}update()};box.appendChild(b)});
if(mode==='free'){const b=document.createElement('label');b.className='swatch custom'+(!allColors.includes(freeColor)?' active':'');b.innerHTML='<span>+</span><input type="color" aria-label="Choose a custom colour">';const input=b.querySelector('input');input.value=customColor;input.addEventListener('input',()=>{customColor=input.value;freeColor=customColor});input.addEventListener('change',()=>{freeColor=customColor;update()});box.appendChild(b)}box.scrollLeft=oldScroll;const active=box.querySelector('.active');if(active&&box.classList.contains('tones')){const a=active.getBoundingClientRect(),b=box.getBoundingClientRect();if(a.left<b.left||a.right>b.right)box.scrollLeft+=a.left-b.left-b.width/2+a.width/2}}
function clearHint(){hintIndex=-1;clearTimeout(hintTimer)}
function showHint(index){clearHint();hintIndex=index;paint(ctx,animal,fills(),mode==='numbers',hintIndex);hintTimer=setTimeout(()=>{hintIndex=-1;paint(ctx,animal,fills(),mode==='numbers')},1500)}
function findRegion(x,y){for(let i=animal.regions.length-1;i>=0;i--)if(ctx.isPointInPath(animal.regions[i].path,x,y,'evenodd'))return i;return -1}
function tap(e){if(e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>60)return;const rect=art.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*500,y=(e.clientY-rect.top)/rect.height*420;const i=findRegion(x,y);if(i<0)return;const r=animal.regions[i];clearHint();if(mode==='numbers'&&r.n!==chosen){$('prompt').textContent='Try number '+chosen+' instead!';const target=animal.regions.findIndex((r,j)=>r.n===chosen&&!isDone(r,j));if(target>=0)showHint(target);return}const c=mode==='numbers'?animal.colors[chosen-1]:freeColor;if(fills()[i]===c)return;history.push({i,old:fills()[i]});fills()[i]=c;if(mode==='numbers'&&animal.regions.every((r,j)=>r.n!==chosen||isDone(r,j))){let next=animal.regions.find((r,j)=>!isDone(r,j));if(next){chosen=next.n;$('prompt').textContent='Great! Now find number '+chosen+'.'}else $('prompt').textContent='Wonderful colouring!'}else $('prompt').textContent='Lovely! Keep going!';update()}
const paper=document.querySelector('.paper');
let zoom=1,panX=0,panY=0,baseW=0,baseH=0,contacts=new Map(),drag=null,pinch=null,blocked=false;
function updateZoom(){const limitX=Math.max(0,(baseW*zoom-paper.clientWidth)/2),limitY=Math.max(0,(baseH*zoom-paper.clientHeight)/2);panX=Math.max(-limitX,Math.min(limitX,panX));panY=Math.max(-limitY,Math.min(limitY,panY));art.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';$('zoomReset').textContent=Math.round(zoom*100)+'%';$('zoomOut').disabled=zoom<=1.01;$('zoomIn').disabled=zoom>=6}
function resizePaper(){baseW=Math.min(paper.clientWidth,paper.clientHeight*500/420);baseH=baseW*420/500;art.style.width=baseW+'px';art.style.height=baseH+'px';updateZoom()}
function zoomTo(z,x,y){const r=paper.getBoundingClientRect(),cx=x==null?0:x-r.left-r.width/2,cy=y==null?0:y-r.top-r.height/2;z=Math.max(1,Math.min(6,z));panX=cx-(cx-panX)*z/zoom;panY=cy-(cy-panY)*z/zoom;zoom=z;updateZoom()}
function resetZoom(){zoom=1;panX=panY=0;resizePaper()}
function focusRegion(i){if(!animal.detailed)return;const r=animal.regions[i];zoom=Math.max(zoom,2.6);panX=(250-r.x)*baseW/500*zoom;panY=(210-r.y)*baseH/420*zoom;updateZoom()}
$('zoomIn').onclick=()=>zoomTo(zoom*1.45);$('zoomOut').onclick=()=>zoomTo(zoom/1.45);$('zoomReset').onclick=resetZoom;
new ResizeObserver(resizePaper).observe(paper);resizePaper();
function centroid(){const [a,b]=[...contacts.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}}
paper.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(e.isPrimary&&!gz){contacts.clear();pinch=null;drag=null;blocked=false}if(e.pointerType==='touch'&&!contacts.size&&Math.max(e.width||0,e.height||0)>60)return;e.preventDefault();try{paper.setPointerCapture(e.pointerId)}catch(_){}contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(contacts.size===2&&!gz){const g=centroid(),r=paper.getBoundingClientRect();pinch={...g,z:zoom,docX:(g.x-r.left-r.width/2-panX)/zoom,docY:(g.y-r.top-r.height/2-panY)/zoom};drag=null;blocked=true}else if(contacts.size===1&&!blocked)drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:panX,py:panY,moved:false}});
paper.addEventListener('pointermove',e=>{if(!contacts.has(e.pointerId))return;contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&contacts.size>=2&&!gz){const g=centroid(),r=paper.getBoundingClientRect();zoom=Math.max(1,Math.min(6,pinch.z*g.d/pinch.d));panX=g.x-r.left-r.width/2-pinch.docX*zoom;panY=g.y-r.top-r.height/2-pinch.docY*zoom;updateZoom();return}if(drag?.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>12)drag.moved=true;if(drag.moved&&zoom>1){panX=drag.px+dx;panY=drag.py+dy;updateZoom()}}});
function finishPointer(e,cancel=false){if(!contacts.has(e.pointerId))return;contacts.delete(e.pointerId);if(drag?.id===e.pointerId){const d=drag;drag=null;if(!cancel&&!blocked&&!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<12)tap(e)}if(contacts.size<2)pinch=null;if(!contacts.size){blocked=false;drag=null}}
paper.addEventListener('pointerup',e=>finishPointer(e));paper.addEventListener('pointercancel',e=>finishPointer(e,true));paper.addEventListener('lostpointercapture',e=>finishPointer(e,true));
paper.addEventListener('wheel',e=>{e.preventDefault();zoomTo(zoom*Math.exp(-e.deltaY/350),e.clientX,e.clientY)},{passive:false});
document.addEventListener('selectstart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dragstart',e=>e.preventDefault());
$('undo').onclick=()=>{clearHint();let h=history.pop();if(!h)return;if(h.old)fills()[h.i]=h.old;else delete fills()[h.i];$('prompt').textContent='Keep colouring!';update()};
$('hint').onclick=()=>{const i=animal.regions.findIndex((r,j)=>!isDone(r,j)&&(mode==='free'||r.n===chosen));if(i>=0){focusRegion(i);showHint(i)}else{$('prompt').textContent='Choose another colour!'}};
$('reset').onclick=()=>$('resetDialog').showModal();$('cancelReset').onclick=()=>$('resetDialog').close();$('confirmReset').onclick=()=>{book[animal.id]={};history=[];chosen=1;clearHint();$('resetDialog').close();$('prompt').textContent='Find number 1!';update()};
function setMode(m){mode=m;clearHint();$('numbers').classList.toggle('active',m==='numbers');$('free').classList.toggle('active',m==='free');$('numbers').setAttribute('aria-pressed',m==='numbers');$('free').setAttribute('aria-pressed',m==='free');$('prompt').textContent=m==='numbers'?'Find number '+chosen+'!':'Tap any area to colour it.';update()}
$('numbers').onclick=()=>setMode('numbers');$('free').onclick=()=>setMode('free');
function selectAnimal(a){animal=a;history=[];chosen=1;clearHint();resetZoom();$('prompt').textContent='Pick a colour, then tap its number.';update()}
$('easy').onclick=()=>{if(animal.detailed)selectAnimal(animals.find(a=>a.id===animal.baseId))};
$('detailed').onclick=()=>{if(!animal.detailed)selectAnimal(detailedAnimals.find(a=>a.baseId===animal.id))};
$('animals').onclick=()=>{const box=$('cards');box.replaceChildren();for(const a of (animal.detailed?detailedAnimals:animals)){const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span'),p=document.createElement('small');c.width=250;c.height=210;const completed=Object.fromEntries(a.regions.map((r,i)=>[i,a.colors[r.n-1]]));paint(c.getContext('2d'),a,completed);b.className='animal-card'+(animal===a?' selected':'');s.textContent=a.name;p.textContent=a.regions.length+' areas';b.append(c,s,p);b.onclick=()=>{$('library').close();selectAnimal(a)};box.appendChild(b)}$('library').showModal()};$('closeLibrary').onclick=()=>$('library').close();
$('save').onclick=async()=>{try{const c=document.createElement('canvas');c.width=2500;c.height=2100;paint(c.getContext('2d'),animal,fills());const data=c.toDataURL('image/png'),raw=atob(data.split(',')[1]),bytes=Uint8Array.from(raw,x=>x.charCodeAt(0)),file=new File([bytes],animal.id+'-colouring.png',{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=data;a.download=file.name;a.click()}catch{$('prompt').textContent='Could not save. Please try again.'}};
update();

const hasGesture='ongesturestart' in window;let gz=null;
document.addEventListener('gesturestart',e=>{e.preventDefault();gz={z:zoom,x:e.clientX,y:e.clientY};contacts.clear();drag=null;pinch=null;blocked=true},{passive:false});
document.addEventListener('gesturechange',e=>{e.preventDefault();if(!gz)return;zoomTo(gz.z*e.scale,gz.x,gz.y)},{passive:false});
document.addEventListener('gestureend',e=>{e.preventDefault();gz=null;setTimeout(()=>{contacts.clear();pinch=null;drag=null;blocked=false},150)},{passive:false});
(()=>{const v=document.createElement('div');v.textContent='v5';v.style.cssText='position:absolute;left:8px;bottom:6px;font-size:10px;color:#c2b8d3;pointer-events:none';document.querySelector('.paper').appendChild(v)})();document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
