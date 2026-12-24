const kitchens=[
 ['shop','開店当日','開店する','カウンターは八席。寸胴はひとつ。赤提灯の電球は昨日替えた。'],
 ['robot','湯切りロボ参戦','湯切りロボを導入','ロボの腕が増えたので、カウンターを二席減らした。'],
 ['factory','全自動スープ工場','全自動スープ工場を導入','寸胴の点検に片道四十分。端から端まで店内なので、当然、店炊き。'],
 ['space','軌道上の厨房','累計2億杯','地球が見える席は人気だ。地球から来た客には、ちょっと酔うと不評。'],
 ['singularity','重力崩壊','累計100兆杯','替えたばかりの電球から光が出てこない。おろしニンニクも容器ごと消えた。'],
 ['concept','概念化する店内','累計10京杯','天井に暖簾を掛けたら客が入ってきた。下から見上げると全員俺だった。'],
 ['void','虚無のカウンター','2周目以降に累計100垓杯','壁も床も消えた。赤提灯だけが残った。誰かが向こうで食券を買った。']
]
function kitchenIndex(n,g){
 return n>=10n**22n?6:n>=10n**17n?5:n>=10n**14n?4:n>=200000000n?3:g[5]?2:g[4]?1:0
}
let currentKitchen=-1
function showKitchen(){
 const index=kitchenIndex(a.n,a.g)
 if(index===currentKitchen)return
 const old=currentKitchen
 currentKitchen=index
 a.album=Math.max(a.album||0,index,a.loop>1?6:a.loop?5:0)
 const img=$('scene')
 if(!img)return
 const [file,name]=kitchens[index]
 document.body.dataset.era=file
 img.alt=name
 img.src=file+'.webp'
 $('serve').dataset.kitchen=file
 $("serve").style.setProperty('--kitchen','url('+file+'.webp)')
 $('album').title='店内アルバム　'+name
 $('album').classList.toggle('new',old>=0&&index>old)
 if(old>=0&&!fin){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.3},{opacity:1}],{duration:500})
  voice(['','おい、平ザル持ってるあの腕、客の真上通るのかよ。','入口にヘルメット置いてある家系、初めて見たわ。','窓の外、地球じゃねえか。駐車券どこで出すんだよ。','海苔が全部あの黒い穴に吸われた。三枚分返せ。','天井の客と目が合ったんだが、あいつも俺と同じ丼すすってねえか？','何もない。何もないのに床だけベタベタする。'][index],index%5)
 }
 greetRegular(index)
}
function albumPage(i){
 const [file,name,,note]=kitchens[i]
 modal('<h2>店内アルバム</h2><img class="photo" src="'+file+'.webp" alt="'+name+'"><div class="row"><strong class="gold">'+name+'</strong><small>'+(i+1)+' / '+kitchens.length+'</small></div><p>'+note+'</p><div id="film"></div><small id="nextPhoto"></small>')
 kitchens.forEach(([id,label,condition],j)=>{
  const b=document.createElement('button')
  b.disabled=j>a.album
  b.title=b.disabled?condition:label
  b.setAttribute('aria-label',b.title)
  b.setAttribute('aria-pressed',j===i)
  if(b.disabled){let c=document.createElement('canvas');icon(c,'lock');b.append(c)}
  else {b.innerHTML='<img src="'+id+'.webp" alt="">';b.onclick=()=>albumPage(j)}
  $('film').append(b)
 })
 $('nextPhoto').textContent=a.album<kitchens.length-1?'次の写真　'+kitchens[a.album+1][2]:'すべての景色を記録しました'
}
$('album').onclick=()=>{$('album').classList.remove('new');albumPage(currentKitchen)}

// 左右切替のスライド: 新しい内容が押した方向の反対側から入ってくる
// （› なら右から左へ流れる）。短く（240ms）、入力は即時受け付け、
// 連打時は新しいアニメーションが途中でも上書きするので詰まらない。
// 「厨房の動き」OFF（kitchen.moving() が false）のときは動かさない。
function chevSlide(el,dir){
 if(!el||!dir||!kitchen.moving())return
 el.animate([
  {transform:'translateX('+(dir*16)+'%)',opacity:.25},
  {transform:'translateX(0)',opacity:1}
 ],{duration:240,easing:'cubic-bezier(.22,.9,.28,1)'})
}
