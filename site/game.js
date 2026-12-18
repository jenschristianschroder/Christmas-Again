const main=document.querySelector('main'),$=s=>document.querySelector(s)
let party=null,mode,game,players=[],phase,seed,start,frame,active=false,audio,sound=get('sound')!=='off',challenge=null
function get(k){try{return localStorage.getItem('ghost.'+k)}catch{}}
function save(k,v){try{localStorage.setItem('ghost.'+k,v)}catch{}}
function tone(hz=480,d=.11,volume=.12){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext();audio.resume()
 for(let n of [1,2.01]){
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz*n;o.connect(g);g.connect(audio.destination)
 g.gain.value=volume/n;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d*2);o.start();o.stop(audio.currentTime+2*d)
 }
}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone()},true)
function btn(s,f,cl=''){return '<button class="'+cl+'" onclick="'+f+'">'+s+'</button>'}
function panel(html,back='home()'){
 main.className='shade';main.innerHTML='<section>'+html+(back?btn('Back',back,'back'):'')+'</section>'
}
function heading(i,title,eyebrow){
 let section=$('section');section.insertAdjacentHTML('afterbegin','<h3>'+eyebrow+'</h3><h2>'+title+'</h2>');section.prepend(icon(i))
}
function soundIcon(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="'+(sound?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M15 9L21 15M21 9L15 15')+'"/></svg>'
 $('#sound').setAttribute('aria-pressed',sound)
}
function home(){
 cancelAnimationFrame(frame);active=false;if(party)leave();players=[];challenge=null
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 main.className='home';main.innerHTML='<div class="snow"></div><div class="logo"><p>Christmas Eve · 11:59 PM</p><h1>GHOST<span>SHIFT</span></h1>'+btn('<svg viewBox="0 0 20 24"><path d="M1 3Q1 0 4 2L19 11Q21 12 18 14L4 22Q1 24 1 21Z"/></svg>Play','modes()','primary')+'</div><nav><button id="sound" aria-label="Toggle sound" onclick="sound=!sound;save(\'sound\',sound?\'on\':\'off\');soundIcon()"></button><button aria-label="How to play" onclick="help()">?</button></nav>'
 soundIcon()
 for(let i=0;i<36;i++)$('.snow').insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*106+'%;animation-duration:'+(7+Math.random()*13)+'s;animation-delay:-'+Math.random()*19+'s"></i>')
}
function help(){
 panel('<p>Midnight broke. Every Christmas chore happens twice. Your first run records a ghost. That ghost writes the rules of the second run.</p><small>Solo? Face your own recording. With friends? Swap ghosts, then add both scores. When you finish solo, send a friend a link to your ghost.</small><small>Only game moves are recorded. Best scores stay here. For offline play, add this page to your home screen and open once online.</small>')
 heading(5,'The missing minute','North Pole • Night staff')
}
function modes(){
 panel('<p>Play once to make a ghost. Then play against the moves you just made, or trade ghosts with friends.</p>'+btn('Solo','choose(0)','primary')+btn('Two on one phone','choose(1)')+btn('Wi-Fi party','choose(2)')+(get('last')?btn('Replay last ghost','lastGhost()','back'):''))
 heading(5,'Who’s on shift?','Christmas is stuck in a loop')
}
function choose(m){
 mode=m;challenge=null
 if(m===2&&!party)return lobby()
 panel('<h3>'+['Solo · You vs. your past','Two players · Sit opposite','Wi-Fi · Swap ghosts'][m]+'</h3><h2>Pick a haunt</h2>'+games.map((g,i)=>btn('<span>'+g[0]+'<small>'+['Pack → Catch','Skate → Evade','Compose → Perform','Patrol → Steal','Sketch → Forge'][i]+' · Best '+(get(i)||0)+'</small></span>›','intro('+i+')','row')).join(''),m===2?'room()':'modes()')
 document.querySelectorAll('.row').forEach((el,i)=>el.prepend(icon(i,54)))
}
function intro(i){
 game=i;let g=games[i]
 panel('<p>'+g[1]+'</p><small><b>First shift</b> · '+g[2]+'</small><small><b>Ghost shift</b> · '+g[3]+'</small>'+btn(mode===2?'Start for everyone':'Clock in','begin()','primary'),'choose(mode)')
 heading(i,g[0],'Two shifts · About 30 seconds')
}
function begin(){
 seed=1+Math.floor(Math.random()*1e6)
 if(mode===2)return startParty()
 setup(0)
}
function quit(){active=false;cancelAnimationFrame(frame);if(mode===2||challenge)home();else choose(mode)}
function setup(turn,sources=[]){
 cancelAnimationFrame(frame);phase=turn;active=false;start=0
 let old=players
 main.className=mode===1?'duel':'';main.innerHTML=''
 players=Array.from({length:mode===1?2:1},(_,i)=>{
 let el=document.createElement('article');el.className='board';main.append(el)
 el.innerHTML='<div class="playfield"><h2>'+games[game][0]+'</h2><div class="hud"><span>'+(phase?'Ghost shift':'First shift')+'</span><b>0 pts</b><time></time></div><canvas width="1080" height="822"></canvas><div class="tip">'+games[game][4+phase]+'</div></div><div class="overlay"></div>'
 let find=s=>el.querySelector(s),canvas=find('canvas')
 let p={el,i,canvas,ctx:canvas.getContext('2d'),hud:find('b'),clock:find('time'),overlay:find('.overlay'),seed,t:0,score:0,first:turn?(old[i]?.score||0):0,original:turn?old[i]?.tape:null,tape:(game===0||game===2)?Array(14).fill(null):[],source:sources[i]||[],x:180,y:137,gx:180,gy:137,angle:0,done:[],fx:[],meter:0,safe:1,until:0,length:turn&&(game===0||game===2)?13.6:12.6}
 if(game===4)canvas.style.backgroundImage='url(sky.webp)'
 else canvas.style.backgroundPosition=(game%2*100)+'% '+(game>1?100:0)+'%'
 function move(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 if(mode===1&&!i){x=1-x;y=1-y}
 p.x=clamp(x*360,0,360);p.y=clamp(y*274,0,274)
 }
 canvas.onpointerdown=e=>{
 if(!active||!start||performance.now()<start||p.down)return
 canvas.setPointerCapture(e.pointerId);p.pointer=e.pointerId;p.down=true;p.tap=true;move(e)
 }
 canvas.onpointermove=e=>{if(e.pointerId===p.pointer)move(e)}
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===p.pointer){p.down=false;p.pointer=null}}
 let who=mode===1?'P'+(2-i)+' · ':mode===2?'P'+party.id+' · ':''
 p.overlay.innerHTML='<h3>'+who+(phase?(challenge?'Guest ghost':mode===0?'Your ghost':mode===1?'P'+(i+1)+'’s ghost':'P'+party.from+'’s ghost'):'First shift')+'</h3><h2>'+games[game][0]+'</h2><p>'+games[game][2+turn]+'</p>'+btn('Ready','ready('+i+')','primary')
 if(turn)rewind(p)
 return p
 })
 main.insertAdjacentHTML('beforeend','<button class="quit" aria-label="Leave game" onclick="quit()">×</button>')
 if(!mode&&!turn)countdown()
}
function ready(i){
 players[i].overlay.innerHTML='<h3>Waiting for the others…</h3>';players[i].ready=true
 if(mode===2)return report({ready:true})
 if(players.every(p=>p.ready))countdown()
}
function countdown(){
 active=true;start=performance.now()+2400
 for(let p of players)p.overlay.innerHTML='<div class="count"></div><p>'+games[game][4+phase]+'</p>'
 frame=requestAnimationFrame(loop)
}
function loop(now){
 if(!active)return
 if(now<start){
 let beat=Math.ceil((start-now)/800)
 if(players[0].beat!==beat){tone(beat*110+330,.2,.06);players[0].beat=beat}
 for(let p of players)p.overlay.firstChild.textContent=Math.ceil((start-now)/800)
 frame=requestAnimationFrame(loop);return
 }
 let t=(now-start)/1000
 let pulse=Math.floor(t/.45)
 if(players[0].pulse!==pulse){
 players[0].pulse=pulse
 if(game!==2){
 const chords=[[196,294,392,494],[165,247,330,392],[131,196,262,330],[147,220,294,370]]
 let tune=chords[Math.floor(pulse/4)%4]
 tone(tune[pulse%4]*(phase?1.5:1),.43,pulse%4?.027:.049)
 }
 }
 for(let p of players){
 if(p.overlay.isConnected)p.overlay.remove()
 let dt=clamp(t-p.t,0,.06);p.t=Math.min(t,p.length)
 backdrop(p,p.t);acts[game](p,p.t,dt);finishPaint(p,p.t)
 p.tap=false;p.hud.textContent=p.score+(p.score===1?' pt':' pts');p.clock.textContent=Math.ceil(Math.max(0,p.length-t))+'s'
 }
 if(t<players[0].length){frame=requestAnimationFrame(loop);return}
 active=false;tone(784,.3);setTimeout(()=>tone(988,.28),120);setTimeout(()=>tone(1175,.42),255)
 if(mode===2){panel('<h2>Ghost in transit…</h2><p>Waiting for the other players.</p>'+btn('Leave party','home()','back'),'');report({score:total(players[0]),tape:phase?null:players[0].tape});return}
 if(!phase){setup(1,players.map((p,i)=>players[players.length-1-i].tape));return}
 finish()
}
const total=p=>p.first+p.score
function remember(){if(!challenge)save(game,Math.max(+get(game)||0,...players.map(total)))}
function finish(){
 remember()
 if(mode===1){
 players.forEach((p,i)=>{
 let n=total(p),o=total(players[1-i])
 p.overlay.innerHTML='<h3>'+p.first+' + '+p.score+' points</h3><h2>'+(n===o?'Tied!':n>o?'You win!':'Haunted!')+' '+n+' – '+o+'</h2>'+btn('Rematch','begin()','primary')+btn('Other games','choose(1)','back')
 p.el.append(p.overlay)
 });return
 }
 let p=players[0]
 if(!challenge)save('last',JSON.stringify([game,seed,p.original,p.score]))
 let caption=challenge?(p.score===challenge[3]?'A dead heat!':p.score>challenge[3]?'You beat the ghost!':'The ghost wins!'):'Shift complete!'
 panel('<p>'+(challenge?'Ghost target · '+challenge[3]:'First shift '+p.first+' + Ghost shift '+p.score+' · Best '+get(game))+'</p><small>'+['The postmaster has eaten the evidence.','Skating is now illegal in three dimensions.','The bells have been served a noise complaint.','Only the crumbs are willing to testify.','The museum has hung both originals.'][game]+'</small>'+(!challenge?btn('Share your ghost','shareGhost()','primary'):'')+btn(challenge?'Retry ghost':'Play again',challenge?'runChallenge()':'begin()')+btn('Other games','choose(0)','back'),'')
 heading(game,total(p)+' points',caption)
 if(game===4)postcard(p)
}
function postcard(p){
 let el=document.createElement('canvas');el.className='card';el.width=1080;el.height=600;c=el.getContext('2d');c.scale(3,3);box(0,0,360,200,0,blue)
 for(let i=1;i<40;i++)star(i*137%360,i*89%200,2,cream,4)
 for(let [i,a] of [p.source,p.tape].entries())at(180*i,20,.5,0,()=>strokes(a,i?gold:mint,7))
 label('The original',90,169,16,mint);label('The forgery',270,169,16,gold)
 let a=document.createElement('a');a.textContent='Save postcard';a.href=el.toDataURL();a.download='Christmas-forgery.png'
 $('section canvas').replaceWith(el);el.after(a)
}
function valid(i,a){
 if(!Array.isArray(a))return false
 if(i===0||i===2)return a.length===14&&a.every(k=>k===null||Number.isInteger(k)&&k>=0&&k<4)
 if(a.length!==252)return false
 if(i===3)return a.every(k=>Number.isInteger(k)&&Math.abs(k)<15000)
 return a.every(v=>i===4&&v===null||Array.isArray(v)&&v.length===2&&v.every((x,j)=>Number.isInteger(x)&&x>=0&&x<=(j?274:360)))
}
async function shareGhost(){
 let data=JSON.stringify([game,seed,players[0].original,players[0].score])
 let token=btoa(data),current=players[0]
 try{token='z'+await codec(data,true)}catch{token='r'+token}
 if(current!==players[0]||!$('section'))return
 let u=location.href.split('#')[0]+'#ghost='+token
 panel('<h2>Send a haunting</h2><p>Anyone with this link can play your second shift and try to beat '+players[0].score+' points.</p><small>The link contains your game moves and target score. No account or upload.</small><textarea readonly onclick="this.select()"></textarea>'+btn('Copy link','copyLink()','primary')+(navigator.share?btn('Share…','nativeShare()'):''),'finish()')
 $('textarea').value=u
}
async function copyLink(){let a=$('textarea');a.select();try{await navigator.clipboard.writeText(a.value);$('section button').textContent='Copied!'}catch{$('section button').textContent='Select and copy above'}}
async function nativeShare(){try{await navigator.share({title:'Ghost Shift',url:$('textarea').value})}catch{}}
function lastGhost(){loadChallenge(JSON.parse(get('last')))}
function loadChallenge(d){
 if(!Array.isArray(d)||d.length!==4||!games[d[0]]||!Number.isInteger(d[0])||!Number.isInteger(d[1])||!valid(d[0],d[2])||!Number.isInteger(d[3]))throw Error()
 challenge=d;mode=0;game=d[0];seed=d[1]
 panel('<p>Can you beat '+d[3]+' points on this recording?</p><small>'+games[game][3]+'</small>'+btn('Face the ghost','runChallenge()','primary'))
 heading(game,games[game][0],'You’ve been haunted')
}
function runChallenge(){players=[];setup(1,[challenge[2]])}
async function boot(){
 if(location.hash.startsWith('#ghost=')){
 try{let token=location.hash.slice(7);if(token.length>12000)throw Error()
 loadChallenge(JSON.parse(token[0]==='z'?await codec(token.slice(1),false):atob(token.slice(1))))}
 catch{panel('<h2>Lost ghost</h2><p>That link is incomplete or this browser cannot read it.</p>')}
 }else home()
}
boot()
addEventListener('hashchange',()=>{if(location.hash.startsWith('#ghost='))location.reload()})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
