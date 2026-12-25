// 呼び戻しスープの熟成（第二の時間資源）。
// audit.js の後、game.js の前に読み込む。game.js 側の関数・変数
// (a, $, fin, fmt, voice, toast, baseRate, scale, hours, clockText,
// gain, save, render) は実行時に参照するので、トップレベルでは呼ばない。
// 本編へのフックは数値・真偽値のみを返し、a.soup が未初期化
// （起動時の settle 等）でも「ボーナス0・バフなし」になるよう守る。
// セーブ形式: a.soup = {age, last, buffUntil}
//   age: 熟成分（分単位、小数可） / last: 最終加算時刻（ms）
//   buffUntil: 追い炊きバフ終了時刻（ms、0 ならバフなし）
const soupReboilCost=720 // 追い炊き: 熟成12時間分
const soupSampleCost=360 // 味見: 熟成6時間分
const soupBuffMs=3600000 // 追い炊き1回で自動提供×2 が60分
const soupBuffCapMs=4*3600000 // バフ残り時間の上限4時間
const soupUnlocked=()=>a.loop>=1||a.n>=10n**7n
// 旧セーブ（a.soup なし）や壊れた型を補完・初期化する。
function soupNormalize(){
 // Fast path for the per-tick call once the shape is known good.
 const cur=a.soup
 if(cur&&typeof cur==='object'&&!Array.isArray(cur)
  &&Number.isFinite(cur.age)&&Number.isFinite(cur.last)&&Number.isFinite(cur.buffUntil)
  &&cur.age>=0&&cur.last>=0&&cur.buffUntil>=0)return cur
 if(!a.soup||typeof a.soup!=='object'||Array.isArray(a.soup))a.soup={age:0,last:0,buffUntil:0}
 const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:0
 // オブジェクト自体は差し替えない（保持している参照が古くならないように）。
 a.soup.age=num(a.soup.age);a.soup.last=num(a.soup.last);a.soup.buffUntil=num(a.soup.buffUntil)
 for(const k of Object.keys(a.soup))if(k!=='age'&&k!=='last'&&k!=='buffUntil')delete a.soup[k]
 return a.soup
}
// 起動時: 留守中の熟成を夜間営業上限 hours() でキャップして加算する。
// 解放前は加算せず last だけ更新する（解放した時点から熟成開始）。
// last が0（初回・旧セーブ）は現在時刻で初期化し、過去分は遡らない。
// 時計の巻き戻し（now<last）では加算も last の巻き戻しもしない
// （last を戻すと時計が復帰したときに二重に加算されてしまう）。
function soupInit(now=Date.now()){
 const s=soupNormalize()
 if(!s.last){s.last=now;return s}
 if(now>s.last){
  if(soupUnlocked())s.age+=Math.min((now-s.last)/60000,hours()*60)
  s.last=now
 }
 return s
}
// オンライン中の熟成加算。tick() から毎回呼ばれる。
function soupTick(now=Date.now()){
 const s=soupNormalize()
 // バフ期限切れは settle が分割して清算済みのはずだが、単独で
 // 呼ばれた場合や清算を挟まなかった場合に備えてここでも落とす。
 if(s.buffUntil&&s.buffUntil<=now)s.buffUntil=0
 if(!s.last){s.last=now;return s}
 if(now<=s.last)return s
 if(soupUnlocked())s.age+=(now-s.last)/60000
 s.last=now
 return s
}
// 味ボーナス: 熟成10時間で+8%、100時間で+16%、1000時間で+24%、上限+60%。
function soupTastePct(){
 const age=a.soup?.age
 if(!soupUnlocked()||typeof age!=='number'||!Number.isFinite(age)||age<=0)return 0
 return Math.min(60,Math.floor(8*Math.log10(1+age/60)))
}
// 追い炊きバフ中か。feverUntil / supportUntil と同じ約束で
// 「buffUntil が入っている間は有効」とし、期限の清算は settle の
// 分割（期限前は×2・期限後は通常）と soupTick が担う。これで
// 留守中に期限が切れても、切れるまでの分は×2で清算される。
const soupBuff=()=>!!a.soup?.buffUntil
const soupAgeText=age=>age>=60?Math.floor(age/60)+'時間':Math.floor(age)+'分'
// 味見の即時杯数: フィーバー・追い炊き倍率を含めない素の自動提供30分分。
const soupSampleYield=()=>baseRate()*1800n/scale
// 仕込みモーダル内に差し込むセクション。未解放なら何も出さない。
function soupSection(now=Date.now()){
 if(!soupUnlocked())return ''
 const s=soupNormalize(),buffLeft=Math.max(0,s.buffUntil-now)
 const sample=soupSampleYield()
 const wait=cost=>s.age>=cost?'':'（あと約'+Math.ceil((cost-s.age)/60)+'時間）'
 const reboilOff=s.age<soupReboilCost||buffLeft>=soupBuffCapMs
 const sampleOff=s.age<soupSampleCost||sample<=0n
 return '<section class="soupBox"><h3>呼び戻しスープ</h3>'+
  '<p class="soupStatus">熟成 <b>'+soupAgeText(s.age)+'</b>　味ボーナス <b>+'+soupTastePct()+'%</b></p>'+
  (buffLeft?'<p class="soupBuff">追い炊き中：自動提供×2（残り '+clockText(buffLeft)+'）</p>':'')+
  '<small>寸胴のスープは実時間で熟成し、溜めるほど美味しさが上がります。使うとその分だけ熟成が減ります。</small>'+
  '<div class="soupBtns">'+
  '<button class="buy soupBtn" id="soupReboil"'+(reboilOff?' disabled':'')+'>追い炊きする'+
  '<small>熟成12時間消費・60分間 自動提供×2'+
  (buffLeft>=soupBuffCapMs?'（上限4時間まで効いています）':wait(soupReboilCost))+'</small></button>'+
  '<button class="buy soupBtn" id="soupSample"'+(sampleOff?' disabled':'')+'>味見する'+
  '<small>熟成6時間消費・自動提供30分分'+(sample>0n?' +'+fmt(sample)+'杯':'')+
  (sample<=0n?'（自動提供が必要です）':wait(soupSampleCost))+'</small></button>'+
  '</div></section>'
}
function soupBind(){
 const reboil=$('soupReboil'),sample=$('soupSample')
 if(reboil)reboil.onclick=()=>soupReboil()
 if(sample)sample.onclick=()=>soupSample()
}
function soupReboil(now=Date.now()){
 soupTick(now)
 const s=a.soup
 if(fin)return toast('宇宙崩壊後は追い炊きできません')
 if(!soupUnlocked())return toast('呼び戻しスープは、地球家系化（累計1000万杯）か2周目以降に解放されます')
 if(s.age<soupReboilCost)return toast('熟成が足りません（追い炊きには12時間必要です）')
 if(s.buffUntil-now>=soupBuffCapMs)return toast('追い炊きは上限（4時間）まで効いています')
 s.age-=soupReboilCost
 s.buffUntil=Math.min(now+soupBuffCapMs,Math.max(now,s.buffUntil)+soupBuffMs)
 $('modal').close()
 voice('追い炊きしたな。骨の香りが立って、鶏油まで甘くなってる。今日は油多めが正解だ',3)
 toast('追い炊き！ 60分間 自動提供×2（残り '+clockText(s.buffUntil-now)+'）')
 save();render()
}
function soupSample(now=Date.now()){
 soupTick(now)
 const s=a.soup
 if(fin)return toast('宇宙崩壊後は味見できません')
 if(!soupUnlocked())return toast('呼び戻しスープは、地球家系化（累計1000万杯）か2周目以降に解放されます')
 if(s.age<soupSampleCost)return toast('熟成が足りません（味見には6時間必要です）')
 const v=soupSampleYield()
 if(v<=0n)return toast('自動提供が0のため、味見では杯数が増えません')
 s.age-=soupSampleCost
 $('modal').close()
 voice('味見のレンゲ一杯で分かった。継ぎ足しの厚みが違う。これ、ライスにかけてもいい？',3)
 gain(v)
 if(!fin)toast('味見で '+fmt(v)+' 杯追加！')
 save()
 if(!fin)render()
}
