// 自社農場シリーズ。第一弾「ネギ農園」(a.farm)、第二弾
// 「ほうれん草農園」(a.farm2)、第三弾「小麦農園」(a.farm3)、
// 第四弾「牧場」(a.farm4、シリーズ最終弾)。
// farmKey は「今いる農園」(本店にいる間は最後にいた農園)。
// 表示・購入・収穫・黄金イベントは現在の農園向け、還元・tick・
// オフライン生産は開放済みの全農園分を処理する。
// 本編 (game.js) へのフックは breakdown / baseRate / tick / render /
// update / choose / serve / reset / 起動時の farmInit() のみ。
let farmMode=false,farmKey='negi',farmTab=0,farmGoldenUntil=0,farmRefreshAt=null,farmSeasonSeen=-1,farmVarAt=0,farmWeatherSeen=''
const farmRainbowSeen={}
const farmKeys=['negi','spinach','wheat','ranch']
const farmField={negi:'farm',spinach:'farm2',wheat:'farm3',ranch:'farm4'}
const farmBuffUntil={negi:0,spinach:0,wheat:0,ranch:0},farmGoldenAt={negi:0,spinach:0,wheat:0,ranch:0}
// taste/auto は還元係数 (10分率): 味 +Lv×(taste[0]+taste[1]×研究3)/10％、
// 提供 +Lv×(auto[0]+auto[1]×研究4)/10％。season は春夏秋冬の生産倍率％。
// weather は天候相性 (生産倍率％)。並びは farmWeatherDefs と同じ
// [晴れ, 雨, 日照り, 強風, 雪, 虹] で、表示と計算で同じ表を使う。
const farmDefs={
 negi:{
  name:'ネギ農園',crop:'ネギ',unit:'本',stock:'negi',emoji:'🌱',unlockYen:10n**14n,
  season:[125,150,125,75],weather:[100,125,75,90,80,130],taste:[10,2],auto:[10,2],
  goldenName:'黄金ネギ',goldenEmoji:'✨🌱',
  goldenVoices:[['黄金のネギだと……。刻むな、まず拝め。',3],['畑が光ってる。ネギが本気出してきたな。',1]],
  // 出荷セリフ [高値, 通常, 安値]。非収集セリフ。
  shipVoices:[['相場が跳ねてる。今売れ。青さは鮮度、鮮度は金だ。',1],['出荷か。刻みたてが店に回るなら、文句はない。',0],['安値で売るのか。……畑は逃げねえ。次の相場を狙え。',4]],
  unlockVoice:['自社農園？ ネギの青さで店の格が決まる。……いい判断だ。',0],
  // 品評会。審査員は常連ID、コメントは点数帯 [低, 中, 高] × 各2パターン。
  contestJudges:[0,1,4],
  contestRanks:['参加賞','佳作','優秀賞','最優秀賞','伝説の青ネギ'],
  contestLines:{
   0:[['青さが基準に届いてない。全部普通の丼に乗せる資格を、まず畑で取り直してこい。','刻み幅を想像しただけで分かる。今日のネギは、まだ系譜の入口にも立ってない。'],
      ['青さは基準内。刻み幅も想像できる。……悪くない。だが公認は、もう一段上だ。','全部普通に乗せて邪魔をしない。それは立派な仕事だ。次は主役を狙え。'],
      ['青さ、香り、刻み幅。すべて基準内どころか、基準の方がこのネギに寄せてきた。','公認だ。海苔三枚と並べても格が落ちない。……むしろ海苔が緊張してる。']],
   1:[['海苔で巻いて飯に乗せる前に、青さが負けてる。米は正直だぞ。ごまかしが効かない。','ネギ増しの前に、まず普通の量で勝負できる青さを持ってこい。'],
      ['海苔巻きライスに乗せたら、ちゃんと青い香りが立つ。飯がもう一口進むやつだ。','刻みたてを飯に散らすと悪くない。豆板醤は少しだけ。主役はネギと米だ。'],
      ['海苔で巻いて、飯に乗せて、完まくまで青さが残る。これはライスのおかずとして完成してる。','大ライスが足りない。ネギのせいだ。責任取って、もう一杯炊いてくれ。']],
   4:[['昔の店のネギは、もっと青くて香りが立ってた。……まあ、畑はこれからだよ。','宇宙まで来てこの青さか。横浜の畑に謝りに行こうか。'],
      ['ああ、この香りだ。何十年通っても、刻みたての青さには弱いんだよ。','直系だの資本系だの言う前に、このネギを全部普通に乗せてみな。話はそれからだ。'],
      ['地平線までネギ畑を見てきたが、この一本は丼の中で春を始めるね。','最後のネギってやつがいるらしいが、今日のこれも次の宇宙に持っていきたい。']]
  },
  // 結果発表の非収集セリフ [セリフ, 話者]。ランク順。
  contestVoices:[['参加賞か。畑は逃げねえ。青さを磨いて、また出品しろ。',0],['佳作だ。海苔巻きライスで祝おう。大ライス、追加で。',1],['優秀賞。全部普通の格が、今日は一段上がった。',0],['最優秀賞か。横浜の古参として、素直に嬉しいよ。',4],['伝説の青ネギだ。刻むな、まず拝め。……拝んだら刻め。全部普通に乗せろ。',0]],
  unlockText:'<p>自社農場シリーズ第一弾。店の窓の向こうに、ネギ畑を拓きます。</p><p>畝から惑星農園まで育てると、刻みたてのネギで<b class="gold">美味しさ</b>が上がり、配送網で<b class="gold">自動提供</b>も増えます。農園は宇宙崩壊を越えて継承されます。</p>',
  gear:[
   ['畝','rice',15,200,'土を盛って水はけを整えた畝。まずはここから。','畝がまっすぐだ。家系警察が測量に来たぞ。'],
   ['見習い農家','face',100,1000,'近所の若い衆が手伝ってくれる。賄いはもちろん全部普通。','賄いのラーメン目当てで来てるだろ。……俺もだ。'],
   ['軽トラ','shop',1100,8000,'収穫したネギを店まで一気に運ぶ。荷台は青々としている。','軽トラの荷台からネギの匂い。店の前で腹が鳴った。'],
   ['散水ドローン','robot',12000,47000,'畝の上を巡回して均一に水を撒く。湯切りロボの親戚。','ドローンが水撒いてる。あれ、湯切りの動きじゃねえか。'],
   ['ビニールハウス','shop',130000,260000,'季節を問わず青々と育つ。冬でもネギ増し放題。','真冬にこの青さか。スープに浮かべたら春の匂いがした。'],
   ['惑星農園','star',1400000,1400000,'惑星ひとつを丸ごと畑にした。自社農場の本気。','地平線までネギだ。もう海苔と間違えそうだよ。'],
   ['軌道農園','clock',20000000,7800000,'軌道上で育てて大気圏から出荷。再突入で軽く炙れる。','落ちてきたネギが香ばしい。炙りネギとして出してくれ。'],
   ['ネギ概念農園','star',330000000,44000000,'「青さ」という概念そのものを栽培している。収穫は哲学。','概念を刻んで乗せたのか。青い。とにかく青い。']
  ],
  research:[
   ['鎌の研ぎ直し','noodle',50,3,20,'収穫タップ +50％／段','手収穫が速くなる。'],
   ['土づくり','pot',120,3,20,'自動生産 +25％／段','堆肥は寸胴の出汁ガラ。循環している。'],
   ['品種改良','star',800,4,20,'全生産 +20％／段・品種発見率アップ','青さと香りの強い品種を選抜する。変異種も見つけやすくなる。'],
   ['出荷体制','rice',5000,5,15,'味への還元率が上がる（農園レベルごと）','刻みたてを店へ。鮮度が味に直結する。'],
   ['配送網','shop',5000,5,15,'提供への還元率が上がる（農園レベルごと）','支店への配送が速くなり、回転が上がる。'],
   ['夜間灌水','clock',20000,6,10,'留守中の生産効率 +5％／段','閉店後も畑は働く。初期効率は50％。'],
   ['黄金の種','coin',50000,6,10,'黄金ネギの出現間隔が短くなる','たまに黄金に輝くネギが実る。'],
   ['季節の読み','bowl',30000,6,10,'季節倍率の上振れが大きくなる','旬を逃さない読みが生産を押し上げる。']
  ]
 },
 // ほうれん草は味寄り還元 (味 Lv×(1.5+研究×0.3)％・提供 Lv×(0.5+研究×0.1)％)、
 // 冬が旬で季節はネギと逆位相。価格・生産カーブはネギと同一。
 spinach:{
  name:'ほうれん草農園',crop:'ほうれん草',unit:'束',stock:'stock',emoji:'🥬',unlockYen:10n**16n,unlockFrom:'negi',
  season:[125,75,125,150],weather:[100,125,75,90,95,130],taste:[15,3],auto:[5,1],
  goldenName:'黄金ほうれん草',goldenEmoji:'✨🥬',
  goldenVoices:[['黄金のほうれん草だと……。茹でるな、まず拝め。',3],['畑が光ってる。青菜が本気出してきたな。',1]],
  shipVoices:[['青菜が高値だ。茹でる前に売れ。鮮度がそのまま値段になる。',2],['出荷か。摘みたてが回るなら、茹で加減も決まる。',0],['安値か。ほうれん草は待てば甘くなる。……売るなら止めねえが。',3]],
  unlockVoice:['ほうれん草か。茹で加減ひとつで店の格が決まる。……いい判断だ。',0],
  contestJudges:[0,3,4],
  contestRanks:['参加賞','佳作','優秀賞','最優秀賞','伝説の青菜'],
  contestLines:{
   0:[['茹で加減以前の問題だ。葉の張りが基準に届いてない。検品は畑からやり直しだ。','ほうれん草増しを名乗るには、青菜の濃さが足りない。全部普通が泣くぞ。'],
      ['茹でれば濃さは出る。海苔三枚と並べても、格は落ちない。悪くない。','葉の張り、色、軸の太さ。基準内だ。公認まで、あと一歩踏み込め。'],
      ['この濃さなら、茹で時間を秒で管理する価値がある。青菜の基準を書き換えよう。','公認だ。スープの脂を吸っても青さが残る。……完まくまで計算に入れてある。']],
   3:[['鶏油の黄金の膜に浮かべても、青菜が沈んでる。香りで勝負できる葉を持ってきて。','ほうれん草増しで健康を名乗るには、まず濃さが足りない。異論は認める。'],
      ['鶏油を吸った葉が、いい色になる。唇に残る香りと喧嘩しない青さだね。','油多めの丼でも青菜の甘みが立つ。これなら健康だ。異論は認めない。'],
      ['黄金の膜の上で青菜が光ってる。鶏油とほうれん草、今日は両方が主役だ。','一口目から完まくまで、青さと鶏の香りが交互に来る。……深呼吸が止まらない。']],
   4:[['霜に当たった冬のほうれん草は、もっと甘いんだ。季節の読みからやり直そうか。','昔は青菜で店の格が分かったもんだ。今日のは、まだ修行中だね。'],
      ['ああ、摘みたての甘さだ。スープの脂と喧嘩しない、いい青菜だよ。','海苔で巻いて飯に乗せてみな。青菜の濃さが、昔の店を思い出させる。'],
      ['地平線まで青菜畑を見てきたが、この一束は丼の中で冬の朝を始めるね。','何周しても、この濃さだけは覚えてる。次の宇宙の最初の丼にも乗せてくれ。']]
  },
  contestVoices:[['参加賞か。茹で加減の前に、畑で濃さを磨いてこい。',0],['佳作。鶏油の膜の上で、青菜がちゃんと光ってたよ。',3],['優秀賞だ。青菜の基準、今日はこの束が決めた。',0],['最優秀賞か。冬の朝みたいな甘さだった。素直に嬉しいよ。',4],['伝説の青菜だ。茹でるな、まず拝め。……拝んだら、秒で茹でろ。',3]],
  unlockText:'<p>自社農場シリーズ第二弾。ネギ畑の隣に、ほうれん草畑を拓きます。</p><p>畝から惑星農園まで育てると、摘みたてのほうれん草で<b class="gold">美味しさ</b>が大きく上がります（自動提供への還元は控えめ）。冬が旬で、季節はネギと逆位相。農園は宇宙崩壊を越えて継承されます。</p>',
  gear:[
   ['畝','rice',15,200,'土を盛って水はけを整えた畝。ほうれん草は水はけ命。','畝がまっすぐだ。ほうれん草は茹で加減で化けるぞ。'],
   ['見習い農家','face',100,1000,'葉を傷めない摘み方を覚えた若い衆。賄いはもちろん全部普通。','ほうれん草、摘みたては甘いんだな。……茹でるなよ、まず齧れ。'],
   ['軽トラ','shop',1100,8000,'収穫したほうれん草を店まで一気に運ぶ。荷台は濃緑。','軽トラの荷台が青菜の山だ。海苔巻きの具が足りなくなるぞ。'],
   ['散水ドローン','robot',12000,47000,'畝の上を巡回して均一に水を撒く。葉を叩かない優しい雨。','ドローンの水、葉っぱに優しい。湯切りのロボとは大違いだ。'],
   ['ビニールハウス','shop',130000,260000,'霜に当てて甘みを増す。冬のほうれん草は別格。','霜に当たったほうれん草は甘い。スープの脂と喧嘩しない。'],
   ['惑星農園','star',1400000,1400000,'惑星ひとつを丸ごと青菜畑にした。自社農場の本気。','地平線までほうれん草だ。海苔と見分けがつかねえ。'],
   ['軌道農園','clock',20000000,7800000,'軌道上で育てて大気圏から出荷。再突入で軽く湯通し。','落ちてきたほうれん草、ちょうどいい茹で加減だ。計算か？'],
   ['ほうれん草概念農園','star',330000000,44000000,'「青菜」という概念そのものを栽培している。収穫は哲学。','概念の青菜を乗せたのか。濃い。とにかく濃い。']
  ],
  research:[
   ['摘み方の稽古','noodle',50,3,20,'収穫タップ +50％／段','葉を傷めず束ねる手つきが速くなる。'],
   ['土づくり','pot',120,3,20,'自動生産 +25％／段','堆肥は寸胴の出汁ガラ。青菜が濃くなる。'],
   ['品種改良','star',800,4,20,'全生産 +20％／段・品種発見率アップ','甘みと濃さの強い品種を選抜する。変異種も見つけやすくなる。'],
   ['鮮度出荷','rice',5000,5,15,'味への還元率が上がる（農園レベルごと）','摘みたてを店へ。ほうれん草は味の要。'],
   ['配送網','shop',5000,5,15,'提供への還元率が上がる（農園レベルごと）','束ねた青菜を支店へ。回転は控えめに上がる。'],
   ['夜間灌水','clock',20000,6,10,'留守中の生産効率 +5％／段','夜の冷え込みが甘みを作る。初期効率は50％。'],
   ['黄金の種','coin',50000,6,10,'黄金ほうれん草の出現間隔が短くなる','たまに黄金に輝くほうれん草が実る。'],
   ['季節の読み','bowl',30000,6,10,'季節倍率の上振れが大きくなる','冬の旬を逃さない読みが生産を押し上げる。']
  ]
 },
 // 小麦は提供寄り還元 (味 Lv×(0.8+研究×0.15)％・提供 Lv×(1.5+研究×0.3)％)、
 // 初夏収穫で夏がピーク。価格・生産カーブはネギと同一。
 wheat:{
  name:'小麦農園',crop:'小麦',unit:'俵',stock:'stock',emoji:'🌾',unlockYen:10n**18n,unlockFrom:'spinach',
  season:[110,160,80,90],weather:[110,85,100,85,90,130],taste:[8,1.5],auto:[15,3],
  goldenName:'黄金小麦',goldenEmoji:'✨🌾',
  goldenVoices:[['黄金の小麦だと……。挽くな、まず拝め。',3],['畑が光ってる。麦が本気出してきたな。',1]],
  shipVoices:[['麦相場が跳ねてる。今売れ。麺の原料は、値が付くときに売るもんだ。',2],['出荷か。挽きたてが店に回るなら、麺の香りも決まる。',0],['安値で売るのか。……麦は貯蔵が効く。次の相場を狙え。',4]],
  unlockVoice:['小麦か。麺の原料を自前で持つ店は、格が違う。……いい判断だ。',0],
  contestJudges:[0,2,4],
  contestRanks:['参加賞','佳作','優秀賞','最優秀賞','伝説の黄金麦'],
  contestLines:{
   0:[['加水率を想像しただけで分かる。この小麦では、基準の麺は打てない。畑から検品し直しだ。','杉印の麺箱に入れる資格が、まだない。全部普通の麺は、原料の段階で決まる。'],
      ['粒の張り、香り、色。基準内だ。打てばコシは出る。……公認は、もう一段上だ。','全部普通に使って邪魔をしない小麦だ。それは立派な仕事だ。次は主役を狙え。'],
      ['この香りなら、湯切りの音まで変わる。基準の方がこの小麦に寄せてきた。','公認だ。杉印の麺箱に詰めても格が落ちない。……むしろ麺箱が緊張してる。']],
   2:[['やわめに茹でたら、コシが先に消える。麺の芯が持たない小麦だね。','湯に放った瞬間に分かる。今日の麺は、スープを吸う前に負けてる。'],
      ['やわめでも芯に小麦の甘みが残る。スープを吸って、ちょうどいい麺になる。','茹で時間を延ばしても崩れない。やわめの麺として、ちゃんと成立してる。'],
      ['やわめの極致だ。柔らかいのにコシがある。……麺が、スープと会話してる。','一口目から完まくまで、麺の香りが途切れない。これは小麦の勝利だね。']],
   4:[['昔の製麺所の小麦は、もっと香りが立ってた。……まあ、畑はこれからだよ。','宇宙まで来てこの粒か。横浜の畑に謝りに行こうか。'],
      ['ああ、この香りだ。何十年通っても、挽きたての小麦には弱いんだよ。','直系だの資本系だの言う前に、この小麦で打った麺を啜ってみな。話はそれからだ。'],
      ['地平線まで麦畑を見てきたが、この一俵は丼の中で初夏を始めるね。','最後の小麦ってやつがいるらしいが、今日のこれも次の宇宙に持っていきたい。']]
  },
  contestVoices:[['参加賞か。畑は逃げねえ。粒を太らせて、また出品しろ。',0],['佳作。やわめで祝おう。麺の香りがちゃんと立ってた。',2],['優秀賞だ。全部普通の麺の格が、今日は一段上がった。',0],['最優秀賞か。初夏の風みたいな香りだった。素直に嬉しいよ。',4],['伝説の黄金麦だ。挽くな、まず拝め。……拝んだら挽け。全部普通に打て。',2]],
  unlockText:'<p>自社農場シリーズ第三弾。ほうれん草畑の先に、黄金色の小麦畑を拓きます。</p><p>畝から惑星農園まで育てると、麺の原料を自前で賄えて<b class="gold">自動提供</b>が大きく増えます（美味しさへの還元は控えめ）。初夏が収穫期で、夏に生産が跳ねます。農園は宇宙崩壊を越えて継承されます。</p>',
  gear:[
   ['畝','rice',15,200,'土を盛って水はけを整えた畝。小麦は根が命。','畝がまっすぐだ。この先、麺になる畝だぞ。'],
   ['見習い農家','face',100,1000,'穂の色で刈り時を読む若い衆。賄いはもちろん全部普通。','刈り時を読めるようになったな。……麺の茹で加減も読んでくれ。'],
   ['軽トラ','shop',1100,8000,'収穫した小麦を製粉所まで運ぶ。荷台は黄金色。','軽トラの荷台が麦の山だ。杉印の麺箱が何箱分になるんだ。'],
   ['コンバイン','robot',12000,47000,'刈り取りから脱穀まで一台でこなす。湯切りロボの親戚、農機部門。','コンバインの音が湯切りのリズムに聞こえる。職業病だ。'],
   ['石臼製粉所','shop',130000,260000,'石臼でゆっくり挽くから、麺に小麦の香りが残る。','挽きたての粉の香りがする。これで打った麺は、香りで分かる。'],
   ['惑星農園','star',1400000,1400000,'惑星ひとつを丸ごと麦畑にした。自社農場の本気。','地平線まで黄金色だ。夕日と見分けがつかねえ。'],
   ['軌道農園','clock',20000000,7800000,'軌道上で育てて大気圏から出荷。再突入で軽く焙煎される。','落ちてきた小麦が香ばしい。焙煎麺として出してくれ。'],
   ['小麦概念農園','star',330000000,44000000,'「麺のコシ」という概念そのものを栽培している。収穫は哲学。','概念の小麦で打った麺か。コシが、概念として強い。']
  ],
  research:[
   ['鎌の研ぎ直し','noodle',50,3,20,'収穫タップ +50％／段','手刈りが速くなる。穂を落とさない手つき。'],
   ['土づくり','pot',120,3,20,'自動生産 +25％／段','堆肥は寸胴の出汁ガラ。麦が太る。'],
   ['品種改良','star',800,4,20,'全生産 +20％／段・品種発見率アップ','加水率に合う、コシの強い品種を選抜する。変異種も見つけやすくなる。'],
   ['製粉体制','rice',5000,5,15,'味への還元率が上がる（農園レベルごと）','挽きたてを店へ。小麦の香りが麺に残る。'],
   ['麺箱の配送網','shop',5000,5,15,'提供への還元率が上がる（農園レベルごと）','杉印の麺箱が支店へ回る。麺の原料だから、回転が大きく上がる。'],
   ['夜間乾燥','clock',20000,6,10,'留守中の生産効率 +5％／段','刈った麦は夜風で乾く。初期効率は50％。'],
   ['黄金の種','coin',50000,6,10,'黄金小麦の出現間隔が短くなる','たまに黄金に輝く小麦が実る。'],
   ['季節の読み','bowl',30000,6,10,'季節倍率の上振れが大きくなる','初夏の収穫期を逃さない読みが生産を押し上げる。']
  ]
 },
 // 牧場は味・提供どちらも強い万能型 (味・提供とも Lv×(1.2+研究×0.25)％)、
 // 冬に脂が乗って生産が跳ねる。価格・生産カーブはネギと同一。
 ranch:{
  name:'牧場',crop:'豚骨',unit:'頭',stock:'stock',emoji:'🐷',unlockYen:10n**20n,unlockFrom:'wheat',
  season:[100,85,110,140],weather:[105,100,90,95,70,130],taste:[12,2.5],auto:[12,2.5],
  goldenName:'黄金豚',goldenEmoji:'✨🐷',
  goldenVoices:[['黄金の豚だと……。寸胴に入れるな、まず拝め。',3],['牧場が光ってる。豚が本気出してきたな。',1]],
  shipVoices:[['豚骨相場が跳ねてる。今売れ。呼び戻しスープの原料は、値が付くときに売るもんだ。',1],['出荷か。自前の豚骨が店に回るなら、寸胴の火も決まる。',0],['安値で売るのか。……冬まで待てば脂が乗る。次の相場を狙え。',4]],
  unlockVoice:['牧場か。豚骨を自前で持つ店は、呼び戻しの格が違う。……いい判断だ。',0],
  contestJudges:[0,3,1],
  contestRanks:['参加賞','佳作','優秀賞','最優秀賞','伝説の黄金豚'],
  contestLines:{
   0:[['脂の乗りが基準に届いてない。この豚骨で呼び戻しを名乗る資格を、まず牧場で取り直してこい。','寸胴に入れる前から分かる。今日の豚は、まだ系譜の入口にも立ってない。'],
      ['脂は基準内。炊けば乳化もする。……悪くない。だが公認は、もう一段上だ。','全部普通のスープを邪魔しない豚骨だ。それは立派な仕事だ。次は主役を狙え。'],
      ['脂、骨の太さ、炊いた時の香り。すべて基準内どころか、基準の方がこの豚に寄せてきた。','公認だ。店炊き信仰の寸胴に入れても格が落ちない。……むしろ寸胴が緊張してる。']],
   3:[['鶏油の黄金の膜と喧嘩する脂だ。香りで勝負できる豚骨を持ってきて。','油多めを名乗るには、まず豚の脂が薄い。異論は認める。'],
      ['豚の脂と鶏油が、丼の上でちゃんと共存してる。唇に残る香りが二重に来るね。','乳化したスープに鶏の香りが立つ。これなら油多めは正義だ。異論は認めない。'],
      ['黄金の膜の下で、豚骨の旨みが光ってる。鶏油と豚、今日は両方が主役だ。','一口目から完まくまで、豚と鶏の香りが交互に来る。……深呼吸が止まらない。']],
   1:[['チャーシューを海苔で巻いて飯に乗せる前に、脂が負けてる。米は正直だぞ。','大ライスを受け止めるには、豚の旨みが足りない。まず普通の量で勝負しろ。'],
      ['チャーシュー飯にしたら、脂が米に染みてちゃんと旨い。飯がもう一口進むやつだ。','海苔巻きライスに豚の脂が回ると悪くない。豆板醤は少しだけ。主役は豚と米だ。'],
      ['海苔で巻いて、飯に乗せて、完まくまで脂の旨みが残る。これはライスのおかずとして完成してる。','大ライスが足りない。豚のせいだ。責任取って、もう一杯炊いてくれ。']]
  },
  contestVoices:[['参加賞か。牧場は逃げねえ。脂を乗せて、また出品しろ。',0],['佳作。鶏油の膜の下で、豚骨がちゃんと光ってたよ。',3],['優秀賞だ。全部普通のスープの格が、今日は一段上がった。',0],['最優秀賞か。チャーシュー飯で祝おう。大ライス、追加で。',1],['伝説の黄金豚だ。寸胴に入れるな、まず拝め。……拝んだら炊け。全部普通に呼び戻せ。',3]],
  unlockText:'<p>自社農場シリーズ第四弾（最終弾）。小麦畑の先に、豚骨のための牧場を拓きます。</p><p>牧柵から惑星牧場まで育てると、自前の豚骨で<b class="gold">美味しさ</b>も<b class="gold">自動提供</b>も大きく上がる万能型です。冬に脂が乗って生産が跳ねます。牧場は宇宙崩壊を越えて継承されます。</p>',
  gear:[
   ['牧柵','rice',15,200,'草原を囲った牧柵。まずはここから、豚骨の自給が始まる。','牧柵がまっすぐだ。家系警察が測量に来たぞ。'],
   ['見習い牧夫','face',100,1000,'豚の顔と脂の乗りを覚えた若い衆。賄いはもちろん全部普通。','賄いのラーメン目当てで来てるだろ。……俺もだ。'],
   ['軽トラ','shop',1100,8000,'豚骨を店まで一気に運ぶ。荷台からは、もう寸胴の匂いがする。','軽トラの荷台から豚骨の匂い。店の前で腹が鳴った。'],
   ['給餌ドローン','robot',12000,47000,'牧場を巡回して均一に餌を撒く。湯切りロボの親戚、畜産部門。','ドローンが餌撒いてる。あれ、湯切りの動きじゃねえか。'],
   ['畜舎','shop',130000,260000,'冬の寒さで脂が乗る。呼び戻しスープの原料庫。','真冬の豚は脂が違う。炊いたらスープが白く乳化した。'],
   ['惑星牧場','star',1400000,1400000,'惑星ひとつを丸ごと牧場にした。自社農場の本気、最終形態。','地平線まで豚だ。もう寸胴の数が足りねえよ。'],
   ['軌道牧場','clock',20000000,7800000,'軌道上で育てて大気圏から出荷。再突入で軽く炙れる。','落ちてきた豚骨が香ばしい。炙りチャーシューとして出してくれ。'],
   ['豚骨概念牧場','star',330000000,44000000,'「呼び戻し」という概念そのものを飼育している。収穫は哲学。','概念の豚骨で炊いたのか。濃い。とにかく、概念として濃い。']
  ],
  research:[
   ['豚笛の稽古','noodle',50,3,20,'収穫タップ +50％／段','豚笛ひと吹きで豚が集まる。手収穫が速くなる。'],
   ['飼料づくり','pot',120,3,20,'自動生産 +25％／段','飼料は麺の切れ端と出汁ガラ。循環している。'],
   ['品種改良','star',800,4,20,'全生産 +20％／段・品種発見率アップ','脂の乗る、呼び戻しに合う血統を選抜する。珍しい血統も見つけやすくなる。'],
   ['寸胴直送体制','rice',5000,5,15,'味への還元率が上がる（農園レベルごと）','自前の豚骨を店へ直送。店炊きの格が味に直結する。'],
   ['配送網','shop',5000,5,15,'提供への還元率が上がる（農園レベルごと）','支店への配送が速くなり、寸胴が止まらない。'],
   ['夜間放牧','clock',20000,6,10,'留守中の生産効率 +5％／段','閉店後も牧場は働く。初期効率は50％。'],
   ['黄金の血統','coin',50000,6,10,'黄金豚の出現間隔が短くなる','たまに黄金に輝く豚が現れる。'],
   ['季節の読み','bowl',30000,6,10,'季節倍率の上振れが大きくなる','冬の脂乗りを逃さない読みが生産を押し上げる。']
  ]
 }
}
const seasonNames=['春','夏','秋','冬']
// 品種図鑑（変異種コレクション、牧場は血統）。農園キー別に12品種ずつ。
// 並び順はセーブIDなので変えない（ネギの既存12品種は定義・並び・数値とも不変）。
// [名前, レア度, 説明, 発見時セリフ, 話者(常連0-4), 農園全生産+%, 味+%, 提供+%, 条件, 未発見ヒント]
// 条件: ''=常時 / 'night'=深夜0-4時 / 'golden'=黄金の恵み中 /
// 'winter'=冬 / 'summer'=夏。いずれも繰り返し狙える。
// ボーナス合計はどの農園も生産+82％で、味・提供は農園の性格に寄せる
// （ほうれん草は味+17・提供+6、小麦は味+6・提供+17、牧場は味+12・提供+11）。
const farmVarsByKey={
negi:[
 ['普通のネギ',1,'全部普通の相棒。刻めば青く、浮かべれば香る、家系の原点。','普通のネギだ。……これが一番難しいんだよ、普通は。',0,2,0,0,'','まずは畝をよく見てみよう。いつもの青さが、図鑑の始まり。'],
 ['極太ネギ',2,'指より太い。刻むと輪が大きく、海苔巻きライスの主役を奪う。','太いな。海苔で巻いたら飯が足りねえよ。',1,3,0,0,'','畝のどこかで、やけに太い影が育っている。'],
 ['細ネギ',2,'糸のように細く、スープの表面で繊細に泳ぐ。薬味の上品担当。','細いのに香りは立つ。やわめの麺に絡むと、いい仕事する。',2,3,0,0,'','風に揺れる細い青を探してみよう。'],
 ['曲がりネギ',2,'真っ直ぐ育つことを拒否した反骨のネギ。味は素直。','曲がってる。……だが、旨い。認めよう。',0,4,0,0,'','まっすぐな畝の中で、反抗している一本がいる。'],
 ['青々ネギ',3,'青さが濃すぎて、丼の中で春が始まる。鶏油の黄金と喧嘩しない。','青いなあ。鶏油の金と並ぶと、丼が春になる。',3,5,1,0,'','青さが一番濃い一本を狙おう。'],
 ['白根長ネギ',3,'白い部分が長く甘い。刻むと雪のようにスープへ降る。','白根が甘い。昔の店は、こういうネギを自慢してたもんだ。',4,5,0,0,'','土の下で長く伸びた白を探そう。'],
 ['家系警察公認ネギ',3,'系譜・青さ・刻み幅、すべて基準内。公認の証に青い帯を巻いている。','公認だ。青さ、香り、刻み幅。……文句のつけようがない。',0,6,1,0,'','基準を満たす一本は、畑のどこかで検品を待っている。'],
 ['深夜ネギ',3,'真夜中にだけ青く光る。深夜の家系に浮かべると、背徳感が増す。','深夜のネギは、昼の顔をしていない。……旨い。背徳だ。',4,6,0,1,'night','深夜0時から4時の畑で見つかるらしい。'],
 ['黄金ネギ品種',4,'黄金の恵みの中で実る品種。刻む前に拝むのが作法。','黄金の品種だと……。刻むな、まず拝め。いや、刻め。拝んでから刻め。',3,8,2,0,'golden','黄金の恵み（生産×3）が畑を包む間に見つかるらしい。'],
 ['宇宙ネギ',4,'星の光を吸って育った。刻むと断面に小さな銀河が見える。','断面に銀河が見える。……海苔巻きにしたら、宇宙が巻けるな。',1,10,0,2,'','地平線の向こう、星明かりの畑に育っている。'],
 ['概念ネギ',5,'「青さ」という概念そのもの。存在はするが、掴むと哲学になる。','概念を刻んだのか。青い。とにかく、概念として青い。',2,15,3,3,'','青さとは何か、畑で考え続けると現れるらしい。'],
 ['最後のネギ',5,'宇宙が崩壊しても残る一本。次の宇宙の最初の丼に浮かぶ。','最後のネギか。……よし、次の宇宙でも全部普通で頼む。',4,15,5,5,'','終わりの向こう側から、最後の一本が待っている。']
],
// ほうれん草は味寄り配分。茹で加減と青菜の濃さがテーマ。
spinach:[
 ['普通のほうれん草',1,'全部普通の青菜。茹でれば濃く、海苔三枚と並んでも格が落ちない。','普通のほうれん草だ。茹で加減で化ける、家系の青菜の原点だ。',0,2,0,0,'','まずは畝をよく見てみよう。いつもの濃緑が、図鑑の始まり。'],
 ['大束ほうれん草',2,'一束で丼が青菜畑になる。ほうれん草増しを頼む前に、これ一束で足りる。','大きいな。海苔で巻いたら飯が足りねえよ。',1,3,0,0,'','畝のどこかで、やけに大きな束が育っている。'],
 ['細葉ほうれん草',2,'葉が細く軸がしなやか。スープの表面で上品に泳ぐ、薬味の優等生。','細いのに甘みは立つ。やわめの麺に絡むと、いい仕事する。',2,3,1,0,'','風に揺れる細い葉を探してみよう。'],
 ['寝ぐせほうれん草',2,'全ての葉が同じ方向に寝ている。反骨だが、茹でれば素直。','寝ぐせがすごい。……だが、旨い。認めよう。',0,4,0,0,'','まっすぐな畝の中で、寝ぐせの束がいる。'],
 ['濃緑ほうれん草',3,'緑が濃すぎて、鶏油の黄金の膜の上でも沈まない。','緑が濃いなあ。鶏油の金と並ぶと、丼が冬の朝になる。',3,5,2,0,'','一番濃い緑の一束を狙おう。'],
 ['霜降りほうれん草',3,'霜に当たって甘みが凝縮した冬の主役。茹で時間は秒で管理する。','霜に当たったほうれん草は甘い。昔の店は、こういう青菜を自慢してたもんだ。',4,5,1,0,'winter','冬の畑で、霜をまとった束が見つかるらしい。'],
 ['家系警察公認ほうれん草',3,'葉の張り・濃さ・軸の太さ、すべて基準内。公認の証に青い帯を巻いている。','公認だ。茹で加減を秒で管理する価値がある。文句のつけようがない。',0,6,2,0,'','基準を満たす一束は、畑のどこかで検品を待っている。'],
 ['深夜ほうれん草',3,'真夜中にだけ葉が青く光る。深夜の家系に乗せると、健康の言い訳が効く。','深夜の青菜は、昼の顔をしていない。……旨い。健康だ。異論は認めない。',3,6,1,1,'night','深夜0時から4時の畑で見つかるらしい。'],
 ['黄金ほうれん草品種',4,'黄金の恵みの中で実る品種。茹でる前に拝むのが作法。','黄金の品種だと……。茹でるな、まず拝め。いや、茹でろ。拝んでから秒で茹でろ。',3,8,3,0,'golden','黄金の恵み（生産×3）が畑を包む間に見つかるらしい。'],
 ['宇宙ほうれん草',4,'星の光を吸って育った。葉脈に小さな銀河が流れている。','葉脈に銀河が見える。……海苔巻きにしたら、宇宙が巻けるな。',1,10,2,1,'','地平線の向こう、星明かりの畑に育っている。'],
 ['茹で加減の概念',5,'「ちょうどいい茹で加減」という概念そのもの。掴むと哲学になり、茹でると一瞬で完成する。','概念を茹でたのか。濃い。とにかく、概念として濃い。',2,15,3,2,'','茹で加減とは何か、畑で考え続けると現れるらしい。'],
 ['最後の青菜',5,'宇宙が崩壊しても残る一束。次の宇宙の最初の丼に乗る。','最後の青菜か。……よし、次の宇宙でも全部普通で頼む。',4,15,2,2,'','終わりの向こう側から、最後の一束が待っている。']
],
// 小麦は提供寄り配分。加水率と麺のコシがテーマ。
wheat:[
 ['普通の小麦',1,'麺の原料の原点。打てばコシ、啜れば香り、全部普通の土台。','普通の小麦だ。……これが一番難しいんだよ、普通は。',0,2,0,0,'','まずは畝をよく見てみよう。いつもの黄金色が、図鑑の始まり。'],
 ['太粒小麦',2,'粒が太く重い。挽くと粉がどっしりして、麺に芯が残る。','太いな。麺箱に入れたら、重さで分かるやつだ。',1,3,0,0,'','畝のどこかで、やけに太い穂が揺れている。'],
 ['細粒小麦',2,'粒が細かく均一。加水率の調整が素直で、やわめでも崩れない。','細かいのに香りは立つ。やわめに茹でても芯が持つ。',2,3,0,1,'','風に揺れる細い穂を探してみよう。'],
 ['倒伏小麦',2,'倒れても実る反骨の麦。刈るのは大変だが、味は素直。','倒れてる。……だが、実ってる。認めよう。',0,4,0,0,'','まっすぐな畝の中で、倒れたまま実る一株がいる。'],
 ['芳醇小麦',3,'香りが濃すぎて、石臼の前で深呼吸が止まらない。','香りが立つなあ。挽きたてを打つと、湯切りの音まで変わる。',3,5,0,1,'','一番香りの立つ穂を狙おう。'],
 ['初夏の小麦',3,'収穫期の太陽を浴びて黄金に輝く。麺の香りの旬は、初夏に決まる。','初夏の麦か。昔の製麺所は、この香りで店の格を決めてたもんだ。',4,5,1,0,'summer','夏の畑で、太陽を浴びた穂が見つかるらしい。'],
 ['杉印公認小麦',3,'粒の張り・香り・色、すべて基準内。杉印の麺箱に入れる資格を持つ。','公認だ。杉印の麺箱に詰めても格が落ちない。文句のつけようがない。',0,6,0,2,'','基準を満たす一俵は、畑のどこかで検品を待っている。'],
 ['月夜の小麦',3,'真夜中にだけ穂が銀色に光る。深夜に打つ麺は、背徳感で香る。','月夜の小麦は、昼の顔をしていない。……旨い。背徳だ。',4,6,0,1,'night','深夜0時から4時の畑で見つかるらしい。'],
 ['黄金小麦品種',4,'黄金の恵みの中で実る品種。挽く前に拝むのが作法。','黄金の品種だと……。挽くな、まず拝め。いや、挽け。拝んでから挽け。',3,8,1,2,'golden','黄金の恵み（生産×3）が畑を包む間に見つかるらしい。'],
 ['宇宙小麦',4,'星の光を吸って育った。粒の断面に小さな銀河が見える。','断面に銀河が見える。……この麺を啜ったら、宇宙が啜れるな。',1,10,0,3,'','地平線の向こう、星明かりの畑に育っている。'],
 ['加水率の概念',5,'「ちょうどいい加水率」という概念そのもの。存在はするが、掴むと哲学になる。','概念で打った麺か。コシが、概念として強い。',2,15,2,3,'','加水率とは何か、畑で考え続けると現れるらしい。'],
 ['最後の小麦',5,'宇宙が崩壊しても残る一俵。次の宇宙の最初の麺になる。','最後の小麦か。……よし、次の宇宙でも全部普通で頼む。',4,15,2,4,'','終わりの向こう側から、最後の一俵が待っている。']
],
// 牧場は味・提供バランス配分。品種というより血統として集まる。
ranch:[
 ['普通の豚',1,'呼び戻しスープの相棒。炊けば乳化し、全部普通の土台になる。','普通の豚だ。……これが一番難しいんだよ、普通は。',0,2,0,0,'','まずは牧場をよく見てみよう。いつもの姿が、図鑑の始まり。'],
 ['脂乗り豚',2,'脂が丸く乗って、チャーシューにすると海苔巻きライスの主役を奪う。','脂が乗ってるな。海苔で巻いたら飯が足りねえよ。',1,3,0,0,'','牧場のどこかで、やけに丸い影が育っている。'],
 ['細身の豚',2,'すらりと細身だが、骨は太い。スープは澄んで、旨みは濃い。','細いのに骨は太い。やわめの麺と合わせると、いい仕事する。',2,3,0,0,'','風に耳を揺らす細身の豚を探してみよう。'],
 ['逆巻き尻尾の豚',2,'尻尾だけ逆向きに巻いている反骨の豚。味は素直。','尻尾が逆だ。……だが、旨い。認めよう。',0,4,1,0,'','まっすぐな牧柵の中で、反抗している一頭がいる。'],
 ['濃厚血統豚',3,'炊くとスープが白く乳化し、鶏油の黄金の膜と喧嘩しない。','濃いなあ。鶏油の金と並ぶと、丼が完成する。',3,5,1,1,'','一番脂の濃い一頭を狙おう。'],
 ['冬脂の豚',3,'冬の寒さで脂が甘く乗った血統。呼び戻しの旬は、冬に決まる。','冬の豚は脂が違う。昔の店は、こういう豚骨を自慢してたもんだ。',4,5,0,1,'winter','冬の牧場で、脂の乗った豚が見つかるらしい。'],
 ['呼び戻し公認血統',3,'脂の乗り・骨の太さ・炊いた時の香り、すべて基準内。公認の証に青い帯を巻いている。','公認だ。店炊き信仰の寸胴に入れても格が落ちない。文句のつけようがない。',0,6,1,0,'','基準を満たす一頭は、牧場のどこかで検品を待っている。'],
 ['真夜中の豚',3,'真夜中にだけ目が青く光る。深夜の寸胴は、この豚の時間。','真夜中の豚は、昼の顔をしていない。……旨い。背徳だ。',4,6,0,1,'night','深夜0時から4時の牧場で見つかるらしい。'],
 ['黄金豚の血統',4,'黄金の恵みの中で現れる血統。寸胴に入れる前に拝むのが作法。','黄金の血統だと……。寸胴に入れるな、まず拝め。いや、炊け。拝んでから炊け。',3,8,2,1,'golden','黄金の恵み（生産×3）が牧場を包む間に見つかるらしい。'],
 ['宇宙豚',4,'星の光を浴びて育った。脂の断面に小さな銀河が見える。','脂に銀河が見える。……チャーシューにしたら、宇宙が巻けるな。',1,10,1,2,'','地平線の向こう、星明かりの牧場に育っている。'],
 ['概念豚',5,'「呼び戻し」という概念そのもの。存在はするが、掴むと哲学になる。','概念を炊いたのか。濃い。とにかく、概念として濃い。',2,15,3,2,'','呼び戻しとは何か、牧場で考え続けると現れるらしい。'],
 ['呼び戻しの原種',5,'宇宙が崩壊しても残る一頭。次の宇宙の最初の寸胴に入る。','呼び戻しの原種か。……よし、次の宇宙でも全部普通で頼む。',4,15,3,3,'','終わりの向こう側から、原種の一頭が待っている。']
]
}
const farmVars=farmVarsByKey.negi
// 品種ごとのピクセル絵の描き方: [形, 葉, 葉の明部, 白根, 差し色]
const farmVarArt=[
 ['normal','#3fae4a','#63db4a','#f4f7e8','#2c7a34'],
 ['thick','#2f9e44','#57cc5e','#eef3d8','#1f7a33'],
 ['thin','#57b84a','#8fe388','#f7fbe9','#3a8f34'],
 ['bent','#3fae4a','#63db4a','#f4f7e8','#2c7a34'],
 ['vivid','#12b76a','#69f0ae','#e8fbe8','#c8ffd9'],
 ['longroot','#4caf50','#81c784','#ffffff','#d8e6c8'],
 ['police','#2e7d32','#4caf50','#f4f7e8','#2456c8'],
 ['night','#274b8f','#4a7fd4','#dfe8ff','#ffe9a3'],
 ['golden','#e8a812','#ffd94a','#fff0b0','#fff7cc'],
 ['cosmic','#6a3df0','#b388ff','#e6dcff','#ffe9a3'],
 ['concept','#37d5e8','#bffcff','#dffcff','#ff88e1'],
 ['last','#7ac74f','#c6ff8a','#ffffff','#ffce52']
]
// ネギ以外は形の並びを品種の並びに合わせ、作物ごとの絵で描く
// (farmVarIconOther)。色は [形, 主色, 明部, 茎/鼻など, 差し色]。
const farmVarArtByKey={negi:farmVarArt,
spinach:[
 ['normal','#1e7a34','#3fae4a','#cfe8a8','#14532a'],['thick','#166534','#2f9e44','#cfe8a8','#14532a'],
 ['thin','#3fae4a','#8fe388','#e6f5c8','#2c7a34'],['bent','#1e7a34','#3fae4a','#cfe8a8','#14532a'],
 ['vivid','#0a8a4a','#2ee66b','#d8ffd0','#c8ffd9'],['season','#2e8f6e','#a8e6cf','#e8fff5','#ffffff'],
 ['police','#14532a','#1e7a34','#cfe8a8','#2456c8'],['night','#1d4e6e','#3a7ca5','#dfe8ff','#ffe9a3'],
 ['golden','#e8a812','#ffd94a','#fff0b0','#fff7cc'],['cosmic','#4a3df0','#8a6bff','#e6dcff','#ffe9a3'],
 ['concept','#37d5e8','#bffcff','#dffcff','#ff88e1'],['last','#1e9e4a','#7dff9a','#ffffff','#ffce52']
],
wheat:[
 ['normal','#d9a441','#f2c14e','#b07a2b','#ffe08a'],['thick','#c98f2e','#e8a812','#9a6a24','#ffd94a'],
 ['thin','#e8c46a','#ffe08a','#c49a4a','#fff3b0'],['bent','#d9a441','#f2c14e','#b07a2b','#ffe08a'],
 ['vivid','#e8a812','#ffd94a','#b07a2b','#fff7cc'],['season','#f0a81e','#ffce52','#c47f1e','#fff3b0'],
 ['police','#c98f2e','#e8a812','#9a6a24','#2456c8'],['night','#8a7a4a','#c9b87a','#dfe8ff','#ffe9a3'],
 ['golden','#e8a812','#ffd94a','#fff0b0','#fff7cc'],['cosmic','#6a3df0','#b388ff','#e6dcff','#ffe9a3'],
 ['concept','#37d5e8','#bffcff','#dffcff','#ff88e1'],['last','#e8b83a','#ffe08a','#ffffff','#ffce52']
],
ranch:[
 ['normal','#f2a7bb','#f9c9d6','#f7c3d0','#e87f9c'],['thick','#f29bb4','#f9c9d6','#f7c3d0','#e87f9c'],
 ['thin','#f7b8c8','#fde0e8','#f9d0da','#f2a7bb'],['bent','#f2a7bb','#f9c9d6','#f7c3d0','#e87f9c'],
 ['vivid','#e86a8a','#ffc2d4','#f7c3d0','#ffffff'],['season','#f7c3d0','#ffffff','#fde8ee','#ffffff'],
 ['police','#f2a7bb','#f9c9d6','#f7c3d0','#2456c8'],['night','#b87a9c','#d8a8c4','#e8c8da','#ffe9a3'],
 ['golden','#e8a812','#ffd94a','#fff0b0','#fff7cc'],['cosmic','#9c6bd8','#c9a8f0','#e6dcff','#ffe9a3'],
 ['concept','#37d5e8','#bffcff','#dffcff','#ff88e1'],['last','#f2a7bb','#ffe0e8','#ffffff','#ffce52']
]}
// 状態はネギが a.farm (在庫フィールド negi)、ほうれん草が a.farm2、
// 小麦が a.farm3、牧場が a.farm4 (いずれも在庫フィールド stock)。
// 品種図鑑 (vars / varsUnread / varsNew) は全農園が持つ。
const farmFresh=(key='negi')=>{
 const def=farmDefs[key]
 const f={open:0,[def.stock]:0n,total:0n,gear:def.gear.map(()=>0),research:def.research.map(()=>0),t:Date.now(),golden:0,rem:0,market:100,marketAt:Date.now(),shipped:0,contestAt:0,contestCount:0,contestBest:-1,contestLast:null,contestBuffUntil:0,contestMult:1,contestTaste:0,contestAuto:0,soil:0,soilAt:Date.now()}
 f.vars=farmVarsByKey[key].map(()=>0);f.varsUnread=0;f.varsNew={}
 return f
}
const farmState=key=>a[farmField[key]]
const farmEligible=()=>a.n>=100000000000n||a.loop>=1
const farmOpen=(key=farmKey)=>!!farmState(key)?.open
function farmNormalizeOne(key){
 const def=farmDefs[key],field=farmField[key]
 if(!a[field]||typeof a[field]!=='object')a[field]=farmFresh(key)
 const f=a[field]
 f.open=f.open?1:0
 f[def.stock]=typeof f[def.stock]==='bigint'?f[def.stock]:BigInt(f[def.stock]||0)
 f.total=typeof f.total==='bigint'?f.total:BigInt(f.total||0)
 f.gear=def.gear.map((_,i)=>f.gear?.[i]||0)
 f.research=def.research.map((_,i)=>f.research?.[i]||0)
 f.t=f.t||Date.now();f.golden=f.golden||0;f.rem=f.rem||0
 f.market=Math.max(50,Math.min(300,Math.round(f.market)||100))
 f.marketAt=f.marketAt||Date.now()
 f.shipped=Math.max(0,Math.floor(f.shipped)||0)
 // 品評会（旧セーブには無いので補完する）。contestBest は -1=未出品。
 f.contestAt=Math.min(Date.now(),Math.max(0,Math.floor(f.contestAt)||0))
 f.contestCount=Math.max(0,Math.floor(f.contestCount)||0)
 f.contestBest=Number.isFinite(f.contestBest)?Math.max(-1,Math.min(4,Math.floor(f.contestBest))):-1
 f.contestLast=Array.isArray(f.contestLast)&&f.contestLast.length>=2
  ?[Math.max(0,Math.min(4,Math.floor(f.contestLast[0])||0)),Math.max(0,Math.min(300,Math.floor(f.contestLast[1])||0)),Math.max(0,Math.floor(f.contestLast[2])||0)]:null
 f.contestBuffUntil=Math.max(0,Math.floor(f.contestBuffUntil)||0)
 f.contestMult=Math.max(1,Math.min(10,Math.floor(f.contestMult)||1))
 f.contestTaste=Math.max(0,Math.min(20,Math.floor(f.contestTaste)||0))
 f.contestAuto=Math.max(0,Math.min(20,Math.floor(f.contestAuto)||0))
 // 品種図鑑（旧セーブの他農園には無いので補完する。ネギの形式は不変）。
 f.vars=farmVarsByKey[key].map((_,i)=>Math.max(0,Math.floor(f.vars?.[i])||0))
 f.varsUnread=Math.max(0,Math.floor(f.varsUnread)||0)
 // varsNew flags newly found varieties for the card NEW badges;
 // varsUnread is only the legacy total from older saves.
 f.varsNew=(f.varsNew&&typeof f.varsNew==='object'&&!Array.isArray(f.varsNew))
  ?Object.fromEntries(Object.entries(f.varsNew).filter(([i,v])=>v&&farmVarsByKey[key][i]).map(([i])=>[Number(i),1])):{}
 // 土づくり度（旧セーブには無いので補完する）。soil は soilAt 時点の値で、
 // 現在値は farmSoil() が経過時間から導出する。旧セーブの開放済み農園は
 // 長く耕してきた扱いで 80 から始め（約40分で満タン）、既存プレイヤーが
 // 不利にならないようにする。未開放農園は 0 で、開放時に 0 から育てる。
 // soil があっても soilAt が壊れている場合は値を保ったまま基準時刻だけ
 // 現在に置き直す（増えも減りもしない）。
 const soilValid=Number.isFinite(f.soil)
 f.soil=soilValid?Math.max(0,Math.min(100,Math.floor(f.soil))):(f.open?80:0)
 f.soilAt=soilValid&&Number.isFinite(f.soilAt)&&f.soilAt>0&&f.soilAt<=Date.now()?Math.floor(f.soilAt):Date.now()
}
function farmNormalize(){for(const key of farmKeys)farmNormalizeOne(key)}
const farmSeason=()=>Math.floor(Date.now()/120000)%4
function farmSeasonMult(key=farmKey){
 const base=farmDefs[key].season[farmSeason()],lv=farmState(key)?.research?.[7]||0
 return base>100?100+(base-100)*(100+10*lv)/100:base
}
// 天候。季節（2分周期）に加えて10分ごとに変わる受動変動で、
// 惑星が違うので農園ごとに独立。セーブには持たず、時刻を10分
// バケットにして農園keyと合わせた決定的な疑似乱数（ハッシュ）で
// 選ぶ。同じバケット内では常に同じ天候になる。
// [名前, アイコン, 基本倍率％, 出現重み]。重み合計は100。
// 実際の倍率は農園ごとの相性 farmDefs[key].weather で上書きされ、
// 表示も計算も farmWeatherMult を使うので食い違わない。
// 最も悪い相性でも×0.7（牧場の雪）で、進行が止まるほどにはしない。
const farmWeatherDefs=[
 ['晴れ','☀️',100,40],
 ['雨','🌧️',115,25],
 ['日照り','🔥',80,15],
 ['強風','💨',90,10],
 ['雪','❄️',85,7],
 ['虹','🌈',130,3]
]
function farmWeatherIndex(key=farmKey,at=Date.now()){
 const bucket=Math.floor(at/600000)
 let h=(bucket+Math.imul(farmKeys.indexOf(key)+1,0x9e3779b9))>>>0
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=(h^(h>>>16))>>>0
 let roll=h/4294967296*100
 for(let i=0;i<farmWeatherDefs.length;i++){
  roll-=farmWeatherDefs[i][3]
  if(roll<0)return i
 }
 return 0
}
const farmWeather=(key=farmKey,at=Date.now())=>farmWeatherDefs[farmWeatherIndex(key,at)]
function farmWeatherMult(key=farmKey,at=Date.now()){
 const i=farmWeatherIndex(key,at)
 return farmDefs[key].weather?.[i]??farmWeatherDefs[i][2]
}
const farmMultText=pct=>'×'+(pct/100).toFixed(2).replace(/0$/,'')
const farmWeatherText=(key=farmKey,at=Date.now())=>{
 const w=farmWeather(key,at)
 return w[1]+w[0]+' '+farmMultText(farmWeatherMult(key,at))
}
// 土づくり度（牧場は牧草地）。連作障害の前向き版で、ペナルティや
// 減衰は無く、開放済み農園では実時間で2分ごとに+1、100で頭打ち
// （0から満タンまで約3時間20分）。留守中も育つ完全受動要素で、
// 操作は不要、進行の門にもならない。セーブには基準値 f.soil と
// 基準時刻 f.soilAt を持ち、現在値は経過時間から導出するので、
// 端数（次の+1までの残り時間）も soilAt を書き換えずに保たれる。
// 生産倍率は 100+floor(土づくり度/2)％（0で×1.00=従来通り、
// 100で×1.50）。未開放農園では育たず、倍率も効かない。
// 起動直後（farmNormalize 前）に旧セーブで呼ばれても落ちないよう守る。
const farmSoilStep=120000
function farmSoil(key=farmKey,at=Date.now()){
 const f=farmState(key);if(!f)return 0
 const base=Math.max(0,Math.min(100,Math.floor(f.soil)||0))
 if(!f.open)return base
 return Math.min(100,base+Math.floor(Math.max(0,at-(f.soilAt||at))/farmSoilStep))
}
const farmSoilMult=(key=farmKey,at=Date.now())=>farmOpen(key)?100+Math.floor(farmSoil(key,at)/2):100
const farmSoilShort=key=>key==='ranch'?'牧草地':'土'
const farmSoilName=key=>key==='ranch'?'牧草地':'土づくり度'
const farmBuff=(key=farmKey)=>Date.now()<farmBuffUntil[key]?3:1
const farmMilestones=(key=farmKey)=>farmState(key)?.gear?.reduce((r,n)=>r+ranks(n),0)||0
function farmLevel(key=farmKey){
 const f=farmState(key)
 if(!f?.open)return 0
 const digits=f.total>0n?String(f.total).length-1:0
 return digits+farmMilestones(key)
}
// 農場ネットワーク連携。牧場の堆肥が畑へ、畑の残渣が飼料へ、
// 小麦わらが敷料へ回る循環で、開放済み農園が2つ以上あるとき、
// 最も育っていない農園のレベルが連携Lvになる（1つ以下なら0）。
// セーブには持たず既存データから導出する。farmLevel が ?. で
// 守られているので、起動直後（farmNormalize 前）でも落ちない。
function farmLinkLevel(){
 const levels=farmKeys.filter(key=>farmOpen(key)).map(key=>farmLevel(key))
 return levels.length>1?Math.min(...levels):0
}
// 品種図鑑の効果。発見済み品種の分だけ割合で効く（再発見では増えない）。
// 起動直後（farmNormalize 前）に旧セーブで呼ばれても落ちないよう ?. で守る。
const farmVarList=key=>farmVarsByKey[key]
// key 省略時は全農園合計（勲章の集計用）。
const farmVarFound=key=>key?farmVarList(key).reduce((s,_,i)=>s+(farmState(key)?.vars?.[i]>0?1:0),0):farmKeys.reduce((s,k)=>s+farmVarFound(k),0)
const farmVarSum=(key,col)=>farmVarList(key).reduce((s,v,i)=>s+(farmState(key)?.vars?.[i]>0?v[col]:0),0)
const farmVarProd=key=>farmVarSum(key,5)
const farmVarComplete=key=>farmVarFound(key)>=farmVarList(key).length
// 本編への還元。味は基礎美味しさへの％、自動提供は％加算 (倍率)。
// 割合制なので後半でも誤差にならない。全農園分を合算し、品種分は
// その農園の還元に含める（味・提供の配分は農園の性格で違う）。
// ネギは味・提供とも Lv×(1+研究×0.2)％、ほうれん草は味寄りで
// 味 Lv×(1.5+研究×0.3)％・提供 Lv×(0.5+研究×0.1)％、小麦は提供寄りで
// 味 Lv×(0.8+研究×0.15)％・提供 Lv×(1.5+研究×0.3)％、牧場は万能型で
// 味・提供とも Lv×(1.2+研究×0.25)％。
// 起動直後 (farmNormalize 前) に呼ばれても落ちないよう ?. で守る。
// 品評会バフ（黄金の恵みとは別枠）。期限内だけ生産倍率・味・提供に効く。
// 起動直後（farmNormalize 前）に呼ばれても落ちないよう ?. で守る。
const farmContestMult=(key=farmKey,at=Date.now())=>{const f=farmState(key);return f&&at<(f.contestBuffUntil||0)?(f.contestMult||1):1}
const farmContestTaste=key=>{const f=farmState(key);return f?.open&&Date.now()<(f.contestBuffUntil||0)?(f.contestTaste||0):0}
const farmContestAuto=key=>{const f=farmState(key);return f?.open&&Date.now()<(f.contestBuffUntil||0)?(f.contestAuto||0):0}
const farmTasteOf=key=>{
 const f=farmState(key);if(!f?.open)return 0
 const [base,step]=farmDefs[key].taste
 return farmLevel(key)*(base+step*(f.research?.[3]||0))/10+farmVarSum(key,6)+farmContestTaste(key)
}
const farmAutoOf=key=>{
 const f=farmState(key);if(!f?.open)return 0
 const [base,step]=farmDefs[key].auto
 return Math.round(farmLevel(key)*(base+step*(f.research?.[4]||0))/10)+farmVarSum(key,7)+farmContestAuto(key)
}
// 連携分（味・提供とも +連携Lv％ポイント）も合計に含める。
// 査察「農園なし」中は game.js 側で合計自体が0扱いになる。
const farmTastePercent=()=>farmKeys.reduce((s,key)=>s+farmTasteOf(key),0)+farmLinkLevel()
const farmTastePoints=base=>Math.floor(base*farmTastePercent()/100)
const farmAutoBonus=()=>farmKeys.reduce((s,key)=>s+farmAutoOf(key),0)+farmLinkLevel()
// 生産量は 1/1000 単位 (本/束/俵/頭) の BigInt で扱う。
// 品種分はその農園分 (100+全生産％)/100、コンプリートでさらに ×1.5。
// 未発見なら 100×100 となり分母は従来通り揃う。
// 連携分は全農園共通で ×(100+2×連携Lv)/100（分母も100倍）。
// 天候分も ×(相性倍率)/100 で並べる（分母も100倍）。
// 土づくり分も ×(100+floor(土づくり度/2))/100 で並べる（分母も100倍）。
// ％因子は自動生産で10個（分母 100^10=10^20）、タップは9個で
// 先頭に1000倍が付くので 1000×Π％/100^9 として 10^18 で割る。
const farmVarMult=key=>BigInt(100+farmVarProd(key))*BigInt(farmVarComplete(key)?150:100)
function farmRateMilli(key=farmKey,at=Date.now()){
 const f=farmState(key);if(!f?.open)return 0n
 let base=0n
 farmDefs[key].gear.forEach((g,i)=>{
  const n=f.gear[i];if(!n)return
  base+=BigInt(g[3])*BigInt(n)*pow(3,ranks(n))/pow(2,ranks(n))
 })
 const mult=BigInt(100+25*f.research[1])*BigInt(100+20*f.research[2])*BigInt(100+farmMilestones(key))*BigInt(Math.round(farmSeasonMult(key)))*BigInt(farmWeatherMult(key))*BigInt(farmBuff(key))*BigInt(farmContestMult(key,at))*farmVarMult(key)*BigInt(100+allyFarmPct())*BigInt(100+2*farmLinkLevel())*BigInt(farmSoilMult(key,at))
 return base*mult/100000000000000000000n
}
function farmTapMilli(key=farmKey,at=Date.now()){
 const f=farmState(key)
 const base=1000n*BigInt(100+50*f.research[0])*BigInt(100+20*f.research[2])*BigInt(Math.round(farmSeasonMult(key)))*BigInt(farmWeatherMult(key))*BigInt(farmBuff(key))*BigInt(farmContestMult(key,at))*farmVarMult(key)*BigInt(100+allyFarmPct())*BigInt(100+2*farmLinkLevel())*BigInt(farmSoilMult(key,at))/1000000000000000000n
 return base+farmRateMilli(key,at)*2n/100n
}
const farmFmtRate=v=>{
 const whole=v/1000n,dec=String(v%1000n).padStart(3,'0').replace(/0+$/,'')
 return fmt(whole)+(whole<10000n&&dec?'.'+dec:'')
}
function farmGrant(key,milli){
 const f=farmState(key),whole=milli/1000n
 f.rem+=Number(milli%1000n)
 const extra=BigInt(Math.floor(f.rem/1000));f.rem%=1000
 const gain=whole+extra
 f[farmDefs[key].stock]+=gain;f.total+=gain
 return gain
}
function farmCollect(key,now,offline=false){
 if(!farmOpen(key))return 0n
 const f=farmState(key),elapsed=Math.max(0,now-f.t)
 f.t=now
 if(!elapsed)return 0n
 const capped=offline?Math.min(elapsed,hours()*3600000):elapsed
 const eff=offline?50+5*f.research[5]:100
 const start=now-capped,until=f.contestBuffUntil||0
 // 品評会バフは期限で切れ、土づくり度は留守中も2分ごとに増えるので、
 // どちらも切り替わる時刻で区切って区間ごとに生産速度を掛ける
 // （季節・天候など他の倍率は従来通り清算時点の値で一括。黄金の恵みは保存されない）。
 // 土づくり度の区切りは最大でも100回分で、通常のtickでは0〜1回。
 const cuts=[start,now]
 if(until>start&&until<now)cuts.push(until)
 if(Number.isFinite(f.soil)&&Number.isFinite(f.soilAt)){
  const base=Math.max(0,Math.min(100,Math.floor(f.soil)))
  const first=Math.max(1,Math.floor((start-f.soilAt)/farmSoilStep)+1)
  for(let k=first;k<=100-base;k++){
   const at=f.soilAt+k*farmSoilStep
   if(at>=now)break
   if(at>start)cuts.push(at)
  }
 }
 cuts.sort((x,y)=>x-y)
 let milliMs=0n
 for(let i=0;i+1<cuts.length;i++)
  if(cuts[i+1]>cuts[i])milliMs+=farmRateMilli(key,cuts[i])*BigInt(cuts[i+1]-cuts[i])
 return farmGrant(key,milliMs*BigInt(eff)/100000n)
}
// ---- 出荷相場 ----
// 相場指数は農園ごとに独立し、50〜300％を1分ごとにランダムウォーク
// する（100％へ平均回帰。下限の反射で平均は約111％、200％超えは
// 約2.4％の時間）。画面を閉じている間も経過分だけ進めるが、
// 暴走しないよう1回の更新は24時間分（1440ステップ）で頭打ちにする。
// 出荷は在庫のうち自動生産1時間分までを所持金に換える任意操作で、
// 全量出荷時の金額が「自動提供の売上60分分 × 相場指数」になる割合制。
// 後半でも誤差にならず、進行の門にはならない。
const farmMarketVoiceAt={negi:Date.now(),spinach:Date.now(),wheat:Date.now(),ranch:Date.now()}
// 相場を進め、高値（200％）を新たに跨いだら true を返す。
function farmMarketTick(key,now){
 const f=farmState(key)
 if(!f?.open)return false
 if(!f.marketAt||f.marketAt>now){f.marketAt=now;return false}
 const steps=Math.min(1440,Math.floor((now-f.marketAt)/60000))
 if(!steps)return false
 const before=f.market
 for(let i=0;i<steps;i++)
  f.market=Math.max(50,Math.min(300,Math.round(f.market+(100-f.market)*0.012+(Math.random()*2-1)*13)))
 f.marketAt=steps>=1440?now-(now-f.marketAt)%60000:f.marketAt+steps*60000
 return before<200&&f.market>=200
}
// 高値到達の知らせ。画面表示中のみ、農園ごとに30分クールダウン。
// 起動直後のまとめ更新でいきなり喋らないよう初期値は読込時刻。
function farmMarketVoice(key,now){
 if(document.hidden||fin||now-farmMarketVoiceAt[key]<1800000)return
 farmMarketVoiceAt[key]=now
 const [line,who]=farmDefs[key].shipVoices[0]
 voice(line,who)
 toast(farmDefs[key].crop+'の相場が高値！ '+farmState(key).market+'%')
}
function farmShipQuote(key=farmKey){
 const def=farmDefs[key],f=farmState(key)
 const zero={qty:0n,yen:0n,cap:0n,stock:0n,market:f?.market||100}
 if(!f?.open)return zero
 // 黄金の恵み（生産×3）と品評会バフは一時倍率なので上限量から外す。季節・天候・品種は含む。
 const cap=farmRateMilli(key)/BigInt(farmBuff(key)*farmContestMult(key))*3600n/1000n
 const stock=f[def.stock]
 const qty=stock<cap?stock:cap
 if(qty<=0n)return {...zero,cap,stock}
 // 基準額は自動提供の売上60分分。フィーバー（×10）と応援（×2）は
 // 一時倍率なので外し、侵略中の減収も受けない通常単価で計算する。
 const base=baseRate()/(a.supportUntil?2n:1n)*price(false)*3600n/scale
 const yen=base*BigInt(f.market)*qty/(100n*cap)
 return {qty,yen,cap,stock,market:f.market}
}
const farmShipVoice=(key,market)=>farmDefs[key].shipVoices[market>=200?0:market<=80?2:1]
// ヘッダーの相場表示と出荷ボタンを最新化する。farmRender 全体は
// 再描画せず、値が変わった要素だけ書き換える。
function farmMarketSync(root=$('list')){
 if(!farmMode||!root)return
 const idx=root.querySelector('.farmMarketIdx'),btn=root.querySelector('.farmShipBtn')
 const contest=root.querySelector('.farmContestBtn'),buff=root.querySelector('.farmContestBuff')
 if(!idx&&!btn&&!contest)return
 const def=farmDefs[farmKey],q=farmShipQuote(farmKey)
 if(idx){
  const label='相場 '+q.market+'%'+(q.market>=200?'（高値）':q.market<=80?'（安値）':'')
  if(idx.textContent!==label)idx.textContent=label
  idx.classList.toggle('high',q.market>=200)
  idx.classList.toggle('low',q.market<=80)
 }
 if(btn){
  const label='🚚 '+q.market+'%'
  if(btn.textContent!==label)btn.textContent=label
  btn.disabled=q.qty<=0n||q.yen<=0n
  btn.classList.toggle('high',q.market>=200)
  const aria=def.crop+'を出荷　相場 '+q.market+'%　見込み ¥'+fmt(q.yen)+(btn.disabled?'　出荷できる在庫がありません':'')
  if(btn.getAttribute('aria-label')!==aria)btn.setAttribute('aria-label',aria)
 }
 const now=Date.now(),f=farmState(farmKey)
 if(contest){
  const wait=Math.max(0,(f?.contestAt||0)+farmContestCooldown-now)
  const label=wait?'🏆 '+farmContestWaitText(wait):'🏆 品評会'
  if(contest.textContent!==label)contest.textContent=label
  contest.classList.toggle('ready',!wait)
  const aria=def.crop+'品評会を開く'+(wait?'　次の出品まで'+farmContestWaitText(wait):'　出品できます')
  if(contest.getAttribute('aria-label')!==aria)contest.setAttribute('aria-label',aria)
 }
 if(buff){
  const active=f&&now<(f.contestBuffUntil||0)
  const left=f.contestBuffUntil-now
  const label=active?'🏆 生産×'+(f.contestMult||1)
   +((f.contestTaste||0)?'・味+'+f.contestTaste+'%':'')+((f.contestAuto||0)?'・提供+'+f.contestAuto+'%':'')
   +'（残り'+(left>=60000?Math.ceil(left/60000)+'分':Math.ceil(left/1000)+'秒')+'）':''
  if(buff.textContent!==label)buff.textContent=label
 }
}
function farmShipModal(){
 const key=farmKey,def=farmDefs[key]
 farmCollect(key,Date.now());farmMarketTick(key,Date.now())
 const q=farmShipQuote(key)
 if(q.qty<=0n||q.yen<=0n)return
 const [line]=farmShipVoice(key,q.market)
 modal('<h2>🚚 '+def.crop+'の出荷</h2>'
  +'<p>相場 <b'+(q.market>=200?' class="gold"':'')+'>'+q.market+'%</b>'+(q.market>=200?'（高値）':q.market<=80?'（安値）':'')+'</p>'
  +'<p>在庫 '+fmt(q.stock)+' '+def.unit+'のうち <b>'+fmt(q.qty)+' '+def.unit+'</b>（自動生産1時間分まで）を出荷します。</p>'
  +'<p>出荷額 <b class="gold">¥'+fmt(q.yen)+'</b></p>'
  +'<p class="mint">「'+line+'」</p>'
  +'<button class="buy" id="farmShipGo">出荷する</button>')
 $('farmShipGo').onclick=()=>farmShip(key)
}
function farmShip(key){
 const def=farmDefs[key],f=farmState(key),now=Date.now()
 farmCollect(key,now);farmMarketTick(key,now)
 const q=farmShipQuote(key)
 if(q.qty<=0n||q.yen<=0n){$('modal').close();return}
 f[def.stock]-=q.qty
 a.yen+=q.yen
 f.shipped=(f.shipped||0)+1
 $('modal').close()
 beep(880)
 toast(def.crop+'を '+fmt(q.qty)+' '+def.unit+'出荷！ ¥'+fmt(q.yen))
 const [line,who]=farmShipVoice(key,q.market)
 voice(line,who)
 medals.check()
 if(farmMode)farmRender();else update()
 save()
}
// ---- 品評会 ----
// 常連3人が審査員になる任意の定期コンテスト。農園ごとに30分クールダウン。
// 出品には在庫から自動生産30分分（上限）を納品する。一時倍率（黄金の恵み・
// 品評会バフ）は納品上限と参加賞の在庫ボーナスから外す（季節・天候・品種は含む）。
// 点数（審査員ごと）= 基礎50 + レベル寄与 min(25, √Lv×5)
//   + 品種/研究寄与（全農園共通: その農園の品種発見 最大10 +
//     品種改良Lv×0.25、上限15）
//   + 季節寄与 clamp((季節倍率-100)/25, -2, +2)
//   + 土づくり度寄与 土づくり度/10（0で+0、100で審査員1人あたり+10、
//     合計最大+30）+ ランダム±15 を 0-100 に丸める。
// 合計点のランク境界は 185 / 225 / 260 / 285。
// 報酬バフは黄金の恵みとは別枠で状態に保存し、リロード・周回を越えて
// 期限まで有効。同じ農園で重なったら生産倍率・味・提供はそれぞれ強い方を
// 残し、期限は長い方に延ばす（合算はしない）。味・提供は全農園分を合算する。
const farmContestCooldown=1800000,farmContestBuffMs=1800000
const farmContestThresholds=[185,225,260,285]
// ランク順 [生産倍率, 味+%, 提供+%, 在庫ボーナス分(自動生産の分)]
const farmContestRewards=[[1,0,0,15],[2,0,0,0],[3,5,0,0],[5,10,10,0],[10,20,20,0]]
const farmContestWaitText=ms=>ms>=60000?'あと'+Math.ceil(ms/60000)+'分':'あと'+Math.ceil(ms/1000)+'秒'
function farmContestQuote(key=farmKey,now=Date.now()){
 const def=farmDefs[key],f=farmState(key)
 const zero={qty:0n,cap:0n,stock:0n,wait:0}
 if(!f?.open)return zero
 const cap=farmRateMilli(key,now)/BigInt(farmBuff(key)*farmContestMult(key,now))*1800n/1000n
 const stock=f[def.stock]
 return {qty:stock<cap?stock:cap,cap,stock,wait:Math.max(0,(f.contestAt||0)+farmContestCooldown-now)}
}
function farmContestScore(key,rand=Math.random){
 const def=farmDefs[key],f=farmState(key)
 const growth=Math.min(15,farmVarFound(key)/farmVarList(key).length*10+(f.research[2]||0)*0.25)
 const season=Math.max(-2,Math.min(2,(farmSeasonMult(key)-100)/25))
 const expected=50+Math.min(25,Math.sqrt(farmLevel(key))*5)+growth+season+farmSoil(key)/10
 const judges=def.contestJudges.map(who=>{
  const score=Math.max(0,Math.min(100,Math.round(expected+(rand()*2-1)*15)))
  const lines=def.contestLines[who][score<60?0:score<80?1:2]
  return {who,score,line:lines[Math.floor(rand()*lines.length)]}
 })
 const total=judges.reduce((sum,j)=>sum+j.score,0)
 const rank=farmContestThresholds.filter(t=>total>=t).length
 return {judges,total,rank,expected}
}
const farmContestRewardText=(key,rank)=>{
 const def=farmDefs[key],[mult,taste,auto,stockMin]=farmContestRewards[rank]
 if(stockMin)return '在庫ボーナス（自動生産'+stockMin+'分分）'
 return def.name+'の生産 ×'+mult+'（30分）'+(taste?'・味 +'+taste+'%（30分）':'')+(auto?'・提供 +'+auto+'%（30分）':'')
}
function farmContestModal(){
 const key=farmKey,def=farmDefs[key],f=farmState(key),now=Date.now()
 farmCollect(key,now)
 const q=farmContestQuote(key,now),soil=farmSoil(key,now)
 const last=f.contestLast
 const can=!q.wait&&q.qty>0n
 modal('<h2>🏆 '+def.crop+'品評会</h2>'
  +'<p>審査員は常連の'+def.contestJudges.map(who=>regulars[who].name).join('・')+'。在庫から自動生産30分分（上限）を納品して出品します。クールダウンは30分です。</p>'
  +'<p>出品 '+f.contestCount+' 回 · 最高ランク '+(f.contestBest>=0?def.contestRanks[f.contestBest]:'—')
  +(last?' · 前回 '+def.contestRanks[last[0]]+'（'+last[1]+'点）':'')+'</p>'
  +'<p>納品 <b>'+fmt(q.qty)+' '+def.unit+'</b>（在庫 '+fmt(q.stock)+' '+def.unit+'）</p>'
  +(q.wait?'<p class="gold">次の出品まで'+farmContestWaitText(q.wait)+'</p>'
    :q.qty>0n?'<p class="mint">今すぐ出品できます</p>'
    :'<p class="gold">出品できる在庫がありません（自動生産を育てるか、収穫しましょう）</p>')
  +'<small>合計185点で佳作、225点で優秀賞、260点で最優秀賞、285点で'+def.contestRanks[4]+'。入賞すると30分間の生産バフ（優秀賞以上は味・提供にも）が得られます。参加賞は在庫ボーナスです。農園レベル・品種発見・品種改良・季節・'+farmSoilName(key)+'で点が伸びます（'+farmSoilName(key)+soil+'で審査員1人あたり約+'+Math.round(soil/10)+'点）。</small>'
  +'<button class="buy" id="farmContestGo"'+(can?'':' disabled')+'>出品する</button>')
 $('farmContestGo').onclick=()=>farmContestEnter(key)
}
function farmContestEnter(key){
 const def=farmDefs[key],f=farmState(key),now=Date.now()
 farmCollect(key,now)
 const q=farmContestQuote(key,now)
 if(q.wait||q.qty<=0n){farmContestModal();return}
 f[def.stock]-=q.qty
 f.contestAt=now;f.contestCount++
 const {judges,total,rank}=farmContestScore(key)
 f.contestBest=Math.max(f.contestBest,rank)
 f.contestLast=[rank,total,now]
 const [mult,taste,auto,stockMin]=farmContestRewards[rank]
 let bonus=0n
 if(stockMin){
  const base=farmRateMilli(key,now)/BigInt(farmBuff(key)*farmContestMult(key,now))
  bonus=farmGrant(key,base*BigInt(stockMin*60))
 }else{
  const active=now<(f.contestBuffUntil||0)
  f.contestMult=active?Math.max(f.contestMult||1,mult):mult
  f.contestTaste=active?Math.max(f.contestTaste||0,taste):taste
  f.contestAuto=active?Math.max(f.contestAuto||0,auto):auto
  f.contestBuffUntil=Math.max(active?f.contestBuffUntil:0,now+farmContestBuffMs)
 }
 beep(rank>=4?990:880)
 const [line,who]=def.contestVoices[rank]
 voice(line,who)
 medals.check()
 if(farmMode)farmRender();else update()
 save()
 modal('<h2>🏆 '+def.crop+'品評会・審査結果</h2>'
  +judges.map(j=>'<div class="contestJudge"><canvas></canvas><div><b>'+regulars[j.who].name+'</b><p>'+j.line+'</p></div><span class="contestScore">'+j.score+'点</span></div>').join('')
  +'<p class="contestRank">'+def.contestRanks[rank]+'<small>合計 '+total+' / 300点</small></p>'
  +'<p>報酬：<b class="gold">'+farmContestRewardText(key,rank)+(bonus?'（'+def.crop+' +'+fmt(bonus)+' '+def.unit+'）':'')+'</b></p>'
  +(rank>=4?'<p class="mint">「'+line+'」</p>':'')
  +'<small>次の出品は30分後から。記録：出品 '+f.contestCount+' 回 · 最高ランク '+def.contestRanks[f.contestBest]+'</small>')
 document.querySelectorAll('.contestJudge canvas').forEach((c,i)=>portrait(c,judges[i].who))
}

