const ink='#091c35',cream='#ffebcc',gold='#ffbc40',mint='#85e3d3',red='#ff5039',blue='#234565'
let c
function dot(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function box(x,y,w,h,r,f){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(points,color,width=2){
 if(points.length<2)return
 c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p))
 c.lineJoin=c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function label(s,x,y,size,color=cream){c.font=size+'px fat';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
function at(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function star(x,y,r,color=gold,n=5){
 c.fillStyle=color;c.beginPath()
 for(let j=0;j<n*2;j++){let a=j*Math.PI/n,t=j%2?r*.48:r;c.lineTo(x+Math.sin(a)*t,y-Math.cos(a)*t)}
 c.closePath();c.fill()
}
function ghost(x,y,s=1,color=cream,rot=0){
 at(x,y,s,rot,()=>{
 c.fillStyle=color;c.beginPath();c.moveTo(-22,19);c.bezierCurveTo(-15,8,-27,-20,0,-20);c.bezierCurveTo(25,-20,15,7,23,20);c.quadraticCurveTo(18,25,11,18);c.quadraticCurveTo(6,26,0,19);c.quadraticCurveTo(-7,26,-11,18);c.quadraticCurveTo(-18,24,-22,19);c.fill()
 for(let i of [-1,1]){box(i*7-2,-7,4.5,8,2,ink);dot(i*12,3,3,'#f58767')}
 dot(0,4,2.7,ink)
 c.fillStyle=red;c.beginPath();c.moveTo(-18,-14);c.quadraticCurveTo(-12,-44,27,-26);c.quadraticCurveTo(16,-26,15,-16);c.fill()
 line([[-17,-12],[0,-16],[17,-14]],'#bb3023',7);dot(27,-25,6,cream)
 })
}
function present(x,y,s=1,r=0){
 at(x,y,s,r,()=>{
 box(-16,-11,32,28,4,'#c53723');box(-18,-13,36,9,2,red);box(-3,-13,6,30,1,gold)
 for(let i of [-1,1]){line([[0,-12],[9*i,-22],[13*i,-18],[11*i,-14],[0,-12]],gold,3)}
 })
}
function coal(x,y,s=1){
 at(x,y,s,0,()=>{dot(0,0,16,red);dot(0,0,13,'#161525');for(let i of [-1,1])line([[i*5,-5],[-i*5,5]],cream,3)})
}
function bell(x,y,s=1,color=gold){
 at(x,y,s,0,()=>{
 dot(0,-14,5,cream);dot(0,11,6,red);c.fillStyle=color;c.beginPath();c.moveTo(-16,10);c.bezierCurveTo(-9,2,-16,-15,0,-15);c.bezierCurveTo(16,-15,9,2,16,10);c.fill()
 line([[-16,10],[16,10]],cream,4);line([[-7,-1],[-5,-6]],cream,2.7)
 })
}
function cookie(x,y,s=1){
 at(x,y,s,0,()=>{dot(0,1,18,'#b06028');dot(0,-1,17,'#ffb554');for(let a of [[-8,6],[9,1],[2,9],[3,-10],[-5,-3]])dot(...a,2.6,'#683b28')})
}
function icon(id,size=114){
 let el=document.createElement('canvas');el.width=el.height=size*2;c=el.getContext('2d');c.scale(size/32,size/32);c.translate(32,32)
 if(id===0)present(0,2,1.3,-.24)
 else if(id===1)ghost(0,5,.95,mint,.17)
 else if(id===2)at(0,0,1.42,.24,()=>bell(0,0))
 else if(id===3)cookie(0,0,1.43)
 else if(id===4){star(0,0,28);star(0,0,18,red);star(0,0,10,cream)}
 else{ghost(-9,4,.72,cream,-.25);ghost(12,9,.55,mint,.3)}
 return el
}
function backdrop(p,t){
 c=p.ctx;c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,360,274)
 for(let i=1;i<=53;i++)dot(i*137%360,(i*77+t*(i%4+1)*1.5)%274,i%5===0?1.4:.8,'#b9dbe04a')
}
function finishPaint(p,t){
 for(let f of p.fx){let a=t-f.t;if(a>=.7)continue;c.globalAlpha=1-a/.7
 for(let j=0;j<7;j++)star(f.x+Math.sin(j*4)*a*59,f.y+Math.cos(j*4)*a*62,3,f.n>0?gold:red,4)
 label((f.n>0?'+':'')+f.n,f.x,Math.max(14,f.y-15-48*a),22,f.n>0?gold:'#ff9077');c.globalAlpha=1}
 box(0,0,360,4,2,blue);box(0,0,360*clamp(1-t/p.length,0,1),4,2,t>p.length-3?red:gold)
}

// A pocket-sized replay of the exact tape arriving for the second half.
function rewind(p){
 const el=document.createElement('canvas');el.className='reel';el.width=720;el.height=438
 p.overlay.querySelector('h2').after(el)
 let born=performance.now()
 function play(now){
 if(!el.isConnected)return
 c=el.getContext('2d');c.setTransform(2,0,0,2,0,0)
 box(0,0,360,219,0,'#142d49')
 let progress=((now-born)%4300)/3800,i=Math.min(251,Math.floor(progress*252))
 let source=p.source
 if(game===0||game===2){
 for(let j=0;j<=Math.min(13,Math.floor(progress*14));j++){
 let lane=source[j]??wave(p,j)[0],x=26+j*23,y=45+42*lane
 if(!game)present(x,y,.58,-.12)
 else bell(x,y,.63,colors[lane])
 }
 }else if(game===3){
 for(let j=0;j<6;j++)cookie(180+79*Math.cos(j*Math.PI/3),110+79*Math.sin(j*Math.PI/3),.95)
 let a=source[i]/100;c.fillStyle='#ffcb6677';c.beginPath();c.moveTo(180,110);c.arc(180,110,111,a-.53,a+.53);c.fill();ghost(180,110,.75)
 }else at(36,0,.8,0,()=>{
 strokes(source.slice(0,i+1),mint,5)
 if(source[i])ghost(...source[i],.8)
 })
 requestAnimationFrame(play)
 }
 requestAnimationFrame(play)
}
