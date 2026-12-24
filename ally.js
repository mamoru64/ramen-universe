// 派閥との同盟。侵略してきた4勢力のうち、評判を得た勢力と
// 1つだけ同盟を結べる。同盟勢力の評判に応じて、その勢力らしい
// 割合ボーナスが付く。切り替え・解除は無料でいつでもできる。
// manager.js の後、game.js の前に読み込む。game.js / farm.js /
// invasion.js 側の関数・変数 (a, voice, toast, save, render,
// invasion) は実行時に参照するので、トップレベルでは呼ばない。
// セーブ形式: a.ally = -1（同盟なし）または 0..3（勢力番号）。
// 同盟は宇宙崩壊を越えて継承される（reset() 参照）。
const allyFactions=[
 ['醤油銀河','美味しさ','同盟だ。醤油のキレは任せろ。……ただし濃いめ・燻製増しは譲らん。艦隊全員、全部普通で並べ！'],
 ['結晶次元','売上（単価）','同盟を結ぼう。塩のひと粒まで、この丼を守る。鶏油多めで頼む。……剣よりレンゲが似合う日が来るとは'],
 ['赤味噌星雲','全農園の生産','同盟だ！ 畑も寸胴も任せろ。生姜多めで腹ごしらえしてから働くぞ。半ライス、忘れるな'],
 ['極太麺次元','自動提供','同盟だ。提供の山は俺たちが築く。大盛り・ニンニクで全軍出撃だ。海苔も増せ！']
]
// 効果量: 評判1→4%、9→15%、99→30%、999→45%、上限60%。
const allyPctFor=rep=>typeof rep!=='number'||!Number.isFinite(rep)||rep<=0?0
 :Math.min(60,Math.floor(15*Math.log10(1+rep)))
// 旧セーブ（a.ally なし）や壊れた値を「同盟なし」に補完する。
function allyNormalize(){
 if(!Number.isInteger(a.ally)||a.ally<-1||a.ally>3)a.ally=-1
 return a.ally
}
function allyInit(){allyNormalize()}
// 現在の同盟の効果量。a.ally / a.rep が未初期化でも0を返す。
function allyPct(){
 const i=a.ally
 return Number.isInteger(i)&&i>=0&&i<=3?allyPctFor(a.rep?.[i]):0
}
// 本編・農園へのフック。対象勢力と同盟中だけ効果量、それ以外は0。
const allyTastePct=()=>a.ally===0?allyPct():0
const allySalePct=()=>a.ally===1?allyPct():0
const allyFarmPct=()=>a.ally===2?allyPct():0
const allyAutoPct=()=>a.ally===3?allyPct():0
// 同盟・切り替え・解除。i=-1 で解除。評判0の勢力とは結べない。
function allySet(i){
 allyNormalize()
 if(!Number.isInteger(i)||i<-1||i>3)return false
 if(i===a.ally)return false
 if(i>=0&&!(a.rep?.[i]>0)){toast('評判が必要：まず'+allyFactions[i][0]+'を撃退して評判を得てください');return false}
 const before=a.ally
 a.ally=i
 if(i>=0){
  voice(allyFactions[i][2],invasion.offset+i)
  toast(allyFactions[i][0]+'と同盟！ '+allyFactions[i][1]+' +'+allyPct()+'%')
 }else{
  voice('同盟解消か。……まあ、丼は逃げねえ。また腹が減ったら食いに来る',invasion.offset+before)
  toast('同盟を解除しました')
 }
 save();render()
 return true
}
// 宇宙評判（盾ゲージ）の各勢力行に置く同盟ボタン。
function allyButton(i){
 const rep=a.rep?.[i]||0,on=a.ally===i,can=rep>0
 const label=on?'同盟中（解除）':can?'同盟する':'評判が必要'
 const effect=allyFactions[i][1]+(can||on?' +'+allyPctFor(rep)+'%':'')
 return '<button class="allyBtn'+(on?' allyOn':'')+'" data-ally="'+(on?-1:i)+'"'
  +(on||can?'':' disabled')+' aria-pressed="'+on+'">'+label
  +'<small>'+effect+'</small></button>'
}
// 見出し付近に出す、現在の同盟と効果の1行説明。
function allySummaryLine(){
 const i=a.ally
 if(Number.isInteger(i)&&i>=0&&i<=3&&a.rep?.[i]>0)
  return '<p class="allyNow">同盟中：<b>'+allyFactions[i][0]+'</b>　'+allyFactions[i][1]+' +'+allyPct()+'%<small>切り替え・解除は自由</small></p>'
 return '<p class="allyNow">同盟なし<small>評判のある勢力と1つだけ同盟でき、評判に応じたボーナスが付きます。切り替え・解除は自由</small></p>'
}
// ボタン押下後は summary を同じ container で描き直す。bubble
// （#meterNote）は閉じず、スクロール位置も保つ。
function allyBind(container){
 container.querySelectorAll?.('[data-ally]').forEach(b=>{
  b.onclick=()=>{
   const y=container.scrollTop
   if(allySet(Number(b.dataset.ally)))invasion.summary(container)
   container.scrollTop=y
  }
 })
}