const farmCostCache=new Map()
const farmCost=(base,n)=>{
 const key=base+':'+n,cached=farmCostCache.get(key)
 if(cached!==undefined)return cached
 const d=pow(50,n),value=(BigInt(base)*pow(59,n)+d-1n)/d
 if(farmCostCache.size>4096)farmCostCache.clear()
 farmCostCache.set(key,value)
 return value
}
const farmResearchCost=i=>BigInt(farmDefs[farmKey].research[i][2])*BigInt(farmDefs[farmKey].research[i][3])**BigInt(farmState(farmKey).research[i])
function farmQtyCost(i,qty){
 let sum=0n;const count=farmState(farmKey).gear[i]
 for(let j=0;j<qty;j++)sum+=farmCost(farmDefs[farmKey].gear[i][2],count+j)
 return sum
}
function farmMaxQty(i){
 let qty=0,sum=0n
 const f=farmState(farmKey),count=f.gear[i],stock=f[farmDefs[farmKey].stock]
 while(qty<9999){
  const c=farmCost(farmDefs[farmKey].gear[i][2],count+qty)
  if(sum+c>stock)break
  sum+=c;qty++
 }
 return {qty,sum,next:farmCost(farmDefs[farmKey].gear[i][2],count+qty)}
}
function farmInit(){
 farmNormalize()
 // 閉じている間の相場の経過分を進める（高値の知らせは出さない）。
 for(const key of farmKeys)farmMarketTick(key,Date.now())
 const prev=$('scenePrev'),next=$('sceneNext')
 if(prev)prev.onclick=()=>farmButton(-1)
 if(next)next.onclick=()=>farmButton(1)
 const golden=$('goldenNegi')
 if(golden)golden.onclick=farmGoldenClick
 const gains=[]
 for(const key of farmKeys)if(farmOpen(key)){
  const gain=farmCollect(key,Date.now(),true)
  if(gain>0n)gains.push(farmDefs[key].crop+'を '+fmt(gain)+' '+farmDefs[key].unit)
 }
 if(gains.length)setTimeout(()=>toast('留守中に'+gains.join('、')+'収穫！'),600)
 farmSyncButton()
}
// シーン巡回: 本店 → ネギ農園 → ほうれん草農園 → 小麦農園 → 牧場 → 本店…
// (› は次、‹ は前)。ネギ農園が未開放の間は現行通り本店⇄ネギ開放モーダル。
// ほうれん草・小麦・牧場は未開放でも巡回に含め、到達したら開放モーダルを出す。
const farmScenes=()=>farmOpen('negi')?['shop',...farmKeys]:['shop','negi']
function farmNextScene(dir){
 const scenes=farmScenes(),cur=farmMode?farmKey:'shop'
 return scenes[(scenes.indexOf(cur)+dir+scenes.length)%scenes.length]
}
const farmSceneName=scene=>scene==='shop'?'ラーメン店':farmDefs[scene].name
function farmSyncButton(){
 const show=(farmOpen('negi')||farmEligible())&&!fin
 for(const [id,dir] of[['scenePrev',-1],['sceneNext',1]]){
  const b=$(id);if(!b)continue
  b.hidden=!show
  if(show){
   const next=farmNextScene(dir)
   b.setAttribute('aria-label',next!=='shop'&&!farmOpen(next)?farmDefs[next].name+'を開放':farmSceneName(next)+'へ移動')
  }
 }
 // 右上パネル上段のレベル表示（農園名+Lv／店舗Lv+段階名）を追従させる。
 const lv=$('cashLevel')
 if(lv){
  const head=farmMode?'Lv.'+farmLevel():'Lv.'+(level()+1)
  const name=farmMode?farmDefs[farmKey].name:stages[level()][1]
  const aria=farmMode?farmDefs[farmKey].name+' レベル'+farmLevel():'店舗レベル'+(level()+1)+' '+name
  if(lv.firstElementChild.textContent!==head)lv.firstElementChild.textContent=head
  if(lv.lastElementChild.textContent!==name)lv.lastElementChild.textContent=name
  if(lv.getAttribute('aria-label')!==aria)lv.setAttribute('aria-label',aria)
 }
}
function farmButton(dir=1){
 if(fin)return
 if(!farmOpen('negi'))return farmUnlockModal('negi')
 const before=farmMode?farmKey:'shop',next=farmNextScene(dir)
 if(next==='shop')farmExit()
 else if(!farmOpen(next))return farmUnlockModal(next)
 else farmEnter(next)
 // 開放モーダルで止まったときは動かさず、実際に場所が変わったときだけ
 // シーンとリストを押した方向へスライドさせる。
 if((farmMode?farmKey:'shop')!==before){chevSlide($('serve'),dir);chevSlide($('list'),dir)}
}
function farmEnter(key){
 farmAnim.stop()
 // 表示中の黄金は前の農園のものなので消す (出現タイマーは農園ごと)。
 farmGoldenUntil=0;const golden=$('goldenNegi');if(golden)golden.hidden=true
 farmKey=key;farmMode=true
 document.body.classList.add('farmMode')
 document.body.classList.toggle('spinach',key==='spinach')
 document.body.classList.toggle('wheat',key==='wheat')
 document.body.classList.toggle('ranch',key==='ranch')
 farmTab=0
 tabs.forEach((k,x)=>$(k).classList.toggle('on',x===0))
 const def=farmDefs[key]
 const setLabel=(id,name)=>{const el=$(id);el.setAttribute('aria-label',name);el.title=name}
 setLabel('totalLabel','累計収穫の詳細');$('totalLabel').title='累計収穫'
 setLabel('rateLabel','自動収穫の詳細');$('rateLabel').title='自動収穫'
 const cash=$('cashLabel')
 cash.querySelector('canvas').hidden=true
 const cashIcon=$('cashIcon');cashIcon.textContent=def.emoji;cashIcon.hidden=false
 cash.setAttribute('aria-label',def.crop+'在庫の詳細');cash.title=def.crop+'在庫'
 setLabel('equipment','設備');setLabel('training','研究')
 $('trainingIcon').hidden=true;$('researchIcon').hidden=false
 document.querySelector('.normalServe').textContent='収穫する'
 farmRender();farmAnim.start()
}
function farmExit(){
 farmAnim.stop()
 farmMode=false
 document.body.classList.remove('farmMode','spinach','wheat','ranch')
 farmExitLabels()
 tabs.forEach((k,x)=>$(k).classList.toggle('on',x===tab))
 render() // render() ends in update(), which also syncs the scene buttons
}
function farmExitLabels(){
  const setLabel=(id,name)=>{const el=$(id);el.setAttribute('aria-label',name);el.title=name}
  setLabel('totalLabel','累計提供数の詳細');$('totalLabel').title='累計提供数'
  setLabel('rateLabel','自動提供の詳細');$('rateLabel').title='自動提供'
  const cash=$('cashLabel')
  cash.querySelector('canvas').hidden=false
  $('cashIcon').hidden=true
  cash.setAttribute('aria-label','所持金の詳細');cash.title='所持金'
  setLabel('equipment','設備');setLabel('training','修行')
  $('trainingIcon').hidden=false;$('researchIcon').hidden=true
  document.querySelector('.normalServe').textContent='一杯つくる'
  farmRestoreUnits()
}
function farmForceExit(){
 farmGoldenUntil=0;const golden=$('goldenNegi');if(golden)golden.hidden=true
 if(!farmMode)return
 farmAnim.stop()
 farmMode=false
 document.body.classList.remove('farmMode','spinach','wheat','ranch')
 farmExitLabels()
}
function farmUnlockModal(key='negi'){
 const def=farmDefs[key],price=def.unlockYen,prev=def.unlockFrom
 const prevOpen=!prev||farmOpen(prev),prevLevel=prev?farmLevel(prev):0
 const levelOk=!prev||(prevOpen&&prevLevel>=8)
 const afford=a.yen>=price&&levelOk
 const short=a.yen<price?price-a.yen:0n
 // 未達理由を分けて示す: 前段未開放 / 前段Lv不足 / 費用不足。
 // 農園Lvは累計収穫の桁数＋設備の節目数 (farmLevel) で上がる。
 let condition=''
 if(prev&&!prevOpen)condition='<p>開放条件 まず'+farmDefs[prev].name+'を開放してください（その後、'+farmDefs[prev].name+' Lv.8 以上）</p>'
 else if(prev&&prevLevel<8)condition='<p>開放条件 '+farmDefs[prev].name+' Lv.8 以上（現在 Lv.'+prevLevel+'、あと '+(8-prevLevel)+' Lv）</p>'
  +'<p><small>農園Lvは累計収穫の桁数＋設備の節目で上がります。収穫を重ね、設備を節目まで買い足しましょう。</small></p>'
 else if(prev)condition='<p>開放条件 '+farmDefs[prev].name+' Lv.8 以上（現在 Lv.'+prevLevel+'）</p>'
 const nav=prev&&!prevOpen?'<button class="small" id="farmUnlockPrev" aria-label="'+farmDefs[prev].name+'の開放画面へ">'+farmDefs[prev].name+'の開放画面へ</button>'
  :prev&&prevLevel<8?'<button class="small" id="farmUnlockPrev" aria-label="'+farmDefs[prev].name+'へ移動して育てる">'+farmDefs[prev].name+'へ移動して育てる</button>':''
 modal('<h2>'+def.emoji+' '+def.name+'</h2>'+def.unlockText
  +condition
  +'<p>開放費用 <b class="gold">¥'+fmt(price)+'</b>（所持金 ¥'+fmt(a.yen)+(short?'、あと ¥'+fmt(short)+' 不足':'')+'）</p>'
  +nav
  +'<button class="buy" id="farmUnlock"'+(afford?'':' disabled')+'>'+def.name+'を開放する'
  +(afford?'':prev&&!prevOpen?'（'+farmDefs[prev].name+'が未開放）'
    :prev&&prevLevel<8?'（'+farmDefs[prev].name+' Lv.'+prevLevel+'→8）'
    :'（あと ¥'+fmt(short)+' 不足）')+'</button>')
 if(nav)$('farmUnlockPrev').onclick=()=>{
  // modal() は showModal() するので、開いたまま次を開かず一度閉じる。
  $('modal').close()
  if(!farmOpen(prev))farmUnlockModal(prev);else farmEnter(prev)
 }
 $('farmUnlock').onclick=()=>{
  if(a.yen<price||farmOpen(key))return
  if(prev&&farmLevel(prev)<8)return
  a.yen-=price
  const f=farmState(key);f.open=1;f.t=Date.now();f.market=100;f.marketAt=Date.now();f.soil=0;f.soilAt=Date.now()
  $('modal').close();save()
  voice(def.unlockVoice[0],def.unlockVoice[1])
  medals.check()
  if(key==='negi'){
   update()
   toast('ネギ農園を開放！ 窓のボタンから移動できます')
  }else{
   toast(def.name+'を開放！')
   farmEnter(key)
  }
 }
}
// The farm header is built once per farm and reused across renders and
// scene switches (same reasoning as the shop list header in game.js):
// only the season/weather/soil line, the return summary and the variety
// book badge change between renders. Ship/contest labels are refreshed
// by farmMarketSync, which farmUpdate runs after every farmRender.
const farmHeaderCache=new Map()
function farmHeader(list){
 const def=farmDefs[farmKey],f=farmState(farmKey)
 farmWeatherSeen=farmKey+':'+Math.floor(Date.now()/600000)
 let top=farmHeaderCache.get(farmKey)
 if(!top){
  top=document.createElement('div')
  top.className='tip tasting farmHead'
  // 農園名+Lvは右上パネルに一本化。ここは季節・天候・バフと還元の要約だけ
  // （農場合計などの詳細はⓘモーダル）。
  top.innerHTML='<div class="farmTitle"><span></span><b class="gold" hidden>黄金 ×3</b><span class="farmContestBuff"></span>'
   +'<button type="button" class="farmInfoBtn" aria-label="'+def.name+'の詳細">ⓘ</button></div>'
   +'<small class="mint"></small>'
   +'<div class="farmBtns"></div>'
  const btns=top.querySelector('.farmBtns')
  const book=document.createElement('button')
  book.type='button';book.className='farmVarBtn'
  book.onclick=()=>farmVarBook(farmKey)
  const ship=document.createElement('button')
  ship.type='button';ship.className='farmShipBtn';ship.onclick=farmShipModal
  const contest=document.createElement('button')
  contest.type='button';contest.className='farmContestBtn';contest.onclick=farmContestModal
  btns.append(book,ship,contest)
  top._refs={title:top.querySelector('.farmTitle span'),golden:top.querySelector('.farmTitle b'),
   mint:top.querySelector('small.mint'),book}
  top.querySelector('.farmInfoBtn').onclick=()=>{
   const d=farmDefs[farmKey],st=farmState(farmKey),link=farmLinkLevel()
   const multi=farmKeys.filter(k=>farmOpen(k)).length>1
   const q=farmShipQuote(farmKey)
   modal('<h2>'+d.emoji+' '+d.name+' Lv.'+farmLevel()+'</h2>'
    +'<p>累計収穫 '+fmt(st.total)+' '+d.unit+' · 節目 '+farmMilestones()+'（全生産 +'+farmMilestones()+'%）</p>'
    +'<p>本編への還元：この農園 味 +'+farmTasteOf(farmKey)+'% · 提供 +'+farmAutoOf(farmKey)+'%'
    +(multi?'<br>農場合計 味 +'+farmTastePercent()+'% · 提供 +'+farmAutoBonus()+'%'
      +(link>0?'<br>連携Lv.'+link+'（生産 +'+(2*link)+'%・味/提供 +'+link+'%込み）':''):'')+'</p>'
    +'<p>🌱'+farmSoilName(farmKey)+' '+farmSoil()+'/100（生産 ×'+(farmSoilMult()/100).toFixed(2)+'、2分ごとに+1、満タンで×1.50、品評会は審査員1人あたり約+'+Math.round(farmSoil()/10)+'点）</p>'
    +'<p>相場 '+q.market+'% · 出荷見込み ¥'+fmt(q.yen)+'</p>')
  }
  farmHeaderCache.set(farmKey,top)
 }
 const refs=top._refs
 setText(refs.title,seasonNames[farmSeason()]+' ×'+(farmSeasonMult()/100)+' · '+farmWeatherText()+' · 🌱'+farmSoilShort(farmKey)+' '+farmSoil())
 refs.golden.hidden=farmBuff()<=1
 setText(refs.mint,'還元 味+'+farmTasteOf(farmKey)+'% · 提供+'+farmAutoOf(farmKey)+'%')
 const unread=(f.varsUnread||0)+Object.keys(f.varsNew||{}).length,found=farmVarFound(farmKey),varTotal=farmVarList(farmKey).length
 setHTML(refs.book,'📖 '+found+'/'+varTotal+(unread?'<span class="farmVarBadge">'+(unread>99?'99+':unread)+'</span>':''))
 setAttr(refs.book,'aria-label',def.crop+'品種図鑑を開く　発見 '+found+'/'+varTotal+(unread?'　新着 '+unread+' 件':''))
 if(list.firstChild!==top){
  if(list.firstChild)list.firstChild.replaceWith(top);else list.append(top)
 }
}
// Stable farm row handlers, same pattern as the shop list: parameters
// live in expandos refreshed by farmRender.
function farmRowInfoClick(){
 const d=this._farmInfo
 if(!d)return
 modal('<h2>'+(d.locked?'？？？':d.name)+' '+(d.locked?'':d.badge)+'</h2><p>'+d.desc+'</p><p>'+d.summary+'</p>'
  +(!d.locked&&!d.capped?'<small>'+fmt(d.c,13)+' '+d.unit+'</small>':''))
}
function farmBuyClick(){
 const d=this._farmBuy
 if(!d||!this.isConnected||this.disabled)return
 const {i,row,count,name}=d
 const def=farmDefs[farmKey],f=farmState(farmKey)
 farmCollect(farmKey,Date.now())
 let buyQty=d.qty,buyCost=d.c
 if(!farmTab&&bulk===MAX){
  const q=farmMaxQty(i);if(!q.qty)return
  buyQty=q.qty;buyCost=q.sum
 }
 if(f[def.stock]<buyCost)return
 f[def.stock]-=buyCost;beep(660)
 const beforeLevel=farmLevel()
 if(farmTab)f.research[i]++
 else{
  const first=!f.gear[i]
  f.gear[i]+=buyQty
  if(first&&row[5])voice(row[5],i%5)
  if(ranks(count)<ranks(count+buyQty))toast(name+' 増強！ 全生産 +1%')
 }
 if(farmLevel()>beforeLevel)toast(def.name+' Lv.'+farmLevel()+'！ 味 +'+farmTastePercent()+'% · 提供 +'+farmAutoBonus()+'%')
 farmRender();save()
}
function farmRender(){
 const def=farmDefs[farmKey],f=farmState(farmKey),stock=f[def.stock]
 const list=$('list'),y=list.scrollTop
 const view='farm'+farmKey+farmTab
 list.dataset.page=view
 farmRefreshAt=null
 let pos=1
 farmHeader(list)
 const rows=farmTab?def.research:def.gear
 rows.forEach((row,i)=>{
  const count=farmTab?f.research[i]:f.gear[i]
  const locked=!farmTab&&i>=3&&!f.gear[i-1]
  const capped=farmTab&&count>=row[4]
  const rank=!farmTab?milestones.find(m=>m>count):null
  const want=bulk===MAX?0:bulk===-1?10:bulk
  let qty=0,c=0n
  if(!locked&&!capped){
   if(farmTab){qty=1;c=farmResearchCost(i)}
   else if(bulk===MAX){
    const q=farmMaxQty(i);qty=q.qty||1;c=q.qty?q.sum:q.next
    if(farmRefreshAt===null||q.sum+q.next<farmRefreshAt)farmRefreshAt=q.sum+q.next
   }else{qty=want;c=farmQtyCost(i,qty)}
  }
  let el=list.children[pos]
  if(!el||el.tagName!=='ARTICLE'){
   el=makeRow()
   if(list.children[pos])list.children[pos].replaceWith(el);else list.append(el)
  }
  pos++
  const [canvas,details,b]=el.children
  const name=row[0],badge=(farmTab?'Lv.':'×')+fmt(count)+(farmTab?'/'+row[4]:'')
  const desc=locked?def.gear[i-1][0]+'で解放':farmTab?row[5]:row[4]
  const summary=locked?'解放条件':capped?'上限到達':farmTab?row[6]
   :'自動 +'+farmFmtRate(BigInt(row[3])*pow(3,ranks(count))/pow(2,ranks(count)))+' '+def.unit+'/秒'+(rank?' · 保有'+rank+'で生産 ×1.5':'')
  details.onclick=farmRowInfoClick
  const sig=['f',farmKey,farmTab,i,name,badge,desc,summary,locked,capped,count,qty].join('\x1f')
  if(el._rowSig===sig&&el._rowCost===c)return
  el._rowSig=sig;el._rowCost=c
  setText(details.firstChild,locked?'？？？':name)
  setHTML(details.children[1],locked?'解放条件':'<i>'+badge+'</i>')
  setText(details.lastChild,summary)
  setAttr(details,'aria-label',name+'の詳細 '+badge+' '+desc+' '+summary)
  details._farmInfo={name,badge,desc,summary,locked,capped,c,unit:def.unit}
  setIcon(canvas,locked?'lock':row[1])
  el.classList.toggle('locked',locked)
  b.disabled=true;b._buy=null;b._farmBuy=null;b._cost=undefined
  b.classList.remove('compactPrice','stackedPrice')
  if(b.title)b.title=''
  if(locked){setHTML(b,'未解放');b.removeAttribute('aria-label')}
  else if(capped){setHTML(b,'極めた');b.removeAttribute('aria-label')}
  else{
   const amount=fmt(c,13),quantity=qty>1?'×'+qty+' ':''
   setHTML(b,quantity+amount+' '+def.unit)
   b.classList.toggle('compactPrice',quantity.length+amount.length>=10)
   b.title=amount+def.unit
   b._cost=c
   b.disabled=stock<c
   setAttr(b,'aria-label',name+'を'+qty+'回購入 '+b.title)
   b._farmBuy={i,row,count,qty,c,name}
   b.onclick=farmBuyClick
  }
 })
 // 余った行はプールへ（本店の長いリストへ戻るとき再利用する）
 trimRows(list,pos)
 list.scrollTop=y
 farmUpdate(true);farmSyncButton()
}
let lastFarmMarketSync=0
function farmUpdate(force=false){
 const def=farmDefs[farmKey],f=farmState(farmKey),stock=f[def.stock]
 setText($('total'),fmt(f.total))
 setText($('total').nextElementSibling,def.unit)
 setText($('rate'),farmFmtRate(farmRateMilli()))
 setText($('rate').nextElementSibling,def.unit+'/秒')
 setText($('money'),fmt(stock))
 setText($('money').nextElementSibling,def.unit)
 const lv=$('cashLevel')
 if(lv&&lv.firstElementChild.textContent!=='Lv.'+farmLevel()){
  lv.firstElementChild.textContent='Lv.'+farmLevel()
  lv.setAttribute('aria-label',def.name+' レベル'+farmLevel())
 }
 if($('power'))setText($('power'),'+'+farmFmtRate(farmTapMilli())+' '+def.unit)
 for(const b of $('list').querySelectorAll('button.purchase')){
  if(b._cost===undefined)continue
  const off=stock<b._cost
  if(b.disabled!==off)b.disabled=off
 }
 // farmMarketSync prices a shipment (a full baseRate + price) just to
 // label the ship button; the market itself moves once a minute and the
 // contest/buff labels count in seconds, so twice a second is plenty.
 // Renders force it so entering a farm or buying shows fresh labels.
 const nowMs=Date.now()
 if(force||nowMs-lastFarmMarketSync>=450){lastFarmMarketSync=nowMs;farmMarketSync()}
 if(typeof infoNote!=='undefined')infoNote.update()
 if(bulk===MAX&&farmRefreshAt!==null&&stock>=farmRefreshAt)farmRender()
}
function farmRestoreUnits(){
 $('total').nextElementSibling.textContent='杯'
 $('rate').nextElementSibling.textContent='杯/秒'
 $('money').nextElementSibling.textContent='円'
}
function farmHarvest(e){
 const def=farmDefs[farmKey],f=farmState(farmKey)
 beep(520+Math.random()*60)
 // The 150ms tick already collects auto production for every farm;
 // collecting again on every harvest tap recomputed the farm rate for a
 // few milliseconds of credit. Only collect here when the tick is
 // overdue. Likewise the tap itself does no save() and no full
 // farmUpdate(): the headline numbers update immediately below, and
 // purchase/ship button states, the market label and the save are left
 // to the tick / periodic save / pagehide, exactly like the shop tap
 // path since the defend-tap fix. A new variety still renders+saves
 // inside farmVarRoll.
 const now=Date.now()
 if(now-f.t>=150)farmCollect(farmKey,now)
 const gain=farmGrant(farmKey,farmTapMilli())
 const serve=$('serve'),r=serve.getBoundingClientRect()
 const px=e&&e.clientX?(e.clientX-r.left)/r.width:.45
 const py=e&&e.clientY?(e.clientY-r.top)/r.height:.5
 farmAnim.tap(px)
 addPop('+'+fmt(gain)+' '+def.unit,
  Math.max(4,Math.min(82,px*100-6))+'%',Math.max(8,Math.min(76,py*100-6))+'%')
 setText($('total'),fmt(f.total))
 setText($('money'),fmt(f[def.stock]))
 if(Math.random()<farmVarChance(farmKey))farmVarRoll(farmKey)
}
function farmGoldenClick(){
 const now=Date.now(),key=farmKey,def=farmDefs[key],f=farmState(key)
 if(now>farmGoldenUntil||!f?.open)return
 farmGoldenUntil=0;$('goldenNegi').hidden=true
 farmCollect(key,now);f.golden++
 if(Math.random()<0.5){
  const gain=farmGrant(key,farmRateMilli(key)*900n+farmTapMilli(key)*50n)
  toast(def.goldenName+'！ '+fmt(gain)+' '+def.unit+'を一気に収穫')
  voice(def.goldenVoices[0][0],def.goldenVoices[0][1])
 }else{
  farmBuffUntil[key]=now+60000
  toast('黄金の恵み！ 60秒間、農園の生産 ×3')
  voice(def.goldenVoices[1][0],def.goldenVoices[1][1])
 }
 beep(880);medals.check();if(farmMode)farmRender();else update();save()
}
function farmTick(now){
 if(fin)return
 for(const key of farmKeys)if(farmOpen(key)){
  farmCollect(key,now)
  if(farmMarketTick(key,now))farmMarketVoice(key,now)
 }
 if(!farmKeys.some(key=>farmOpen(key)))return
 // 品種の自動発見は開放済みの全農園分、画面を開いている間だけ
 // （本店にいても判定する。従来のネギと同じ）。1分あたりの期待値は
 // 農園ごとにタップ1回分（farmVarChance）と同程度になるよう経過時間で
 // 割る。間隔が空いても一気に判定しないよう dt は1秒で頭打ちにする。
 const varDt=farmVarAt?Math.min(now-farmVarAt,1000):0
 farmVarAt=now
 if(varDt>0&&!document.hidden&&!$('modal')?.open)
  for(const key of farmKeys)
   if(farmOpen(key)&&Math.random()<1-Math.pow(1-farmVarChance(key),varDt/60000))farmVarRoll(key,now)
 const season=farmSeason()
 if(season!==farmSeasonSeen){
  const first=farmSeasonSeen<0
  farmSeasonSeen=season
  if(!first&&farmMode){toast(seasonNames[season]+'になりました（生産 ×'+(farmSeasonMult()/100)+'）');farmRender()}
 }
 // 天候の切り替わりは告知しない（10分ごとで煩いため）。農園画面を
 // 開いている間だけヘッダーの表示を追従させ、虹（レア）のときだけ
 // バケットごとに1回、toastと常連の一言を出す。重複防止はメモリ内
 // 変数のみで、セーブには持たない。
 if(farmMode&&farmOpen(farmKey)&&!document.hidden){
  const bucket=Math.floor(now/600000)
  if(farmKey+':'+bucket!==farmWeatherSeen){farmWeatherSeen=farmKey+':'+bucket;farmRender()}
  if(farmWeatherIndex(farmKey,now)===5&&farmRainbowSeen[farmKey]!==bucket){
   farmRainbowSeen[farmKey]=bucket
   toast('🌈 虹が出ています！ '+farmDefs[farmKey].name+'の生産 '+farmMultText(farmWeatherMult(farmKey,now)))
   voice('虹だ。空が味方してる。……今日の丼は、格が違うぞ。',4)
  }
 }
 // 黄金は画面を開いている間だけ、今いる農園（本店では最後にいた農園）
 // に対して現れる。出現タイマーと恵みバフは農園ごとに独立。
 const key=farmKey
 if(farmOpen(key)&&!document.hidden&&!farmGoldenUntil&&now>=farmGoldenAt[key]){
  if(farmGoldenAt[key]){
   farmGoldenUntil=now+12000
   const g=$('goldenNegi'),def=farmDefs[key]
   g.hidden=false
   g.textContent=def.goldenEmoji
   g.setAttribute('aria-label',def.goldenName+'を収穫')
   g.style.left=8+Math.random()*76+'%'
   g.style.top=18+Math.random()*46+'%'
  }
  const base=240000/(1+0.25*farmState(key).research[6])
  farmGoldenAt[key]=now+base*(0.6+Math.random()*0.8)
 }
 if(farmGoldenUntil&&now>farmGoldenUntil){farmGoldenUntil=0;$('goldenNegi').hidden=true}
 // No farmUpdate() here: tick() calls update() immediately after farmTick,
 // and update() is farmUpdate() in farm mode. Doing both doubled the
 // per-tick farm display work.
}

