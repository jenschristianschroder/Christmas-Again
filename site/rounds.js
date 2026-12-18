const offers=['Paid leave','Hot cocoa','New boots','A herring','A sauna','Overtime','A union rep','A map','A bell']
const requests=['“A week without a chimney.”','“Something warm in a mug.”','“Four dry feet, please.”','“Lunch with fins.”','“A room made of steam.”','“Double pay after midnight.”','“Someone to speak for us.”','“Where is this village?”','“I want to jingle.”']
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
let start,active=false
function quit(){active=false;cancelAnimationFrame(frame);release();if(mode===2)home();else choose(mode)}
function setup(seed=1+Math.floor(Math.random()*1e7)){
 cancelAnimationFrame(frame);main.className=mode===1?'duel':'';main.innerHTML=''
 active=true;start=mode===1?0:performance.now()+(mode===2?5000:3000)
 players=Array.from({length:mode===1?2:1},(_,i)=>{
 const field=document.createElement('div');field.className='field';main.append(field)
 let rolling=game===1||game===3
 let labels=[['Hide potatoes'],['← Left','Right →'],['Sing'],['Drag slowly ↔'],['','','']][game]
 field.innerHTML='<div class="stage"><div class="stats"><span>20s</span><span>0 pts</span></div><div class="figure">'+art(pics[game],rolling?'min(36cqw,31cqh,173px)':'min(64cqw,40cqh,280px)')+(rolling?'<div class="track"><div class="zone"></div><div class="mark"></div></div>':'')+'</div><div class="prompt"></div><div class="controls">'+labels.map(l=>'<button>'+l+'</button>').join('')+'</div><div class="feedback"></div></div><div class="overlay"></div>'
 let find=s=>field.querySelector(s)
 let p={field,find,i,seed,score:0,time:0,round:-1,goal:.8,x:.5,speed:0,wait:0,hold:0,dir:0,meter:0,streak:0,miss:0,feedback:0,buttons:[...field.querySelectorAll('button')],overlay:find('.overlay'),sprite:find('.art'),prompt:find('.prompt')}
 p.overlay.innerHTML=(mode===1?'<h3>Player '+(2-i)+'</h3>':'')+'<h2>'+names[game]+'</h2><p>'+(mic?'Sing aloud on “Sing”. Stay quiet on “Hush”.':tilt!==null?'Tilt gently to move into the green zone.':rules[game])+'</p>'+(mode===1?btn('Ready','ready('+i+')'):'<h3></h3>')
 if(game===4)deal(p)
 if(mic)p.buttons[0].textContent='Microphone on'
 if(tilt!==null&&game===3)p.buttons[0].textContent='Tilt gently ↔'
 p.buttons.forEach((b,j)=>{
 b.onpointerdown=e=>{
 if(!active||!start||performance.now()<start||p.pointer!=null)return
 b.setPointerCapture(e.pointerId);p.pointer=e.pointerId;p.down=true;p.dir=j?1:-1;p.origin=e.clientX;p.from=p.x
 b.classList.add('pressed')
 if(game===4&&p.wait<=p.time){
 let good=p.options[j]===p.answer
 point(p,good?2:-1);p.wait=p.time+.32;p.next=p.wait
 }
 }
 b.onpointermove=e=>{
 if(game!==3||p.pointer!==e.pointerId)return
 p.target=clamp(p.from+(e.clientX-p.origin)*(mode===1&&!i?-1:1)/(p.find('.track').clientWidth),.04,.96)
 }
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
 if(p.pointer!==e.pointerId)return
 p.down=false;p.dir=0;p.pointer=null;p.target=null;b.classList.remove('pressed')
 }
 })
 return p
 })
 main.insertAdjacentHTML('beforeend','<button class="exit" aria-label="Quit round" onclick="quit()">×</button>')
 tick(performance.now())
}
function ready(i){
 players[i].ready=true;players[i].overlay.innerHTML='<h3>Waiting for the other end…</h3>'
 if(players.every(p=>p.ready)){start=performance.now()+3000;players.forEach(p=>p.overlay.innerHTML='<h3></h3>')}
}
function rnd(p){return (p.seed=p.seed*16807%2147483647)/2147483647}
function point(p,n){
 p.score=Math.max(0,p.score+n);p.feedback=p.time+.42
 p.find('.feedback').textContent=n>0?'+'+n:'−1'
 tone(n>0?610+p.score*8:155)
}
function deal(p){
 let choices=[]
 while(choices.length<3){let x=Math.floor(rnd(p)*offers.length);if(!choices.includes(x))choices.push(x)}
 p.options=choices;p.answer=choices[Math.floor(rnd(p)*3)]
 p.buttons.forEach((b,i)=>b.textContent=offers[choices[i]])
 p.prompt.textContent=requests[p.answer];p.next=p.time+3.4
}
function flurry(p){
 if(!active||!p)return
 for(let i=0;i<10;i++){
 let f=document.createElement('span');f.textContent='🪶';f.style.cssText='position:absolute;pointer-events:none;top:0;left:'+i*10+'%;font-size:min(12cqw,54px)'
 p.find('.stage').append(f)
 let a=f.animate([{transform:'translate(-20px,-100%) rotate(-20deg)'},{transform:'translate(25px,100cqh) rotate(200deg)'}],{duration:1350,delay:i*55})
 a.onfinish=()=>f.remove()
 }
}
function dinner(p,t,dt){
 if(t>=p.wait){
 p.away=!p.away;p.wait=t+(p.away?1.18:.85)+rnd(p)*1.1
 p.sprite.style.setProperty('--x',p.away?'50%':'0%');p.meter=0
 }
 p.prompt.textContent=p.away?(p.wait-t<.42?'She’s turning!':'Quick, under the table!'):'Look innocent.'
 if(p.down){
 p.meter+=dt
 if(p.meter>=(p.away?.34:.24)){point(p,p.away?1:-1);p.meter=0}
 }else p.meter=0
 if(!p.find('.potato')){p.buttons[0].insertAdjacentHTML('afterbegin','<span class="potato">'+art(2,'min(13cqw,14cqh)')+'</span>')}
 p.find('.potato').style.transform='translateY('+p.meter*60+'px)'
}
function rolling(p,t,dt){
 let lars=game===3
 if(lars){
 let v=p.target!=null?(p.target-p.x)*8:(tilt||0)*1.55
 if(Math.abs(v)>1.18&&p.wait<t){point(p,-1);p.wait=t+.85;p.meter=0;p.target=null;p.down=false}
 p.speed=t<p.wait?0:clamp(v,-1,1)
 }else{
 p.speed=(p.speed+dt*(p.dir||tilt||0)*2.8)*Math.exp(-1.85*dt)
 }
 p.x+=dt*p.speed
 if(p.x<.04||p.x>.96){p.x=clamp(p.x,.04,.96);p.speed*=-.42}
 let inside=Math.abs(p.x-p.goal)<.12
 if(inside&&(!lars||Math.abs(p.speed)<.15))p.meter+=dt
 else p.meter=0
 if(p.meter>(lars?.48:.12)){point(p,lars?3:2);p.goal=p.goal>.5?.14+rnd(p)*.18:.68+rnd(p)*.18;p.meter=0}
 p.find('.zone').style.cssText='left:'+100*(p.goal-.12)+'%;width:24%'
 p.find('.mark').style.left=p.x*100+'%'
 p.sprite.style.alignSelf='end';p.sprite.style.margin='0 0 15px';p.sprite.style.transform='translateX('+(p.x-.5)*p.find('.track').clientWidth+'px) rotate('+(lars?p.speed*6:p.x*560-280)+'deg)'
 p.prompt.textContent=p.wait>t?'He’s awake!':inside?(lars?'Shhh… hold still':'Delivery!'):(p.goal>p.x?'To the right →':'← To the left')
}
function choir(p,t,dt){
 let round=Math.floor(t/1.25)
 if(p.round!==round){
 if(p.round>=0){
 let pass=p.miss<.38;point(p,pass?1:-1);p.streak=pass?p.streak+1:0
 if(p.streak===3){
 p.streak=0
 if(mode===2)broadcast({feathers:true,round:party.round})
 else flurry(players[1-p.i]||p)
 }
 }
 p.round=round;p.sing=round%2===0;p.miss=0
 }
 let singing=mic?loud():p.down
 if(t%1.25>.17&&!!singing!==p.sing)p.miss+=dt
 p.prompt.textContent=(p.sing?'Sing!  ♪':'Hush…')+'   '+('●'.repeat(p.streak)+'○'.repeat(3-p.streak))
 p.buttons[0].style.background=singing?'#af3117':''
 p.sprite.style.transform='rotate('+(singing?5*Math.sin(t*21):0)+'deg)'
 p.sprite.style.opacity=p.sing?'1':'.65'
}
function tick(now){
 if(!active)return
 let t=start?clamp((now-start)/1000,0,20):0
 for(let p of players){
 if(!start)continue
 if(now<start){p.overlay.querySelector('h3').textContent=Math.ceil((start-now)/1000);continue}
 if(p.overlay.isConnected)p.overlay.remove()
 let dt=Math.min(.07,t-p.time);p.time=t
 if(game===0)dinner(p,t,dt)
 else if(game===2)choir(p,t,dt)
 else if(game===4){if(t>=p.next)deal(p)}
 else rolling(p,t,dt)
 p.find('.stats span').textContent=Math.ceil(20-t)+'s'
 p.find('.stats span:last-child').textContent=p.score+(p.score===1?' pt':' pts')
 if(t>p.feedback)p.find('.feedback').textContent=''
 }
 if(t<20){frame=requestAnimationFrame(tick);return}
 active=false;release()
 let best=Math.max(...players.map(p=>p.score));save(game,Math.max(best,+get(game)||0));tone(870,.4)
 if(mode===2)return submit(best)
 if(mode===1){
 players.forEach((p,i)=>{
 let other=players[1-i].score
 p.overlay.innerHTML='<h2>'+(p.score===other?'A draw!':p.score>other?'You win!':'Close enough.')+'</h2><h3>'+p.score+' – '+other+'</h3>'+btn('Rematch','setup()')+btn('Choose an act','choose(1)','back')
 p.field.append(p.overlay)
 });return
 }
 let finished=names.every((_,i)=>get(i)!==null)
 panel(art(pics[game])+'<h2>'+best+' points</h2><p>'+endings[game]+'</p><small>Personal best · '+get(game)+'</small>'+(finished?btn('Final notice','notice()','primary'):btn('Next act','intro('+(game+1)%5+')','primary'))+btn('Try again','intro(game)'),'choose(0)')
}
home()
