const $=id=>document.getElementById(id)
const sprites={
bowl:'..........yy/....w...yy/...w..yy/....yy..kk/..kkyyggkk/.rkkogggwr/ryyoooywyyr/rwwwwwwwwwr/.rrrrrrrrr/..wrrrrrw/...rrrrr/....www',
clock:'....mmm/...mmmmm/.....m..mm/...mmmmm.m/..mwwwwwm/.mwbbkbbwm/mwbbbkbbbwm/mwbbbkbbbwm/mwbbbkkkbwm/mwbbbbbbbwm/.mwbbbbbwm/..mwwwwwm/...mmmmm',
coin:'...yyyyy/..ywwwyyo/.ywyooooyo/ywyooyyoyyo/ywyoyyyoyyo/ywyoyyyoyyo/ywyoyyyoyyo/yyyooyyoyyo/.yyyooooyo/..oyyyyyo/...ooooo',
pot:'...w..w/.w..w..w/..w...w/....sss/.wwwwwwwww/.sssssssss/sswwsssssss/kswwssssskt/.swwssssst/.swwssssst/.tssssssst/..ttttttt',
rice:'....www/..wwwwwww/.wwwwwwwww/wwwwwwwwwww/bbbbbbbbbbb/.bwwwwwwwb/.bbbbbbbbb/..bwwwwwb/...bbbbb/...bbbbb',
noodle:'.........oo/......oooo/..ooooo/...yyyyyooo/oooooyyy/...y.yyy/...yyy.y/...yy.yy/..yy.yy.y/.yy.yy.yy/.y..y..y',
shop:'....rrr/rrrrrrrrrrr/ryryryryryr/rrrrrrrrrrr/wwrrwwrrwwr/wwrrwwrrwwr/.okkkokyyo/.okkkokyyo/.okkkokyyo/.oyyyooooo/ooooooooooo',
robot:'.....y/.....t/.sssssssss/.swwssssss/sskkkkkkkss/sskmkkkmkss/sskkkkkkkss/.sssssssss/...kkkkk/..sstttss/.sssyyysss/.ssstttsss',
star:'.....y/....ywy/....ywy/...yywyy/yyyyyyyyyyy/.oyyyyyyyo/..oyyyyyo/...yyyyy/..yyyoyyy/..yo...oy',
lock:'...ttttt/..tt...tt/..tt...tt/..tt...tt/.sssssssss/.sssssssss/.ssskkksss/.sssskssss/.sssssssss/.ttttttttt',
face:'...kkkkk/..kkkkkkk/.kkkkkkkkk/.rrrrrrrrr/.wwwwwwwww/.kpppppppk/pkpkpppkpkp/pppkpppkppp/.ppppppppp/..ppkkkpp/...ppppp/..kkkpk kk'.replace(' ','')};
function icon(c,k,n=0){
let palette={w:'#fff8dc',y:'#ffda52',o:'#d98228',k:'#161326',g:'#54b040',r:['#fc4733','#66beff','#ffbd42','#58e399','#d191f8'][n%5],b:'#6098db',m:'#68f6ce',s:'#b3c6dd',t:'#617699',p:'#ffc384'}
c.width=c.height=14;let x=c.getContext('2d'),a=sprites[k].split('/')
for(let d of [1,0])a.forEach((line,j)=>[...line].forEach((v,i)=>{if(palette[v]){x.fillStyle=d?'#0a0a19':palette[v];x.fillRect(i+1-d,j+1-d,1+d*2,1+d*2)}}))
}
document.querySelectorAll('canvas[data-icon]').forEach(c=>icon(c,c.dataset.icon))
