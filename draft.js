'use strict'
// Drafts are local and can only replace the captions in an explicit teacher preview.
;(()=>{
 const key='numeracy-lab-interactive:v17:draft:'
 const valid=a=>Array.isArray(a)&&a.length===3&&a.every(t=>typeof t==='string'&&t.trim().length>0&&t.length<=26)
 function read(r){
  try{const a=JSON.parse(localStorage.getItem(key+r.id));if(valid(a))return a}catch{}
  return r.lines.slice()
 }
 function write(r,a){
  if(!valid(a))throw Error('每句限 1 至 26 字。')
  if(a.every((v,i)=>v===r.lines[i]))localStorage.removeItem(key+r.id)
  else localStorage.setItem(key+r.id,JSON.stringify(a))
 }
 function captions(v,r,getLines){
  const box=document.createElement('div')
  box.className='draft-text'
  box.style.cssText='position:absolute;left:0;bottom:0;width:100%;height:19.7%;background:#032f2a;color:#fff8de;z-index:5;display:flex;align-items:center;justify-content:center;white-space:nowrap;pointer-events:none;font-family:round,"PingFang TC",sans-serif'
  v.after(box)
  function update(){
   const t=v.currentTime/r.seconds, i=t<.32?0:t<.625?1:2
   const a=getLines()
   box.hidden=!(v.readyState>=2&&t>.02&&t<.994&&valid(a)&&a.some((s,i)=>s!==r.lines[i]))
   if(box.hidden){box.style.display='none';return}
   box.style.display='flex'
   const w=Math.min(v.clientWidth,v.clientHeight*16/9)
   box.style.height=w*.109+'px'
   box.style.width=w+'px';box.style.left=((v.clientWidth-w)/2)+'px'
   box.style.fontSize=Math.min(.036*w,w*.92/a[i].length)+'px'
   box.textContent=a[i]
  }
  const ro=new ResizeObserver(update);ro.observe(v)
  for(const event of ['loadeddata','seeked','timeupdate','playing','ended'])v.addEventListener(event,update)
  update()
  return {update,destroy(){ro.disconnect();box.remove();for(const e of ['loadeddata','seeked','timeupdate','playing','ended'])v.removeEventListener(e,update)}}
 }
 window.Drafts={read,write,captions}
 const params=new URLSearchParams(location.search)
 if(params.get('draft')==='1'&&params.has('try')){
  const stage=document.querySelector('.stage')
  new MutationObserver(changes=>{
   for(const change of changes){
    for(const v of change.removedNodes)v._draft?.destroy()
    for(const v of change.addedNodes){
     if(!v.matches?.('video.explanation'))continue
     const r=Lesson.branches.find(r=>r.id===v.dataset.branch&&r.id===params.get('try'))
     if(!r)continue
     const lines=read(r)
     v._draft=captions(v,r,()=>lines)
     v.setAttribute('aria-label',r.title+'。'+lines.join(' '))
    }
   }
  }).observe(stage,{childList:true})
 }
})()
