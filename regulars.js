// The first five IDs are part of the original save format. New regulars are
// appended only, so saved line collections keep pointing at the same people.
// prefs are the taste radar: noodle, richness, oil, rice, nori, and a sixth
// axis named per character. Values may exceed the chart's 5 on purpose.
const regulars=[
 {name:'家系警察',order:'全部普通',sprite:'police',prefs:[4,4,2,4,4,6],axis:'系譜へのこだわり',
 profile:'系譜と作法にうるさい。初訪では必ず全部普通を頼むが、実は硬めが好きで、二回目からは硬め・海苔増し・大ライス。麺箱を見れば系譜が分かり、店の外の匂いで店炊きかどうかを判定する。',
 lines:['初回で硬め濃いめ多め？　基準を知らずに何と比べてるんだ','麺箱を見た。……よし、今日は職務質問なしで食べる','店炊きかどうかは、店の外の匂いで分かる。資本系を悪く言う気はない。ただ、別物だ','写真は一枚でいい。麺が伸びる前に食え。それが店への敬意だ'],
 cond:[['good','全部普通でこの完成度。……認めよう。今日の寸胴は無罪だ'],['midnight','深夜の家系は条例違反だ。……並を一つ。俺も共犯だ'],['fever','査察中でも行列は進む。……制約を背負って旨い店は、本物だ']]},
 {name:'白飯至上主義',order:'海苔増し・大ライス',sprite:'riceFan',prefs:[2,4,2,6,5,2],axis:'米への執着',
 profile:'家系ラーメンはライスのおかずであると信じている。海苔は三枚では足りない。実は麺はやわめ派で油は少なめ。米の味を邪魔しないためである。',
 lines:['海苔は上半分だけスープに浸す。下半分は持つところだ。基本だろ','ライス無料の時間、確認したか？　18時までだぞ。……ここは宇宙か。じゃあ無限だな','豆板醤は米の上に少しだけ。スープに入れるな、米に乗せろ','完まくした。丼の底の文字、今日も拝めた。血圧のことは明日考える'],
 cond:[['fever','この熱気で米が炊ける。炊飯器、今日は休んでいい'],['away','留守の間、米が冷めてたぞ。……俺が温め直して食っといた'],['fever','勲章がまとめて届いた。……米の配膳も、まとめて三杯でいい']]},
 {name:'やわめの達人',order:'麺やわめ',sprite:'softFan',prefs:[1,5,4,3,2,3],axis:'麺への理解',
 profile:'硬め一辺倒の風潮に静かに抗う。茹で切った麺のモチモチこそ真価と説く。ただし味は濃いめ、油は多め。柔らかいのは麺だけである。',
 lines:['硬めが通だと思ってるうちは、まだ麺と会話できてない','やわめは伸びてるんじゃない。スープと一体化してるんだ','短い麺には理由がある。すすり切って、噛んで、飯。全部計算されてる','平ザルの湯切り、見てたよ。あの一振りで麺の表情が変わる'],
 cond:[['bad','今日は麺が硬い。……いや、俺の心が硬いのかもしれない'],['midnight','深夜のやわめは、胃にも心にも優しい。覚えておくといい']]},
 {name:'鶏油マニア',order:'油多め',sprite:'oilFan',prefs:[3,3,6,1,3,2],axis:'鶏油への信仰',
 profile:'スープ表面の黄金の膜に人生を捧げている。鶏油の香りで店の調子を判定する。ライスは小。鶏油の香りを米で薄めたくないからだ。',
 lines:['鶏油の膜が均一だ。今日の仕込み、丁寧だね','味変は順番がある。まずそのまま、次にニンニク、最後に生姜と酢。最初から酢を入れるな','ほうれん草増しにした。これで健康だ。異論は認めない','唇に残る香りで、帰り道まで旨い。それが油多めの特権だ'],
 cond:[['fever','熱気で鶏油が踊ってる。……今日の膜は、一段と黄金だ'],['good','この香り、寸胴の前で深呼吸したくなる。いや、した'],['midnight','深夜の牧場は静かだ。鶏が眠る間に、明日の鶏油が育つ']]},
 {name:'横浜の古参',order:'並・味玉',sprite:'oldFan',prefs:[4,4,4,3,3,5],axis:'味変への挑戦',
 profile:'発祥の地から通い続けている。系譜の話を始めると長いが、最後は必ず「旨ければいい」で締める。実は味変を全部試す実験派で、若い頃は硬め濃いめ多めだった。',
 lines:['直系だの資本系だの、昔はそんな言葉なかった。ただ旨い店に並んでた','呼び戻しのスープは生き物だ。昨日の味と今日の味が違うのは、生きてる証拠だ','スープ調整の貼り紙を見ると、むしろ安心する。妥協しない店だって分かるから','健康診断の数値？　見てない。見たら通えなくなる'],
 cond:[['loop','前の宇宙でも同じ席に座ってた気がする。……気のせいだ。味玉をくれ'],['good','ああ、これだよ。何十年通っても、この一口で全部許せる']]},
 {name:'湯切りロボ零号',order:'硬め・油多め',sprite:'offDuty',prefs:[5,3,4,2,3,4],axis:'湯切りの精度',
 profile:'元・湯切り担当。退勤後は客側に着席する。後輩の湯切りには厳しいが、店への愛着は誰よりも深い。',
 intro:'勤務終了。客側ニ着席シマス。……後輩ノ湯切リ、今ノ一振リ余計デス。',
 bad:'麺ノ硬サ、規定値内。デモ何カ違ウ。コノ「何カ」ノ仕様書ヲクダサイ。',
 good:'本日モ完飲。塩分ニヨル腐食ハ保証対象外。承知シテオリマス。',
 lines:['「イツモノ」デ通ジマシタ。個体識別サレタノ、工場ヲ出テ以来デス。','替エノ部品ハアリマス。替エノ店ハアリマセン。','故障デハアリマセン。海苔ガ汁ヲ吸ウノヲ待ッテイマス。','大将、油多メデ。……ソッチハ機械油デス。'],
 cond:[['fever','熱気検知。湯切リ速度、自動デ上昇シテイマス。……楽シイデス。']]},
 {name:'検品機ハチ号',order:'並・端豚指定',sprite:'inspector',prefs:[3,3,2,4,3,5],axis:'検品の厳しさ',
 profile:'焼豚の端と規格外の旨さを回収する検品機。口は悪いが、規格のほうを直す柔軟さを持つ。',
 intro:'焼豚の端、形状不良につき全数回収します。ライスもください。',
 bad:'本日のスープは昨日と完全一致。昨日の時点で薄いって報告したよな？',
 good:'規格外の旨さを検出。規格のほうを直しておきました。',
 lines:['検体を三杯追加。上司には言うなよ。','零号のやつ、退勤してからも隣の麺の硬さ見てんだよ。','海苔は三枚。飯は四口。設計段階で気づかなかったんですか。','「切り落とし」のラベル貼ったの俺です。売り切れにしたのも俺です。'],
 cond:[['midnight','深夜の検品は静かでいい。……端豚、全部俺の検体な']]},
 {name:'宇宙人ミソラ',order:'味濃いめ・海苔増し',sprite:'visitor',prefs:[3,2,2,3,6,5],axis:'地球への好奇心',
 profile:'三光年かけて通う宇宙人。地球の味覚では薄めが限界だが、海苔への愛だけは異常に高い。',
 intro:'地球の方、教えて。食券は先？　着陸は後？　もう三周してる。',
 bad:'薄いぞ。母星の海までこの味にした私の立場も考えてくれ。',
 good:'四つある胃のうち三つがもう一杯と言ってる。残り一つは飯だって。',
 lines:['地球語で最初に覚えたのが「お好みは」。入国審査でも聞かれると思ってた。','三光年かけて来た。臨休の投稿、まだこっちに届いてないんだけど。','触手で丼を持ったら熱くてさ。箸ってすごい発明だね。','母船のみんなに土産買ってく。冷凍、六万食いける？'],
 cond:[['midnight','地球の深夜に開いてる店、母星のガイドブックに載せていい？']]},
 {name:'腹ぺこ特異点',order:'大盛り・ライス無限',sprite:'gravity',prefs:[3,5,5,6,4,6],axis:'重力',
 profile:'光すら逃さない重力の化身だが、燻製の香りだけは鼻に抜ける。隣に座ると麺が伸びるらしい。',
 intro:'店主さん、すまん。隣の人の味玉まで吸った。俺の食券に付けといて。',
 bad:'吸い込むのは俺の仕事だろ。麺が全部吸っちまって汁がねえぞ。',
 good:'光すら逃さない俺の中から、燻製の香りだけ鼻に抜けた。何だこれ。',
 lines:['丼は返した。そっちからは止まって見えるだけだ。','俺の隣に座ると麺が伸びる？　それでやわめの兄ちゃん毎回来るのか。','替え玉は要らん。一口目がまだ落ちてくる途中だ。','海苔が三枚ともこっち向くの、ちょっと嬉しい。'],
 cond:[['fever','この熱気、重力でも抑えきれねえ。……替え玉、吸うぞ']]},
 {name:'「普通」の概念',order:'全部普通',sprite:'ordinary',prefs:[3,3,3,3,3,6],axis:'普通さ',
 profile:'「全部普通で」と注文されるたびに呼ばれる概念本人。濃いめを頼むと明日からそれが普通になるため、責任が重い。',
 intro:'「全部普通で」って今、誰か私を呼びました？　あ、席空いてるなら並を。',
 bad:'薄いって言ったら「これが普通です」って。私の目を見てもう一度言え。',
 good:'今日は本当に普通で旨い。私が言うんだから、相当だよ。',
 lines:['隣の人が「いつもので」って言った。あいつとは昔から気が合わない。','私が濃いめを頼んだら、明日からそれが普通になる。責任が重い。','大将、私が帰った後にスープの濃さ変えてるでしょ。','並と普通は別人です。あっちは量の担当。'],
 cond:[['loop','宇宙が変わっても普通は普通。……少しだけ、醤油が立ってる気がするけど']]},
 {name:'創造神',order:'麺やわめ・味玉半分',sprite:'creator',prefs:[3,3,3,3,3,3],axis:'全知全能',
 profile:'天地を造った神。全知全能だが、臨休の貼り紙と半熟の黄身には弱い。好みは驚くほど普通である。',
 intro:'光あれ、と言ったのはわしじゃ。あの赤提灯だけは、わしが来た時から点いとった。',
 bad:'天地は六日で造れたが、今日の寸胴はあと二時間炊いた方がええ。',
 good:'一口で分かった。次の宇宙にも豚と鶏と大豆は必ず入れておく。',
 lines:['全知全能でも、臨休の貼り紙を見た時は膝から崩れる。','海と陸を分けたのはわしじゃが、黄身をこの半熟で割るのは苦手じゃ。','「神様でも最後尾です」か。よし。そういう店が長続きする。','宇宙を作り直すから、寸胴の種だけ少し取っといてくれんか。'],
 cond:[['away','留守の間、店の明かりだけ点けといた。神の仕事も、たまには役に立つ']]},
 {name:'過激派',order:'硬め・濃いめ・油少なめ',sprite:'radical',prefs:[5,5,2,2,2,6],axis:'純血主義',hint:'工場の煙の向こうから、抗議の声がする',
 profile:'「資本系は家系じゃない」派。工場形態の店に抗議に来たはずが、食べて帰る。店主の前では大人しい。',
 intro:'工場スープだと聞いて抗議に来た。……まず一杯。話はそれからだ。',
 lines:['資本系は家系じゃない。店炊きじゃない店は認めない。ここは……工場なのに店炊きなのか？','麺箱がない。系譜が確認できない店は信用できない。……旨いのが腹立つ。','抗議文を書いてきた。読む前にライスを。いや、抗議は食べてからだ。'],
 cond:[['fever','この熱狂は本物だ。工場でも、客の熱は偽物じゃない。……認めよう'],['bad','味が整ってない日に同盟だの査察だの。……まず寸胴を直せ。話はそれからだ']]},
 {name:'迷惑客',order:'全部多め（連れの分も）',sprite:'nuisance',prefs:[5,5,5,5,5,0],axis:'マナー',hint:'行列の途中で、誰かが割り込もうとしている',
 profile:'代表待ち、食券を買わずに並ぶ、写真を何十枚も撮る。悪気はないのが一番厄介で、常連たちに諌められている。',
 intro:'すいません、連れがあと三人来るんで席だけ。食券？　あとでまとめて。',
 lines:['写真あと三十枚だけ。麺が伸びる？　映えの方が大事でしょ。','並んでる間に動画見てただけなのに、なんで最後尾なの？','ニンニク全部入れた。卓上のやつ、使い放題でしょ？'],
 cond:[['midnight','深夜なら空いてると思ったのに。……みんな同じこと考えてる'],['fever','勲章まとめて何個ももらった！　写真撮るから待って、あと三十枚だけ']]},
 {name:'駆け出しYouTuber',order:'硬め・濃いめ・多め（映えるやつ）',sprite:'tuber',prefs:[5,5,5,4,4,1],axis:'映え',hint:'カメラを持った若者が、店先で深呼吸している',
 profile:'登録者はまだ三桁。撮影許可を必ず取る礼儀正しいタイプで、丼だけを映す。いつか記念配信が夢。',
 intro:'撮影、許可いただけますか？　顔は映しません、丼だけです。……ありがとうございます！',
 lines:['今日は家系ラーメン食べてみた！　……サムネは海苔三枚で決まりだ。','編集でカットするけど、スープ調整の貼り紙、むしろ推せる。','登録者千人いったら、ここで記念配信したい。許可、また取ります。'],
 cond:[['good','この一口、切り抜き確定。……いや、全部見てほしい']]},
 {name:'臨休の概念',order:'並・麺少なめ（急いで）',sprite:'rinkyu',prefs:[2,2,1,2,3,6],axis:'突然さ',hint:'店が閉まっている日にだけ、その姿が見えるという',
 profile:'私が来ると店が閉まる。だから今日は、開いてるうちに急いで食べる。定休日とは別人で、スープ調整は親戚。',
 intro:'開いてる……！　私が来ても開いてる店、初めてです。並を、急いで。',
 lines:['臨休の貼り紙を貼るのは私じゃないんです。でも、みんな私のせいにします。','定休日とは別人です。あの人は予定通り。私は、突然です。','スープ調整も私の親戚です。あの子は真面目で、私は気まぐれ。'],
 cond:[['good','こんなに旨いなら、明日も開けてください。私、来ませんから']]},
 {name:'外宇宙の外交官',order:'味薄め・油少なめ',sprite:'diplomat',prefs:[3,1,1,2,3,5],axis:'外交手腕',hint:'すべての敵が常連になった時、条約を持って現れる',
 profile:'銀河連合の特使。家系ラーメンを外交の切り札にするため、自ら検分に来た。自国の基準では味薄めでも濃厚。',
 intro:'和平条約の最後の条項を確認しに来た。……海苔三枚、相違ない。',
 lines:['我が星では「全部普通」は最高の敬意を表す言葉として登録された。','食券は先、着席は後。この秩序を我が国にも導入したい。','代表待ちは条約違反です。連合でも厳しく取り締まっています。'],
 cond:[['fever','この熱狂、兵器に転用されなくてよかった。ラーメンでよかった'],['loop','同盟の条約に一項足した。「全部普通は、銀河共通語とする」。前の宇宙でも有効だ']]},
 {name:'家系警察・本部長',order:'全部普通・海苔三枚ちょうど',sprite:'chief',prefs:[4,4,3,4,4,6],axis:'監査の厳しさ',hint:'古参の常連たちの話をすべて聞くと、監査が入る',
 profile:'家系警察の頂点。普段は姿を見せない。海苔の枚数を数える目が異常に速い。',
 intro:'監査に来た。……海苔三枚、ほうれん草適量、鶏油の膜よし。合格だ。',
 lines:['部下が世話になっている。あいつはうるさいが、店を守るためだ。','系譜は大事だ。だが、目の前の一杯を粗末にする奴に系譜を語る資格はない。','全部普通。それ以上でも以下でもない。……それが一番難しいんだ。'],
 cond:[['midnight','深夜の監査だ。……並を一つ。記録には残すな'],['good','査察の記録は見た。制約下でこの味なら、監査は要らん。……並を一つ']]},
 {name:'最後の客',order:'いつもの（宇宙の終わりでも）',sprite:'lastGuest',prefs:[3,3,3,4,4,5],axis:'記憶の長さ',hint:'終わりが近づいた時、最後尾に立っている',
 profile:'誰も名前を知らない。閉店間際と、宇宙の終わりにだけ現れる。何周しても、この味だけは覚えている。',
 intro:'まだ開いてるかい。……よかった。最後の一杯は、ここでと決めてた。',
 lines:['何周しても、この味だけは覚えてる。覚えてるから、また来られる。','寸胴の種、取っといてくれ。次の宇宙で、また並ぶから。','行列の最後尾から見る赤提灯が、一番好きなんだ。'],
 cond:[['good','ああ、旨い。……これで終わっても、悔いはない。いや、もう一杯']]},
 {name:'SUSUR◯TV',order:'全部普通（すすり比べ用）',sprite:'susuru',prefs:[4,4,4,5,4,6],axis:'すすり音',hint:'カメラの前で麺をすする音がしたら…',
 profile:'すするくん。毎日ラーメン健康生活を掲げる伝説の撮影者で、目元は常に黒線で隠れている。銀河を越えて撮影に来るが、出現は極めて稀。',
 intro:'どうも、SUSUR◯です。今日は家系ラーメン宇宙一に来ています。',
 lines:['すすります！　ずるずる……最高！　鶏油が麺に絡んで、すすり音が銀河に響いてます。','毎日ラーメン健康生活！　今日も健康です。血圧は、見てません。','海苔巻きライス、いきます。……これは完成度が高い。もう一口、すすります。','行列の先にこの味があるなら、並ぶ理由になりますね。視聴者の皆さんも、ぜひ。','カメラの向こうの別宇宙の皆さん、聞こえますか。このすすり音が、今日の主役です。','完まく、いきます！　丼の底が見えるまで、すすり切ります！'],
 cond:[['fever','熱気がすごい！　すすり音もいつもより大きい。最高の撮影日和です！'],['midnight','深夜の家系、すすります。……この時間のラーメンが、一番健康に効く気がします。'],['good','これは……バズる味です。切り抜きじゃ伝わらない。すすり音で、証明します。ずるずる！'],['bad','今日は……うーん。でも、すすります。毎日ラーメン健康生活は、味が整わない日も続きます']]},
 {name:'寸胴の精霊',order:'並・油少なめ・味薄め',sprite:'soupSpirit',prefs:[3,2,1,2,3,6],axis:'熟成への理解',hint:'寸胴が育つと現れる…',
 profile:'呼び戻しスープに宿る精霊。寸胴が育つほど輪郭が濃くなる。昨日の味と今日の味の違いを誰より知っているが、自分自身が濃厚なため、注文は油少なめ・味薄め。',
 lines:['昨日の味と今日の味は違う。それでいい。毎日同じ味の店は、寸胴が死んでいる','継ぎ足すたびに、私は少し若返って、少し老ける。呼び戻しとはそういう生き物だ','スープ調整の貼り紙？　あれは私の寝言だ。起こすな、育てろ','鶏油は少なめで。……意外か？　私は自分が濃いんだ。膜は薄くていい'],
 cond:[['good','今日の寸胴はよく育っている。私の輪郭、濃く見えるだろう'],['loop','宇宙が崩壊しても種は残る。私はずっと、継ぎ足されてきた'],['away','留守の間も寸胴は育っていた。継ぎ足しの間隔が空くほど、味は深くなる']]},
 {name:'農園の案山子',order:'並・大ライス・海苔増し',sprite:'scarecrow',prefs:[2,3,2,6,5,6],axis:'鳥よけの腕前',hint:'四つの農場が揃うと…',
 profile:'四つの農場が揃った夜、ネギ畑から歩いて来た案山子。鳥よけの仕事に誇りを持ち、収穫と出荷相場の話が長い。食べられないはずなのに、ライス愛が異常に高い。',
 lines:['鳥は追い払った。……カラスと和解した、とも言う。相場の話を聞くか？','ネギは刻みたてが命だ。畑から丼まで、俺が歩いて運ぶ距離が一番短い','出荷相場が跳ねたら教えてくれ。案山子は動けないから情報が命なんだ。……今は歩いているけど','海苔巻きライスは畑の夢だ。米も海苔も俺の管轄じゃないのに、夢に出る'],
 cond:[['fever','この熱気で畑の作物が一斉に伸びる。……俺も少し伸びた気がする'],['away','留守の間、畑は俺が見ていた。鳥も、相場も、全部見ていた'],['good','土が育つとほうれん草の青さが違う。畑の三時間は、丼の一口に化ける']]},
 {name:'極太麺次元の留学生',order:'麺やわめ・味薄め・野菜は普通',sprite:'exchangeStudent',prefs:[1,2,2,4,5,6],axis:'異文化理解',hint:'同盟を結び、評判が集まると…',
 profile:'極太麺次元（二郎系）から家系を学びに来た留学生。野菜マシの概念を持ち込もうとして、海苔三枚の完成度に衝撃を受けた。実は麺やわめ・味薄めが好きで、母次元では言えない。',
 lines:['野菜、マシマシで……あ、ここは家系でした。ほうれん草、普通で。すみません、癖で','麺が短い！　すすり切れる！　母次元では麺と格闘していたのに、ここでは会話ができる','海苔が三枚立っている。飾りじゃないんですね。ライスを巻くための設計なんですね','実は……やわめ・薄めが好きなんです。母次元には内緒にしてください。破門されます'],
 cond:[['good','この完成度、母次元にレポートします。「全部普通」が一番難しい、と'],['fever','この熱気、コールみたいです。……ニンニク入れますか？　あ、卓上でした'],['away','留守の間に注文票が溜まってました。全部、私宛てでした。……嬉しいです']]},
 {name:'出荷相場師',order:'並・味薄め・油少なめ',sprite:'marketTrader',prefs:[3,2,1,3,3,6],axis:'相場の読み',hint:'相場の波を嗅ぎ分ける男が、畑の値動きを見ている',
 profile:'ネギ相場で一財産を築いたが、全部ラーメンに消えた男。出荷相場の波は読めても、臨休だけは読めない。意外にも注文は味薄め・油少なめで、素材そのものの値段を当てる舌を持つ。',
 lines:['完まくは損切りできない。丼の底が見えるまで、持ち続けるのが俺の投資哲学だ','ネギの相場が跳ねた日は、丼の上の刻みネギ一粒まで有り難く見える。……食うけどな','行列は需給のグラフだ。並びが伸びる店は買い、臨休の貼り紙は暴落の合図だ','海苔三枚は安定資産、ライスは配当だ。鶏油の膜に浮かぶ泡まで、値動きに見えてくる'],
 cond:[['fever','この熱気、相場みたいに跳ねてる。買い時だ。並をもう一杯、薄め少なめで'],['midnight','深夜の相場は静かだ。寸胴の音だけが、明日の値動きを教えてくれる'],['away','留守の間に相場が三回跳ねた。……売り時は逃したが、この一杯は買いだ']]},
 {name:'品評会審査員長',order:'全部普通',sprite:'chiefJudge',prefs:[3,3,3,4,5,6],axis:'審査の目',hint:'審査席の真ん中が、まだ空いている',
 profile:'ほうれん草の青さの格付けに命を懸ける品評会の審査員長。審査席の真ん中が定位置だが、自分の注文は毎回全部普通。海苔への評価だけ、少し甘い。',
 lines:['海苔三枚の格付けは一枚目で決まる。立っているか、しなっているか、審査はそこからだ','ほうれん草の青さは色だけじゃない。絞りの甘さまで含めて、青さと呼ぶんだ','審査員は三人いる。だが最終審査は自分の舌だ。格付けも、完まくも、譲れない','品評会で満点を付けた日も、自分の注文は全部普通。基準を持たない審査員は、審査員じゃない'],
 cond:[['good','今日の青さは格付け最高級だ。審査席の真ん中から、太鼓判を押そう'],['fever','熱気まで審査対象だ。行列の熱が丼を育てる。……この一杯、満点に近い'],['midnight','深夜に審査基準を見直している。満点の青さは、夜にしか決められない']]},
 {name:'注文票の配達員',order:'硬め・大ライス・海苔増し',sprite:'courier',prefs:[4,3,3,5,4,6],axis:'配達速度',hint:'注文票を束ねて運ぶ足音がする',
 profile:'常連たちの注文票を束ねて、銀河中に配達する配達員。配達先が三光年先でも麺が伸びる前に届けるが、自分の注文はいつも後回し。行列の最後尾が一番の休憩場所。',
 lines:['臨休の店への配達が一番つらい。注文票の束を抱えて、貼り紙の前で立ち尽くすんだ','注文票は束ねて運ぶ。家系警察の全部普通と迷惑客の全部多めを混ぜたら、銀河が揉める','配達先は三光年先でも、麺が伸びる前に届けるのが仕事だ。自分の分は、いつも最後でいい','行列の最後尾に並ぶ時間が一番の休憩だ。赤提灯を見ながら、海苔巻きライスの順番を考える'],
 cond:[['away','留守の間も注文票は届いてたよ。束ねて、ここに置いといた。配達完了だ'],['midnight','深夜便は静かで速い。赤提灯だけが、宛先を教えてくれる'],['fever','注文票の束が熱で反り返る。……配達は急ぐ。麺は伸ばさない']]}
]
// Pixel sprites in the same string-grid style as art.js (palette letters
// w/y/o/k/g/r/b/m/s/t/p; r shifts colour with the regular's ID).
Object.assign(sprites,{
 police:'..bbbbbbb../.bbbbbbbbb./.bbbbybbbb./bbbbbbbbbbb/.ppppppppp./.pkpppkppp./.ppppppppp./..ppwwwpp../...ppppp.../.bbbbbbbbb./bbbbwwwbbbb/bbbbbbbbbbb',
 riceFan:'....www..../..wwwwwww../.wwwwwwwww./.ppppppppp./.pkpppkppp./.ppppppppp./..ppwwwpp../...ppppp.../.bbbbbbbbb./.bwwwwwwwb./.bbbbbbbbb./..bb...bb..',
 softFan:'..yyyyyyy../.yyyyyyyyy./.ppppppppp./.pkpppkppp./.ppppppppp./..ppppppp../...pwwwp.../.ggggggggg./ggggggggggg/ggwwgggwwgg/.ggggggggg.',
 oilFan:'.....y...../....yyy..../...yyyyy.../..ppppppp../.pkpppppkp./.ppppppppp./..ppwwwpp../...ppppp.../.yyyyyyyyy./yyyyyyyyyyy/yywwyyywwyy/.yyyyyyyyy.',
 oldFan:'...wwwww.../..wwwwwww../.ppppppppp./.wkpppkpkw./.ppppppppp./..wwwwwww../...wwwww.../.ttttttttt./ttttttttttt/ttwwtttwwtt/.ttttttttt.',
 offDuty:'.....r/.....s/..yyyyyyy/.yyoyyyoyy/yyyyyyyyyyy/.sssssssss/tskkkkkkkst/tskmkkkmkst/.skkkkkkks/..sswwwss/..tyyyyyt/.ttsyyystt',
 inspector:'...yyyyy/..ywwwwwy/.ysssssssy/yyoooooooyy/.ttssstttt/.skkkkkkks/.skkbwbkks/.skkbbbkks/.stkkkkkts/..sssssss/...ttrtt/..ssrrrss',
 visitor:'.m.......m/..g.....g/...mmmmm/..mmmmmgg/.mmmmmmmgg/.mkkmmmkkg/.mkwkmkwkg/..mkkmkkg/...mmomg/....ggg/..bbyyybb/.bbbybybbb',
 gravity:'....yyy/..yoorrro/.yo..kkk.o/.y.kkkkkk./..kkkkkkkk/..kkwkkwkk/oooyyyyyooo/.ywwwwwyyo/..kkkkkkk/...kkkkk/..o...oy/...oyyy',
 ordinary:'.....m/....mkm/...mkrkm/..mkrwrkm/.mkrwwwrkm/mkrwwkwwrkm/.mkrwwwrkm/..mkrwrkm/...mkrkm/....mkm/.....m/...m...m',
 creator:'..yyyyyyy/.y.......y/..yyyyyyy/...wwwww/..wwpppww/.wwpppppww/.wpkpppkpw/.wwpwwwpww/..wwwkwww/..ywwwwwy/.yybwwwbyy/yybbbwbbbyy',
 radical:'..kkkkkkk../.kkkkkkkkk./.ooooooooo./.ppppppppp./.pkpppkppp./.ppppppppp./..ppkkkpp../...ppppp.../.ooooooooo./ooowwwwoooo/ooowkkkwooo/.ooooooooo.',
 nuisance:'...bbbbb.../..bbbbbbb../.bbbbbbbbb./.ppppppppp./.kkkkkkkkk./.ppppppppp./..ppkkkpp../...ppppp.../..sssssss../.sswwwwwss./.sswkkkwss./..sssssss..',
 tuber:'..ooooooo../.ooooooooo./.ppppppppp./.pkpppkppp./.ppppppppp./..ppwwwpp../...ppppp.../.kkkkkkkkk./.kwwkkkkwk./.kkkkkrrkk./.kkkkkkkkk./..kk...kk..',
 rinkyu:'.wwwwwwwww./.wkkkkkkkw./.wkwwwwwkw./.wkwkkkwkw./.wkwwwwwkw./.wkkkkkkkw./.wwwwwwwww./.....t...../.....t...../....ttt..../..ttttttt../...........',
 diplomat:'.....y...../....yyy..../...ppppp.../..ppppppp../.pkpppppkp./.ppppppppp./..ppkkkpp../...ppppp.../.kkkwwwkkk./kkkkwbwkkkk/kkkkwwwkkkk/.kkk...kkk.',
 chief:'..bbbbbbb../.bbbbbbbbb./.bbbbybbbb./bbbbbbbbbbb/.ppppppppp./.kkpppppkk./.ppppppppp./..ppppppp../...pkkkp.../.bbbbbbbbb./bbbyyyybbbb/bbbbbbbbbbb',
 lastGuest:'...ttttt.../..ttttttt../.ttppppptt./.tpppppppt./.tpkpppkpt./.tpppppppt./..tppkppt../...ppppp.../..ttttttt../.ttttttttt./ttttttttttt/.tt.....tt.',
 susuru:'..kkkkkkk../.kkkkkkkkk./.ppppppppp./kkkkkkkkkkk/kkkkkkkkkkk/.ppppppppp./..ppwwwpp../...ppppp.../.rrrrrrrrr./rrwwwwwwwrr/rrwkkkkkwrr/.rrrrrrrrr.',
 soupSpirit:'...m...m.../..m.m.m.m../...mmmmm.../..mmmmmmm../.mmkmmmkmm./.mmmmmmmmm./..mmwwwmm../...mmmmm.../.sssssssss./ssywywywyss/.sttttttts./..ttttttt..',
 scarecrow:'...yyyyy.../..yyyyyyy../.yyyyyyyyy./...ppppp.../...pkpkp.../...ppppp.../y.ttttttt.y/yytttgtttyy/..ttttttt../...ttttt.../....ttt..../....ttt....',
 exchangeStudent:'..ooooooo../.oyoyoyoyo./.oyoyoyoyo./..ppppppp../..pkpppkp../..ppppppp../...pwwwp.../.bbbbbbbbb./bbwwbwbwwbb/.bbbbbbbbb./..bb...bb..',
 marketTrader:'...kkkkk.../..kkkkkkk../.ppppppppp./.pkpppkppp./.ppppppppp./..ppwwwpp../...ppppp.../.ooooooooo./.oyoyoyoyo./.ooooooooo./.oyoyoyoyo./.ooooooooo.',
 chiefJudge:'...wwwww.../..wwwwwww../.wpppppppw./.wpkpppkpw./.wpppppppw./..ppwwwpp../...ppppp.../.kkrrwrrkk./kk.yyyyy.kk/.k.ywywy.k./....yyy..../...yyyyy...',
 courier:'..bbbbbbb../.bbbbbbbbb./bbbbbbbbbbb/.ppppppppp./.pkpppkppp./.ppppppppp./..ppwwwpp../...ppppp.../.ggggggggg./ggooooooogg/gowwwwwwwog/ggooooooogg'
})
const reviewSpeaker=i=>regulars[i]||limited.speaker(i)
function portrait(c,i){const person=reviewSpeaker(i);icon(c,person?.sprite||'face',person?.color??(Number(i)||0))}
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
// --- 常連図鑑 -------------------------------------------------------------
// A line is collected only when it is actually shown while the screen is
// open (voice() calls bookRegister, skipping hidden documents), so leaving
// the game idle never fills the book. Completing a regular grants a
// permanent +2% auto-serve, kept across prestige loops.
const condHints={fever:'熱狂の渦中で…',midnight:'深夜に…',good:'味が整っている時に…',bad:'味が整っていない時に…',away:'長く留守にした後に…',loop:'宇宙が巡った後に…'}
function bookLines(i){
 const g=regulars[i],out=[]
 if(g.intro)out.push({text:g.intro,intro:true})
 for(const text of g.lines||[])out.push({text})
 if(g.bad)out.push({text:g.bad,cond:'bad'})
 if(g.good)out.push({text:g.good,cond:'good'})
 for(const [cond,text] of g.cond||[])out.push({text,cond})
 for(const text of g.extra||[])out.push({text,extra:true})
 return out
}
const bookSeen=i=>(a.book&&a.book[i])||[]
const bookSeenAny=i=>bookSeen(i).length>0
// The original five and greeted cosmic regulars are known faces even before
// a collectible line is heard; newcomers stay ??? until first met.
const bookMet=i=>bookSeenAny(i)||(a.book&&i in a.book)||i<5||(i<11&&a.greeted>=i-4)
// Invasion factions are appended to regulars without book data; a regular
// with no lines must never count as complete.
const bookComplete=i=>bookLines(i).length>0&&bookSeen(i).length>=bookLines(i).length
const bookBonus=()=>regulars.filter((_,i)=>bookComplete(i)).length*2
function bookUnlocked(i){
 if(i<5)return true
 if(i<11)return a.greeted>=i-4||bookMet(i)
 if(bookSeenAny(i))return true
 switch(i){
  case 11:return a.g[5]>0
  case 12:case 13:return a.n>=100n
  case 14:return !!a.awayLong
  case 15:return a.rep&&a.rep.length>0&&a.rep.every(v=>v>0)
  case 16:return [0,1,2,3,4].every(bookComplete)
  case 17:return currentKitchen>=6
  case 18:return a.n>=1000n
  case 19:return a.soup?.age>=600
  // farm.js loads after this file, so farmKeys/farmOpen are runtime-only refs.
  case 20:return typeof farmKeys!=='undefined'&&farmKeys.every(k=>farmOpen(k))
  case 21:return a.ally>=0&&(a.rep||[]).reduce((s,v)=>s+(v||0),0)>=50
  // farm.js / order.js load after this file; the counters live on the save
  // object, so read them defensively like medals.js farmShips does.
  case 22:return (a.farm?.shipped||0)+(a.farm2?.shipped||0)+(a.farm3?.shipped||0)+(a.farm4?.shipped||0)>=10
  case 23:return (a.farm?.contestCount||0)+(a.farm2?.contestCount||0)+(a.farm3?.contestCount||0)+(a.farm4?.contestCount||0)>=10
  case 24:return (a.order?.done||0)>=10
 }
 return false
}
function condOK(cond){
 switch(cond){
  case 'fever':return !!a.feverUntil&&a.feverUntil>Date.now()
  case 'midnight':return new Date().getHours()<5
  case 'good':return taste()>=80
  case 'bad':return taste()<60
  case 'away':return !!a.awayLong
  case 'loop':return a.loop>0
 }
 return true
}
// Unread badge on the book icon in the voice area. a.bookNew counts new
// lines per regular ({index: count}) so each card can carry its own badge;
// a profile visit clears only that regular. a.bookUnread is the legacy
// total from older saves (owner unknown), cleared by opening the book.
const bookNewTotal=()=>Object.values(a.bookNew||{}).reduce((s,v)=>s+Math.max(0,Math.floor(v)||0),0)
function bookBadge(){
 const el=$('bookBadge');if(!el)return
 const n=(a.bookUnread||0)+bookNewTotal()
 el.hidden=!n;el.textContent=n>99?'99+':n
}
function bookRegister(msg,n){
 if(!regulars[n])return
 a.book??={}
 // Any line spoken by a book regular marks them as met, even when that
 // particular line is not itself collectible (era chatter, praise, etc.).
 const seen=a.book[n]??=[],j=bookLines(n).findIndex(l=>l.text===msg)
 a.book[n]=seen
 if(j<0||seen.includes(j))return
 const was=bookComplete(n)
 seen.push(j);a.book[n]=seen
 if(!a.bookNew||typeof a.bookNew!=='object')a.bookNew={}
 a.bookNew[n]=Math.max(0,Math.floor(a.bookNew[n])||0)+1;bookBadge()
 if(!was&&bookComplete(n)&&typeof toast==='function')toast('常連図鑑コンプリート！ '+regulars[n].name+'　自動提供 +2%')
}
// Speak one line from regular i, strongly preferring unseen lines so a
// rare visitor still makes collection progress.
function bookSpeak(i,onlyCond=false){
 const seen=bookSeen(i),recent=a.log.slice(0,3).map(x=>x[0])
 const pool=[]
 bookLines(i).forEach((l,j)=>{
  if(recent.includes(l.text))return
  if(l.extra)return
  if(l.cond&&!condOK(l.cond))return
  if(onlyCond&&!l.cond)return
  const unseen=!seen.includes(j)
  if(l.intro&&!unseen)return
  pool.push([l.text,unseen?(l.intro?24:l.cond?10:6):1])
 })
 if(!pool.length)return false
 let pick=Math.random()*pool.reduce((s,p)=>s+p[1],0)
 for(const [text,w] of pool){if((pick-=w)<0){voice(text,i);return true}}
 voice(pool[pool.length-1][0],i);return true
}
// Called at the start of talk(). Normal chatter still dominates: most
// talks fall through, and the book speaks about a third of the time.
function bookTalk(){
 if(document.hidden||!a.n)return false
 if(bookUnlocked(18)&&Math.random()<.015&&bookSpeak(18))return true
 for(const i of [12,13])if(bookUnlocked(i)&&!bookSeenAny(i)&&Math.random()<.04&&bookSpeak(i))return true
 if(Math.random()>.35)return false
 const pool=[]
 regulars.forEach((g,i)=>{
  if(!bookLines(i).length||!bookUnlocked(i)||i===18)return
  // Cosmic regulars already visit through visitorTalk(); here they only
  // contribute their conditional lines.
  const cosmic=i>=5&&i<11,seen=bookSeen(i)
  bookLines(i).forEach((l,j)=>{
   if(l.extra)return
   if(cosmic&&!l.cond)return
   if(l.cond&&!condOK(l.cond))return
   if(l.intro&&seen.includes(j))return
   pool.push([i,l,seen.includes(j)?1:l.intro?24:l.cond?10:6])
  })
 })
 const recent=a.log.slice(0,3).map(x=>x[0])
 const fresh=pool.filter(p=>!recent.includes(p[1].text))
 const use=fresh.length?fresh:pool
 if(!use.length)return false
 let pick=Math.random()*use.reduce((s,p)=>s+p[2],0)
 for(const [i,l,w] of use){if((pick-=w)<0){voice(l.text,i);return true}}
 const last=use[use.length-1];voice(last[1].text,last[0]);return true
}
const radarLabels=g=>['麺の硬さ','味の濃さ','油の量','ライス愛','海苔愛',g.axis||'系譜へのこだわり']
function radarSVG(g,{labels=radarLabels(g),title='味の好み',comparison=null}={}){
 const c=120,r=66,pt=(i,v)=>{const a=-Math.PI/2+i*Math.PI/3;return (c+r*v/5*Math.cos(a)).toFixed(1)+','+(c+r*v/5*Math.sin(a)).toFixed(1)}
 let s='<svg class="radar" viewBox="0 0 240 240" role="img" aria-label="'+title+'">'
 for(let ring=1;ring<=5;ring++)s+='<polygon class="radarRing" points="'+[0,1,2,3,4,5].map(i=>pt(i,ring)).join(' ')+'"/>'
 for(let i=0;i<6;i++){const [x,y]=pt(i,5).split(',');s+='<line class="radarRing" x1="'+c+'" y1="'+c+'" x2="'+x+'" y2="'+y+'"/>'}
 s+='<polygon class="radarFill" points="'+g.prefs.map((v,i)=>pt(i,v)).join(' ')+'"/>'
 if(comparison)s+='<polyline class="radarComparison" points="'+comparison.map((v,i)=>pt(i,v)).join(' ')+'"/>'
 labels.forEach((label,i)=>{
  const a=-Math.PI/2+i*Math.PI/3,x=c+(r+26)*Math.cos(a),y=c+(r+20)*Math.sin(a)
  s+='<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle">'+label+'</text>'
 })
 return s+'</svg>'
}
const bookSections=[['最初の常連',0,5],['宇宙の常連',5,11],['条件付き常連',11,25]]
function bookCard(g,i){
 const met=bookMet(i),seen=bookSeen(i).length,total=bookLines(i).length
 const card=document.createElement(met?'button':'div')
 card.className='bookCard'+(met?'':' unknown')+(bookComplete(i)?' complete':'')
 const photo=document.createElement('span');photo.className='bookPhoto'
 const face=document.createElement('canvas');portrait(face,i);photo.append(face)
 const name=document.createElement('b');name.textContent=met?g.name:'？？？'
 card.append(photo,name)
 if(met){
  const dots=document.createElement('span');dots.className='bookDots'
  for(let j=0;j<total;j++){const d=document.createElement('i');if(j<seen)d.className='on';dots.append(d)}
  const sub=document.createElement('small');sub.textContent=seen+' / '+total
  card.append(dots,sub)
  if(bookComplete(i)){const st=document.createElement('span');st.className='bookStamp';st.textContent='★';card.append(st)}
  const fresh=Math.max(0,Math.floor(a.bookNew?.[i])||0)
  if(fresh){
   const badge=document.createElement('span');badge.className='bookNewBadge'
   badge.textContent=fresh>99?'99+':fresh;badge.setAttribute('aria-hidden','true');card.append(badge)
   card.setAttribute('aria-label',g.name+'　新着'+fresh+'件　セリフ'+seen+'/'+total)
  }
  card.onclick=()=>regularPage(i)
 }else{
  const sub=document.createElement('small');sub.className='bookHint';sub.textContent=g.hint||'まだ会っていない'
  card.append(sub)
 }
 return card
}
function regularBook(){
 // Opening the book clears only the legacy total; per-regular badges stay
 // until each profile is opened.
 a.bookUnread=0;bookBadge();if(typeof save==='function')save()
 const done=regulars.filter((g,i)=>bookLines(i).length&&bookComplete(i)).length
 const total=regulars.reduce((s,_,i)=>s+bookLines(i).length,0)
 const got=regulars.reduce((s,_,i)=>s+bookSeen(i).length,0)
 const pct=total?Math.round(got/total*100):0
 modal('<div class="bookTop"><h2>常連図鑑</h2><small>通常のセリフは画面を開いている時に記録。限定営業の初回分は留守中も記録されます。</small>'
  +'<div class="bookBar"><div style="width:'+pct+'%"></div></div>'
  +'<small class="bookStats">セリフ '+got+' / '+total+'（'+pct+'%）・ コンプリート '+done+'人（自動提供 +'+done*2+'%）</small>'
  // order.js loads after this file, so orderSummaryLine is a runtime-only ref.
  +(typeof orderSummaryLine==='function'?orderSummaryLine():'')+'</div>'
  +'<div id="bookBody"></div><button class="small" id="toReviews">口コミ履歴</button>')
 $('toReviews').onclick=()=>reviewHistory(true)
 for(const [title,from,to] of bookSections){
  const h=document.createElement('h3');h.className='bookSection';h.textContent=title
  const grid=document.createElement('div');grid.className='bookGrid'
  for(let i=from;i<to;i++)if(bookLines(i).length)grid.append(bookCard(regulars[i],i))
  $('bookBody').append(h,grid)
 }
 $('bookBody').insertAdjacentHTML('beforeend',limited.guestSection())
}
function regularPage(i,dir=0){
 // Opening a profile clears only that regular's new-line badge.
 if(a.bookNew&&a.bookNew[i]){delete a.bookNew[i];bookBadge();if(typeof save==='function')save()}
 const g=regulars[i],seen=bookSeen(i),lines=bookLines(i),complete=bookComplete(i),met=bookMet(i)
 const nav='<button type="button" class="chevBtn bookChev" id="bookPrev" aria-label="前の常連へ" title="前の常連へ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 4.5-7.5 7.5 7.5 7.5"/></svg></button>'
  +'<button type="button" class="chevBtn bookChev" id="bookNext" aria-label="次の常連へ" title="次の常連へ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 4.5 7.5 7.5-7.5 7.5"/></svg></button>'
 if(met){
  modal(nav+'<div class="bookPage">'+(complete?'<span class="bookStamp big">★<small>コンプリート</small></span>':'')
   +'<h2>'+g.name+'</h2><div class="bookHead"><span class="bookPhoto big"><canvas id="bookFace"></canvas></span>'
   +'<div><span class="bookOrder">いつもの注文：'+g.order+'</span><p>'+g.profile+'</p></div></div>'
   +'<div class="bookRadar">'+radarSVG(g)+'</div>'
   +'<p class="bookReward">'+(complete?'★ コンプリート済み　自動提供 +2%':'セリフ '+seen.length+' / '+lines.length+'　コンプリートで自動提供 +2%')+'</p>'
   +'<div id="bookLines"></div></div><button class="small" id="toBook">図鑑に戻る</button>')
 }else{
  // Not met yet (reached via ‹ ›): silhouette and hint only — no name,
  // order, profile, radar, or line counts.
  modal(nav+'<div class="bookPage unknown"><h2>？？？</h2><div class="bookHead"><span class="bookPhoto big"><canvas id="bookFace"></canvas></span>'
   +'<div><p class="bookUnknownHint">'+(g.hint||'まだ会っていない')+'</p></div></div></div>'
   +'<button class="small" id="toBook">図鑑に戻る</button>')
 }
 portrait($('bookFace'),i)
 $('toBook').onclick=regularBook
 // ‹ › cycles through the 25 book regulars in index order, wrapping at
 // both ends; invasion factions appended after them are excluded.
 const order=regulars.map((_,j)=>j).filter(j=>j<25&&bookLines(j).length),at=order.indexOf(i)
 $('bookPrev').onclick=()=>regularPage(order[(at-1+order.length)%order.length],-1)
 $('bookNext').onclick=()=>regularPage(order[(at+1)%order.length],1)
 if(dir)chevSlide(document.querySelector('.bookPage'),dir)
 if(!met)return
 lines.forEach((l,j)=>{
  const row=document.createElement('div');row.className='bookLine'
  if(seen.includes(j))row.textContent=l.text
  else{row.classList.add('unseen');row.textContent='？？？'+(l.cond?'　（'+condHints[l.cond]+'）':l.intro?'　（初対面で…）':'')}
  $('bookLines').append(row)
 })
}
function reviewHistory(fromBook=false){
 modal('<h2>口コミ履歴</h2><small>最新60件 ・ 顔の横にあるのは常連のいつもの注文です</small><div id="reviews"></div>'+(fromBook?'<button class="small" id="toBook">図鑑に戻る</button>':''))
 if(fromBook)$('toBook').onclick=regularBook
 for(const [q,id,t] of a.log){
  const person=reviewSpeaker(id);if(!person)continue
  const row=document.createElement('div'),face=document.createElement('canvas'),body=document.createElement('div')
  row.className='review'
  portrait(face,id)
  for(const [tag,str] of [['b',person.name],['small',person.order+'　｜　'+t+'杯時点'],['p',q]]){
   let el=document.createElement(tag);el.textContent=str;body.append(el)
  }
  row.append(face,body);$('reviews').append(row)
 }
}