// ---- 品種図鑑（変異種コレクション、牧場は血統） ----
// 発見は画面を開いている間だけ。タップ収穫で基礎2％、品種改良研究
// （research[2]）1段ごとに+0.2％（最大Lv.20で6％）。自動収穫は
// farmTick 側で1分あたり同程度の期待値になるよう判定する。
// 未発見を強く優先するので、コンプリートが現実的に進む。
const farmVarChance=(key=farmKey)=>0.02+0.002*(farmState(key)?.research?.[2]||0)
const farmVarEffectText=v=>'農園全生産 +'+v[5]+'%'+(v[6]?'・味 +'+v[6]+'%':'')+(v[7]?'・提供 +'+v[7]+'%':'')
function farmVarEligible(v,now,key=farmKey){
 if(v[8]==='night')return new Date(now).getHours()<5
 if(v[8]==='golden')return farmBuff(key)>1
 if(v[8]==='winter')return Math.floor(now/120000)%4===3
 if(v[8]==='summer')return Math.floor(now/120000)%4===1
 return true
}
function farmVarRoll(key=farmKey,now=Date.now()){
 if(!farmOpen(key)||fin||document.hidden)return false
 const def=farmDefs[key],f=farmState(key),list=farmVarList(key)
 f.vars??=list.map(()=>0)
 const pool=[];let total=0
 list.forEach((v,i)=>{
  if(!farmVarEligible(v,now,key))return
  let w=[0,100,60,35,18,8][v[1]]
  if(!f.vars[i]){
   w*=12
   // 条件付きは狙える時間が限られるので、未発見の間はさらに寄せる。
   if(v[8]==='golden')w*=6
   if(v[8]==='night'||v[8]==='winter'||v[8]==='summer')w*=2
  }
  pool.push([i,w]);total+=w
 })
 if(!total)return false
 let pick=Math.random()*total,i=pool[pool.length-1][0]
 for(const [j,w] of pool){if((pick-=w)<0){i=j;break}}
 const v=list[i],isNew=!f.vars[i]
 const bonus=farmGrant(key,farmTapMilli(key)*BigInt(v[1]*5))
 f.vars[i]++
 if(isNew){
  if(!f.varsNew||typeof f.varsNew!=='object')f.varsNew={}
  f.varsNew[i]=1
  toast('新品種発見！「'+v[0]+'」'+'★'.repeat(v[1])+'　'+farmVarEffectText(v)
   +(farmVarComplete(key)?'　図鑑コンプリート！'+def.name+'生産 ×1.5':''))
  voice(v[3],v[4])
  beep(990)
  medals.check()
  if(farmMode)farmRender()
  save()
 }else{
  toast('「'+v[0]+'」をまた見つけた！ '+def.crop+' +'+fmt(bonus)+' '+def.unit+'（'+f.vars[i]+'回目）')
 }
 return true
}
// 品種ごとのピクセル絵。art.js のアイコンと同じ16×16の矩形描画で、
// 形と色だけ品種ごとに変える。未発見はCSSでシルエットにする。
function farmVarIcon(c,i,key='negi'){
 if(key!=='negi')return farmVarIconOther(c,i,key)
 const [shape,leaf,light,stalk,accent]=farmVarArt[i]
 c.width=c.height=16
 const x=c.getContext('2d')
 const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)}
 if(shape!=='concept'){r(1,14,14,2,'#5d3a1e');r(3,14,4,1,'#7a4c26');r(10,15,4,1,'#7a4c26')}
 const drawLeaf=(topX,topY,botX,botY,w,bend=0,hollow=false)=>{
  for(let y=topY;y<=botY;y++){
   const t=(y-topY)/Math.max(1,botY-topY)
   const px=Math.round(topX+(botX-topX)*t+bend*Math.sin(t*Math.PI))
   if(hollow){r(px,y,1,1,light);r(px+w-1,y,1,1,leaf)}
   else{r(px,y,w,1,leaf);r(px,y,1,1,light)}
  }
 }
 const sparkle=(sx,sy,col)=>{r(sx,sy,1,1,col);r(sx-1,sy+1,3,1,col);r(sx,sy+2,1,1,col)}
 switch(shape){
  case 'thick':
   drawLeaf(1,3,5,8,3);drawLeaf(6,1,6,8,3);drawLeaf(11,3,8,8,3)
   r(6,8,4,6,stalk);r(6,8,1,6,light);break
  case 'thin':
   drawLeaf(2,2,6,9,1);drawLeaf(5,1,7,9,1);drawLeaf(9,1,8,9,1);drawLeaf(12,2,9,9,1)
   r(7,9,2,5,stalk);break
  case 'bent':
   drawLeaf(6,1,6,9,2,3);drawLeaf(9,2,7,9,2,3);drawLeaf(3,3,5,9,2,2)
   r(6,9,3,5,stalk);r(6,9,1,5,light);break
  case 'vivid':
   drawLeaf(1,4,5,9,2);drawLeaf(4,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(10,2,8,9,2);drawLeaf(13,4,9,9,2)
   r(6,9,3,5,stalk);sparkle(2,6,accent);sparkle(13,7,accent);break
  case 'longroot':
   drawLeaf(3,4,6,8,2);drawLeaf(7,3,7,8,2);drawLeaf(11,4,8,8,2)
   r(6,8,3,7,stalk);r(6,8,1,7,'#eef3d8');r(5,13,1,2,stalk);r(9,13,1,2,stalk);r(7,15,1,1,stalk);break
  case 'police':
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,4,5,stalk);r(6,10,4,2,accent);r(7,10,2,2,'#ffce52');break
  case 'night':
   drawLeaf(2,3,6,9,2);drawLeaf(7,2,7,9,2);drawLeaf(10,4,8,9,2)
   r(6,9,3,5,stalk)
   r(13,1,2,1,accent);r(12,2,1,3,accent);r(13,5,2,1,accent);r(3,1,1,1,accent);r(5,5,1,1,accent);break
  case 'golden':
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,3,5,stalk);sparkle(2,5,accent);sparkle(13,4,accent);sparkle(12,10,accent);break
  case 'cosmic':
   drawLeaf(2,3,6,9,2);drawLeaf(7,2,7,9,2);drawLeaf(11,3,8,9,2)
   r(6,9,3,5,stalk)
   r(2,1,1,1,accent);r(13,2,1,1,'#6dfaec');r(4,6,1,1,'#6dfaec');r(12,8,1,1,accent);r(8,5,1,1,accent);break
  case 'concept':
   drawLeaf(2,2,5,9,3,0,true);drawLeaf(6,1,6,9,3,0,true);drawLeaf(10,2,8,9,3,0,true)
   r(6,9,1,5,light);r(8,9,1,5,leaf);r(6,13,3,1,leaf)
   r(5,0,6,1,accent);r(3,2,1,1,accent);r(12,2,1,1,accent);r(3,6,1,1,accent);r(12,6,1,1,accent);break
  case 'last':
   r(5,0,6,1,accent);r(4,1,1,1,accent);r(11,1,1,1,accent)
   drawLeaf(7,3,7,9,2);drawLeaf(4,6,6,9,1);drawLeaf(11,6,9,9,1)
   r(7,9,2,5,stalk);r(7,9,1,5,'#eef3d8');break
  default:
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,3,5,stalk);r(6,9,1,5,light)
 }
}
// ほうれん草・小麦・牧場の品種絵。形（太い/細い/曲がり/公認/深夜/
// 黄金/宇宙/概念/最後など）の意味はネギと揃え、作物・豚の姿で描く。
function farmVarIconOther(c,i,key){
 const [shape,main,light,sub,accent]=farmVarArtByKey[key][i]
 c.width=c.height=16
 const x=c.getContext('2d')
 const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)}
 const sparkle=(sx,sy,col)=>{r(sx,sy,1,1,col);r(sx-1,sy+1,3,1,col);r(sx,sy+2,1,1,col)}
 if(shape!=='concept'){
  if(key==='ranch'){r(0,13,16,3,'#3f8f3a');r(2,13,4,1,'#57a047');r(10,14,4,1,'#57a047')}
  else{r(1,14,14,2,'#5d3a1e');r(3,14,4,1,'#7a4c26');r(10,15,4,1,'#7a4c26')}
 }
 const wide=shape==='thick'?1:shape==='thin'?-1:0,bend=shape==='bent'?2:0
 if(key==='spinach'){
  // ロゼット状の葉身（中央・左右）と淡緑の茎。葉脈は明部で引く。
  const leaf=(cx,top,w,tilt)=>{
   for(let y=top;y<=11;y++){
    const t=(y-top)/(11-top),half=Math.max(0,Math.round(w*Math.sin(Math.PI*Math.min(1,.15+t*.85))))
    const px=Math.round(cx+tilt*t+bend*t)
    r(px-half,y,half*2+1,1,main);r(px,y,1,1,light)
   }
  }
  leaf(3-wide,5,2+wide,-1);leaf(12+wide,5,2+wide,1);leaf(8,2,2+wide,0)
  r(7,11,2,3,sub);r(5,12,1,2,sub);r(10,12,1,2,sub)
 }else if(key==='wheat'){
  // 金色の穂（粒の塊）と茎、芒は明るい粒で表す。
  for(const d of[-1,0,1]){
   const sx=8+d*(4+wide),ex=sx+(d===0?bend:0)
   r(sx,8,1,6,sub)
   ;[1,3,3,3,3,3,1].forEach((w,g)=>{
    r(ex-Math.floor(w/2),1+g,w,1,main)
    if(w===3)r(ex-1,1+g,1,1,light)
   })
   r(ex-2,0,1,1,light);r(ex,0,1,1,light);r(ex+2,0,1,1,light)
  }
 }else{
  // 豚の横顔。太い血統は体が大きく、細身は小さく、曲がりは頭が下がる。
  const bw=9+wide*2,bh=6+(shape==='thick'?1:shape==='thin'?-1:0)
  const hx=bw-1,hy=5+(shape==='bent'?1:0)
  r(0,7,1,2,sub);r(0,7,2,1,sub) // 巻き尻尾
  r(1,12-bh,bw,bh,main);r(2,12-bh,bw-3,1,light) // 体
  r(hx,hy,6,6,main);r(hx,hy-2,2,2,sub) // 頭と耳
  r(hx+4,hy+2,2,3,sub);r(hx+5,hy+3,1,1,main) // 鼻
  r(hx+2,hy+2,1,1,'#24172a') // 目
  r(3,12,2,2,sub);r(bw-2,12,2,2,sub) // 脚
 }
 // 形ごとの飾り（意味はネギ品種と共通）。
 if(shape==='vivid'||shape==='golden'){
  sparkle(2,4,accent);sparkle(13,3,accent)
  if(shape==='golden')sparkle(12,10,accent)
 }
 if(shape==='night'){
  r(13,1,2,1,accent);r(12,2,1,3,accent);r(13,5,2,1,accent)
  r(3,1,1,1,accent);r(5,5,1,1,accent)
 }
 if(shape==='cosmic'){
  r(2,1,1,1,accent);r(13,2,1,1,'#6dfaec');r(4,6,1,1,'#6dfaec')
  r(12,8,1,1,accent);r(8,5,1,1,accent)
 }
 if(shape==='concept'){
  r(5,0,6,1,accent);r(3,2,1,1,accent);r(12,2,1,1,accent)
  r(3,6,1,1,accent);r(12,6,1,1,accent)
 }
 if(shape==='last'){r(5,0,6,1,accent);r(4,1,1,1,accent);r(11,1,1,1,accent)}
 if(shape==='police'){
  if(key==='ranch'){r(7,9,2,3,accent);r(7,10,2,1,'#ffce52')} // 公認の首輪
  else{r(5,11,6,2,accent);r(7,11,2,2,'#ffce52')} // 公認の青い帯
 }
 if(shape==='season'){
  if(key==='wheat'){r(12,0,3,3,'#ffce52');r(11,1,1,1,'#ffce52');r(15,1,1,1,'#ffce52')} // 初夏の太陽
  else{r(2,2,1,1,'#ffffff');r(6,1,1,1,'#ffffff');r(11,3,1,1,'#ffffff');r(4,6,1,1,'#ffffff');r(13,7,1,1,'#ffffff')} // 霜・雪
 }
}

