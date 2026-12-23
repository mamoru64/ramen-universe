// Newest first. Increment the ID even for releases on the same day,
// and bump the script query in index.html when adding a letter.
;(()=>{
 const letters=[
  [10,'2026-12-23','周回','宇宙崩壊の前に最後の買い物','崩壊後の画面から、残った所持金で継承される調理・仕込み研究・永久スキルを即時で買い足せるようになりました。設備と店舗改装は消滅するので買えません。買い物が終わったら丼をタップして次の宇宙へ進んでください。'],
  [9,'2026-12-23','常連','常連図鑑ができました','セリフ表示の本のアイコンから開けます。画面を開いている時に聞いたセリフだけが記録され、常連のプロフィールと味の好みを見返せます。1人のセリフを集め切ると自動提供が＋2％（周回しても消えません）。条件を満たすと現れる常連や、滅多に来ないあの撮影者もいます。新しいセリフが増えるとアイコンにバッジがつきます。'],
  [8,'2026-12-23','操作','リスト移動ボタンを追加','設備・修行・スキルのリスト左右に、タブ内のメニューを切り替えるボタン（‹ ›）を追加しました。右上・右下のボタンでリストの最上段と、解放済みの最後の項目へ移動できます。後半の長いリストでもスクロールが楽になります。'],
  [7,'2026-12-22','お知らせ','店主宛てに手紙が届きます','新しい情報が届くと、封筒に赤い印がつきます。ここで過去の更新も読み返せます。'],
  [6,'2026-12-22','勲章','称号ランクと獲得ボーナス','全100称号を銅・銀・金・プラチナに分類。通常のボーナスは順に＋2％、＋4％、＋6％、＋10％。迎撃力と減収軽減には専用の効果量を設定しました。獲得済みの称号にも反映されます。'],
  [5,'2026-12-22','侵略','ボス撃退で大繁盛フィーバー！','フィーバー中を除き、侵略の15％でボスが登場。60秒以内に通常の10倍タップで撃退すると、100秒間は提供数と売上が10倍に。音声をオンにすると専用曲が流れます。'],
  [4,'2026-12-22','調整','上位の建設・修行時間を変更','2周目から、上位の設備や高段位の修行ほど完了までの時間が延びます。自己増殖で増えた設備は工期に影響しません。'],
  [3,'2026-12-22','スキル','永久スキルが4系統16種類に','建設・修行、職人、営業、迎撃の4系統に拡張。高レベルでの伸びを調整し、スペシャルスキルとの組み合わせを強化しました。修行枠が9枠を超えると、余った1枠ごとに修行速度が20％上がります。'],
  [2,'2026-12-22','操作','MAX購入と連続タップに対応','購入数をMAXにすると、所持金と上限の範囲でまとめて購入できます。強化ボタンの位置を固定し、長い説明や価格の詳細は項目名のⓘにまとめました。'],
  [1,'2026-12-22','周回','宇宙崩壊までの目標を調整','周回を重ねるほど次の宇宙を満たすのに必要な杯数が大きく伸びます。惑星のゲージをタップして次の目標を確認できます。']
 ]
 const button=$('letters'),key='iekei-universe-letters-read',latest=letters[0][0]
 let seen=0
 function sync(){
  try{seen=Math.max(seen,Number(localStorage.getItem(key))||0)}catch{}
  const unread=seen<latest
  button.classList.toggle('unread',unread)
  button.setAttribute('aria-label','アップデート情報'+(unread?'　新着あり':''))
 }
 button.onclick=()=>{
  sync()
  const items=letters.map(([id,date,tag,title,body],index)=>
   '<div class="letter"><div class="letterMeta"><time datetime="'+date+'">'+date.replaceAll('-','.')+'</time><span>'+tag+'</span>'+
   (id>seen&&(seen||!index)?'<b>新着</b>':'')+'</div><h3>'+title+'</h3><p>'+body+'</p></div>'
  ).join('')
  modal('<div id="mailHead"><h2>アップデート情報</h2><button id="mailClose" aria-label="アップデート情報を閉じる">×</button></div><div id="mailList">'+items+'</div>')
  $('mailClose').onclick=()=>$('modal').close()
  if(seen<latest){
   seen=latest
   try{localStorage.setItem(key,String(latest))}catch{}
   sync()
  }
 }
 addEventListener('storage',e=>{if(e.key===key)sync()})
 sync()
})()
