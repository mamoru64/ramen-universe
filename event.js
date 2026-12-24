// 季節イベント（実カレンダー連動）。現実の日付で期間限定イベントが
// 開き、味・自動提供・売上のいずれかに受動ボーナスが付く。
// ally.js の後、game.js の前に読み込む。game.js 側の関数・変数
// (a, voice, toast, save) は実行時に参照するので、トップレベルでは
// 呼ばない。効果フックは日付だけで決まるので、a が未初期化でも
// その日のボーナスを返す（イベント外は0）。
// セーブ形式: a.eventSeen = 告知済みイベントのキー文字列
// （例 'christmas-2026'）。同じイベント・同じ年では再告知しない。
// 月例麺の日だけは月ごとに告知し、年越しは開始年で数える。
// 告知は起動時と、開いたまま日付が変わった時（tick から1分間引き）。
// セリフは図鑑に登録されない通常 voice 表示（話者は初期常連0〜4）。
const eventDefs=[
 {id:'christmas',name:'聖夜の鶏油',icon:'🎄',from:[12,24],to:[12,25],taste:8,auto:0,sale:8,lines:[
  [3,'聖夜の鶏油、膜が星空みたいに光ってる。チキンは要らない。これがうちのごちそうだ'],
  [0,'赤い服の男が煙突から入ろうとしてた。職務質問したら、全部普通で並んで帰った。サンタも家系の作法は守るらしい'],
  [1,'海苔でツリー作るな。巻いて食うためにあるんだ。……一枚だけ、星の代わりに味玉を乗せていい']]},
 {id:'newyear',name:'年越し家系・初啜り',icon:'🎍',from:[12,31],to:[1,3],taste:5,auto:10,sale:0,lines:[
  [4,'年越しそば派が隣で抗争してるが、こっちは年越し家系だ。麺の太さで勝負は決まってる'],
  [0,'初詣帰りの行列が店の行列と合流した。どっちが先に並んだか、神様でも判定できまい'],
  [1,'おせちの後に大ライス？　当たり前だろ。海苔巻きは正月の伝統行事だ']]},
 {id:'valentine',name:'バレンタイン完まく',icon:'🍫',from:[2,14],to:[2,14],taste:8,auto:0,sale:0,lines:[
  [0,'チョコ味変の申請は却下だ。家系警察は甘さより醤油のキレを守る'],
  [3,'カカオより鶏油の香りが色っぽい。今日の膜、告白レベルだね'],
  [4,'義理チョコより義理の海苔増し。何十年も通ってる理由はそれだ']]},
 {id:'whiteday',name:'ホワイトデー返礼',icon:'🍬',from:[3,14],to:[3,14],taste:0,auto:0,sale:10,lines:[
  [1,'返礼は海苔増しと大ライスで。白いのは米と、完まくした丼の底だけだ'],
  [4,'マシュマロより味玉を返せ。半熟の黄身こそ本命の証だ'],
  [0,'返礼品の系譜を確認した。……よし、全部普通で渡せ。作法は守れ']]},
 {id:'aprilfool',name:'全部やわめの日',icon:'🃏',from:[4,1],to:[4,1],taste:0,auto:8,sale:0,lines:[
  [2,'今日は全部やわめの日だって？　嘘みたいな注文が通る日が来るとは。麺と会話できる店は強い'],
  [0,'硬め濃いめ多めが嘘になる日か。……全部普通の俺は今日も本当だ'],
  [4,'臨休の貼り紙が嘘だったら泣くぞ。開いててよかった、本当に']]},
 {id:'tanabata',name:'七夕の短冊',icon:'🎋',from:[7,7],to:[7,7],taste:5,auto:5,sale:0,lines:[
  [4,'短冊の願いは一つだけ。「臨休しませんように」。天の川の向こうの支店も同じ願いだ'],
  [3,'鶏油の膜に星が映ってる。彦星も織姫も、今日は油多めで合流だ'],
  [1,'海苔を笹の葉に見立てるな。巻いて食え。願いは腹が満ちてからだ']]},
 {id:'halloween',name:'ハロウィン仮装営業',icon:'🎃',from:[10,31],to:[10,31],taste:0,auto:0,sale:10,lines:[
  [0,'家系警察のコスプレ疑惑が出てるが、俺は本物だ。海苔三枚、数えてみろ'],
  [3,'かぼちゃ色の鶏油、今日だけは仮装じゃない。本物の黄金だ'],
  [4,'仮装営業でも味は本物。お化けも並んで食券を買ってる。作法がいい']]},
 {id:'noodleday',name:'麺の日',icon:'🍜',from:[11,11],to:[11,11],taste:0,auto:11,sale:0,lines:[
  [2,'11月11日、麺が四本並んでる。やわめでも硬めでも、今日は麺が主役だ'],
  [0,'1111で麺の日か。系譜も作法も、まず麺をすすってからだ'],
  [4,'宇宙の果ての支店でも今日は麺の日だ。銀河中がすすり音で揺れてる']]}
]
// 毎月11日の月例麺の日。大型イベントと重なったら大型を優先し、
// 重複適用はしない（eventCurrent が大型を先に返す）。
const eventMonthly={id:'noodle-monthly',name:'麺の日（月例）',icon:'🍜',taste:0,auto:3,sale:0,lines:[
 [2,'毎月11日は麺の日。月例でも麺への敬意は大型級だ'],
 [4,'カレンダーに丸が付いてる日は、だいたい麺の日だ。通う理由が増える'],
 [1,'麺の日でもライスは大だ。主役がいても脇役は手を抜かない']]}
