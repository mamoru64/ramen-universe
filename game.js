const gear=[
['大寸胴','pot',10,0.5,'寸胴デカくしただけかよ。骨ケチってんじゃねえぞ。底まで掻け、底まで！'],
['ライス炊飯器','rice',55,3,'海苔を沈めてる間に飯が来た。これだよ。あと青ガッパ置いてくれ。'],
['自動ゆで麺機','noodle',350,18,'硬め頼んだのに芯がバキバキ。生煮えと硬めの区別ぐらいつけろや。'],
['二号店','shop',2400,110,'二号店もう出すの？ 本店の夜のスープ、まだブレッブレだぞ。'],
['湯切りロボ','robot',2e4,800,'ロボが平ザル振ってる。テボの俺より麺線きれいでクソ腹立つ。'],
['全自動スープ工場','pot',2e5,7000,'はい出た、工場スープ。寸胴は客に見せるための加湿器かよ。'],
['無人家系都市','shop',2e6,6e4,'市内全部同じ味って文句言ったけど、深夜３時にこの濃度はありがたい。'],
['海底鶏油パイプライン','noodle',2e7,5e5,'蛇口から鶏油出た。俺、少なめって言ったよな？'],
['軌道上製麺所','robot',2e8,5e6,'無重力で平ザル使うなバカ。隣の衛星まで麺飛んできたぞ。'],
['月面セントラルキッチン','shop',3e9,7e7,'月で炊いて全地球に配送？ 地球規模で家系名乗るのやめろ。'],
['太陽直火寸胴','pot',5e10,1e9,'太陽で炊くと骨の出方が違う。夕方のド乳化、あれは反則。'],
['銀河湯切りアーム','robot',1e12,2e10,'天の川が濁ったと思ったら茹で湯かよ。替えろや。'],
['超新星炊飯炉','rice',2e13,4e11,'米が立ってる。隣の恒星が一個消えたけど、米が立ってる。'],
['時空替え玉装置','clock',5e14,1e13,'昨日食った麺が明日届いた。だから家系で替え玉やるなっつってんだろ。'],
['多元宇宙のれん分け','shop',1e16,2e14,'別宇宙の自分に聞いたけど、向こうの本店のほうが旨いらしいぞ。'],
['無限増殖どんぶり','bowl',2e17,4e15,'空間の隙間という隙間が豚骨で埋まってる。これでようやく濃いめだな。']]
const skills=[['平ザルさばき','noodle',5,'手作業 ×1.1','テボやめたのか。麺がほぐれてると鶏油がよく絡むね。'],['カエシの調合','bowl',120,'手作業 ×1.1','醤油が立って一気に飯が進む。薄いとか言ってすまんかった。'],['鶏油の抽出','pot',1200,'自動提供 ×1.1','丼が来た瞬間に鶏が香った。これなら今度は多めで。'],['燻製チャーシュー','shop',1e4,'一杯の売上 ×1.1','燻香がスープに移る頃が一番うまい。端っこの肉、飯にのせて売ってくれ。']]
const stages=[[0,'新規開店'],[100,'地元の人気店'],[3000,'行列の名店'],[1e5,'全国制覇'],[1e7,'地球家系化'],[2e8,'宇宙進出'],[1e11,'太陽系制覇'],[1e14,'銀河の総本山'],[1e17,'全宇宙家系化'],[1e18,'宇宙崩壊']]
const chatter=[
['駅前の新店、どこ出身？ 看板に「横浜」って書く前に、まずそこ教えてくれ。','開店日から海苔がスープに秒で溶ける。これじゃ飯巻けねえだろうが。','全部普通で頼んだ。短い麺はいい。けどこの豚骨の薄さ、骨にお湯かけただけか？','鶏油がぬるい。最初のひと口でテンション下げてどうすんだよ。','初日で決めつけるのは早い。寸胴が育つまで通うわ。'],
['店の裏にガラの箱積んであったぞ。ちゃんと炊いてるなら一回行くか。','海苔に鶏油吸わせて豆板醤ちょい乗せ。ライス小にした俺がバカだった。','やわめ頼んだら店主が嬉しそうにした。分かってんじゃん。','油多め売り切れかよ。開店からまだ３０分だぞ。','昼と夜で別物。閉店間際の骨のざらつきがたまんねえ。'],
['工場の中にカウンター置いて店炊きって、屁理屈こねんな。','無人でも飯のおかわりは目を合わせずに済む。正直助かる。','機械のくせにロットの最後だけ柔らかいの何なんだよ。','自動で完飲判定して拍手すんのやめてくれ。','昔はブレが楽しみだったのに。今日も悔しいくらい旨い。'],
['宇宙全部が店内だから店炊き？ ふざけんな。','米おかわりしたら惑星ごと来た。加減を覚えろ。','光速で運んでも伸びてる。茹で時間に相対性理論入れたか？','星が見えない。全部鶏油の粒だこれ。','宇宙の果てまで来て外待ち４０人。先に食券買うの？']]
const key='iekei-universe-v1'
function fresh(loop=0){return {n:0n,yen:0n,rem:0,g:gear.map(()=>0),s:[0,0,0,0],log:[],loop,t:Date.now(),audio:false}}
let a=fresh();try{a=JSON.parse(localStorage.getItem(key))||a}catch{}
// Legacy saves stored fractional bowls. Keep the remainder in 1/2000 bowls.
const whole=x=>typeof x!=='number'?BigInt(x):BigInt(Math.floor(x))
if(typeof a.n==='number')a.rem=Math.floor((a.n%1)*2000)
a.n=whole(a.n);a.yen=whole(a.yen)
const extras=[
 ['宇宙おかわり','宇宙複製釜','pot','おかわりってライスの話だよ。宇宙ごと増やすバカがいるか。'],
 ['因果逆転','因果逆転寸胴','clock','食券買う前に丼下げられた。回転率しか頭にねえのか。'],
 ['次元開通','高次元平ザル','noodle','四次元方向に湯切りすんな。実家の天井から降ってきたぞ。'],
 ['法則消滅','物理法則製麺機','robot','光速は超えられるのに、なんで麺の長さは変えねえんだよ。'],
 ['時間再炊き','永劫継ぎ足し釜','pot','創業より古いスープって何だよ。ちょっと飲ませてくれ。'],
 ['概念侵食','概念海苔巻き機','rice','ライスという概念を海苔で巻いたら、もう白飯だけじゃ食えなくなった。'],
 ['虚無出店','虚無の直系店','shop','何もないはずの場所に先客いた。しかも俺より古参。'],
 ['無限増設','無限分割炉','star','無限に分裂するならチャーシューも増やせや。なんで一枚なんだよ。']]
