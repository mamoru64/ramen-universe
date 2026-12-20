// The first five IDs are part of the original save format.
const regulars=[
 {name:'家系警察',order:'全部普通'},
 {name:'白飯至上主義',order:'海苔増し・大ライス'},
 {name:'やわめの達人',order:'麺やわめ'},
 {name:'鶏油マニア',order:'油多め'},
 {name:'横浜の古参',order:'並・味玉'},
 {name:'湯切りロボ零号',order:'硬め・油多め',sprite:'offDuty',
 intro:'勤務終了。客側ニ着席シマス。……後輩ノ湯切リ、今ノ一振リ余計デス。',
 bad:'麺ノ硬サ、規定値内。デモ何カ違ウ。コノ「何カ」ノ仕様書ヲクダサイ。',
 good:'本日モ完飲。塩分ニヨル腐食ハ保証対象外。承知シテオリマス。',
 lines:['「イツモノ」デ通ジマシタ。個体識別サレタノ、工場ヲ出テ以来デス。','替エノ部品ハアリマス。替エノ店ハアリマセン。','故障デハアリマセン。海苔ガ汁ヲ吸ウノヲ待ッテイマス。','大将、油多メデ。……ソッチハ機械油デス。']},
 {name:'検品機ハチ号',order:'並・端豚指定',sprite:'inspector',
 intro:'焼豚の端、形状不良につき全数回収します。ライスもください。',
 bad:'本日のスープは昨日と完全一致。昨日の時点で薄いって報告したよな？',
 good:'規格外の旨さを検出。規格のほうを直しておきました。',
 lines:['検体を三杯追加。上司には言うなよ。','零号のやつ、退勤してからも隣の麺の硬さ見てんだよ。','海苔は三枚。飯は四口。設計段階で気づかなかったんですか。','「切り落とし」のラベル貼ったの俺です。売り切れにしたのも俺です。']},
 {name:'宇宙人ミソラ',order:'味濃いめ・海苔増し',sprite:'visitor',
 intro:'地球の方、教えて。食券は先？　着陸は後？　もう三周してる。',
 bad:'薄いぞ。母星の海までこの味にした私の立場も考えてくれ。',
 good:'四つある胃のうち三つがもう一杯と言ってる。残り一つは飯だって。',
 lines:['地球語で最初に覚えたのが「お好みは」。入国審査でも聞かれると思ってた。','三光年かけて来た。臨休の投稿、まだこっちに届いてないんだけど。','触手で丼を持ったら熱くてさ。箸ってすごい発明だね。','母船のみんなに土産買ってく。冷凍、六万食いける？']},
 {name:'腹ぺこ特異点',order:'大盛り・ライス無限',sprite:'gravity',
 intro:'店主さん、すまん。隣の人の味玉まで吸った。俺の食券に付けといて。',
 bad:'吸い込むのは俺の仕事だろ。麺が全部吸っちまって汁がねえぞ。',
 good:'光すら逃さない俺の中から、燻製の香りだけ鼻に抜けた。何だこれ。',
 lines:['丼は返した。そっちからは止まって見えるだけだ。','俺の隣に座ると麺が伸びる？　それでやわめの兄ちゃん毎回来るのか。','替え玉は要らん。一口目がまだ落ちてくる途中だ。','海苔が三枚ともこっち向くの、ちょっと嬉しい。']},
 {name:'「普通」の概念',order:'全部普通',sprite:'ordinary',
 intro:'「全部普通で」って今、誰か私を呼びました？　あ、席空いてるなら並を。',
 bad:'薄いって言ったら「これが普通です」って。私の目を見てもう一度言え。',
 good:'今日は本当に普通で旨い。私が言うんだから、相当だよ。',
 lines:['隣の人が「いつもので」って言った。あいつとは昔から気が合わない。','私が濃いめを頼んだら、明日からそれが普通になる。責任が重い。','大将、私が帰った後にスープの濃さ変えてるでしょ。','並と普通は別人です。あっちは量の担当。']},
 {name:'創造神',order:'麺やわめ・味玉半分',sprite:'creator',
 intro:'光あれ、と言ったのはわしじゃ。あの赤提灯だけは、わしが来た時から点いとった。',
 bad:'天地は六日で造れたが、今日の寸胴はあと二時間炊いた方がええ。',
 good:'一口で分かった。次の宇宙にも豚と鶏と大豆は必ず入れておく。',
 lines:['全知全能でも、臨休の貼り紙を見た時は膝から崩れる。','海と陸を分けたのはわしじゃが、黄身をこの半熟で割るのは苦手じゃ。','「神様でも最後尾です」か。よし。そういう店が長続きする。','宇宙を作り直すから、寸胴の種だけ少し取っといてくれんか。']}
]
Object.assign(sprites,{
 offDuty:'.....r/.....s/..yyyyyyy/.yyoyyyoyy/yyyyyyyyyyy/.sssssssss/tskkkkkkkst/tskmkkkmkst/.skkkkkkks/..sswwwss/..tyyyyyt/.ttsyyystt',
 inspector:'...yyyyy/..ywwwwwy/.ysssssssy/yyoooooooyy/.ttssstttt/.skkkkkkks/.skkbwbkks/.skkbbbkks/.stkkkkkts/..sssssss/...ttrtt/..ssrrrss',
 visitor:'.m.......m/..g.....g/...mmmmm/..mmmmmgg/.mmmmmmmgg/.mkkmmmkkg/.mkwkmkwkg/..mkkmkkg/...mmomg/....ggg/..bbyyybb/.bbbybybbb',
 gravity:'....yyy/..yoorrro/.yo..kkk.o/.y.kkkkkk./..kkkkkkkk/..kkwkkwkk/oooyyyyyooo/.ywwwwwyyo/..kkkkkkk/...kkkkk/..o...oy/...oyyy',
 ordinary:'.....m/....mkm/...mkrkm/..mkrwrkm/.mkrwwwrkm/mkrwwkwwrkm/.mkrwwwrkm/..mkrwrkm/...mkrkm/....mkm/.....m/...m...m',
 creator:'..yyyyyyy/.y.......y/..yyyyyyy/...wwwww/..wwpppww/.wwpppppww/.wpkpppkpw/.wwpwwwpww/..wwwkwww/..ywwwwwy/.yybwwwbyy/yybbbwbbbyy'
})
function portrait(c,i){icon(c,regulars[i].sprite||'face',i)}
function greetRegular(stage){
 if(!stage||stage<=a.greeted)return
 for(let j=a.greeted+1;j<=stage;j++)voice(regulars[4+j].intro,4+j)
 a.greeted=stage
 a.nextVisitor=false
}
function visitorTalk(){
 if(currentKitchen<1)return false
 a.nextVisitor=!a.nextVisitor
 if(a.nextVisitor)return false
 const id=5+(a.visitIndex++%currentKitchen),guest=regulars[id],t=taste()
 let pool=guest.lines.slice()
 if(t<60)pool.push(guest.bad)
 if(t>=80)pool.push(guest.good)
 const recent=a.log.filter(x=>x[1]===id).slice(0,3).map(x=>x[0])
 pool=pool.filter(line=>!recent.includes(line))
 voice(pool[Math.floor(Math.random()*pool.length)],id)
 return true
}
function reviewHistory(){
 modal('<h2>口コミ履歴</h2><small>最新60件 ・ 顔の横にあるのは常連のいつもの注文です</small><div id="reviews"></div>')
 for(const [q,id,t] of a.log){
  const person=regulars[id],row=document.createElement('div'),face=document.createElement('canvas'),body=document.createElement('div')
  row.className='review'
  portrait(face,id)
  for(const [tag,str] of [['b',person.name],['small',person.order+'　｜　'+t+'杯時点'],['p',q]]){
   let el=document.createElement(tag);el.textContent=str;body.append(el)
  }
  row.append(face,body);$('reviews').append(row)
 }
}
