const $=s=>document.querySelector(s),main=$('main')
let mode=0,game=0,party=null,frame,players=[],audio,sound=get('sound')!=='off'
function get(k){try{return localStorage.getItem('again.'+k)}catch{}}
function save(k,v){try{localStorage.setItem('again.'+k,v)}catch{}}
function tone(hz=430,d=.16){
 if(!sound||!window.AudioContext||mic)return
 audio??=new AudioContext();audio.resume()
 let o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz;o.connect(g);g.connect(audio.destination)
 g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d)
 o.start();o.stop(audio.currentTime+d)
}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone()},true)
function btn(s,f,c=''){return '<button class="'+c+'" onclick="'+f+'">'+s+'</button>'}
function panel(html,back='home()'){main.className='shade';main.innerHTML='<section>'+html+(back?btn('Back',back,'back'):'')+'</section>'}
function art(i,size='min(21dvh,165px)'){return '<i class="art" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%;--size:'+size+'"></i>'}
const names=['Uncomfortable Family Dinner','The Last Clementine','Competitive Caroling','Don’t Wake Uncle Lars','Reindeer Union Negotiations'],pics=[0,3,4,5,6]
const story=[
'Grandma Liv has boiled a second Christmas dinner. She remembers every potato by name. Quietly post a few through the gap in the floorboards.',
'One clementine remains in the municipal fruit reserve. The mayor has declared it a public service. Roll it into the green delivery bays.',
'The parish choir has been double-booked. Both choirs are geese. Follow the conductor. Three perfect cues send a flurry of feathers at your rivals.',
'Lars has slept through both dinners. A committee of cousins must pass him down the sofa. Ease him into each green handoff zone and let him settle.',
'The sleigh crew wants overtime. Their spokesman, Bent, has agreed to negotiate in riddles. Offer the right concession before he changes his mind.'
]
const rules=['Hold to hide potatoes when Liv looks away. Release before she turns back.','Hold left or right to roll into green. Brake by pushing the other way.','Hold on “Sing” and release on “Hush”. Match each cue until it ends.','Drag Lars gently into green. Hold still there. Sudden moves wake him.','Tap the offer that matches Bent’s demand. Wrong offers cost a point.']
const endings=['A potato was heard laughing in the cellar.','The peel has applied for its own postcode.','The bishop has flown south.','Lars woke briefly to ask if it was Easter.','Bent has secured a heated parking space for every hoof.']
function home(){
 cancelAnimationFrame(frame);release();if(party)leave();players=[]
 main.className='cover'
 main.innerHTML='<div class="title"><h1>Christmas<b>Again!</b></h1><p>A clerical error in five acts</p>'+btn('<svg viewBox="0 0 24 24"><path d="M5 3Q4 1 8 3L21 11Q23 12 20 14L7 22Q4 23 5 19Z"/></svg>Play','modes()','primary')+'</div><nav><button aria-label="Toggle sound" onclick="toggleSound()" id="sound"></button><button aria-label="Story and help" onclick="help()">?</button></nav>'
 speaker()
}
function speaker(){$('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="'+(sound?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M15 9L21 15M21 9L15 15')+'"/></svg>';$('#sound').setAttribute('aria-pressed',sound)}
function toggleSound(){sound=!sound;save('sound',sound?'on':'off');speaker()}
const premise='In the village of Lillevik, Bent stamped December 24th twice. By law, the village must celebrate Christmas all over again.'
function help(){panel(art(6)+'<h2>The second Christmas</h2><p>'+premise+'</p><p>Play the five acts in any order. Each lasts 20 seconds. Your best scores stay on this device.</p><small>To install, use Share → Add to Home Screen in Safari, or Install app in Chrome. Open once online to save the game for offline play.</small>')}
function modes(){panel(art(8)+'<p>'+premise+'</p>'+['Solo','Two on one phone','Wi-Fi party'].map((n,i)=>btn(n,'choose('+i+')',i?'':'primary')).join(''))}
function choose(m){
 mode=m
 if(m===2&&!party)return lobby()
 panel('<h3>'+['Solo','Sit at opposite ends','Wi-Fi party'][m]+'</h3><h2>Choose an act</h2>'+names.map((n,i)=>btn(art(pics[i],'min(8.5dvh,68px)')+'<span>'+n+'<small>Act '+(i+1)+' · Best '+(get(i)||0)+'</small></span>›','intro('+i+')','row')).join('')+(names.every((_,i)=>get(i)!==null)?btn('Read the final notice','notice()','primary'):''),m===2?'room()':'modes()')
}
function notice(){panel(art(7)+'<h2>Notice of correction</h2><p>Christmas has been successfully cancelled for yesterday. In recognition of your service, please accept this herring.</p><h3>With regret, Bent</h3><small>P.S. I may have stamped New Year’s Eve twice.</small>','choose(mode)')}
function intro(i){
 game=i
 panel('<h3>Act '+(i+1)+' of five · 20 seconds</h3>'+art(pics[i])+'<h2>'+names[i]+'</h2><p>'+story[i]+'</p><strong>'+rules[i]+'</strong>'+btn(mode===2?'Start for everyone':'Play','launch()','primary')+(mode===0&&[1,2,3].includes(i)?btn(i===2?'Sing with microphone':'Play with tilt','sensor()')+'<small id="status">'+(i===2?'Only loudness is measured. Audio stays on this device.':'Hold your phone flat and tip it sideways.')+'</small>':''),'choose(mode)')
}
function launch(){if(mode===2)sendGame();else setup()}
let mic,analyser,samples,tilt=null,request=0
function release(){
 request++;mic?.getTracks().forEach(t=>t.stop());mic=analyser=null;tilt=null
 removeEventListener('deviceorientation',orientation)
}
function orientation(e){if(typeof e.gamma==='number')tilt=Math.max(-1,Math.min(1,e.gamma/18))}
async function sensor(){
 let id=++request,status=$('#status')
 status.textContent='Checking access…'
 try{
 if(game===2){
 audio??=new AudioContext();audio.resume()
 let s=await navigator.mediaDevices.getUserMedia({audio:true})
 if(request!==id||!status.isConnected){s.getTracks().forEach(t=>t.stop());return}
 mic=s;analyser=audio.createAnalyser();analyser.fftSize=1024;samples=new Float32Array(1024)
 audio.createMediaStreamSource(mic).connect(analyser)
 }else{
 if(!window.DeviceOrientationEvent)throw Error()
 if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error()
 if(request!==id||!status.isConnected)return
 addEventListener('deviceorientation',orientation)
 await new Promise(r=>setTimeout(r,900))
 if(tilt===null)throw Error()
 }
 if(request===id&&status.isConnected)setup();else if(request===id)release()
 }catch{if(request===id){release();status.textContent='Sensor unavailable. Tap Play for touch controls.'}}
}
function loud(){
 if(!analyser)return false
 analyser.getFloatTimeDomainData(samples);let v=0
 for(let x of samples)v+=x*x
 return v/samples.length>.001
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mic||tilt!==null)){release();quit()}})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
