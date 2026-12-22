// Floating navigation over the upgrade list: previous/next main tab on the
// sides, jump to the top/bottom of the list on the right. Overlaying the
// buttons keeps the list height unchanged on phones.
;(()=>{
 const list=$('list'),top=$('navTop'),bottom=$('navBottom')
 function sync(){
  const max=list.scrollHeight-list.clientHeight
  top.disabled=list.scrollTop<=2
  bottom.disabled=max<=2||list.scrollTop>=max-2
 }
 // Instant jumps: a smooth scroll can be cancelled by render() restoring
 // the scroll position, and the list is long in the late game.
 top.onclick=()=>{list.scrollTop=0;sync()}
 bottom.onclick=()=>{list.scrollTop=list.scrollHeight;sync()}
 $('navPrev').onclick=()=>{choose((tab+2)%3);requestAnimationFrame(sync)}
 $('navNext').onclick=()=>{choose((tab+1)%3);requestAnimationFrame(sync)}
 list.addEventListener('scroll',sync,{passive:true})
 addEventListener('resize',sync)
 sync()
})()