const first=10n**18n,step=100000000n,end=first*step**BigInt(a.loop)
stages.pop()
for(let stage of stages)stage[0]=BigInt(stage[0])
for(let i=0,base=first;i<a.loop*2;i++,base*=10000n){
 let [title,name,k,msg]=extras[i%extras.length],suffix=i<extras.length?'':'・第'+(1+Math.floor(i/extras.length))+'層'
 stages.push([base,title+suffix])
 gear.push([name+suffix,k,base,base/4n,msg])
}
stages.push([end,'宇宙崩壊'])
a.g=gear.map((_,i)=>a.g[i]||0)
const limits=[24,16,8,5].map((n,i)=>n+[11,8,4,3][i]*a.loop)
let tab=0,ctx,timer,fin=false,last=Date.now(),lastTalk=0,idx=0,seen=-1
function save(){a.t=Date.now();try{localStorage.setItem(key,JSON.stringify(a,(_,v)=>typeof v==='bigint'?String(v):v))}catch{toast('保存できません。ブラウザの設定をご確認ください')}}
const units=['','万','億','兆','京','垓','秭','穣','溝','澗','正','載','極','恒河沙','阿僧祇','那由他','不可思議','無量大数']
function fmt(x){
 let digits=String(x),u=Math.floor((digits.length-1)/4)
 if(!u)return x.toLocaleString('ja-JP')
 if(u>=units.length)return digits[0]+'.'+digits.slice(1,4)+'e'+(digits.length-1)
 let len=digits.length-u*4,dec=digits.slice(len,len+2).replace(/0+$/,'')
 return digits.slice(0,len)+(dec?'.'+dec:'')+units[u]
}
const pow=(b,n)=>BigInt(b)**BigInt(n),mult=()=>pow(2,a.loop)
const quality=[
 ['店主の熟練度','noodle',8,'平ザルの扱い','麺が一本ずつほぐれて鶏油がよう絡む。大将、腕上げたな。','硬めって注文したら粉の塊が出てきた。平ザルで何してんだよ。'],
 ['店内設備の品質','pot',15,'火力と温度管理','丼まで熱々。海苔を飯に巻いて戻ってきても、まだ鶏油が香ってる。','スープぬるっ。寸胴増やす前に丼ぐらい温めとけよ。'],
 ['ロボの性能','robot',2000,'湯切りの精度','ロボが麺の状態見て湯切り変えてる。俺のやわめ、覚えてたのか。','ロボの湯切りが甘い。最後のロットだけスープが薄いぞ。'],
 ['工場の研究','shop',20000,'出汁の再現性','工場炊きでこの骨の厚みかよ。悔しいから明日もう一回確かめる。','工場に切り替えてから醤油ばっか尖って豚がいねえ。骨どこやった？']]
