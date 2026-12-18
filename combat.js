const tools=[
 {name:'Air Cannon',cd:3,color:'#67cdff',desc:'Fire a tracking pulse at any range for 23 damage.'},
 {name:'Scale Light',cd:12,color:'#ffd067',desc:'Shrink attacks for 6s. Interrupt the current move and disarm for 2s.'},
 {name:'Time Cloth',cd:16,color:'#c795ff',desc:'Rewind phase II and prevent boss parries for 8s.'},
 {name:'Warp Gate',cd:7,color:'#46f1c6',desc:'Blink behind the boss with a brief window of invulnerability.'},
 {name:'Guard Dome',cd:12,color:'#7edfff',desc:'Absorb all damage for 2.5s and refill guard.'},
 {name:'Repair Kit',cd:24,color:'#ff7d97',desc:'Recover 32 HP. Only activates below full health.'}
]
const bosses=[
 {name:'Pain',title:'Six Paths',rank:1,color:'#ff6270',form:'Chibaku Tensei',
  intel:'Lock onto the Deva Path. Parry the black rod after Universal Pull. Dodge the expanding force of Almighty Push. The other five bodies share his health and support him.',
  second:'Break away from the gravity core before the rocks close in. The Preta Path can absorb your Air Cannon. Interrupt the Naraka Path to prevent healing.',
  moves:['pull','missiles','push','drain','pack','restore','soul'],extra:'nova'},
 {name:'Itachi',title:'Uchiha',rank:2,color:'#cf94ff',form:'Susanoo',
  intel:'His crow feint puts him behind you. Escape Amaterasu before the black fire ignites. Tsukuyomi slows movement if it connects.',
  second:'The Yata Mirror deflects hits after a swing. Wait for it to drop or use the Time Cloth before punishing the Totsuka Blade.',
  moves:['crow','fire','mirror','shuriken'],extra:'totsuka'},
 {name:'Ulquiorra',title:'Cuatro Espada',rank:3,color:'#62f8cb',form:'Murciélago',
  intel:'Sidestep Cero and watch for Sonído. At two-thirds health, Murciélago gives him wings, aerial dives and Cero Oscuras.',
  second:'Below a third of his health, Segunda Etapa unlocks Lanza del Relámpago. Dash away from its blast radius.',
  moves:['cero','slash','sonido','bala'],extra:'dive'},
 {name:'Byakuya',title:'Kuchiki',rank:4,color:'#ff9dc5',form:'Senbonzakura Kageyoshi',
  intel:'He keeps his distance with Senbonzakura. Use Warp Gate to close in, then parry his flash step.',
  second:'Bankai surrounds you with blades. Dodge out of Gōkei or time a parry against the sword of Senkei.',
  moves:['petals','cut','blink','petals','slash'],extra:'cage'},
 {name:'Madara',title:'Uchiha',rank:5,color:'#ffc456',form:'Susanoo',
  intel:'Move across his line of fire to avoid Majestic Destroyer Flame. His gunbai can counter melee strikes.',
  second:'Keep moving after the first meteor. Tengai Shinsei brings down a second one. Dodge the blue giant’s sword sweep.',
  moves:['flame','gunbai','meteor','slash'],extra:'eclipse'}
]
// Name, windup, damage, reach, unblockable
const moves={
 pull:['Universal Pull',1.16,12,3.2],push:['Almighty Push',1.24,16,5.4,1],
 missiles:['Asura · Missiles',.94,9,0],drain:['Preta · Absorption',1.05,8,2.7],
 pack:['Animal · Summoning',1.18,12,2.8,1],soul:['Human · Soul extraction',1.2,17,2.9,1],
 restore:['Naraka · Restoration',1.45,0,0],nova:['Chibaku Tensei',1.52,21,3.4,1],
 shuriken:['Shuriken',.85,12,0],fire:['Amaterasu',1.25,19,2.35,1],crow:['Crow clone',.9,15,3],
 mirror:['Tsukuyomi',1.08,15,4.5,1],totsuka:['Totsuka Blade',1.1,23,4.4,1],
 slash:['Slash',.83,13,3.1],cut:['Quick draw',.68,10,2.9],
 cero:['Cero',1.16,18,18,1],oscuro:['Cero Oscuras',1.13,24,18,1],bala:['Bala',.78,13,0],
 sonido:['Sonído',.83,14,2.95],dive:['Aerial strike',1.13,22,3.1,1],lanza:['Lanza del Relámpago',1.25,28,4.1,1],
 petals:['Senbonzakura',.88,8,0],blink:['Shunpo',.81,16,3],senkei:['Senkei',.76,19,3.3],
 cage:['Gōkei',1.04,22,3.25,1],meteor:['Meteor',1.28,23,3.3,1],gunbai:['Gunbai',.95,20,3.3],
 flame:['Majestic Destroyer Flame',1.35,22,17,1],sweep:['Susanoo slash',1.17,24,5.4,1],eclipse:['Tengai Shinsei',1.16,24,3.25,1]
}

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function axis(a,b){
 let r=dist(a,b)||1
 return {x:(b.x-a.x)/r,z:(b.z-a.z)/r}
}
function move(a,v,d){
 a.x+=v.x*d;a.z+=v.z*d
 let r=Math.hypot(a.x,a.z)
 if(r>10.9){a.x*=10.9/r;a.z*=10.9/r}
}
function fighter(z,hp){
 return {x:0,z,hp,max:hp,guard:100,stun:0,hit:0,speed:0,swing:0}
}
class Duel{
 constructor(index,effect=()=>{},tone=()=>{}){
 this.id=index;this.cfg=bosses[index];this.effect=effect;this.tone=tone
 this.p=fighter(3,125);this.b=fighter(-3,850+index*155)
 this.cd=tools.map(()=>0);this.shots=[];this.time=0;this.next=1.35;this.turn=0
 this.phase=false;this.parries=0;this.combo=0;this.noticeT=0;this.wind=null
 this.dodge=this.immune=this.dashCd=this.parry=this.parryCd=this.chain=this.chainT=this.comboT=this.lock=this.weak=this.seal=this.disarm=this.dome=this.counter=this.freeze=this.shake=this.buffer=this.echo=0
 this.finalForm=false;this.slow=this.cast=this.beam=this.fade=this.riposte=0
 this.say('Duel start',1)
 }
 say(s,t=.76){this.notice=s;this.noticeT=t}
 input(k){
 if(this.done||this.p.stun>0)return
 if(k==='KeyF'&&this.parryCd<=0&&this.lock<.32){this.parry=.225;this.parryCd=.44;this.lock=0;this.attack=null}
 if(k==='Space'&&this.dashCd<=0&&this.lock<.37){
 this.dodge=.26;this.immune=.33;this.dashCd=.62;this.vec=null;this.lock=0;this.attack=null;this.buffer=0
 this.tone(280,.18,49,.06,'triangle')
 }
 if(k==='KeyJ'||k==='KeyK'){this.queue=k;this.buffer=.23}
 }
 gadget(i){
 if(!tools[i]||this.cd[i]>0||this.done||this.p.stun>0)return
 let {p,b}=this
 if(i===5&&p.hp>=p.max){this.say('Full health');return}
 this.cd[i]=tools[i].cd;this.tone(410,.35,1220);this.say(tools[i].name)
 if(i===0){this.cast=.36;this.shoot(p,b,true,23,19)}
 if(i===1){this.weak=6;this.disarm=2;this.wind=null;this.next=2;this.say('Disarmed')}
 if(i===2){this.seal=8;this.phase=this.finalForm=false;this.wind=null;this.next=.85;this.echo=0;this.counter=0;this.say('Time sealed')}
 if(i===3){let v=axis(p,b);this.effect('burst',p,tools[i].color);p.x=b.x;p.z=b.z;move(p,v,1.8);this.immune=.66}
 if(i===4){this.dome=2.5;p.guard=100}
 if(i===5)p.hp=Math.min(p.max,p.hp+32)
 this.effect('burst',i===1||i===2?b:p,tools[i].color)
 }
 shoot(a,b,friendly,damage,speed,angle=0){
 let v=axis(a,b),t=Math.atan2(v.x,v.z)+angle
 this.shots.push({x:a.x,z:a.z,v:{x:Math.sin(t),z:Math.cos(t)},friendly,damage,speed,ttl:3})
 }
 hurtBoss(amount,guard,melee=false){
 let b=this.b
 if(this.wind?.id==='restore'&&melee){this.wind=null;this.next=.7;this.say('Restoration stopped')}
 if((melee||this.id===1)&&this.counter>0&&this.seal<=0&&b.stun<=0&&this.disarm<=0){
 this.counter=0;this.say('Deflected');this.p.guard=Math.max(0,this.p.guard-18);this.effect('burst',b,'#ffe88d');this.next=.14;return
 }
 if(amount){
 b.hp=Math.max(0,b.hp-amount*(b.stun>0?1.55:1));b.hit=.13
 this.combo++;this.comboT=1.4;this.freeze=amount>=20?.05:.022;this.shake=amount>=20?.12:.05
 this.effect('burst',b,'#ffcc88');this.tone(155,.18,36,.14,'triangle')
 }
 if(b.stun>0)return
 b.guard=Math.max(0,b.guard-guard)
 if(b.guard===0){
 b.stun=2.05;this.wind=null;this.next=2.35;this.say('Guard break!',1.15);this.effect('pulse',b,'#ffe787',3)
 }
 }
 hurtPlayer(amount,red){
 let {p,b}=this
 if(this.dome>0||this.immune>0){
 if(this.dodge>0){this.say('Perfect dodge');this.riposte=1.1;this.hurtBoss(0,13)}
 return
 }
 if(!red&&this.parry>0){
 this.parries++;this.parry=0;this.riposte=1.1;this.immune=.25;this.next=1.25;this.say('Perfect parry');this.hurtBoss(6,40)
 this.tone(1010,.33,1530,.1);this.effect('burst',p,'#68ffff');p.guard=Math.min(100,p.guard+30);return
 }
 let damage=amount*(this.weak>0?.28:1)
 if(!red&&this.block){
 p.guard=Math.max(0,p.guard-damage*2.1)
 if(p.guard>0){this.effect('burst',p,'#99cbff');this.say('Blocked',.4);return}
 this.say('Guard broken');p.stun=1.15
 }
 p.hp=Math.max(0,p.hp-damage);p.hit=.24;p.stun=Math.max(p.stun,.24);this.lock=0;this.attack=null
 this.combo=0;this.shake=.24;this.immune=.24;this.effect('burst',p,'#ff365a')
 move(p,axis(b,p),red?1.65:.72);this.tone(130,.3,31,.13,'sawtooth')
 }
 begin(){
 let {cfg,b,p}=this
 let pattern=this.phase?[
 ['nova','drain','push','restore','pull','soul','missiles','pack'],
 ['totsuka','fire','crow','mirror','shuriken'],
 this.finalForm?['lanza','sonido','oscuro','dive']:['dive','oscuro','sonido','slash'],
 ['cage','senkei','petals','blink','senkei'],
 ['eclipse','sweep','flame','gunbai']
 ][this.id]:cfg.moves
 let id=this.echo>0?'meteor':pattern[this.turn%pattern.length]
 if(!this.echo)this.turn++
 const [name,base,damage,r,red]=moves[id]
 let total=this.echo?.8:base*(this.phase?.88:1)
 this.echo=0
 if(['blink','crow','sonido'].includes(id)){
 this.previous={x:b.x,z:b.z};this.fade=.65
 this.effect('burst',b,cfg.color)
 let v=axis(b,p);b.x=p.x;b.z=p.z;move(b,v,2.1);this.effect('burst',b,cfg.color)
 }
 const spot=['meteor','eclipse','fire','dive','cage','lanza','pack','nova'].includes(id)
 const line=({flame:2.65,cero:1.1,oscuro:1.65})[id]
 let w=this.wind={id,name,damage,r,red,spot,line,x:spot?p.x:b.x,z:spot?p.z:b.z,v:axis(b,p),total,left:total}
 this.counter=0;this.tone(red?174:565,.2,red?98:810)
 }
 resolve(){
 const {b,p,wind:w,cfg}=this
 this.wind=null;this.next=(1.08-this.id*.085)*(this.phase?.76:1)
 b.swing=.36
 if(w.id==='eclipse'){this.echo=1;this.next=.15}
 if(w.id==='restore'){b.hp=Math.min(b.max,b.hp+45);this.say('Restored +45');return}
 if(w.line){
 this.beam=.32;this.ray={...w,x:b.x,z:b.z}
 let dx=p.x-b.x,dz=p.z-b.z,along=dx*w.v.x+dz*w.v.z
 if(along>-.3&&along<w.r+.5&&Math.abs(dx*w.v.z-dz*w.v.x)<w.line)this.hurtPlayer(w.damage,true)
 this.effect('burst',b,cfg.color)
 }else if(!w.r){
 if(['petals','missiles','shuriken'].includes(w.id))for(let i=-1;i<=1;i++)this.shoot(b,p,false,w.damage,9+i*1.5,i*.16)
 else this.shoot(b,p,false,w.damage,14)
 }else{
 if(w.id==='dive'){b.x=w.x;b.z=w.z}
 const before=p.hp
 if(dist(w.spot?w:b,p)<w.r+.18)this.hurtPlayer(w.damage,w.red)
 if(before>p.hp&&w.id==='mirror'){this.slow=2.2;this.say('Tsukuyomi')}
 if(before>p.hp&&w.id==='soul')p.guard=5
 this.effect(w.red?'pulse':'slice',w.spot?w:b,cfg.color,w.r)
 }
 if(!this.seal&&!this.echo&&b.stun<=0&&((this.phase&&this.turn%2===0)||w.id==='gunbai'))this.counter=this.id===1?.78:.47
 }
 step(dt,x,y,keys){
 if(this.freeze>0){this.freeze-=dt;return}
 const {b,p}=this
 this.time+=dt
 for(const k of ['cast','slow','beam','fade','riposte'])this[k]=Math.max(0,this[k]-dt)
 for(let k of ['noticeT','next','dodge','dashCd','immune','lock','parry','parryCd','chainT','comboT','weak','disarm','seal','dome','counter','shake','buffer'])this[k]=Math.max(0,this[k]-dt)
 for(let f of [b,p]){
 if(f.stun>0&&(f.stun-=dt)<=0&&f.guard<=0)f.guard=100
 f.hit=Math.max(0,f.hit-dt);f.swing=Math.max(0,f.swing-dt);f.speed=0
 }
 this.cd=this.cd.map(c=>Math.max(0,c-dt))
 if(!this.comboT)this.combo=0
 if(!this.phase&&b.hp<=b.max*(this.id===2?.666:.5)&&!this.seal){
 this.phase=true;this.say('II  /  '+this.cfg.form,1.5);this.effect('pulse',b,this.cfg.color,5);this.turn=0;this.next=Math.max(this.next,1.05);this.wind=null
 }
 if(this.id===2&&this.phase&&!this.finalForm&&b.hp<=b.max/3){
 this.finalForm=true;this.say('III  /  Segunda Etapa',1.6);this.effect('pulse',b,this.cfg.color,6);this.turn=0;this.wind=null;this.next=1.15
 }
 let v=axis(p,b),len=Math.max(1,Math.hypot(x,y)),dir={x:(v.x*y-v.z*x)/len,z:(v.z*y+v.x*x)/len}
 this.block=(keys.has('KeyF')||this.parry>0)&&!this.dodge&&!this.lock&&p.stun<=0
 if(!this.block&&p.stun<=0)p.guard=Math.min(100,p.guard+17*dt)
 if(this.dodge){
 this.vec??=x||y?dir:{x:-v.x,z:-v.z}
 move(p,this.vec,dt*15)
 }else if(p.stun<=0){
 p.speed=Math.min(1,Math.hypot(x,y))*(this.block?.42:this.lock?.35:1)
 move(p,dir,dt*5.85*(this.block?.42:this.lock?.35:1)*(this.slow?.38:1))
 if(!this.lock&&!this.block&&(this.buffer||keys.has('KeyJ'))){
 const heavy=this.buffer&&this.queue==='KeyK'
 this.chain=this.chainT?(this.chain%3)+1:1
 this.chainT=.85;this.lock=heavy?.62:.314;this.buffer=0
 const rush=!!(heavy&&this.riposte)
 this.attack={heavy,rush,hit:false,duration:this.lock,side:this.chain===2?-1:1,finisher:this.chain===3}
 if(rush){this.riposte=0;this.immune=.28;this.say('Counter rush');this.effect('burst',p,'#98faff')}
 this.tone(heavy?250:380,.115,65,.046,'triangle')
 p.swing=this.lock
 }
 if(this.attack&&!this.attack.hit){
 const a=this.attack
 if(dist(p,b)>1.48)move(p,axis(p,b),Math.min(dist(p,b)-1.48,dt*(a.rush?28:a.heavy?5:7)))
 if(this.lock<a.duration*(a.heavy?.55:.65)){
 a.hit=true;this.effect('slice',p,a.heavy?'#ffbc52':'#53f9ff',a.heavy?2.5:2)
 if(dist(p,b)<(a.heavy?2.97:2.52))this.hurtBoss((a.rush?39:a.heavy?24:10)*(a.finisher?1.45:1),a.heavy?22:5,true)
 }
 }
 }
 if(!this.lock)this.attack=null
 if(b.hp<=0){this.done=true;return}
 if(b.stun<=0&&!this.disarm){
 if(!this.wind){
 if(!this.next)this.begin()
 else if(this.id===3&&dist(p,b)<4.6){move(b,axis(p,b),dt*3);b.speed=.74}
 else if(dist(p,b)>2.2&&this.next<.92&&!this.echo){move(b,axis(b,p),dt*(this.phase?4.6:3.55));b.speed=1}
 }else{
 let w=this.wind
 if(w.id==='nova'&&!this.dodge&&dist(p,w)>.2)move(p,axis(p,w),dt*3.2)
 if(w.id==='pull'&&w.left>.35&&dist(p,b)>1.9&&!this.dodge)move(p,axis(p,b),dt*10)
 if(!w.spot&&w.r&&w.r<4&&dist(b,p)>1.85&&w.left>.18){move(b,axis(b,p),dt*8.6);b.speed=1}
 if((w.left-=dt)<=0)this.resolve()
 }
 }
 this.shots=this.shots.filter(s=>{
 const target=s.friendly?b:p
 if(s.friendly)s.v=axis(s,target)
 s.x+=s.v.x*dt*s.speed;s.z+=s.v.z*dt*s.speed
 if(dist(s,target)<.82){if(s.friendly&&this.wind?.id==='drain')this.say('Absorbed');else if(s.friendly)this.hurtBoss(s.damage,14);else this.hurtPlayer(s.damage,false);return false}
 return (s.ttl-=dt)>0&&Math.hypot(s.x,s.z)<14
 })
 if(dist(p,b)<1.43&&!this.dodge){
 const d=(1.43-dist(p,b))/2,f=axis(p,b)
 if(!f.x&&!f.z)f.z=-1
 move(p,f,-d);move(b,f,d)
 }
 this.done=b.hp<=0||p.hp<=0
 }
}
