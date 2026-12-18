const games=[
 ['Dead Letter Office','Santa has outsourced gravity. You’re packing tonight and catching yesterday.','Tap one parcel per wave. The one with a star earns double.','Drag the chimney under falling gifts. Dodge the coal marked ×.','Pack the starred parcel','Drag to catch gifts. Avoid ×'],
 ['Thin Ice','The lake remembers every footstep, including the ones you haven’t taken yet.','Drag your ghost through the stars. Your exact route will haunt the lake.','Drag to collect stars. Stay off the red trail left by the recorded ghost.','Drag through the stars','Collect stars. Dodge the red trail'],
 ['Sleigh Bell Riot','An experimental choir has replaced all its singers with doorbells.','Play one bell per beat. Follow the star for double points or compose your own tune.','Play the recording back. Tap a lane as its note crosses the cream stripe.','Choose a bell on every beat','Tap when notes cross the stripe'],
 ['Biscuit Witness','A mince pie has gone missing. Every biscuit on the premises is now a witness.','Drag the searchlight around the table to catch the little ghost stealing biscuits.','Hold a biscuit to eat it. Switch when it vanishes. The recorded beam will cost you points.','Aim the beam at the thief','Hold a biscuit outside the beam'],
 ['Merry Forgery','The post office requires an original work of art. A convincing forgery will do.','Trace the dashed shape with one finger. Lift to pause. Your ink becomes the next stencil.','Copy the recorded drawing as it fades. Trace every line and avoid extra scribbles.','Trace the dashes','Copy the fading drawing']
]
const lanes=[48,136,224,312],notes=[392,494,587,784],colors=[red,gold,mint,'#c7abff']
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function random(p,n){let r=Math.sin(p.seed*13.23+n*78.233)*43758.545;return r-Math.floor(r)}
function award(p,n,x,y,hz){
 p.score=Math.max(0,p.score+n);p.fx.push({n,x,y,t:p.t});tone(hz||(n>0?710:129),.19)
}
function wave(p,i){let a=Math.floor(random(p,i+1)*4);return [a,(a+1+Math.floor(random(p,50+i)*3))%4]}
function atLane(p){return clamp(Math.floor(p.x/90),0,3)}
function parcels(p,t){
 if(!phase){
 let i=Math.min(13,Math.floor(t/.9)),a=wave(p,i)
 label('Dispatch '+(i+1)+' / 14',180,34,18)
 box(45,202,270,5,3,blue);box(45,202,270*(1-(t/.9)%1),5,3,mint)
 for(let [j,v] of a.entries()){
 let x=lanes[v],y=137+Math.sin(t*8+v)*5
 if(p.tape[i]!=null){if(p.tape[i]!==v)continue;y+=Math.min(85,(t-p.hit)*270)}
 dot(x,y,39,j?blue:'#73502d');present(x,y,1.52,Math.sin(t*6)*.12)
 if(!j)star(x,y-48,12)
 }
 if(p.tap&&p.tape[i]==null&&a.includes(atLane(p))&&Math.abs(p.y-137)<67){
 let j=atLane(p);p.tape[i]=j;p.hit=t;award(p,j===a[0]?2:1,lanes[j],112)
 }
 }else{
 for(let i=0;i<14;i++){
 let age=t-i*.9
 if(age<0||age>1.68)continue
 let a=wave(p,i),gift=p.source[i]??a[0],bad=a.find(x=>x!==gift)??(gift+2)%4
 let y=20+197*(age/1.35)**1.55
 if(age>=1.35&&!p.done[i]){
 p.done[i]=true
 if(Math.abs(p.x-lanes[gift])<41)award(p,2,p.x,196)
 else if(Math.abs(p.x-lanes[bad])<38)award(p,-2,p.x,196)
 }
 if(age<1.35){present(lanes[gift],y,.97,age*2);coal(lanes[bad],y)}
 }
 box(p.x-27,225,54,51,2,'#aa382a');for(let y of [239,255])line([[p.x-26,y],[p.x+26,y]],'#d57655',2)
 box(p.x-35,215,70,15,4,red);box(p.x-36,213,72,6,3,cream)
 }
}
function sample(p,t,v){
 let index=Math.min(251,Math.floor(t*20))
 while(p.tape.length<=index)p.tape.push(v)
}
function ice(p,t,dt){
 let d=Math.hypot(p.x-p.gx,p.y-p.gy)||1,s=Math.min(1,dt*450/d)
 p.gx+=(p.x-p.gx)*s;p.gy+=(p.y-p.gy)*s
 let pos=[Math.round(p.gx),Math.round(p.gy)]
 sample(p,t,pos)
 let i=Math.min(251,Math.floor(t*20)),path=(phase?p.source:p.tape).slice(Math.max(0,i-26),i+1)
 let j=Math.min(13,Math.floor(t/.9))
 let target=[38+random(p,40+j)*284,40+random(p,80+j)*191]
 if(phase){
 const history=p.source.slice(Math.max(0,j*18-26),j*18+18)
 for(let k=0;k<8&&history.some(a=>dist(a,target)<56);k++)
 target=[38+random(p,110+j*10+k)*284,40+random(p,270+j*10+k)*191]
 }
 if(!p.done[j]){
 star(...target,21+2*Math.sin(t*9));star(...target,10,cream)
 if(dist(target,pos)<34){p.done[j]=true;award(p,2,...target)}
 }
 if(phase){
 line(path,'#ff553a50',29);line(path,red,4)
 let g=path.at(-1)
 if(g)ghost(...g,.66,mint)
 if(t>p.safe&&path.some(a=>dist(a,pos)<23)){p.safe=t+1.05;award(p,-2,...pos)}
 }else line(path,mint,4)
 if(t>p.safe||Math.sin(t*33)>0)ghost(...pos,.76,cream,(p.x-p.gx)*.002)
}
function carol(p,t){
 let beat=Math.min(13,Math.floor(t/.9)),best=wave(p,beat)[0]
 if(!phase){
 box(102,12,156,35,15,'#081931eb');label('Beat '+(beat+1)+' / 14',180,31,20)
 box(34,56,292,5,3,blue);box(34,56,292*(1-(t/.9)%1),5,3,gold)
 }else line([[0,205],[360,205]],cream,5)
 for(let j=0;j<4;j++){
 let x=lanes[j]
 box(x-39,phase?12:85,78,phase?248:165,16,p.flash===j&&p.until>t?'#42687a':'#83c6df18')
 if(!phase&&j===best)star(x,113,15)
 bell(x,phase?234:172,phase?.95:1.55,colors[j])
 if(!phase)label(['Do','Mi','Sol','Do!'][j],x,223,18)
 }
 if(phase){
 for(let i=0;i<14;i++){
 let left=i*.9+1.45-t,k=p.source[i]??wave(p,i)[0]
 if(left>1.6||left<-.38||p.done[i])continue
 dot(lanes[k],205-left*128,18,colors[k]);label('♪',lanes[k],205-left*128,18,ink)
 }
 }
 if(phase&&p.soundIndex!==Math.floor((t-1.45)/.9)&&t>=1.45){p.soundIndex=Math.min(13,Math.floor((t-1.45)/.9));tone(notes[p.source[p.soundIndex]??wave(p,p.soundIndex)[0]]/2,.27,.055)}
 if(!p.tap)return
 let k=atLane(p);p.flash=k;p.until=t+.2
 if(!phase){
 if(p.tape[beat]!=null)return
 p.tape[beat]=k;award(p,k===best?2:1,lanes[k],160,notes[k])
 }else{
 let i=Math.round((t-1.45)/.9),err=Math.abs(t-1.45-i*.9)
 if(i<0||i>13||p.done[i]||err>.32)return
 p.done[i]=true;award(p,k===(p.source[i]??wave(p,i)[0])?(err<.16?2:1):-1,lanes[k],195,k===(p.source[i]??wave(p,i)[0])?notes[k]:132)
 }
}
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
function witness(p,t,dt){
 let j=Math.min(13,Math.floor(t/.9)),target=Math.floor(random(p,j+5)*6)
 let a=Math.atan2(p.y-137,p.x-180)
 if(!phase){
 if(p.down)p.angle+=clamp(angleDiff(a,p.angle),-dt*7,dt*7)
 sample(p,t,Math.round(p.angle*100))
 }else p.angle=(p.source[Math.min(251,Math.floor(t*20))]||0)/100
 dot(180,137,123,'#b67d4e');dot(180,137,119,'#1c344bde')
 c.fillStyle='#ffbf4280';c.beginPath();c.moveTo(180,137);c.arc(180,137,124,p.angle-.53,p.angle+.53);c.fill()
 let eating=false;p.cool??=[]
 for(let k=0;k<6;k++){
 let r=k*Math.PI/3,x=180+98*Math.cos(r),y=137+98*Math.sin(r)
 if(phase&&p.cool[k]>t){dot(x,y,6,blue);continue}
 let lit=Math.abs(angleDiff(r,p.angle))<.53
 if(lit)dot(x,y,31,'#eb5337')
 cookie(x,y,p.down&&phase&&dist([p.x,p.y],[x,y])<41?.81:1.06)
 if(!phase&&k===target&&!p.done[j]){
 ghost(x,y,.81,mint,.12)
 if(lit){p.meter+=dt;if(p.meter>.13){p.done[j]=true;p.meter=0;award(p,2,x,y)}}
 }
 if(phase&&p.down&&dist([p.x,p.y],[x,y])<41){
 eating=true
 if(lit){if(t>p.until){award(p,-2,x,y);p.until=t+.56}p.meter=0}
 else{p.meter+=dt;if(p.meter>.42){award(p,1,x,y);p.cool[k]=t+2;p.meter=0}}
 }
 }
 if(phase&&!eating)p.meter=0
 dot(180,137,27,ink);ghost(180,137,.76,cream,p.angle*.06)
}
const shapes=[
 [[180,24],[253,103],[221,103],[288,169],[247,169],[309,222],[201,222],[201,250],[159,250],[159,222],[51,222],[113,169],[72,169],[139,103],[107,103],[180,24]],
 [[180,24],[215,105],[312,105],[236,162],[266,249],[180,195],[94,249],[124,162],[48,105],[145,105],[180,24]],
 [[70,155],[70,92],[96,50],[150,29],[210,29],[264,50],[290,92],[290,236],[242,208],[206,240],[170,208],[126,240],[70,207],[70,155]]
]
function strokes(arr,color,w){
 let path=[]
 for(let a of [...arr,null]){if(a)path.push(a);else{line(path,color,w);path=[]}}
}
function dense(a){
 let out=[]
 a.forEach((v,i)=>{if(!v)return;let u=a[i-1]||v,n=Math.min(80,Math.ceil(dist(u,v)/6))
 for(let j=1;j<=n;j++)out.push([u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n])})
 return out
}
function likeness(a,b){
 let u=dense(a),v=dense(b)
 if(!u.length||!v.length)return 0
 function near(x,y){return x.filter(([a,b])=>y.some(([m,n])=>(m-a)**2+(n-b)**2<270)).length/x.length}
 return Math.round(28*near(u,v)*near(v,u))
}
function targetShape(p){return phase&&p.source.filter(Boolean).length>6?p.source:shapes[p.seed%3]}
function drawAct(p,t){
 let target=targetShape(p)
 c.globalAlpha=phase?clamp(1-t/8,.075,1):.8;c.setLineDash([6,9]);strokes(target,mint,4);c.setLineDash([]);c.globalAlpha=1
 sample(p,t,p.down?[Math.round(p.x),Math.round(p.y)]:null)
 strokes(p.tape,gold,6)
 if(t>p.until||t>=p.length){p.score=likeness(target,p.tape);p.until=t+.3}
}
const acts=[parcels,ice,carol,witness,drawAct]
