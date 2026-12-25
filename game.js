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
const operations=[
 ['平ザルさばき','noodle',5,'湯切り','湯切り一発で麺がほぐれてる。平ザルの音で腹が減るわ。'],
 ['盛り付け','bowl',120,'具材の配膳','早いのに海苔が三枚きっちり立ってる。見事だな。'],
 ['ロット管理','clock',1200,'同時調理','六人で来て全員一緒に食い始められたの、初めてだよ。']
]
const shop=[
 ['カウンター増席','shop',40,'自動提供','隣の肘が当たらない。やっとニンニクに手が届く。'],
 ['店舗の拡張','shop',800,'自動提供','店内待ちが全員座れる。雨の日は助かるわ。'],
 ['店内設備の品質','pot',15,'火力と温度管理','丼まで熱々だ。最後の一口まで鶏油が香る。'],
 ['ロボの性能','robot',2000,'湯切りの精度','ロボのくせに俺のやわめ覚えてるじゃねえか。'],
 ['工場の研究','pot',20000,'出汁の再現性','工場炊きでこの骨の厚みか。明日も来るわ。']
]
// Indices are permanent save IDs. Rows: name, icon, price, label, initial cap,
// price factor, extra levels per collapse, explanation.
const perks=[
 ['早建て工法','clock',500,'建設速度',20,30,4,'Lv.10まで＋0.5倍、以降＋0.1倍。工務店の倍率は別に乗る。'],
 ['反復稽古','noodle',700,'修行速度',20,30,4,'Lv.10まで＋0.5倍、以降＋0.1倍。始まりの寸胴の倍率は別に乗る。'],
 ['建設班の増員','shop',8000,'同時建設',8,100,1,'異なる設備や改装を並行して建設。'],
 ['弟子の育成','face',12000,'同時修行',8,100,0,'調理3種と仕込み研究6種を並行。9枠を超えた分は1枠につき修行速度＋20％。'],
 ['技の限界突破','star',30000,'調理上限',16,80,2,'平ザル・盛り付け・ロット管理の上限をそれぞれ拡張。'],
 ['夜間営業','clock',50000,'留守上限',18,50,0,'留守中も最大7日分まで自動提供。'],
 ['二丁平ザル','noodle',1800,'秒産連動',12,24,2,'毎秒の自動提供数のうち、1タップに加わる割合を増やす。'],
 ['棟梁の掛け声','shop',120000,'建設短縮',10,70,1,'丼をタップするたび、すべての建設の残り時間を短縮。千手平ザルと加算。'],
 ['味の組み立て','star',4000,'相性',12,40,2,'仕込み研究のペア1組・1段あたりの美味しさ。始まりの寸胴の倍率を含む。ペアごとに合計し端数切り捨て。'],
 ['圧力寸胴','clock',3500,'仕込み速度',12,32,1,'時間制の仕込みを加速。仕込み中の残り時間にも適用。'],
 ['追い炊き','pot',6000,'仕込み報酬',15,45,3,'次に始める時間制の仕込みから追加提供数が増える。'],
 ['深夜の行列','rice',9000,'留守中',15,55,2,'画面を閉じている間やバックグラウンドでの自動提供数が増える。'],
 ['迎撃の号令','bowl',2500,'迎撃力',6,80,0,'1タップあたりの合計。号令に千手平ザルの倍率を掛けてから勲章分を加算。'],
 ['鉄壁の暖簾','shop',12000,'減収軽減',10,65,0,'侵略中の売上減少率を1段につき2ポイント軽減。勲章と加算。'],
 ['援軍の出前','robot',25000,'撃退短縮',10,90,1,'1勢力撃退ごとにすべての建設・修行を短縮。銀河のれん分けと加算。'],
 ['宇宙の口コミ','face',80000,'評判1点',8,100,1,'評判1点あたりの売上ボーナス。これまでに撃退した分も対象。']
]
const perkMenus=[['建設・修行',0,1,2,3],['職人',4,6,7,8],['営業',5,9,10,11],['迎撃',12,13,14,15]]
// Stable save order. First three entries preserve the original gifts at rank one.
const lotBonus=r=>50*r
const potFactor=r=>1+3*r
const qualityPoints=r=>6+12*r
const branchBonus=r=>10*r
const branchTotal=()=>branchBonus(a.ranks[5])*a.rep.filter(v=>v>0).length
const specials=[
 ['並行宇宙工務店',r=>'建設枠 ＋'+2*r+'・建設速度 ×'+contractor(r),'別の宇宙の大工が、こっちの店も建ててくれる。'],
 ['始まりの寸胴',r=>'仕込み研究と相性・修行速度 ×'+(1+r),'宇宙が生まれる前から、スープを継ぎ足していた。'],
 ['千手平ザル',r=>'手作業 ×'+(1+2*r)+'・号令込みの迎撃 ×'+(1+r),'千本の腕、全部硬めでお願いします。'],
 ['無限ロット',r=>'自動提供 ＋'+lotBonus(r)+'％','一玉上げるたび、隣の次元でも麺が上がる。'],
 ['時を煮込む釜',r=>'仕込み報酬 ×'+potFactor(r)+'・受取時まで生産力の伸びを反映','一晩炊いたら、隣の宇宙では百年経っていた。'],
 ['銀河のれん分け',r=>'評判1につき売上 ＋'+fameTenths(a.perks[15],r)/10+'％・撃退済みの勢力ごとに自動提供 ＋'+branchBonus(r)+'％','侵略してきた艦隊が、今では全艦うちの支店だ。'],
 ['職人の魂',r=>'品質1段で味 ＋'+qualityPoints(r)+'点・研究分を最大＋'+25*r+'%','工場のラインにも、親父の背中が見える。']
]
const stages=[[0,'新規開店'],[100,'地元の人気店'],[3000,'行列の名店'],[1e5,'全国制覇'],[1e7,'地球家系化'],[2e8,'宇宙進出'],[1e11,'太陽系制覇'],[1e14,'銀河の総本山'],[1e17,'全宇宙家系化'],[1e18,'宇宙崩壊']]
const chatter=[
['駅前の新店、どこ出身？ 看板に「横浜」って書く前に、まずそこ教えてくれ。','開店日から海苔がスープに秒で溶ける。これじゃ飯巻けねえだろうが。','全部普通で頼んだ。短い麺はいい。けどこの豚骨の薄さ、骨にお湯かけただけか？','鶏油がぬるい。最初のひと口でテンション下げてどうすんだよ。','初日で決めつけるのは早い。寸胴が育つまで通うわ。'],
['店の裏にガラの箱積んであったぞ。ちゃんと炊いてるなら一回行くか。','海苔に鶏油吸わせて豆板醤ちょい乗せ。ライス小にした俺がバカだった。','やわめ頼んだら店主が嬉しそうにした。分かってんじゃん。','油多め売り切れかよ。開店からまだ３０分だぞ。','昼と夜で別物。閉店間際の骨のざらつきがたまんねえ。'],
['工場の中にカウンター置いて店炊きって、屁理屈こねんな。','無人でも飯のおかわりは目を合わせずに済む。正直助かる。','機械のくせにロットの最後だけ柔らかいの何なんだよ。','自動で完飲判定して拍手すんのやめてくれ。','昔はブレが楽しみだったのに。今日も悔しいくらい旨い。'],
['宇宙全部が店内だから店炊き？ ふざけんな。','米おかわりしたら惑星ごと来た。加減を覚えろ。','光速で運んでも伸びてる。茹で時間に相対性理論入れたか？','星が見えない。全部鶏油の粒だこれ。','宇宙の果てまで来て外待ち４０人。先に食券買うの？']]
// Era chatter belongs to the first five regulars; make it collectible in
// the book without duplicating the texts in regulars.js.
regulars.forEach((g,i)=>{if(i<5)g.extra=chatter.map(era=>era[i])})
const key='iekei-universe-v1'
function fresh(loop=0){return {curve:2,n:0n,yen:0n,rem:0,g:gear.map(()=>0),log:[],loop,t:Date.now(),audio:false}}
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
// Even tiers are collapse thresholds. Place the other unlock halfway in log space.
// A save already in progress keeps its original thresholds through the next reset.
function tierGoal(tier,curve=2){
 const laps=BigInt(Math.floor(tier/2))
 // Successive pairs add 8, 12, 16, ... decimal orders.
 const extra=curve===2?2n*laps*(laps-1n+BigInt(tier%2)):0n
 return 10n**(18n+4n*BigInt(tier)+extra)
}
const currentCurve=a.curve??1
const first=tierGoal(0),end=tierGoal(2*a.loop,currentCurve),nextEnd=tierGoal(2*a.loop+2)
const previousEnd=a.loop?BigInt(a.previousEnd??tierGoal(2*a.loop-2,currentCurve)):0n
const nextGrowth=nextEnd/end
stages.pop()
for(let stage of stages)stage[0]=BigInt(stage[0])
for(let i=0;i<a.loop*2;i++){
 const base=tierGoal(i,currentCurve)
 let [title,name,k,msg]=extras[i%extras.length],suffix=i<extras.length?'':'・第'+(1+Math.floor(i/extras.length))+'層'
 stages.push([base,title+suffix])
 gear.push([name+suffix,k,base,base/4n,msg])
}
stages.push([end,'宇宙崩壊'])
a.g=gear.map((_,i)=>a.g[i]||0)
let tab=0,ctx,timer,fin=false,shopping=false,last=Date.now(),lastTalk=0,idx=0,seen=-1
const persistent=k=>k==='ops'||k==='food'||k==='perks'
function save(){a.t=fin?Date.now():last;try{localStorage.setItem(key,JSON.stringify(a,(_,v)=>typeof v==='bigint'?String(v):v))}catch{toast('保存できません。ブラウザの設定をご確認ください')}}
const units=['','万','億','兆','京','垓','秭','穣','溝','澗','正','載','極','恒河沙','阿僧祇','那由他','不可思議','無量大数']
// Exponent notation only needs the digit count and the first four digits.
// Converting a thousands-of-digits BigInt to a full decimal string on every
// tick / list row was a measurable slice of late-game update and render
// time, so estimate the digit count from the hex length (power-of-two
// radix conversions are cheap), fix it up against powers of ten, and divide
// once for the leading digits. The output is identical to the String() path.
const fmtHugeAt={13:10n**52n,18:10n**72n}
function fmt(x,unitLimit=units.length){
 if(typeof x==='bigint'&&fmtHugeAt[unitLimit]!==undefined&&x>=fmtHugeAt[unitLimit]){
  let d=Math.floor((x.toString(16).length-1)*Math.log10(16))+1
  while(10n**BigInt(d)<=x)d++
  while(10n**BigInt(d-1)>x)d--
  const lead=String(x/10n**BigInt(d-4))
  return lead[0]+'.'+lead.slice(1,4)+'e'+(d-1)
 }
 let digits=String(x),u=Math.floor((digits.length-1)/4)
 if(!u)return x.toLocaleString('ja-JP')
 if(u>=unitLimit)return digits[0]+'.'+digits.slice(1,4)+'e'+(digits.length-1)
 let len=digits.length-u*4,dec=digits.slice(len,len+2).replace(/0+$/,'')
 return digits.slice(0,len)+(dec?'.'+dec:'')+units[u]
}
// Write to the DOM only when the value actually changed. List rows are
// reused across renders and page switches, so most fields are unchanged
// on a repeat render; skipping the write avoids style/layout invalidation
// for dozens of rows at once.
const setText=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt}
const setHTML=(el,html)=>{if(el._html!==html){el._html=html;el.innerHTML=html}}
const setAttr=(el,name,value)=>{if(el.getAttribute(name)!==value)el.setAttribute(name,value)}
const setIcon=(canvas,kind)=>{if(canvas.dataset.sprite!==kind){canvas.dataset.sprite=kind;icon(canvas,kind)}}
const pow=(b,n)=>BigInt(b)**BigInt(n)
const mult=(loop=a.loop)=>1+loop/2
const halfUnits=()=>BigInt(mult()*2)
invasion.init();a.greeted??=0;a.visitIndex??=0;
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
const groups={g:gear,shop,ops:operations,food:research,perks}
const sum=xs=>xs.reduce((x,y)=>x+y,0)
// Migrate once. The old head chef level joins the flat strainer technique.
if(!a.ops){
 const q=a.q||[],s=a.s||[]
 a.ops=[(s[0]||0)+(q[0]||0),0,0]
 a.food=research.map((_,i)=>(q[4+i]||0)+([0,s[1],s[2],0,s[3],0][i]||0))
 a.shop=[0,0,q[1]||0,q[2]||0,q[3]||0]
 delete a.q;delete a.s
}
a.perks=perks.map((_,i)=>a.perks?.[i]??0)
const perkLimit=i=>Math.max(a.perks[i],perks[i][4]+a.loop*perks[i][6])
a.jobs??=[]
a.ranks=specials.map((_,i)=>a.ranks?.[i]??(a.special===i?1:0))
delete a.special
const unspent=()=>a.loop-sum(a.ranks)
// Keep early purchases meaningful without letting repeatable yen upgrades
// replace a rank earned by collapsing a universe. Work in integer units.
const taper=(v,knee,early,late)=>Math.min(knee,v)*early+Math.max(0,v-knee)*late
const recipePower=()=>1+a.ranks[1]
const handTenths=(v=a.perks[6])=>80+taper(v,4,10,2)
const workCut=(v=a.perks[7])=>taper(v,5,10,2)
const raidCut=(v=a.perks[14])=>taper(v,3,1000,200)
const potBonus=v=>taper(v,10,5,1)
const nightBonus=v=>taper(v,10,3,1)
const trainingOverflow=(v=a.perks[3],r=a.ranks[1])=>Math.max(0,v+evolution.extraSlots(r)-8)
const trainingBonus=(v,r)=>20*trainingOverflow(v,r)
const defense=(v=a.perks[12])=>(1+v)*(1+a.ranks[2])+medals.bonus('strike')
const fameTenths=(v=a.perks[15],r=a.ranks[5])=>(30+taper(v,3,10,2))*(1+r)
const famePercent=n=>n*fameTenths()/10
const pairTenths=(v=a.perks[8],r=a.ranks[1])=>(20+taper(v,4,10,1))*(1+r)
const pairPoints=v=>pairTenths(v)/10
const pairTaste=(x,y)=>Math.floor(pairTenths()*Math.min(x,y)/10)
const prepSpeed=(v=a.perks[9])=>100+taper(v,10,10,2)
const tapBuildCut=()=>evolution.tapCut()+workCut()
const craftPoints=()=>qualityPoints(a.ranks[6])
function breakdown(food=a.food,store=a.shop){
 const quality=sum(store.slice(2)),recipe=2*sum(food)*recipePower()
 let harmony=0
 for(let i=0;i<food.length;i+=2)harmony+=pairTaste(food[i],food[i+1])
 let craft=craftPoints()*quality+Math.floor((recipe+harmony)*Math.min(25,quality)*a.ranks[6]/100)
 const base=40+craft+recipe+harmony
 let farm=auditFarmOff()?0:farmTastePoints(base)
 let audit=Math.floor(base*auditTastePct()/100)
 let soup=Math.floor(base*soupTastePct()/100)
 let ally=auditNoAlly()?0:Math.floor(base*allyTastePct()/100)
 let event=Math.floor(base*eventTastePct()/100)
 let order=Math.floor(base*orderTastePct()/100)
 let recipePts=recipe,harmonyPts=harmony
 if(auditHalfTaste()){
  craft=Math.floor(craft/2);recipePts=Math.floor(recipe/2);harmonyPts=Math.floor(harmony/2)
  farm=Math.floor(farm/2);audit=Math.floor(audit/2);soup=Math.floor(soup/2);ally=Math.floor(ally/2);event=Math.floor(event/2);order=Math.floor(order/2)
 }
 return {craft,recipe:recipePts,harmony:harmonyPts,farm,audit,soup,ally,event,order,total:40+craft+recipePts+harmonyPts+farm+audit+soup+ally+event+order}
}
const taste=()=>breakdown().total
const repeat=t=>t>=100?100+25*Math.floor((t-100)/50):t>=80?50:t>=60?25:0
const nextGoal=t=>t<60?60:t<80?80:t<100?100:150+50*Math.floor((t-100)/50)
const limits=()=>[24,16,8].map((n,i)=>Math.max(a.ops[i],n+[11,8,4][i]*a.loop+5*a.perks[4]))
const hours=()=>24+8*a.perks[5]
const isBuild=k=>k==='g'||k==='shop'
const lane=k=>isBuild(k)?0:1
const slots=(l,v=a.perks[l+2])=>l?Math.min(9,1+v+evolution.extraSlots()):1+v+2*a.ranks[0]
const contractor=r=>1+1.5*r
const speed=(l,v=a.perks[l],r=a.ranks[l])=>{
 const base=10+taper(v,10,5,1)
 const special=l?(1+r)*(100+trainingBonus(a.perks[3],r))/100:contractor(r)
 return Number((base*special*(100+medals.bonus(l?'train':'build'))/1000).toFixed(6))
}
const occupied=l=>a.jobs.filter(j=>lane(j.k)===l).length
// Orders without a timing version were bought before the extended curve.
const workTiming=2
function duration(k,i,n,timing=workTiming){
 return totalDuration(k,i,n,1,timing)
}
function totalDuration(k,i,count,qty,timing=workTiming){
 if(!a.loop||k==='perks'||qty<=0)return 0
 const base=k==='g'?3+2*i:k==='shop'?10+5*i:k==='ops'?5+4*i:8+3*i
 const legacy=timing!==workTiming
 const tier=legacy?0:k==='g'?Math.floor(Math.max(0,i-3)**2/12):
  k==='shop'?3*i*i:k==='ops'?5*i*i:2*i*i
 const pace=speed(lane(k)),craft=isBuild(k)?evolution.artisan():1
 const span=extra=>Math.ceil(1000*(base+tier+extra)/pace/craft)
 let n=evolution.paid(k,i,count),ms=0
 const end=n+qty
 for(;n<end&&n<60;n++)ms+=span(2*n)
 if(legacy)return ms+(end-n)*span(120)
 // Each doubling adds 60 seconds for equipment, 120 for other work.
 // Group equal durations so MAX and the gauge sum exactly the billed steps.
 const step=k==='g'?1:2
 while(n<end){
  const band=Math.floor(Math.log2(n/60)),width=2**band
  const offset=n-60*width,block=Math.floor(offset/width)
  const size=Math.min(end-n,width-offset%width)
  ms+=size*span(120+step*(60*band+block))
  n+=size
 }
 return ms
}
function jobDuration(j,n){
 return duration(j.k,j.i,n,j.timing??1)
}
function remainingWork(j,now){
 const next=a[j.k][j.i]+1
 return Math.max(0,j.until-now)+totalDuration(j.k,j.i,next,j.left-1,j.timing??1)
}
function shortTime(ms){
 const minutes=Math.ceil(ms/60000)
 if(minutes<60)return clockText(ms)
 const hours=Math.floor(minutes/60)
 return hours>=24?Math.floor(hours/24)+'日'+hours%24+'h':hours+'h'+minutes%60+'m'
}
function clockText(ms){
 const s=Math.ceil(Math.max(0,ms)/1000)
 if(s>=3600){
  const h=Math.floor(s/3600),m=Math.floor(s/60)%60
  return (h>=24?Math.floor(h/24)+'日':'')+(h%24?h%24+'時間':'')+(m?m+'分':'')+(s%60?s%60+'秒':'')
 }
 return s>=60?Math.floor(s/60)+'分'+(s%60?s%60+'秒':''):s+'秒'
}
function perkValue(i,v){
 if(i<2)return '×'+Number(speed(i,v).toFixed(3))
 if(i<4)return slots(i-2,v)+'枠'+(i===3&&trainingBonus(v)?' ＋'+trainingBonus(v)+'%':'')
 return [5*v+'段増',24+8*v+'時間',handTenths(v)/10+'%',workCut(v)+'ms','+'+pairPoints(v)+'点',
  '×'+prepSpeed(v)/100,'+'+potBonus(v)+'%','+'+nightBonus(v)+'%',defense(v)+'回','−'+2*v+'pt',raidCut(v)/1000+'秒','+'+fameTenths(v)/10+'%'][i-4]
}
function researchName(i,n){
 if(n<2)return research[i][3]
 return discoveries[Math.min(discoveries.length-1,Math.floor((n-2)/3))][i]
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
// Apply fever once at each source of bowls. Sales follow the number served.
const rush=()=>auditNoFever()?1n:a.feverUntil?10n:1n
const rate=(...args)=>baseRate(...args)*rush()*(soupBuff()?2n:1n)
// One gear row's contribution to the base sum. Split out so render() can
// price a hypothetical purchase as an exact delta against the current
// parts instead of recomputing rate() over every gear row for every row
// of the equipment list (82 rows in a late save).
function gearTerm(i,n){
 if(!n)return 0n
 const unit=gear[i][3],r=ranks(n)
 const divisor=i<16?BigInt(ramp[i]):200n*BigInt(i-15)
 return (unit===0.5?scale/2n:BigInt(unit)*scale)*BigInt(n)*pow(3,r)/(pow(2,r)*divisor)
}
function baseRateParts(g=a.g,t=taste(),store=a.shop){
 let base=0n
 for(let i=0;i<g.length;i++)base+=gearTerm(i,g[i])
 const n=store[0]+store[1]
 const bonuses=BigInt(100+medals.bonus("auto"))*BigInt(100+lotBonus(a.ranks[3]))*BigInt(100+branchTotal())*BigInt(100+(auditNoRepeat()?0:repeat(t)))*BigInt(100+stamps(g))*BigInt(100+(auditNoBook()?0:bookBonus()))*BigInt(100+(auditFarmOff()?0:farmAutoBonus()))*BigInt(100+auditAuto())*BigInt(100+(auditNoAlly()?0:allyAutoPct()))*BigInt(100+eventAutoPct())*BigInt(100+orderAutoPct())
 return {base,bonuses,n}
}
const baseRateFrom=(base,bonuses,n)=>(a.supportUntil?2n:1n)*base*halfUnits()*bonuses*pow(5,n)/(2n*100n**11n*pow(4,n))
function baseRate(g=a.g,t=taste(),store=a.shop){
 const p=baseRateParts(g,t,store)
 return baseRateFrom(p.base,p.bonuses,p.n)
}
function showRate(v){
 let b=v/scale,dec=String(v%scale).padStart(6,'0').slice(0,3).replace(/0+$/,'')
 return fmt(b)+(b<10000n&&dec?'.'+dec:'')
}
const hitTerm=()=>halfUnits()*scale/2n+baseRate()*BigInt(handTenths())/1000n
const hitFrom=(term,opsSum)=>boost(term,opsSum)*BigInt(1+2*a.ranks[2])*BigInt(100+medals.bonus('hand'))/100n*rush()
const hit=(ops=a.ops)=>hitFrom(hitTerm(),sum(ops))
const price=(under=invasion.active(),t=taste())=>invasion.unit(900n+18n*BigInt(t-40),under)*BigInt(100+allySalePct())/100n*BigInt(100+eventSalePct())/100n
const level=()=>stages.findLastIndex(s=>s[0]<=a.n)
function produce(ms,offline=false){let z=rate()*BigInt(offline?100+nightBonus(a.perks[11]):100)/100n*BigInt(Math.max(0,Math.min(hours()*3600000,ms)))+BigInt(a.rem||0);a.rem=Number(z%(1000n*scale));return z/(1000n*scale)}
function tap(){medals.add("taps");if(auditNoTap())return 0n;let z=hit()+BigInt(a.manual);a.manual=Number(z%scale);return z/scale}
let toastMsg='',toastFirst=0
function toast(msg){
 const now=Date.now(),el=$('toast')
 if(!el.hidden&&msg===toastMsg)return // 同じ通知の連打で開きっぱなしにしない
 if(el.hidden||now-toastFirst>4000)toastFirst=now // 連続通知でも最長4秒で閉じる
 toastMsg=msg;el.textContent=msg;el.hidden=false;clearTimeout(timer)
 timer=setTimeout(()=>{el.hidden=true;toastMsg=''},Math.max(600,Math.min(2500,toastFirst+4000-now)))
}
function beep(f){if(!a.audio)return;try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),v=ctx.createGain();o.type='square';o.frequency.value=f;o.frequency.setValueAtTime(f*1.5,ctx.currentTime+.05);v.gain.value=.035;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.17);o.connect(v).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.18)}catch{}}
function voice(msg,n){
 if(msg){
  a.log.unshift([msg,n,fmt(a.n)]);a.log.length=Math.min(60,a.log.length)
  if(!document.hidden&&Number.isInteger(n))bookRegister(msg,n)
  if(Date.now()-lastTalk<6000)return // 表示は最短6秒間隔（登録・履歴は即時）
 }
 let [q,i]=a.log[0];$('quote').textContent=q;$('author').textContent=reviewSpeaker(i)?.name||'';portrait($('face'),i);lastTalk=Date.now()
}
function talk(){if(bookTalk()||invasion.guest()||visitorTalk())return;let n=idx++%5
if(idx%3===0){
 const uneven=research.findIndex((_,j)=>a.food[j]-a.food[j^1]>=3)
 if(uneven>=0)return voice(research[uneven][5],uneven%5)
}
if(idx%2===0&&(a.shop.some(Boolean)||a.g[4])){
 if(a.g[5]&&!a.shop[4])return voice('工場から来たスープ、昨日と別物だぞ。出汁の再現性、研究してくれ。',3)
 if(a.g[4]&&!a.shop[3])return voice('ロボの湯切りが甘い。最後のロットだけスープが薄いぞ。',2)
 if(taste()>=80)return voice(['海苔増しで頼んだのに飯が足りねえ。明日も来る。','一口目は醤油が立つのに、飲み込む頃には豚が追い越す。これだよ。','銀河のどの支店でもこの味ならもう文句ねえわ。','今日の鶏油、甘いなあ。家まで唇に香りが残ってる。','前の宇宙より旨い。認めるよ。'][a.n<2e8&&n===2?0:a.loop===0&&n===4?1:n],n)
}
if(a.n>=first&&n%2===0)return voice(['上限突破？ こっちはまだ一杯目の海苔が届いてねえよ。','前の宇宙はもっと醤油が立ってた。レシピ変えた？','何周しても普通で頼むのが一番だな。'][n/2],n)
voice(chatter[a.n>=2e8?3:a.g[5]?2:a.n>=100?1:0][n],n)}
function gain(v,under=invasion.active(),at=Date.now()){
 if(fin||!v)return
 let old=a.n;a.n+=v;if(a.n>end)a.n=end
 a.yen+=(a.n-old)*price(under)
 limited.sale(a.n-old,at,under)
 auditGain(a.n-old)
 orderGain(a.n-old)
 if(a.n>=end)return finish()
 if(a.n>=first&&level()!==seen){
  let i=level()-9
  voice(extras[i%extras.length][3],i%5)
  if(seen>=0){render();toast('限界突破！ '+gear[16+i][0]+' 解放')}
 }
}
// medals.check() rescans every medal and several derived stats; running it
// on every 150ms tick (and inside every render) was pure overhead in a late
// save. Once a second is soon enough for the award notice and the bonus,
// and direct callers (finish, farm events) still check immediately.
let lastMedalCheck=0
function update(){limited.sync();if(farmMode){farmUpdate();return}farmSyncButton();auditSync();fever.sync();invasion.show();showPrep();let l=level(),name=stages[l][1]
setText($('total'),fmt(a.n));setText($('money'),fmt(a.yen));setText($('rate'),showRate(rate()));if($('power'))setText($('power'),auditNoTap()?'+0 杯（査察中）':'+'+showRate(hit())+' 杯')
meters.update();if(typeof infoNote!=='undefined')infoNote.update()
if(bulk===MAX&&refreshAt!==null&&a.yen>=refreshAt)return render()
if((page()==='food'||page()==='shop')&&previewPrice!==price())return render()
updateTimers()
if(l!==seen){if(seen>=0)toast(name+'！');seen=l}
showKitchen()
const nowMs=Date.now()
if(nowMs-lastMedalCheck>=1000){lastMedalCheck=nowMs;if(medals.check())return render()}
// Purchase costs live in a JS expando (b._cost, a BigInt) instead of
// dataset.cost: stringifying a thousands-of-digits cost into the DOM on
// every render and parsing it back on every tick was the single most
// expensive habit of the late-game list.
const noBuild=auditNoBuild()&&!shopping
for(let b of $('list').querySelectorAll('button.purchase')){
 if(b._cost===undefined)continue
 const off=a.yen<b._cost||(fin&&!(shopping&&persistent(b.dataset.k)))||(noBuild&&isBuild(b.dataset.k))
 if(b.disabled!==off)b.disabled=off
}}
// Per-tap feedback only: raid remaining hits / HP bar and the headline
// numbers, so rapid tapping (defending or serving) stays responsive even
// with a huge late-game state. The heavy parts of update() — rate/power
// recomputation, meters, medals.check(), purchase-button disabled checks
// against giant BigInt costs — are left to the 150ms tick, which already
// runs update() that often; nothing waits longer than one tick. A victory
// still renders immediately inside invasion.defend(), and the +N pop and
// enemy animation stay per tap in the serve handler / defend().
function tapUpdate(){
 if(farmMode)return
 invasion.show()
 setText($('total'),fmt(a.n));setText($('money'),fmt(a.yen))
}
// Floating +N pops: cap how many exist at once so mashing the tap target
// does not pile up dozens of animated spans (each with its own timer).
// Normal tapping stays well under the cap; the headline numbers still
// update on every tap either way.
let popCount=0
function addPop(text,left,top){
 if(popCount>=16)return
 popCount++
 const p=document.createElement('span')
 p.className='pop';p.textContent=text;p.style.left=left;p.style.top=top
 $('serve').append(p)
 setTimeout(()=>{p.remove();popCount--},900)
}
const tabs=['equipment','training','quality']
const pages=[['g','shop'],['ops','food'],['perks']]
const selected=[0,0,0],scroll={}
let perkGroup=0
const page=()=>pages[tab][selected[tab]]
let bulk=1,previewPrice=null
const MAX='MAX',quotes=new Map()
let refreshAt=null
const factorFor=(k,i)=>BigInt(k==='ops'?[3,4,12][i]:k==='shop'?16:k==='food'?10:perks[i][5])
// Prices depend only on the paid count and the current discount stage, so
// they cache exactly. Bulk renders price every row several times over.
const costCache=new Map()
function cost(k,i,n){
 n=evolution.paid(k,i,n)
 const discount=evolution.discount(k),key=k+':'+i+':'+n+':'+discount
 const hitCache=costCache.get(key)
 if(hitCache!==undefined)return hitCache
 const base=BigInt(groups[k][i][2]),unit=9n*BigInt(100-discount)
 let value
 if(k==='g'){const d=pow(50,n);value=((base*pow(59,n)+d-1n)/d)*unit}
 else{
  // Preserve all original prices, then steepen costs as further levels open.
  const extra=k==='perks'?Math.max(0,n-10):0
  value=base*factorFor(k,i)**BigInt(n)*unit*pow(10,Math.floor(extra*extra/8))
 }
 if(costCache.size>8192)costCache.clear()
 costCache.set(key,value)
 return value
}
// A geometric sum of unrounded equipment prices is a lower bound.
// Rounding each price up adds less than one unit per level. Use the
// bounds only for previews when both quantity and displayed price agree.
function equipmentBatch(i,count,budget,unit,preview){
 const base=BigInt(gear[i][2]),start=evolution.paid('g',i,count)
 const scale=1n<<48n
 const fixed=n=>base*scale*pow(59,n)/pow(50,n)
 const first=fixed(start)
 const target=first+budget*scale*9n/(50n*unit)
 const digits=String(target/(base*scale)).length
 // Estimate the exponent, then bracket the budget using integer arithmetic.
 const top=Math.max(start+1,Math.ceil(digits*Math.LN10/Math.log(1.18))+1)
 let x=fixed(top),n=top
 while(x>target&&n>start){x=x*50n/59n;n--}
 // Backward rounding loses < 1/(1-50/59) = 6.56 fixed-point units.
 const qty=n-start
 const lower=y=>((y-first-1n)*50n/(scale*9n))*unit
 const sum=lower(x),upper=sum+BigInt(qty+2)*unit
 const threshold=lower(x*59n/50n)
 if(preview&&qty>0&&upper<=budget&&threshold>budget&&fmt(sum,13)===fmt(upper,13)){
  return {qty,sum,next:threshold-sum,estimate:true}
 }
 // Charge the exact sum of the individually rounded prices. The first
 // omitted price is kept so a growing balance can reuse the quote.
 let total=0n,next=cost('g',i,count+qty)
 for(let j=qty-1;j>=0;j--){
  x=x*50n/59n
  const rounded=(x+scale-1n)>>48n
  total+=rounded*scale-x<7n?cost('g',i,count+j):rounded*unit
 }
 let bought=qty
 while(total>budget){bought--;next=cost('g',i,count+bought);total-=next}
 while(total+next<=budget){total+=next;bought++;next=cost('g',i,count+bought)}
 return {qty:bought,sum:total,next}
}
function maxOrder(k,i,count,limit,budget,preview=false){
 const unit=9n*BigInt(100-evolution.discount(k)),paid=evolution.paid(k,i,count)
 const key=k+i,cap=limit-count,old=quotes.get(key)
 const reuse=old&&old.paid===paid&&old.unit===unit&&old.cap===cap&&old.sum<=budget&&(!old.estimate||preview&&budget>=old.budget&&budget<old.sum+old.next)
 if(reuse&&(old.next===null||budget<old.sum+old.next))return old
 let {qty,sum,next}=reuse?old:{qty:0,sum:0n,next:cap?cost(k,i,count):null}
 let estimate=false
 if(next!==null&&sum+next<=budget){
  if(k==='g'&&budget-sum>next*10000n){
   ({qty,sum,next,estimate}=equipmentBatch(i,count,budget,unit,preview))
  }else{
   while(next!==null&&sum+next<=budget){
    sum+=next;qty++
    next=qty===cap?null:k==='g'||k==='perks'?cost(k,i,count+qty):next*factorFor(k,i)
   }
  }
 }
 const quote={qty,sum,next,paid,unit,cap,estimate,budget}
 quotes.set(key,quote)
 return quote
}
function updateTimers(){
 const now=Date.now()
 if($('copyClock'))$('copyClock').textContent='自己増殖まで '+clockText(a.nextCopy-now)
 for(const e of $('list').querySelectorAll('[data-until]')){
  const label=clockText(Number(e.dataset.until)-now)
  if(e.textContent!==label)e.textContent=label
 }
}
// The list header is built once per view and reused: rebuilding its nav
// buttons on every render (every purchase, tab switch and bulk toggle)
// churned DOM for a header whose structure almost never changes. Only the
// dynamic labels are refreshed, and the element is rebuilt if the
// structural extras (copy clock / artisan note) appear or change value.
const headerCache=new Map()
function header(list,k,t,bd,view){
 const {craft,recipe,harmony,farm,audit,soup,ally,event,order}=bd
 const stats='<strong>美味しさ '+fmt(t)+'点</strong>　次は'+nextGoal(t)+'点で再来店 +'+repeat(nextGoal(t))+'%<small>基本40 ＋ 設備'+craft+' ＋ 仕込み'+recipe+' ＋ 相性'+harmony+(farm?' ＋ 自社農場'+farm:'')+(audit?' ＋ 査察'+audit:'')+(soup?' ＋ 熟成'+soup:'')+(ally?' ＋ 同盟'+ally:'')+(event?' ＋ イベント'+event:'')+(order?' ＋ 注文票'+order:'')+'</small>'
 const sig=(isBuild(k)&&a.ranks[3]?'c':'')+(isBuild(k)&&evolution.stage(6)?'a'+evolution.artisan():'')
 let top=headerCache.get(view)
 if(!top||top._sig!==sig){
  top=document.createElement('div')
  top.className='tip tasting';top._sig=sig;top._refs={}
  if(tab===2){
   const b=document.createElement('button');b.className='gift'
   b.innerHTML='<strong>スペシャルスキル ›</strong><small class="gold"></small>'
   b.onclick=()=>specialMenu(false);top.append(b)
   top._refs.gift=b.lastChild
   const nav=document.createElement('div');nav.className='labTabs perkTabs'
   top._refs.nav=perkMenus.map(([title],j)=>{
    const button=document.createElement('button')
    button.textContent=title
    button.onclick=()=>{
     scroll['perks'+perkGroup]=list.scrollTop;perkGroup=j
     render();list.scrollTop=scroll['perks'+j]||0
    }
    nav.append(button)
    return button
   })
   top.append(nav)
  }else{
   const nav=document.createElement('div');nav.className='labTabs'
   const names=tab?['調理','仕込み研究']:['生産設備','店舗改装']
   const atTab=tab
   top._refs.nav=names.map((n,j)=>{
    const b=document.createElement('button')
    b.textContent=n
    b.onclick=()=>choose(atTab,j);nav.append(b)
    return b
   })
   top.append(nav)
   const note=document.createElement('div')
   note.className='menuNote'
   note.append(document.createTextNode(''))
   top._refs.note=note
   if(k==='food'||k==='shop'){
    const b=document.createElement('button')
    b.className='tasteSum'
    b.onclick=()=>modal('<h2>美味しさ</h2>'+top._stats)
    note.append(b)
    top._refs.taste=b
   }
   if(isBuild(k)&&a.ranks[3])note.insertAdjacentHTML('beforeend','<small class="mint" id="copyClock"></small>')
   if(isBuild(k)&&evolution.stage(6))note.insertAdjacentHTML('beforeend','<small>新規建設 ×'+evolution.artisan()+'</small>')
   top.append(note)
  }
  headerCache.set(view,top)
 }
 top._stats=stats
 const refs=top._refs
 if(refs.gift){
  const active=specials.flatMap(([name],i)=>a.ranks[i]?[name+' R'+a.ranks[i]]:[])
  setText(refs.gift,unspent()?'未使用 '+unspent()+'点':a.loop?'習得 '+active.length+'種':'宇宙崩壊で解放')
  refs.nav.forEach((b,j)=>setAttr(b,'aria-pressed',String(perkGroup===j)))
 }else{
  refs.nav.forEach((b,j)=>setAttr(b,'aria-pressed',String(selected[tab]===j)))
  refs.note.firstChild.textContent=({g:'節目で生産 ×1.5',shop:'改装は今周のみ',ops:'継承 · 手作業 ×1.1 / 段',food:'継承 · 相性 +'+pairPoints()+'点 / 組'})[k]
  if(refs.taste)setText(refs.taste,'美味しさ '+fmt(t)+'点 ⓘ')
 }
 if(list.firstChild!==top){
  if(list.firstChild)list.firstChild.replaceWith(top);else list.append(top)
 }
}
// Stable row handlers: rows are reused across renders and page switches,
// so the click handlers are attached once when a row is created and read
// their parameters from expandos that render() refreshes. This avoids
// allocating dozens of closures (and rewriting onclick) on every render.
function rowInfo(details){
 const d=details._info
 if(!d)return
 modal('<h2>'+d.label+' '+(d.locked?'':d.badge)+'</h2>'+d.lines.map(line=>'<p>'+line+'</p>').join('')
  +(d.job?'<small>残り '+d.job.left+'件　あと '+clockText(remainingWork(d.job,Date.now()))+'</small>'
   :!d.locked&&d.qty?'<small>'+d.quote+'</small>':''))
}
function buyItem(b){
 const d=b._buy
 if(!d)return
 let {k,i,count,qty,c,ms,full,max,limit,name}=d
 if(auditNoBuild()&&!shopping&&isBuild(k))return
 if(fin&&!(shopping&&persistent(k))||a.yen<c||full||!b.isConnected)return
 const now=Date.now()
 settle(last,now);last=now
 if(fin&&!(shopping&&persistent(k))||!b.isConnected||b.disabled||a[k][i]!==count||!shopping&&a.jobs.some(j=>j.k===k&&j.i===i))return
 if(max){
  const q=maxOrder(k,i,count,limit,a.yen)
  if(!q.qty)return
  qty=q.qty;c=q.sum
 }else if(b._cost!==c)return
 a.yen-=c;beep(660)
 if(ms){
  const span=duration(k,i,count);a.jobs.push({k,i,left:qty,span,until:now+span,timing:workTiming})
  toast(name+' '+(isBuild(k)?'建設':'修行')+'開始！ '+clockText(totalDuration(k,i,count,qty)))
 }else{
  const laneId=i===3?1:i
  const before=k==='perks'&&laneId<2?speed(laneId):0
  const prepBefore=k==='perks'&&i===9?prepSpeed():0
  complete(k,i,qty)
  if(prepBefore&&a.batch?.until>now)a.batch.until=now+Math.ceil((a.batch.until-now)*prepBefore/prepSpeed())
  if(before)for(const j of a.jobs)if(lane(j.k)===laneId)rescale(j,now,before/speed(laneId))
 }
 render();save()
}
function rowInfoClick(){rowInfo(this)}
function buyClick(){buyItem(this)}
// Detached row pool: switching from the 82-row equipment list to a short
// page (or a farm) trims rows, and switching back would otherwise create
// them all again. Trimmed articles go here and makeRow reuses them.
const rowPool=[]
function trimRows(list,pos){
 while(list.children.length>pos){
  const el=list.lastChild
  el.remove()
  if(el.tagName==='ARTICLE'&&rowPool.length<128)rowPool.push(el)
 }
}
function makeRow(){
 const pooled=rowPool.pop()
 if(pooled)return pooled
 const el=document.createElement('article')
 el.innerHTML='<canvas></canvas><button class="itemInfo" type="button"><strong></strong><span></span><small class="mint"></small></button><button class="purchase" type="button"></button>'
 const details=el.children[1],b=el.children[2]
 details.onclick=rowInfoClick
 b.onclick=buyClick
 return el
}
function render(){
 if(farmMode)return farmRender()
 const list=$('list'),y=list.scrollTop,k=page()
 const bd=breakdown(),t=bd.total
 // Keep purchase targets mounted between pointerdown and click, and keep
 // the row elements themselves across page switches: a late save has 82
 // equipment rows, and discarding/recreating them on every tab switch was
 // the main source of switch lag. Rows are generic (canvas + info +
 // purchase), so any row can serve any page; extras are trimmed below.
 const view=k==='perks'?k+perkGroup:k
 list.dataset.page=view
 refreshAt=null;previewPrice=price()
 let pos=1
 header(list,k,t,bd,view)
 // Shared derived values for the per-row previews, computed once instead
 // of once per row. Gear/shop deltas are exact rate() differences worked
 // out from the current parts (see gearTerm/baseRateParts); ops deltas
 // share one hit term. Nothing mutates during render, so these stay valid
 // for the whole pass.
 const parts=(k==='g'||k==='shop')?baseRateParts(a.g,t,a.shop):null
 const curRate=parts?baseRateFrom(parts.base,parts.bonuses,parts.n)*rush()*(soupBuff()?2n:1n):0n
 const curStamps=k==='g'?stamps(a.g):0
 const opsTerm=k==='ops'?hitTerm():0n,opsSum=k==='ops'?sum(a.ops):0
 const curHit=k==='ops'?hitFrom(opsTerm,opsSum):0n
 const under=invasion.active(),priceNow=price(under,t)
 groups[k].forEach(([name,sprite,base,info],i)=>{
  if(k==='perks'&&!perkMenus[perkGroup].includes(i))return
  if(k==='food'&&i%2===0){
   let p=list.children[pos]
   if(!p||p.tagName!=='DIV'||p.className!=='pairHeading'){
    p=document.createElement('div');p.className='pairHeading'
    if(list.children[pos])list.children[pos].replaceWith(p);else list.append(p)
   }
   pos++
   setHTML(p,'<span>'+pairNames[i/2]+'</span><span>相性 ＋'+pairTaste(a.food[i],a.food[i+1])+'点</span>')
  }
  const locked=k==='shop'?i>=3&&!a.g[i+1]:k==='g'&&(i>=16?a.n<base:i>=3&&!a.g[i-1])
  const count=a[k][i],limit=k==='ops'?limits()[i]:k==='perks'?perkLimit(i):Infinity
  const rank=milestones.find(m=>m>count)
  const job=shopping?null:a.jobs.find(j=>j.k===k&&j.i===i)
  const full=!shopping&&k!=='perks'&&a.loop&&occupied(lane(k))>=slots(lane(k))
  const max=bulk===MAX&&!locked&&!job&&count<limit
  let qty=Math.min(limit-count,bulk===MAX?1:bulk===-1?(rank&&k==='g'?rank-count:1):bulk)
  let c=0n
  if(max){
   const q=maxOrder(k,i,count,limit,a.yen,true)
   // Keep the next single price visible when nothing is affordable.
   qty=q.qty||1;c=q.qty?q.sum:q.next
   if(q.next!==null&&(refreshAt===null||q.sum+q.next<refreshAt))refreshAt=q.sum+q.next
  }else if(!locked){
   for(let j=0;j<qty;j++)c+=cost(k,i,count+j)
  }
  const ms=locked||job||shopping?0:totalDuration(k,i,count,qty)
  let desc='',gainLine='',effect='',summary=''
  const added=qty+Number(qty>0&&evolution.split(k,i))
  if(locked)desc=k==='shop'?gear[i+1][0]+'で解放':i>=16?fmt(base)+'杯で解放':a.g[i-2]||i===3?gear[i-1][0]+'で解放':'前の設備で解放'
  else if(!qty)desc=info+'・上限到達'
  else if(k==='food'||(k==='shop'&&i>=2)){
   const next=a[k].slice();next[i]+=added
   const after=k==='food'?breakdown(next):breakdown(a.food,next)
   const extra=after.harmony-bd.harmony
   desc=k==='food'?researchName(i,count):info
   summary='味 +'+fmt(after.total-t)+' · +'+fmt(price(under,after.total)-priceNow)+'円'
   gainLine='味 +'+(after.total-t)+'点'+(extra?'（相性 +'+extra+'込み）':'')+'　1杯 +'+fmt(price(under,after.total)-priceNow)+'円'
   if(repeat(after.total)>repeat(t))effect='再来店 +'+repeat(t)+'% → +'+repeat(after.total)+'%'
  }else if(k==='ops'){
   desc=info+'・手作業 ×1.1 / 段'
   const nextHit=hitFrom(opsTerm,opsSum+added)
   summary='+'+showRate(nextHit-curHit)+'杯 / タップ'
   gainLine='1タップ '+showRate(curHit)+' → '+showRate(nextHit)+'杯'
  }else if(k==='perks'){
   summary=(i===3&&trainingOverflow(count+qty)?'修行 ':info+' ')+perkValue(i,count+qty)
   desc=info+'　'+perkValue(i,count)+' → '+perkValue(i,count+qty)
  }else{
   let delta
   if(k==='g'){
    const base2=parts.base-gearTerm(i,count)+gearTerm(i,count+added)
    const stamps2=curStamps-ranks(count)+ranks(count+added)
    const bonuses2=parts.bonuses/BigInt(100+curStamps)*BigInt(100+stamps2)
    delta=baseRateFrom(base2,bonuses2,parts.n)*rush()*(soupBuff()?2n:1n)-curRate
   }else{
    delta=baseRateFrom(parts.base,parts.bonuses,parts.n+added)*rush()*(soupBuff()?2n:1n)-curRate
   }
   summary=delta?'+'+showRate(delta)+'杯 / 秒':'自動 ×1.25 / 段'
   desc=k==='shop'&&!delta?'自動 ×1.25 / 段（設備稼働後）':(k==='shop'?'自動 ×1.25 / 段　':'')+'+'+showRate(delta)+' 杯/秒'
   if(k==='g'&&rank)effect='保有'+rank+'で生産 ×1.5'
  }
  let el=list.children[pos]
  if(!el||el.tagName!=='ARTICLE'){
   el=makeRow()
   if(list.children[pos])list.children[pos].replaceWith(el);else list.append(el)
  }
  pos++
  const [canvas,details,b]=el.children
  const label=locked&&k==='g'?'？？？':name
  const badge=(k==='g'?'×':'Lv.')+fmt(count)+(limit===Infinity?'':'/'+limit)
  const split=!locked&&evolution.split(k,i),copies=evolution.copies(k,i)
  const hint=split?'初回 +1台':k==='g'&&rank?'次 '+rank+'台':k==='food'&&qty?desc:''
  const lines=[desc,gainLine,effect,split&&'初購入でもう1台',copies?'うち増殖 ＋'+fmt(copies):''].filter(Boolean)
  if(k==='perks'){
   lines.push(perks[i][7],perks[i][6]?'宇宙崩壊ごとに上限 ＋'+perks[i][6]+'段':'')
   if(!qty)summary=perkValue(i,count)+' · '+info
  }
  const amount=fmt(c,13) // 極まで和数。以降は購入欄・詳細・読み上げで同じ指数表記。
  const quantity=qty>1||max&&a.yen>=c?'×'+qty:''
  const quote=(quantity?quantity+'　':'')+amount+'円'+(ms?'　'+clockText(ms):'')
  details.onclick=rowInfoClick
  // Skip every DOM write when this row would render identically to last
  // time (the common case when buying one item out of 82, or re-rendering
  // the same page). The signature covers everything displayed and every
  // handler parameter; disabled state is maintained by update().
  const sig=['s',k,i,label,badge,desc,summary,hint,amount,quantity,ms,locked,full,max,limit,count,qty,shopping,auditNoBuild()&&isBuild(k),
   job?job.left+':'+job.until:'',lines.join('\x1f')].join('\x1f')
  if(el._rowSig===sig&&el._rowCost===c)return
  el._rowSig=sig;el._rowCost=c
  setText(details.firstChild,label)
  setHTML(details.children[1],locked?'解放条件':'<i>'+badge+'</i> '+hint)
  setText(details.lastChild,locked?desc:summary||'上限到達')
  setAttr(details,'aria-label',label+'の詳細 '+(locked?'':badge)+' '+lines.join(' '))
  details._info={label,badge,lines,job,quote,locked,qty}
  details._farmInfo=null
  setIcon(canvas,locked?'lock':sprite)
  el.classList.toggle('locked',locked)
  b.disabled=true;b._buy=null;b._farmBuy=null;b._cost=undefined;b.onclick=buyClick
  b.classList.remove('compactPrice','stackedPrice')
  if(b.title)b.title=''
  if(locked){setHTML(b,'未解放');b.removeAttribute('aria-label')}
  else if(job){setHTML(b,(isBuild(k)?'建設中':'修行中')+(job.left>1?' ×'+job.left:'')+' <small data-until="'+job.until+'"></small>');b.removeAttribute('aria-label')}
  else if(!qty){setHTML(b,'極めた');b.removeAttribute('aria-label')}
  else{
   const stacked=quantity.length+amount.length>11
   let labelHtml=(quantity&&!stacked?quantity+' ':'')+'¥'+amount
   b.classList.toggle('compactPrice',quantity.length+amount.length>=10)
   b.classList.toggle('stackedPrice',stacked)
   b.title=amount+'円'
   if(ms||stacked)labelHtml+='<small>'+(stacked?quantity+' ':'')+(ms?full?'空き待ち':shortTime(ms):'')+'</small>'
   setHTML(b,labelHtml)
   if(!full){b._cost=c;b.dataset.k=k;if(shopping&&persistent(k))b.disabled=a.yen<c}
   setAttr(b,'aria-label',name+'を'+qty+'回購入 '+b.title+(ms?' 所要 '+clockText(ms):''))
   if(auditNoBuild()&&!shopping&&isBuild(k)){
    setHTML(b,'査察中');b.disabled=true;b.classList.remove('compactPrice','stackedPrice')
    setAttr(b,'aria-label',name+'は設備購入禁止査察中は購入できません')
   }
   b._buy={k,i,count,qty,c,ms,full,max,limit,name}
  }
 })
 trimRows(list,pos)
 list.scrollTop=y;update()
}
function complete(k,i,qty,silent=false){
 const t=taste(),count=a[k][i]
 if(evolution.split(k,i))evolution.grant(k,i,1)
 a[k][i]+=qty
 if(k==='g'&&i===15){const fresh=!a.limited?.unlocked;(a.limited??={}).unlocked=true;if(fresh&&!silent)toast('限定営業 解放！')}
 if(k==='g')medals.add('built',qty)
 if(silent)return
 const delta=taste()-t,row=groups[k][i]
 if(k==='food'&&a.food[i^1]>count){
  voice(['骨の厚みと醤油のキレが拮抗してる。これだよ、これ。','麺を持ち上げた瞬間に鶏油が香る。もう一回すすらせろ。','肉の燻香が残ってるうちに海苔で青菜を巻いて食う。最高だろ。'][Math.floor(i/2)],i%5)
 }else if(k!=='perks'&&(!count||k!=='g'))voice(row[4],i%5)
 toast(row[0]+(delta?'　美味しさ +'+delta+'点':k==='g'&&ranks(count)<ranks(count+qty)?' 増強！ 全店 +'+stamps()+'%':'　'+(k==='g'?'×':'Lv.')+a[k][i]))
}
function choose(i,j=selected[i]){
 if(farmMode){if(i<2){farmTab=i;tabs.forEach((k,x)=>$(k).classList.toggle('on',x===i));farmRender()}return}
 scroll[page()]=$('list').scrollTop
 if((i||j)&&bulk===-1){bulk=1;syncBulk()}
 tab=i;selected[i]=j;tabs.forEach((k,x)=>$(k).classList.toggle('on',x===i))
 render();$('list').scrollTop=scroll[page()]||0
}
tabs.forEach((k,i)=>$(k).onclick=()=>choose(i))
function syncBulk(){
 const label=bulk===MAX?'MAX':bulk===-1?'節目':'×'+bulk
 $('bulk').textContent=label
 $('bulk').setAttribute('aria-label','購入数 '+(bulk===-1?'節目まで':label)+'（タップで切替）')
}
$('bulk').onclick=()=>{bulk=farmMode?(bulk===1?10:bulk===MAX?1:MAX):bulk===1?10:page()==='g'&&bulk===10?-1:bulk===MAX?1:MAX;syncBulk();render()}
$('serve').onclick=e=>{if(fin)return;if(farmMode)return farmHarvest(e);beep(300+Math.random()*50);let now=Date.now()
// The 150ms tick already settles production; settling again on every tap
// recomputed the full rate for a few milliseconds of credit. Only settle
// here when the tick is overdue (throttled background timer, long frame),
// so job completions and expiries still resolve promptly. Production for
// the skipped interval is credited by the next tick at the then-current
// rate, exactly as it is between ticks today.
if(now-last>=150){settle(last,now);last=now;if(fin)return}
const v=tap();evolution.cut(now,tapBuildCut(),true);invasion.defend(now);gain(v);tapUpdate();kitchen.feed(v,true);if(!kitchen.moving()||fin)return
addPop('+'+fmt(v),38+Math.random()*14+'%','52%')}
function sound(){ $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(a.audio?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';$('sound').setAttribute('aria-pressed',a.audio)}
$('sound').onclick=()=>{a.audio=!a.audio;sound();beep(460);fever.sync();save()}
// Shared top-right × for every modal (audit.js reuses it for its in-place
// redraw). It floats at the top and sticks while the dialog scrolls, so no
// bottom "閉じる" button is needed. Letters/medals bring their own sticky
// × header, so modal() skips adding a second one for them.
const modalCloseButton='<button type="button" class="modalClose" id="close" aria-label="閉じる">×</button>'
function modal(html){meters.close();if(typeof infoNote!=='undefined')infoNote.close();const own=/id="(?:mail|medal)Close"/.test(html);$('modal').innerHTML=(own?'':modalCloseButton)+html;if(!own)$('close').onclick=()=>$('modal').close();if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
$('voice').onclick=regularBook
function reset(n,choice){
 fin=true
 const old=a
 a=fresh(n)
 if(n)Object.assign(a,{previousEnd:String(end),motion:old.motion,audio:old.audio,album:old.album,rep:old.rep,medals:old.medals,
  ops:old.ops,food:old.food,perks:old.perks,audit:old.audit,soup:old.soup,manager:old.manager,ally:old.ally,eventSeen:old.eventSeen,order:old.order,limited:limited.preserve(old),farm:old.farm,farm2:old.farm2,farm3:old.farm3,farm4:old.farm4,book:old.book,bookUnread:old.bookUnread,bookNew:old.bookNew,awayLong:old.awayLong,shop:shop.map(()=>0),ranks:old.ranks.map((r,i)=>r+Number(i===choice)),jobs:[]})
 save();location.reload()
}
function rankImpact(i,r){
 const change=f=>f(r)+' → '+f(r+1)
 if(i<2)return (i?'修行':'建設')+'速度 ×'+change(n=>speed(i,a.perks[i],n))+(i?' ／ 相性 '+change(n=>pairTenths(a.perks[8],n)/10)+'点':'')
 if(i===2)return '1タップの迎撃 '+change(n=>(1+a.perks[12])*(1+n)+medals.bonus('strike'))+'回'
 if(i===5)return '評判1点の売上加算 '+change(n=>fameTenths(a.perks[15],n)/10)+'％'
 return ''
}
function specialMenu(next){
 const points=next?1:unspent(),chooseNow=next||(!fin&&points>0)
 modal('<h2>スペシャルスキル</h2><p>崩壊ごとに1点。全効果を継承。R3・5・10・20で節目能力を解放。</p><b class="gold">'+(chooseNow?(next?'今回の獲得 ＋1点':'未使用 '+points+'点'):'次の崩壊で ＋1点')+'　基礎提供力 ×'+mult(a.loop+Number(next))+'</b><div id="gifts"></div>'+(chooseNow?'<div class="giftFoot"><button class="buy" id="confirmGift" disabled>スキルを選択</button></div>':''))
 let choice=-1
 specials.forEach(([name,effect,story],i)=>{
  const r=a.ranks[i],b=document.createElement(chooseNow?'button':'div')
  b.className='gift'
  const milestone=[3,5,10,20].includes(r+1)
  b.innerHTML='<strong>'+name+'</strong><b class="gold">R'+r+' → R'+(r+1)+(milestone?' ★':'')+'</b><small class="mint">'+effect(r+1)+'</small>'
  if(chooseNow){
   b.setAttribute('aria-pressed',false)
   b.onclick=()=>{
    choice=i
    Array.from($('gifts').querySelectorAll('.gift')).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
    $('confirmGift').disabled=false
    $('confirmGift').textContent=name+' R'+(r+1)+(next?' で開店':' を習得')
   }
  }
  const info=document.createElement('details')
  info.className='tierInfo'
  const impact=rankImpact(i,r)
  info.innerHTML='<summary>'+name+'の詳細'+(milestone?' · 次で節目解放':'')+'</summary>'+(impact?'<small class="gold">通常スキル込み　'+impact+'</small>':'')+(r?'<small>現在　'+effect(r)+evolution.details(i,r)+'</small>':'')+'<small>強化後　'+effect(r+1)+evolution.details(i,r+1)+'</small><small>'+story+'</small>'+evolution.levelText(i,r)+(i===3?'<small>増殖は価格・工期に影響なし。無料分は各10億台、改装は各20＋崩壊回数まで。留守中も夜間営業の上限まで進行。</small>':'')
  $('gifts').append(b,info)
 })
 if(chooseNow)$('confirmGift').onclick=()=>{
  if(choice<0||next&&!fin)return
  if(next)return reset(a.loop+1,choice)
  if(fin||unspent()<=0)return
  const now=Date.now();settle(last,now);last=now
  if(fin)return
  const before=speed(choice<2?choice:0)
  a.ranks[choice]++
  if(choice<2)for(const j of a.jobs)if(lane(j.k)===choice)rescale(j,now,before/speed(choice))
  if(choice===3)a.nextCopy=Math.min(a.nextCopy||Infinity,now+evolution.period(a.ranks[3]))
  if(choice===5)invasion.adjust(now)
  $('modal').close();render();update();save();toast(specials[choice][0]+' R'+a.ranks[choice]+' 発動！')
 }
}
$('config').onclick=()=>{modal('<h2>営業の手引き</h2><p>丼をタップして一杯提供。累計100杯から外宇宙の軍勢が襲来します。ボスは60秒以内に通常の10倍タップで撃退。100秒間は自動提供、手作業、仕込み受取が10倍になり、売上も10倍！丼の下のゲージや、所持金・累計提供数・自動提供のアイコンをタップすると、詳細が出ます。星は美味しさ、惑星は次の段階、盾は撃退した勢力です。2周目からはハンマーが建設、平ザルが修行。枠ごとに次の1件の進捗を表示します。今の売上は一杯 '+fmt(price())+'円。まずは10杯分で大寸胴を買おう。</p><p>設備は一つ買うと次が解放。自動提供の毎秒杯数の'+(handTenths()/10)+'％が手作業にも加算される。調理の修行で手作業が1段につき1.1倍。端数は次回に持ち越し。購入数は右上の ×1 → ×10 → 節目（節目まで、生産設備のみ）→ MAX の順に切り替え。MAXは所持金と強化上限の範囲で、選んだ項目を買えるだけ購入。</p><p>同じ設備の保有数を5・10・25・50・100・150・200と買い足すたびに、その設備の生産力が1.5倍。節目を一つ達成するごとに全店の自動提供にも1％ずつ加算。購入前の増加量はこの効果を含む。</p><p>美味しさは40点から上限なし。設備の品質・ロボ・工場は各＋'+craftPoints()+'点。増席と拡張は自動提供が各1.25倍。仕込み研究は各＋'+2*recipePower()+'点、ペアが揃うとさらに＋'+pairPoints()+'点。</p><p>調理・仕込み研究・永久スキル・宇宙評判は次の宇宙でも有効。設備・店舗改装は建て直し。</p><p>累計1000万杯（地球家系化）か2周目以降、仕込み画面に「呼び戻しスープ」が現れます。寸胴のスープは実時間で熟成し続け（留守中も夜間営業の上限まで）、溜めるほど美味しさに割合ボーナスが付きます（熟成10時間で＋8％、100時間で＋16％目安、上限＋60％）。熟成12時間分で追い炊きすると60分間自動提供×2（重ねがけで最大4時間まで）、6時間分で味見すると自動提供30分分の杯数をすぐ受け取れます。使うとその分だけ熟成が減るので、溜めるか使うかはお好みで。スープは宇宙崩壊を越えて継ぎ足されます。</p><p>累計1000億杯（太陽系制覇）か2周目以降、店の窓から自社農場「ネギ農園」を開放できます。農園でネギを育てると美味しさと自動提供に還元され、宇宙崩壊を越えて継承されます。季節で生産が変わり、たまに黄金ネギが実ります。画面を開いている間の収穫で変異種が見つかることもあり、各農園ヘッダーの品種図鑑に集まります（ほうれん草・小麦・牧場にも品種図鑑があり、牧場は血統として集まります）。発見した品種はその農園の生産と味・提供への還元を押し上げ、全12品種コンプリートでその農園の生産×1.5です。ネギ農園Lv.8以上になると、窓の‹ ›を巡回してほうれん草農園も開放できます。ほうれん草は冬が旬で季節はネギと逆位相、味への還元が強めで提供は控えめです。ほうれん草農園Lv.8以上になると小麦農園も開放でき、麺の原料なので提供への還元が強めで、初夏の収穫期に生産が跳ねます。小麦農園Lv.8以上になると牧場も開放でき、豚骨は味・提供どちらも強く還元され、冬に脂が乗って生産が跳ねます。全農園の還元は合算されます。相場は農園ごとに1分ごとに変動し、農園ヘッダーの出荷ボタンから在庫（自動生産1時間分まで）を所持金に換えられます。全量出荷時の金額は自動提供の売上60分分×相場指数で、高値のときほど得です。各農園では30分に1回、常連が審査員の品評会に出品でき（在庫から自動生産30分分まで納品）、入賞すると30分間の農園生産バフ、優秀賞以上では味・提供への一時バフも得られます。</p><p>累計100兆杯（銀河の総本山）か2周目以降、右上の盾ボタンから「家系警察の査察」を受けられます。再来店なし・手作業禁止・農園なし・フィーバー倍率なし・設備購入禁止・味半分の6種×3段階で、制約下で目標杯数（開始時点の提供速度で約30分・約4時間・約32時間分）を提供すると合格。合格1段階ごとに自動提供＋4％・美味しさ＋2％の恒常ボーナスが付き、周回しても消えません。同時に1つまでで、いつでも中止でき、ペナルティはありません。留守中の提供も数えます。</p><p>累計100兆杯（銀河の総本山）か2周目以降、所持金の横に「🤖 雇用」ボタンが現れます。自動提供の売上1時間分（最低1兆円）で自動購入マネージャーを雇用すると、約2秒ごとにいちばん安い解放済み生産設備を、次の節目まで（1回に最大50台）自動で買い足します。使うのは所持金の半分までで、建設枠が埋まっている間や同じ設備を建設中、設備購入禁止査察中は買いません。買うのは生産設備のみで、店舗改装・修行・仕込み研究・スキルは買いません。雇用は一度きりで周回しても継続し、ボタンでいつでもON/OFFできます。</p><p>丼の下の盾ゲージ（宇宙評判）をタップすると、評判を得た勢力と1つだけ同盟を結べます。効果は同盟先の評判で決まり、評判1で＋4％、9で＋15％、99で＋30％、999で＋45％（上限＋60％）。醤油銀河は美味しさ、結晶次元（塩）は売上（単価）、赤味噌星雲は全農園の生産、極太麺次元（二郎系）は自動提供が上がります。切り替え・解除は無料でいつでもでき、同盟は宇宙崩壊を越えて継承されます。どれと組むかはお好みで。</p><p>2周目から建設と修行に各1枠。上位の項目ほど時間がかかります。有料で60段上げた後も、段数が倍になるごとに生産設備は基本工期が1分、改装・修行は2分延びます。自己増殖分は対象外。まとめ買いは1枠で順に完成し、同じ項目は完了まで追加不可。速度強化は進行中の作業にも有効。永久スキルは即時取得。高レベルでは通常スキルの伸びが緩やかになります。建設・修行、職人、営業、迎撃の4系統があり、すべて継承。ⓘで周回ごとの上限上昇を確認できます。</p><p>1点ごとに基本単価が18円上がる。再来店で自動提供が60点で25％、80点で50％、100点で100％増える。以降は50点ごとに25％ずつ加算。ゲージは次の節目までの達成率。</p><p>累計'+fmt(end)+'杯で宇宙崩壊。現在 '+(a.loop+1)+' 周目、基礎提供倍率 ×'+mult()+'。宇宙崩壊ごとに基礎提供倍率＋0.5、スペシャルスキル＋1点。習得した効果はすべて重なります。崩壊ラインは前の宇宙の1億倍、1兆倍、1京倍と、倍率が毎周1万倍ずつ大きくなります。次の宇宙は累計'+fmt(nextEnd)+'杯で崩壊。設備が2種類増え、調理上限も上がる。</p><small>このブラウザに自動保存。留守中は最大'+hours()+'時間分を加算。口コミはすべて創作です。</small><button class="small" id="motion">厨房の動き</button><button class="small" id="erase">最初から</button>')
const label=()=>{$('motion').textContent='厨房の動き '+(kitchen.moving()?'ON':'OFF');$('motion').setAttribute('aria-pressed',kitchen.moving())}
label();$('motion').onclick=()=>{a.motion=!kitchen.moving();kitchen.refresh();label();save()}
$('erase').onclick=()=>{modal('<h2>記録を消しますか？</h2><p>周回を含む全記録が消えます。</p><button id="yes" class="buy">記録を消す</button>');$('yes').onclick=()=>reset(0)}}
function finish(){if(fin)return;fin=true;limited.close();farmForceExit();fever.sync();showKitchen();medals.check();save();$('modal').close();let el=$('serve');el.classList.add('doom');let sky=document.createElement('div');sky.style='position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,1fr);align-content:center';el.append(sky)
let j=0,id=setInterval(()=>{let c=document.createElement('canvas');icon(c,'bowl');c.style='width:100%;height:auto';sky.append(c);if(++j===96){clearInterval(id);sky.animate([{transform:'scale(1)'},{transform:'rotate(400deg) scale(0)'}],{duration:1600,fill:'forwards'});beep(90)}},12)
setTimeout(()=>{el.innerHTML='<strong style="font-size:28px">宇宙崩壊</strong><br>営業記録を見る';el.onclick=ending;ending()},3100)}
function ending(){
 modal('<h2 class="gold">宇宙崩壊　完売御礼</h2><p>累計'+fmt(end)+'杯。最後の空間を海苔が塞ぎ、全宇宙は一つの丼に潰れた。</p><p>「……で、ここってどこ出身？」</p><p class="mint">次は基礎提供力 ×'+mult(a.loop+1)+'。崩壊は '+fmt(nextEnd)+'杯（今回の'+fmt(nextGrowth)+'倍）。設備2種追加・調理上限突破！</p><p>修得した調理・仕込み研究、永久スキルと評判を継承。設備・改装・未完了の作業は消滅します。</p><p>残った所持金 <b class="gold">¥'+fmt(a.yen)+'</b> は次の宇宙に持ち越せません。崩壊の前に、継承される調理・仕込み研究・永久スキルを即時で買い足せます。</p><button class="buy" id="lastShop">残ったお金で買い物する</button> <button class="buy" id="again">次の宇宙のスキルを選ぶ</button>')
 $('again').onclick=()=>specialMenu(true)
 $('lastShop').onclick=()=>{shopping=true;$('modal').close();choose(1);update();toast('最後の買い物：調理・仕込み研究・永久スキルは即時習得。丼をタップで次の宇宙へ')}
}
// The starting yield is guaranteed. The time pot also credits upgrades through collection.
const recipes=[
 ['鶏油の小仕込み','15分',900,450],
 ['燻製チャーシュー','2時間',7200,2400],
 ['夜通し炊きの豚骨','8時間',28800,7200],
 ['追い鶏油','5分',300,150],['瞬間燻製','1分',60,30],['時間圧縮','30秒',30,15],['開闢の一滴','15秒',15,8]
]
const prepSeconds=seconds=>Math.ceil(seconds*100/prepSpeed())
const prepBase=(i,bonus=a.perks[10])=>baseRate()*BigInt(potFactor(a.ranks[4]))*BigInt(recipes[i][3])*BigInt(100+medals.bonus('pot'))*BigInt(100+potBonus(bonus))/(scale*10000n)
const prepYield=i=>prepBase(i)*rush()
function batchYield(b){
 const floor=BigInt(b.amount),current=a.ranks[4]?prepBase(b.id,b.bonus??0):0n
 return (current>floor?current:floor)*rush()
}
function prepTime(){
 let s=Math.max(0,Math.ceil((a.batch.until-Date.now())/1000))
 return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function showPrep(){
 let b=a.batch,ready=b&&Date.now()>=b.until
 $('batch').disabled=fin
 $('batch').classList.toggle('ready',!!ready)
 $('batchLabel').textContent=!b?'仕込み':ready?'完了！':prepTime()
 $('batch').setAttribute('aria-label',!b?'仕込みを選ぶ':ready?'仕込み完了、受け取る':'仕込み中、残り '+prepTime())
 $('stamp').textContent=a.supportUntil?'応援 ×2 '+clockText(a.supportUntil-Date.now()):'全店 +'+stamps()+'%'
 if($('remaining')&&b)$('remaining').textContent=ready?'仕込み完了。受け取れます。':'残り '+prepTime()
 if($('batchAmount')&&b)$('batchAmount').textContent=fmt(batchYield(b))+' 杯'
 if($('take'))$('take').disabled=!ready||fin
}
function openPrep(){
 if(fin)return
 const b=a.batch
 if(b){
  modal('<h2>'+recipes[b.id][0]+'</h2><p id="remaining"></p><p>追加提供 <strong class="gold" id="batchAmount"></strong></p>'+(a.ranks[4]?'<small>時を煮込む釜 ×'+potFactor(a.ranks[4])+'　受け取るまで設備強化が反映されます。</small>':'')+' <button class="buy" id="take" disabled>受け取る</button>'+soupSection())
  $('take').onclick=()=>{
   if(fin||a.batch!==b||Date.now()<b.until)return
   const now=Date.now();settle(last,now);last=now
   if(fin)return
   $('modal').close();delete a.batch
   medals.add("batch");medals.add("batch"+b.id)
   const v=batchYield(b)
   gain(v);update();save();beep(770)
   if(!fin)toast('仕込みで '+fmt(v)+' 杯追加！')
  }
  soupBind();showPrep();return
 }
 modal('<h2>次の仕込み</h2><p>'+(rate()?(a.ranks[4]?'時を煮込む釜 ×'+potFactor(a.ranks[4])+'　受け取るまでに自動提供が伸びると、報酬も増えます。':'仕込み中も通常営業。開始時の自動提供をもとに追加の杯数が決まります。'):'大寸胴などの設備を買うと仕込みを始められます。')+'</p><div id="recipes"></div><small>一度に一品。閉じている間も進み、完成後はいつでも受け取れます。</small>'+soupSection())
 recipes.slice(0,3+evolution.stage(4)).reverse().forEach(([name,time,seconds],index)=>{
  const id=2+evolution.stage(4)-index
  let button=document.createElement('button')
  button.className='recipe'
  button.disabled=!rate()
  button.innerHTML='<span>'+name+'<small>'+(a.perks[9]?clockText(prepSeconds(seconds)*1000):time)+'</small></span><strong class="gold">+'+fmt(prepYield(id))+'杯</strong>'
  button.onclick=()=>{
   if(fin||a.batch||!rate())return
   a.batch={id,bonus:a.perks[10],until:Date.now()+prepSeconds(seconds)*1000,amount:String(prepBase(id))}
   $('modal').close();save();showPrep();toast(name+' 開始！')
  }
  $('recipes').append(button)
 })
 soupBind()
}
$('batch').onclick=openPrep
function rescale(j,now,factor){
 j.until=now+Math.ceil((j.until-now)*factor)
 j.span=j.span?Math.ceil(j.span*factor):jobDuration(j,a[j.k][j.i])
}
// Calculate earnings at the rates actually in force between completions.
function settle(from,now,offline=false,awayBonus=offline){
 const stop=Math.min(now,from+hours()*3600000)
 let cursor=from,total=0n,changed=false
 function credit(until){
  const to=Math.min(stop,until)
  if(to<=cursor||fin)return
  const cut=a.raid?Math.max(cursor,Math.min(to,a.raid.until)):cursor
  if(cut>cursor){const v=produce(cut-cursor,awayBonus);total+=v;gain(v,true,cut)}
  if(to>cut&&!fin){const v=produce(to-cut,awayBonus);total+=v;gain(v,false,to)}
  cursor=to
 }
 let born=0,completed=false
 while(!fin){
  const j=a.jobs.reduce((x,y)=>!x||y.until<x.until?y:x,null)
  const pulse=a.ranks[3]&&a.nextCopy<=stop?a.nextCopy:Infinity
  const at=Math.min(j?.until??Infinity,pulse,a.supportUntil||Infinity,a.feverUntil||Infinity,a.soup?.buffUntil||Infinity,a.order?.buffUntil||Infinity,limited.end())
  if(at>now)break
  credit(at)
  if(fin)break
  if(at===limited.end()){limited.close(at);changed=true;continue}
  if(at===a.feverUntil){delete a.feverUntil;changed=true;continue}
  if(at===a.supportUntil){delete a.supportUntil;changed=true;continue}
  if(a.soup?.buffUntil&&at===a.soup.buffUntil){a.soup.buffUntil=0;changed=true;continue}
  if(a.order?.buffUntil&&at===a.order.buffUntil){a.order.buffUntil=0;changed=true;continue}
  if(at===pulse){
   const n=evolution.grow()
   born+=n
   if(n)changed=true
   a.nextCopy+=evolution.period(a.ranks[3])
   continue
  }
  complete(j.k,j.i,1,offline||j.left>1)
  changed=completed=true
  if(--j.left){
   j.span=jobDuration(j,a[j.k][j.i])
   j.until+=j.span
  }else a.jobs.splice(a.jobs.indexOf(j),1)
 }
 if(!fin&&a.nextCopy<=now)a.nextCopy=now+evolution.period(a.ranks[3])
 credit(now)
 if(born&&!offline&&!fin)toast('無限ロット　自己増殖 ＋'+fmt(born))
 invasion.expire(now)
 if(changed&&!offline&&!fin){last=now;if(completed||page()!=='perks')render();save()}
 return total
}
let away=document.hidden
function tick(){
 if(fin)return
 const now=Date.now(),cooked=settle(last,now,false,away)
 last=now
 invasion.check(now)
 kitchen.feed(cooked)
 if(!fin&&!a.raid&&now-lastTalk>13000&&a.n>0&&!limited.talk(now))talk()
 farmTick(now)
 soupTick(now)
 managerTick(now)
 eventTick(now)
 orderTick(now)
 update()
}
limited.migrate();evolution.init(last);invasion.adjust(last);meters.init();medals.init()
if(Date.now()-a.t>=6*3600000)a.awayLong=true
if(a.log.length)voice();else talk();sound();let bonus=settle(a.t,last,true);if(a.n>=end)finish();else if(bonus>=1)toast('留守中に '+fmt(bonus)+' 杯提供！')
farmInit();auditInit();soupInit();managerInit();allyInit();eventInit();orderInit();limited.init();bookBadge();render();save();setInterval(tick,150);setInterval(save,3000);addEventListener('pagehide',()=>{fever.stop();save()});document.addEventListener('visibilitychange',()=>{tick();away=document.hidden;save()})
