'use strict'
// One original video remains paused. A disposable sibling handles the chosen explanation.
// The caller owns the question and progress. This module never seeks the main video.
class BranchPlayer {
 constructor(stage, routes, hooks) {
  this.stage=stage
  this.routes=new Map(routes.map(r=>[r.phase+'/'+r.reason,r]))
  this.hooks=hooks
  this.current=null
 }
 find(phase,reason){return this.routes.get(phase+'/'+reason)}
 get media(){return this.current?.video}
 open(route,muted){
  if(!route||this.current)return false
  const video=document.createElement('video')
  const entry={video,route}
  this.current=entry
  video.className='explanation'
  video.playsInline=true;video.preload='auto';video.muted=muted;video.volume=.74
  video.setAttribute('aria-label',route.title+'。'+route.lines.join(' '))
  video.dataset.branch=route.id
  const live=fn=>()=>{if(this.current===entry)fn()}
  const state=live(()=>this.hooks.state(video))
  video.onpause=video.onplay=state
  video.ontimeupdate=live(()=>this.hooks.progress(video.currentTime/(video.duration||route.seconds)))
  video.onplaying=live(()=>{clearTimeout(entry.timer);video.classList.add('ready');state()})
  video.oncanplay=live(()=>{video.classList.add('ready');clearTimeout(entry.timer);state()})
  video.onended=live(()=>this.close('ended'))
  video.onerror=live(()=>this.close('unavailable'))
  video.onclick=live(()=>this.toggle())
  this.hooks.begin(route)
  this.stage.append(video)
  video.src=route.src
  entry.timer=setTimeout(live(()=>this.close('unavailable')),8500)
  this.play()
  return true
 }
 play(){
  const e=this.current;if(!e)return
  e.video.play().catch(err=>{
   if(this.current!==e||err.name==='AbortError')return
   if(err.name==='NotAllowedError')this.hooks.state(e.video)
   else this.close('unavailable')
  })
 }
 toggle(){if(this.media?.paused)this.play();else this.media?.pause()}
 replay(){if(this.media){this.media.currentTime=0;this.play()}}
 close(reason='cancel'){
  const e=this.current;if(!e)return
  this.current=null;clearTimeout(e.timer)
  const v=e.video;v.pause();v.remove();v.removeAttribute('src');v.load()
  if(reason!=='cancel')this.hooks.finish(e.route,reason)
 }
}
window.BranchPlayer=BranchPlayer
