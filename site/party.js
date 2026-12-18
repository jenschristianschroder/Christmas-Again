// One local WebRTC data channel per guest. Signaling stays on the two screens.
let stream,pending
function lobby(){
 panel('<h2>Wi-Fi party</h2><p>Connect to the same Wi-Fi. One host invites each guest in turn. Exchange two QR codes per guest.</p><small>Use a trusted network that allows devices to talk to each other. Keep the game open.</small>'+btn('Host a party','createRoom(true)','primary')+btn('Join a party','createRoom(false)'))
}
function stopCamera(){stream?.getTracks().forEach(t=>t.stop());stream=null}
function discard(){stopCamera();let pc=pending;pending=null;pc?.close()}
function leave(){let old=party;party=null;discard();old?.peers.forEach(c=>c.pc.close())}
function createRoom(host){
 party={host,peers:[],id:host?1:0,next:2}
 if(host)room();else pair(false)
}
function room(){
 discard()
 let {host,id,peers}=party
 panel('<h2>Wi-Fi party</h2><p>You’re Player '+id+'</p>'+(host?'<small>'+peers.length+' guests connected</small>'+btn('Invite a guest','pair(true)')+(peers.length?btn('Pick a game','choose(2)','primary'):''):'<small>Waiting for the host to pick a game…</small>')+btn('Leave party','home()','back'),'')
}
function fail(msg){discard();panel('<h2>Snowed out</h2><p>'+msg+'</p>',party?.host?'room()':'home()')}
async function codec(str,encode){
 let data=encode?str:Uint8Array.from(atob(str),ch=>ch.charCodeAt(0))
 let stream=new Blob([data]).stream().pipeThrough(encode?new CompressionStream('deflate'):new DecompressionStream('deflate'))
 let result=new Response(stream)
 return encode?btoa(String.fromCharCode(...new Uint8Array(await result.arrayBuffer()))):result.text()
}
async function local(pc,desc){
 await pc.setLocalDescription(desc)
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()}
 setTimeout(resolve,3500)
 })
 if(!pc.localDescription.sdp.includes('a=candidate:'))throw Error()
 return codec(JSON.stringify(pc.localDescription),true)
}
async function pair(host){
 discard();panel('Preparing a snowball…',host?'room()':'home()')
 try{
 let pc=pending=new RTCPeerConnection({iceServers:[]})
 if(host){
 bind(pc,pc.createDataChannel('merry'))
 let code=await local(pc,await pc.createOffer())
 if(pc===pending)displayCode(code,true)
 }else{
 pc.ondatachannel=e=>bind(pc,e.channel)
 scan(false)
 }
 }catch(e){console.error(e);if(party)fail('Could not prepare a local connection. Use a recent browser and check Wi-Fi permissions.')}
}
function displayCode(code,host){
 panel('<h3>'+(host?'1 · Guest scans this':'2 · Host scans this')+'</h3><canvas id="qr"></canvas>'+(host?btn('Scan guest reply','scan(true)','primary'):'<small>Keep this open until connected.</small>')+'<details><summary>Show pairing text</summary><textarea readonly onclick="this.select()">'+code+'</textarea></details>',host?'room()':'home()')
 QR.toCanvas($('#qr'),code,{width:780,errorCorrectionLevel:'L'})
}
function scan(host){
 panel('<h3>Scan the '+(host?'guest reply':'host invitation')+'</h3><video muted playsinline hidden></video>'+btn('Use camera','camera()','primary')+'<small id="hint">Or paste the pairing text below.</small><textarea placeholder="Pairing text"></textarea>'+btn('Connect','acceptCode()'),host?'room()':'home()')
}
async function camera(){
 let pc=pending,v=$('video')
 try{
 stopCamera()
 let cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}}})
 if(pc!==pending||!v.isConnected){cam.getTracks().forEach(t=>t.stop());return}
 stream=cam;v.hidden=false;v.srcObject=cam;await v.play()
 let c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 function read(){
 if(!v.isConnected||stream!==cam)return
 c.width=v.videoWidth;c.height=v.videoHeight
 if(c.width&&c.height){
 ctx.drawImage(v,0,0)
 let qr=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'dontInvert'})
 if(qr){$('textarea').value=qr.data;acceptCode();return}
 }
 setTimeout(read,180)
 }
 read()
 }catch{if(v.isConnected)$('#hint').textContent='Camera unavailable. Paste pairing text instead.'}
}
async function acceptCode(){
 let pc=pending,host=party.host,raw=$('textarea').value.trim()
 stopCamera()
 try{
 let desc=JSON.parse(await codec(raw,false))
 if(desc.type!==(host?'answer':'offer'))throw Error()
 if(pc!==pending)return
 panel('Connecting…',host?'room()':'home()')
 await pc.setRemoteDescription(desc)
 if(!host){
 let code=await local(pc,await pc.createAnswer())
 if(pc===pending)displayCode(code,false)
 }
 setTimeout(()=>{if(pending===pc)fail('Pairing timed out. Check local network access and try again.')},host?25000:120000)
 }catch{if(pc===pending)fail('Pairing failed. Exchange a fresh invitation and reply.')}
}
function bind(pc,c){
 let session=party;c.pc=pc
 const opened=()=>{
 if(pc!==pending||party!==session)return
 pending=null;stopCamera();party.peers.push(c)
 if(party.host){c.playerId=party.next++;c.send(JSON.stringify({id:c.playerId}));room()}
 }
 c.onopen=opened;if(c.readyState==='open')opened()
 c.onmessage=e=>{
 if(party!==session)return
 let m;try{m=JSON.parse(e.data)}catch{return}
 if(!m)return
 if(m.feathers&&m.round===party.round&&game===2&&party.round){flurry(players[0]);if(party.host)for(let guest of party.peers)if(guest!==c&&guest.readyState==="open")guest.send(JSON.stringify({feathers:true,round:party.round}));return}
 if(party.host){
 if(m.round===party.round&&Number.isInteger(m.score)&&m.score>=0&&m.score<=200&&party.scores){party.scores[c.playerId]=m.score;finishParty()}
 }else if(Number.isInteger(m.id)){party.id=m.id;room()}
 else if([0,1,2,3,4].includes(m.game)&&Number.isInteger(m.round)){
 game=m.game;party.round=m.round;setup(m.round)
 }else if(Array.isArray(m.results)&&m.round===party.round){active=false;cancelAnimationFrame(frame);results(m.results)}
 }
 c.onclose=()=>{
 if(session!==party||!party.peers.includes(c))return
 if(!party.host){cancelAnimationFrame(frame);leave();fail('The host disconnected.');return}
 party.peers=party.peers.filter(x=>x!==c)
 if(party.scores)finishParty();else if(!pending)room()
 }
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')c.onclose()}
}
function broadcast(data){for(let c of party.peers)if(c.readyState==='open')c.send(JSON.stringify(data))}
function sendGame(){
 if(!party.peers.length)return room()
 let round=party.round=1+Math.floor(Math.random()*10000000)
 party.scores={};broadcast({game,round});setup(round)
 setTimeout(()=>{if(party?.round===round&&party.scores)finishParty(true)},31000)
}
function submit(score){
 panel('<h2>'+score+' points</h2>Waiting for the others…','home()')
 if(party.host){party.scores[1]=score;finishParty()}
 else party.peers[0].send(JSON.stringify({round:party.round,score}))
}
function finishParty(force=false){
 if(!party.scores||party.scores[1]===undefined||(!force&&party.peers.some(c=>party.scores[c.playerId]===undefined)))return
 let list=Object.entries(party.scores).map(([k,v])=>[+k,v]).sort((a,b)=>b[1]-a[1])
 party.scores=null;broadcast({round:party.round,results:list});results(list)
}
function results(list){
 panel('<h2>Party scores</h2>'+list.filter(a=>Array.isArray(a)&&a.every(Number.isInteger)).map(([i,n])=>'<p>Player '+Number(i)+(party.id===i?' (you)':'')+' · '+Number(n)+' pts</p>').join('')+(party.host?btn('Play again','sendGame()','primary'):'<small>Waiting for the host…</small>'),'room()')
}