function farmVarBook(key=farmKey){
 const def=farmDefs[key],f=farmState(key),list=farmVarList(key)
 // Capture the NEW flags for this viewing, then clear them (and the
 // legacy total) so the header badge drops once the book has been seen.
 const fresh=f.varsNew||{}
 f.varsNew={};f.varsUnread=0
 const found=farmVarFound(key),complete=farmVarComplete(key)
 const cards=list.map((v,i)=>{
  const n=f.vars?.[i]||0,stars='★'.repeat(v[1])+'☆'.repeat(5-v[1])
  return n
   ?'<div class="varCard">'+(fresh[i]?'<span class="varNewBadge">NEW</span>':'')+'<canvas></canvas><b>'+v[0]+'</b><span class="varStars">'+stars+'</span>'
    +'<span class="varEffect">'+farmVarEffectText(v)+'</span><small>'+v[2]+'</small>'
    +'<span class="varCount">発見 '+n+' 回</span></div>'
   :'<div class="varCard unknown"><canvas></canvas><b>？？？</b><span class="varStars">'+stars+'</span>'
    +'<small>'+v[9]+'</small><span class="varCount">未発見</span></div>'
 }).join('')
 modal('<div class="bookTop"><h2>'+def.crop+'品種図鑑</h2><small>'+(key==='ranch'?'収穫中に見つかる血統のコレクション。品種改良研究で見つけやすくなります':'収穫中に見つかる変異種のコレクション。品種改良研究で見つけやすくなります')+'</small>'
  +'<div class="bookBar"><div style="width:'+Math.round(found/list.length*100)+'%"></div></div>'
  +'<small class="bookStats">発見 '+found+' / '+list.length+'　農園全生産 +'+farmVarProd(key)+'%・味 +'+farmVarSum(key,6)+'%・提供 +'+farmVarSum(key,7)+'%</small>'
  +'<small class="mint">'+(complete?'★ コンプリート済み　'+def.name+'生産 ×1.5':'全品種コンプリートで'+def.name+'生産 ×1.5')+'</small></div>'
  +'<div class="varGrid">'+cards+'</div>')
 document.querySelectorAll('.varCard canvas').forEach((c,i)=>farmVarIcon(c,i,key))
 if(farmMode)farmRender()
 save()
}