invasion.init();a.greeted??=0;a.visitIndex??=0;
a.q??=[0,0,0,0]
// The first four levels belong to this shop. Recipe levels survive a new universe.
const research=[
 ['豚骨','pot',35,'ゲンコツの割り方','骨の厚みが舌に残る。今日はライスにスープかけていい？','豚は出てる。めちゃくちゃ出てる。でも醤油どこ行った？'],
 ['カエシ','bowl',45,'生醤油の火入れ','醤油のキレが豚の甘さを引っ張り出す。これだよ。','醤油だけ先にゴールしちまったぞ。骨をもっと炊いてくれ。'],
 ['鶏油','star',160,'低温抽出','ひと口目の鶏の香りが、麺をすすった後もちゃんと戻ってくる。','鶏油で麺が滑ってスープが絡まねえ。加水、見直してみろよ。'],
 ['製麺','noodle',220,'短尺の平打ち麺','短い麺、噛み切ったところでちょうど飯が欲しくなる。','こんなにいい麺なんだ。鶏油の香りも乗せてくれ。'],
 ['チャーシュー','bowl',700,'吊るし焼き','肉をどけた後のスープにまで燻香が移ってる。そこに飯だ。','肉ばっかで箸休めがねえぞ。青菜をくれ。'],
 ['海苔と青菜','rice',850,'ほうれん草の茹で加減','豚の脂を吸ったほうれん草、海苔で巻いたら飯が消えた。','この海苔で巻くには肉が寂しいんだよなあ。']
]
const pairNames=['豚の厚みと醤油のキレ','鶏油の絡む麺','燻香と磯の香り']
const discoveries=[
 ['呼び戻し製法','熟成醤油の配合','地鶏の澄まし油','多段熟成','桜チップの燻製','有明海苔の火入れ'],
 ['分子乳化制御','カエシの精密滴下','香気分子の選別','自律変形切刃','芯温追跡炉','葉脈ごとの火入れ'],
 ['中性子星圧縮豚骨','暗黒物質醤油','恒星鶏油','時空圧延麺','超新星の炙り','銀河海苔'],
 ['因果を逆流する寸胴','未来から届く古醤油','重力を抜いた鶏油','次元をまたぐ麺','無限層のバラ肉','海の記憶を焼く'],
 ['宇宙誕生前の継ぎ足し','塩味の再定義','香りの永続化','麺という概念','肉の原型','緑の起源']
]
const products=quality.concat(research)
while(a.q.length<products.length)a.q.push(0)
const active=i=>i<2||i>=4||!!a.g[i+2]
const sum=xs=>xs.reduce((x,y)=>x+y,0)
function breakdown(q){
 const craft=3*sum(q.slice(0,4)),recipe=2*sum(q.slice(4))
 let harmony=0
 for(let i=4;i<q.length;i+=2)harmony+=2*Math.min(q[i],q[i+1])
 return {craft,recipe,harmony,total:40+craft+recipe+harmony}
}
const taste=(q=a.q)=>breakdown(q).total
function weakest(){return a.q.slice(0,4).findIndex((v,i)=>active(i)&&v===Math.min(...a.q.slice(0,4).filter((_,j)=>active(j))))}
const repeat=t=>t>=100?100+25*Math.floor((t-100)/50):t>=80?50:t>=60?25:0
const nextGoal=t=>t<60?60:t<80?80:t<100?100:150+50*Math.floor((t-100)/50)
let lab=false,previewPrice=null
const qualityScroll=[0,0]
function labHeader(list,t){
 const {craft,recipe,harmony}=breakdown(a.q),goal=nextGoal(t)
 let tip=document.createElement('div')
 tip.className='tip tasting'
 tip.innerHTML='<strong>美味しさ '+fmt(t)+'点</strong>　'+goal+'点で再来店 +'+repeat(goal)+'%<small>基本 40 ＋ 品質 '+craft+' ＋ 研究 '+recipe+' ＋ 相性 '+harmony+'</small><div class="labTabs"></div>'
 const nav=tip.querySelector('.labTabs')
 ;['店の品質','ラーメン研究'].forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.setAttribute('aria-pressed',lab===!!i)
  b.onclick=()=>{qualityScroll[+lab]=list.scrollTop;lab=!!i;render();list.scrollTop=qualityScroll[i]}
  nav.append(b)
 })
 let note=document.createElement('small')
 note.textContent=lab?'研究は次の宇宙にも継承。ペアの低い方が1段上がると相性＋2点。':'各強化で＋3点。設備を増やしても減点なし。'
 tip.append(note);list.append(tip)
}
function pairHeading(list,i){
 const p=document.createElement('div')
 p.className='pairHeading'
 p.textContent=pairNames[(i-4)/2]+'　相性 ＋'+2*Math.min(a.q[i],a.q[i+1])+'点'
 list.append(p)
}
function researchName(i,n){
 if(n<2)return products[i][3]
 return discoveries[Math.min(discoveries.length-1,Math.floor((n-2)/3))][i-4]
}
const scale=1000000n
if(!a.precision){a.rem=Math.round((a.rem||0)*500000);a.precision=true}
a.manual??=0
const boost=(value,n)=>value*pow(11,n)/pow(10,n)
// Equipment upgrades reward both specialists and a well-rounded kitchen.
const ramp=[1,2,4,8,18,42,95,200,380,650,1000,1500,2100,2900,3900,5200]
const milestones=[5,10,25,50,100,150,200]
const ranks=n=>milestones.filter(m=>m<=n).length
const stamps=(g=a.g)=>g.reduce((r,n)=>r+ranks(n),0)
function rate(g=a.g,t=taste()){
 let base=0n
 for(let i=0;i<g.length;i++){
  const n=g[i];if(!n)continue
  const unit=gear[i][3],r=ranks(n)
  const divisor=i<16?BigInt(ramp[i]):200n*BigInt(i-15)
  base+=(unit===0.5?scale/2n:BigInt(unit)*scale)*BigInt(n)*pow(3,r)/(pow(2,r)*divisor)
 }
 return boost(base*mult()*BigInt(100+repeat(t))*BigInt(100+stamps(g))/10000n,a.s[2])
}
function showRate(v){
 let b=v/scale,dec=String(v%scale).padStart(6,'0').slice(0,3).replace(/0+$/,'')
 return fmt(b)+(b<10000n&&dec?'.'+dec:'')
}
const hit=()=>boost(mult()*scale+rate()*8n/100n,a.s[0]+a.s[1])
const price=(under=invasion.active(),t=taste())=>invasion.unit(boost(900n+18n*BigInt(t-40),a.s[3]),under)
const level=()=>stages.findLastIndex(s=>s[0]<=a.n)
function produce(ms){let z=rate()*BigInt(Math.max(0,Math.min(86400000,ms)))+BigInt(a.rem||0);a.rem=Number(z%(1000n*scale));return z/(1000n*scale)}
function tap(){let z=hit()+BigInt(a.manual);a.manual=Number(z%scale);return z/scale}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2500)}
function beep(f){if(!a.audio)return;try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),v=ctx.createGain();o.type='square';o.frequency.value=f;o.frequency.setValueAtTime(f*1.5,ctx.currentTime+.05);v.gain.value=.035;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.17);o.connect(v).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.18)}catch{}}
function voice(msg,n){if(msg){a.log.unshift([msg,n,fmt(a.n)]);a.log.length=Math.min(60,a.log.length)}
let [q,i]=a.log[0];$('quote').textContent=q;$('author').textContent=regulars[i].name;portrait($('face'),i);lastTalk=Date.now()}
function talk(){if(invasion.guest()||visitorTalk())return;let n=idx++%5
if(idx%3===0){
 const uneven=research.findIndex((_,j)=>a.q[j+4]-a.q[(j^1)+4]>=3)
 if(uneven>=0)return voice(research[uneven][5],uneven%5)
}
if(idx%2===0&&(a.q.slice(0,4).some(Boolean)||a.g[4])){
 let i=weakest()
 if(taste()<60||a.q[i]===0)return voice(quality[i][5],i)
 if(taste()>=80)return voice(['海苔増しで頼んだのに飯が足りねえ。明日も来る。','一口目は醤油が立つのに、飲み込む頃には豚が追い越す。これだよ。','銀河のどの支店でもこの味ならもう文句ねえわ。','今日の鶏油、甘いなあ。家まで唇に香りが残ってる。','前の宇宙より旨い。認めるよ。'][a.n<2e8&&n===2?0:a.loop===0&&n===4?1:n],n)
}
if(a.n>=first&&n%2===0)return voice(['上限突破？ こっちはまだ一杯目の海苔が届いてねえよ。','前の宇宙はもっと醤油が立ってた。レシピ変えた？','何周しても普通で頼むのが一番だな。'][n/2],n)
voice(chatter[a.n>=2e8?3:a.g[5]?2:a.n>=100?1:0][n],n)}
function gain(v,under=invasion.active()){
 if(fin||!v)return
 let old=a.n;a.n+=v;if(a.n>end)a.n=end
 a.yen+=(a.n-old)*price(under)
 if(a.n>=end)return finish()
 if(a.n>=first&&level()!==seen){
  let i=level()-9
  voice(extras[i%extras.length][3],i%5)
  if(seen>=0){render();toast('限界突破！ '+gear[16+i][0]+' 解放')}
 }
}
function update(){invasion.show();showPrep();let l=level(),[start,name]=stages[l],goal=stages[l+1]?.[0]||end
$('total').textContent=fmt(a.n);$('money').textContent=fmt(a.yen);$('rate').textContent=showRate(rate());if($('power'))$('power').textContent='+'+showRate(hit())+' 杯'
let t=taste(),goalTaste=nextGoal(t)
$('score').textContent=fmt(t)+'点'
$('flavor').title='美味しさ '+t+'点　次の再来店ボーナスまで '+(goalTaste-t)+'点'
$('flavorBar').style.width=(100*t/goalTaste)+'%'
if(tab===2&&previewPrice!==price())return render()
$('value').textContent='一杯 '+fmt(price())+'円'
$('returning').textContent='再来店 +'+repeat(t)+'%'
if(l!==seen){if(seen>=0)toast(name+'！');seen=l;$('level').innerHTML='<b>Lv.'+(l+1)+'</b>'+name;}
showKitchen()
$('goal').textContent=l===stages.length-1?'完売':'次まで '+fmt(goal-a.n)+' 杯';$('bar').style.width=(l===stages.length-1?100:Number((a.n-start)*10000n/(goal-start))/100)+'%'
for(let b of $('list').querySelectorAll('button[data-cost]'))b.disabled=a.yen<BigInt(b.dataset.cost)||fin}
const tabs=['equipment','training','quality'],positions=[0,0,0]
let bulk=1
function cost(i,n){
 let base=BigInt([gear,skills,products][tab][i][2])
 if(tab===2)return base*pow(i<4?16:10,n)*900n
 if(tab===1)return base*pow([3,4,12,50][i],n)*900n
 let d=pow(50,n);return ((base*pow(59,n)+d-1n)/d)*900n
}
function render(){
 let list=$('list'),y=list.scrollTop;list.innerHTML=''
 let rows=[gear,skills,products][tab],owned=[a.g,a.s,a.q][tab]
 let t=taste()
 if(tab===2){previewPrice=price();labHeader(list,t)}
 rows.forEach(([name,k,base,inc],i)=>{
 if(tab===2){
  if((i>=4)!==lab)return
  if(lab&&i%2===0)pairHeading(list,i)
 }
 let locked=tab===2?!active(i):tab===0&&(i>=16?a.n<base:i>=3&&!a.g[i-1])
 let count=owned[i],limit=tab===1?limits[i]:Infinity
 let nextRank=milestones.find(m=>m>count)
 let qty=Math.min(!tab&&bulk===-1?(nextRank?nextRank-count:1):bulk===-1?1:bulk,limit-count),c=0n
 for(let j=0;j<qty;j++)c+=cost(i,count+j)
 let desc,gainLine="",effect=""
 if(locked)desc=tab===2?gear[i+2][0]+'で解放':i>=16?fmt(base)+'杯で解放':a.g[i-2]||i===3?gear[i-1][0]+'で解放':'前の設備で解放'
 else if(tab===2){
  let next=a.q.slice();next[i]+=qty
  const target=taste(next),extra=breakdown(next).harmony-breakdown(a.q).harmony
  const under=invasion.active(),profit=price(under,target)-price(under,t)
  desc=lab?researchName(i,count):inc
  gainLine='味 +'+(target-t)+'点'+(extra?'（相性 +'+extra+'込み）':'')+'　1杯 +'+fmt(profit)+'円'
  if(repeat(target)>repeat(t))effect='再来店 +'+repeat(t)+'% → +'+repeat(target)+'%'
 }else if(tab===1)desc=inc+' / 回'
 else if(!locked){
  let next=a.g.slice();next[i]+=qty
  let delta=rate(next,t)-rate()
  desc=(delta<0n?'−':'+')+showRate(delta<0n?-delta:delta)+' 杯/秒'

 }
 let el=document.createElement('article')
 el.innerHTML='<canvas></canvas><div><strong>'+(locked&&!tab?'？？？':name)+'</strong>'+(locked?'':'<i>'+(tab?'Lv.':'×')+count+(tab===1?'/'+limit:'')+'</i>')+'<small class="'+(locked?'':'mint')+'">'+desc+'</small></div>'
 if(gainLine){
  const details=el.querySelector('div')
  details.insertAdjacentHTML('beforeend','<small class="mint gainLine">'+gainLine+'</small>')
  if(effect)details.insertAdjacentHTML('beforeend','<small class="gold">'+effect+'</small>')
 }
 if(!locked&&!tab&&nextRank){
  let caption=document.createElement('small')
  caption.className='rankHint'
  caption.textContent='保有'+nextRank+'で生産 ×1.5'
  if(count+qty>=nextRank)caption.classList.add('gold')
  el.querySelector('div').append(caption)
 }
 icon(el.firstChild,locked?'lock':k)
 if(locked)el.className='locked'
 else if(!qty)el.insertAdjacentHTML('beforeend','<span class="gold">極めた</span>')
 else{
 let b=document.createElement('button');b.dataset.cost=c;b.textContent=(qty>1?'×'+qty+' ':'')+'¥'+fmt(c);b.title=c.toLocaleString()+'円';b.setAttribute('aria-label',name+'を'+qty+'回購入 '+b.title)
 b.onclick=()=>{
  if(fin||a.yen<c)return
  a.yen-=c;owned[i]+=qty;beep(660)
  let delta=taste()-t
  if(tab===2&&i>=4&&delta>2*qty){
   const praise=['骨の厚みと醤油のキレが拮抗してる。これだよ、これ。','麺を持ち上げた瞬間に鶏油が香る。もう一回すすらせろ。','肉の燻香が残ってるうちに海苔で青菜を巻いて食う。最高だろ。']
   voice(praise[Math.floor((i-4)/2)],i%5)
  }else if(tab===2||(!count&&i<16))voice(rows[i][4],i%5)
  toast(!tab&&nextRank&&count+qty>=nextRank?name+' 増強！ 全店 +'+stamps()+'%':name+' '+(delta?'美味しさ '+(delta>0?'+':'')+delta+'点':'×'+qty+' 購入'))
  render();save()
 };el.append(b)}
 list.append(el)})
 list.scrollTop=y;update()
}
function choose(i){if(i&&bulk===-1){bulk=1;$('bulk').textContent='購入 ×1'}positions[tab]=$('list').scrollTop;tab=i;tabs.forEach((k,j)=>$(k).classList.toggle('on',j===i));render();$('list').scrollTop=positions[i]}
tabs.forEach((k,i)=>$(k).onclick=()=>choose(i))
$('flavor').onclick=()=>choose(2)
$('bulk').onclick=()=>{bulk=bulk===1?10:!tab&&bulk===10?-1:1;$('bulk').textContent=bulk===-1?'節目まで':'購入 ×'+bulk;render()}
$('serve').onclick=e=>{if(fin)return;beep(300+Math.random()*50);let v=tap(),now=Date.now();settle(last,now);last=now;if(fin)return;invasion.defend(now);gain(v);update();kitchen.feed(v,true);if(!kitchen.moving()||fin)return
let p=document.createElement('span');p.className='pop';p.textContent='+'+fmt(v);p.style.left=38+Math.random()*14+'%';p.style.top='52%';$('serve').append(p);setTimeout(()=>p.remove(),900)}
function sound(){ $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(a.audio?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';$('sound').setAttribute('aria-pressed',a.audio)}
$('sound').onclick=()=>{a.audio=!a.audio;sound();beep(460);save()}
function modal(html){$('modal').innerHTML=html+'<button class="small" id="close">閉じる</button>';$('close').onclick=()=>$('modal').close();$('modal').showModal();$('modal').scrollTop=0}
$('voice').onclick=reviewHistory
function reset(n){fin=true;let album=n?a.album:0,motion=a.motion,rep=a.rep,recipes=a.q.slice(4);a=fresh(n);if(n){a.rep=rep;a.q=[0,0,0,0,...recipes]}if(n)a.motion=motion;a.album=album;save();location.reload()}
$('config').onclick=()=>{modal('<h2>営業の手引き</h2><p>丼をタップして一杯提供。累計100杯から外宇宙の軍勢が襲来します。「宇宙評判」で迎撃条件を確認できます。今の売上は一杯 '+fmt(price())+'円。まずは10杯分で大寸胴を買おう。</p><p>設備は一つ買うと次が解放。自動提供の毎秒杯数の8％が手作業にも加算される。修業は1回につき対象が1.1倍。端数は次回に持ち越し。購入 ×1 で10回分、設備ではもう一度押すと次の節目までまとめて買える。</p><p>同じ設備の保有数を5・10・25・50・100・150・200と買い足すたびに、その設備の生産力が1.5倍。節目を一つ達成するごとに全店の自動提供にも1％ずつ加算。購入前の増加量はこの効果を含む。</p><p>美味しさは40点から上限なし。店の品質は1段＋3点。ラーメン研究は1段＋2点に加え、ペアで揃った段数ごとに＋2点。研究と相性は宇宙崩壊後も残る。店の品質は新しい店で鍛え直そう。</p><p>1点ごとに基本単価が18円上がる。再来店で自動提供が60点で25％、80点で50％、100点で100％増える。以降は50点ごとに25％ずつ加算。ゲージは次の節目までの達成率。</p><p>累計'+fmt(end)+'杯で宇宙崩壊。現在 '+(a.loop+1)+' 周目、提供倍率 ×'+fmt(mult())+'。周回ごとに崩壊ラインは1億倍になり、設備が2種類増え、修業上限も上がる。</p><small>このブラウザに自動保存。留守中は最大24時間分を加算。口コミはすべて創作です。</small><button class="small" id="motion">厨房の動き</button><button class="small" id="erase">最初から</button>')
const label=()=>{$('motion').textContent='厨房の動き '+(kitchen.moving()?'ON':'OFF');$('motion').setAttribute('aria-pressed',kitchen.moving())}
label();$('motion').onclick=()=>{a.motion=!kitchen.moving();kitchen.refresh();label();save()}
$('erase').onclick=()=>{modal('<h2>記録を消しますか？</h2><p>周回を含む全記録が消えます。</p><button id="yes" class="buy">記録を消す</button>');$('yes').onclick=()=>reset(0)}}
function finish(){if(fin)return;fin=true;showKitchen();save();$('modal').close();let el=$('serve');el.classList.add('doom');let sky=document.createElement('div');sky.style='position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,1fr);align-content:center';el.append(sky)
let j=0,id=setInterval(()=>{let c=document.createElement('canvas');icon(c,'bowl');c.style='width:100%;height:auto';sky.append(c);if(++j===96){clearInterval(id);sky.animate([{transform:'scale(1)'},{transform:'rotate(400deg) scale(0)'}],{duration:1600,fill:'forwards'});beep(90)}},12)
setTimeout(()=>{el.innerHTML='<strong style="font-size:28px">宇宙崩壊</strong><br>営業記録を見る';el.onclick=ending;ending()},3100)}
function ending(){modal('<h2 class="gold">宇宙崩壊　完売御礼</h2><p>累計'+fmt(end)+'杯。最後の空間を海苔が塞ぎ、全宇宙は一つの丼に潰れた。</p><p>暗闇の向こうから声がする。</p><p>「……で、ここってどこ出身？」</p><p class="mint">次の崩壊は '+fmt(end*step)+'杯。設備2種追加・修業上限突破！ 研究と相性の合計＋'+(breakdown(a.q).recipe+breakdown(a.q).harmony)+'点を継承。</p><button class="buy" id="again">新宇宙で開店（提供力 ×'+fmt(mult()*2n)+'）</button>');$('again').onclick=()=>reset(a.loop+1)}
// A batch fixes its yield at the start. Closing the app never forfeits a finished batch.
const recipes=[
 ['鶏油の小仕込み','15分',900,450],
 ['燻製チャーシュー','2時間',7200,2400],
 ['夜通し炊きの豚骨','8時間',28800,7200]
]
const prepYield=i=>rate()*BigInt(recipes[i][3])/scale
function prepTime(){
 let s=Math.max(0,Math.ceil((a.batch.until-Date.now())/1000))
 return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function showPrep(){
 let b=a.batch,ready=b&&Date.now()>=b.until
 $('batch').disabled=fin
 $('batch').classList.toggle('ready',!!ready)
 $('batchLabel').textContent=!b?'仕込みを選ぶ':ready?'仕込み完了！':prepTime()
 $('stamp').textContent='全店 +'+stamps()+'%'
 if($('remaining')&&b)$('remaining').textContent=ready?'仕込み完了。受け取れます。':'残り '+prepTime()
 if($('take'))$('take').disabled=!ready||fin
}
function openPrep(){
 if(fin)return
 const b=a.batch
 if(b){
  modal('<h2>'+recipes[b.id][0]+'</h2><p id="remaining"></p><p>追加提供 <strong class="gold">'+fmt(BigInt(b.amount))+' 杯</strong></p><button class="buy" id="take" disabled>受け取る</button>')
  $('take').onclick=()=>{
   if(fin||a.batch!==b||Date.now()<b.until)return
   $('modal').close();delete a.batch
   const v=BigInt(b.amount)
   gain(v);update();save();beep(770)
   if(!fin)toast('仕込みで '+fmt(v)+' 杯追加！')
  }
  showPrep();return
 }
 modal('<h2>次の仕込み</h2><p>'+(rate()?'仕込み中も通常営業。開始時の自動提供をもとに追加の杯数が決まります。':'大寸胴などの設備を買うと仕込みを始められます。')+'</p><div id="recipes"></div><small>一度に一品。閉じている間も進み、完成後はいつでも受け取れます。</small>')
 recipes.forEach(([name,time,seconds],id)=>{
  let button=document.createElement('button')
  button.className='recipe'
  button.disabled=!rate()
  button.innerHTML='<span>'+name+'<small>'+time+'</small></span><strong class="gold">+'+fmt(prepYield(id))+'杯</strong>'
  button.onclick=()=>{
   if(fin||a.batch||!rate())return
   a.batch={id,until:Date.now()+seconds*1000,amount:String(prepYield(id))}
   $('modal').close();save();showPrep();toast(name+' 開始！')
  }
  $('recipes').append(button)
 })
}
$('batch').onclick=openPrep
// Credit the exact active part of an invasion, including when the tab was suspended.
function settle(from,now){
 const stop=Math.min(now,from+86400000)
 const cut=a.raid?Math.max(from,Math.min(stop,a.raid.until)):from
 let during=produce(cut-from)
 gain(during,true)
 invasion.expire(now)
 const after=fin?0n:produce(stop-cut)
 gain(after,false)
 return during+after
}
function tick(){
 if(fin)return
 const now=Date.now(),cooked=settle(last,now)
 last=now
 invasion.check(now)
 kitchen.feed(cooked)
 if(!fin&&!a.raid&&now-lastTalk>13000&&a.n>0)talk()
 update()
}
$('cycle').textContent=(a.loop+1)+'周目　崩壊ライン '+fmt(end)+'杯'
if(a.log.length)voice();else talk();sound();let bonus=settle(a.t,last);if(a.n>=end)finish();else if(bonus>=1)toast('留守中に '+fmt(bonus)+' 杯提供！')
render();save();setInterval(tick,150);setInterval(save,3000);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{tick();save()})
