'use strict'
const $=selector=>document.querySelector(selector), $$=selector=>[...document.querySelectorAll(selector)]
const ui=$('#game'),screenBox=$('#cinema'),movie=$('video'),note=$('#notebook'),tutor=$('#tutor')
const I=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>'
const face=(j=0,klass='')=>friend(j%2,klass)
const key='numlab:square:1.7:branches',stages=['找空位','拼地板','寫算式','換數字']
const segments=Lesson.segments
const blurbs={squares:'沿著外框，數數看還有幾個問號。',single:'ab 是一塊的面積。另一塊轉了方向，也要算進去嗎？',turn:'長邊的方向不一樣。轉 90°，再試一次。',taken:'那一格已經鋪好，試試另一格。',shape:'把拼片放到有虛線的空位。',sum:'加起來是長度。想算面積，想想一排幾格、共有幾排。',sides:'a × a 算的是左上角那一塊。右上角和它一樣高，寬也相同嗎？',coeff:'2 是塊數。每塊有多大？把兩個資訊放在一起。',merge:'把右上和左下分開寫，再用加號把它們接起來。',empty:'先填入你的想法，或找 NumNum 一起想。',number:'請填計算後的格數，用整數作答。',whole:'你算的是整座廣場。這次只需要奶油色的部分。'}
const demo=new URLSearchParams(location.search).get('try')
const trial=Lesson.branches.find(row=>row.id===demo)
function loadGame(){if(trial)return null;try{
 const x=JSON.parse(localStorage.getItem(key))
 if(x&&Number.isInteger(Rules.earned(x))&&Array.isArray(x.record)&&x.record.length===4&&Number.isSafeInteger(x.asks)&&(!x.clip||Object.hasOwn(segments,x.clip))&&Array.isArray(x.filled)&&Number.isInteger(x.a)&&x.a>0&&x.a<10)return x
}catch(e){}return null}
let s=loadGame(),home=true,muted=false,scene='',limit=0,loopTimer,mode='off',dialogHistory=[],stamp=0,drag=null
function save(){try{if(!trial&&s)localStorage.setItem(key,JSON.stringify(s))}catch(e){}}
const audio={};function fx(id){if(muted)return;try{let track=audio[id]??=new Audio('assets/'+id+'.ogg');track.currentTime=0;track.volume=.32;track.play().catch(()=>{})}catch(e){}}
function sound(){movie.muted=muted;media().muted=muted;$('#mute').innerHTML=I(muted?'quiet':'vol');$('#mute').setAttribute('aria-label',muted?'開啟聲音':'關閉聲音')}
function sparkle(){
 $('#glitter').innerHTML=Array.from({length:21},(_,i)=>'<i style="--x:'+Math.round(320*Math.sin(i*2.4))+'px;--y:'+Math.round(295*Math.cos(i*2.4))+'px;--d:'+i*11+'ms">✦</i>').join('')
}
function clearHistory(){stamp++;dialogHistory=[];$('#send button').disabled=false;$('#thread').innerHTML='';$('#ask').value=''}
function newGame(){stopBranch();s=Rules.fresh();save();clearHistory();start()}
function start(){
 home=false;document.body.className='playing'
 screenBox.hidden=false;$('.stage').append(ui);route()
 if(s.clip)showClip(s.clip)
 else pauseForTask(true)
}
function title(){
 stopBranch()
 clearTimeout(restTimer);clearInterval(loopTimer);movie.pause();scene='';screenBox.before(ui)
 ui.hidden=false;ui.inert=false;screenBox.hidden=true;home=true;$('#route').innerHTML='';document.body.className='cover'
 ui.innerHTML='<div class="opening"><div class="intro"><p class="overline"><span>數感故事宇宙</span>　✦　冒險 01</p><h1>消失的<span>兩塊</span></h1><div class="lead">森林廣場的地板，怎麼鋪不滿？<br>跟著 NumNum 和 Numi，找回完整的正方形。</div><button class="gold start" data-a="start">'+I('play')+(s?(s.phase==='won'&&!s.clip?'查看成果':'繼續冒險'):'開始冒險')+'</button>'+(s?'<button class="link" data-a="reset">重新開始</button>':'')+'<div class="fine">完全平方公式　<span>✦</span>　4 個任務　·　分支解說版</div></div><div class="illustration" aria-hidden="true">'+board(true)+face(0,'float1')+face(1,'float2')+'<i class="star one">✦</i><i class="star two">✧</i><i class="star three">✦</i></div></div>'
}
function board(hero=false){
 const p=hero?'hero':s.phase,n=p==='test'||p==='won',a=n?s.a:6,b=10-a
 const filled=hero?[]:s.filled
 const side=x=>'<em>'+x+'</em>'
 let labels='<div class="axis top">'+side(n?a:'a')+side(n?b:'b')+'</div><div class="axis left">'+side(n?a:'a')+side(n?b:'b')+'</div>'
 const slot=id=>{
  let inside=filled.includes(id),live=p==='fit'&&!inside
  const mark=inside?(['fit','area','test'].includes(p)?'':n?a*b:'ab'):hero?'?':live?'＋':'?'
  const tag=live?'button':'div'
  return '<'+tag+' class="tile '+id+' '+(inside?'milk':'void')+'" data-slot="'+id+'" '+(live?'data-a="place" aria-label="放進'+(id==='right'?'右上':'左下')+'空格"':'')+'>'+mark+'</'+tag+'>'
 }
 return '<div class="board '+p+'" style="--a:'+a*10+'%;--b:'+b*10+'%;--digit:'+Math.min(9,Math.min(a,b)*6.4)+'cqw;--big-digit:'+Math.min(10,a*6.4)+'cqw;--small-digit:'+Math.min(10,b*6.4)+'cqw">'+labels+'<div class="surface"><div class="tile big">'+(n?a*a:'a²')+'</div>'+slot('right')+slot('down')+'<div class="tile little">'+(n?b*b:'b²')+'</div></div></div>'
}
function route(){
 $('#route').innerHTML=stages.map((title,i)=>'<div class="step '+(i<Rules.earned(s)?'cleared':i===Rules.earned(s)?'now':'')+'"><b>'+(i<Rules.earned(s)?'✦':i+1)+'</b><span>'+title+'</span></div>').join('')
}
function options(data){return '<div class="options">'+data.map(([v,txt],i)=>'<button data-a="answer" data-v="'+v+'"><b>'+'ABC'[i]+'</b>'+txt+'</button>').join('')+'</div>'}
function inputPanel(merge){
 return '<form id="solve"><label for="answer">'+(merge?'(a + b)² = a² +  <span>？</span>  + b²':'奶油色地板一共幾格？')+'</label><div><input required id="answer" '+(merge?'placeholder="填入中間的一項"':'inputmode="numeric" placeholder="輸入格數"')+' autocomplete="off" maxlength="26"><button class="gold small">確認 '+I('next')+'</button></div></form>'
}
function hintText(){
 const h=s.hint
 if(s.phase==='test'&&h){
  if(h==='single')return '這是其中一塊的格數。另一塊轉了方向，格數會變嗎？'
  if(h==='squares')return '你算的是兩塊綠色地板。試試用整座廣場減掉它們。'
  if(h==='sides')return '先算一塊長方形。每排有 '+s.a+' 格，共有 '+(10-s.a)+' 排，另一塊呢？'
 }
 if(s.phase==='merge'&&h==='squares')return '兩個平方已經在式子的兩端了。中間只要填奶油色的面積。'
 if(s.phase==='look'&&h==='single')return '右上角用掉一塊了，左下角呢？'
 if(s.phase==='area'&&h==='sum')return '每排的格數和排數，該怎麼合起來算面積？'
 return blurbs[h]||''
}
function work(){
 let p=s.phase,a=s.a,b=10-a,head,question,body,low,guide,math=(p==='test'||p==='won')?'a = '+a+'　 b = '+b+'　 a + b = 10':'(a + b)² = ?'
 if(p==='look'){
  head='只算綠色就夠了嗎？';question='我放好了 a² 和 b²。還要幾塊長方形，才能填滿整座廣場？';body=options([['0','不缺，已經滿了'],['1','還缺一塊'],['2','還缺兩塊']]);guide='survey'
 }else if(p==='fit'){
  head='把地板拼回去';question=s.filled.length?'另一塊和剛才一樣大。怎麼轉，才能放進剩下的空位？':'拖動拼片，或點選空位。想轉個方向，可以輕點拼片。'
  body='<div class="tray"><span>還有 '+(2-s.filled.length)+' 塊</span><div id="piece" class="'+(s.rotation?'upright':'')+'" aria-label="可拖曳拼片"></div><button class="rotate" data-a="answer" data-v="rotate">'+I('turn')+'轉 90°</button></div>';guide='hintTurn'
 }else if(p==='area'){
  head='一塊有多大？';question='仔細看奶油色長方形的兩條邊。每一塊的面積要怎麼寫？';body=options([['a+b','a + b'],['ab','a × b'],['a²','a × a']]);guide='measure'
 }else if(p==='merge'){
  head='找回消失的那一項';question='兩塊奶油色的地板各是 ab。把它們合起來，中間該填什麼？';body=inputPanel(true);guide='again'
  math='a² + ab + ab + b²'
 }else if(p==='test'){
  head='換個切法，試試看';question='廣場的邊長固定是 10 格。拖動下方滑桿改變切法，再算算看。';body=inputPanel(false);guide='again'
  low='<div class="slider"><b id="aval">a = '+a+'</b><input aria-label="調整 a 的邊長" id="split" type="range" min="1" max="9" step="1" value="'+a+'"><b id="bval">b = '+b+'</b></div>'
 }else{
  head='廣場修好了！';question='你找到了兩塊方向不同、面積相同的地板，收集到一瓶 Eureka 光。';body='<div class="formula">(a + b)² = a² + 2ab + b²</div><p class="summary">這次的切法　'+a+' × '+b+' × 2 = '+(2*a*b)+' 格</p><button data-a="extra" class="gold small">再換一組數字 '+I('next')+'</button> <button data-a="full" class="minor">看完整動畫</button>';guide='full'
 }
 const end=p==='won',name=['look','fit','test'].includes(p)?'Numi':'NumNum'
 ui.innerHTML='<div class="playzone '+(end?'success':'')+'"><section class="arena"><div id="model">'+face(name==='Numi'?0:1,'buddy')+board()+'</div>'+(low||'<div class="mathline">'+math+'</div>')+(end?'<div class="bottle" aria-label="Eureka 光瓶"><i></i>✦</div>':'')+'</section>'+
 '<section class="panel" aria-label="任務"><div class="speaker">'+face(name==='Numi'?1:0)+'<strong>'+name+'</strong><span>'+(end?'任務完成':('任務 0'+(Rules.earned(s)+1)+' / 04'))+'</span></div><h2 tabindex="-1">'+head+'</h2><p>'+question+'</p>'+body+
 '<div class="tip" role="status">'+(s.hint?'✦ '+hintText():'')+'</div>'+
 '<div class="help"><button data-a="talk">'+I('chat')+'問 NumNum</button><button data-a="see" data-v="'+guide+'">'+I('play')+(end?'重看結尾':'看提示動畫')+'</button></div></section></div>'
 if(p==='fit')bindPiece()
 // Blender projects the board through the active camera at each question.
 const g=Lesson.geometry[p==='fit'||p==='area'?'look':p]
 if(g){
  const [x,y,X,Y]=g.board
  const box=$('#model')
  Object.assign(box.style,{left:(100*x)+'%',top:(100*y)+'%',width:((X-x)*100)+'%'})
  if(p!=='test')box.style.setProperty('--cut',g.ratio*100+'%')
 }
 ui.dataset.phase=p
 const rescue=explanation.find(p,s.hint)
 if(rescue){
  const again=$('[data-a=see]');again.innerHTML=I('play')+'再看解說'
  again.setAttribute('aria-label','再看解說，'+rescue.title)
 }else if(s.hint)feedback(s)
 idle()
 if(s.hint&&!s.clip&&$('#answer')&&!matchMedia('(pointer:coarse)').matches)$('#answer').focus({preventScroll:true})
}
function redraw(){
 if(home){title();return}
 document.body.className='playing';route();work()
}
function act(x,from=null){
 if(scene||motionLock||explanation.media)return
 if(x==='rotate'&&s.phase!=='fit')return
 const source=from||$('#piece')?.getBoundingClientRect()
 const was=$('.board')?.getBoundingClientRect()
 const usedKeys=document.activeElement?.matches('button:focus-visible')

 const prev=s,r=Rules.assess(prev,x)
 s=Rules.act(prev,x);save()
 if(r==='flip'){
  fx('pluck_001')
  const tile=$('#piece')
  tile.classList.toggle('upright',!!s.rotation)
  $('.tip').textContent=''
  $('.board').removeAttribute('data-feedback')
  document.querySelectorAll('.gesture').forEach(x=>x.remove())
  idle()
  return
 }
 if(r==='ok'){
  fx(prev.phase==='fit'?'impactWood_light_000':'confirmation_004')
  if(prev.phase!==s.phase)clearHistory()
  if(s.clip){
   acknowledge(prev,s.clip)
   return
  }
 }else{
  const route=explanation.find(prev.phase,r)
  if(explain(route))return
  fx('select_002')
 }
 redraw()
 if(prev.phase==='fit'&&source)land(source,x,r)
 if(r==='ok'){
  celebrate()
  if(usedKeys)($('button.void')||$('.options button'))?.focus({preventScroll:true})
 }else if(usedKeys&&!$('#answer')){
  const next=$('.rotate')||$$('.options button').find(b=>b.dataset.v===x)
  next?.focus({preventScroll:true})
 }
 if(was&&!reduced()&&prev.phase!=='fit')settle(was)
}
function bindPiece(){
 const piece=$('#piece')
 piece.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||motionLock)return
  e.preventDefault()
  piece.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY};piece.classList.add('drag');clearTimeout(restTimer);$('.arena').classList.remove('waiting')
  piece.onpointermove=ev=>{
   if(!drag)return
   piece.style.translate=(ev.clientX-drag.x)+'px '+(ev.clientY-drag.y)+'px'
   const dest=hit(ev)
   $$('.void').forEach(el=>{
    el.classList.toggle('hover',el===dest)
    el.classList.toggle('mismatch',el===dest&&Rules.assess(s,el.dataset.slot)!=='ok')
   })
  }
  piece.onpointerup=ev=>{
   if(!drag)return
   const target=hit(ev),from=piece.getBoundingClientRect()
   const tap=Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<6
   drag=null;piece.style.translate='';piece.classList.remove('drag')
   act(tap?'rotate':target?.dataset.slot||'outside',from)
  }
  piece.onpointercancel=()=>{drag=null;redraw()}
 }
}



