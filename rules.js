'use strict'
const Rules=(()=>{
 const ranks={look:0,fit:1,area:1,merge:2,test:3,won:4}
 const earned=s=>ranks[s.phase]
 const fresh=()=>({phase:'look',a:6,filled:[],rotation:0,errors:0,record:[0,0,0,0],hint:'',asks:0,clip:'prologue'})
 // Only the families of terms taught by this episode are recognised. No eval.
 function tidy(t){return String(t).normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[×⋅·]/g,'*')}
 function term(t){
   if(/^\([^()]*\)$/.test(t))t=t.slice(1,-1)
   // A parenthesized product can follow a numeric coefficient.
   t=t.replace(/^2\*?\(([ab]\*?[ab])\)$/,'2$1')
   if(!/^(?:[2ab]\*?)*[2ab]$/.test(t))return ''
   return t.replaceAll('*','').split('').sort().join('')
 }
 function assess(s,x){
  let v=tidy(x);if(!v)return 'empty'
  switch(s.phase){
   case 'look':return v==='2'?'ok':v==='0'?'squares':v==='1'?'single':'observe'
   case 'fit':return v==='rotate'?'flip':!['right','down'].includes(v)?'shape':s.filled.includes(v)?'taken':(s.rotation?'right':'down')===v?'ok':'turn'
   case 'area':return term(v)==='ab'?'ok':v==='a+b'?'sum':'sides'
   case 'merge':{
    if(term(v)==='2ab')return 'ok'
    const two=v.split('+')
    if(two.length===2&&two.every(x=>term(x)==='ab'))return 'ok'
    if(term(v)==='ab')return 'single'
    if(v==='2')return 'coeff'
    if(['a+b','2a+2b','2(a+b)'].includes(v))return 'sum'
    if(['a2+b2','a^2+b^2','b2+a2'].includes(v))return 'squares'
    return 'merge'
   }
   case 'test':{
    let a=s.a,b=10-a,n=a*b,m=Number(v)
    if(!/^[0-9]{1,4}$/.test(v))return 'number'
    if(m===2*n)return 'ok'
    if(m===n)return 'single'
    if(m===100)return 'whole'
    if(m===a*a+b*b)return 'squares'
    if(m===10||m===20)return 'sum'
    return 'sides'
   }
   default:return 'done'
  }
 }
 function act(s,x){
  const r=assess(s,x),p=s.phase
  const v={...s,record:s.record.slice(),hint:'',clip:''}
  if(r==='flip'){v.rotation=1-v.rotation;return v}
  if(r!=='ok'){
   v.hint=r
   if(!['taken','empty','number','done'].includes(r)){v.errors++;v.record[earned(s)]++}
   return v
  }
  switch(p){
   case 'look':v.phase='fit';break
   case 'fit':
    v.filled=[...s.filled,x]
    if(v.filled.length===2)v.phase='area'
    break
   case 'area':v.phase='merge';v.clip='rotate';break
   case 'merge':v.phase='test';v.clip='combine';break
   case 'test':v.phase='won';v.clip='magic';break
  }
  return v
 }
 return {fresh,assess,earned,act,tidy}
})()
if(typeof module!=='undefined')module.exports=Rules