// ---- 収穫アニメーション ----
// 本店の厨房 (kitchen.js) と同じ低解像度ピクセル描画。農園モード中だけ
// #serve 下部の帯に、畝の間を歩いて作物を抜きカゴに入れる農家を描く。
// 作物の絵 (tuft / floatCrop) だけ現在の農園で分岐し、農家・ドローン・
// カゴは流用する。
const farmAnim=(()=>{
 let cv,ctx,W=0,H=44,raf=0,prev=0,clock=0
 let fcv,fctx,FW=0,FH=0,spawnAt=0
 const parts=[],floaters=[]
 const shirts=['#3a6ea5','#c4553b','#4a8f5d']
 const farmers=[0,1,2].map(i=>({x:20+i*34,dir:i%2?-1:1,state:'walk',t:Math.random(),target:30+i*30,shirt:shirts[i]}))
 const ink='#24172a',skin='#ffb47b',straw='#f2d06b',soil='#5d3a1e',soil2='#7a4c26',leaf='#3fae4a',leaf2='#63db4a',stalk='#f4f7e8'
 const sLeaf='#1e7a34',sLeaf2='#3fae4a',sStalk='#cfe8a8'
 const wStalk='#d9a441',wEar='#f2c14e',wEar2='#ffe08a'
 const pig='#f2a7bb',pig2='#e87f9c',pigSnout='#f7c3d0',pigHi='#f9c9d6'
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function rod(x,y,X,Y,d,c){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))))
  for(let j=0;j<=steps;j++)rect(x+(X-x)*j/steps-d/2,y+(Y-y)*j/steps-d/2,d,d,c)
 }
 // speed() prices the whole farm rate; it was recomputed for every farmer
 // step and every floating crop in a frame. Cache it per frame instead:
 // run() refreshes frameSpeed once, step/drawFloat read it.
 let frameSpeed=.7
 const speed=()=>{
  const r=farmRateMilli()
  const digits=r>0n?r.toString().length:0
  return .7+Math.min(1.8,digits*.18)+(farmBuff()>1?.6:0)
 }
 const gear=()=>farmState(farmKey)?.gear||[]
 const count=()=>1+(gear()[1]>0?1:0)+(gear()[5]>0?1:0)
 function tuft(x,y,s=1){
  if(farmKey==='spinach')return spinachTuft(x,y,s)
  if(farmKey==='wheat')return wheatTuft(x,y,s)
  if(farmKey==='ranch')return pigTuft(x,y,s)
  for(let i=-1;i<=1;i++){
   rect(x+i*2,y-6*s,1,6*s,leaf)
   rect(x+i*2+(i>0?1:i<0?-1:0),y-8*s,1,3*s,leaf2)
  }
  rect(x-1,y-2,3,2,stalk)
 }
 // ほうれん草は濃緑の葉がロゼット状に広がる。茎は淡緑。
 function spinachTuft(x,y,s=1){
  rect(x-1,y-3*s,2,3*s,sStalk)
  for(const d of[-1,1]){
   rect(x+d*3-1,y-5*s,3,2,sLeaf)
   rect(x+d*2-1,y-7*s,2,3,sLeaf2)
  }
  rect(x-1,y-9*s,3,6*s,sLeaf)
  rect(x,y-9*s,1,4*s,'#57cc5e')
 }
 // 小麦は金色の茎に穂粒が互い違いに付く。芒（のぎ）は明るい粒で表す。
 function wheatTuft(x,y,s=1){
  for(const d of[-1,0,1]){
   rect(x+d*2,y-7*s,1,7*s,wStalk)
   rect(x+d*2-1,y-11*s,3,5*s,wEar)
   rect(x+d*2,y-12*s,1,2*s,wEar2)
   rect(x+d*2-1,y-10*s,1,1,wEar2);rect(x+d*2+1,y-8*s,1,1,wEar2)
  }
 }
 // 牧場はピンクの丸い体・耳・鼻の豚。カゴ・タップ・持ち運びも
 // tuft 経由で自動的に豚になる。
 function pigTuft(x,y,s=1){
  rect(x-7*s,y-9*s,1,2*s,pig2);rect(x-7*s,y-8*s,2*s,1,pig2) // 巻き尻尾
  rect(x-5*s,y-7*s,9*s,5*s,pig) // 体
  rect(x-4*s,y-7*s,6*s,1,pigHi)
  rect(x+2*s,y-8*s,5*s,5*s,pig) // 頭
  rect(x+2*s,y-10*s,2*s,2*s,pig2) // 耳
  rect(x+6*s,y-6*s,2*s,3*s,pigSnout) // 鼻
  rect(x+7*s,y-5*s,1,1,pig2)
  rect(x+4*s,y-7*s,1,1,ink) // 目
  rect(x-4*s,y-2*s,2*s,2*s,pig2);rect(x+2*s,y-2*s,2*s,2*s,pig2) // 脚
 }
 function basket(x,y,fill){
  rect(x-7,y-6,15,2,ink);rect(x-6,y-5,13,5,'#b07a3f');rect(x-5,y,11,2,'#8a5a2b')
  for(let i=0;i<fill;i++)tuft(x-4+i*3,y-6,.7)
 }
 function farmer(f){
  const ground=H-6,bend=f.state==='bend'||f.state==='pull'
  const bob=f.state==='walk'?Math.abs(Math.sin(clock*9+f.x))*-1:0
  const x=f.x,y=ground+bob,lean=bend?f.dir*3:0
  // 脚と長靴
  const step=f.state==='walk'?Math.sin(clock*9+f.x)*3:1
  rod(x,y-8,x-2+step,ground,3,'#33415e');rod(x,y-8,x+2-step,ground,3,'#33415e')
  rect(x-4+step,ground-1,4,2,ink);rect(x+step,ground-1,4,2,ink)
  // 胴（作業着）と腕
  rod(x,y-8,x+lean,y-16,6,f.shirt)
  if(bend){
   rod(x+lean,y-15,x+f.dir*7,ground-3,3,f.shirt)
   rect(x+f.dir*7-1,ground-4,3,3,skin)
   if(f.state==='pull')tuft(x+f.dir*8,ground-4-Math.sin(Math.min(1,f.t*3)*Math.PI)*4,1)
  }else{
   rod(x,y-15,x-f.dir*4,y-9+step*.4,3,f.shirt)
   rod(x,y-15,x+f.dir*4,y-9-step*.4,3,f.shirt)
   if(f.state==='carry')tuft(x+f.dir*5,y-10,1)
  }
  // 頭と麦わら帽子
  rect(x+lean-3,y-22,7,6,skin)
  rect(x+lean+(f.dir>0?2:-3),y-19,2,2,ink)
  rect(x+lean-6,y-23,13,2,straw);rect(x+lean-3,y-26,7,3,straw);rect(x+lean-3,y-24,7,1,'#c4553b')
 }
 function drone(){
  const x=W*.3+Math.sin(clock*.7)*W*.18,y=8+Math.sin(clock*2.4)*2
  rect(x-5,y-2,11,4,'#56627a');rect(x-2,y-4,5,2,'#adbec9');rect(x-1,y+2,3,2,'#6dfaec')
  for(const d of[-1,1]){rod(x+d*4,y-2,x+d*9,y-4,2,ink);rect(x+d*9-3,y-5,7,1,'#d9e6ee')}
  for(let i=0;i<4;i++)rect(x-6+i*4,y+5+(clock*22+i*3)%9,1,2,'#7cc7e8')
 }
 function draw(){
  if(!ctx||!W)return
  ctx.clearRect(0,0,W,H)
  // 畝と土（牧場は草原）
  const ground=farmKey==='ranch'?'#3f8f3a':soil,ground2=farmKey==='ranch'?'#57a047':soil2
  rect(0,H-12,W,12,ground)
  for(let x=0;x<W;x+=16){rect(x,H-12,10,3,ground2);rect(x+3,H-6,8,2,ground2)}
  for(let x=8;x<W-14;x+=13)tuft(x,H-9,1)
  basket(W-13,H-4,Math.min(4,1+Math.floor(clock/6)%4))
  if(gear()[3]>0)drone()
  if(gear()[7]>0)for(let i=0;i<6;i++)rect((i*37+clock*9)%W,4+(i*13)%16,2,2,'#fff3b0')
  for(let i=0;i<count();i++)farmer(farmers[i])
  for(const p of parts){
   if(p.kind==='negi')tuft(p.x,p.y,1)
   else rect(p.x,p.y,2,2,p.c)
  }
 }
 function step(f,dt){
  f.t+=dt*frameSpeed
  if(f.state==='walk'){
   const d=f.target-f.x
   f.dir=d>=0?1:-1
   f.x+=f.dir*dt*16*frameSpeed
   if(Math.abs(d)<2){f.state='bend';f.t=0}
  }else if(f.state==='bend'&&f.t>.55){f.state='pull';f.t=0}
  else if(f.state==='pull'&&f.t>.45){
   f.state='carry';f.t=0;f.target=W-22
   for(let i=0;i<5;i++)parts.push({kind:'dirt',x:f.x+f.dir*8,y:H-8,vx:(Math.random()-.5)*22,vy:-14-Math.random()*16,c:i%2?soil2:'#a9743f',life:.6})
  }else if(f.state==='carry'){
   const d=f.target-f.x
   f.dir=d>=0?1:-1
   f.x+=f.dir*dt*20*frameSpeed
   if(Math.abs(d)<2){
    parts.push({kind:'negi',x:W-13,y:H-14,vx:0,vy:-16,life:.55})
    f.state='walk';f.t=0;f.target=12+Math.random()*(W-44)
   }
  }
  f.x=Math.max(8,Math.min(W-10,f.x))
 }
 function floatCrop(x,y,s,tilt){
  if(farmKey==='spinach')return floatSpinach(x,y,s,tilt)
  if(farmKey==='wheat')return floatWheat(x,y,s,tilt)
  if(farmKey==='ranch')return floatPig(x,y,s,tilt)
  const c=fctx
  c.save();c.translate(x,y);c.rotate(tilt)
  c.fillStyle='#f4f7e8';c.fillRect(-1,0,3,9*s)
  c.fillStyle='#3fae4a'
  c.fillRect(-3,-9*s,2,10*s);c.fillRect(0,-12*s,2,13*s);c.fillRect(3,-8*s,2,9*s)
  c.fillStyle='#63db4a';c.fillRect(0,-12*s,1,6*s);c.fillRect(-3,-9*s,1,5*s)
  c.restore()
 }
 // 葉っぱ型: 濃緑の葉身 (段で楕円) + 葉脈 + 淡緑の茎。
 function floatSpinach(x,y,s,tilt){
  const c=fctx
  c.save();c.translate(x,y);c.rotate(tilt)
  c.fillStyle=sStalk;c.fillRect(-1,2*s,2,8*s)
  c.fillStyle=sLeaf
  c.fillRect(-4,-2*s,8,3*s);c.fillRect(-5,-6*s,10,4*s);c.fillRect(-3,-10*s,6,4*s);c.fillRect(-1,-12*s,2,2*s)
  c.fillStyle=sLeaf2;c.fillRect(-5,-6*s,3,4*s);c.fillRect(-3,-10*s,2,4*s)
  c.fillStyle='#a8e063';c.fillRect(0,-11*s,1,12*s)
  c.restore()
 }
 // 麦の穂型: 金色の茎に穂粒を互い違いに重ね、芒を明るい線で散らす。
 function floatWheat(x,y,s,tilt){
  const c=fctx
  c.save();c.translate(x,y);c.rotate(tilt)
  c.fillStyle=wStalk;c.fillRect(0,-2*s,2,12*s)
  c.fillStyle=wEar
  for(let i=0;i<4;i++){
   c.fillRect(-3,(-4-i*3)*s,3,3*s);c.fillRect(2,(-5-i*3)*s,3,3*s)
  }
  c.fillRect(-1,-15*s,3,3*s)
  c.fillStyle=wEar2
  c.fillRect(-3,-13*s,1,3*s);c.fillRect(0,-17*s,1,3*s);c.fillRect(3,-14*s,1,3*s)
  c.fillRect(-2,-7*s,1,2*s);c.fillRect(3,-10*s,1,2*s)
  c.restore()
 }
 // 豚の顔型: 耳・丸い顔・鼻（鼻孔つき）・頬。
 function floatPig(x,y,s,tilt){
  const c=fctx
  c.save();c.translate(x,y);c.rotate(tilt)
  c.fillStyle=pig2
  c.fillRect(-8*s,-10*s,4*s,4*s);c.fillRect(4*s,-10*s,4*s,4*s)
  c.fillStyle=pigSnout
  c.fillRect(-7*s,-9*s,2*s,2*s);c.fillRect(5*s,-9*s,2*s,2*s)
  c.fillStyle=pig
  c.fillRect(-7*s,-8*s,14*s,12*s);c.fillRect(-9*s,-5*s,18*s,7*s)
  c.fillStyle=pigHi;c.fillRect(-5*s,-8*s,6*s,2*s)
  c.fillStyle=ink
  c.fillRect(-5*s,-5*s,2*s,2*s);c.fillRect(3*s,-5*s,2*s,2*s)
  c.fillStyle=pig2
  c.fillRect(-8*s,-1*s,3*s,2*s);c.fillRect(5*s,-1*s,3*s,2*s)
  c.fillStyle=pigSnout;c.fillRect(-3*s,-1*s,6*s,4*s)
  c.fillStyle=pig2
  c.fillRect(-2*s,0,1.5*s,2*s);c.fillRect(1*s,0,1.5*s,2*s)
  c.restore()
 }
 function drawFloat(dt){
  if(!fctx||!FW)return
  fctx.clearRect(0,0,FW,FH)
  if(kitchen.moving()){
   spawnAt-=dt
   if(spawnAt<=0&&floaters.length<26){
    floaters.push({x:8+Math.random()*(FW-16),y:FH+14,vy:9+Math.random()*10,s:.7+Math.random()*.9,phase:Math.random()*6.28})
    spawnAt=Math.max(.12,.9-frameSpeed*.22)
   }
   for(let i=floaters.length-1;i>=0;i--){
    const f=floaters[i];f.y-=f.vy*frameSpeed*dt
    if(f.y<-18)floaters.splice(i,1)
   }
  }
  for(const f of floaters){
   fctx.globalAlpha=Math.max(0,Math.min(.92,f.y/26))
   floatCrop(f.x+Math.sin(clock*1.6+f.phase)*4,f.y,f.s,Math.sin(clock*1.3+f.phase)*.16)
  }
  fctx.globalAlpha=1
 }
 function run(now){
  if(!farmMode){raf=0;return}
  raf=requestAnimationFrame(run)
  if(document.hidden||now-prev<40)return
  const dt=Math.min(.1,(now-prev)/1000);prev=now
  frameSpeed=speed()
  if(kitchen.moving()){
   clock+=dt
   for(let i=0;i<count();i++)step(farmers[i],dt)
   for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=70*dt
    if(p.life<=0||p.y>H)parts.splice(i,1)
   }
  }
  draw();drawFloat(dt)
 }
 function resize(){
  if(!cv||!cv.clientWidth||!cv.clientHeight)return
  H=44;W=Math.max(88,Math.round(H*cv.clientWidth/cv.clientHeight))
  cv.width=W;cv.height=H
  if(fcv&&fcv.clientWidth&&fcv.clientHeight){
   FH=150;FW=Math.max(88,Math.round(FH*fcv.clientWidth/fcv.clientHeight))
   fcv.width=FW;fcv.height=FH
  }
  draw();drawFloat(0)
 }
 return {
  start(){
   cv=$('farmAnim');if(!cv)return
   ctx=cv.getContext('2d')
   fcv=$('farmFloat');fctx=fcv?fcv.getContext('2d'):null
   if(!cv.dataset.observed){cv.dataset.observed=1;new ResizeObserver(resize).observe(cv)}
   resize()
   if(!raf){prev=performance.now();raf=requestAnimationFrame(run)}
  },
  stop(){if(raf)cancelAnimationFrame(raf);raf=0;parts.length=0;floaters.length=0},
  tap(px){
   if(!W)return
   const x=Math.max(8,Math.min(W-8,px*W))
   for(let i=0;i<3;i++)parts.push({kind:'negi',x:x+(i-1)*5,y:H-12,vx:(i-1)*10,vy:-34-Math.random()*14,life:.8})
   for(let i=0;i<6;i++)parts.push({kind:'dirt',x,y:H-8,vx:(Math.random()-.5)*30,vy:-12-Math.random()*18,c:i%2?soil2:'#a9743f',life:.6})
   if(!kitchen.moving())draw()
  }
 }
})()