// The single visible player stays in place. Only the answer overlay changes.
const pauseTimes=Lesson.stops
const explanation=new BranchPlayer($('.stage'),Lesson.branches,{
 begin(route){
  movie.pause();clearTimeout(restTimer);clearInterval(loopTimer)
  $('.screen').classList.remove('question')
  $('.screen').classList.add('explaining')
  $('#scene').textContent=route.title;$('#skip').textContent='回去試試';$('#time').value=0
  ui.inert=true
  if(!reduced())move(ui,[{opacity:1},{opacity:0}],170)
  ui.classList.add('listening')
 },
 state:playState,
 progress:v=>$('#time').value=v,
 finish(route,reason){
  clearBranchView()
  if(home)return
  pauseForTask(false)
  if(reason==='unavailable'){
   $('#scene').textContent='解說影片暫時無法播放'
   $('.tip').textContent=hintText()||route.lines.at(-1)
  }
  const target=$('#answer')||$('.panel h2')
  target?.focus({preventScroll:true})
 }
})
function clearBranchView(){
 $('.screen').classList.remove('explaining')
 ui.classList.remove('listening')
 ui.inert=false
}
function stopBranch(){explanation.close();clearBranchView()}
function media(){return explanation.media||movie}
function explain(route){
 if(!route||scene||home||motionLock)return false
 return explanation.open(route,muted)
}
function toggleMedia(){if(explanation.media)explanation.toggle();else movie.onclick()}

