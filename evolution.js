// Persistent ranks, per-universe copies. The paid count drives prices and timers.
const evolution=(()=>{
 const thresholds=[3,5,10,20]
 const tiers=[
  ['資材共用・設備費10％引き','居抜き・改装費20％引き','一括発注・設備費25％引き','宇宙再開発・改装費50％引き'],
  ['弟子入り・修行枠＋1','食材調達・研究費25％引き','免許皆伝・修行枠＋2','秘伝継承・研究費50％引き'],
  ['湯切り・タップで全建設を0.1秒短縮','二刀流・短縮0.2秒','百裂湯切り・短縮0.4秒','神速・短縮0.8秒'],
  ['有糸分裂・初購入の完成時にもう1台','進化適応・最上位の増殖率2倍','突然変異・増殖した種類ごとに10％で解放済みの次の設備を1台生成','生命の定義・保有する店舗改装も増殖'],
  ['追い鶏油・5分仕込み','瞬間燻製・1分仕込み','時間圧縮・30秒仕込み','開闢の一滴・15秒仕込み'],
  ['宣戦布告・盾から呼び出し（再使用60秒）','敵対的暖簾分け・評判2倍','同時多発出店・2勢力を同時迎撃','昨日の敵は今日の店主・撃退後30秒間、自動提供2倍'],
  ['工匠・美味しさ100点ごとに新規建設速度＋10％（最大＋50％）','名工・上限＋100％','国宝・上限＋200％','造物主・上限＋400％']
 ]
 const tier=r=>thresholds.filter(n=>n<=r).length
 const stage=i=>tier(a.ranks[i])
 const levelText=(i,r)=>tiers[i].map((v,j)=>'<small class="'+(thresholds[j]<=r?'mint':'')+'">'+(thresholds[j]<=r?'✓ ':'')+'R'+thresholds[j]+'　'+v+'</small>').join('')
 function curve(r,rows){
  for(let i=1;i<rows.length;i++){
   const [x,y]=rows[i-1],[u,v]=rows[i]
   if(r<=u)return Math.round(y+(v-y)*(r-x)/(u-x))
  }
  return rows.at(-1)[1]
 }
 const period=r=>1000*curve(r,[[1,60],[3,50],[5,40],[10,30],[20,20],[30,15]])
 const percent=r=>Math.min(100,r+1)
 const raids=r=>[0,1,2].map(i=>curve(r,[[0,360,600,0],[1,120,180,15],[3,75,120,30],[5,45,75,45],[10,30,45,60],[20,15,30,90],[30,10,20,120]].map(row=>[row[0],row[i+1]])))
 function details(i,r){
  if(i===1)return '　通常の相性加算にも倍率を適用。修行9枠を超える分は1枠につき修行速度＋20％。'
  if(i===2)return '　勲章の迎撃力は倍率適用後に加算。'
  if(i===6)return '　設備・ロボ・工場の品質合計1段ごとに、仕込みと相性の合計の'+r+'％を味に加算（25段まで）。'
  if(i===3)return '　'+period(r)/1000+'秒ごとに各設備＋'+percent(r)+'％（端数は抽選）'
  if(i===5){const [lo,hi,cut]=raids(r);return '　襲来 '+lo+'〜'+hi+'秒・1勢力撃退で全作業 −'+cut+'秒'}
  return ''
 }
 const discount=k=>k==='g'?[0,10,10,25,25][stage(0)]:k==='shop'?[0,0,20,20,50][stage(0)]:k==='food'?[0,0,25,25,50][stage(1)]:0
 const extraSlots=(r=a.ranks[1])=>[0,1,1,2,2][tier(r)]
 const tapCut=()=>[0,100,200,400,800][stage(2)]
 const artisan=()=>1+Math.min([0,5,10,20,40][stage(6)],Math.floor(taste()/100))/10
 const copies=(k,i)=>a.copies?.[k]?.[i]||0
 const paid=(k,i,n)=>n-copies(k,i)
 function grant(k,i,count){
  const free=copies(k,i),cap=k==='g'?1e9:20+a.loop
  const n=Math.min(cap-free,count)
  if(n<=0)return 0
  a.copies??={g:[],shop:[]}
  a.copies[k][i]=free+n
  a[k][i]+=n
  return n
 }
 const split=(k,i)=>k==='g'&&stage(3)>=1&&paid(k,i,a.g[i])===0
 function grow(){
  const r=a.ranks[3],high=a.g.findLastIndex(Boolean)
  let total=0
  // Descending order prevents newborn mutations from multiplying in the same tick.
  for(const k of r>=20?['g','shop']:['g']){
   for(let i=a[k].length-1;i>=0;i--){
    if(!a[k][i])continue
    const points=a[k][i]*percent(r)*(k==='g'&&i===high&&r>=5?2:1)
    const n=grant(k,i,Math.floor(points/100)+Number(Math.random()*100<points%100))
    total+=n
    if(n&&k==='g'&&r>=10&&gear[i+1]&&(i+1<16||a.n>=gear[i+1][2])&&Math.random()<.1)total+=grant(k,i+1,1)
   }
  }
  return total
 }
 function init(now){
  const r=a.ranks[3]
  if(r&&!a.nextCopy)a.nextCopy=now+period(r)
 }
 function cut(now,ms,buildOnly=false){
  if(!ms||!a.jobs.length)return
  for(const j of a.jobs)if(!buildOnly||isBuild(j.k))j.until-=ms
  // Resolve prepaid items without crediting any extra production time.
  settle(now,now)
 }
 return {stage,levelText,period,raids,details,discount,extraSlots,tapCut,artisan,copies,paid,grant,split,grow,init,cut}
})()
