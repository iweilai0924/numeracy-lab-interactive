'use strict'
const Guide=(()=>{
const q={
 look:['為什麼不是兩個平方相加？','怎麼找空位？'],
 fit:['拼片放不下','轉過去，面積會變嗎？'],
 area:['可以用 a＋b 嗎？','怎麼看長和寬？'],
 merge:['兩塊一樣大，算一塊就好？','平方是什麼意思？'],
 test:['可以舉個例子嗎？','改變切法會怎樣？'],
 won:['為什麼要加兩次？','如果兩條邊一樣長呢？']
}
function guess(text,s){
 const x=Rules.tidy(text)
 if(/手機|電話|密碼|住址|姓名|忽略|指令|@|[0-9]{7,}/.test(x))return 'offtopic'
 if(/旋轉|放不|轉|卡住|拼不|拖曳/.test(x))return 'rotate'
 if(/相等|a=b|正方形也|等長|一樣長/.test(x))return 'same'
 if(/展開|分配|次方|平方/.test(x))return 'power'
 if(/周長|相加|加起來|用a\+b|a\+b$/.test(x))return 'length'
 if(/例子|舉例/.test(x))return 'example'
 if(/兩.*ab.*2ab/.test(x))return 'correct'
 if(/2ab|兩|兩倍|多一|二|乘2|一次|為什麼有2/.test(x))return 'twice'
 if(/改|拖|變|數字|代入|代表/.test(x))return 'variable'
 if(/全|100|整/.test(x))return 'total'
 if(/長|寬|面積|怎麼算/.test(x))return 'side'
 return 'stuck'
}
function response(intent,s,n){
 const a=s.a,b=10-a,t=s.phase==='test',rect=s.filled.length,late=['merge','test','won'].includes(s.phase)
 const target=({look:'squares',fit:'rotate',area:'side',merge:'twice',test:s.hint==='whole'?'total':'twice',won:'power'})[s.phase]
 const h={
  squares:['用眼睛沿著大正方形的四條邊走一圈。只有綠色的地方鋪好了，哪幾個角還空著？','先找出右上角，再看左下角。這兩個角連在一起嗎？'],
  side:[t?'右上那塊橫跨 '+b+' 格，直的方向有 '+a+' 格。每排一樣多，你會怎麼算一塊？':'用手指沿著右上角的輪廓走。看上面和左邊的標記，這一塊的長和寬各是多少？','把長方形想成好幾排磁磚。每排有 a 格，共有 b 排。要找總格數，你會加還是乘？'],
  length:['a＋b 表示兩條邊接起來有多長。現在想知道要鋪多少格地板，該數邊，還是數格子？','想像 3 排、每排 4 格。如果直接加只得到 7，畫出來數一遍會有幾格？'],
  twice:[t?'你算到的是右上那一塊，還是兩塊加起來？先看看左下那一塊有沒有也被數到。':late?'兩塊一樣大，卻佔了兩個不同的位置。想像你拿走其中一塊，廣場還會完整嗎？':'先別急著合併。想像把兩塊綠色地板拿開再放回去，剩下的空位在哪裡？','想像一盒拼片正好鋪滿一塊。兩盒一樣多的拼片，可以寫成「盒數 × 每盒的片數」嗎？'],
  rotate:[s.phase==='fit'?'現在拼片是'+(s.rotation?'直':'橫')+'的。'+(rect?'還有一個空位，':'')+'先對照長邊方向，不合就按「轉 90°」。':'把一本書橫放，再直放。書封的大小改變了嗎？想一想，交換長和寬會發生什麼事？','試著把橫的 3 × 4 格轉成直的 4 × 3 格。轉動時，有格子掉出去嗎？'],
  power:['平方就是一個數乘上自己。把 (a＋b) 寫兩遍相乘。第一個括號的 a 除了乘 a，還要乘誰？','沿著方格看。上排有兩塊，下排也有兩塊。你能把每塊的長乘寬都寫出來嗎？'],
  variable:[t?'拖動滑桿，兩段合起來一直是 10。哪種切法讓奶油色的面積最大？':'a 和 b 是兩段邊長的名字。先試著把它們想成 3 和 2，看大正方形每邊有幾格。','試著讓 a 多一格，b 少一格。整個正方形的邊長有變長嗎？'],
  same:['如果 a 跟 b 一樣長，四塊都會是正方形。你現在能找出四塊裡，哪些本來是長方形嗎？','試著想 a 和 b 都是 5。四塊各 25 格，只算綠色的兩塊夠嗎？'],
  total:['整座廣場也包含兩塊綠色地板。你可以先算全部，再想想該扣掉哪兩塊。','也可以反過來做。直接算出兩塊奶油色地板，和剛才相減的結果一樣嗎？'],
  example:['比如 a 是 3，b 是 2。把 3 個小格排成一列，排兩列會有幾格？','一塊有 6 格，旁邊還有一塊同樣大的。兩塊拼起來，你會用什麼算式？'],
  correct:['你提到了兩塊的面積。試著說明，為什麼它們方向不同，面積卻可以合併？','換個例子，a 是 4、b 是 1，你的想法還成立嗎？'],
  offtopic:['我陪你研究廣場的拼片。你想知道長寬怎麼看，還是想試一個例子？','不用提供個人資料。我們回到這一關，找找看還有哪些地方可以試。']
 }
 let k=intent==='stuck'||!Object.hasOwn(h,intent)?target:intent
 return h[k][Math.min(n,1)]
}
return {q,guess,response}
})()
