'use strict'
// All movement is derived from the visible geometry. Rules remains the sole judge.
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let restTimer,motionLock=false,eyeFrame=0
const soft='cubic-bezier(.22,.73,.17,1)'
const pop='cubic-bezier(.22,1.33,.45,1)'
function move(el,frames,duration,easing=soft,delay=0){
 if(!el||reduced())return
 return el.animate(frames,{duration,easing,delay,fill:'backwards'})
}
function friend(light,klass){
 const label=light?'Numi':'NumNum'
 return '<span role="img" aria-label="'+label+'" class="friend actor '+(light?'light ':'green ')+klass+'"><span class="body"><span class="eyes"><i></i><i></i></span></span></span>'
}
function track(x,y){
 if(eyeFrame||reduced())return
 eyeFrame=requestAnimationFrame(()=>{
  eyeFrame=0
  for(const f of $$('.actor')){
   if(!f.getClientRects().length)continue
   const box=f.getBoundingClientRect(),dx=x-box.left-box.width/2,dy=y-box.top-box.height*.4
   const d=Math.max(50,Math.hypot(dx,dy))
   const rot=-parseFloat(getComputedStyle(f).rotate||0)*Math.PI/180||0
   f.style.setProperty('--lookx',((dx*Math.cos(rot)-dy*Math.sin(rot))/d*28)+'%')
   f.style.setProperty('--looky',((dy*Math.cos(rot)+dx*Math.sin(rot))/d*22)+'%')
  }
 })
}
document.addEventListener('pointermove',e=>track(e.clientX,e.clientY),{passive:true})
function glance(el){
 const rect=el?.getBoundingClientRect()
 if(rect)track(rect.left+rect.width/2,rect.top+rect.height/2)
}
function idle(){
 clearTimeout(restTimer)
 $('.arena')?.classList.remove('waiting')
 if(home||s.phase==='won'||scene||s.hint||reduced())return
 restTimer=setTimeout(()=>{
  if(document.hidden||home||scene||tutor.open||note.open||drag||$('#answer')?.value)return
  $('.arena')?.classList.add('waiting')
  glance($('[data-a=talk]'))
  move($('[data-a=talk]'),[{scale:'1'},{scale:'1.05'},{scale:'1'}],700)
 },20000)
}
document.addEventListener('keydown',()=>{if(!home&&!scene)idle()})
function celebrate(){
 for(const [i,el] of $$('.playzone .actor').entries()){
  move(el,[{transform:'translateY(0)'},{transform:'translateY(5%) scale(1.08,.91)',offset:.14},{transform:'translateY(-25%) rotate(8deg)',offset:.45},{transform:'translateY(0) scale(1.07,.94)',offset:.78},{transform:'none'}],570,'ease-in-out',i*80)
 }
 for(const el of $$('.playzone .actor')){
  el.style.setProperty('--lookx',el.classList.contains('buddy')?'27%':'-27%')
  el.style.setProperty('--looky',el.classList.contains('buddy')?'-18%':'18%')
  move(el.querySelector('.eyes'),[{scale:'1 1'},{scale:'1 .08'},{scale:'1 1'}],245,'ease-in-out',165)
 }
}
function acknowledge(prev,k){
 // Show the mathematical result on the tiles before switching to the next excerpt.
 const board=$('.board')
 const a=prev.a,b=10-a
 board.classList.add('solved')
 if(prev.phase==='area')$$('.milk').forEach(t=>t.textContent='ab')
 if(prev.phase==='test')$$('.milk').forEach(t=>t.textContent=a*b)
 const sum=$('.mathline')
 if(prev.phase==='merge')sum.textContent='a² + 2ab + b²'
 if(prev.phase==='test')$('.slider').innerHTML='<strong>'+a*b+' + '+a*b+' = '+2*a*b+'</strong>'
 if($('.tip'))$('.tip').textContent=''
 if($('#solve label span'))$('#solve label span').textContent='2ab'
 for(const [i,t] of $$('.milk').entries())move(t,[{scale:'1'},{scale:'.95'},{scale:'1'}],320,'ease-in-out',i*110)
 celebrate()
 motionLock=true;ui.inert=true
 setTimeout(()=>{motionLock=false;ui.inert=false;showClip(k)},reduced()?0:780)
}
function snapshot(){
 if(movie.readyState<2||movie.seeking||reduced()||movie.error||document.hidden)return null
 const rect=movie.getBoundingClientRect()
 if(!rect.width)return null
 const c=document.createElement('canvas')
 c.width=Math.min(1920,Math.ceil(rect.width*devicePixelRatio));c.height=Math.round(c.width*9/16)
 try{c.getContext('2d').drawImage(movie,0,0,c.width,c.height)}catch{return null}
 c.setAttribute('aria-hidden','true')
 Object.assign(c.style,{position:'fixed',pointerEvents:'none',zIndex:7,left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',transformOrigin:'50% 46.5%'})
 return {c,rect}
}
function enter(frame,k){
 if(!frame||!$('.board'))return
 const {c,rect}=frame,box=$('.board').getBoundingClientRect()
 // In the source film the square spans 37.4% of the frame, centered at (50%,46.5%).
 const x=box.left+box.width/2-(rect.left+.5*rect.width)
 const y=box.top+box.height/2-(rect.top+.465*rect.height)
 const ratio=box.width/(rect.width*.374)
 const span=760
 document.body.append(c)
 move(c,[{transform:'none',opacity:1,clipPath:'inset(0% 0% 0% round 2%)'},
  {opacity:1,offset:.32},{clipPath:'inset(13% 31.2% 20% round 2%)',offset:.58,opacity:1,filter:'blur(0px)'},{opacity:.97,offset:.78,filter:'blur(0px)'},
  {transform:'translate('+x+'px,'+y+'px) scale('+ratio+')',clipPath:'inset(13% 31.2% 20% round 2%)',opacity:0,filter:'blur(5px)'}],span,'cubic-bezier(.42,0,.25,1)')?.finished.then(()=>c.remove(),()=>c.remove())
 move($('.board'),[{transform:'translate('+(-x)+'px,'+(-y)+'px) scale('+1/ratio+')',opacity:0},{opacity:0,offset:.78},{transform:'none',opacity:1}],span,'cubic-bezier(.42,0,.25,1)')
 move($('.panel'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],410,soft,225)
 for(const el of $$('.mathline,.slider,.buddy,.bottle'))move(el,[{opacity:0},{opacity:1}],320,'ease-out',340)
 if(k==='prologue')glance($('.right'))
 // Have the lettering come into focus after the old painted labels disappear.
 for(const el of $$('.board .tile'))move(el,[{color:'transparent',textShadow:'none'},{}],200,'linear',505)
}
function settle(box){
 const el=$('.board'),next=el.getBoundingClientRect()
 if(Math.abs(box.top-next.top)>1)move(el,[{translate:'0 '+(box.top-next.top)+'px'},{translate:'0 0'}],260)
}
function hit(ev){
 const exact=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]')
 if(exact)return exact
 // A small margin on the outside lets a finger cover a border without losing the drop.
 return $$('.void').find(t=>{
  const q=t.getBoundingClientRect(),pad=ev.pointerType==='touch'?15:8
  return ev.clientX>=q.left-pad&&ev.clientX<=q.right+pad&&ev.clientY>=q.top-pad&&ev.clientY<=q.bottom+pad
 })
}
function land(from,id,result){
 const dest=result==='ok'?$('[data-slot="'+id+'"]'):$('#piece')
 if(!dest||reduced())return
 const rect=dest.getBoundingClientRect(),dx=from.left-rect.left+(from.width-rect.width)/2,dy=from.top-rect.top+(from.height-rect.height)/2
 const sx=from.width/rect.width,sy=from.height/rect.height
 const distance=Math.hypot(dx,dy)
 const transform='translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'
 if(result==='ok'){
  dest.style.zIndex=6
  const anim=move(dest,[{transform},{transform:'scale(1.025)',offset:.82},{transform:'none'}],distance<65?235:415)
  anim.onfinish=()=>dest.style.zIndex=''
  glance(dest)
  if($('#piece'))move($('#piece'),[{opacity:0,scale:'.78'},{opacity:1,scale:'1'}],240,pop,190)
 }else{
  if(distance>7)move(dest,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],415,pop)
  else move(dest,[{translate:'0 0'},{translate:'-6px 0'},{translate:'5px 0'},{translate:'-3px 0'},{translate:'0 0'}],380,'ease-in-out')
 }
}
function feedback(state){
 const {phase:p,hint:h,a}=state
 const board=$('.board'),right=$('.right'),down=$('.down')
 board.dataset.feedback=h
 const flash=(el,delay=0)=>{
  el.classList.add('lit')
  move(el,[{filter:'brightness(1)'},{filter:'brightness(1.22)'},{filter:'brightness(1)'}],620,'ease-in-out',delay)
 }
 const mark=(el,txt)=>{
  const tag=document.createElement('span');tag.className='gesture';tag.textContent=txt;el.append(tag)
 }
 move($('.speaker .actor'),[{transform:'none'},{transform:'rotate(-15deg)'},{transform:'rotate(-10deg)'},{transform:'none'}],1310,'ease-in-out')
 if(p==='look'){
  if(h==='squares'){
   // The little square slides along its neighbor. Their combined area never changes.
   move($('.little'),[{translate:'0 0'},{translate:'-144% 0',offset:.36},{translate:'-144% 0',offset:.55},{translate:'0 0'}],1350,'ease-in-out')
   move(down,[{opacity:1},{opacity:0,offset:.14},{opacity:0,offset:.8},{opacity:1}],1350,'ease-in-out')
   move($('.buddy'),[{translate:'0 0'},{translate:'26% 0',rotate:'18deg'},{translate:'0 0'}],890,'ease-in-out',420)
   flash(right,300);flash(down,1250)
  }else{
   right.classList.add('covered');right.textContent='1'
   move(right,[{scale:'.8',opacity:0},{scale:'1',opacity:1}],380,pop)
   flash(down,420)
  }
  glance(down)
 }else if(p==='fit'&&h==='turn'){
  const target=state.rotation?down:right
  mark(target,'')
  const example=target.lastChild
  example.classList.add('turn-demo')
  const ghost=document.createElement('b')
  ghost.textContent='↻'
  example.append(ghost)
  // Keep the rectangle at the same scale and rotate one quarter-turn toward the slot.
  const from=state.rotation?90:0
  move(ghost,[{rotate:from+'deg'},{rotate:from+'deg',offset:.28},{rotate:(90-from)+'deg',offset:.78},{rotate:(90-from)+'deg'}],1350,'ease-in-out')
  move($('.rotate'),[{scale:'1'},{scale:'1.09'},{scale:'1'}],440,'ease-in-out',870)
  glance(target)
 }else if(h==='single'&&['merge','test'].includes(p)){
  if(p==='test')right.textContent=a*(10-a)
  right.classList.add('counted')
  flash(right);flash(down,440)
  if(p==='test')down.textContent='?'
  else mark(down,'＋')
  glance(down)
 }else if(h==='sum'||(p==='area'&&h==='sides')){
  right.classList.add('trace')
  for(const [i,el] of $$('.axis.top em:last-child,.axis.left em:first-child').entries()){
   el.classList.add('edge')
   move(el,[{scale:'1'},{scale:'1.19'},{scale:'1'}],500,'ease-in-out',i*400)
  }
  flash(right,800)
 }else if(h==='squares'){flash($('.big'));flash($('.little'),330)}
 else if(!['number','empty'].includes(h))$$('.milk,.void').forEach((t,i)=>flash(t,i*200))
 move($('.tip'),[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],280)
}
