// 家系警察の査察（制約チャレンジ）。
// farm.js の後、game.js の前に読み込む。game.js 側の関数・変数
// (a, $, modal, fmt, voice, toast, rate, scale, save, render, fin) は
// 実行時に参照するので、トップレベルでは呼ばない。
// 本編へのフックは真偽値・数値のみを返し、a.audit が未初期化
// （起動時の settle 等）でも「ボーナス0・制約なし」になるよう守る。
// セーブ形式: a.audit = {done:{id:合格段階数}, active:null|{id,tier,goal,progress}}
// goal/progress は杯数の BigInt を文字列で保存する。
const auditDefs=[
 ['全部普通査察','再来店ボーナス（美味しさによる自動提供の上乗せ）が無効になります。',
  '初訪は全部普通。それが基準だ。基準なしに硬め濃いめを語るな。再来店の贔屓なしで、目標まで出し切ってみせろ',
  '全部普通でここまで出したか。基準を守る店は強い。……合格だ。次は硬めでもいい'],
 ['手作業禁止査察','タップによる手作業提供が0になります。侵略への迎撃は通常どおりできます。',
  '丼を叩くな。平ザルは置け。店の仕組みだけで回るかどうか、それを見に来た',
  '手作業なしで回ったな。ロットが崩れてない。……設備と仕込みが本物だということだ。合格'],
 ['農園なし査察','自社農場の美味しさ・自動提供への還元が無効になります。',
  '畑の力は借りるな。ネギが青いのは結構だが、寸胴の中身で勝負しろ',
  '農園なしでも骨は立ってる。畑は飾りじゃなく、土台の上に乗るものだ。合格'],
 ['フィーバー禁止査察','大繁盛フィーバーの提供倍率が無効になります（フィーバー自体は発生します）。',
  '行列の熱気でごまかすな。大繁盛の倍率は数えない。平常運転の実力を見せろ',
  '熱気なしでこの杯数か。平常で強い店は、繁盛しても崩れない。合格'],
 ['設備購入禁止査察','生産設備と店舗改装が購入できません。修行・仕込み研究・スキルは購入できます。',
  '新しい寸胴は買うな。今ある設備と改装でどこまで回せるか、腕の見せどころだ',
  '買い足しなしで回し切ったな。設備は数じゃない、使い切り方だ。合格'],
 ['味半分査察','美味しさの加算分（基本40点を除く）が半分になります。',
  '美味しさの上乗せは半分までだ。基本40点の土台が本物かどうか、舌で確かめる',
  '味を半分にされても客が来る。土台が太い証拠だ。……合格。海苔三枚、ちょうどいい'],
 ['図鑑なし査察','常連図鑑のコンプリートボーナス（自動提供への上乗せ）が無効になります。',
  '常連の顔色で味は決まらん。図鑑は閉じろ。寸胴と向き合って、目の前の一杯で勝負しろ',
  '図鑑なしでも客が並ぶ。常連は結果であって原因じゃない。……合格だ。図鑑は、開いていい'],
 ['同盟なし査察','派閥との同盟による自動提供・美味しさへの還元が無効になります。',
  '他人の艦隊の力を借りるな。同盟の還元は数えない。自店の寸胴で勝負しろ',
  '同盟なしでも骨が立つ。だからこそ同盟に意味がある。……合格だ。艦隊に、礼を言っておけ']
]
const auditSeconds=[1800,14400,115200]
const auditTimeText=['約30分','約4時間','約32時間']
let auditRenderPending=false
const auditUnlocked=()=>a.loop>=1||a.n>=10n**14n
function auditDoneCount(){
 const d=a.audit?.done
 if(!d||typeof d!=='object')return 0
 let s=0
 for(let i=0;i<auditDefs.length;i++){
  const v=Math.floor(d[i])
  if(Number.isFinite(v))s+=Math.max(0,Math.min(3,v))
 }
 return s
}
// 合格1段階ごとに自動提供+4%・味+2%（8種×3段階で最大24段階、+96%・+48%）。
const auditAuto=()=>4*auditDoneCount()
const auditTastePct=()=>2*auditDoneCount()
function auditActive(){
 const x=a.audit?.active
 if(!x||typeof x!=='object')return null
 const digits=v=>typeof v==='bigint'?v>0n:typeof v==='string'&&/^\d+$/.test(v)&&/[1-9]/.test(v)
 const progressOk=typeof x.progress==='bigint'?x.progress>=0n:
  typeof x.progress==='string'&&/^\d+$/.test(x.progress)
 return Number.isInteger(x.id)&&x.id>=0&&x.id<auditDefs.length&&
  Number.isInteger(x.tier)&&x.tier>=0&&x.tier<3&&digits(x.goal)&&progressOk?x:null
}
const auditIs=id=>auditActive()?.id===id
const auditNoRepeat=()=>auditIs(0)
const auditNoTap=()=>auditIs(1)
const auditFarmOff=()=>auditIs(2)
const auditNoFever=()=>auditIs(3)
const auditNoBuild=()=>auditIs(4)
const auditHalfTaste=()=>auditIs(5)
const auditNoBook=()=>auditIs(6)
const auditNoAlly=()=>auditIs(7)
function auditBig(v){
 if(typeof v==='bigint')return v
 if(typeof v==='string'&&/^-?\d+$/.test(v.trim()))return BigInt(v.trim())
 if(typeof v==='number'&&Number.isInteger(v))return BigInt(v)
 return null
}
// 旧セーブ（a.audit なし）や壊れた型を補完・初期化する。
function auditNormalize(){
 if(!a.audit||typeof a.audit!=='object'||Array.isArray(a.audit))a.audit={done:{},active:null}
 const src=a.audit.done&&typeof a.audit.done==='object'&&!Array.isArray(a.audit.done)?a.audit.done:{}
 const done={}
 for(let i=0;i<auditDefs.length;i++){
  const v=Math.floor(src[i])
  if(Number.isFinite(v)&&v>0)done[i]=Math.min(3,v)
 }
 let active=null
 const x=a.audit.active
 if(x&&typeof x==='object'&&Number.isInteger(x.id)&&x.id>=0&&x.id<auditDefs.length&&
    Number.isInteger(x.tier)&&x.tier>=0&&x.tier<3&&x.tier===(done[x.id]||0)){
  const goal=auditBig(x.goal),progress=auditBig(x.progress)
  // goal/progress stay BigInt in memory; save() stringifies them, so the
  // saved format is unchanged. Converting thousands of digits back and
  // forth on every gain() was measurable late-game tap/tick overhead.
  if(goal!==null&&goal>0n&&progress!==null&&progress>=0n)
   active={id:x.id,tier:x.tier,goal,progress}
 }
 a.audit={done,active}
 return a.audit
}
function auditInit(){
 auditNormalize()
 const b=$('audit')
 if(b)b.onclick=()=>auditOpen()
 auditSync()
}
// ボタンの表示/非表示・実施中表示と、開いている査察モーダルの進捗を更新する。
// 合格直後の再描画もここで行う（gain の最中には描画しない）。
function auditSync(){
 const b=$('audit')
 if(b){
  b.hidden=!auditUnlocked()
  b.classList.toggle('auditActive',!!auditActive())
  b.setAttribute('aria-label','家系警察の査察'+(auditActive()?'（実施中）':''))
 }
 const banner=$('fever')
 if(banner&&banner.childNodes&&banner.childNodes[1]){
  const label=auditNoFever()?' 査察中・倍率なし ':' 提供・売上 ×10 '
  if(banner.childNodes[1].textContent!==label)banner.childNodes[1].textContent=label
 }
 auditProgressSync()
 if(auditRenderPending){
  auditRenderPending=false
  render()
 }
}
function auditProgressSync(){
 const bar=$('auditBarFill'),text=$('auditProgressText')
 if(!bar||!text)return
 const x=auditActive()
 if(!x){
  bar.style.width='100%'
  text.textContent='査察に合格しました！'
  const cancel=$('auditCancel')
  if(cancel){cancel.disabled=true;cancel.textContent='合格済み'}
  return
 }
 const goal=auditBig(x.goal),progress=auditBig(x.progress)
 if(goal===null||goal<=0n||progress===null)return
 const pct=Math.min(100,Number(progress*1000n/goal)/10)
 bar.style.width=pct+'%'
 text.textContent='進捗 '+fmt(progress)+' / '+fmt(goal)+'杯（'+pct+'%）・残り '+fmt(goal>progress?goal-progress:0n)+'杯'
}
// gain() で実際に増えた杯数を受け取る。オフライン分もここを通る。
function auditGain(delta){
 if(!delta||delta<=0n)return false
 const x=auditActive()
 if(!x)return false
 const goal=auditBig(x.goal),progress=auditBig(x.progress)
 if(goal===null||goal<=0n||progress===null||progress<0n)return false
 const next=progress+delta
 if(next<goal){
  x.progress=next
  return false
 }
 const {id,tier}=x
 if(!a.audit.done||typeof a.audit.done!=='object')a.audit.done={}
 a.audit.done[id]=tier+1
 a.audit.active=null
 auditRenderPending=true
 voice(auditDefs[id][3],0)
 toast('査察合格！ '+auditDefs[id][0]+' 第'+(tier+1)+'段階　自動提供+4%・美味しさ+2%')
 save()
 const m=$('modal')
 if(m&&m.open&&m.querySelector('.auditList'))auditOpen()
 return true
}
function auditStart(id){
 auditNormalize()
 if(!auditUnlocked())return toast('家系警察の査察は、銀河の総本山（累計100兆杯）か2周目以降に解放されます')
 if(fin)return toast('宇宙崩壊後は査察を開始できません')
 if(a.audit.active)return toast('査察は同時に1つまでです')
 const tier=a.audit.done[id]||0
 if(tier>=3)return toast('この査察は完了しています')
 if(!baseRate())return toast('自動提供が0のため、査察を開始できません')
 // 目標は制約を適用した状態の自動提供速度 × 秒数。フィーバーや
 // 応援の倍率は含めないので、目安時間どおりに合格できる。
 a.audit.active={id,tier,goal:1n,progress:0n}
 let r=baseRate()
 if(a.supportUntil)r/=2n
 let goal=r*BigInt(auditSeconds[tier])/scale
 if(goal<1n)goal=1n
 a.audit.active.goal=goal
 voice(auditDefs[id][2],0)
 toast('査察開始：'+auditDefs[id][0]+' 第'+(tier+1)+'段階　目標 '+fmt(goal)+'杯')
 save()
 const m=$('modal')
 if(m&&m.open)m.close()
 render()
 auditSync()
}
function auditCancel(){
 auditNormalize()
 if(!a.audit.active)return
 const name=auditDefs[a.audit.active.id][0]
 a.audit.active=null
 toast('査察を中止しました（'+name+'）。進捗は消えますが、ペナルティはありません')
 save()
 render()
 auditOpen()
 auditSync()
}
function auditOpen(){
 auditNormalize()
 if(!auditUnlocked())return toast('家系警察の査察は、銀河の総本山（累計100兆杯）か2周目以降に解放されます')
 const stages=auditDoneCount(),active=a.audit.active,r=baseRate()/(a.supportUntil?2n:1n)
 let html='<h2>家系警察の査察</h2>'+
  '<p class="auditBonus">合格 <b>'+stages+'/'+auditDefs.length*3+'段階</b>　恒常ボーナス 自動提供 +'+auditAuto()+'%・美味しさ +'+auditTastePct()+'%</p>'+
  '<p><small>制約下で目標杯数を提供すると合格。いつでも中止でき、ペナルティはありません。留守中の提供も数えます。'+
  (r?'':'<br>自動提供が0のため、今は開始できません。')+'</small></p>'
 if(active){
  html+='<div class="auditActiveBox"><strong>実施中：'+auditDefs[active.id][0]+' 第'+(active.tier+1)+'段階</strong>'+
   '<div class="auditBar"><div id="auditBarFill"></div></div>'+
   '<small id="auditProgressText"></small>'+
   '<button class="small" id="auditCancel">査察を中止する</button></div>'
 }
 html+='<div class="auditList">'
 auditDefs.forEach(([name,desc],id)=>{
  const done=a.audit.done[id]||0
  const stars='★'.repeat(done)+'☆'.repeat(3-done)
  let next,button
  if(done>=3){
   next='査察完了'
   button='<button class="buy auditStart" disabled>査察完了</button>'
  }else{
   const estimate=r?fmt(r*BigInt(auditSeconds[done])/scale>0n?r*BigInt(auditSeconds[done])/scale:1n):'—'
   next='次は第'+(done+1)+'段階：目標 約'+estimate+'杯（開始時点の提供速度で'+auditTimeText[done]+'分）'
   const label=active&&active.id===id?'実施中':'開始'
   button='<button class="buy auditStart" data-audit-start="'+id+'"'+
    (active||fin||!r?' disabled':'')+'>'+label+'</button>'
  }
  html+='<div class="auditItem"><div class="auditInfo"><strong>'+name+'</strong> '+
   '<span class="auditStars" aria-label="'+done+'/3段階合格">'+stars+'</span>'+
   '<small>'+desc+'</small><small>'+next+'</small></div>'+button+'</div>'
 })
 html+='</div><small>合格1段階ごとに自動提供+4%・美味しさ+2%（最大'+auditDefs.length*3+'段階で自動+'+auditDefs.length*12+'%・味+'+auditDefs.length*6+'%）。'+
  '制約は倍率を削るだけで、進行の門にはなりません。</small>'
 const m=$('modal')
 if(m&&m.open&&m.querySelector('.auditList')){
  // 開いたままの再描画（中止・合格）では showModal を呼ばない。
  m.innerHTML=modalCloseButton+html
  $('close').onclick=()=>m.close()
 }else modal(html)
 const cancel=$('auditCancel')
 if(cancel)cancel.onclick=()=>auditCancel()
 m.querySelectorAll('[data-audit-start]').forEach(b=>b.onclick=()=>auditStart(Number(b.dataset.auditStart)))
 auditProgressSync()
}