const eventMD=(m,d)=>m*100+d
// 現在のイベント定義 or null。期間は開始月日〜終了月日の両端含み、
// 年またぎ（12/31〜1/3）にも対応する。月例麺の日より大型優先。
function eventCurrent(date=new Date()){
 if(!date||typeof date.getMonth!=='function'||Number.isNaN(date.getTime()))return null
 const cur=eventMD(date.getMonth()+1,date.getDate())
 for(const ev of eventDefs){
  const from=eventMD(ev.from[0],ev.from[1]),to=eventMD(ev.to[0],ev.to[1])
  if(from<=to?cur>=from&&cur<=to:cur>=from||cur<=to)return ev
 }
 return date.getDate()===11?eventMonthly:null
}
// 効果フックは頻繁に呼ばれるので、その日の判定をキャッシュする。
// 日付が変われば次の呼び出しで自動的に切り替わる。
let eventCacheDay='',eventCacheEv=null
function eventNow(){
 const now=new Date(),day=now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate()
 if(day!==eventCacheDay){eventCacheDay=day;eventCacheEv=eventCurrent(now)}
 return eventCacheEv
}
const eventTastePct=()=>eventNow()?.taste||0
const eventAutoPct=()=>eventNow()?.auto||0
const eventSalePct=()=>eventNow()?.sale||0
// 旧セーブ（a.eventSeen なし）や壊れた値を空文字に補完する。
function eventNormalize(){
 if(typeof a.eventSeen!=='string')a.eventSeen=''
 return a.eventSeen
}
// 告知済みキー。月例は月ごと、年越しは開始年（12/31に告知したら
// 翌1/1〜1/3は再告知しない）で数える。
function eventSeenKey(ev,date){
 const y=date.getFullYear()
 if(ev.id==='noodle-monthly')return ev.id+'-'+y+'-'+(date.getMonth()+1)
 if(ev.id==='newyear'&&date.getMonth()===0)return ev.id+'-'+(y-1)
 return ev.id+'-'+y
}
const eventEffectText=ev=>[ev.taste?'味+'+ev.taste+'%':'',ev.auto?'提供+'+ev.auto+'%':'',ev.sale?'売上+'+ev.sale+'%':'']
 .filter(Boolean).join('・')
// イベント中なら toast と常連セリフ1本で告知する。同じイベント・
// 同じ年（月例は同じ月）では再表示しない。
function eventAnnounce(date=new Date()){
 const ev=eventCurrent(date)
 if(!ev)return false
 eventNormalize()
 const key=eventSeenKey(ev,date)
 if(a.eventSeen===key)return false
 a.eventSeen=key
 toast(ev.icon+' '+ev.name+' 開催中！ '+eventEffectText(ev))
 const line=ev.lines[Math.floor(Math.random()*ev.lines.length)]
 voice(line[1],line[0])
 save()
 return true
}
let eventLastCheck=0
function eventInit(){
 eventNormalize()
 eventLastCheck=Date.now()
 // 起動直後の「留守中に○杯提供！」toast を上書きしないよう少し遅らせる。
 setTimeout(()=>eventAnnounce(),2000)
}
// 開いたまま日付が変わってイベントが始まった場合も拾う。
// tick() から呼ばれるが、判定は1分に1回まで間引く。
function eventTick(now=Date.now()){
 if(now-eventLastCheck<60000)return
 eventLastCheck=now
 eventAnnounce(new Date(now))
}
