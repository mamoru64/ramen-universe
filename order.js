// 常連の注文票（放置版クエスト）。常連が1件だけ注文を出し、
// 提供し続けるだけで自動達成して「常連の太鼓判」バフが付く。
// 能動操作は不要で、進捗は常連図鑑モーダル内でだけ見える。
// event.js の後、game.js の前に読み込む。game.js 側の関数・変数
// (a, regulars, baseRate, scale, fmt, clockText, voice, toast) は
// 実行時に参照するので、トップレベルでは呼ばない。効果フックは
// a.order が未初期化（起動時の settle 等）でも0を返す。
// セーブ形式: a.order = {who, goal, progress, buffUntil, done}
//   who: 注文主の常連インデックス（-1 = 注文なし）
//   goal / progress: 目標・進捗の杯数（BigInt の文字列）
//   buffUntil: 太鼓判バフ終了時刻（ms、0 ならバフなし）
//   done: 達成回数。周回しても注文と達成回数は継続する（reset 参照）。
const orderBuffMs=1800000 // 達成1回で30分
const orderBuffCapMs=2*3600000 // 重ねがけは期限延長のみ、上限2時間
const orderGoalSeconds=1800 // 目標は発注時点の自動提供30分分
const orderGoalMin=100n // ただし最低100杯
const orderUnlocked=()=>a.loop>=1||a.n>=1000n
// 注文セリフ（{n} は目標杯数）と達成セリフ。図鑑の25人分、
// インデックスは regulars と同じ。図鑑には登録されない通常 voice。
const orderLines=[
 {ask:['全部普通を、作法通りに{n}杯。乱れは許さん。海苔は三枚、数えながら提供しろ','注文票だ。{n}杯、全部普通。初回で硬め濃いめ多めを出すような真似はするな','系譜の確認も兼ねて{n}杯頼む。麺箱は見た。あとは丼で証明しろ'],
  done:['……完璧だ。系譜に刻んでおく','全部普通でこの完成度。職務質問はなしだ。太鼓判を押そう','乱れなし。作法よし。……明日も同じ席で待ってる']},
 {ask:['海苔増し・大ライスで{n}杯分頼む。海苔は巻くためにある。数、間違えるなよ','{n}杯だ。ライスの炊き上がりと海苔の枚数だけは絶対に妥協するな','注文票？　いいぜ。{n}杯、全部に大ライス。米が主役、麺は最高のおかずだ'],
  done:['完まくした。丼の底の文字、今日も拝めた。太鼓判だ','海苔巻きライス、最後の一口まで計算通り。……血圧のことは明日考える','米が消えた。麺も消えた。残ったのは満足だけだ']},
 {ask:['麺やわめで{n}杯。硬め一辺倒の風潮に、静かに抗ってくれ','{n}杯、全部やわめ。伸びてるんじゃない、スープと一体化させるんだ','平ザルの一振り、見てるよ。{n}杯分、麺と会話しながら湯切りしてくれ'],
  done:['モチモチだ。これが麺の真価だよ。太鼓判を押そう','短い麺、すすり切って、噛んで、飯。全部計算されてた','やわめでここまで旨い。硬め派の兄ちゃんにも一口やれ']},
 {ask:['油多めで{n}杯。黄金の膜が均一かどうか、一杯ずつ見てるからね','{n}杯頼むよ。味変の順番は守る。まずそのまま、次にニンニク、最後に生姜と酢','鶏油の香りで店の調子が分かる。{n}杯分、寸胴の前で深呼吸させてくれ'],
  done:['膜が星空みたいに光ってる。太鼓判だね','唇に残る香りで帰り道まで旨い。油多めの特権を堪能したよ','最初から酢を入れる客がいたら止めてくれ。……今日の膜は完璧だった']},
 {ask:['並・味玉で{n}杯。直系だの資本系だの言う前に、まず旨い一杯を積み重ねてくれ','{n}杯だ。スープ調整の貼り紙が出ても慌てるな。妥協しない店だって分かる','何十年も通ってる理由を、{n}杯で証明してくれ。味玉の半熟、頼んだぞ'],
  done:['ああ、これだよ。何十年通っても、この一口で全部許せる。太鼓判だ','昨日の味と今日の味が違う。それが生きてる証拠だ','健康診断の数値？　見てない。見たら通えなくなる。……旨かった']},
 {ask:['硬め・油多め、{n}杯。後輩ノ湯切リ、監査シマス。余計ナ一振リハ減点デス','注文票ヲ受領。{n}杯、規定値内ノ硬サデ。デモ「何カ」モ忘レナイデクダサイ','退勤後ノ着席。{n}杯分、客側カラ見守リマス。替エノ店ハアリマセン'],
  done:['全杯、完飲。塩分ニヨル腐食ハ保証対象外。太鼓判ヲ押シマス','湯切リ精度、合格。後輩タチ、ヨク育チマシタ','「イツモノ」デ通ジル店。個体識別、完了デス']},
 {ask:['並・端豚指定で{n}杯。形状不良の焼豚は全数回収する。ライスも忘れるな','{n}杯、検品する。海苔は三枚、飯は四口。設計段階の話は今さらしない','検体を{n}杯分追加だ。上司には言うなよ。規格外の旨さ、待ってる'],
  done:['規格外の旨さを検出。規格のほうを直しておいた。太鼓判だ','端豚、全数回収完了。……切り落としのラベル、また貼っとく','昨日のスープと完全一致。昨日も旨かったって意味だ']},
 {ask:['味濃いめ・海苔増しで{n}杯。食券は先、着陸は後、もう覚えたよ','三光年かけて来たんだ。{n}杯分、臨休の投稿が届く前に食べさせて','{n}杯頼むね。母船のみんなへの土産、冷凍で六万食いける？　まずは味見から'],
  done:['四つある胃のうち三つがもう一杯と言ってる。残り一つは飯だって。太鼓判！','母星の海までこの味にしたい。地球の家系、恐るべし','箸ってすごい発明だね。触手でも丼が持てたよ']},
 {ask:['大盛り・ライス無限で{n}杯。すまん、隣の人の味玉まで吸ったら食券に付けといて','{n}杯分、吸い込む準備はできてる。麺が汁を吸う前に、俺が吸う','注文票だ。{n}杯。海苔が三枚ともこっち向くやつ、頼む'],
  done:['光すら逃さない俺の中から、燻製の香りだけ鼻に抜けた。太鼓判だ','丼は返した。そっちからは止まって見えるだけだ','替え玉は要らん。一口目がまだ落ちてくる途中だ。……旨かった']},
 {ask:['全部普通で{n}杯。……今、誰か私を呼びました？　注文票ですね、受けます','{n}杯、全部普通。私が濃いめを頼んだら明日からそれが普通になる。責任重大です','並と普通は別人です。量の担当はあっち。私は味の「普通」を{n}杯分見届けます'],
  done:['今日は本当に普通で旨い。私が言うんだから、相当だよ。太鼓判','薄いって言ったら「これが普通です」って返される店じゃなかった。安心した','宇宙が変わっても普通は普通。……少しだけ、醤油が立ってたけど']},
 {ask:['麺やわめ・味玉半分で{n}杯。天地は六日で造れたが、寸胴は焦らんでええ','{n}杯頼む。臨休の貼り紙だけは勘弁してくれ。膝から崩れる','「神様でも最後尾です」か。よし。{n}杯分、並んで待つ。そういう店が長続きする'],
  done:['一口で分かった。次の宇宙にも豚と鶏と大豆は必ず入れておく。太鼓判じゃ','黄身の半熟、わしには割れん芸当じゃ。見事','宇宙を作り直すから、寸胴の種だけ少し取っといてくれんか']},
 {ask:['硬め・濃いめ・油少なめで{n}杯。工場スープだと聞いて抗議に来た。……まず食べてからだ','{n}杯。麺箱がない店は信用できない。系譜が確認できるまで通うしかないな'],
  done:['工場でも、客の熱は偽物じゃない。……認めよう。太鼓判だ','旨いのが腹立つ。抗議文は、もう少し通ってから書き直す']},
 {ask:['全部多めで{n}杯。連れがあと三人来るんで席だけ。食券？　あとでまとめて','{n}杯分、写真撮っていい？　麺が伸びる前に、映えの方が大事でしょ'],
  done:['ニンニク全部入れた。卓上のやつ、使い放題でしょ？　……旨かった、太鼓判','並んでる間に動画見てただけなのに最後尾だったけど、この味なら許す']},
 {ask:['硬め・濃いめ・多めで{n}杯。撮影、許可いただけますか？　顔は映しません、丼だけです','{n}杯分、サムネは海苔三枚で決まりだ。登録者千人いったら記念配信したい'],
  done:['この一口、切り抜き確定。……いや、全部見てほしい。太鼓判です','スープ調整の貼り紙、編集でカットするけど、むしろ推せる']},
 {ask:['並・麺少なめで{n}杯、急いで。開いてるうちに食べたいんです','{n}杯……私が来ても開いてる店、初めてです。定休日とは別人なんですよ'],
  done:['こんなに旨いなら、明日も開けてください。私、来ませんから。太鼓判です','臨休の貼り紙を貼るのは私じゃないんです。でも、今日は貼られなくてよかった']},
 {ask:['味薄め・油少なめで{n}杯。和平条約の最後の条項、海苔三枚を確認しに来た','{n}杯。食券は先、着席は後。この秩序を我が国にも導入したい'],
  done:['我が星では「全部普通」は最高の敬意を表す言葉として登録された。太鼓判を押そう','代表待ちは条約違反です。……この店の行列は、秩序が美しい']},
 {ask:['全部普通・海苔三枚ちょうどで{n}杯。監査だ。ほうれん草の量も見ている','{n}杯。部下が世話になっている。あいつはうるさいが、店を守るためだ'],
  done:['海苔三枚、鶏油の膜よし。合格だ。太鼓判を押す','系譜は大事だ。だが、目の前の一杯を粗末にしない店に、系譜を語る資格がある']},
 {ask:['いつもので{n}杯。まだ開いてるかい。……よかった。最後の一杯は、ここでと決めてた','{n}杯分、行列の最後尾から見る赤提灯が一番好きなんだ。ゆっくりでいい'],
  done:['何周しても、この味だけは覚えてる。覚えてるから、また来られる。太鼓判だ','ああ、旨い。……これで終わっても、悔いはない。いや、もう一杯']},
 {ask:['全部普通で{n}杯、すすり比べ用です。どうも、SUSUR◯です。今日は家系ラーメン宇宙一に来ています','{n}杯分、すすります！　海苔巻きライスもいきます。撮影、よろしくお願いします'],
  done:['すすります！　ずるずる……最高！　太鼓判です！　毎日ラーメン健康生活！','完まく、いきます！　丼の底が見えるまで、すすり切りました。完成度が高い']},
 {ask:['並・油少なめ・味薄めで{n}杯。昨日の味と今日の味は違う。それでいい','{n}杯。スープ調整の貼り紙は私の寝言だ。起こすな、育てろ。……注文は静かに頼む'],
  done:['今日の寸胴はよく育っている。私の輪郭、濃く見えるだろう。太鼓判だ','継ぎ足すたびに、私は少し若返って、少し老ける。呼び戻しとはそういう生き物だ']},
 {ask:['並・大ライス・海苔増しで{n}杯。鳥は追い払った。カラスと和解した、とも言う','{n}杯。ネギは刻みたてが命だ。畑から丼まで、俺が歩いて運ぶ距離が一番短い'],
  done:['海苔巻きライスは畑の夢だ。米も海苔も俺の管轄じゃないのに、夢に出る。太鼓判だ','出荷相場が跳ねたら教えてくれ。……今は歩いているけど、情報が命なんだ']},
 {ask:['麺やわめ・味薄め・野菜は普通で{n}杯。野菜マシマシで……あ、ここは家系でした','{n}杯。麺が短い、すすり切れる。母次元では麺と格闘していたのに、ここでは会話ができる'],
  done:['この完成度、母次元にレポートします。「全部普通」が一番難しい、と。太鼓判です','海苔が三枚立っている。飾りじゃないんですね。ライスを巻くための設計なんですね']},
 {ask:['並・味薄め・油少なめで{n}杯。相場の波は読めても、素材の値段は舌で当てる。薄め少なめで頼む','{n}杯だ。完まくは損切りできない。丼の底が見えるまで、持ち続けてくれ'],
  done:['完まくした。損切りなし、配当は満足だ。太鼓判を押そう','ネギ一粒まで有り難い。相場師の舌でも、この一杯は値が付けられない']},
 {ask:['全部普通で{n}杯。審査席の真ん中から見ている。海苔三枚の格付け、頼んだぞ','{n}杯。品評会で満点を付けた日も、自分の注文は全部普通。基準を見せてくれ'],
  done:['青さは格付け最高級。審査員長として、太鼓判を押そう','海苔三枚、立っていた。基準を持った店だ。満点に近い']},
 {ask:['硬め・大ライス・海苔増しで{n}杯。注文票は束ねて運んできた。自分の分は、最後でいい','{n}杯頼む。配達先は三光年先でも、麺が伸びる前に届ける。まずはここで受け取る'],
  done:['配達完了。自分の分も、やっと食べられた。太鼓判だ','臨休じゃなくてよかった。注文票の束も、丼も、全部届いた']}
]
const orderFallback={ask:['いつもので{n}杯頼む。完まくするまで帰らない'],done:['完まくした。太鼓判だ']}
// 旧セーブ（a.order なし）や壊れた値を補完する。オブジェクト自体は
// 差し替えない（soupNormalize と同じ作法）。
// goal/progress はメモリ内では BigInt で保持する。セーブ時は save() の
// replacer が文字列化するので、保存形式（文字列）は従来通り。後半では
// 数千桁になるため、gain() のたびに文字列⇔BigInt 変換を繰り返すと
// タップ・tick の両方で効いてくる。
function orderNormalize(){
 const o=a.order
 // Fast path: already normalized by a previous call in this session.
 if(o&&typeof o==='object'&&!Array.isArray(o)
  &&typeof o.goal==='bigint'&&typeof o.progress==='bigint'
  &&Number.isInteger(o.who)&&Number.isInteger(o.done)
  &&typeof o.buffUntil==='number')return o
 if(!o||typeof o!=='object'||Array.isArray(o))a.order={who:-1,goal:0n,progress:0n,buffUntil:0,done:0}
 const n=a.order
 const big=v=>{
  try{const x=BigInt(v);return x>0n?x:0n}catch{return 0n}
 }
 n.goal=big(n.goal);n.progress=big(n.progress)
 if(!Number.isInteger(n.who)||n.who<0||n.who>=orderLines.length||n.goal===0n){n.who=-1;n.goal=0n;n.progress=0n}
 if(typeof n.buffUntil!=='number'||!Number.isFinite(n.buffUntil)||n.buffUntil<0)n.buffUntil=0
 if(!Number.isInteger(n.done)||n.done<0)n.done=0
 for(const k of Object.keys(n))if(!['who','goal','progress','buffUntil','done'].includes(k))delete n[k]
 return n
}
// 太鼓判バフ中か。feverUntil / soupBuff と同じ約束で「buffUntil が
// 入っている間は有効」とし、期限の清算は settle の分割（期限前は
// バフあり・期限後はなし）と orderTick が担う。
const orderBuff=()=>!!a.order?.buffUntil
const orderAutoPct=()=>orderBuff()?10:0
const orderTastePct=()=>orderBuff()?5:0
// 目標杯数: 発注時点の自動提供速度（baseRate()/scale 杯/秒）の
// 30分分。フィーバー・追い炊き倍率は含めない素の速度で数える。
function orderGoal(){
 const goal=baseRate()*BigInt(orderGoalSeconds)/scale
 return goal>orderGoalMin?goal:orderGoalMin
}
// 注文主を選ぶ。図鑑で遭遇済み（a.book にキーがある）常連を優先し、
// いなければ初期5人。前回の注文主とは変える（候補が1人だけなら除く）。
function orderPick(prev){
 let pool=[]
 for(let i=0;i<orderLines.length;i++)if(a.book&&i in a.book)pool.push(i)
 if(!pool.length)pool=[0,1,2,3,4]
 const fresh=pool.filter(i=>i!==prev)
 if(fresh.length)pool=fresh
 return pool[Math.floor(Math.random()*pool.length)]
}
// 新しい注文を発注する。progress は達成時の余りをそのまま引き継ぐ。
function orderIssue(prev=-1){
 const o=orderNormalize()
 o.who=orderPick(prev)
 o.goal=orderGoal()
 return o
}
const orderAskLine=o=>{
 const lines=(orderLines[o.who]||orderFallback).ask
 return lines[o.done%lines.length].replace('{n}',fmt(BigInt(o.goal)))
}
const orderDoneLine=who=>{
 const o=orderNormalize(),lines=(orderLines[who]||orderFallback).done
 return lines[Math.max(0,o.done-1)%lines.length]
}
// 提供杯数を進捗に加算する。gain() から実際に増えた杯数で呼ばれる
// （タップ・自動・留守清算・仕込み受取すべて含む）。達成したら
// バフを延長し、次の注文を即発注する。留守中の大量提供で何件も
// 達成しうるので、告知は最後の1件にまとめ、1回の加算で処理する
// 件数にも上限を置く（余りは進捗に残り、次の提供で続きを処理する）。
function orderGain(v,now=Date.now()){
 if(!v||v<=0n)return 0
 const o=orderNormalize()
 if(!orderUnlocked())return 0
 if(o.who<0){
  orderIssue()
  if(!o.done)toast('🧾 常連の注文票が届きました（進捗は常連図鑑で確認）')
 }
 let progress=o.progress+v,count=0,lastWho=o.who
 while(progress>=o.goal&&count<100){
  progress-=o.goal
  lastWho=o.who
  o.done++;count++
  o.buffUntil=Math.min(now+orderBuffCapMs,Math.max(now,o.buffUntil)+orderBuffMs)
  orderIssue(lastWho) // 目標はその時点（バフ込み）の速度で再計算
 }
 if(progress>=o.goal){
  // 目標が現在の速度に対して小さすぎる（発注後に速度が跳ねた等）場合、
  // 余りを捨てて現在の速度で発注し直す。毎tick達成が連打されるのを防ぐ。
  progress=0n;orderIssue(lastWho)
 }
 o.progress=progress
 if(count){
  voice(orderDoneLine(lastWho),lastWho)
  toast('🧾 注文票達成'+(count>1?' ×'+count:'')+'！ 常連の太鼓判：自動提供+10%・味+5%（残り '+clockText(o.buffUntil-now)+'）')
 }
 return count
}
// 起動時: 解放済みで注文がなければ発注する。セリフは出さず、
// 初回だけ toast で知らせる（留守清算で先に発注済みなら何もしない）。
function orderInit(now=Date.now()){
 const o=orderNormalize()
 if(o.buffUntil&&o.buffUntil<=now)o.buffUntil=0
 if(orderUnlocked()&&o.who<0){
  orderIssue()
  if(!o.done)toast('🧾 常連の注文票が届きました（進捗は常連図鑑で確認）')
 }
 return o
}
// tick() から呼ばれる。バフ期限切れは settle が分割して清算済みの
// はずだが、清算を挟まなかった場合に備えてここでも落とす。
function orderTick(now=Date.now()){
 const o=a.order
 if(o&&o.buffUntil&&o.buffUntil<=now)o.buffUntil=0
}
// 常連図鑑モーダル内に出す現在の注文票（1〜2行）。未解放・注文なし
// なら空文字。regulars.js はこのファイルより前に読み込まれるため、
// 呼び出し側は typeof ガードでこの関数を参照する。
function orderSummaryLine(now=Date.now()){
 const o=orderNormalize()
 if(!orderUnlocked()||o.who<0)return ''
 const goal=BigInt(o.goal),progress=BigInt(o.progress)
 const pct=goal>0n?Math.min(100,Number(progress*100n/goal)):0
 const buff=o.buffUntil>now?'　太鼓判バフ残り '+clockText(o.buffUntil-now):''
 return '<div><small class="bookStats">🧾 現在の注文票：'+regulars[o.who].name+'　目標 '+fmt(goal)+'杯（'+pct+'%）'
  +buff+'　達成 '+o.done+'回</small><br><small>「'+orderAskLine(o)+'」</small></div>'
}