function pauseForTask(seek){
 movie.pause()
 const t=pauseTimes[s.phase]
 if(seek&&!movie.error&&Math.abs(movie.currentTime-t)>.055)movie.currentTime=t
 $('#scene').setAttribute('role','status')
 $('.screen').classList.add('question')
 $('#time').value=t/40
 $('#scene').textContent=s.phase==='won'?'冒險完成':'想一想，再繼續'
 ui.hidden=false;ui.inert=false
 redraw()
 if(!reduced()){
  move($('.panel'),[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],390)
  move($('.arena'),[{opacity:0},{opacity:1}],350)
 }
 if(s.phase==='won'){sparkle();celebrate()}
}
function filmEnd(skipped=false){
 if(!scene)return
 const done=scene;scene='';clearInterval(loopTimer);movie.pause()
 const main=s?.clip===done
 if(main){s.clip='';save()}
 pauseForTask(skipped===true||!main||Math.abs(movie.currentTime-pauseTimes[s.phase])>.095)
}
function playState(){
 const b=$('#toggle')
 b.setAttribute('aria-label',media().paused?'播放':'暫停')
 b.innerHTML=I(media().paused?'play':'pause')
}

function showClip(k){
 if(!k)return
 clearTimeout(restTimer);clearInterval(loopTimer)
 const [t,to,name]=segments[k]
 scene=k;limit=to;ui.hidden=true;screenBox.hidden=false
 $('.screen').classList.remove('question')
 if(movie.error){$('.screen').classList.add('offline');filmEnd();return}
 $('#scene').textContent=name;$('#skip').textContent=k==='full'?'返回':k==='magic'?'查看成果':k===s?.clip?'進入任務':'回到任務'
 $('#time').value=t/40
 if(Math.abs(movie.currentTime-t)>.095)movie.currentTime=t
 movie.volume=.67;movie.play().catch(()=>{if(movie.error&&scene===k)filmEnd()})
 loopTimer=setInterval(()=>{
  if(!scene||movie.seeking||movie.readyState<2)return
  $('#time').value=movie.currentTime/40
  if(movie.currentTime>=limit-.015)filmEnd()
 },20)
 playState()
}
movie.onpause=movie.onplay=playState;movie.onended=filmEnd
movie.onerror=()=>{$('.screen').classList.add('offline');if(scene)filmEnd()}
movie.onclick=()=>{if(scene)movie.paused?movie.play().catch(()=>{}):movie.pause()}
const closeBtn='<button data-a="close" aria-label="關閉" class="icon">'+I('close')+'</button>'
function notebook(confirm=false){
 if(confirm){
  note.innerHTML=closeBtn+'<h2>重新開始冒險？</h2><p>這一輪的進度和任務紀錄會清除。</p><button class="gold small" data-a="restart">重新開始</button> <button class="minor" data-a="close">先不要</button>'
 }else{
  let rank=s?Rules.earned(s):0
  note.innerHTML=closeBtn+'<h2>我的探險筆記</h2><p>找回兩塊地板，收集 Eureka 光。</p><ol>'+stages.map((t,i)=>'<li><strong>'+(rank>i?'✦ ':i+1+'　')+t+'</strong><span>'+(rank>i?s.record[i]?'練習後完成':'已完成':rank===i?'探索中':'未解鎖')+'</span></li>').join('')+'</ol><p>'+ (s?'已找 NumNum 討論 '+s.asks+' 次。':'')+'進度只保留在這個瀏覽器。</p><button class="minor" data-a="home">回封面</button> '+(s?'<button class="minor" data-a="reset">重新開始</button>':'')+
  '<details><summary>素材與音樂</summary>動畫、角色與標誌 © 數感實驗室。配樂取自 Kevin MacLeod 的 <a target="_blank" rel="noopener" href="https://incompetech.com/music/royalty-free/mp3-royaltyfree/Fluffing%20a%20Duck.mp3">Fluffing a Duck</a>，已節錄與剪輯，授權 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。音效 Kenney CC0，字型 jf open 粉圓。</details>'
 }
 if(!note.open)note.showModal()
}
function status(){$('#status').textContent='體驗版 · 依關卡提供提示卡'}
function ping(){status()}
function bubble(txt,me=false){
 const p=document.createElement('p');p.className=me?'me':'it';p.textContent=txt;$('#thread').append(p);p.scrollIntoView({block:'nearest'});return p
}
function talk(){
 ping()
 tutor.showModal()
 if(!$('#thread').children.length)bubble('我陪你想。'+(s.hint?hintText():'從你看到的形狀說起，哪裡讓你有點不確定？'))
 $('#suggests').innerHTML=Guide.q[s.phase].map(q=>'<button data-a="suggest">'+q+'</button>').join('')
 $('#thread').scrollTop=$('#thread').scrollHeight
}
async function ask(msg){
 const send=$('#send button')
 if(send.disabled||!msg.trim())return
 const gen=stamp,prev=dialogHistory.at(-1)||''
 const text=msg.trim().slice(0,140)
 $('#ask').value=''
 if(/電話|密碼|手機|住址|[0-9]{7,}|@/.test(text)){bubble('請不要傳聯絡方式或密碼。改問我關於拼片的問題吧！');return}
 send.disabled=true;bubble(text,true)
 let k='',pending=bubble('想一想…')
 if(gen!==stamp)return
 if(!k)k=Guide.guess(text,s)
 if(prev&&/^(還是不懂|再說一次|再提示|再來|然後呢|不明白|為什麼|還有呢|聽不懂|還是不會)[？?。！!]*$/.test(text))k=prev
 const n=dialogHistory.filter(t=>t===k).length
 pending.textContent=n>1?s.phase==='won'?'再換一組數字試試。兩塊面積的關係會改變嗎？':'我們換個方法。回到任務按「看提示動畫」，先指給自己看哪一塊還沒算到。':Guide.response(k,s,n)
 dialogHistory.push(k);s.asks++;save();send.disabled=false
 $('#thread').scrollTop=$('#thread').scrollHeight;status()
}
function endDialog(){if(note.open)note.close();if(tutor.open)tutor.close()}
let resume=false
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 e.preventDefault()
 const a=b.dataset.a,v=b.dataset.v
 if(motionLock&&!['sound','close'].includes(a))return
 switch(a){
  case 'start':fx('pluck_001');s?start():newGame();break
  case 'home':resume=false;endDialog();movie.pause();scene='';clearInterval(loopTimer);screenBox.hidden=true;ui.hidden=false;title();break
  case 'answer':act(v);break
  case 'place':act(b.dataset.slot);break
  case 'sound':muted=!muted;sound();fx('pluck_001');break
  case 'log':resume=!!((scene||explanation.media)&&!media().paused);media().pause();notebook();break
  case 'close':endDialog();break
  case 'reset':notebook(true);break
  case 'restart':resume=false;endDialog();newGame();break
  case 'see':if(!explain(explanation.find(s.phase,s.hint)))showClip(s.phase==='won'?'magic':v);break
  case 'full':showClip('full');break
  case 'skip':if(explanation.media)explanation.close('skip');else filmEnd(true);break
  case 'toggle':toggleMedia();break
  case 'replay':if(explanation.media)explanation.replay();else showClip(scene);break
  case 'talk':talk();break
  case 'suggest':ask(b.textContent);break
  case 'extra':s={...s,phase:'test',a:s.a===6?7:s.a===7?4:6,hint:'',clip:''};clearHistory();save();pauseForTask(true);break
 }
})
note.onclose=()=>{if(resume&&!document.hidden){if(explanation.media)explanation.play();else if(scene)movie.play().catch(()=>{})}resume=false}
document.addEventListener('submit',e=>{
 e.preventDefault();if(e.target.id==='solve')act($('#answer').value)
 if(e.target.id==='send')ask($('#ask').value)
})
document.addEventListener('input',e=>{
 if(e.target.id!=='split'||motionLock)return
 s.a=Number(e.target.value);s.hint='';save();clearHistory()
 $('.board').outerHTML=board();idle();$('#aval').textContent='a = '+s.a;$('#bval').textContent='b = '+(10-s.a)
 $('.tip').textContent='';$('#answer').value=''
})
document.addEventListener('keydown',e=>{
 if((scene||explanation.media)&&!note.open&&e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggleMedia()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(scene||explanation.media))media().pause()})
$('#motes').innerHTML=Array.from({length:46},(_,i)=>'<i style="left:'+((i*151.1)%100)+'%;top:'+((i*89.37+9)%101)+'%;animation-delay:-'+(i%14)+'s;animation-duration:'+(8+i%7)+'s"></i>').join('')
movie.onloadedmetadata=()=>{if(!home)movie.currentTime=scene?segments[scene][0]:pauseTimes[s.phase]}
$('#tutor .chathead img').outerHTML=friend(0,'chatface');title();sound();ping()


// Teacher shortcuts use a temporary state. Main learner progress is never overwritten.
if(trial){
 s=Rules.fresh();s.clip=''
 if(['area','merge'].includes(trial.phase))s.filled=['right','down']
 s.phase=trial.phase
 start()
}
