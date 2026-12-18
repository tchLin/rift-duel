
const $=s=>document.querySelector(s)
const icons={
 pad:'<path d="M7 5h10c3 0 4 4 5 11 0 4-3 4-6 0H8c-3 4-6 4-6 0C3 9 4 5 7 5Z M6 11h4M8 9v4M15 12h.2M18 10h.2"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 cup:'<path d="M7 4h10v5c0 8-10 8-10 0zM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 edit:'<path d="M14 5l5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z"/>',
 chev:'<path d="M2 4h5l6 8-8 8H0l8-8zM12 4h5l6 8-8 8h-5l8-8z" fill="currentColor" stroke="none"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'
}
function icon(id){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const gadgetArt=[
 '<path fill="#275d91" d="M13 23L6 42l12 7 10-9 4 1 14-17-14-12z"/><ellipse fill="#4ab4e3" cx="33" cy="31" rx="20" ry="17"/><path fill="#a0ebff" d="M17 23q6-11 17-6l8 3-2 18-15 1-9-6z"/><ellipse fill="#488ac7" cx="41" cy="31" rx="14" ry="16"/><ellipse fill="#152647" cx="43" cy="31" rx="9" ry="12"/><path d="M39 25q6-6 8 0M7 32l-5 4M16 49l-4 5" stroke="#fff"/>',
 '<g transform="rotate(37 32 32)"><path fill="#e69b33" d="M25 29h14v28H25z"/><path fill="#61474e" d="M25 49h14v5H25z"/><path fill="#f5ac37" d="M17 15h30l-8 17H25z"/><ellipse fill="#fff3a7" cx="32" cy="15" rx="15" ry="6"/><path stroke="#fff" d="M27 36v9M29 9V4m12 6 3-5M17 8l-3-4"/></g>',
 '<path fill="#8f5ed6" d="M7 14l34-5 8 8-2 15 11 14-36 9-10-13 3-17z"/><path fill="#cb9efa" d="M8 14l33-5 8 8-34 8zM22 55l-10-13 35-10 11 14z"/><circle fill="#493375" cx="33" cy="33" r="12"/><path stroke="white" d="M33 24v9l6 3"/>',
 '<ellipse cx="32" cy="33" rx="18" ry="26" fill="#21514d"/><ellipse cx="32" cy="33" rx="11" ry="20" fill="#2edde0"/><path stroke="white" d="M4 33h32l-9-8m9 8-9 8"/>',
 '<path fill="#163662" d="M32 6 55 15 51 41 32 57 13 41 9 15z"/><path fill="#63ceee" d="M32 13v35l13-11 3-18z"/>',
 '<path fill="#de4c75" d="M12 16h40l-3 36H15z"/><path stroke="white" stroke-width="7" d="M32 23v21M22 34h20"/>'
]
function art(i){return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+gadgetArt[i]+'</svg>'}
let prefs={}
try{prefs=JSON.parse(localStorage.getItem("rift-v1"))||{}}catch{}
let {sound=true,records={},kits=[[0,1,2],[3,4,5]],preset=0,selected=0}=prefs
const presetNames=["Offense","Support"]
function save(){try{localStorage.setItem("rift-v1",JSON.stringify({sound,records,kits,preset,selected}))}catch{}}
let audioCtx
function tone(freq=560,duration=.09,end=270,gain=.06,type='sine'){
 if(!sound||!window.AudioContext)return
 audioCtx??=new AudioContext()
 if(audioCtx.state==='suspended')audioCtx.resume()
 const a=audioCtx,t=a.currentTime,o=a.createOscillator(),g=a.createGain()
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(a.destination);o.start();o.stop(t+duration)
}
function soundIcon(){$('#audio').innerHTML=icon(sound?'sound':'mute');$('#audio').ariaPressed=sound}
$('#audio').onclick=()=>{sound=!sound;save();tone();soundIcon()}
soundIcon()
$('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#expand').hidden=true}}
if(!document.fullscreenEnabled)$('#expand').hidden=true
$('#embers').innerHTML=Array.from({length:52},()=>'<span style="left:'+Math.random()*100+'%;top:'+Math.random()*120+'%;animation-delay:-'+Math.random()*13+'s"></span>').join('')
function select(i){
 selected=(i+5)%5
 document.querySelectorAll('.card').forEach((card,index)=>{
 card.classList.toggle('active',index===selected)
 card.ariaPressed=index===selected
 })
 save()
}
function menu(){
 $('#roster').innerHTML=bosses.map((b,i)=>`<button class="card" style="--pos:${i*25}%;--accent:${b.color}" aria-label="${b.name}, ${b.title}, difficulty ${b.rank} of 5"><span class="frame"><span class="art"></span></span><span class="badge">${icon("check")}</span>${records[i]?'<span class="cleared">'+icon('cup')+'</span>':''}<span class="cardText"><b>${b.name}</b><small>${b.title}</small><span class="difficulty">${[1,2,3,4,5].map(k=>'<em class="'+(k<=b.rank?'on':'')+'"></em>').join('')}</span></span></button>`).join('')
 document.querySelectorAll('.card').forEach((c,i)=>c.onclick=()=>{select(i);tone(330,.12,700)})
 $('#victories').textContent=Object.keys(records).length+' / 5'
 select(selected);drawKit()
}
function drawKit(){
 $('#presetName').textContent=presetNames[preset]
 $('#tools').innerHTML=kits[preset].map(i=>`<button class="tool" style="--tone:${tools[i].color}" title="${tools[i].name} • ${tools[i].desc}" aria-label="Edit ${tools[i].name}">${art(i)}</button>`).join('')
 $('#tools').querySelectorAll('button').forEach(b=>b.onclick=edit)
}
const modal=$('#modal'),panel=$('#panel')
let state='menu',match,world,keys=new Set(),stick={x:0,y:0},last=0
function popup(title,content,action,label='Got it',close=()=>modal.close()){
 panel.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2><button class="close" aria-label="Close">${icon("x")}</button></div>${content}<button class="cta" id="ok">${label}</button>`
 $('.close').onclick=close;$('#ok').onclick=action||close
 if(!modal.open)modal.showModal()
}
function help(back){
 popup('Controls',`<p>Chain light strikes into a heavy finisher. A perfect parry or dodge opens a one-second window for a rushing heavy counter. Empty their gold guard meter to stagger them and deal extra damage.</p>`+
 [['W A S D','Move and circle'],['J / Left click','Light punch · hold to chain'],['K / Right click','Heavy uppercut'],['F','Tap to parry · hold to guard'],['Space','Dodge in move direction'],['1 2 3','Use equipped gadgets'],['G','Switch preset'],['Esc','Pause']].map(([a,b])=>'<div class="row entry"><kbd>'+a+'</kbd>'+b+'</div>').join('')+
 '<p><strong style="color:var(--ice)">Blue</strong> attacks can be parried just before impact. <strong style="color:var(--red)">Red</strong> attacks break through guards. Dash as the warning bar fills.</p><p>On touchscreens, drag the left stick and tap the on-screen controls. Landscape works best.</p>',back,'Got it',back)
}
$('#help').onclick=()=>help()
$('#info').onclick=()=>{
 let b=bosses[selected]
 popup(b.name,`<p class="sub" style="color:${b.color}">${b.title} · Difficulty ${b.rank}/5</p><p>${b.intel}</p><h3>Release · ${b.form}</h3><p>${b.second}</p><div class="row entry">Best clear <strong>${records[selected]?records[selected].toFixed(1)+' s':'Unbeaten'}</strong></div>`,start,'Start Battle')
}
function edit(){
 let copy=kits.map(k=>k.slice()),idx=preset
 function refresh(){
 popup('Gadget presets',`<div class="tabs">${presetNames.map((v,i)=>'<button class="'+(i===idx?'chosen':'')+'">'+v+'</button>').join('')}</div><p>Choose three tools in slot order. Press G in battle to swap presets.</p>`+tools.map((t,i)=>{
 let slot=copy[idx].indexOf(i)
 return `<button class="gadget ${slot>=0?'selected':''}"><span class="gicon" style="--tone:${t.color}">${art(i)}</span><span><strong>${t.name} · ${t.cd}s</strong>${t.desc}</span><kbd>${slot>=0?slot+1:'+'}</kbd></button>`
 }).join(''),()=>{kits=copy;preset=idx;drawKit();save();modal.close()},copy[idx].length===3?'Equip '+presetNames[idx]:'Select '+(3-copy[idx].length)+' more')
 $('#ok').disabled=copy[idx].length!==3
 document.querySelectorAll('.tabs button').forEach((el,i)=>el.onclick=()=>{idx=i;refresh()})
 document.querySelectorAll('.gadget').forEach((el,i)=>el.onclick=()=>{
 let k=copy[idx],j=k.indexOf(i)
  if(j>=0)k.splice(j,1);else if(k.length<3)k.push(i);else k[2]=i
 refresh()
 })
 $('#ok').disabled=copy.some(k=>k.length!==3)
 if($('#ok').disabled&&copy[idx].length===3)$('#ok').textContent='Complete '+presetNames[1-idx]
 }
 refresh()
}
$('#edit').onclick=edit
menu()
function drawPowers(){
 $('#swap').innerHTML='<kbd>G</kbd> '+presetNames[preset]+' ⇄'
 $('#powers').innerHTML=kits[preset].map((i,n)=>`<button class="tool" style="--tone:${tools[i].color}" aria-label="${tools[i].name}"><kbd>${n+1}</kbd>${art(i)}<b></b><small>${tools[i].name}</small></button>`).join('')
 document.querySelectorAll('#powers .tool').forEach((el,i)=>el.onpointerdown=()=>act('Digit'+(i+1)))
}
function start(){
 modal.close();clearKeys();tone(170,.4,55,.12,'triangle')
 $('#game').hidden=false;$('#menu').hidden=true
 try{
 world??=createArena($('#scene'))
 world.reset(selected)
 }catch(e){
 console.error(e);home();popup('3D unavailable','<p>This game needs WebGL. Enable hardware acceleration or use a WebGL-compatible browser.</p>');return
 }
 match=new Duel(selected,(...a)=>world.effect(...a),tone)
 $('#right b').textContent=bosses[selected].name
 drawPowers();state='play'
 updateHud();world.draw(match,0);last=performance.now()
}
$('#begin').onclick=start
function clearKeys(){keys.clear();stick.x=stick.y=0;$('#stick div').style.transform='none'}
function home(){
 state='menu';modal.close();clearKeys();$('#game').hidden=true;$('#menu').hidden=false;menu()
}
function resume(){state='play';modal.close();last=performance.now()}
function pause(){
 if(state==='play'){state='paused';clearKeys()}
 popup('Paused','<div class="tabs"><button id="how">Controls</button><button id="retry">Restart</button><button id="quit">Boss select</button></div>',resume,'Resume',resume)
 $('#retry').onclick=start;$('#quit').onclick=home;$('#how').onclick=()=>help(pause)
}
$('#pause').onclick=pause
function finish(){
 state='end';clearKeys()
 let win=match.p.hp>0
 if(win){records[selected]=Math.min(match.time,records[selected]||Infinity);save()}
 tone(win?330:220,.65,win?990:40,.14,'triangle')
 popup(win?'Victory':'Defeated',`<p>${bosses[selected].name} · ${match.time.toFixed(1)} seconds · ${match.parries} perfect parries</p><p>${win?'Best clear · '+records[selected].toFixed(1)+' s':bosses[selected].intel}</p><button class="secondary" id="quit">Boss select</button>`,start,'Rematch',home)
 $('#quit').onclick=home
}
function act(k){
 if(state!=='play')return
 if(k==='KeyG'){preset=1-preset;drawPowers();tone();save();return}
 if(k.startsWith('Digit'))match.gadget(kits[preset][+k.slice(-1)-1])
 else match.input(k)
}
$('#swap').onclick=()=>act('KeyG')
modal.oncancel=e=>{e.preventDefault();$('.close').click()}
addEventListener('keydown',e=>{
 if(modal.open)return
 const k=e.code
 if(state==='menu'){
 if(k==='ArrowLeft'||k==='ArrowRight'){select(selected+(k==='ArrowLeft'?-1:1));tone();e.preventDefault()}
 if(k==='KeyG'&&!e.repeat)edit()
 if(k==='Enter'&&!e.repeat&&(!document.activeElement.matches('button')||document.activeElement.matches('.card'))){e.preventDefault();start()}
 return
 }
 if(state!=='play'||e.ctrlKey||e.metaKey||e.altKey)return
 if(k==='Escape'||k==='KeyP'){e.preventDefault();pause();return}
 if(!e.repeat){keys.add(k);act(k)}
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{if(state==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()})
$('#scene').oncontextmenu=e=>e.preventDefault()
function bindPress(el,get){
 el.onpointerdown=e=>{if(state!=='play')return
 let k=get(e);if(!k)return
 el.setPointerCapture(e.pointerId);keys.add(k);act(k)
 el.addEventListener('lostpointercapture',()=>keys.delete(k),{once:true})
 }
}
bindPress($('#scene'),e=>e.pointerType==='mouse'?(e.button===2?'KeyK':'KeyJ'):null)
document.querySelectorAll('[data-act]').forEach(el=>bindPress(el,()=>el.dataset.act))
const pad=$('#stick')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,s=Math.max(1,Math.hypot(x,y)/(r.width*.32))
 stick.x=x/s/(r.width*.32);stick.y=-y/s/(r.height*.32)
 pad.firstElementChild.style.transform='translate('+x/s+'px,'+y/s+'px)'
}
pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstElementChild.style.transform='none'}
function updateHud(){
 const m=match,b=m.b
 for(let [side,f] of [['#left',m.p],['#right',b]]){
 const bars=document.querySelectorAll(side+' u')
 bars[0].style.width=100*f.hp/f.max+'%';bars[1].style.width=f.guard+'%'
 }
 setLabel($('#left span'),Math.ceil(m.p.hp)+' HP')
 setLabel($('#right span'),(m.finalForm?'III':m.phase?'II':'I')+' · '+Math.ceil(b.hp)+' HP')
 const effects=[
  [m.disarm,'Disarmed'],[m.weak,'Weakened'],[m.seal,'Time seal'],[m.dome,'Guard dome'],
  [b.stun,'Staggered'],[m.counter,m.id===1?'Yata Mirror':'Counter stance'],[m.slow,'Tsukuyomi']
 ]
 setLabel($('#status'),effects.filter(([t])=>t>0).map(([t,label])=>label+' '+Math.ceil(t)+'s').join('  ·  '))
 const a=$('#alert'),w=m.wind
 a.hidden=!w
 if(w){setLabel(a,w.name+'  ·  '+(w.id==='restore'?'Interrupt':w.red?'Dodge':'Parry'));a.style.color=w.red?'#ff4c5e':'#65edff';a.style.setProperty('--fill',100*(1-w.left/w.total)+'%')}
 setLabel($('#message'),m.noticeT>0?m.notice:'')
 setLabel($('#combo'),m.riposte>0?'Heavy counter':m.combo>1?m.combo+' HITS':'')
 document.querySelectorAll('#powers .tool').forEach((el,j)=>{
 let cd=m.cd[kits[preset][j]]
 setLabel(el.querySelector('b'),cd>0?cd.toFixed(1):'')
 el.disabled=cd>0
 })
}
function setLabel(el,text){if(el.textContent!==text)el.textContent=text}
function loop(t){
 if(state==='play'){
 let dt=Math.min(.09,Math.max(0,(t-last)/1000));last=t
 let x=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 let y=stick.y+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
 for(let d=dt;d>0&&!match.done;d-=1/90)match.step(Math.min(d,1/90),x,y,keys)
 world.draw(match,dt);updateHud()
 if(match.done)finish()
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)

